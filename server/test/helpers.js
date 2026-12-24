// Dựng một database riêng tên <DB_NAME>_test, chạy server thật trên đó rồi gọi API như trình duyệt.
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });
if (!['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST || 'localhost')) {
  throw new Error('Chỉ chạy test với MySQL trên máy của bạn, không chạy với database thật.');
}

process.env.NODE_ENV = 'test';
process.env.DB_NAME = `${process.env.DB_NAME || 'khampha_tphcm'}_test`;
process.env.JWT_SECRET = crypto.randomBytes(48).toString('base64url');
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.COOKIE_SAMESITE = 'lax';
process.env.TRUST_PROXY = '1'; // để mỗi test giả làm một máy khác nhau
process.env.GEMINI_API_KEY = 'khoa-gia-de-test';

const { connectAsAdmin } = await import('../scripts/lib.js');
const { hashPassword } = await import('../lib/password.js');

export const PASSWORD = 'mat-khau-de-test-9';
export const ORIGIN = 'http://localhost:5173';

const server = await connectAsAdmin({ withDatabase: false });
await server.query('DROP DATABASE IF EXISTS ??', [process.env.DB_NAME]);
await server.end();
const migrated = spawnSync(process.execPath, ['scripts/migrate.js'], { env: process.env, encoding: 'utf8' });
if (migrated.status !== 0) throw new Error(migrated.stderr || migrated.stdout);

export const { default: pool } = await import('../config/db.js');
const { default: app } = await import('../app.js');
const listener = await new Promise((resolve) => {
  const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
});
export const BASE = `http://127.0.0.1:${listener.address().port}`;

export async function stop() {
  listener.closeAllConnections();
  listener.close();
  await pool.end();
}

let nextIp = 1;

// Mỗi client là một trình duyệt: có hộp cookie riêng và địa chỉ mạng riêng
export function newClient({ ip = `10.0.${nextIp >> 8}.${nextIp++ & 255}`, origin = ORIGIN } = {}) {
  let cookie = '';
  const client = async (method, path, body, extra = {}) => {
    const response = await fetch(BASE + path, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(origin ? { Origin: origin } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
        'X-Forwarded-For': ip,
        ...extra.headers,
      },
      body: extra.raw ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) cookie = /^[^=]+=;/.test(setCookie) ? '' : setCookie.split(';')[0];
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null, headers: response.headers };
  };
  client.getCookie = () => cookie;
  client.setCookie = (value) => { cookie = value; };
  return client;
}

export async function loginAs(username, password = PASSWORD, options) {
  const client = newClient(options);
  const result = await client('POST', '/api/auth/login', { username, password });
  if (result.status !== 200) throw new Error(`Không đăng nhập được ${username}: ${JSON.stringify(result.body)}`);
  client.user = result.body.user;
  return client;
}

// Hai trường. Trường A có cô An (lớp 3A) và thầy Bình (lớp 4A), trường B có cô Chi (lớp 3B).
export const ids = {};
const hash = await hashPassword(PASSWORD);

export async function addUser(key, role, { parent = null, school = null, classId = null, mustChange = 0 } = {}) {
  const [result] = await pool.execute(
    `INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_id, must_change_password)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [key, hash, `Tên ${key}`, role, parent, school, classId, mustChange]
  );
  ids[key] = result.insertId;
  if (role === 'school') await pool.execute('UPDATE users SET school_id = id WHERE id = ?', [result.insertId]);
  return result.insertId;
}

export async function addClass(key, school, teacher, status = 'approved') {
  const [result] = await pool.execute(
    'INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by) VALUES (?, ?, ?, ?, ?)',
    [school, key.toUpperCase(), teacher, status, school]
  );
  ids[key] = result.insertId;
  return result.insertId;
}

await addUser('admin', 'admin');
await addUser('truong_a', 'school', { parent: ids.admin });
await addUser('truong_b', 'school', { parent: ids.admin });
await addUser('co_an', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
await addUser('thay_binh', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
await addUser('co_chi', 'teacher', { parent: ids.truong_b, school: ids.truong_b });
await addClass('3a', ids.truong_a, ids.co_an);
await addClass('4a', ids.truong_a, ids.thay_binh);
await addClass('3b', ids.truong_b, ids.co_chi);
await addUser('hs_an_1', 'student', { parent: ids.co_an, school: ids.truong_a, classId: ids['3a'] });
await addUser('hs_an_2', 'student', { parent: ids.co_an, school: ids.truong_a, classId: ids['3a'] });
await addUser('hs_an_le', 'student', { parent: ids.co_an, school: ids.truong_a });
await addUser('hs_binh_1', 'student', { parent: ids.thay_binh, school: ids.truong_a, classId: ids['4a'] });
await addUser('hs_chi_1', 'student', { parent: ids.co_chi, school: ids.truong_b, classId: ids['3b'] });

export async function addExam(classKey, teacherKey, title = 'Bài kiểm tra') {
  const [result] = await pool.execute(
    "INSERT INTO exams (class_id, title, exam_date, max_score, created_by) VALUES (?, ?, '2026-12-01', 10, ?)",
    [ids[classKey], title, ids[teacherKey]]
  );
  return result.insertId;
}
