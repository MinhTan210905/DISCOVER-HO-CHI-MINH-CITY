// npm run admin:create                    -> tạo tài khoản "admin"
// npm run admin:create -- ten_dang_nhap   -> tạo với tên khác
// Tài khoản admin đã có thì lệnh này đặt lại mật khẩu, dùng khi quên mật khẩu quản trị.
import { toUsername } from '../lib/validate.js';
import { resetAdmin } from './accounts.js';
import { connectAsAdmin, runScript } from './lib.js';

runScript(async () => {
  const db = await connectAsAdmin();
  await resetAdmin(db, toUsername(process.argv[2] || 'admin'));
  await db.end();
});
