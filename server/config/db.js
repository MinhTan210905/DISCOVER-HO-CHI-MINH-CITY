import fs from 'node:fs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1'];

// Mã hóa đường truyền tới database khi database nằm ở máy khác (vd: Aiven)
function readSslOptions() {
  if (process.env.DB_SSL !== 'true') return undefined;

  const ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  if (process.env.DB_SSL_CA_FILE) {
    ssl.ca = fs.readFileSync(process.env.DB_SSL_CA_FILE, 'utf8');
  } else if (process.env.DB_SSL_CA) {
    ssl.ca = process.env.DB_SSL_CA.replace(/\\n/g, '\n');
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
if (!dbConfig.ssl && LOCAL_HOSTS.includes(dbConfig.host)) dbConfig.allowPublicKeyRetrieval = true;

if (!dbConfig.ssl && !LOCAL_HOSTS.includes(dbConfig.host)) {
  console.warn('⚠️  Database ở máy khác nhưng DB_SSL chưa bật: mật khẩu và dữ liệu đang đi qua mạng không mã hóa.');
}

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  maxIdle: 1,
  connectTimeout: 5000,
  idleTimeout: 5000, // trả lại kết nối không dùng, vì gói MySQL miễn phí giới hạn số kết nối
  queueLimit: 0,
});

export default pool;
