import { badRequest } from './errors.js';

// Kiểm tra dữ liệu từ trình duyệt trước khi dùng.
// Form trên web cũng có kiểm tra, nhưng ai cũng gọi thẳng API được nên server phải tự kiểm tra lại.

export function toId(value, label = 'Mã') {
  if (!/^[1-9]\d{0,9}$/.test(String(value ?? ''))) {
    throw badRequest(`${label} không hợp lệ.`);
  }
  return Number(value);
}

export function optionalId(value, label) {
  return value === undefined || value === null || value === '' ? null : toId(value, label);
}

export function toText(value, label, { max, required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`Vui lòng nhập ${label}.`);
    return null;
  }
  if (typeof value !== 'string') throw badRequest(`${label} không hợp lệ.`);

  const text = value.normalize('NFC').trim();
  if (!text) {
    if (required) throw badRequest(`Vui lòng nhập ${label}.`);
    return null;
  }
  if (text.length > max) throw badRequest(`${label} dài tối đa ${max} kí tự.`);
  return text;
}

export function toUsername(value) {
  const username = toText(value, 'tên đăng nhập', { max: 50 });
  if (!/^[A-Za-z0-9._-]{3,50}$/.test(username)) {
    throw badRequest('Tên đăng nhập dài 3 đến 50 kí tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang, gạch dưới.');
  }
  return username;
}

export function toDate(value, label) {
  const text = toText(value, label, { max: 10 });
  const date = new Date(`${text}T00:00:00Z`);
  // So lại chuỗi để loại ngày không có thật như 2026-02-31
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw badRequest(`${label} không hợp lệ.`);
  }
  return text;
}

export function toScore(value, label, { min = 0, max }) {
  const number = typeof value === 'string' ? Number(value.trim().replace(',', '.') || NaN) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) throw badRequest(`${label} phải là số.`);
  if (number < min || number > max) throw badRequest(`${label} phải từ ${min} đến ${max}.`);
  return Math.round(number * 100) / 100;
}
