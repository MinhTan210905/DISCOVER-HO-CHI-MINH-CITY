import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { dbConfig } from '../config/db.js';

export const DATABASE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../database');

// Lệnh quản trị cần quyền tạo bảng, còn web chạy hằng ngày thì không.
// Nếu có tài khoản MySQL riêng cho việc này, khai báo DB_ADMIN_USER và DB_ADMIN_PASS.
export function connectAsAdmin({ withDatabase = true } = {}) {
  const { database, ...rest } = dbConfig;
  return mysql.createConnection({
    ...rest,
    user: process.env.DB_ADMIN_USER || rest.user,
    password: process.env.DB_ADMIN_USER ? process.env.DB_ADMIN_PASS || '' : rest.password,
    ...(withDatabase ? { database } : {}),
  });
}

// Tách file .sql thành từng câu lệnh. Quy ước: mỗi câu kết thúc bằng dấu ; ở cuối dòng.
export async function readStatements(file, replacements = {}) {
  let sql = await fs.readFile(file, 'utf8');
  for (const [key, value] of Object.entries(replacements)) sql = sql.replaceAll(`{{${key}}}`, () => value);

  return sql
    .replace(/^\s*--.*$/gm, '')
    .split(/;[ \t]*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export function runScript(work) {
  work()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(`\n❌ ${err.sqlMessage || err.message}`);
      process.exit(1);
    });
}
