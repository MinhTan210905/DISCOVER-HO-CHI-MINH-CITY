import assert from 'node:assert/strict';
import { after, before, mock, test } from 'node:test';
import { addExam, ids, loginAs, newClient, pool, stop } from './helpers.js';

after(stop);

let teacher, student, other;
before(async () => {
  teacher = await loginAs('co_an');
  student = await loginAs('hs_an_1');
  other = await loginAs('hs_an_2');
});

const scoresOf = async (examId) => {
  const [rows] = await pool.execute('SELECT student_id, score FROM exam_scores WHERE exam_id = ? ORDER BY student_id', [examId]);
  return rows.map((row) => [row.student_id, Number(row.score)]);
};

test('nhập điểm cả lớp, học sinh chỉ thấy điểm của mình', async () => {
  const created = await teacher('POST', '/api/exams', { class_id: ids['3a'], title: 'Giữa kì', exam_date: '2026-12-10', max_score: 10 });
  assert.equal(created.status, 201);
  const saved = await teacher('PUT', `/api/exams/${created.body.examId}/scores`, {
    scores: [
      { student_id: ids.hs_an_1, score: '8,5', note: 'Bài sạch đẹp' },
      { student_id: ids.hs_an_2, score: 6 },
    ],
  });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.changed, 2);

  const mine = (await student('GET', '/api/exams/my')).body.exams;
  assert.deepEqual([mine.length, mine[0].score, mine[0].note, mine[0].exam_date], [1, 8.5, 'Bài sạch đẹp', '2026-12-10']);
  assert.equal((await other('GET', '/api/exams/my')).body.exams[0].score, 6);
});

test('một dòng sai thì không dòng nào được lưu', async () => {
  const examId = await addExam('3a', 'co_an');
  const save = (scores) => teacher('PUT', `/api/exams/${examId}/scores`, { scores });
  const good = { student_id: ids.hs_an_1, score: 9 };

  assert.equal((await save([good, { student_id: ids.hs_an_2, score: 11 }])).status, 400);
  assert.equal((await save([good, { student_id: ids.hs_an_2, score: -1 }])).status, 400);
  assert.equal((await save([good, { student_id: ids.hs_an_2, score: 'mười' }])).status, 400);
  assert.equal((await save([good, { student_id: ids.hs_binh_1, score: 9 }])).status, 400); // học sinh lớp khác
  assert.deepEqual(await scoresOf(examId), []);
});

test('sửa điểm để lại dấu vết: ai sửa, điểm cũ, điểm mới', async () => {
  const examId = await addExam('3a', 'co_an');
  const save = (score) => teacher('PUT', `/api/exams/${examId}/scores`, { scores: [{ student_id: ids.hs_an_1, score }] });
  await save(5);
  await save(9);
  await save(null);
  const [logs] = await pool.execute("SELECT actor_id, detail FROM audit_log WHERE action = 'exam.grade' AND target_id = ? ORDER BY id", [examId]);
  assert.deepEqual(
    logs.map((row) => [row.actor_id, JSON.parse(row.detail).changes[0].slice(1)]),
    [[ids.co_an, [null, 5]], [ids.co_an, [5, 9]], [ids.co_an, [9, null]]]
  );
});

test('thang điểm mới không được thấp hơn điểm đã chấm', async () => {
  const examId = await addExam('3a', 'co_an');
  await teacher('PUT', `/api/exams/${examId}/scores`, { scores: [{ student_id: ids.hs_an_1, score: 9 }] });
  const edit = (max) => teacher('PUT', `/api/exams/${examId}`, { title: 'Đổi thang', exam_date: '2026-12-01', max_score: max });
  assert.equal((await edit(8)).status, 409);
  assert.equal((await edit(20)).status, 200);
  assert.equal((await teacher('PUT', `/api/exams/${examId}`, { title: 'Ngày sai', exam_date: '2026-02-31' })).status, 400);
});

test('em đã có điểm thi thì không xóa được tài khoản, và điểm vẫn còn', async () => {
  const examId = await addExam('3a', 'co_an');
  await teacher('PUT', `/api/exams/${examId}/scores`, { scores: [{ student_id: ids.hs_an_2, score: 7 }] });
  const res = await teacher('DELETE', `/api/users/${ids.hs_an_2}`);
  assert.equal(res.status, 409);
  assert.equal(res.body.code, 'HAS_EXAM_SCORES');
  assert.deepEqual(await scoresOf(examId), [[ids.hs_an_2, 7]]);

  const admin = await loginAs('admin');
  assert.equal((await admin('DELETE', `/api/users/${ids.truong_a}`)).status, 409); // xóa cả trường cũng không được
});

test('em chuyển lớp thì sổ điểm lớp cũ vẫn đủ', async () => {
  const examId = await addExam('3a', 'co_an');
  await teacher('PUT', `/api/exams/${examId}/scores`, { scores: [{ student_id: ids.hs_an_2, score: 7 }] });
  const school = await loginAs('truong_a');
  await school('PUT', `/api/classes/${ids['4a']}/students/${ids.hs_an_2}`);
  const book = (await teacher('GET', `/api/classes/${ids['3a']}/gradebook`)).body;
  assert.equal(book.students.find((s) => s.id === ids.hs_an_2).in_class, 0);
  assert.ok(book.scores.some((s) => s.exam_id === examId && s.student_id === ids.hs_an_2));
  await school('PUT', `/api/classes/${ids['3a']}/students/${ids.hs_an_2}`);
});

test('điểm trò chơi do server tính, trình duyệt gửi số lạ thì bị từ chối', async () => {
  const play = (body) => student('POST', '/api/scores', body);
  const ok = await play({ game_id: 'di_tich', correct: 7, score: 999999, attempts: -5 });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.score, 78);
  assert.equal((await play({ game_id: 'di_tich', correct: 10 })).status, 400);
  assert.equal((await play({ game_id: 'di_tich', correct: 1.5 })).status, 400);
  assert.equal((await play({ game_id: 'constructor', correct: 1 })).status, 400);

  const mine = (await student('GET', '/api/scores/my')).body.scores;
  assert.deepEqual(mine.map((s) => [s.game_id, s.score, s.attempts]), [['di_tich', 78, 1]]);
  const seen = (await teacher('GET', '/api/scores/students')).body.students.find((s) => s.id === ids.hs_an_1);
  assert.equal(seen.scores[0].score, 78);
});

test('trợ lí ảo: khóa Gemini ở lại server, câu lạc đề được đánh dấu', async () => {
  const realFetch = globalThis.fetch;
  let sent;
  let answer = 'Chào bạn, **chợ Bến Thành** ở trung tâm nha.';
  mock.method(globalThis, 'fetch', async (url, options) => {
    if (!String(url).startsWith('https://generativelanguage.googleapis.com/')) return realFetch(url, options);
    sent = { url: String(url), options };
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: answer }] } }] }));
  });

  const guest = newClient();
  const res = await guest('POST', '/api/chat', { message: 'Chợ Bến Thành ở đâu?', lang: 'vi' });
  assert.equal(res.body.reply, answer);
  assert.equal(sent.options.headers['x-goog-api-key'], 'khoa-gia-de-test');
  assert.equal(sent.url.includes('khoa-gia'), false);
  assert.equal(JSON.stringify(res.body).includes('khoa-gia'), false);

  answer = 'OUT_OF_KB';
  assert.equal((await guest('POST', '/api/chat', { message: 'Giải toán giúp' })).body.out_of_scope, true);
  assert.equal((await guest('POST', '/api/chat', { message: 'a'.repeat(52001) })).status, 400);
  assert.equal((await guest('POST', '/api/chat', { message: '' })).status, 400);
  for (let i = 0; i < 16; i += 1) await guest('POST', '/api/chat', { message: 'hỏi nữa' });
  assert.equal((await guest('POST', '/api/chat', { message: 'hỏi nữa' })).status, 429);
  mock.restoreAll();
});
