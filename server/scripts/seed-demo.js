// npm run db:seed-demo             -> thêm dữ liệu mẫu
// npm run db:seed-demo -- --reset  -> đặt dữ liệu mẫu về như ban đầu
import path from 'node:path';
import { generatePassword, hashPassword } from '../lib/password.js';
import { connectAsAdmin, DATABASE_DIR, readStatements, runScript } from './lib.js';

runScript(async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Không thêm dữ liệu mẫu vào web đang chạy thật.');
  }

  const db = await connectAsAdmin();
  const [[admin]] = await db.query("SELECT MIN(id) AS id FROM users WHERE role = 'admin'");
  if (!admin.id) throw new Error('Chưa có tài khoản quản trị. Chạy trước: npm run admin:create');

  const [[demo]] = await db.query("SELECT COUNT(*) AS total FROM users WHERE username IN ('school_hbt', 'school_ntt')");
  if (demo.total > 0 && !process.argv.includes('--reset')) {
    throw new Error('Dữ liệu mẫu đã có. Thêm -- --reset nếu muốn đặt lại mật khẩu và điểm của các tài khoản mẫu.');
  }

  const password = generatePassword();
  const statements = await readStatements(path.join(DATABASE_DIR, 'seed-demo.sql'), {
    DEMO_PASSWORD_HASH: await hashPassword(password),
    ADMIN_ID: String(admin.id),
  });
  await db.beginTransaction();
  for (const statement of statements) await db.query(statement);
  await db.commit();
  await db.end();

  console.log('✅ Đã thêm dữ liệu mẫu.');
  console.log('   Trường:    school_hbt, school_ntt');
  console.log('   Giáo viên: gv_hbt_01, gv_hbt_02, gv_ntt_01, gv_ntt_02');
  console.log('   Học sinh:  hs_hbt_3a_01 đến hs_hbt_3a_10, hs_hbt_4a_01, hs_ntt_3b_01...');
  console.log(`   Mật khẩu chung của các tài khoản mẫu: ${password}`);
  console.log('   Mật khẩu chỉ hiện một lần này.');
});
