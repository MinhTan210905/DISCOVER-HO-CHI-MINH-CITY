import { Router } from 'express';
import pool from '../config/db.js';
import { writeAudit } from '../lib/audit.js';
import { isDuplicateError, isStillReferencedError, withTransaction } from '../lib/db.js';
import { badRequest, conflict } from '../lib/errors.js';
import { assertStrongPassword, generatePassword, hashPassword } from '../lib/password.js';
import { findAccountToManage, findClassToTeach, TEACHER_STUDENT_SCOPE } from '../lib/permissions.js';
import { toId, toText, toUsername } from '../lib/validate.js';
import { easyPassword, pickUsernames } from '../lib/username.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireRole('admin', 'school', 'teacher'));

// ─── Mỗi cấp chỉ tạo tài khoản cho đúng cấp dưới mình ───
// Admin cấp cho trường, trường tạo cho giáo viên, giáo viên tạo cho học sinh lớp mình dạy.
const CREATES = { admin: 'school', school: 'teacher', teacher: 'student' };
const MAX_IMPORT = 60; // một lớp, hoặc giáo viên của một trường

// Người lớn phải tự đặt lại mật khẩu ở lần đăng nhập đầu, để người tạo tài khoản không còn biết mật khẩu đó.
// Học sinh tiểu học thì giữ mật khẩu cô phát.
const mustChangeFirstPassword = (role) => (role === 'student' ? 0 : 1);

// Tài khoản mới thuộc trường nào, ai phụ trách, lớp nào
async function resolvePlacement(creator, body) {
  if (creator.role === 'admin') return { schoolId: null, parentId: creator.id, classId: null };
  if (creator.role === 'school') return { schoolId: creator.id, parentId: creator.id, classId: null };

  if (!body.class_id) throw badRequest('Bạn chọn lớp cho học sinh trước nhé.', 'CLASS_REQUIRED');
  const row = await findClassToTeach(creator, toId(body.class_id, 'Lớp'));
  return { schoolId: creator.school_id, parentId: creator.id, classId: row.id };
}

const ACCOUNT_COLUMNS = 'username, password, full_name, role, parent_id, school_id, class_id, must_change_password';

const toRow = ({ username, hash, fullName }, role, { schoolId, parentId, classId }) => [
  username, hash, fullName, role, parentId, schoolId, classId, mustChangeFirstPassword(role),
];

// Tài khoản trường thì school_id là chính nó
const claimSchools = (conn, creatorId) =>
  conn.execute("UPDATE users SET school_id = id WHERE role = 'school' AND school_id IS NULL AND parent_id = ?", [creatorId]);

// POST /api/users - Tạo một tài khoản cho cấp dưới
router.post('/', async (req, res) => {
  const creator = req.user;
  const body = req.body ?? {};
  const role = CREATES[creator.role];

  const username = toUsername(body.username);
  const fullName = toText(body.full_name, 'họ tên', { max: 120 });
  assertStrongPassword(body.password, { role, username });
  const placement = await resolvePlacement(creator, body);
  const hash = await hashPassword(body.password);

  try {
    const id = await withTransaction(async (conn) => {
      const [result] = await conn.query(`INSERT INTO users (${ACCOUNT_COLUMNS}) VALUES (?)`, [
        toRow({ username, hash, fullName }, role, placement),
      ]);
      if (role === 'school') await claimSchools(conn, creator.id);
      await writeAudit(creator, 'user.create', 'user', result.insertId, { username, role, class_id: placement.classId }, conn);
      return result.insertId;
    });

    res.status(201).json({
      message: 'Tạo tài khoản thành công!',
      user: { id, username, full_name: fullName, role, class_id: placement.classId },
    });
  } catch (err) {
    if (isDuplicateError(err)) throw conflict('Tên đăng nhập đã tồn tại!', 'USERNAME_TAKEN');
    throw err;
  }
});

// Một dòng trong danh sách. Tên đăng nhập và mật khẩu bỏ trống thì để server đặt.
function readImportRow(row, index, role) {
  try {
    const fullName = toText(row?.full_name, 'họ tên', { max: 120 });
    const username = row.username ? toUsername(row.username) : null;
    if (row.password) assertStrongPassword(row.password, { role, username: username ?? '' });
    return { fullName, username, autoName: !username, password: row.password || null };
  } catch (err) {
    err.message = `Người thứ ${index + 1}: ${err.message}`;
    err.code = 'IMPORT_ROW';
    throw err;
  }
}

// POST /api/users/import - Tạo cả danh sách một lần. Trình duyệt đọc file Excel rồi chỉ gửi họ tên lên,
// nên ngày sinh, địa chỉ hay số điện thoại có trong file không rời khỏi máy của giáo viên.
router.post('/import', async (req, res) => {
  const creator = req.user;
  const body = req.body ?? {};
  const role = CREATES[creator.role];

  if (!Array.isArray(body.accounts) || body.accounts.length === 0) throw badRequest('Danh sách đang trống.');
  if (body.accounts.length > MAX_IMPORT) throw badRequest(`Mỗi lần thêm tối đa ${MAX_IMPORT} người.`, 'IMPORT_TOO_MANY');

  const rows = body.accounts.map((row, index) => readImportRow(row, index, role));
  const given = rows.filter((row) => row.username).map((row) => row.username.toLowerCase());
  if (new Set(given).size < given.length) throw badRequest('Danh sách có hai tên đăng nhập giống nhau.', 'IMPORT_ROW');

  const placement = await resolvePlacement(creator, body);
  const accounts = await Promise.all(
    rows.map(async (row) => {
      const password = row.password ?? (role === 'student' ? easyPassword() : generatePassword(10));
      return { ...row, password, hash: await hashPassword(password) };
    })
  );

  // Hai cô cùng thêm lớp một lúc có thể được đặt trùng tên: khi đó đặt lại tên khác
  for (let attempt = 1; ; attempt += 1) {
    try {
      await withTransaction((conn) => insertAccounts(conn, creator, role, accounts, placement));
      break;
    } catch (err) {
      if (!isDuplicateError(err)) throw err;
      const [taken] = given.length ? await pool.query('SELECT username FROM users WHERE username IN (?)', [given]) : [[]];
      if (taken.length > 0) {
        throw conflict(`Tên đăng nhập đã có người dùng: ${taken.map((row) => row.username).join(', ')}.`, 'IMPORT_USERNAME_TAKEN');
      }
      if (attempt === 3) throw err;
    }
  }

  // Mật khẩu chỉ trả về lần này để in ra phát, trong database chỉ có mã băm
  res.status(201).json({
    accounts: accounts.map(({ fullName, username, password }) => ({ full_name: fullName, username, password })),
  });
});

async function insertAccounts(conn, creator, role, accounts, placement) {
  const unnamed = accounts.filter((account) => account.autoName);
  const reserved = accounts.filter((account) => !account.autoName).map((account) => account.username);
  const names = await pickUsernames(conn, unnamed.map((account) => account.fullName), { role, reserved });
  unnamed.forEach((account, i) => { account.username = names[i]; });

  await conn.query(`INSERT INTO users (${ACCOUNT_COLUMNS}) VALUES ?`, [accounts.map((account) => toRow(account, role, placement))]);
  if (role === 'school') await claimSchools(conn, creator.id);
  await writeAudit(
    creator, 'user.import', 'class', placement.classId, { role, usernames: accounts.map((account) => account.username) }, conn
  );
}

// GET /api/users - Lấy danh sách tài khoản con (theo phân cấp)
router.get('/', async (req, res) => {
  const actor = req.user;
  const scopes = {
    admin: ["s.role <> 'admin'", []],
    school: ["s.role = 'teacher' AND s.school_id = ?", [actor.id]],
    teacher: [TEACHER_STUDENT_SCOPE, [actor.id, actor.id]],
  };
  const [where, params] = scopes[actor.role];

  const [rows] = await pool.execute(
    `SELECT s.id, s.username, s.full_name, s.role, s.school_id, s.parent_id, s.class_id, c.class_name,
            IF(s.class_id IS NULL, s.class_name, NULL) AS old_class_name,
            s.is_active, s.last_login_at, s.created_at
     FROM users s
     LEFT JOIN classes c ON c.id = s.class_id
     WHERE ${where}
     ORDER BY s.role, c.class_name, s.id`,
    params
  );
  res.json({ users: rows });
});

// PUT /api/users/:id - Cập nhật tài khoản
router.put('/:id', async (req, res) => {
  const target = await findAccountToManage(req.user, toId(req.params.id));
  const body = req.body ?? {};

  const updates = [];
  const values = [];
  const changed = {};

  if (body.full_name !== undefined) {
    const fullName = toText(body.full_name, 'họ tên', { max: 120 });
    if (fullName !== target.full_name) {
      updates.push('full_name = ?');
      values.push(fullName);
      changed.full_name = fullName;
    }
  }

  if (body.is_active !== undefined) {
    if (typeof body.is_active !== 'boolean') throw badRequest('Trạng thái khóa không hợp lệ.');
    if (body.is_active !== Boolean(target.is_active)) {
      updates.push('is_active = ?', 'token_version = token_version + 1');
      values.push(body.is_active ? 1 : 0);
      changed.is_active = body.is_active;
    }
  }

  if (body.password) {
    assertStrongPassword(body.password, target);
    updates.push('password = ?', 'must_change_password = ?');
    values.push(await hashPassword(body.password), mustChangeFirstPassword(target.role));
    if (changed.is_active === undefined) updates.push('token_version = token_version + 1');
    changed.password = 'đặt lại'; // không bao giờ ghi mật khẩu vào nhật kí
  }

  if (updates.length === 0) throw badRequest('Không có thông tin cần cập nhật!');

  // Tên cột trong updates là chuỗi cố định viết sẵn ở trên, giá trị của người dùng luôn đi qua dấu ?
  await withTransaction(async (conn) => {
    await conn.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, [...values, target.id]);
    await writeAudit(req.user, 'user.update', 'user', target.id, changed, conn);
  });
  res.json({ message: 'Cập nhật thành công!' });
});

// DELETE /api/users/:id - Xóa tài khoản
router.delete('/:id', async (req, res) => {
  const target = await findAccountToManage(req.user, toId(req.params.id));

  try {
    await withTransaction(async (conn) => {
      await conn.execute('DELETE FROM users WHERE id = ?', [target.id]);
      await writeAudit(req.user, 'user.delete', 'user', target.id, { username: target.username, role: target.role }, conn);
    });
  } catch (err) {
    // Database không cho xóa khi vẫn còn điểm bài kiểm tra gắn với tài khoản này
    if (isStillReferencedError(err)) {
      throw conflict('Tài khoản này đã có điểm bài kiểm tra nên không xóa được. Bạn khóa tài khoản thay vì xóa nhé.', 'HAS_EXAM_SCORES');
    }
    throw err;
  }
  res.json({ message: 'Xóa tài khoản thành công!' });
});

export default router;
