import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { badRequest } from './errors.js';

// Mức 10 bằng với các tài khoản đã có. Nếu tài khoản có thật và không có thật dùng hai mức khác nhau,
// thời gian trả lời sẽ khác nhau và để lộ tài khoản nào tồn tại.
const BCRYPT_ROUNDS = 10;

// bcrypt chỉ đọc 72 byte đầu, phần sau bị bỏ qua
const MAX_PASSWORD_BYTES = 72;
const MIN_LENGTH = { admin: 10, school: 10, teacher: 10, student: 6 };

// Mật khẩu ai cũng đoán được đầu tiên
const COMMON_PASSWORDS = new Set([
  'admin123', 'admin1234', 'admin12345', 'administrator', 'password', 'password1', 'password123',
  '123456', '1234567', '12345678', '123456789', '1234567890', '0123456789', '9876543210',
  '111111', '000000', '123123', '654321', 'abc123', 'abcdef', 'qwerty', 'qwerty123', 'qwertyuiop',
  'iloveyou', 'giaovien', 'giaovien123', 'hocsinh', 'hocsinh123', 'truonghoc', 'matkhau', 'matkhau123',
]);

const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), BCRYPT_ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

// Luôn tốn cùng một lượng tính toán, kể cả khi tên đăng nhập không tồn tại
export async function verifyPassword(password, hash) {
  const isMatch = await bcrypt.compare(password, hash || DUMMY_HASH);
  return Boolean(hash) && isMatch;
}

export function assertStrongPassword(password, { role, username }) {
  if (typeof password !== 'string') throw badRequest('Mật khẩu không hợp lệ.');

  const min = MIN_LENGTH[role] ?? 10;
  if (password.length < min) {
    throw badRequest(`Mật khẩu cần ít nhất ${min} kí tự.`, 'WEAK_PASSWORD');
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw badRequest('Mật khẩu quá dài, tối đa 72 byte.', 'WEAK_PASSWORD');
  }

  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower) || lower === String(username).toLowerCase() || /^(.)\1+$/.test(password)) {
    throw badRequest('Mật khẩu này quá dễ đoán, bạn chọn mật khẩu khác nhé.', 'WEAK_PASSWORD');
  }
}

// Bỏ các kí tự dễ nhìn nhầm: 0 O 1 l I
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

export function generatePassword(length = 14) {
  return Array.from({ length }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
}
