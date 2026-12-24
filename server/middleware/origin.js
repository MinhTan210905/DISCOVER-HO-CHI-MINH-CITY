import { env } from '../config/env.js';
import { forbidden } from '../lib/errors.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

// Trang nằm cùng địa chỉ với API (cách chạy trên Vercel) thì luôn được phép.
// Trang lạ không giả được: trình duyệt ghi Origin theo trang thật và ghi Host theo địa chỉ nó đang gọi.
const isSameOrigin = (req, origin) => origin === `${req.protocol}://${req.get('host')}`;

// Chống CSRF: trình duyệt tự gửi cookie kèm request, kể cả khi request xuất phát từ trang web khác.
// Vì vậy mọi request làm thay đổi dữ liệu phải đến từ một trang trong danh sách cho phép.
// Trình duyệt tự ghi header Origin, JavaScript trên trang không sửa được.
export function requireTrustedOrigin(req, res, next) {
  if (SAFE_METHODS.includes(req.method)) return next();

  const origin = req.get('origin');
  const fetchSite = req.get('sec-fetch-site');

  const isTrusted = origin
    ? isSameOrigin(req, origin) || env.allowedOrigins.includes(origin)
    : fetchSite !== 'cross-site';
  if (!isTrusted) {
    throw forbidden('Yêu cầu đến từ trang web không được phép.', 'BAD_ORIGIN');
  }
  next();
}
