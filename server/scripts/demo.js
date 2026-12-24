// Trường, lớp, học sinh và điểm ảo để xem thử ngay trên web đang chạy thật.
// Bật bằng biến DEMO_DATA trên Vercel rồi đưa web lên lại: "them" để thêm, "xoa" để xóa sạch.
// Tất cả nằm gọn trong một trường riêng, nên xóa trường ảo không đụng tới trường, lớp hay điểm thật.
import { GAME_QUESTIONS } from '../lib/games.js';
import { hashPassword } from '../lib/password.js';
import { easyPassword } from '../lib/username.js';

const SCHOOL = { username: 'truong.ao', fullName: 'Trường Tiểu học Sao Mai (ảo)' };

const TEACHERS = [
  { username: 'gv.ao1', fullName: 'Nguyễn Ngọc Lan', className: '3A', status: 'approved' },
  { username: 'gv.ao2', fullName: 'Trần Quang Huy', className: '4B', status: 'approved' },
  { username: 'gv.ao3', fullName: 'Lê Phương Thảo', className: '5C', status: 'pending' }, // để thử nút Duyệt của trường
];

const STUDENTS = {
  '3A': [
    'Lê Gia Hân', 'Võ Minh Khang', 'Trần Bảo Ngọc', 'Nguyễn Đức Anh', 'Phạm Quỳnh Mai', 'Huỳnh Minh Tuấn',
    'Đỗ Thanh Tâm', 'Bùi Hồng Nhung', 'Lý Hải Đăng', 'Tạ Phương Linh', 'Hồ Tuấn Kiệt', 'Mai Khánh Vy',
  ],
  '4B': [
    'Đặng Thu Uyên', 'Ngô Quốc An', 'Trương Hoài Nam', 'Bùi Khánh Linh', 'Phan Gia Bảo',
    'Lâm Hoàng Yến', 'Châu Nhật Minh', 'Dương Bảo Trân', 'Cao Thiên Ân', 'Đinh Hà My',
  ],
};

// Điểm xếp theo thứ tự học sinh ở trên, null là em chưa có điểm
const EXAMS = {
  '3A': [
    { title: 'Kiểm tra 15 phút: Vị trí địa lí', daysAgo: 29, scores: [9.5, 8, 9, 6.5, 8.5, 10, 7, 8.5, 6, 9, 7.5, 8] },
    { title: 'Kiểm tra giữa kì: Di tích và nhân vật lịch sử', daysAgo: 16, scores: [9, 7.5, 9.5, 5.5, 8, 9.5, 7.5, 9, 6.5, 8.5, 7, 8.5] },
    { title: 'Kiểm tra 15 phút: Lễ hội và làng nghề', daysAgo: 6, scores: [10, 8, 9, 7, 8.5, 9.5, 8, 9, 7, 9, null, null] },
  ],
  '4B': [
    { title: 'Kiểm tra 15 phút: Kinh tế và dân cư', daysAgo: 22, scores: [8.5, 7, 9, 9.5, 6, 8, 7.5, 9, 6.5, 8.5] },
    { title: 'Kiểm tra giữa kì: Địa lí TP.HCM', daysAgo: 9, scores: [9, 7.5, 8.5, 10, 6.5, 8.5, 7, 9, 7.5, 8] },
  ],
};

const noteFor = (score) => {
  if (score >= 9.5) return 'Em nắm bài rất chắc, cố gắng giữ vững nhé.';
  if (score <= 6) return 'Em ôn lại bài rồi chơi lại trò chơi của bài này nhé.';
  return null;
};

const DAY = 24 * 60 * 60 * 1000;

// Ngày trong tuần gần nhất trước đó, vì học sinh không kiểm tra vào thứ bảy, chủ nhật
function schoolDay(now, daysAgo) {
  const day = new Date(now - daysAgo * DAY);
  while ([0, 6].includes(day.getUTCDay())) day.setTime(day.getTime() - DAY);
  return day.toISOString().slice(0, 10);
}

/** Lượt chơi của một em: có trò chưa chơi, có trò chơi lại vài lần và điểm tăng dần. */
function playsOf(index, now) {
  const plays = [];
  Object.entries(GAME_QUESTIONS).forEach(([gameId, total], game) => {
    if ((index * 5 + game * 7) % 9 < index % 4) return; // vài trò em này chưa chơi
    const rounds = 1 + ((index + game) % 3);
    for (let round = 0; round < rounds; round += 1) {
      const missed = ((index * 3 + game) % 5) / 10 + (rounds - 1 - round) * 0.2;
      const correct = Math.max(1, Math.round(total * (1 - missed)));
      const daysAgo = 2 + ((index + game * 3) % 24) + (rounds - 1 - round);
      // 18 giờ tới 20 giờ 59 ở Việt Nam, lúc các em ở nhà
      const time = new Date(now - daysAgo * DAY);
      time.setUTCHours(11 + ((index + game + round) % 3), (index * 17 + game * 11 + round * 23) % 60, 0, 0);
      plays.push([gameId, Math.round((correct / total) * 100), 1, time]);
    }
  });
  return plays;
}

async function findSchool(db) {
  const [rows] = await db.execute("SELECT id FROM users WHERE username = ? AND role = 'school'", [SCHOOL.username]);
  return rows[0]?.id ?? null;
}

async function insertUsers(db, rows) {
  await db.query(
    `INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_id, must_change_password) VALUES ?`,
    [rows.map((row) => [...row, 0])]
  );
  const [found] = await db.query('SELECT id, username FROM users WHERE username IN (?)', [rows.map((row) => row[0])]);
  return new Map(found.map((row) => [row.username, row.id]));
}

async function addDemoData(db, now = Date.now()) {
  if (await findSchool(db)) {
    console.log('👉 Dữ liệu ảo đã có sẵn nên giữ nguyên. Muốn làm lại từ đầu thì đặt DEMO_DATA = xoa, đưa web lên, rồi đổi lại thành them.');
    return;
  }

  const password = easyPassword(10);
  const hash = await hashPassword(password);
  const [[admin]] = await db.query("SELECT MIN(id) AS id FROM users WHERE role = 'admin'");

  await db.beginTransaction();
  const schoolId = (
    await insertUsers(db, [[SCHOOL.username, hash, SCHOOL.fullName, 'school', admin.id, null, null]])
  ).get(SCHOOL.username);
  await db.execute('UPDATE users SET school_id = id WHERE id = ?', [schoolId]);

  const teacherIds = await insertUsers(
    db,
    TEACHERS.map(({ username, fullName }) => [username, hash, fullName, 'teacher', schoolId, schoolId, null])
  );

  let number = 0;
  for (const { username, className, status } of TEACHERS) {
    const teacherId = teacherIds.get(username);
    const [{ insertId: classId }] = await db.execute(
      'INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by) VALUES (?, ?, ?, ?, ?)',
      [schoolId, className, teacherId, status, teacherId]
    );
    const students = (STUDENTS[className] ?? []).map((fullName) => {
      number += 1;
      return { index: number - 1, username: `hs.ao${String(number).padStart(2, '0')}`, fullName };
    });
    if (students.length === 0) continue;

    const studentIds = await insertUsers(
      db,
      students.map((student) => [student.username, hash, student.fullName, 'student', teacherId, schoolId, classId])
    );
    const plays = students.flatMap(({ index, username: name }) =>
      playsOf(index, now).map((play) => [studentIds.get(name), ...play])
    );
    await db.query('INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at) VALUES ?', [plays]);

    for (const exam of EXAMS[className]) {
      const [{ insertId: examId }] = await db.execute(
        'INSERT INTO exams (class_id, title, exam_date, max_score, created_by) VALUES (?, ?, ?, 10, ?)',
        [classId, exam.title, schoolDay(now, exam.daysAgo), teacherId]
      );
      const scores = students
        .map((student, i) => [examId, studentIds.get(student.username), exam.scores[i], noteFor(exam.scores[i]), teacherId])
        .filter(([, , score]) => score !== null);
      await db.query('INSERT INTO exam_scores (exam_id, student_id, score, note, graded_by) VALUES ?', [scores]);
    }
  }
  await db.commit();

  console.log('✅ Đã thêm trường, lớp và điểm ảo.');
  console.log(`   Trường:         ${SCHOOL.username}`);
  console.log(`   Giáo viên:      ${TEACHERS.map((teacher) => teacher.username).join(', ')}`);
  console.log(`   Học sinh:       hs.ao01 đến hs.ao${number}`);
  console.log(`   Mật khẩu chung: ${password}`);
  console.log('   Mật khẩu chỉ hiện một lần này. Dùng chung cho mọi tài khoản ảo ở trên.');
}

async function removeDemoData(db) {
  const schoolId = await findSchool(db);
  if (!schoolId) {
    console.log('👉 Không có dữ liệu ảo để xóa.');
    return;
  }

  // Xóa từ dưới lên, vì database không cho xóa lớp còn bài kiểm tra hay học sinh còn điểm
  await db.beginTransaction();
  await db.execute(
    'DELETE FROM exam_scores WHERE exam_id IN (SELECT e.id FROM exams e JOIN classes c ON c.id = e.class_id WHERE c.school_id = ?)',
    [schoolId]
  );
  await db.execute('DELETE FROM exams WHERE class_id IN (SELECT id FROM classes WHERE school_id = ?)', [schoolId]);
  await db.execute('DELETE FROM classes WHERE school_id = ?', [schoolId]);
  for (const role of ['student', 'teacher']) {
    await db.execute('DELETE FROM users WHERE school_id = ? AND role = ?', [schoolId, role]);
  }
  await db.execute('DELETE FROM users WHERE id = ?', [schoolId]);
  await db.commit();
  console.log('✅ Đã xóa trường ảo cùng mọi lớp, tài khoản và điểm trong đó.');
}

export async function applyDemoData(db, value) {
  const action = value.trim().toLowerCase();
  if (action === 'them') await addDemoData(db);
  else if (action === 'xoa') await removeDemoData(db);
  else console.log(`👉 DEMO_DATA = ${value} không có tác dụng. Dùng "them" hoặc "xoa".`);
}
