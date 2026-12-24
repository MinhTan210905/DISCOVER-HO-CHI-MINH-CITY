// Server chạy trên Vercel. File này chỉ nối Vercel với server trong thư mục server/, mọi xử lí nằm ở đó.
// Chạy trên máy thì không dùng file này mà dùng server/index.js.
import { attachDatabasePool } from '@vercel/functions';

// Những giá trị luôn đúng khi chạy trên Vercel, nên không bắt phải khai báo tay.
// Phải đặt trước khi nạp server, vì server đọc cấu hình ngay lúc được nạp.
process.env.NODE_ENV = 'production';
process.env.TRUST_PROXY ??= '1'; // Vercel đứng trước server và tự ghi địa chỉ thật của người gọi
process.env.DB_SSL ??= 'true';
process.env.DB_POOL_SIZE ??= '4';

const { default: app } = await import('../server/app.js');
const { default: pool } = await import('../server/config/db.js');

// Vercel cho server ngủ khi không ai gọi. Dòng này đóng các kết nối database còn mở trước khi ngủ.
attachDatabasePool(pool.pool);

export default app;
