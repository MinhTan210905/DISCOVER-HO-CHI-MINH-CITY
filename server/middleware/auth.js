import pool from '../config/db.js';
import { forbidden, unauthorized } from '../lib/errors.js';
import { endSession, readSession } from '../lib/session.js';

// Các đường dẫn vẫn dùng được khi tài khoản đang bị buộc đổi mật khẩu
const ALLOWED_BEFORE_PASSWORD_CHANGE = ['/api/auth/me', '/api/auth/logout', '/api/auth/change-password'];

export async function loadActiveUser(userId) {
  const [rows] = await pool.execute(
    `SELECT u.id, u.username, u.full_name, u.role, u.parent_id, u.school_id, u.class_id, c.class_name,
            u.is_active, u.token_version, u.must_change_password
     FROM users u
     LEFT JOIN classes c ON c.id = u.class_id
     WHERE u.id = ?`,
    [userId]
  );
  return rows[0] || null;
}

// Middleware kiểm tra người dùng đã đăng nhập chưa.
// Mỗi request đều đọc lại tài khoản, nên khóa tài khoản hay đổi quyền có hiệu lực ngay.
export const verifyToken = async (req, res, next) => {
  const session = readSession(req);
  const user = session && (await loadActiveUser(session.userId));

  if (!user || !user.is_active || user.token_version !== session.tokenVersion) {
    endSession(res);
    throw unauthorized('Phiên đăng nhập đã hết hạn, bạn đăng nhập lại nhé.');
  }

  if (user.must_change_password && !ALLOWED_BEFORE_PASSWORD_CHANGE.includes(req.originalUrl.split('?')[0])) {
    throw forbidden('Bạn cần đổi mật khẩu trước khi dùng tiếp.', 'MUST_CHANGE_PASSWORD');
  }

  req.user = user;
  next();
};

// Middleware kiểm tra quyền truy cập theo Role
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw forbidden('Bạn không có quyền truy cập!');
    }
    next();
  };
};
