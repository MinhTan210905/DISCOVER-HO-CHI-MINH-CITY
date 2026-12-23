import { Router } from 'express';
import pool from '../config/db.js';
import { writeAudit } from '../lib/audit.js';
import { isDuplicateError, withTransaction } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import { findClassToTeach, findClassToView, findTeacherInSchool, TEACHER_STUDENT_SCOPE } from '../lib/permissions.js';
import { optionalId, toId, toText } from '../lib/validate.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);

const schoolIdOf = (user) => (user.role === 'school' ? user.id : user.school_id);

router.get('/teachers', requireRole('school', 'teacher'), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT id, username, full_name
     FROM users
     WHERE role = 'teacher' AND school_id = ? AND is_active = 1
     ORDER BY full_name`,
    [schoolIdOf(req.user)]
  );
  res.json({ teachers: rows });
});

// GET /api/classes - Danh sách lớp. Admin xem mọi trường, school và teacher xem trường mình.
router.get('/', requireRole('admin', 'school', 'teacher'), async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const [rows] = await pool.execute(
    `SELECT c.id, c.class_name, c.school_id, c.teacher_id, c.approval_status, c.created_at,
            t.full_name AS teacher_name, t.username AS teacher_username,
            creator.full_name AS created_by_name,
            (SELECT COUNT(*) FROM users s WHERE s.class_id = c.id AND s.role = 'student') AS student_count
     FROM classes c
     LEFT JOIN users t ON t.id = c.teacher_id
     LEFT JOIN users creator ON creator.id = c.created_by
     ${isAdmin ? '' : 'WHERE c.school_id = ?'}
     ORDER BY c.school_id, c.class_name`,
    isAdmin ? [] : [schoolIdOf(req.user)]
  );
  res.json({ classes: rows });
});

// POST /api/classes - Trường tạo lớp dùng được ngay, giáo viên tạo thì chờ trường duyệt
router.post('/', requireRole('school', 'teacher'), async (req, res) => {
  const creator = req.user;
  const className = toText(req.body?.class_name, 'tên lớp', { max: 50 }).toUpperCase();
  const schoolId = schoolIdOf(creator);

  let teacherId = creator.id;
  if (creator.role === 'school') {
    teacherId = optionalId(req.body.teacher_id, 'Giáo viên');
    if (teacherId && !(await findTeacherInSchool(schoolId, teacherId))) {
      throw badRequest('Giáo viên được chọn không hợp lệ.');
    }
  }
  const status = creator.role === 'school' ? 'approved' : 'pending';

  try {
    const [result] = await pool.execute(
      `INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [schoolId, className, teacherId, status, creator.id]
    );
    await writeAudit(creator, 'class.create', 'class', result.insertId, { class_name: className, status });
    res.status(201).json({
      message:
        creator.role === 'teacher'
          ? 'Đã gửi yêu cầu tạo lớp, chờ nhà trường duyệt.'
          : 'Tạo lớp thành công.',
      classId: result.insertId,
    });
  } catch (err) {
    if (isDuplicateError(err)) throw conflict('Tên lớp đã tồn tại trong trường.', 'CLASS_EXISTS');
    throw err;
  }
});

// ─── Học sinh trong lớp ───

// GET /api/classes/unassigned-students - Học sinh chưa có lớp mà người này được phép xếp
router.get('/unassigned-students', requireRole('school', 'teacher'), async (req, res) => {
  const isSchool = req.user.role === 'school';
  const [rows] = await pool.execute(
    `SELECT s.id, s.username, s.full_name, s.class_name AS old_class_name
     FROM users s
     LEFT JOIN classes c ON c.id = s.class_id
     WHERE s.class_id IS NULL
       AND ${isSchool ? "s.role = 'student' AND s.school_id = ?" : TEACHER_STUDENT_SCOPE}
     ORDER BY s.full_name`,
    isSchool ? [req.user.id] : [req.user.id, req.user.id]
  );
  res.json({ students: rows });
});

// GET /api/classes/:id/gradebook - Sổ điểm: học sinh trong lớp, các bài kiểm tra và điểm
router.get('/:id/gradebook', requireRole('admin', 'school', 'teacher'), async (req, res) => {
  const classRow = await findClassToView(req.user, toId(req.params.id, 'Lớp'));

  const [exams] = await pool.execute(
    `SELECT id, title, DATE_FORMAT(exam_date, '%Y-%m-%d') AS exam_date, max_score
     FROM exams WHERE class_id = ? ORDER BY exam_date, id`,
    [classRow.id]
  );
  // Gồm cả em đã chuyển lớp nhưng còn điểm ở lớp này, để sổ điểm cũ không bị thủng
  const [students] = await pool.execute(
    `SELECT s.id, s.username, s.full_name, s.is_active, (s.class_id <=> ?) AS in_class
     FROM users s
     WHERE s.role = 'student'
       AND (s.class_id = ? OR s.id IN (
         SELECT es.student_id FROM exam_scores es JOIN exams e ON e.id = es.exam_id WHERE e.class_id = ?))
     ORDER BY s.id`,
    [classRow.id, classRow.id, classRow.id]
  );
  const [scores] = await pool.execute(
    `SELECT es.exam_id, es.student_id, es.score, es.note
     FROM exam_scores es JOIN exams e ON e.id = es.exam_id WHERE e.class_id = ?`,
    [classRow.id]
  );

  res.json({
    class: classRow,
    can_edit: req.user.role === 'teacher' && classRow.approval_status === 'approved',
    students,
    exams: exams.map((exam) => ({ ...exam, max_score: Number(exam.max_score) })),
    scores: scores.map((row) => ({ ...row, score: Number(row.score) })),
  });
});

// PUT /api/classes/:id/students/:studentId - Xếp một học sinh vào lớp
router.put('/:id/students/:studentId', requireRole('school', 'teacher'), async (req, res) => {
  const actor = req.user;
  const classId = toId(req.params.id, 'Lớp');
  const studentId = toId(req.params.studentId, 'Học sinh');

  await withTransaction(async (conn) => {
    const classRow =
      actor.role === 'teacher'
        ? await findClassToTeach(actor, classId, conn)
        : await findClassToView(actor, classId, conn);
    if (classRow.approval_status !== 'approved') throw badRequest('Lớp chưa được duyệt nên chưa thêm học sinh được.');

    // Trường xếp được mọi học sinh của trường. Giáo viên chỉ xếp được em thuộc quyền mình.
    const [rows] = await conn.execute(
      `SELECT s.id, s.class_id
       FROM users s
       LEFT JOIN classes c ON c.id = s.class_id
       WHERE s.id = ? AND ${actor.role === 'school' ? "s.role = 'student' AND s.school_id = ?" : TEACHER_STUDENT_SCOPE}
       FOR UPDATE`,
      actor.role === 'school' ? [studentId, actor.id] : [studentId, actor.id, actor.id]
    );
    const student = rows[0];
    if (!student) throw notFound('Không tìm thấy học sinh, hoặc em đang ở lớp của giáo viên khác.');

    await conn.execute('UPDATE users SET class_id = ?, class_name = NULL WHERE id = ?', [classRow.id, student.id]);
    await writeAudit(actor, 'class.add_student', 'class', classRow.id, { student_id: student.id, from: student.class_id }, conn);
  });
  res.json({ message: 'Đã xếp học sinh vào lớp.' });
});

// DELETE /api/classes/:id/students/:studentId - Đưa học sinh ra khỏi lớp (không xóa tài khoản, không xóa điểm)
router.delete('/:id/students/:studentId', requireRole('school', 'teacher'), async (req, res) => {
  const actor = req.user;
  const classId = toId(req.params.id, 'Lớp');
  const studentId = toId(req.params.studentId, 'Học sinh');

  await withTransaction(async (conn) => {
    const classRow =
      actor.role === 'teacher'
        ? await findClassToTeach(actor, classId, conn)
        : await findClassToView(actor, classId, conn);

    // Em rời lớp vẫn cần người phụ trách: giáo viên vừa cho rời lớp, hoặc giáo viên của lớp đó
    const [result] = await conn.execute(
      "UPDATE users SET class_id = NULL, parent_id = COALESCE(?, parent_id) WHERE id = ? AND class_id = ? AND role = 'student'",
      [actor.role === 'teacher' ? actor.id : classRow.teacher_id, studentId, classRow.id]
    );
    if (result.affectedRows === 0) throw notFound('Học sinh này không có trong lớp.');
    await writeAudit(actor, 'class.remove_student', 'class', classRow.id, { student_id: studentId }, conn);
  });
  res.json({ message: 'Đã đưa học sinh ra khỏi lớp.' });
});

// ─── Duyệt lớp và chuyển lớp ───

router.patch('/:id/approval', requireRole('school'), async (req, res) => {
  const { status } = req.body ?? {};
  if (!['approved', 'rejected'].includes(status)) throw badRequest('Trạng thái duyệt không hợp lệ.');

  const classRow = await findClassToView(req.user, toId(req.params.id, 'Lớp'));
  const teacherId = status === 'approved' ? optionalId(req.body.teacher_id, 'Giáo viên') : null;
  if (teacherId && !(await findTeacherInSchool(req.user.id, teacherId))) {
    throw badRequest('Giáo viên không hợp lệ.');
  }

  await pool.execute(
    'UPDATE classes SET approval_status = ?, teacher_id = COALESCE(?, teacher_id) WHERE id = ?',
    [status, teacherId, classRow.id]
  );
  await writeAudit(req.user, 'class.review', 'class', classRow.id, { status });
  res.json({ message: status === 'approved' ? 'Đã duyệt lớp.' : 'Đã từ chối lớp.' });
});

router.post('/:id/transfer-requests', requireRole('teacher'), async (req, res) => {
  const { action, target_teacher_id: targetId, note } = req.body ?? {};
  if (!['transfer', 'unassign'].includes(action)) throw badRequest('Hành động không hợp lệ.');

  const classRow = await findClassToTeach(req.user, toId(req.params.id, 'Lớp'));
  const cleanNote = toText(note, 'ghi chú', { max: 255, required: false });

  let targetTeacherId = null;
  if (action === 'transfer') {
    if (!targetId) throw badRequest('Vui lòng chọn giáo viên nhận lớp.');
    targetTeacherId = toId(targetId, 'Giáo viên');
    if (targetTeacherId === req.user.id || !(await findTeacherInSchool(req.user.school_id, targetTeacherId))) {
      throw badRequest('Giáo viên nhận lớp không hợp lệ.');
    }
  }

  const [pending] = await pool.execute(
    "SELECT id FROM class_transfer_requests WHERE class_id = ? AND status = 'pending'",
    [classRow.id]
  );
  if (pending.length > 0) throw conflict('Lớp này đang có một yêu cầu chờ duyệt rồi.', 'REQUEST_PENDING');

  await pool.execute(
    `INSERT INTO class_transfer_requests
     (class_id, school_id, requested_by_teacher_id, target_teacher_id, action, status, note)
     VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
    [classRow.id, req.user.school_id, req.user.id, targetTeacherId, action, cleanNote]
  );
  res.status(201).json({ message: 'Đã gửi yêu cầu, chờ nhà trường duyệt.' });
});

router.get('/transfer-requests', requireRole('school', 'teacher'), async (req, res) => {
  const isSchool = req.user.role === 'school';
  const [rows] = await pool.execute(
    `SELECT r.id, r.class_id, r.action, r.status, r.note, r.created_at,
            c.class_name,
            requester.id AS requester_id,
            requester.full_name AS requester_name,
            r.target_teacher_id,
            target.full_name AS target_teacher_name
     FROM class_transfer_requests r
     JOIN classes c ON c.id = r.class_id
     JOIN users requester ON requester.id = r.requested_by_teacher_id
     LEFT JOIN users target ON target.id = r.target_teacher_id
     WHERE ${isSchool ? 'r.school_id' : 'r.requested_by_teacher_id'} = ?
     ORDER BY r.status = 'pending' DESC, r.created_at DESC`,
    [req.user.id]
  );
  res.json({ requests: rows });
});

router.delete('/transfer-requests/:id', requireRole('teacher'), async (req, res) => {
  const [result] = await pool.execute(
    "DELETE FROM class_transfer_requests WHERE id = ? AND requested_by_teacher_id = ? AND status = 'pending'",
    [toId(req.params.id, 'Yêu cầu'), req.user.id]
  );
  if (result.affectedRows === 0) throw notFound('Không tìm thấy yêu cầu đang chờ duyệt.');
  res.json({ message: 'Đã hủy yêu cầu thành công.' });
});

router.patch('/transfer-requests/:id/review', requireRole('school'), async (req, res) => {
  const requestId = toId(req.params.id, 'Yêu cầu');
  const { status, review_note: reviewNote } = req.body ?? {};
  if (!['approved', 'rejected'].includes(status)) throw badRequest('Trạng thái duyệt không hợp lệ.');
  const cleanNote = toText(reviewNote, 'ghi chú', { max: 255, required: false });

  await withTransaction(async (conn) => {
    const [rows] = await conn.execute(
      `SELECT r.id, r.class_id, r.action, r.status, r.target_teacher_id, r.requested_by_teacher_id, c.teacher_id
       FROM class_transfer_requests r
       JOIN classes c ON c.id = r.class_id
       WHERE r.id = ? AND r.school_id = ? FOR UPDATE`,
      [requestId, req.user.id]
    );
    const request = rows[0];
    if (!request) throw notFound('Không tìm thấy yêu cầu.');
    if (request.status !== 'pending') throw badRequest('Yêu cầu này đã được xử lí trước đó.');

    if (status === 'approved') {
      if (request.teacher_id !== request.requested_by_teacher_id) {
        throw conflict('Lớp này đã đổi giáo viên sau khi yêu cầu được gửi. Bạn từ chối yêu cầu này nhé.');
      }
      if (request.action === 'transfer' && !(await findTeacherInSchool(req.user.id, request.target_teacher_id, conn))) {
        throw badRequest('Giáo viên nhận lớp không còn hợp lệ.');
      }
      await conn.execute('UPDATE classes SET teacher_id = ? WHERE id = ?', [
        request.action === 'transfer' ? request.target_teacher_id : null,
        request.class_id,
      ]);
    }

    await conn.execute(
      `UPDATE class_transfer_requests
       SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, cleanNote, req.user.id, requestId]
    );
    await writeAudit(req.user, 'class.review_transfer', 'class', request.class_id, { action: request.action, status }, conn);
  });
  res.json({ message: status === 'approved' ? 'Đã duyệt yêu cầu.' : 'Đã từ chối yêu cầu.' });
});

export default router;
