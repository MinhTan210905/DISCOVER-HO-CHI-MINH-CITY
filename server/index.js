import app from './app.js';
import pool from './config/db.js';
import { env } from './config/env.js';

// Start server
app.listen(env.port, () => {
  console.log(`🚀 Server chạy tại http://localhost:${env.port}`);
  console.log(`📋 API Health: http://localhost:${env.port}/api/health`);
});

// Test kết nối
pool
  .execute('SELECT must_change_password FROM users LIMIT 1')
  .then(() => console.log('✅ Kết nối MySQL thành công!'))
  .catch((err) => {
    if (err.code === 'ER_BAD_FIELD_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
      console.error('❌ Database chưa được nâng cấp. Bạn chạy: npm run db:migrate');
    } else {
      console.error('❌ Lỗi kết nối MySQL:', err.message);
    }
  });
