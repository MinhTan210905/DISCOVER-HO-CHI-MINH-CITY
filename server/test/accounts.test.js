// Đặt lại mật khẩu quản trị khi web đã lên mạng (biến ADMIN_RESET)
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { loginAs, newClient, pool, stop } from './helpers.js';
import { resetAdmin, resetAdminOnce } from '../scripts/accounts.js';

after(stop);

// Chạy một việc rồi lấy những gì nó in ra
async function printed(work) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    await work();
  } finally {
    console.log = original;
  }
  return lines.join('\n');
}
const temporaryPassword = (text) => text.match(/Mật khẩu tạm:\s+(\S+)/)?.[1];

test('quên mật khẩu quản trị thì đặt lại được, mỗi giá trị chỉ một lần', async () => {
  const forgotten = temporaryPassword(await printed(() => resetAdmin(pool, 'admin')));
  const oldSession = await loginAs('admin', forgotten);

  const fresh = temporaryPassword(await printed(() => resetAdminOnce(pool, 'lan-1')));
  assert.ok(fresh && fresh !== forgotten);
  assert.equal((await oldSession('GET', '/api/auth/me')).status, 401, 'phiên cũ phải hỏng ngay');
  assert.equal((await newClient()('POST', '/api/auth/login', { username: 'admin', password: forgotten })).status, 401);

  const admin = await loginAs('admin', fresh);
  assert.ok(admin.user.must_change_password, 'phải đổi mật khẩu tạm ở lần đăng nhập đầu');

  // Những lần đưa web lên sau vẫn còn biến cũ thì không được đổi mật khẩu
  const again = await printed(() => resetAdminOnce(pool, 'lan-1'));
  assert.equal(temporaryPassword(again), undefined);
  assert.equal((await admin('GET', '/api/auth/me')).status, 200);

  assert.ok(temporaryPassword(await printed(() => resetAdminOnce(pool, 'lan-2'))));
  assert.equal((await admin('GET', '/api/auth/me')).status, 401);
});
