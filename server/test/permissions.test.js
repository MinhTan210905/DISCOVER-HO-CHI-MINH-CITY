import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { addClass, addExam, addUser, ids, loginAs, newClient, PASSWORD, pool, stop } from './helpers.js';

after(stop);

const who = {};
before(async () => {
  for (const name of ['admin', 'truong_a', 'truong_b', 'co_an', 'thay_binh', 'co_chi', 'hs_an_1', 'hs_an_2']) {
    who[name] = await loginAs(name);
  }
  who.khach = newClient();
});

test('bảng quyền: ai gọi được đường dẫn nào', async () => {
  const exam3a = await addExam('3a', 'co_an');
  const cases = [
    // [đường dẫn, dữ liệu gửi, { ai: mã trả về }]
    ['GET', '/api/users', undefined, { khach: 401, hs_an_1: 403, co_an: 200, truong_a: 200, admin: 200 }],
    ['GET', '/api/classes', undefined, { khach: 401, hs_an_1: 403, co_an: 200, truong_a: 200, admin: 200 }],
    ['GET', `/api/classes/${ids['3a']}/gradebook`, undefined,
      { khach: 401, hs_an_1: 403, co_an: 200, thay_binh: 404, co_chi: 404, truong_a: 200, truong_b: 404, admin: 200 }],
    ['POST', '/api/exams', { class_id: ids['3a'], title: 'Lén tạo', exam_date: '2026-12-02' },
      { khach: 401, hs_an_1: 403, thay_binh: 404, co_chi: 404, truong_a: 403, truong_b: 403, admin: 403 }],
    ['PUT', `/api/exams/${exam3a}/scores`, { scores: [{ student_id: ids.hs_an_1, score: 10 }] },
      { khach: 401, hs_an_1: 403, thay_binh: 404, co_chi: 404, truong_a: 403, truong_b: 403, admin: 403 }],
    ['DELETE', `/api/exams/${exam3a}`, undefined, { khach: 401, hs_an_1: 403, thay_binh: 404, co_chi: 404, truong_a: 403 }],
    ['PUT', `/api/users/${ids.hs_an_1}`, { password: 'chiem-tai-khoan-1' },
      { khach: 401, hs_an_2: 403, thay_binh: 404, co_chi: 404, truong_a: 404, truong_b: 404 }],
    ['PUT', `/api/users/${ids.co_an}`, { password: 'chiem-tai-khoan-1' },
      { khach: 401, hs_an_1: 403, thay_binh: 404, truong_b: 404 }],
    ['PUT', `/api/users/${ids.admin}`, { password: 'chiem-tai-khoan-1' }, { hs_an_1: 403, co_an: 404, truong_a: 404 }],
    ['DELETE', `/api/users/${ids.hs_an_1}`, undefined, { khach: 401, hs_an_2: 403, thay_binh: 404, truong_b: 404 }],
    ['PUT', `/api/classes/${ids['4a']}/students/${ids.hs_an_1}`, undefined, { hs_an_1: 403, co_an: 404, thay_binh: 404, truong_b: 404, admin: 403 }],
    ['PATCH', `/api/classes/${ids['3a']}/approval`, { status: 'rejected' }, { hs_an_1: 403, co_an: 403, truong_b: 404 }],
    ['GET', '/api/scores/overview', undefined, { khach: 401, hs_an_1: 403, co_an: 403, truong_a: 200, admin: 200 }],
    ['GET', '/api/exams/my', undefined, { khach: 401, hs_an_1: 200, co_an: 403 }],
    ['POST', '/api/scores', { game_id: 'am_thuc', correct: 1 }, { khach: 401, co_an: 403, admin: 403 }],
  ];

  for (const [method, path, body, expected] of cases) {
    for (const [name, status] of Object.entries(expected)) {
      const res = await who[name](method, path, body);
      assert.equal(res.status, status, `${name} ${method} ${path} phải là ${status}, đang là ${res.status}`);
    }
  }
});

test('danh sách chỉ có người thuộc quyền mình', async () => {
  const names = async (name) => (await who[name]('GET', '/api/users')).body.users.map((u) => u.username).sort();
  assert.deepEqual(await names('co_an'), ['hs_an_1', 'hs_an_2', 'hs_an_le']);
  assert.deepEqual(await names('truong_b'), ['co_chi']);
  const leaked = JSON.stringify((await who.admin('GET', '/api/users')).body);
  assert.equal(leaked.includes('$2b$'), false);
  assert.equal(leaked.includes('token_version'), false);
});

test('mỗi cấp chỉ tạo được đúng cấp dưới, không tự phong quyền', async () => {
  const make = (name, body) => who[name]('POST', '/api/users', { password: 'mot-mat-khau-moi-1', full_name: 'Thử', ...body });

  await make('co_an', { username: 'thu_leo_quyen', class_id: ids['3a'], target_role: 'admin', role: 'admin' });
  const [[row]] = await pool.execute('SELECT role, parent_id, school_id FROM users WHERE username = ?', ['thu_leo_quyen']);
  assert.deepEqual({ ...row }, { role: 'student', parent_id: ids.co_an, school_id: ids.truong_a });

  // Admin gửi gì đi nữa cũng chỉ ra tài khoản trường, trường thì chỉ ra giáo viên
  await make('admin', { username: 'them_admin', target_role: 'admin', role: 'admin' });
  await make('admin', { username: 'admin_tao_hs', target_role: 'student', target_school_id: ids.truong_a, target_parent_id: ids.co_an });
  await make('truong_a', { username: 'truong_tao_hs', target_role: 'student', class_id: ids['3a'] });
  const [made] = await pool.query("SELECT username, role, school_id = id AS self FROM users WHERE username IN ('them_admin', 'admin_tao_hs', 'truong_tao_hs') ORDER BY username");
  assert.deepEqual(made.map((r) => [r.username, r.role, r.self]), [['admin_tao_hs', 'school', 1], ['them_admin', 'school', 1], ['truong_tao_hs', 'teacher', 0]]);

  assert.equal((await make('co_an', { username: 'khong_co_lop' })).body.code, 'CLASS_REQUIRED');
  assert.equal((await make('co_an', { username: 'vao_lop_khac', class_id: ids['4a'] })).status, 404);
  assert.equal((await make('co_an', { username: 'hs_an_1', class_id: ids['3a'] })).status, 409);
  assert.equal((await make('co_an', { username: '<script>', class_id: ids['3a'] })).status, 400);
});

test('người lớn phải đổi mật khẩu được cấp, học sinh thì không', async () => {
  await who.truong_a('POST', '/api/users', { username: 'gv_tao_moi', password: 'cap-tam-thoi-1', full_name: 'Cô Mới' });
  await who.co_an('POST', '/api/users', { username: 'hs_tao_moi', password: 'capchoem', full_name: 'Em Mới', class_id: ids['3a'] });
  assert.equal((await loginAs('gv_tao_moi', 'cap-tam-thoi-1')).user.must_change_password, true);
  const student = await loginAs('hs_tao_moi', 'capchoem');
  assert.equal(student.user.must_change_password, false);
  assert.equal(student.user.class_name, '3A');
});

test('giáo viên xin tạo lớp, trường duyệt rồi mới thêm được học sinh', async () => {
  const created = await who.co_an('POST', '/api/classes', { class_name: ' 5b ' });
  assert.equal(created.status, 201);
  const add = () => who.co_an('PUT', `/api/classes/${created.body.classId}/students/${ids.hs_an_le}`);
  assert.equal((await add()).status, 404);
  assert.equal((await who.truong_a('PATCH', `/api/classes/${created.body.classId}/approval`, { status: 'approved' })).status, 200);
  assert.equal((await add()).status, 200);

  const book = (await who.co_an('GET', `/api/classes/${created.body.classId}/gradebook`)).body;
  assert.equal(book.class.class_name, '5B');
  assert.deepEqual(book.students.map((s) => s.id), [ids.hs_an_le]);
  assert.equal((await who.co_an('POST', '/api/classes', { class_name: '5B' })).status, 409);

  assert.equal((await who.co_an('DELETE', `/api/classes/${created.body.classId}/students/${ids.hs_an_le}`)).status, 200);
  const free = (await who.co_an('GET', '/api/classes/unassigned-students')).body.students.map((s) => s.id);
  assert.ok(free.includes(ids.hs_an_le));
});

test('chuyển lớp cho giáo viên khác thì quyền xem học sinh đi theo lớp', async () => {
  const classId = await addClass('5d', ids.truong_a, ids.co_an);
  const studentId = await addUser('hs_chuyen', 'student', { parent: ids.co_an, school: ids.truong_a, classId });
  const canSee = async (name) => (await who[name]('GET', '/api/users')).body.users.some((u) => u.id === studentId);
  assert.deepEqual([await canSee('co_an'), await canSee('thay_binh')], [true, false]);

  const request = (target) => who.co_an('POST', `/api/classes/${classId}/transfer-requests`, { action: 'transfer', target_teacher_id: target });
  assert.equal((await request(ids.co_chi)).status, 400); // khác trường
  assert.equal((await request(ids.thay_binh)).status, 201);
  assert.equal((await request(ids.thay_binh)).status, 409); // đang có yêu cầu chờ

  const { requests } = (await who.truong_a('GET', '/api/classes/transfer-requests')).body;
  const pending = requests.find((r) => r.class_id === classId);
  assert.equal((await who.truong_b('PATCH', `/api/classes/transfer-requests/${pending.id}/review`, { status: 'approved' })).status, 404);
  assert.equal((await who.truong_a('PATCH', `/api/classes/transfer-requests/${pending.id}/review`, { status: 'approved' })).status, 200);
  assert.deepEqual([await canSee('co_an'), await canSee('thay_binh')], [false, true]);
});

test('trường xếp được mọi học sinh của trường mình, không đụng được trường khác', async () => {
  const studentId = await addUser('hs_xep_lop', 'student', { parent: ids.co_an, school: ids.truong_a, classId: ids['3a'] });
  assert.equal((await who.truong_a('PUT', `/api/classes/${ids['4a']}/students/${studentId}`)).status, 200);
  assert.equal((await who.truong_a('PUT', `/api/classes/${ids['4a']}/students/${ids.hs_chi_1}`)).status, 404);
  assert.equal((await who.truong_a('PUT', `/api/classes/${ids['3b']}/students/${studentId}`)).status, 404);
});

test('xóa giáo viên thì lớp do người đó tạo vẫn còn', async () => {
  const teacherId = await addUser('gv_nghi', 'teacher', { parent: ids.truong_a, school: ids.truong_a });
  const classId = await addClass('5e', ids.truong_a, teacherId);
  await pool.execute('UPDATE classes SET created_by = ? WHERE id = ?', [teacherId, classId]);
  assert.equal((await who.truong_a('DELETE', `/api/users/${teacherId}`)).status, 200);
  const [rows] = await pool.execute('SELECT teacher_id, created_by FROM classes WHERE id = ?', [classId]);
  assert.deepEqual({ ...rows[0] }, { teacher_id: null, created_by: null });
});
