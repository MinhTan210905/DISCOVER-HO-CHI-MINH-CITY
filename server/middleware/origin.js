import { env } from '../config/env.js';
import { forbidden } from '../lib/errors.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

// Chống CSRF: trình duyệt tự gửi cookie kèm request, kể cả khi request xuất phát từ trang web khác.
// Vì vậy mọi request làm thay đổi dữ liệu phải đến từ một trang trong danh sách cho phép.
// Trình duyệt tự ghi header Origin, JavaScript trên trang không sửa được.
export function requireTrustedOrigin(req, res, next) {
  if (SAFE_METHODS.includes(req.method)) return next();

  const origin = req.get('origin');
  const fetchSite = req.get('sec-fetch-site');

  if (origin ? !env.allowedOrigins.includes(origin) : fetchSite === 'cross-site') {
    throw forbidden('Yêu cầu đến từ trang web không được phép.', 'BAD_ORIGIN');
  }
  next();
}
