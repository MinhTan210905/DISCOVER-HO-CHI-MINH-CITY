import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import CanhSaiGon from '../../components/auth/CanhSaiGon';
import BangTaiKhoan from './BangTaiKhoan';
import DauMuc from './DauMuc';
import { KetQuaCuaLop, LuotChoiGanDay } from './KetQuaTroChoi';
import LocTaiKhoan from './LocTaiKhoan';
import { BangLop, ThemLop, YeuCauLop } from './LopHoc';
import PhanGap from './PhanGap';
import ThemTaiKhoan from './ThemTaiKhoan';
import '../../components/auth/NhanVo.css';
import './QuanLyHeThong.css';

const countPending = (rows, key) => rows.filter((row) => row[key] === 'pending').length;

// Mỗi vai trò có một việc chính, mở sẵn: admin lo các trường, trường lo giáo viên, giáo viên lo lớp mình dạy.
// Những phần còn lại thu nhỏ thành từng dòng ở dưới, bấm vào mới mở ra.
export default function QuanLyHeThong() {
  const { user, authRequest, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const say = (key, values) => t(`management_page.sections.${key}`, values);
  const role = user?.role || '';

  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [requests, setRequests] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [scores, setScores] = useState([]);
  const [loaded, setLoaded] = useState({}); // { users: true, classes: true, scores: true }
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const notify = useMemo(() => ({
    clear: () => { setMessage(''); setError(''); },
    success: (text) => { setError(''); setMessage(text); },
    error: (text) => { setMessage(''); setError(text); },
  }), []);

  const load = useCallback(async (part, work) => {
    try {
      await work();
    } catch (err) {
      setError(errorText(t, err, t(`management_page.alerts.load_${part}_error`)));
    } finally {
      setLoaded((prev) => ({ ...prev, [part]: true }));
    }
  }, [t]);

  const loadUsers = useCallback(() => load('users', async () => {
    setUsers((await authRequest('/api/users')).users || []);
  }), [authRequest, load]);

  const loadClasses = useCallback(() => load('classes', async () => {
    // Admin chỉ xem danh sách lớp, việc duyệt và chuyển lớp là của trường
    const [classList, requestList, teacherList] = await Promise.all([
      authRequest('/api/classes'),
      role === 'admin' ? {} : authRequest('/api/classes/transfer-requests'),
      role === 'admin' ? {} : authRequest('/api/classes/teachers'),
    ]);
    setClasses(classList.classes || []);
    setRequests(requestList.requests || []);
    setTeachers(teacherList.teachers || []);
  }), [authRequest, load, role]);

  const loadScores = useCallback(() => load('scores', async () => {
    const isTeacher = role === 'teacher';
    const payload = await authRequest(`/api/scores/${isTeacher ? 'students' : 'overview'}`);
    setScores((isTeacher ? payload.students : payload.scores) || []);
  }), [authRequest, load, role]);

  // Thêm, xóa tài khoản hay lớp đều đổi sĩ số, nên tải lại cả hai
  const reload = useCallback(() => {
    loadUsers();
    loadClasses();
  }, [loadUsers, loadClasses]);

  useEffect(() => {
    if (!role) return;
    reload();
    loadScores();
  }, [reload, loadScores, role]);

  const handleLogout = () => {
    logout();
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigate('/', { replace: true });
  };

  // Các dòng trên nhãn vở ở đầu trang. Dòng nào không có thông tin thì bỏ.
  const labelLines = [
    [t('management_page.profile.full_name'), user?.full_name],
    [t('management_page.profile.username'), user?.username],
    [t('management_page.profile.role'), role && t(`common.roles.${role}`)],
  ].filter(([, value]) => value);

  const shared = { notify, onChanged: reload };
  const views = { admin: AdminView, school: SchoolView, teacher: TeacherView };
  const View = views[role];

  return (
    <section className="ql-page">
      <div className="ql-head">
        <CanhSaiGon />
        <div className="ql-label">
          <div className="ql-label-inner">
            <img src="/images/logo_truong.png" alt={t('auth_page.login.logo_alt')} />
            <div>
              <h1>{role ? say(`title_${role}`) : t('management_page.title')}</h1>
              <dl className="ql-lines">
                {labelLines.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="ql-foot">
            <button type="button" onClick={() => navigate('/')}>{t('management_page.btn_home')}</button>
            <button type="button" onClick={() => { notify.clear(); reload(); loadScores(); }}>{t('management_page.btn_refresh')}</button>
            <button type="button" onClick={() => navigate('/doi-mat-khau')}>{t('header.change_password')}</button>
            <button type="button" className="ql-logout" onClick={handleLogout}>{t('management_page.btn_logout')}</button>
          </div>
        </div>
      </div>

      <div className="ql-shell">
        {message ? <div className="ql-alert ql-notice success" role="status">{message}</div> : null}
        {error ? <div className="ql-alert ql-notice error" role="alert">{error}</div> : null}

        {View ? (
          <div className="ql-grid">
            <View user={user} users={users} classes={classes} requests={requests} teachers={teachers} scores={scores} loaded={loaded} shared={shared} say={say} t={t} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function AdminView({ users, classes, scores, loaded, shared, say, t }) {
  const schools = users.filter((account) => account.role === 'school');
  const people = users.filter((account) => account.role !== 'school');
  const count = (rows, school) => rows.filter((row) => row.school_id === school.id).length;
  const teachers = people.filter((person) => person.role === 'teacher');
  const students = people.filter((person) => person.role === 'student');
  const schoolName = (id) => schools.find((school) => school.id === id)?.full_name || '-';

  return (
    <>
      <article className="ql-card">
        <DauMuc
          title={say('schools')}
          note={schools.length > 0 ? say('count_schools', { count: schools.length }) : null}
          addLabel={say('add_school')}
          startOpen={Boolean(loaded.users) && schools.length === 0}
        >
          <ThemTaiKhoan newRole="school" classes={[]} users={users} notify={shared.notify} onCreated={shared.onChanged} />
        </DauMuc>
        <BangTaiKhoan
          accounts={schools}
          nameTitle={t('management_page.users.placeholder_school_name')}
          columns={[
            { title: t('common.roles.teacher'), value: (school) => count(teachers, school) },
            { title: t('management_page.users.table_head_class'), value: (school) => count(classes, school) },
            { title: t('common.roles.student'), value: (school) => count(students, school) },
          ]}
          empty={say('empty_schools')}
          loading={!loaded.users}
          {...shared}
        />
      </article>

      <div className="ql-card ql-more">
        <PhanGap
          title={say('people')}
          note={`${say('count_teachers', { count: teachers.length })}, ${say('count_students', { count: students.length })}`}
        >
          <LocTaiKhoan people={people} schools={schools}>
            {(found) => (
              <BangTaiKhoan
                accounts={found}
                nameTitle={t('management_page.users.placeholder_full_name')}
                columns={[
                  { title: t('management_page.users.table_head_role'), value: (person) => t(`common.roles.${person.role}`) },
                  { title: t('management_page.users.table_head_school'), value: (person) => schoolName(person.school_id) },
                  { title: t('management_page.users.table_head_class'), value: (person) => person.class_name || '-' },
                ]}
                empty={say('empty_people')}
                loading={!loaded.users}
                {...shared}
              />
            )}
          </LocTaiKhoan>
        </PhanGap>

        <PhanGap title={say('classes')} note={say('count_classes', { count: classes.length })}>
          <BangLop
            classes={classes}
            allClasses={classes}
            schools={schools}
            teachers={[]}
            empty={t('management_page.classes.empty_classes')}
            loading={!loaded.classes}
            {...shared}
          />
        </PhanGap>

        <PhanGap title={say('games')} note={say('games_recent')}>
          <LuotChoiGanDay scores={scores} loading={!loaded.scores} />
        </PhanGap>
      </div>
    </>
  );
}

function SchoolView({ users, classes, requests, teachers, scores, loaded, shared, say, t }) {
  const pendingClasses = countPending(classes, 'approval_status');
  const pendingRequests = countPending(requests, 'status');
  const classesOf = (teacher) =>
    classes.filter((row) => row.teacher_id === teacher.id && row.approval_status === 'approved').map((row) => row.class_name).join(', ');

  return (
    <>
      <article className="ql-card">
        <DauMuc
          title={say('teachers')}
          note={users.length > 0 ? say('count_teachers', { count: users.length }) : null}
          addLabel={say('add_teacher')}
          startOpen={Boolean(loaded.users) && users.length === 0}
        >
          <ThemTaiKhoan newRole="teacher" classes={[]} users={users} notify={shared.notify} onCreated={shared.onChanged} />
        </DauMuc>
        <BangTaiKhoan
          accounts={users}
          nameTitle={t('management_page.users.placeholder_full_name')}
          columns={[{ title: say('teaching'), value: (teacher) => classesOf(teacher) || '-' }]}
          empty={say('empty_teachers')}
          loading={!loaded.users}
          {...shared}
        />
      </article>

      <div className="ql-card ql-more">
        <PhanGap
          title={say('classes')}
          note={say('count_classes', { count: classes.length })}
          alert={pendingClasses > 0 ? say('pending_classes', { count: pendingClasses }) : null}
        >
          <ThemLop teachers={teachers} notify={shared.notify} onCreated={shared.onChanged} />
          <BangLop
            classes={classes}
            allClasses={classes}
            schools={[]}
            teachers={teachers}
            empty={t('management_page.classes.empty_classes')}
            loading={!loaded.classes}
            {...shared}
          />
        </PhanGap>

        {requests.length > 0 ? (
          <PhanGap
            title={t('management_page.requests.title')}
            alert={pendingRequests > 0 ? say('pending_requests', { count: pendingRequests }) : null}
          >
            <YeuCauLop requests={requests} {...shared} />
          </PhanGap>
        ) : null}

        <PhanGap title={say('games')} note={say('games_recent')}>
          <LuotChoiGanDay scores={scores} loading={!loaded.scores} />
        </PhanGap>
      </div>
    </>
  );
}

function TeacherView({ user, users, classes, requests, teachers, scores, loaded, shared, say, t }) {
  const mine = classes.filter((row) => row.teacher_id === user.id);
  const teaching = mine.filter((row) => row.approval_status === 'approved'); // chỉ lớp đã duyệt mới thêm được học sinh
  const pendingRequests = countPending(requests, 'status');

  return (
    <>
      <article className="ql-card">
        <DauMuc
          title={say('my_classes')}
          addLabel={say('request_class')}
          startOpen={Boolean(loaded.classes) && mine.length === 0}
        >
          <ThemLop teachers={teachers} notify={shared.notify} onCreated={shared.onChanged} />
        </DauMuc>
        <BangLop
          classes={mine}
          allClasses={classes}
          schools={[]}
          teachers={teachers}
          empty={say('empty_my_classes')}
          loading={!loaded.classes}
          {...shared}
        />
      </article>

      <div className="ql-card ql-more">
        <PhanGap title={say('students')} note={say('count_students', { count: users.length })}>
          <DauMuc addLabel={say('add_student')} startOpen={Boolean(loaded.users) && users.length === 0}>
            <ThemTaiKhoan newRole="student" classes={teaching} users={users} notify={shared.notify} onCreated={shared.onChanged} />
          </DauMuc>
          <BangTaiKhoan
            accounts={users}
            nameTitle={t('management_page.users.placeholder_full_name')}
            columns={[{
              title: t('management_page.users.table_head_class'),
              value: (student) => student.class_name
                || (student.old_class_name ? t('management_page.gradebook.old_class', { name: student.old_class_name }) : '-'),
            }]}
            empty={say('empty_students')}
            loading={!loaded.users}
            {...shared}
          />
        </PhanGap>

        <PhanGap title={say('games')} note={say('games_by_student')}>
          <KetQuaCuaLop students={scores} loading={!loaded.scores} />
        </PhanGap>

        {requests.length > 0 ? (
          <PhanGap
            title={t('management_page.requests.title')}
            alert={pendingRequests > 0 ? say('pending_requests', { count: pendingRequests }) : null}
          >
            <YeuCauLop requests={requests} {...shared} />
          </PhanGap>
        ) : null}
      </div>
    </>
  );
}
