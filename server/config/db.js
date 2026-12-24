import fs from 'node:fs';
import mysql from 'mysql2/promise';
import { isLocalHost, normalizePem } from './database-url.js';

// Mã hóa đường truyền tới database khi database nằm ở máy khác (vd: TiDB Cloud, Aiven)
function readSslOptions() {
  if (process.env.DB_SSL !== 'true') return undefined;

  const ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  if (process.env.DB_SSL_CA_FILE) {
    ssl.ca = fs.readFileSync(process.env.DB_SSL_CA_FILE, 'utf8');
  } else if (process.env.DB_SSL_CA) {
    ssl.ca = normalizePem(process.env.DB_SSL_CA);
  } else {
    // Không có CA riêng thì tin các CA công cộng, như trình duyệt. Ai cũng xin được chứng chỉ công cộng cho tên miền
    // của họ, nên phải kiểm tra thêm chứng chỉ này đúng là của máy chủ mình gọi. mysql2 mặc định bỏ qua bước này.
    ssl.verifyIdentity = true;
  }
  return ssl;
}

export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'khampha_tphcm',
  charset: 'utf8mb4',
  ssl: readSslOptions(),
};

// MySQL 8 cần trao đổi khóa công khai khi đăng nhập mà không có SSL. Làm vậy trên cùng một máy thì an toàn,
// còn qua mạng thì có thể bị kẻ đứng giữa tráo khóa, nên database ở máy khác bắt buộc phải bật DB_SSL.
if (!dbConfig.ssl && isLocalHost(dbConfig.host)) dbConfig.allowPublicKeyRetrieval = true;

if (!dbConfig.ssl && !isLocalHost(dbConfig.host)) {
  console.warn('⚠️  Database ở máy khác nhưng DB_SSL chưa bật: mật khẩu và dữ liệu đang đi qua mạng không mã hóa.');
}

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  maxIdle: 1,
  connectTimeout: 10000, // database miễn phí có thể đang ngủ, lần gọi đầu cần thêm vài giây
  idleTimeout: 5000, // trả lại kết nối không dùng, vì gói MySQL miễn phí giới hạn số kết nối
  queueLimit: 0,
});

export default pool;
