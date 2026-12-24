import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1'];
export const isLocalHost = (host) => LOCAL_HOSTS.includes(host);

// Chuỗi kết nối có khi trỏ vào một database của chính hệ thống. Web cần database riêng nên bỏ qua các tên này.
const SYSTEM_DATABASES = ['', 'sys', 'mysql', 'information_schema', 'performance_schema'];
const DEFAULT_DATABASE = 'khampha_tphcm';
const pickDatabase = (name) => (SYSTEM_DATABASES.includes((name || '').toLowerCase()) ? DEFAULT_DATABASE : name);

// Tách chuỗi kết nối dạng mysql://tên:mật-khẩu@máy-chủ:cổng/database (TiDB Cloud, Aiven và nhiều nơi khác dùng dạng này)
// Chuỗi có mật khẩu bên trong nên không câu báo lỗi nào được in lại nó.
export function parseDatabaseUrl(text) {
  const value = text.trim().replace(/^["']|["']$/g, '');
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('DATABASE_URL không đúng dạng. Chép nguyên chuỗi kết nối, bắt đầu bằng mysql://');
  }
  if (url.protocol !== 'mysql:') throw new Error('DATABASE_URL phải bắt đầu bằng mysql://');

  const password = decodeURIComponent(url.password);
  // Khi mật khẩu còn bị che, trang quản trị hiện chữ thay thế. Chép bằng nút Copy thì ra mật khẩu thật.
  if (!password || /REVEAL|PASSWORD|^[*•]+$|^<.*>$/i.test(password)) {
    throw new Error('DATABASE_URL chưa có mật khẩu thật. Chép chuỗi kết nối bằng nút Copy, sau khi đã tạo mật khẩu.');
  }

  return {
    DB_HOST: url.hostname.replace(/^\[|\]$/g, ''),
    DB_PORT: url.port || '3306',
    DB_USER: decodeURIComponent(url.username),
    DB_PASS: password,
    DB_NAME: pickDatabase(decodeURIComponent(url.pathname.slice(1))),
  };
}

// Sinh khóa kí phiên đăng nhập từ mật khẩu database bằng HKDF, để khi đưa lên mạng khỏi phải tạo thêm một chuỗi.
// HKDF chỉ đi một chiều: có khóa này cũng không tính ngược ra mật khẩu. Người biết mật khẩu database vốn đã
// sửa được mọi dữ liệu, nên cách này không mở thêm đường nào. Chỉ dùng với mật khẩu dài do nhà cung cấp tạo ngẫu nhiên.
const MIN_PASSWORD_TO_DERIVE = 16;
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

// Các biến TIDB_... do phần kết nối TiDB Cloud của Vercel tự điền
export function readTidbVariables(vars) {
  return {
    DB_HOST: vars.TIDB_HOST,
    DB_PORT: vars.TIDB_PORT || '4000',
    DB_USER: vars.TIDB_USER,
    DB_PASS: vars.TIDB_PASSWORD,
    DB_NAME: pickDatabase(vars.TIDB_DATABASE),
  };
}

function readHostedDatabase() {
  if (process.env.DATABASE_URL?.trim()) return parseDatabaseUrl(process.env.DATABASE_URL);
  if (process.env.TIDB_HOST) return readTidbVariables(process.env);
  return null;
}

// Biến DB_... khai báo riêng thì được ưu tiên hơn phần tương ứng ở trên
const hosted = readHostedDatabase();
export const isHostedDatabase = Boolean(hosted);
if (hosted) {
  for (const [key, value] of Object.entries(hosted)) process.env[key] ||= value;
  if (!isLocalHost(process.env.DB_HOST)) process.env.DB_SSL ||= 'true';
}
