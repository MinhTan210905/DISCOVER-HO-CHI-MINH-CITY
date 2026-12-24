import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SESSION_HOURS = 8;
const ISSUER = 'khampha-tphcm';

// Tiền tố __Host- buộc trình duyệt chỉ nhận cookie qua HTTPS và từ đúng tên miền này
export const COOKIE_NAME = env.cookie.secure ? '__Host-kp_session' : 'kp_session';

const cookieOptions = {
  httpOnly: true, // JavaScript trên trang không đọc được
  secure: env.cookie.secure,
  sameSite: env.cookie.sameSite,
  path: '/',
};

// Token chỉ chứa "ai" và "phiên bản nào". Vai trò và quyền luôn đọc lại từ database.
export function startSession(res, user) {
  const token = jwt.sign({ tv: user.token_version }, env.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user.id),
    issuer: ISSUER,
    expiresIn: `${SESSION_HOURS}h`,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_HOURS * 60 * 60 * 1000 });
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'], issuer: ISSUER });
    return { userId: Number(payload.sub), tokenVersion: payload.tv };
  } catch {
    return null;
  }
}
