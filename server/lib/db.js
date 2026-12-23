import pool from '../config/db.js';

// Chạy nhiều câu lệnh như một khối: lỗi giữa chừng thì hoàn tác hết
export async function withTransaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export const isDuplicateError = (err) => err?.code === 'ER_DUP_ENTRY';
export const isStillReferencedError = (err) =>
  err?.code === 'ER_ROW_IS_REFERENCED_2' || err?.code === 'ER_ROW_IS_REFERENCED';
