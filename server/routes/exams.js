import { Router } from 'express';
import pool from '../config/db.js';
import { writeAudit } from '../lib/audit.js';
import { withTransaction } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/errors.js';
import { findClassToTeach } from '../lib/permissions.js';
import { toDate, toId, toScore, toText } from '../lib/validate.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken);

const MAX_ALLOWED_SCORE = 100;

function readExamFields(body) {
  return {
    title: toText(body.title, 'tên bài kiểm tra', { max: 150 }),
    examDate: toDate(body.exam_date, 'Ngày kiểm tra'),
    maxScore: toScore(body.max_score ?? 10, 'Thang điểm', { min: 1, max: MAX_ALLOWED_SCORE }),
  };
}

// Tìm bài kiểm tra rồi kiểm tra luôn quyền trên lớp của bài đó
async function findExamToGrade(actor, examId, conn) {
  const [rows] = await conn.execute('SELECT id, class_id, title, max_score FROM exams WHERE id = ? FOR UPDATE', [examId]);
  if (!rows[0]) throw notFound('Không tìm thấy bài kiểm tra.');
  await findClassToTeach(actor, rows[0].class_id, conn);
  return { ...rows[0], max_score: Number(rows[0].max_score) };
}

// GET /api/exams/my - Học sinh xem điểm bài kiểm tra của mình
router.get('/my', requireRole('student'), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT e.id, e.title, DATE_FORMAT(e.exam_date, '%Y-%m-%d') AS exam_date, e.max_score, c.class_name, es.score, es.note
     FROM exam_scores es
     JOIN exams e ON e.id = es.exam_id
     JOIN classes c ON c.id = e.class_id
     WHERE es.student_id = ?
     ORDER BY e.exam_date DESC, e.id DESC`,
    [req.user.id]
  );
  res.json({ exams: rows.map((row) => ({ ...row, max_score: Number(row.max_score), score: Number(row.score) })) });
});

// POST /api/exams - Giáo viên tạo bài kiểm tra cho lớp mình
router.post('/', requireRole('teacher'), async (req, res) => {
  const body = req.body ?? {};
  const classRow = await findClassToTeach(req.user, toId(body.class_id, 'Lớp'));
  const { title, examDate, maxScore } = readExamFields(body);

  const [result] = await pool.execute(
    'INSERT INTO exams (class_id, title, exam_date, max_score, created_by) VALUES (?, ?, ?, ?, ?)',
    [classRow.id, title, examDate, maxScore, req.user.id]
  );
  await writeAudit(req.user, 'exam.create', 'exam', result.insertId, { class_id: classRow.id, title });
  res.status(201).json({ message: 'Đã tạo bài kiểm tra.', examId: result.insertId });
});

// PUT /api/exams/:id - Sửa tên, ngày, thang điểm
router.put('/:id', requireRole('teacher'), async (req, res) => {
  const examId = toId(req.params.id, 'Bài kiểm tra');
  const { title, examDate, maxScore } = readExamFields(req.body ?? {});

  await withTransaction(async (conn) => {
    const exam = await findExamToGrade(req.user, examId, conn);
    const [rows] = await conn.execute('SELECT MAX(score) AS highest FROM exam_scores WHERE exam_id = ?', [exam.id]);
    if (rows[0].highest !== null && Number(rows[0].highest) > maxScore) {
      throw conflict(`Đã có em được ${Number(rows[0].highest)} điểm, cao hơn thang điểm mới.`);
    }
    await conn.execute('UPDATE exams SET title = ?, exam_date = ?, max_score = ? WHERE id = ?', [title, examDate, maxScore, exam.id]);
    await writeAudit(req.user, 'exam.update', 'exam', exam.id, { title, max_score: maxScore }, conn);
  });
  res.json({ message: 'Đã lưu bài kiểm tra.' });
});

// DELETE /api/exams/:id - Xóa bài kiểm tra cùng điểm của bài đó
router.delete('/:id', requireRole('teacher'), async (req, res) => {
  await withTransaction(async (conn) => {
    const exam = await findExamToGrade(req.user, toId(req.params.id, 'Bài kiểm tra'), conn);
    // Chép điểm vào nhật kí trước khi xóa, lỡ tay thì vẫn tra lại được
    const [scores] = await conn.execute('SELECT student_id, score FROM exam_scores WHERE exam_id = ?', [exam.id]);
    await conn.execute('DELETE FROM exams WHERE id = ?', [exam.id]);
    await writeAudit(req.user, 'exam.delete', 'exam', exam.id, {
      class_id: exam.class_id,
      title: exam.title,
      scores: scores.map((row) => [row.student_id, Number(row.score)]),
    }, conn);
  });
  res.json({ message: 'Đã xóa bài kiểm tra.' });
});

// PUT /api/exams/:id/scores - Lưu điểm cả lớp một lần. Điểm null nghĩa là bỏ trống.
router.put('/:id/scores', requireRole('teacher'), async (req, res) => {
  const examId = toId(req.params.id, 'Bài kiểm tra');
  const entries = req.body?.scores;
  if (!Array.isArray(entries) || entries.length === 0 || entries.length > 200) {
    throw badRequest('Danh sách điểm không hợp lệ.');
  }

  const changedCount = await withTransaction(async (conn) => {
    const exam = await findExamToGrade(req.user, examId, conn);

    // Chỉ nhận điểm của em đang học lớp này, hoặc em đã có điểm ở bài này từ trước
    const [students] = await conn.execute(
      `SELECT s.id, es.score, es.note
       FROM users s
       LEFT JOIN exam_scores es ON es.student_id = s.id AND es.exam_id = ?
       WHERE s.role = 'student' AND (s.class_id = ? OR es.exam_id IS NOT NULL)`,
      [exam.id, exam.class_id]
    );
    const current = new Map(students.map((row) => [row.id, row]));
    const changes = [];

    for (const entry of entries) {
      const studentId = toId(entry?.student_id, 'Học sinh');
      const before = current.get(studentId);
      if (!before) throw badRequest('Có học sinh không thuộc lớp này.');

      const oldScore = before.score === null ? null : Number(before.score);
      const isEmpty = entry.score === null || entry.score === undefined || entry.score === '';
      const newScore = isEmpty ? null : toScore(entry.score, 'Điểm', { max: exam.max_score });
      const note = toText(entry.note, 'nhận xét', { max: 255, required: false });

      if (newScore === oldScore && (newScore === null || note === before.note)) continue;

      if (newScore === null) {
        await conn.execute('DELETE FROM exam_scores WHERE exam_id = ? AND student_id = ?', [exam.id, studentId]);
      } else {
        await conn.execute(
          `INSERT INTO exam_scores (exam_id, student_id, score, note, graded_by) VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE score = VALUES(score), note = VALUES(note), graded_by = VALUES(graded_by)`,
          [exam.id, studentId, newScore, note, req.user.id]
        );
      }
      if (newScore !== oldScore) changes.push([studentId, oldScore, newScore]);
    }

    // Nhật kí giữ [mã học sinh, điểm cũ, điểm mới] để biết ai đã sửa điểm của ai
    if (changes.length > 0) await writeAudit(req.user, 'exam.grade', 'exam', exam.id, { changes }, conn);
    return changes.length;
  });
  res.json({ message: 'Đã lưu điểm.', changed: changedCount });
});

export default router;
