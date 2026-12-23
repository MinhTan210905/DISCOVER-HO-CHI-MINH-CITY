// npm run admin:create                    -> tạo tài khoản "admin"
// npm run admin:create -- ten_dang_nhap   -> tạo với tên khác
// Tài khoản admin đã có thì lệnh này đặt lại mật khẩu, dùng khi quên mật khẩu quản trị.
import { generatePassword, hashPassword } from '../lib/password.js';
import { toUsername } from '../lib/validate.js';
import { connectAsAdmin, runScript } from './lib.js';

runScript(async () => {
  const username = toUsername(process.argv[2] || 'admin');
  const password = generatePassword();
  const hash = await hashPassword(password);
  const db = await connectAsAdmin();

  const [rows] = await db.execute('SELECT id, role FROM users WHERE username = ?', [username]);
  if (rows[0] && rows[0].role !== 'admin') throw new Error(`"${username}" đang là tài khoản ${rows[0].role}, hãy chọn tên khác.`);

  if (rows[0]) {
    await db.execute(
      'UPDATE users SET password = ?, must_change_password = 1, is_active = 1, token_version = token_version + 1 WHERE id = ?',
      [hash, rows[0].id]
    );
  } else {
    await db.execute(
      "INSERT INTO users (username, password, full_name, role, must_change_password) VALUES (?, ?, 'Hệ thống Admin', 'admin', 1)",
      [username, hash]
    );
  }
  await db.end();

  console.log(`✅ ${rows[0] ? 'Đã đặt lại mật khẩu' : 'Đã tạo tài khoản quản trị'}.`);
  console.log(`   Tên đăng nhập: ${username}`);
  console.log(`   Mật khẩu tạm:  ${password}`);
  console.log('   Mật khẩu chỉ hiện một lần này. Lần đăng nhập đầu web sẽ bắt đổi.');
});
