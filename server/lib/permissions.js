import pool from '../config/db.js';
import { notFound } from './errors.js';

// ─── Ai được đụng vào cái gì ───
//
//               Lớp                       Tài khoản học sinh           Điểm bài kiểm tra
// admin         xem mọi lớp               sửa, khóa, xóa               chỉ xem
// school        lớp của trường mình       xếp vào lớp                  chỉ xem, trong trường mình
// teacher       lớp mình phụ trách        tạo cho lớp mình; sửa em     nhập và sửa, trong lớp mình
//                                         trong lớp và em chưa xếp lớp
// student       không                     không                        chỉ xem điểm của mình
//
// Mọi route đều đi qua các hàm dưới đây, nên muốn đổi quy tắc thì chỉ sửa ở file này.
// Ngoài phạm vi thì trả về 404, giống như không tồn tại, để không lộ là mã đó có thật.

const CLASS_COLUMNS = 'c.id, c.school_id, c.class_name, c.teacher_id, c.approval_status';

export async function findClassToView(actor, classId, conn = pool) {
  const [rows] = await conn.execute(`SELECT ${CLASS_COLUMNS} FROM classes c WHERE c.id = ?`, [classId]);
  const row = rows[0];

  const allowed =
    row &&
    (actor.role === 'admin' ||
      (actor.role === 'school' && row.school_id === actor.id) ||
      (actor.role === 'teacher' && row.teacher_id === actor.id));

  if (!allowed) throw notFound('Không tìm thấy lớp.');
  return row;
}

// Lớp mà giáo viên được nhập điểm và thêm học sinh: do chính mình phụ trách và đã duyệt
export async function findClassToTeach(actor, classId, conn = pool) {
  const row = await findClassToView(actor, classId, conn);
  if (actor.role !== 'teacher' || row.approval_status !== 'approved') {
    throw notFound('Không tìm thấy lớp, hoặc lớp chưa được duyệt.');
  }
  return row;
}

// Điều kiện SQL "học sinh s thuộc quyền giáo viên này". Cần LEFT JOIN classes c ON c.id = s.class_id.
export const TEACHER_STUDENT_SCOPE = `
  s.role = 'student'
  AND ((c.teacher_id = ? AND c.approval_status = 'approved') OR (s.class_id IS NULL AND s.parent_id = ?))`;

export async function findAccountToManage(actor, userId, conn = pool) {
  const base = `
    SELECT s.id, s.username, s.full_name, s.role, s.school_id, s.parent_id, s.class_id, s.is_active
    FROM users s
    LEFT JOIN classes c ON c.id = s.class_id
    WHERE s.id = ? AND `;

  const scopes = {
    admin: ["s.role <> 'admin'", []],
    school: ["s.role = 'teacher' AND s.school_id = ?", [actor.id]],
    teacher: [TEACHER_STUDENT_SCOPE, [actor.id, actor.id]],
  };

  const scope = scopes[actor.role];
  if (scope) {
    const [rows] = await conn.execute(base + scope[0], [userId, ...scope[1]]);
    if (rows[0]) return rows[0];
  }
  throw notFound('Không tìm thấy tài khoản, hoặc bạn không quản lí tài khoản này.');
}

export async function findTeacherInSchool(schoolId, teacherId, conn = pool) {
  const [rows] = await conn.execute(
    "SELECT id FROM users WHERE id = ? AND role = 'teacher' AND school_id = ? AND is_active = 1",
    [teacherId, schoolId]
  );
  return rows[0] || null;
}
