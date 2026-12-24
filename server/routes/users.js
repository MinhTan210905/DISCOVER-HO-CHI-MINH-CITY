import { Router } from 'express';
import pool from '../config/db.js';
import { writeAudit } from '../lib/audit.js';
import { isDuplicateError, isStillReferencedError, withTransaction } from '../lib/db.js';
import { badRequest, conflict } from '../lib/errors.js';
import { assertStrongPassword, hashPassword } from '../lib/password.js';
import {
  findAccountToManage,
  findClassToTeach,
  findTeacherInSchool,
  TEACHER_STUDENT_SCOPE,
} from '../lib/permissions.js';
import { optionalId, toId, toText, toUsername } from '../lib/validate.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireRole('admin', 'school', 'teacher'));

// ─── Quy tắc phân cấp ───
// Admin  -> tạo tài khoản "school", "teacher", "student"
// School -> tạo tài khoản "teacher"
// Teacher -> tạo tài khoản "student"

const CREATABLE_ROLES = {
  admin: ['school', 'teacher', 'student'],
  school: ['teacher'],
  teacher: ['student'],
};

// Người lớn phải tự đặt lại mật khẩu ở lần đăng nhập đầu, để người tạo tài khoản không còn biết mật khẩu đó.
// Học sinh tiểu học thì giữ mật khẩu cô phát.
const mustChangeFirstPassword = (role) => (role === 'student' ? 0 : 1);

// Tài khoản mới thuộc trường nào, ai phụ trách, lớp nào
async function resolvePlacement(creator, role, body) {
  if (creator.role === 'school') return { schoolId: creator.id, parentId: creator.id, classId: null };

  if (creator.role === 'teacher') {
    const classId = optionalId(body.class_id, 'Lớp');
    if (classId) await findClassToTeach(creator, classId);
    return { schoolId: creator.school_id, parentId: creator.id, classId };
  }

  if (role === 'school') return { schoolId: null, parentId: creator.id, classId: null };

  const schoolId = toId(body.target_school_id, 'Trường');
  const [schools] = await pool.execute("SELECT id FROM users WHERE id = ? AND role = 'school'", [schoolId]);
  if (!schools[0]) throw badRequest('Trường được chọn không hợp lệ.');
  if (role === 'teacher') return { schoolId, parentId: schoolId, classId: null };

  const teacherId = toId(body.target_parent_id, 'Giáo viên phụ trách');
  if (!(await findTeacherInSchool(schoolId, teacherId))) {
    throw badRequest('Giáo viên được chọn không thuộc trường này.');
  }
  const classId = optionalId(body.class_id, 'Lớp');
  if (classId) {
    const [classes] = await pool.execute(
      "SELECT id FROM classes WHERE id = ? AND school_id = ? AND teacher_id = ? AND approval_status = 'approved'",
      [classId, schoolId, teacherId]
    );
    if (!classes[0]) throw badRequest('Lớp được chọn không do giáo viên này phụ trách.');
  }
  return { schoolId, parentId: teacherId, classId };
}

// POST /api/users - Tạo tài khoản mới (theo phân cấp)
router.post('/', async (req, res) => {
  const creator = req.user;
  const body = req.body ?? {};

  const allowedRoles = CREATABLE_ROLES[creator.role];
  const role = creator.role === 'admin' ? body.target_role || 'school' : allowedRoles[0];
  if (!allowedRoles.includes(role)) throw badRequest('Role không hợp lệ!');

  const username = toUsername(body.username);
  const fullName = toText(body.full_name, 'họ tên', { max: 120 });
  assertStrongPassword(body.password, { role, username });
  const { schoolId, parentId, classId } = await resolvePlacement(creator, role, body);
  const hashedPassword = await hashPassword(body.password);

  try {
    const id = await withTransaction(async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_id, must_change_password)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [username, hashedPassword, fullName, role, parentId, schoolId, classId, mustChangeFirstPassword(role)]
      );
      // Nếu tạo school, set school_id = chính ID vừa tạo
      if (role === 'school') {
        await conn.execute('UPDATE users SET school_id = ? WHERE id = ?', [result.insertId, result.insertId]);
      }
      await writeAudit(creator, 'user.create', 'user', result.insertId, { username, role, class_id: classId }, conn);
      return result.insertId;
    });

    res.status(201).json({
      message: 'Tạo tài khoản thành công!',
      user: { id, username, full_name: fullName, role, class_id: classId },
    });
  } catch (err) {
    if (isDuplicateError(err)) throw conflict('Tên đăng nhập đã tồn tại!', 'USERNAME_TAKEN');
    throw err;
  }
});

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
