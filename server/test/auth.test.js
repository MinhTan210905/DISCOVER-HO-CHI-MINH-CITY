import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { addUser, BASE, ids, loginAs, newClient, PASSWORD, pool, stop } from './helpers.js';
import { DatabaseStore } from '../lib/rateLimitStore.js';

after(stop);

test('đăng nhập trả cookie HttpOnly, không trả token cho JavaScript', async () => {
  const client = newClient();
  const res = await client('POST', '/api/auth/login', { username: 'co_an', password: PASSWORD });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('set-cookie'), /HttpOnly/);
  assert.match(res.headers.get('set-cookie'), /SameSite=Lax/);
  assert.equal(res.body.token, undefined);
  assert.equal(JSON.stringify(res.body).includes('$2b$'), false);
  assert.equal((await client('GET', '/api/auth/me')).body.user.username, 'co_an');
});

test('sai tên và sai mật khẩu trả về y hệt nhau', async () => {
  const wrongName = await newClient()('POST', '/api/auth/login', { username: 'khong_co_that', password: 'abc' });
  const wrongPassword = await newClient()('POST', '/api/auth/login', { username: 'co_an', password: 'abc' });
  assert.equal(wrongName.status, 401);
  assert.deepEqual(wrongName.body, wrongPassword.body);
});

test('chuỗi SQL trong ô đăng nhập chỉ là chữ', async () => {
  const res = await newClient()('POST', '/api/auth/login', { username: "admin' OR '1'='1' -- ", password: 'x' });
  assert.equal(res.status, 401);
});

test('sai 5 lần thì máy đó bị chặn với tài khoản đó, bạn cùng mạng vẫn đăng nhập được', async () => {
  const ip = '10.9.9.9';
  const attacker = newClient({ ip });
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await attacker('POST', '/api/auth/login', { username: 'co_an', password: `sai${i}` })).status, 401);
  }
  const blocked = await attacker('POST', '/api/auth/login', { username: 'co_an', password: PASSWORD });
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get('retry-after')) > 0);

  await loginAs('hs_an_1', PASSWORD, { ip }); // cùng mạng, tài khoản khác
  await loginAs('co_an'); // cô An ở mạng khác không bị vạ lây
});

test('không né được giới hạn bằng cách viết tên đăng nhập kiểu khác', async () => {
  // MySQL coi "có_an" và "co_an" là một, nên nếu server không so lại tên thì mỗi cách viết được thêm 5 lần thử
  for (const variant of ['có_an', 'cô_an', 'çò_an', 'ｃo_an', 'co_\u200ban']) {
    const { status } = await newClient()('POST', '/api/auth/login', { username: variant, password: PASSWORD });
    assert.equal(status, 401, variant);
  }
  const upper = await newClient()('POST', '/api/auth/login', { username: ' CO_AN ', password: PASSWORD });
  assert.equal(upper.status, 200);
});

test('khóa tài khoản thì phiên đang mở mất hiệu lực ngay', async () => {
  await addUser('gv_bi_khoa', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
  const victim = await loginAs('gv_bi_khoa');
  const school = await loginAs('truong_a');
  assert.equal((await victim('GET', '/api/users')).status, 200);
  assert.equal((await school('PUT', `/api/users/${ids.gv_bi_khoa}`, { is_active: false })).status, 200);
  assert.equal((await victim('GET', '/api/users')).status, 401);

  const again = await newClient()('POST', '/api/auth/login', { username: 'gv_bi_khoa', password: PASSWORD });
  assert.equal(again.status, 403);
  assert.equal(again.body.code, 'ACCOUNT_DISABLED');
});

test('khóa thẳng trong database cũng chặn được phiên đang mở', async () => {
  await addUser('gv_khoa_db', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
  const victim = await loginAs('gv_khoa_db');
  await pool.execute('UPDATE users SET is_active = 0 WHERE id = ?', [ids.gv_khoa_db]);
  assert.equal((await victim('GET', '/api/users')).status, 401);
});

test('hạ quyền trong database có hiệu lực ngay, không chờ token hết hạn', async () => {
  await addUser('truong_tam', 'school', { parent: ids.admin });
  const client = await loginAs('truong_tam');
  assert.equal((await client('GET', '/api/users')).status, 200);
  await pool.execute("UPDATE users SET role = 'student' WHERE id = ?", [ids.truong_tam]);
  assert.equal((await client('GET', '/api/users')).status, 403);
});

test('token tự chế không qua được', async () => {
  const fake = [
    jwt.sign({ tv: 0 }, 'change_this_to_a_long_random_secret', { subject: String(ids.admin), issuer: 'khampha-tphcm' }),
    jwt.sign({ tv: 0 }, null, { algorithm: 'none', subject: String(ids.admin), issuer: 'khampha-tphcm' }),
    'khong-phai-token',
  ];
  for (const token of fake) {
    const client = newClient();
    client.setCookie(`kp_session=${token}`);
    assert.equal((await client('GET', '/api/users')).status, 401);
  }
});

test('đổi mật khẩu: máy khác bị đăng xuất, máy đang dùng thì không', async () => {
  await addUser('gv_doi_mk', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
  const laptop = await loginAs('gv_doi_mk');
  const phone = await loginAs('gv_doi_mk');
  const change = (body) => laptop('POST', '/api/auth/change-password', body);

  assert.equal((await change({ current_password: 'sai', new_password: 'mot-mat-khau-moi-1' })).status, 400);
  assert.equal((await change({ current_password: PASSWORD, new_password: 'ngan' })).body.code, 'WEAK_PASSWORD');
  assert.equal((await change({ current_password: PASSWORD, new_password: 'matkhau123' })).body.code, 'WEAK_PASSWORD');
  assert.equal((await change({ current_password: PASSWORD, new_password: 'mot-mat-khau-moi-1' })).status, 200);

  assert.equal((await laptop('GET', '/api/auth/me')).status, 200);
  assert.equal((await phone('GET', '/api/auth/me')).status, 401);
});

test('tài khoản phải đổi mật khẩu thì chưa làm được gì khác', async () => {
  await addUser('gv_moi', 'teacher', { parent: ids.truong_a, school: ids.truong_a, mustChange: 1 });
  const client = await loginAs('gv_moi');
  const blocked = await client('GET', '/api/users');
  assert.equal(blocked.status, 403);
  assert.equal(blocked.body.code, 'MUST_CHANGE_PASSWORD');

  await client('POST', '/api/auth/change-password', { current_password: PASSWORD, new_password: 'mot-mat-khau-moi-1' });
  assert.equal((await client('GET', '/api/users')).status, 200);
});

test('trang web lạ không mượn được cookie để thay đổi dữ liệu (CSRF)', async () => {
  const teacher = await loginAs('co_an');
  const evil = newClient({ origin: 'https://trang-la.example' });
  evil.setCookie(teacher.getCookie());

  const res = await evil('DELETE', `/api/users/${ids.hs_an_le}`);
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'BAD_ORIGIN');
  assert.equal(res.headers.get('access-control-allow-origin'), null);

  const read = await evil('GET', '/api/users'); // trình duyệt sẽ không cho trang lạ đọc vì thiếu header này
  assert.equal(read.headers.get('access-control-allow-origin'), null);
});

test('web và API chung địa chỉ thì được phép mà không cần khai báo', async () => {
  const client = newClient({ origin: BASE });
  assert.equal((await client('POST', '/api/auth/login', { username: 'co_an', password: PASSWORD })).status, 200);
  assert.equal((await client('POST', '/api/auth/logout')).status, 200);
});

test('nhiều bản server dùng chung một bộ đếm, hết giờ thì đếm lại từ đầu', async () => {
  const [first, second] = [new DatabaseStore('thu'), new DatabaseStore('thu')];
  first.init({ windowMs: 60000 });
  second.init({ windowMs: 60000 });

  const hits = await Promise.all([first, second, first, second].map((store) => store.increment('may-a')));
  assert.equal(Math.max(...hits.map((hit) => hit.totalHits)), 4);
  assert.equal((await second.increment('may-b')).totalHits, 1);

  await pool.execute('UPDATE rate_limits SET expires_at = NOW() - INTERVAL 1 SECOND');
  assert.equal((await first.increment('may-a')).totalHits, 1);
});

test('dữ liệu hỏng trả 4xx và không lộ chi tiết bên trong', async () => {
  const client = newClient();
  const broken = await client('POST', '/api/auth/login', undefined, { raw: '{"username":', headers: { 'Content-Type': 'application/json' } });
  assert.equal(broken.status, 400);
  assert.equal((await client('POST', '/api/auth/login', { username: { a: 1 }, password: ['x'] })).status, 400);
  assert.equal((await client('POST', '/api/auth/login', { username: 'a'.repeat(60000), password: 'x' })).status, 413);
  assert.equal((await client('GET', '/api/khong-co')).status, 404);
  assert.equal(broken.headers.get('x-powered-by'), null);
  assert.equal(/SyntaxError|node_modules/.test(JSON.stringify(broken.body)), false);
});
