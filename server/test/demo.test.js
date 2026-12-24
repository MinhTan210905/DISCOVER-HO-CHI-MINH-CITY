// Trường ảo trên web thật (biến DEMO_DATA)
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { addExam, ids, loginAs, pool, stop } from './helpers.js';
import { applyDemoData } from '../scripts/demo.js';
import { GAME_QUESTIONS } from '../lib/games.js';

after(stop);

async function run(value) {
  const db = await pool.getConnection();
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    await applyDemoData(db, value);
  } finally {
    console.log = original;
    db.release();
  }
  return lines.join('\n');
}
const sharedPassword = (text) => text.match(/Mật khẩu chung:\s+(\S+)/)?.[1];
const count = async (sql) => (await pool.query(`SELECT COUNT(*) AS n FROM ${sql}`))[0][0].n;
const everything = async () =>
  Promise.all(['users', 'classes', 'exams', 'exam_scores', 'game_scores'].map((table) => count(table)));

test('thêm trường ảo, xem được ở cả bốn vai trò, rồi xóa sạch mà không đụng trường thật', async () => {
  const realExam = await addExam('3a', 'co_an');
  await pool.execute('INSERT INTO exam_scores (exam_id, student_id, score) VALUES (?, ?, 8)', [realExam, ids.hs_an_1]);
  await pool.execute("INSERT INTO game_scores (user_id, game_id, score) VALUES (?, 'vi_tri', 80)", [ids.hs_an_1]);
  const before = await everything();

  const password = sharedPassword(await run('them'));
  assert.ok(password?.length >= 10);

  // Học sinh vào thẳng trang của mình, có cả điểm kiểm tra lẫn điểm trò chơi
  const student = await loginAs('hs.ao01', password);
  assert.equal(student.user.full_name, 'Lê Gia Hân');
  assert.ok(!student.user.must_change_password);
  const exams = (await student('GET', '/api/exams/my')).body;
  assert.equal(Object.values(exams)[0].length, 3);
  const { scores } = (await student('GET', '/api/scores/my')).body;
  assert.ok(new Set(scores.map((row) => row.game_id)).size >= 5);

  // Điểm trò chơi phải là điểm chơi thật ra được, và không nằm ở tương lai
  const [plays] = await pool.query("SELECT gs.* FROM game_scores gs JOIN users u ON u.id = gs.user_id WHERE u.username LIKE 'hs.ao%'");
  for (const play of plays) {
    const total = GAME_QUESTIONS[play.game_id];
    const possible = Array.from({ length: total + 1 }, (_, correct) => Math.round((correct / total) * 100));
    assert.ok(possible.includes(play.score), `${play.game_id} không thể được ${play.score}`);
    assert.ok(new Date(play.completed_at) < new Date());
  }

  const teacher = await loginAs('gv.ao1', password);
  assert.equal((await teacher('GET', '/api/scores/students')).body.students.length, 12);
  const school = await loginAs('truong.ao', password);
  const { classes } = (await school('GET', '/api/classes')).body;
  assert.deepEqual(classes.map((row) => `${row.class_name} ${row.approval_status}`).sort(), ['3A approved', '4B approved', '5C pending']);

  // Lần đưa web lên sau vẫn còn biến này thì không thêm lần nữa, cũng không đổi mật khẩu
  const added = await everything();
  assert.equal(sharedPassword(await run('them')), undefined);
  assert.deepEqual(await everything(), added);
  assert.equal((await student('GET', '/api/auth/me')).status, 200);

  await run('XOA ');
  assert.deepEqual(await everything(), before, 'chỉ mất đúng phần ảo');
  assert.equal((await student('GET', '/api/auth/me')).status, 401);
  assert.match(await run('xoa'), /Không có dữ liệu ảo/);
  assert.match(await run('abc'), /không có tác dụng/);
});
