import { deriveJwtSecret, isHostedDatabase } from './database-url.js';

// Những chuỗi từng nằm trong file .env.example. Repo công khai nên ai cũng biết chúng.
const PUBLIC_SECRETS = ['change_this_to_a_long_random_secret', 'doi_thanh_chuoi_ngau_nhien_dai'];
const MIN_SECRET_LENGTH = 32;

const isProduction = process.env.NODE_ENV === 'production';

function readJwtSecret() {
  let secret = (process.env.JWT_SECRET || '').trim();
  if (!secret && isProduction && isHostedDatabase) secret = deriveJwtSecret(process.env.DB_PASS);

  if (secret.length < MIN_SECRET_LENGTH || PUBLIC_SECRETS.includes(secret)) {
    throw new Error(
      `JWT_SECRET đang thiếu, quá ngắn hoặc là chuỗi mẫu. Cần ít nhất ${MIN_SECRET_LENGTH} kí tự ngẫu nhiên.\n` +
        'Chạy trên máy: đặt trong server/.env. Chạy trên Vercel: Settings > Environment Variables.\n' +
        'Tạo chuỗi mới bằng lệnh:\n' +
        '  node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"'
    );
  }

  return secret;
}

function readSameSite() {
  const value = (process.env.COOKIE_SAMESITE || 'lax').trim().toLowerCase();
  if (!['lax', 'strict', 'none'].includes(value)) {
    throw new Error('COOKIE_SAMESITE chỉ nhận lax, strict hoặc none.');
  }
  return value;
}

function readTrustProxy() {
  const hops = Number(process.env.TRUST_PROXY || 0);
  if (!Number.isInteger(hops) || hops < 0) {
    throw new Error('TRUST_PROXY phải là số lớp proxy đứng trước server (0, 1, 2...).');
  }
  return hops;
}

const sameSite = readSameSite();

export const env = {
  isProduction,
  port: Number(process.env.PORT || 5000),
  jwtSecret: readJwtSecret(),
  // Các trang ở địa chỉ khác với API. Web và API chung một địa chỉ thì để trống.
  allowedOrigins: (process.env.CORS_ORIGIN ?? (isProduction ? '' : 'http://localhost:5173'))
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean),
  trustProxy: readTrustProxy(),
  cookie: {
    sameSite,
    // Trình duyệt chỉ nhận SameSite=None khi cookie có Secure
    secure: isProduction || sameSite === 'none',
  },
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
};
