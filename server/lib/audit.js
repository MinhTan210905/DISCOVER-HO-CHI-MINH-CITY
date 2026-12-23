import pool from '../config/db.js';

// Nhật kí: ai làm gì, với cái gì, lúc nào. Không ghi mật khẩu.
// Truyền conn khi đang trong transaction để nhật kí và dữ liệu cùng thành công hoặc cùng hủy.
export async function writeAudit(actor, action, targetType, targetId, detail = null, conn = pool) {
  await conn.execute(
    'INSERT INTO audit_log (actor_id, action, target_type, target_id, detail) VALUES (?, ?, ?, ?, ?)',
    [actor.id, action, targetType, targetId, detail ? JSON.stringify(detail) : null]
  );
}
