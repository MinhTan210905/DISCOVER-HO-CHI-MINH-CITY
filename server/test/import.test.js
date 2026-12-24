import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { baseUsername } from '../lib/username.js';
import { addClass, ids, loginAs, newClient, pool, stop } from './helpers.js';

after(stop);

const who = {};
before(async () => {
  for (const name of ['admin', 'truong_a', 'co_an', 'thay_binh', 'hs_an_1']) who[name] = await loginAs(name);
});

const people = (...names) => names.map((full_name) => ({ full_name }));
const send = (name, body) => who[name]('POST', '/api/users/import', body);

test('đặt tên đăng nhập từ họ tên', () => {
  assert.equal(baseUsername('Lê Gia Hân'), 'hanlg');
  assert.equal(baseUsername('  Đặng   Thị Ánh-Đào '), 'daodta');
  assert.equal(baseUsername('Y'), 'tky');
  assert.equal(baseUsername('Trường Tiểu học Hòa Bình 2', 'school'), 'thhoabinh2');
  assert.equal(baseUsername('Nguyễn Văn An'.normalize('NFD')), 'annv');
});

test('giáo viên thêm cả lớp, học sinh đăng nhập được ngay', async () => {
  const { status, body, headers } = await send('co_an', { class_id: ids['3a'], accounts: people('Lê Gia Hân', 'Lý Giang Hân', 'Lê Gia Hân', 'Võ Khang') });
  assert.equal(status, 201);
  assert.equal(headers.get('cache-control'), 'no-store');
  assert.deepEqual(body.accounts.map((a) => a.username), ['hanlg', 'hanlg2', 'hanlg3', 'khangv']);
  assert.equal(new Set(body.accounts.map((a) => a.password)).size, 4);

  const student = await loginAs('hanlg2', body.accounts[1].password);
  assert.deepEqual([student.user.full_name, student.user.class_name, student.user.must_change_password], ['Lý Giang Hân', '3A', false]);

  const [[log]] = await pool.query("SELECT detail FROM audit_log WHERE action = 'user.import' ORDER BY id DESC LIMIT 1");
  assert.ok(log.detail.includes('khangv'));
  for (const account of body.accounts) assert.ok(!log.detail.includes(account.password), 'nhật kí không giữ mật khẩu');
});

test('dùng tên và mật khẩu có sẵn trong file, sai một dòng thì không tạo ai', async () => {
  const count = async () => (await pool.query('SELECT COUNT(*) AS n FROM users'))[0][0].n;
  const start = await count();
  const bad = [
    [{ full_name: 'Em Một', username: 'co dau cach' }, /^Người thứ 2: Tên đăng nhập/],
    [{ full_name: 'Em Một', password: '123' }, /^Người thứ 2: Mật khẩu/],
    [{ full_name: '   ' }, /^Người thứ 2: Vui lòng nhập họ tên/],
    [null, /^Người thứ 2/],
    [{ full_name: 'Em Một', username: 'EM.HAI' }, /giống nhau/],
    [{ full_name: 'Em Một', username: 'hs_an_1' }, /đã có người dùng: hs_an_1/],
  ];
  for (const [row, message] of bad) {
    const { status, body } = await send('co_an', { class_id: ids['3a'], accounts: [{ full_name: 'Em Hai', username: 'em.hai' }, row] });
    assert.ok([400, 409].includes(status), JSON.stringify(body));
    assert.match(body.message, message);
  }
  assert.equal((await send('co_an', { class_id: ids['3a'], accounts: [] })).status, 400);
  assert.equal((await send('co_an', { class_id: ids['3a'], accounts: people(...Array(61).fill('Đông Quá')) })).status, 400);
  assert.equal(await count(), start);

  const ok = await send('co_an', { class_id: ids['3a'], accounts: [{ full_name: 'Em Hai', username: 'em.hai', password: 'hoasen2026' }, { full_name: 'Hai Em' }] });
  assert.equal(ok.body.accounts[0].password, 'hoasen2026');
  await loginAs('em.hai', 'hoasen2026');
});

test('chỉ thêm được vào lớp mình dạy đã duyệt, đúng cấp dưới của mình', async () => {
  const pending = await addClass('6z', ids.truong_a, ids.co_an, 'pending');
  const one = people('Bé Thử');
  assert.equal((await newClient()('POST', '/api/users/import', { accounts: one })).status, 401);
  assert.equal((await send('hs_an_1', { class_id: ids['3a'], accounts: one })).status, 403);
  assert.equal((await send('thay_binh', { class_id: ids['3a'], accounts: one })).status, 404);
  assert.equal((await send('co_an', { class_id: pending, accounts: one })).status, 404);
  assert.equal((await send('co_an', { accounts: one })).body.code, 'CLASS_REQUIRED');

  const teachers = await send('truong_a', { class_id: ids['3a'], accounts: people('Phạm Thu Hà') });
  const teacher = await loginAs('hapt', teachers.body.accounts[0].password);
  assert.deepEqual([teacher.user.role, teacher.user.school_id, teacher.user.must_change_password], ['teacher', ids.truong_a, true]);

  const schools = await send('admin', { accounts: people('Trường Tiểu học Sao Mai', 'Trường Tiểu học Bình Minh') });
  assert.deepEqual(schools.body.accounts.map((a) => a.username), ['thsaomai', 'thbinhminh']);
  const [rows] = await pool.query("SELECT role, school_id = id AS self FROM users WHERE username IN ('thsaomai', 'thbinhminh')");
  assert.deepEqual(rows.map((r) => [r.role, r.self]), [['school', 1], ['school', 1]]);
});

test('hai giáo viên thêm cùng lúc không bị trùng tên đăng nhập', async () => {
  const names = people(...Array(12).fill('Trần Bảo Ngọc'));
  const [a, b] = await Promise.all([
    send('co_an', { class_id: ids['3a'], accounts: names }),
    send('thay_binh', { class_id: ids['4a'], accounts: names }),
  ]);
  assert.deepEqual([a.status, b.status], [201, 201], JSON.stringify([a.body, b.body]));
  assert.equal(new Set([...a.body.accounts, ...b.body.accounts].map((x) => x.username)).size, 24);
});
