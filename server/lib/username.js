// Đặt tên đăng nhập từ họ tên khi danh sách lớp không có sẵn: "Lê Gia Hân" -> hanlg, trùng thì hanlg2, hanlg3...
import crypto from 'node:crypto';

const plainWords = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export function baseUsername(fullName, role = 'student') {
  const words = plainWords(fullName);
  let base;
  if (role === 'school') {
    // "Trường Tiểu học Sao Mai" -> thsaomai
    base = words.join(' ').replace(/^truong /, '').replace(/^tieu hoc /, 'th ').replaceAll(' ', '');
  } else {
    const last = words.pop() ?? '';
    base = last + words.map((word) => word[0]).join('');
  }
  base = base.slice(0, 40);
  return base.length >= 3 ? base : `tk${base}`; // tên đăng nhập cần ít nhất 3 kí tự
}

/** Đặt tên cho từng người trong danh sách, tránh tên đã có trong database và tên vừa đặt */
export async function pickUsernames(conn, fullNames, { role, reserved = [] } = {}) {
  const bases = fullNames.map((fullName) => baseUsername(fullName, role));
  const taken = new Set(reserved.map((name) => name.toLowerCase()));
  if (bases.length > 0) {
    const unique = [...new Set(bases)];
    const [rows] = await conn.query(
      `SELECT username FROM users WHERE ${unique.map(() => 'username LIKE ?').join(' OR ')}`,
      unique.map((base) => `${base}%`) // chỉ gồm a-z và 0-9 nên không có kí tự đặc biệt của LIKE
    );
    for (const row of rows) taken.add(row.username.toLowerCase());
  }

  return bases.map((base) => {
    let name = base;
    for (let n = 2; taken.has(name); n += 1) name = `${base}${n}`;
    taken.add(name);
    return name;
  });
}

// Chữ thường và số, bỏ các kí tự dễ nhìn nhầm, để học sinh nhỏ gõ được từ tờ giấy cô phát
const EASY_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export const easyPassword = (length = 8) =>
  Array.from({ length }, () => EASY_ALPHABET[crypto.randomInt(EASY_ALPHABET.length)]).join('');
