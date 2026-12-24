import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { DatabaseStore } from '../lib/rateLimitStore.js';

const MINUTE = 60 * 1000;

const ipOf = (req) => ipKeyGenerator(req.ip);
const usernameOf = (req) => String(req.body?.username ?? '').trim().toLowerCase().slice(0, 50);

function limiter({ windowMs, limit, message, ...rest }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      const seconds = Math.max(1, Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000));
      res.set('Retry-After', String(seconds));
      res.status(429).json({ code: 'TOO_MANY_REQUESTS', retry_after: seconds, message });
    },
    ...rest,
  });
}

const failedLogin = {
  windowMs: 15 * MINUTE,
  message: 'Bạn nhập sai nhiều lần quá. Chờ một lát rồi thử lại nhé.',
};

// Ba lớp, chặn ba kiểu dò mật khẩu khác nhau. Thứ tự quan trọng: một máy chỉ đóng góp được 5 lần sai
// vào lớp thứ ba, nên một học sinh nghịch không tự mình khóa được tài khoản của giáo viên.
const loginLayers = [
  // Một máy dò mật khẩu của một tài khoản
  { limit: 5, keyOf: (req) => `${ipOf(req)}|${usernameOf(req)}`, store: new DatabaseStore('login-pair') },
  // Một máy thử một mật khẩu với hàng loạt tài khoản. Để rộng vì cả lớp thường chung một địa chỉ mạng.
  { limit: 60, keyOf: ipOf, store: new DatabaseStore('login-ip') },
  // Nhiều máy cùng dò một tài khoản
  { limit: 30, keyOf: usernameOf, store: new DatabaseStore('login-user') },
];

export const loginLimiters = loginLayers.map(({ limit, keyOf, store }) =>
  limiter({ ...failedLogin, limit, keyGenerator: keyOf, store })
);

/**
 * Chỉ lần đăng nhập sai mới bị tính. Mỗi lần thử được cộng trước, đăng nhập đúng thì trừ lại.
 * Phải trừ trước khi trả lời: trên Vercel, server có thể ngủ ngay sau khi trả lời xong.
 */
export const forgiveLogin = (req) => Promise.all(loginLayers.map(({ keyOf, store }) => store.decrement(keyOf(req))));

export const changePasswordLimiter = limiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  message: 'Bạn thử đổi mật khẩu nhiều lần quá. Chờ một lát rồi thử lại nhé.',
  keyGenerator: (req) => `user:${req.user.id}`,
  store: new DatabaseStore('change-password'),
});

export const gameScoreLimiter = limiter({
  windowMs: 60 * MINUTE,
  limit: 60,
  message: 'Em chơi nhiều quá rồi, nghỉ một lát rồi chơi tiếp nhé.',
  keyGenerator: (req) => `user:${req.user.id}`,
  store: new DatabaseStore('game-score'),
});

export const chatLimiter = limiter({
  windowMs: 10 * MINUTE,
  limit: 20,
  message: 'Bạn hỏi nhanh quá, chờ vài phút rồi hỏi tiếp nhé.',
  store: new DatabaseStore('chat', { useMemoryIfDown: true }), // trợ lí ảo không cần database để trả lời
});

// Lớp chặn thô cho mọi request. Đếm trong bộ nhớ cho nhanh, đếm lệch một chút cũng không sao.
export const apiLimiter = limiter({
  windowMs: 5 * MINUTE,
  limit: 1500,
  message: 'Có quá nhiều yêu cầu từ mạng này. Chờ một lát rồi thử lại nhé.',
});
