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
  if (process.env.VERCEL && !process.env.DATABASE_URL?.trim() && !process.env.DB_HOST) {
    console.error('\n❌ Chưa có DATABASE_URL.');
    console.error('👉 Chép Service URI của MySQL trên Aiven vào Settings > Environment Variables, môi trường Production.');
    process.exit(1);
  }

  // Nạp sau khi đặt NODE_ENV, vì các file này đọc cấu hình ngay lúc được nạp
  await import('../config/env.js');
  process.env.DB_SSL ||= 'true';
  const { dbConfig } = await import('../config/db.js');
  const { connectAsAdmin, runScript } = await import('./lib.js');
  const { migrate } = await import('./migration.js');
  const { secureAccounts } = await import('./accounts.js');

  runScript(async () => {
    await assertRightDatabase(connectAsAdmin, dbConfig.database);
    await migrate();

    const db = await connectAsAdmin();
    await secureAccounts(db);
    await db.end();
  });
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
