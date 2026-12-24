// Cấu hình khi đưa lên mạng: chuỗi kết nối, chứng chỉ và khóa phiên đăng nhập
import assert from 'node:assert/strict';
import test from 'node:test';
import { deriveJwtSecret, normalizePem, parseDatabaseUrl, readTidbVariables } from '../config/database-url.js';

test('đọc đúng chuỗi kết nối, kể cả mật khẩu có kí tự đặc biệt', () => {
  assert.deepEqual(parseDatabaseUrl(' "mysql://quan%40tri:a%2Fb%3Ac%25d@may-chu.example.com:12345/defaultdb?ssl-mode=REQUIRED" '), {
    DB_HOST: 'may-chu.example.com',
    DB_PORT: '12345',
    DB_USER: 'quan@tri',
    DB_PASS: 'a/b:c%d',
    DB_NAME: 'defaultdb',
  });
});

test('không dùng nhầm database của hệ thống', () => {
  const pass = 'mat-khau-dai-ngau-nhien';
  assert.equal(parseDatabaseUrl(`mysql://abc.root:${pass}@h:4000/sys?sslaccept=strict`).DB_NAME, 'khampha_tphcm');
  assert.equal(parseDatabaseUrl(`mysql://abc.root:${pass}@h:4000`).DB_NAME, 'khampha_tphcm');
  assert.deepEqual(readTidbVariables({ TIDB_HOST: 'h', TIDB_USER: 'abc.root', TIDB_PASSWORD: pass, TIDB_DATABASE: 'test' }), {
    DB_HOST: 'h', DB_PORT: '4000', DB_USER: 'abc.root', DB_PASS: pass, DB_NAME: 'test',
  });
});

test('chuỗi kết nối sai thì báo lỗi mà không in lại mật khẩu', () => {
  const secret = 'mat-khau-bi-mat';
  for (const text of [`postgres://u:${secret}@h/db`, `u:${secret}@h`, 'mysql://avnadmin:CLICK_TO:REVEAL_PASSWORD@h:1/db', 'mysql://u@h/db', 'mysql://u:<PASSWORD>@h/db', 'mysql://u:****@h/db']) {
    assert.throws(
      () => parseDatabaseUrl(text),
      (err) => err.message.includes('DATABASE_URL') && !err.message.includes(secret)
    );
  }
});

test('khóa phiên sinh từ mật khẩu database: cố định, đủ dài, không chứa mật khẩu, và từ chối mật khẩu ngắn', () => {
  const password = 'x'.repeat(8) + 'Chuoi-ngau-nhien-dai';
  const secret = deriveJwtSecret(password);
  assert.equal(secret, deriveJwtSecret(password));
  assert.ok(secret.length >= 32);
  assert.ok(!secret.includes(password));
  assert.notEqual(secret, deriveJwtSecret(`${password}1`));
  assert.equal(deriveJwtSecret('ngan'), '');
  assert.equal(deriveJwtSecret(''), '');
});

test('chứng chỉ bị mất dấu xuống dòng vẫn đọc được', () => {
  const body = 'A'.repeat(64) + '\n' + 'B'.repeat(20);
  const pem = `-----BEGIN CERTIFICATE-----\n${body}\n-----END CERTIFICATE-----\n`;
  for (const pasted of [pem, pem.replace(/\n/g, ' '), pem.replace(/\n/g, '\\n'), pem.replace(/\n/g, '\r\n')]) {
    assert.equal(normalizePem(pasted), pem);
  }
  assert.throws(() => normalizePem('không phải chứng chỉ'), /DB_SSL_CA/);
});
