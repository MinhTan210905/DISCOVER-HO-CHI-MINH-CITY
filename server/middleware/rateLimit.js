import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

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
  skipSuccessfulRequests: true, // chỉ đếm lần đăng nhập sai
};

// Ba lớp, chặn ba kiểu dò mật khẩu khác nhau. Thứ tự quan trọng: một máy chỉ đóng góp được 5 lần sai
// vào lớp thứ ba, nên một học sinh nghịch không tự mình khóa được tài khoản của giáo viên.
export const loginLimiters = [
  // Một máy dò mật khẩu của một tài khoản
  limiter({ ...failedLogin, limit: 5, keyGenerator: (req) => `${ipOf(req)}|${usernameOf(req)}` }),
  // Một máy thử một mật khẩu với hàng loạt tài khoản. Để rộng vì cả lớp thường chung một địa chỉ mạng.
  limiter({ ...failedLogin, limit: 60, keyGenerator: ipOf }),
  // Nhiều máy cùng dò một tài khoản
  limiter({ ...failedLogin, limit: 30, keyGenerator: usernameOf }),
];

export const changePasswordLimiter = limiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  message: 'Bạn thử đổi mật khẩu nhiều lần quá. Chờ một lát rồi thử lại nhé.',
  keyGenerator: (req) => `user:${req.user.id}`,
});

export const gameScoreLimiter = limiter({
  windowMs: 60 * MINUTE,
  limit: 60,
  message: 'Em chơi nhiều quá rồi, nghỉ một lát rồi chơi tiếp nhé.',
  keyGenerator: (req) => `user:${req.user.id}`,
});

export const chatLimiter = limiter({
  windowMs: 10 * MINUTE,
  limit: 20,
  message: 'Bạn hỏi nhanh quá, chờ vài phút rồi hỏi tiếp nhé.',
});

export const apiLimiter = limiter({
  windowMs: 5 * MINUTE,
  limit: 1500,
  message: 'Có quá nhiều yêu cầu từ mạng này. Chờ một lát rồi thử lại nhé.',
});
