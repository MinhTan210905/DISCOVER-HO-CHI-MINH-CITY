import { Router } from 'express';
import pool from '../config/db.js';
import { badRequest, forbidden, unauthorized } from '../lib/errors.js';
import { assertStrongPassword, hashPassword, verifyPassword } from '../lib/password.js';
import { endSession, startSession } from '../lib/session.js';
import { writeAudit } from '../lib/audit.js';
import { verifyToken } from '../middleware/auth.js';
import { changePasswordLimiter, forgiveLogin, loginLimiters } from '../middleware/rateLimit.js';

const router = Router();

// Chỉ những cột trình duyệt được phép biết
function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role,
    school_id: user.school_id,
    class_id: user.class_id,
    class_name: user.class_name ?? null,
    must_change_password: Boolean(user.must_change_password),
  };
}

// POST /api/auth/login - Đăng nhập
router.post('/login', loginLimiters, async (req, res) => {
  const { username, password } = req.body ?? {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    throw badRequest('Vui lòng nhập đầy đủ tài khoản và mật khẩu!');
  }

  const [rows] = await pool.execute(
    `SELECT u.id, u.username, u.password, u.full_name, u.role, u.school_id, u.class_id, c.class_name,
            u.is_active, u.token_version, u.must_change_password
     FROM users u
     LEFT JOIN classes c ON c.id = u.class_id
     WHERE u.username = ?`,
    [username.trim()]
  );
  // MySQL so chữ không phân biệt dấu ("ádmin" = "admin"). Phải so lại ở đây, nếu không mỗi cách viết
  // sẽ được đếm như một tài khoản khác và giới hạn số lần sai bị né dễ dàng.
  const user = rows.find((row) => row.username.toLowerCase() === username.trim().toLowerCase());

  // Sai tên hay sai mật khẩu đều trả về cùng một câu, để người lạ không dò được tên nào có thật
  if (!(await verifyPassword(password, user?.password))) {
    throw unauthorized('Tài khoản hoặc mật khẩu không chính xác!', 'INVALID_CREDENTIALS');
  }
  if (!user.is_active) {
    throw forbidden('Tài khoản này đang bị khóa. Bạn liên hệ người quản lí tài khoản nhé.', 'ACCOUNT_DISABLED');
  }

  await Promise.all([
    forgiveLogin(req),
    pool.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]),
  ]);
  startSession(res, user);
  res.json({ message: 'Đăng nhập thành công!', user: toPublicUser(user) });
});

// POST /api/auth/logout - Đăng xuất trên máy này
router.post('/logout', (req, res) => {
  endSession(res);
  res.json({ message: 'Đã đăng xuất.' });
});

// GET /api/auth/me - Lấy thông tin người dùng hiện tại
router.get('/me', verifyToken, (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

// POST /api/auth/change-password - Tự đổi mật khẩu
router.post('/change-password', verifyToken, changePasswordLimiter, async (req, res) => {
  const { current_password: currentPassword, new_password: newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw badRequest('Vui lòng nhập mật khẩu hiện tại.');
  }

  const [rows] = await pool.execute('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!(await verifyPassword(currentPassword, rows[0]?.password))) {
    throw badRequest('Mật khẩu hiện tại không đúng.', 'WRONG_CURRENT_PASSWORD');
  }
  if (newPassword === currentPassword) {
    throw badRequest('Mật khẩu mới phải khác mật khẩu cũ.', 'WEAK_PASSWORD');
  }
  assertStrongPassword(newPassword, req.user);

  // Tăng token_version: mọi phiên đăng nhập cũ, trên mọi máy, đều hết hiệu lực
  await pool.execute(
    'UPDATE users SET password = ?, must_change_password = 0, token_version = token_version + 1 WHERE id = ?',
    [await hashPassword(newPassword), req.user.id]
  );
  await writeAudit(req.user, 'password.change', 'user', req.user.id);

  // Riêng máy đang dùng thì nhận phiên mới, khỏi đăng nhập lại
  startSession(res, { id: req.user.id, token_version: req.user.token_version + 1 });
  res.json({ message: 'Đã đổi mật khẩu.', user: toPublicUser({ ...req.user, must_change_password: 0 }) });
});

export default router;
