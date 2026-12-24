// Việc với tài khoản, dùng chung cho admin:create và db:deploy
import { generatePassword, hashPassword } from '../lib/password.js';

// Mật khẩu mẫu của bản cũ từng nằm công khai trong schema.sql, nên không tài khoản nào được giữ nó
const PUBLIC_SAMPLE_HASH = '$2b$10$rsvaHukZpRAfO15Ba9FcdODaDwVXCaZunOY.Vm8KXc7gNW77uzZAq';

/** Tạo tài khoản quản trị, hoặc đặt lại mật khẩu nếu đã có. Mật khẩu chỉ in ra một lần. */
export async function resetAdmin(db, username) {
  const password = generatePassword();
  const hash = await hashPassword(password);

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

  console.log(`✅ ${rows[0] ? 'Đã đặt lại mật khẩu' : 'Đã tạo tài khoản quản trị'}.`);
  console.log(`   Tên đăng nhập: ${username}`);
  console.log(`   Mật khẩu tạm:  ${password}`);
  console.log('   Mật khẩu chỉ hiện một lần này. Lần đăng nhập đầu web sẽ bắt đổi.');
}

/**
 * Quên mật khẩu quản trị khi web đã lên mạng: đặt biến ADMIN_RESET trên Vercel rồi đưa web lên lại.
 * Mỗi giá trị chỉ dùng được một lần, nên quên xóa biến thì các lần đưa lên sau cũng không đổi mật khẩu nữa.
 */
export async function resetAdminOnce(db, code) {
  const detail = JSON.stringify({ code });
  const [used] = await db.execute("SELECT id FROM audit_log WHERE action = 'password.reset' AND detail = ? LIMIT 1", [detail]);
  if (used.length > 0) {
    console.log(`👉 ADMIN_RESET = ${code} đã dùng rồi nên mật khẩu giữ nguyên. Muốn đặt lại lần nữa thì đổi sang giá trị khác.`);
    return;
  }

  await resetAdmin(db, 'admin');
  await db.execute(
    `INSERT INTO audit_log (action, target_type, target_id, detail)
     SELECT 'password.reset', 'user', id, ? FROM users WHERE username = 'admin'`,
    [detail]
  );
}

/** Trước khi web lên mạng: không tài khoản nào còn mật khẩu mẫu, và phải có người quản trị. */
export async function secureAccounts(db) {
  const [samples] = await db.execute('SELECT username, role FROM users WHERE password = ?', [PUBLIC_SAMPLE_HASH]);
  const sampleAdmins = samples.filter((user) => user.role === 'admin');

  if (samples.length > sampleAdmins.length) {
    // Mật khẩu ngẫu nhiên không ai biết, kể cả người đọc log
    const [result] = await db.execute(
      `UPDATE users SET password = ?, must_change_password = 1, token_version = token_version + 1
       WHERE password = ? AND role <> 'admin'`,
      [await hashPassword(generatePassword(40)), PUBLIC_SAMPLE_HASH]
    );
    console.log(`👉 ${result.affectedRows} tài khoản còn dùng mật khẩu mẫu đã bị đổi mật khẩu. Cấp mật khẩu mới trong trang quản lí.`);
  }

  for (const admin of sampleAdmins) await resetAdmin(db, admin.username);

  const [[{ admins }]] = await db.execute("SELECT COUNT(*) AS admins FROM users WHERE role = 'admin' AND is_active = 1");
  if (admins === 0) await resetAdmin(db, 'admin');
}
