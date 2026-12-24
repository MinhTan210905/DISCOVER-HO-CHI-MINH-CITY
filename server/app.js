import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './lib/errors.js';
import { requireTrustedOrigin } from './middleware/origin.js';
import { apiLimiter } from './middleware/rateLimit.js';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import scoreRoutes from './routes/scores.js';
import classRoutes from './routes/classes.js';
import examRoutes from './routes/exams.js';
import chatRoutes from './routes/chat.js';
import weatherRoutes from './routes/weather.js';

const app = express();

// Số lớp proxy đứng trước server. Đặt sai thì giới hạn số lần đăng nhập sẽ đếm nhầm địa chỉ.
app.set('trust proxy', env.trustProxy);

// Middleware. Thứ tự có ý nghĩa: chặn càng sớm càng đỡ tốn tài nguyên.
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] }, useDefaults: false } }));
app.use(cors({ origin: env.allowedOrigins, credentials: true, maxAge: 600 }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server đang chạy!' });
});

app.use('/api', apiLimiter, requireTrustedOrigin, (req, res, next) => {
  res.set('Cache-Control', 'no-store'); // điểm số và danh sách học sinh không được lưu lại trên máy dùng chung
  next();
});

app.use('/api/chat', chatRoutes); // có giới hạn dung lượng riêng, nên đứng trước express.json chung
app.use('/api/weather', weatherRoutes); // không liên quan tới ai đăng nhập, nên tự đặt lại Cache-Control
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/exams', examRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
