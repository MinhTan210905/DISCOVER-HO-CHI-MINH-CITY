// Vercel chạy file này sau khi dựng web. Thiếu cấu hình hoặc database không trả lời thì dừng ở đây:
// lần đưa lên mạng bị hủy và bản web cũ vẫn chạy, thay vì lên một bản không ai đăng nhập được.
if (process.env.VERCEL_ENV === 'preview') {
  console.log('Bản xem thử: không đụng tới database.');
} else {
  await deploy().catch((err) => {
    console.error(`\n❌ ${err.message}`);
    process.exit(1);
  });
}

async function deploy() {
  process.env.NODE_ENV = 'production';
  const { isHostedDatabase } = await import('../config/database-url.js');
  if (process.env.VERCEL && !isHostedDatabase && !process.env.DB_HOST) {
    throw new Error(
      'Chưa có thông tin database.\n👉 Nối TiDB Cloud với dự án trong trang quản trị Vercel, hoặc thêm DATABASE_URL ở Settings > Environment Variables.'
    );
  }

  // Nạp sau khi đặt NODE_ENV, vì các file này đọc cấu hình ngay lúc được nạp
  await import('../config/env.js');
  process.env.DB_SSL ||= 'true';
  const { dbConfig } = await import('../config/db.js');
  const { connectAsAdmin, runScript } = await import('./lib.js');
  const { migrate } = await import('./migration.js');
  const { resetAdminOnce, secureAccounts } = await import('./accounts.js');
  const { applyDemoData } = await import('./demo.js');

  runScript(async () => {
    await waitForDatabase(connectAsAdmin);
    await assertRightDatabase(connectAsAdmin, dbConfig.database);
    await migrate();

    const db = await connectAsAdmin();
    await secureAccounts(db);
    const resetCode = process.env.ADMIN_RESET?.trim();
    if (resetCode) await resetAdminOnce(db, resetCode);
    if (process.env.DEMO_DATA?.trim()) await applyDemoData(db, process.env.DEMO_DATA);
    await db.end();
  });
}

// Database miễn phí ngủ khi lâu không ai dùng, kết nối đầu tiên có thể bị ngắt giữa chừng.
// Chỉ chờ với lỗi đường truyền; sai mật khẩu hay sai địa chỉ thì dừng ngay.
async function waitForDatabase(connectAsAdmin, attempts = 4) {
  const TEMPORARY = ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EPIPE', 'EAI_AGAIN', 'PROTOCOL_CONNECTION_LOST'];
  for (let attempt = 1; ; attempt += 1) {
    try {
      const server = await connectAsAdmin({ withDatabase: false });
      await server.query('SELECT 1');
      await server.end();
      return;
    } catch (err) {
      if (attempt === attempts || !TEMPORARY.includes(err.code)) throw err;
      console.log(`Database chưa trả lời (${err.code}), thử lại lần ${attempt + 1}...`);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

// Database được chọn còn trống mà dữ liệu cũ nằm ở database khác trên cùng máy chủ thì hỏi lại,
// để web không lên mạng với danh sách lớp trống trơn.
async function assertRightDatabase(connectAsAdmin, target) {
  const server = await connectAsAdmin({ withDatabase: false });
  const [rows] = await server.query(
    `SELECT table_schema AS name FROM information_schema.tables
     WHERE table_name IN ('users', 'classes') GROUP BY table_schema HAVING COUNT(*) = 2`
  );
  await server.end();

  const names = rows.map((row) => row.name);
  if (names.length === 0 || names.includes(target)) return;
  throw new Error(
    `Database "${target}" đang trống, còn dữ liệu cũ nằm ở: ${names.join(', ')}.\n` +
      `👉 Thêm biến DB_NAME = ${names[0]} trên Vercel rồi đưa lên lại.`
  );
}
