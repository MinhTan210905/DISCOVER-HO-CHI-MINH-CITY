// Tạo hoặc nâng cấp database, giữ nguyên dữ liệu đang có. Dùng cho db:migrate và db:deploy.
import fs from 'node:fs/promises';
import path from 'node:path';
import { dbConfig } from '../config/db.js';
import { connectAsAdmin, DATABASE_DIR, readStatements } from './lib.js';

const MIGRATIONS_DIR = path.join(DATABASE_DIR, 'migrations');

// MySQL không hoàn tác được ALTER TABLE. Nếu lần trước dừng giữa chừng, chạy lại sẽ gặp phần đã làm rồi:
// các lỗi "đã tồn tại" này thì bỏ qua, mọi lỗi khác thì dừng.
const ALREADY_DONE = new Set([
  1060, // cột đã có
  1061, // index đã có
  1091, // khóa cần gỡ đã được gỡ
  1826, 1022, // khóa ngoại đã có (MySQL)
]);
const isAlreadyDone = (err) =>
  ALREADY_DONE.has(err.errno) || (err.errno === 1005 && /errno: 121/.test(err.sqlMessage)); // khóa ngoại đã có (MariaDB)

export async function migrate() {
  const server = await connectAsAdmin({ withDatabase: false });
  const [existing] = await server.query('SHOW DATABASES LIKE ?', [dbConfig.database.replace(/([_%\\])/g, '\\$1')]);
  if (existing.length === 0) {
    await server.query('CREATE DATABASE ?? DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [dbConfig.database]);
    console.log(`Đã tạo database ${dbConfig.database}.`);
  }
  await server.end();

  const db = await connectAsAdmin();

  // Bảng gốc: chỉ tạo bảng còn thiếu. Bỏ qua CREATE DATABASE và USE để luôn dùng đúng DB_NAME.
  for (const statement of await readStatements(path.join(DATABASE_DIR, 'schema.sql'))) {
    if (/^(CREATE\s+DATABASE|USE)\b/i.test(statement)) continue;
    await db.query(statement);
  }

  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(150) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`);
  const [done] = await db.query('SELECT name FROM schema_migrations');
  const applied = new Set(done.map((row) => row.name));

  const files = (await fs.readdir(MIGRATIONS_DIR)).filter((name) => name.endsWith('.sql')).sort();
  let count = 0;
  for (const name of files) {
    if (applied.has(name)) continue;
    console.log(`Đang chạy ${name}...`);
    for (const statement of await readStatements(path.join(MIGRATIONS_DIR, name))) {
      try {
        await db.query(statement);
      } catch (err) {
        if (!isAlreadyDone(err)) throw err;
      }
    }
    await db.query('INSERT INTO schema_migrations (name) VALUES (?)', [name]);
    count += 1;
  }
  console.log(count > 0 ? `✅ Đã nâng cấp xong (${count} file).` : '✅ Database đã mới nhất, không có gì để làm.');
  await db.end();
}

/** Những việc người chạy lệnh còn phải làm tay */
export async function printNextSteps() {
  const db = await connectAsAdmin();
  const [[stats]] = await db.query(`
    SELECT SUM(role = 'admin') AS admins,
           SUM(role = 'student' AND class_id IS NULL) AS unassigned,
           SUM(must_change_password = 1) AS must_change
    FROM users`);
  if (!Number(stats.admins)) console.log('👉 Chưa có tài khoản quản trị. Chạy: npm run admin:create');
  if (Number(stats.unassigned)) console.log(`👉 ${stats.unassigned} học sinh chưa xếp lớp. Trường hoặc giáo viên xếp lại trong trang quản lí.`);
  if (Number(stats.must_change)) console.log(`👉 ${stats.must_change} tài khoản sẽ phải đổi mật khẩu ở lần đăng nhập tới.`);
  await db.end();
}
