import crypto from 'node:crypto';
import { MemoryStore } from 'express-rate-limit';
import pool from '../config/db.js';
import { env } from '../config/env.js';

// Nơi cất bộ đếm của express-rate-limit.
//
// Trên Vercel, server có thể chạy thành nhiều bản cùng lúc và bị tắt khi không ai dùng. Nếu đếm trong bộ nhớ
// thì mỗi bản đếm một kiểu, tắt đi là mất. Đếm trong database thì mọi bản dùng chung một con số.
export class DatabaseStore {
  // useMemoryIfDown: database hỏng thì đếm tạm trong bộ nhớ thay vì báo lỗi
  constructor(prefix, { useMemoryIfDown = false } = {}) {
    this.prefix = prefix;
    this.memory = useMemoryIfDown ? new MemoryStore() : null;
  }

  init(options) {
    this.windowSeconds = Math.ceil(options.windowMs / 1000);
    this.memory?.init(options);
  }

  // Khóa có chứa địa chỉ mạng và tên đăng nhập. Chỉ lưu bản băm để bảng này không thành danh sách ai truy cập từ đâu.
  bucket(key) {
    return crypto.createHmac('sha256', env.jwtSecret).update(`${this.prefix}|${key}`).digest('hex');
  }

  async increment(key) {
    try {
      return await this.incrementInDatabase(this.bucket(key));
    } catch (err) {
      if (!this.memory) throw err;
      console.warn('[Giới hạn] Database không trả lời, đếm tạm trong bộ nhớ:', err.code || err.message);
      return this.memory.increment(key);
    }
  }

  async incrementInDatabase(bucket) {
    // Một câu lệnh duy nhất vừa đọc vừa cộng, nên nhiều request cùng lúc cũng không đếm sót.
    // Dòng hết hạn thì đếm lại từ 1. hits phải đứng trước expires_at vì MySQL gán lần lượt từ trái sang phải.
    await pool.execute(
      `INSERT INTO rate_limits (bucket, hits, expires_at) VALUES (?, 1, NOW() + INTERVAL ? SECOND)
       ON DUPLICATE KEY UPDATE
         hits = IF(expires_at <= NOW(), 1, hits + 1),
         expires_at = IF(expires_at <= NOW(), VALUES(expires_at), expires_at)`,
      [bucket, this.windowSeconds]
    );
    const [rows] = await pool.execute(
      'SELECT hits, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS seconds_left FROM rate_limits WHERE bucket = ?',
      [bucket]
    );
    // Thỉnh thoảng dọn các dòng đã hết hạn
    if (crypto.randomInt(100) === 0) {
      await pool.execute('DELETE FROM rate_limits WHERE expires_at < NOW() - INTERVAL 1 DAY');
    }
    return {
      totalHits: Number(rows[0].hits),
      resetTime: new Date(Date.now() + Math.max(1, Number(rows[0].seconds_left)) * 1000),
    };
  }

  async decrement(key) {
    await pool.execute('UPDATE rate_limits SET hits = hits - 1 WHERE bucket = ? AND hits > 0', [this.bucket(key)]);
  }

  async resetKey(key) {
    await pool.execute('DELETE FROM rate_limits WHERE bucket = ?', [this.bucket(key)]);
  }
}
