import { Router } from 'express';
import pool from '../config/db.js';
import { badRequest } from '../lib/errors.js';
import { GAME_QUESTIONS } from '../lib/games.js';
import { TEACHER_STUDENT_SCOPE } from '../lib/permissions.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { gameScoreLimiter } from '../middleware/rateLimit.js';

const router = Router();

// Đây là điểm luyện tập: trò chơi chấm ngay trong trình duyệt nên học sinh rành máy vẫn gửi khống được.
// Điểm bài kiểm tra do giáo viên nhập nằm ở routes/exams.js.

// POST /api/scores - Học sinh lưu điểm sau khi chơi game
router.post('/', verifyToken, requireRole('student'), gameScoreLimiter, async (req, res) => {
  const { game_id: gameId, correct } = req.body ?? {};

  if (typeof gameId !== 'string' || !Object.hasOwn(GAME_QUESTIONS, gameId)) {
    throw badRequest('Trò chơi không hợp lệ.');
  }
  const total = GAME_QUESTIONS[gameId];
  if (!Number.isInteger(correct) || correct < 0 || correct > total) {
    throw badRequest('Số câu đúng không hợp lệ.');
  }

  // Trình duyệt chỉ báo số câu đúng, điểm do server tính. Mỗi dòng là một lượt chơi.
  const score = Math.round((correct / total) * 100);
  await pool.execute('INSERT INTO game_scores (user_id, game_id, score, attempts) VALUES (?, ?, ?, 1)', [
    req.user.id,
    gameId,
    score,
  ]);
  res.status(201).json({ message: 'Lưu điểm thành công!', score });
});

// GET /api/scores/my - Học sinh xem điểm của mình
router.get('/my', verifyToken, requireRole('student'), async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT game_id, score, attempts, completed_at FROM game_scores WHERE user_id = ? ORDER BY completed_at DESC',
    [req.user.id]
  );
  res.json({ scores: rows });
});

// GET /api/scores/students - Giáo viên xem điểm của học sinh mình quản lí
router.get('/students', verifyToken, requireRole('teacher'), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT s.id AS student_id, s.full_name, c.class_name,
            gs.game_id, gs.score, gs.attempts, gs.completed_at
     FROM users s
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN game_scores gs ON s.id = gs.user_id
     WHERE ${TEACHER_STUDENT_SCOPE}
     ORDER BY s.full_name, gs.completed_at DESC`,
    [req.user.id, req.user.id]
  );

  // Gom theo học sinh
  const studentsMap = new Map();
  rows.forEach((row) => {
    if (!studentsMap.has(row.student_id)) {
      studentsMap.set(row.student_id, {
        id: row.student_id,
        full_name: row.full_name,
        class_name: row.class_name,
        scores: [],
      });
    }
    if (row.game_id) {
      studentsMap.get(row.student_id).scores.push({
        game_id: row.game_id,
        score: row.score,
        attempts: row.attempts,
        completed_at: row.completed_at,
      });
    }
  });

  res.json({ students: [...studentsMap.values()] });
});

// GET /api/scores/overview - Admin/School xem tổng quan điểm
router.get('/overview', verifyToken, requireRole('admin', 'school'), async (req, res) => {
  const isSchool = req.user.role === 'school'; // School chỉ xem điểm học sinh thuộc trường mình
  const [rows] = await pool.execute(
    `SELECT u.full_name, c.class_name, u.school_id, gs.game_id, gs.score, gs.attempts, gs.completed_at
     FROM game_scores gs
     JOIN users u ON gs.user_id = u.id
     LEFT JOIN classes c ON c.id = u.class_id
     ${isSchool ? 'WHERE u.school_id = ?' : ''}
     ORDER BY gs.completed_at DESC
     LIMIT 100`,
    isSchool ? [req.user.id] : []
  );
  res.json({ scores: rows });
});

export default router;
