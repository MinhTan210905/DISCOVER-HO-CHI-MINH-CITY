import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1'];
export const isLocalHost = (host) => LOCAL_HOSTS.includes(host);

// Tách chuỗi kết nối, Aiven gọi là Service URI: mysql://tên:mật-khẩu@máy-chủ:cổng/database?ssl-mode=REQUIRED
// Chuỗi có mật khẩu bên trong nên không câu báo lỗi nào được in lại nó.
export function parseDatabaseUrl(text) {
  const value = text.trim().replace(/^["']|["']$/g, '');
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('DATABASE_URL không đúng dạng. Chép nguyên chuỗi Service URI, bắt đầu bằng mysql://');
  }
  if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL phải bắt đầu bằng mysql://');

  const password = decodeURIComponent(url.password);
  // Khi mật khẩu còn bị che, trang Aiven hiện chữ thay thế. Chép bằng nút Copy thì ra mật khẩu thật.
  if (!password || /REVEAL|^[*•]+$/i.test(password)) {
    throw new Error('DATABASE_URL chưa có mật khẩu thật. Trên Aiven, bấm nút Copy cạnh Service URI thay vì bôi đen.');
  }

  return {
    DB_HOST: url.hostname.replace(/^\[|\]$/g, ''),
    DB_PORT: url.port || '3306',
    DB_USER: decodeURIComponent(url.username),
    DB_PASS: password,
    DB_NAME: decodeURIComponent(url.pathname.slice(1)) || 'defaultdb',
  };
}

// Sinh khóa kí phiên đăng nhập từ mật khẩu database bằng HKDF, để khi đưa lên mạng khỏi phải tạo thêm một chuỗi.
// HKDF chỉ đi một chiều: có khóa này cũng không tính ngược ra mật khẩu. Người biết mật khẩu database vốn đã
// sửa được mọi dữ liệu, nên cách này không mở thêm đường nào. Chỉ dùng khi mật khẩu đủ dài và ngẫu nhiên.
const MIN_PASSWORD_TO_DERIVE = 20;
export function deriveJwtSecret(password) {
  if (!password || password.length < MIN_PASSWORD_TO_DERIVE) return '';
  return Buffer.from(crypto.hkdfSync('sha256', password, 'khampha-tphcm', 'khoa-phien-dang-nhap-v1', 48)).toString('base64url');
}

// Ô nhập trên web hay làm mất dấu xuống dòng của file chứng chỉ, nên xếp lại cho đúng dạng
export function normalizePem(text) {
  const certificates = [...text.matchAll(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/g)];
  if (certificates.length === 0) {
    throw new Error('DB_SSL_CA phải là toàn bộ nội dung file ca.pem, từ dòng BEGIN CERTIFICATE tới dòng END CERTIFICATE.');
  }
  return certificates
    .map(([, body]) => body.replace(/\\n|\s/g, '').match(/.{1,64}/g).join('\n'))
    .map((body) => `-----BEGIN CERTIFICATE-----\n${body}\n-----END CERTIFICATE-----\n`)
    .join('');
}

// Biến DB_... khai báo riêng thì được ưu tiên hơn phần tương ứng trong DATABASE_URL
if (process.env.DATABASE_URL?.trim()) {
  for (const [key, value] of Object.entries(parseDatabaseUrl(process.env.DATABASE_URL))) process.env[key] ||= value;
  if (!isLocalHost(process.env.DB_HOST)) process.env.DB_SSL ||= 'true';
}
