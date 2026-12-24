// Vercel chạy file này sau khi dựng web. Thiếu cấu hình hoặc database không trả lời thì dừng ở đây:
// lần đưa lên mạng bị hủy và bản web cũ vẫn chạy, thay vì lên một bản không ai đăng nhập được.
if (process.env.VERCEL_ENV === 'preview') {
  console.log('Bản xem thử: không đụng tới database.');
} else {
  process.env.NODE_ENV = 'production';
  process.env.DB_SSL ??= 'true';
  await import('../config/env.js'); // báo lỗi nếu thiếu JWT_SECRET
  await import('./migrate.js');
}
