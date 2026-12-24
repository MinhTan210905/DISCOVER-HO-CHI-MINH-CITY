import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import CanhSaiGon from '../../components/auth/CanhSaiGon';
import SoDiem from './SoDiem';
import '../../components/auth/NhanVo.css';
import './QuanLyHeThong.css';

const NEXT_ROLE = {
  admin: 'school',
  school: 'teacher',
  teacher: 'student',
};

/** These labels should now be retrieved via t() for dynamic localization */
const getGameLabels = (t) => ({
  am_thuc: t("learning_page.quiz.games.am_thuc.title"),
  di_tich: t("learning_page.quiz.games.di_tich.title"),
  dia_li_tu_nhien: t("learning_page.quiz.games.tu_nhien.title"),
  dan_cu: t("learning_page.quiz.games.dan_cu.title"),
  lang_nghe: t("learning_page.quiz.games.lang_nghe.title"),
  le_hoi: t("learning_page.quiz.games.le_hoi.title"),
  nhan_vat_lich_su: t("learning_page.quiz.games.nhan_vat.title"),
  kinh_te: t("learning_page.quiz.games.kinh_te.title"),
  vi_tri: t("learning_page.quiz.games.vi_tri.title"),
});

const ALL_GAME_IDS = ['am_thuc', 'di_tich', 'dia_li_tu_nhien', 'dan_cu', 'lang_nghe', 'le_hoi', 'nhan_vat_lich_su', 'kinh_te', 'vi_tri'];

function formatDate(value, i18n) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US');
}

function toGameLabel(gameId, t) {
  const gameKey = gameId.replace('dia_li_tu_nhien', 'tu_nhien').replace('nhan_vat_lich_su', 'nhan_vat');
  return t(`learning_page.quiz.games.${gameKey}.title`, { defaultValue: gameId || '-' });
}

/** Lấy tên (chữ cuối) để sắp xếp theo bảng chữ cái VN */
function getLastName(fullName) {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1];
}

function createInitialForm() {
  return {
    username: '',
    password: '',
    full_name: '',
    class_id: '',
    target_role: 'school',
    target_school_id: '',
    target_parent_id: '',
  };
}

/** Một ô nhập có nhãn, nằm trên dòng kẻ chấm giống trang đăng nhập */
function Field({ label, children }) {
  return (
    <label className="ql-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function QuanLyHeThong() {
  const { user, authRequest, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const role = user?.role || '';
  const childRole = useMemo(() => NEXT_ROLE[role] || '', [role]);
  const canManageUsers = Boolean(childRole);
  const managedTableLabel = childRole === 'school' ? t("management_page.users.placeholder_school_name") : t("management_page.users.placeholder_full_name");

  const [users, setUsers] = useState([]);
  const [classRows, setClassRows] = useState([]);
  const [classRequests, setClassRequests] = useState([]);
  const [teachersInSchool, setTeachersInSchool] = useState([]);
  const [scoreRows, setScoreRows] = useState([]);
  const [studentRows, setStudentRows] = useState([]);

  const [createForm, setCreateForm] = useState(createInitialForm);
  const newUserRole = role === 'admin' ? createForm.target_role : childRole;
  const [classForm, setClassForm] = useState({ class_name: '', teacher_id: '' });
  const [openClassId, setOpenClassId] = useState(null); // lớp đang mở sổ điểm
  const [transferDraft, setTransferDraft] = useState({ classId: null, targetTeacherId: '' });
  const [editUserId, setEditUserId] = useState(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    password: '',
  });

  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingScores, setLoadingScores] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [gameFilter, setGameFilter] = useState('');
  const [showCreatePwd, setShowCreatePwd] = useState(false);
  const [scoreViewMode, setScoreViewMode] = useState('class'); // 'class' | 'history'
  const [expandedStudentId, setExpandedStudentId] = useState(null);
  const [adminRoleFilter, setAdminRoleFilter] = useState('');
  const [adminSchoolFilter, setAdminSchoolFilter] = useState('');

  // Compute unique class names for filter dropdown
  const availableClasses = useMemo(() => {
    if (role === 'teacher') {
      const names = studentRows.map(s => s.class_name).filter(Boolean);
      return [...new Set(names)].sort();
    }
    const names = scoreRows.map(s => s.class_name).filter(Boolean);
    return [...new Set(names)].sort();
  }, [role, studentRows, scoreRows]);

  // Sort students by Vietnamese last name (tên)
  const sortedStudentRows = useMemo(() => {
    return [...studentRows].sort((a, b) => {
      const nameA = getLastName(a.full_name).toLowerCase();
      const nameB = getLastName(b.full_name).toLowerCase();
      return nameA.localeCompare(nameB, 'vi');
    });
  }, [studentRows]);

  // Group students by class for class-based view
  const classBased = useMemo(() => {
    const map = {};
    const students = classFilter
      ? sortedStudentRows.filter(s => s.class_name === classFilter)
      : sortedStudentRows;
    for (const s of students) {
      const cn = s.class_name || (i18n.language === 'en' ? 'No class' : 'Không có lớp');
      if (!map[cn]) map[cn] = [];
      map[cn].push(s);
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0], i18n.language));
  }, [sortedStudentRows, classFilter]);

  // Filtered history data
  const filteredScoreRows = useMemo(() => {
    let rows = scoreRows;
    if (classFilter) rows = rows.filter(s => s.class_name === classFilter);
    if (gameFilter) rows = rows.filter(s => s.game_id === gameFilter);
    return rows;
  }, [scoreRows, classFilter, gameFilter]);

  // Build full game status for a student (all 9 games)
  const buildGameStatus = useCallback((student) => {
    return ALL_GAME_IDS.map(gid => {
      const played = student.scores.filter(s => s.game_id === gid);
      if (played.length === 0) {
        return { game_id: gid, played: false, bestScore: null, totalAttempts: 0, lastPlayed: null };
      }
      const bestScore = Math.max(...played.map(p => p.score));
      const totalAttempts = played.reduce((sum, p) => sum + p.attempts, 0);
      const lastPlayed = played.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))[0]?.completed_at;
      return { game_id: gid, played: true, bestScore, totalAttempts, lastPlayed };
    });
  }, []);

  // Lớp có thể chọn khi tạo học sinh: đã duyệt và do giáo viên phụ trách em đó dạy
  const classChoices = useMemo(() => {
    const teacherId = role === 'admin' ? Number(createForm.target_parent_id) : user?.id;
    return classRows.filter((row) => row.approval_status === 'approved' && row.teacher_id === teacherId);
  }, [classRows, createForm.target_parent_id, role, user?.id]);

  // Các dòng trên nhãn vở ở đầu trang. Dòng nào không có thông tin thì bỏ.
  const labelLines = [
    [t("management_page.profile.full_name"), user?.full_name],
    [t("management_page.profile.username"), user?.username],
    [t("management_page.profile.role"), role && t(`common.roles.${role}`)],
    [t("management_page.profile.class"), user?.class_name],
  ].filter(([, value]) => value);

  const clearAlerts = () => {
    setMessage('');
    setError('');
  };

  const handleLogout = () => {
    logout();
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigate('/', { replace: true });
  };

  const loadUsers = useCallback(async () => {
    if (!canManageUsers) {
      setUsers([]);
      return;
    }

    setLoadingUsers(true);
    try {
      const payload = await authRequest('/api/users');
      setUsers(payload.users || []);
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.load_users_error")));
    } finally {
      setLoadingUsers(false);
    }
  }, [authRequest, canManageUsers, t]);

  const loadScores = useCallback(async () => {
    setLoadingScores(true);
    try {
      if (role === 'student') {
        const payload = await authRequest('/api/scores/my');
        setScoreRows(payload.scores || []);
        setStudentRows([]);
        return;
      }

      if (role === 'teacher') {
        const payload = await authRequest('/api/scores/students');
        setStudentRows(payload.students || []);
        setScoreRows([]);
        return;
      }

      const payload = await authRequest('/api/scores/overview');
      setScoreRows(payload.scores || []);
      setStudentRows([]);
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.load_scores_error")));
    } finally {
      setLoadingScores(false);
    }
  }, [authRequest, role]);

  const loadClasses = useCallback(async () => {
    setLoadingClasses(true);
    try {
      // Admin chỉ xem danh sách lớp, việc duyệt và chuyển lớp là của trường
      if (role === 'admin') {
        const payload = await authRequest('/api/classes');
        setClassRows(payload.classes || []);
        return;
      }

      const [classesPayload, requestsPayload, teachersPayload] = await Promise.all([
        authRequest('/api/classes'),
        authRequest('/api/classes/transfer-requests'),
        authRequest('/api/classes/teachers'),
      ]);

      setClassRows(classesPayload.classes || []);
      setClassRequests(requestsPayload.requests || []);
      setTeachersInSchool(teachersPayload.teachers || []);
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.load_classes_error")));
    } finally {
      setLoadingClasses(false);
    }
  }, [authRequest, role]);

  useEffect(() => {
    if (!role) return;

    setCreateForm(createInitialForm());
    loadScores();
    loadUsers();
    loadClasses();
  }, [loadScores, loadUsers, loadClasses, role]);

  const handleCreateInput = (event) => {
    const { name, value } = event.target;
    setCreateForm((prev) => ({
      ...prev,
      [name]: value,
      // Đổi trường hoặc giáo viên thì lựa chọn phía sau không còn đúng nữa
      ...(name === 'target_school_id' ? { target_parent_id: '', class_id: '' } : {}),
      ...(name === 'target_parent_id' ? { class_id: '' } : {}),
    }));
  };

  const handleEditInput = (event) => {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleClassInput = (event) => {
    const { name, value } = event.target;
    setClassForm((prev) => ({ ...prev, [name]: value }));
  };

  const closeTransferModal = () => {
    setTransferDraft({ classId: null, targetTeacherId: '' });
  };

  const openTransferModal = (classId) => {
    setTransferDraft({ classId, targetTeacherId: '' });
  };

  const handleTransferDraftChange = (event) => {
    setTransferDraft((prev) => ({ ...prev, targetTeacherId: event.target.value }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    if (!childRole && role !== 'admin') return;

    clearAlerts();
    setSubmitting(true);

    try {
      const payload = {
        username: createForm.username.trim(),
        password: createForm.password,
        full_name: createForm.full_name.trim(),
      };

      if (role === 'admin') {
        payload.target_role = createForm.target_role;
        payload.target_school_id = createForm.target_school_id ? Number(createForm.target_school_id) : null;
        payload.target_parent_id = createForm.target_parent_id ? Number(createForm.target_parent_id) : null;
      }
      if (createForm.class_id) payload.class_id = Number(createForm.class_id);

      await authRequest('/api/users', {
        method: 'POST',
        body: payload,
      });

      setMessage(t("management_page.alerts.create_user_success"));
      setCreateForm(createInitialForm());
      await Promise.all([loadUsers(), loadClasses()]);
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.create_user_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (managedUser) => {
    clearAlerts();
    setEditUserId(managedUser.id);
    setEditForm({
      full_name: managedUser.full_name || '',
      password: '',
    });
  };

  const cancelEdit = () => {
    setEditUserId(null);
    setEditForm({ full_name: '', password: '' });
  };

  const handleSaveEdit = async (userId) => {
    clearAlerts();
    setSubmitting(true);

    try {
      const payload = {
        full_name: editForm.full_name.trim(),
      };

      if (editForm.password.trim()) {
        payload.password = editForm.password;
      }

      await authRequest(`/api/users/${userId}`, {
        method: 'PUT',
        body: payload,
      });

      setMessage(t("management_page.alerts.update_user_success"));
      cancelEdit();
      await loadUsers();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.update_user_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLock = async (managedUser) => {
    const willLock = Boolean(managedUser.is_active);
    if (willLock && !window.confirm(t("management_page.alerts.lock_confirm", { name: managedUser.full_name }))) return;

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/users/${managedUser.id}`, { method: 'PUT', body: { is_active: !willLock } });
      setMessage(t(willLock ? "management_page.alerts.lock_success" : "management_page.alerts.unlock_success"));
      await loadUsers();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.update_user_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (userId) => {
    clearAlerts();
    const confirmed = window.confirm(t("management_page.alerts.delete_confirm"));
    if (!confirmed) return;

    setSubmitting(true);
    try {
      await authRequest(`/api/users/${userId}`, {
        method: 'DELETE',
      });
      setMessage(t("management_page.alerts.delete_success"));
      await loadUsers();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.delete_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateClass = async (event) => {
    event.preventDefault();
    if (role !== 'school' && role !== 'teacher') return;

    clearAlerts();
    setSubmitting(true);
    try {
      const payload = {
        class_name: classForm.class_name.trim(),
      };

      if (role === 'school' && classForm.teacher_id) {
        payload.teacher_id = Number(classForm.teacher_id);
      }

      await authRequest('/api/classes', {
        method: 'POST',
        body: payload,
      });

      setMessage(t(role === 'teacher' ? "management_page.alerts.request_class_success" : "management_page.alerts.create_class_success"));
      setClassForm({ class_name: '', teacher_id: '' });
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.create_class_error")));
    } finally {
      setSubmitting(false);
    }
  };

  // Sổ điểm vừa thêm bớt học sinh: cập nhật sĩ số và danh sách tài khoản bên ngoài
  const handleClassChanged = () => {
    loadClasses();
    loadUsers();
  };

  const handleReviewClass = async (classId, status) => {
    if (role !== 'school') return;

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/classes/${classId}/approval`, {
        method: 'PATCH',
        body: { status },
      });
      setMessage(t("management_page.alerts.approve_class_success"));
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.approve_class_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestUnassign = async (classId) => {
    if (role !== 'teacher') return;

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/classes/${classId}/transfer-requests`, {
        method: 'POST',
        body: { action: 'unassign' },
      });
      setMessage(t("management_page.alerts.request_unassign_success"));
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.request_unassign_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestTransfer = async () => {
    if (role !== 'teacher' || !transferDraft.classId) return;
    if (!transferDraft.targetTeacherId) {
      setError(t("management_page.transfer_modal.select_teacher"));
      return;
    }

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/classes/${transferDraft.classId}/transfer-requests`, {
        method: 'POST',
        body: {
          action: 'transfer',
          target_teacher_id: Number(transferDraft.targetTeacherId),
        },
      });
      setMessage(t("management_page.alerts.request_transfer_success"));
      closeTransferModal();
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.request_transfer_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelTransferRequest = async (requestId) => {
    if (role !== 'teacher') return;
    
    if (!window.confirm(t("management_page.alerts.cancel_request_confirm"))) return;

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/classes/transfer-requests/${requestId}`, {
        method: 'DELETE',
      });
      setMessage(t("management_page.alerts.cancel_request_success"));
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.cancel_request_error")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewTransfer = async (requestId, status) => {
    if (role !== 'school') return;

    clearAlerts();
    setSubmitting(true);
    try {
      await authRequest(`/api/classes/transfer-requests/${requestId}/review`, {
        method: 'PATCH',
        body: { status },
      });
      setMessage(t("management_page.alerts.review_transfer_success"));
      await loadClasses();
    } catch (err) {
      setError(errorText(t, err, t("management_page.alerts.review_transfer_error")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ql-page">
      <div className="ql-head">
        <CanhSaiGon />
        <div className="ql-label">
          <div className="ql-label-inner">
            <img src="/images/logo_truong.png" alt={t("auth_page.login.logo_alt")} />
            <div>
              <h1>{t("management_page.title")}</h1>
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
            <button type="button" onClick={() => navigate('/')}>{t("management_page.btn_home")}</button>
            <button type="button" onClick={() => { clearAlerts(); loadScores(); loadUsers(); loadClasses(); }}>{t("management_page.btn_refresh")}</button>
            <button type="button" onClick={() => navigate('/doi-mat-khau')}>{t("header.change_password")}</button>
            <button type="button" className="ql-logout" onClick={handleLogout}>{t("management_page.btn_logout")}</button>
          </div>
        </div>
      </div>

      <div className="ql-shell">
        {message ? <div className="ql-alert success" role="status">{message}</div> : null}
        {error ? <div className="ql-alert error" role="alert">{error}</div> : null}

        <div className="ql-grid">
          {canManageUsers || role === 'admin' ? (
            <article className="ql-card">
              <h2>{t("management_page.users.create_title", { role: role === 'admin' ? '' : t(`common.roles.${childRole}`).toLowerCase() }).trim()}</h2>
              <form className="ql-create-form" onSubmit={handleCreateUser}>
                {role === 'admin' && (
                  <Field label={t("management_page.users.table_head_role")}>
                    <select name="target_role" value={createForm.target_role} onChange={handleCreateInput} required>
                      <option value="school">{t("common.roles.school")}</option>
                      <option value="teacher">{t("common.roles.teacher")}</option>
                      <option value="student">{t("common.roles.student")}</option>
                    </select>
                  </Field>
                )}
                {role === 'admin' && (createForm.target_role === 'teacher' || createForm.target_role === 'student') && (
                  <Field label={t("management_page.users.table_head_school")}>
                    <select name="target_school_id" value={createForm.target_school_id} onChange={handleCreateInput} required>
                      <option value="">{t("management_page.users.select_school")}</option>
                      {users.filter(u => u.role === 'school').map(s => (
                        <option key={s.id} value={s.id}>{s.full_name}</option>
                      ))}
                    </select>
                  </Field>
                )}
                {role === 'admin' && createForm.target_role === 'student' && (
                  <Field label={t("management_page.classes.table_head_teacher")}>
                    <select name="target_parent_id" value={createForm.target_parent_id} onChange={handleCreateInput} required>
                      <option value="">{t("management_page.users.select_teacher")}</option>
                      {users.filter(u => u.role === 'teacher' && u.school_id === Number(createForm.target_school_id)).map(t => (
                        <option key={t.id} value={t.id}>{t.full_name}</option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field label={newUserRole === 'school' ? t("management_page.users.placeholder_school_name") : t("management_page.users.placeholder_full_name")}>
                  <input name="full_name" value={createForm.full_name} onChange={handleCreateInput} autoComplete="off" required />
                </Field>
                <Field label={t("management_page.users.placeholder_username")}>
                  <input name="username" value={createForm.username} onChange={handleCreateInput} autoComplete="off" autoCapitalize="none" spellCheck="false" required />
                </Field>
                <div className="ql-field">
                  <label htmlFor="ql-new-password">{t("management_page.users.placeholder_password")}</label>
                  <div className="ql-pwd-field">
                    <input
                      id="ql-new-password"
                      name="password"
                      value={createForm.password}
                      onChange={handleCreateInput}
                      type={showCreatePwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="ql-link"
                      onClick={() => setShowCreatePwd(v => !v)}
                      aria-controls="ql-new-password"
                      aria-pressed={showCreatePwd}
                    >
                      {showCreatePwd ? t("auth_page.login.hide_password") : t("auth_page.login.show_password")}
                    </button>
                  </div>
                </div>
                {newUserRole === 'student' ? (
                  <Field label={t("management_page.users.table_head_class")}>
                    <select name="class_id" value={createForm.class_id} onChange={handleCreateInput}>
                      <option value="">{t("management_page.users.no_class_yet")}</option>
                      {classChoices.map((row) => (
                        <option key={row.id} value={row.id}>{t("management_page.gradebook.title", { name: row.class_name })}</option>
                      ))}
                    </select>
                  </Field>
                ) : null}

                <button type="submit" disabled={submitting}>
                  {submitting ? t("management_page.users.btn_submitting") : t("management_page.users.btn_create")}
                </button>
              </form>

              {role === 'admin' && (
                <div className="ql-filter-bar">
                  <label htmlFor="ql-filter-role">{t("management_page.users.filter_role")}</label>
                  <select id="ql-filter-role" value={adminRoleFilter} onChange={e => setAdminRoleFilter(e.target.value)}>
                    <option value="">{t("management_page.users.filter_role_all")}</option>
                    <option value="school">{t("common.roles.school")}</option>
                    <option value="teacher">{t("common.roles.teacher")}</option>
                    <option value="student">{t("common.roles.student")}</option>
                  </select>

                  <label htmlFor="ql-filter-school">{t("management_page.users.filter_school")}</label>
                  <select id="ql-filter-school" value={adminSchoolFilter} onChange={e => setAdminSchoolFilter(e.target.value)}>
                    <option value="">{t("management_page.users.filter_school_all")}</option>
                    {users.filter(u => u.role === 'school').map(s => (
                      <option key={s.id} value={s.id}>{s.full_name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="ql-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{role === 'admin' ? t("management_page.users.table_head_name") : managedTableLabel}</th>
                      <th>{t("management_page.users.table_head_username")}</th>
                      <th>{t("management_page.users.table_head_role")}</th>
                      {role === 'admin' && <th>{t("management_page.users.table_head_school")}</th>}
                      <th>{t("management_page.users.table_head_class")}</th>
                      <th>{t("management_page.users.table_head_date")}</th>
                      <th>{t("management_page.users.table_head_actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingUsers && users.length === 0 ? (
                      <tr>
                        <td colSpan="7">{t("management_page.users.loading_users")}</td>
                      </tr>
                    ) : null}

                    {!loadingUsers && users.length === 0 ? (
                      <tr>
                        <td colSpan="7">{t("management_page.users.empty_users")}</td>
                      </tr>
                    ) : null}

                    {users.length > 0
                      ? users
                        .filter(u => !adminRoleFilter || u.role === adminRoleFilter)
                        .filter(u => !adminSchoolFilter || u.school_id === Number(adminSchoolFilter) || u.id === Number(adminSchoolFilter))
                        .map((managedUser) => {
                        const isEditing = editUserId === managedUser.id;
                        return (
                          <tr key={managedUser.id}>
                            <td>
                              {isEditing ? (
                                <input
                                  name="full_name"
                                  value={editForm.full_name}
                                  onChange={handleEditInput}
                                  aria-label={t("management_page.users.table_head_name")}
                                />
                              ) : (
                                managedUser.full_name || '-'
                              )}
                            </td>
                            <td>
                              {managedUser.username}
                              {!managedUser.is_active ? <span className="ql-status ql-status-rejected">{t("management_page.users.locked")}</span> : null}
                            </td>
                            <td>{t(`common.roles.${managedUser.role}`)}</td>
                            {role === 'admin' && <td>{managedUser.role === 'school' ? '-' : (users.find(u => u.id === managedUser.school_id)?.full_name || '-')}</td>}
                            <td>
                              {managedUser.class_name || (managedUser.old_class_name
                                ? t("management_page.gradebook.old_class", { name: managedUser.old_class_name })
                                : '-')}
                            </td>
                            <td>{formatDate(managedUser.created_at, i18n)}</td>
                            <td className="ql-actions-cell">
                              {isEditing ? (
                                <>
                                  <input
                                    name="password"
                                    type="password"
                                    value={editForm.password}
                                    onChange={handleEditInput}
                                    placeholder={t("management_page.users.placeholder_new_pwd")}
                                    aria-label={t("management_page.users.placeholder_new_pwd")}
                                    autoComplete="new-password"
                                  />
                                  <button type="button" onClick={() => handleSaveEdit(managedUser.id)}>
                                    {t("management_page.users.btn_save")}
                                  </button>
                                  <button type="button" className="ghost" onClick={cancelEdit}>
                                    {t("management_page.users.btn_cancel")}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button type="button" onClick={() => beginEdit(managedUser)}>
                                    {t("management_page.users.btn_edit")}
                                  </button>
                                  <button type="button" className="ghost" onClick={() => handleToggleLock(managedUser)} disabled={submitting}>
                                    {managedUser.is_active ? t("management_page.users.btn_lock") : t("management_page.users.btn_unlock")}
                                  </button>
                                  <button
                                    type="button"
                                    className="danger"
                                    onClick={() => handleDelete(managedUser.id)}
                                  >
                                    {t("management_page.users.btn_delete")}
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })
                      : null}
                  </tbody>
                </table>
              </div>
            </article>
          ) : null}

          {role ? (
            <article className="ql-card">
              <h2>{t("management_page.classes.title")}</h2>

              {role !== 'admin' ? <form className="ql-create-form" onSubmit={handleCreateClass}>
                <Field label={t("management_page.classes.placeholder_class_name")}>
                  <input name="class_name" value={classForm.class_name} onChange={handleClassInput} required />
                </Field>

                {role === 'school' ? (
                  <Field label={t("management_page.classes.table_head_teacher")}>
                    <select name="teacher_id" value={classForm.teacher_id} onChange={handleClassInput}>
                      <option value="">{t("management_page.classes.placeholder_select_teacher")}</option>
                      {teachersInSchool.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>{teacher.full_name} ({teacher.username})</option>
                      ))}
                    </select>
                  </Field>
                ) : null}

                <button type="submit" disabled={submitting}>
                  {role === 'school' ? t("management_page.classes.btn_create_class") : t("management_page.classes.btn_request_class")}
                </button>
              </form> : null}

              <div className="ql-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t("management_page.classes.table_head_class")}</th>
                      {role === 'admin' ? <th>{t("management_page.users.table_head_school")}</th> : null}
                      <th>{t("management_page.classes.table_head_teacher")}</th>
                      <th>{t("management_page.classes.table_head_size")}</th>
                      <th>{t("management_page.classes.table_head_status")}</th>
                      <th>{t("management_page.classes.table_head_creator")}</th>
                      <th>{t("management_page.classes.table_head_actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingClasses && classRows.length === 0 ? (
                      <tr>
                        <td colSpan="7">{t("management_page.classes.loading_classes")}</td>
                      </tr>
                    ) : null}

                    {!loadingClasses && classRows.length === 0 ? (
                      <tr>
                        <td colSpan="7">{t("management_page.classes.empty_classes")}</td>
                      </tr>
                    ) : null}

                    {classRows.length > 0 ? classRows.map((classRow) => (
                      <tr key={classRow.id} className={openClassId === classRow.id ? 'sd-open-row' : ''}>
                        <td>{classRow.class_name}</td>
                        {role === 'admin' ? <td>{users.find((u) => u.id === classRow.school_id)?.full_name || '-'}</td> : null}
                        <td>{classRow.teacher_name || '-'}</td>
                        <td>{classRow.student_count}</td>
                        <td><span className={`ql-status ql-status-${classRow.approval_status}`}>{classRow.approval_status === 'pending' ? t("management_page.classes.status_pending") : classRow.approval_status === 'approved' ? t("management_page.classes.status_approved") : classRow.approval_status === 'rejected' ? t("management_page.classes.status_rejected") : classRow.approval_status}</span></td>
                        <td>{classRow.created_by_name || '-'}</td>
                        <td className="ql-actions-cell">
                          {classRow.approval_status === 'approved' && (role !== 'teacher' || classRow.teacher_id === user?.id) ? (
                            <button type="button" onClick={() => setOpenClassId(classRow.id)}>{t("management_page.classes.btn_open")}</button>
                          ) : null}
                          {role === 'school' && classRow.approval_status === 'pending' ? (
                            <>
                              <button type="button" onClick={() => handleReviewClass(classRow.id, 'approved')}>{t("management_page.classes.btn_approve")}</button>
                              <button type="button" className="danger" onClick={() => handleReviewClass(classRow.id, 'rejected')}>{t("management_page.classes.btn_reject")}</button>
                            </>
                          ) : null}

                          {role === 'teacher' && classRow.teacher_id === user?.id && classRow.approval_status === 'approved' ? (
                            <>
                              <button type="button" onClick={() => openTransferModal(classRow.id)}>{t("management_page.classes.btn_request_transfer")}</button>
                              <button type="button" className="ghost" onClick={() => handleRequestUnassign(classRow.id)}>{t("management_page.classes.btn_request_unassign")}</button>
                            </>
                          ) : null}
                        </td>
                      </tr>
                    )) : null}
                  </tbody>
                </table>
              </div>

              {openClassId && classRows.some((row) => row.id === openClassId) ? (
                <SoDiem
                  classId={openClassId}
                  otherClasses={classRows.filter((row) => row.id !== openClassId && row.approval_status === 'approved')}
                  onClose={() => setOpenClassId(null)}
                  onChanged={handleClassChanged}
                />
              ) : null}

              {role !== 'admin' ? <>
              <h2 className="ql-subhead">{t("management_page.requests.title")}</h2>
              <div className="ql-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t("management_page.requests.table_head_class")}</th>
                      <th>{t("management_page.requests.table_head_action")}</th>
                      <th>{t("management_page.requests.table_head_sender")}</th>
                      <th>{t("management_page.requests.table_head_receiver")}</th>
                      <th>{t("management_page.requests.table_head_status")}</th>
                      <th>{t("management_page.requests.table_head_actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingClasses && classRequests.length === 0 ? (
                      <tr>
                        <td colSpan="6">{t("management_page.requests.loading_requests")}</td>
                      </tr>
                    ) : null}

                    {!loadingClasses && classRequests.length === 0 ? (
                      <tr>
                        <td colSpan="6">{t("management_page.requests.empty_requests")}</td>
                      </tr>
                    ) : null}

                    {classRequests.length > 0 ? classRequests.map((request) => (
                      <tr key={request.id}>
                        <td>{request.class_name}</td>
                        <td>{request.action === 'transfer' ? t("management_page.requests.action_transfer") : t("management_page.requests.action_unassign")}</td>
                        <td>{request.requester_name || '-'}</td>
                        <td>{request.target_teacher_name || '-'}</td>
                        <td><span className={`ql-status ql-status-${request.status}`}>{request.status === 'pending' ? t("management_page.classes.status_pending") : request.status === 'approved' ? t("management_page.classes.status_approved") : request.status === 'rejected' ? t("management_page.classes.status_rejected") : request.status}</span></td>
                        <td className="ql-actions-cell">
                          {role === 'school' && request.status === 'pending' ? (
                            <>
                              <button type="button" onClick={() => handleReviewTransfer(request.id, 'approved')}>{t("management_page.classes.btn_approve")}</button>
                              <button type="button" className="danger" onClick={() => handleReviewTransfer(request.id, 'rejected')}>{t("management_page.classes.btn_reject")}</button>
                            </>
                          ) : null}
                          {role === 'teacher' && request.status === 'pending' ? (
                            <button type="button" className="ghost danger" onClick={() => handleCancelTransferRequest(request.id)}>{t("management_page.requests.btn_cancel_request")}</button>
                          ) : null}
                        </td>
                      </tr>
                    )) : null}
                  </tbody>
                </table>
              </div>
              </> : null}
            </article>
          ) : null}

          <article className="ql-card">
            <h2>{t("management_page.scores.title")}</h2>

            {/* Tab switcher */}
            {role === 'teacher' ? (
              <div className="ql-score-tabs">
                <button
                  type="button"
                  className="ql-score-tab"
                  aria-pressed={scoreViewMode === 'class'}
                  onClick={() => setScoreViewMode('class')}
                >
                  {t("management_page.scores.tab_class")}
                </button>
                <button
                  type="button"
                  className="ql-score-tab"
                  aria-pressed={scoreViewMode === 'history'}
                  onClick={() => setScoreViewMode('history')}
                >
                  {t("management_page.scores.tab_history")}
                </button>
              </div>
            ) : null}

            {/* Filters */}
            {!loadingScores ? (
              <div className="ql-filter-bar">
                {availableClasses.length > 0 ? (
                  <>
                    <label htmlFor="ql-filter-class">{t("management_page.scores.filter_class")}</label>
                    <select id="ql-filter-class" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                      <option value="">{t("management_page.scores.filter_class_all")}</option>
                      {availableClasses.map(cn => (
                        <option key={cn} value={cn}>{cn}</option>
                      ))}
                    </select>
                  </>
                ) : null}
                {role !== 'teacher' || scoreViewMode === 'history' ? (
                  <>
                    <label htmlFor="ql-filter-game">{t("management_page.scores.filter_game")}</label>
                    <select id="ql-filter-game" value={gameFilter} onChange={(e) => setGameFilter(e.target.value)}>
                      <option value="">{t("management_page.scores.filter_game_all")}</option>
                      {ALL_GAME_IDS.map(gid => (
                        <option key={gid} value={gid}>{toGameLabel(gid, t)}</option>
                      ))}
                    </select>
                  </>
                ) : null}
              </div>
            ) : null}

            {loadingScores ? <p>{t("management_page.scores.loading_scores")}</p> : null}

            {/* ─── CLASS VIEW (teacher) ─── */}
            {!loadingScores && role === 'teacher' && scoreViewMode === 'class' ? (
              <div className="ql-class-view">
                {classBased.length === 0 ? <p>{t("management_page.scores.empty_students")}</p> : null}
                {classBased.map(([className, students]) => (
                  <div className="ql-class-section" key={className}>
                    <h3>
                      {t("management_page.profile.class")} {className}
                      <small>{t("management_page.scores.class_size", { count: students.length })}</small>
                    </h3>
                    <div className="ql-student-list">
                      {students.map((student) => (
                        <div className="ql-student" key={student.id}>
                          <button
                            type="button"
                            aria-expanded={expandedStudentId === student.id}
                            onClick={() => setExpandedStudentId(prev => prev === student.id ? null : student.id)}
                          >
                            <span className="ql-student-name">{student.full_name}</span>
                            <span className="ql-student-meta">
                              {t("management_page.scores.student_meta", { count: student.scores.length })}
                              {student.scores.length > 0 ? t("management_page.scores.student_meta_ext", {
                                best: Math.max(...student.scores.map(s => s.score)),
                                avg: (student.scores.reduce((sum, s) => sum + s.score, 0) / student.scores.length).toFixed(1)
                              }) : ''}
                            </span>
                            <i className={`fa-solid fa-chevron-${expandedStudentId === student.id ? 'up' : 'down'}`} aria-hidden="true"></i>
                          </button>

                          {expandedStudentId === student.id ? (
                            <dl className="ql-game-list">
                              {buildGameStatus(student).map(g => (
                                <div key={g.game_id}>
                                  <dt>{toGameLabel(g.game_id, t)}</dt>
                                  <dd>
                                    {g.played ? (
                                      <>
                                        <strong>{g.bestScore}</strong> {t("management_page.scores.game_stats", {
                                          attempts: g.totalAttempts,
                                          time: formatDate(g.lastPlayed, i18n),
                                        })}
                                      </>
                                    ) : t("management_page.scores.game_not_played")}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* ─── HISTORY VIEW (teacher) ─── */}
            {!loadingScores && role === 'teacher' && scoreViewMode === 'history' ? (
              <div className="ql-student-groups">
                {sortedStudentRows.length === 0 ? <p>{t("management_page.scores.no_score_data")}</p> : null}
                {(classFilter ? sortedStudentRows.filter(s => s.class_name === classFilter) : sortedStudentRows).map((student) => (
                  <div className="ql-student-block" key={student.id}>
                    <h3>
                      {student.full_name} {student.class_name ? `(${student.class_name})` : ''}
                    </h3>
                    {(() => {
                      const filtered = gameFilter
                        ? student.scores.filter(s => s.game_id === gameFilter)
                        : student.scores;
                      return filtered.length === 0 ? (
                        <p>{t("management_page.scores.empty_history")}</p>
                      ) : (
                        <div className="ql-table-wrap">
                          <table>
                            <thead>
                              <tr>
                                <th>{t("management_page.scores.table_head_game")}</th>
                                <th>{t("management_page.scores.table_head_score")}</th>
                                <th>{t("management_page.scores.table_head_attempts")}</th>
                                <th>{t("management_page.scores.table_head_time")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filtered.map((score, index) => (
                                <tr key={`${student.id}-${score.game_id}-${index}`}>
                                  <td>{toGameLabel(score.game_id, t)}</td>
                                  <td>{score.score}</td>
                                  <td>{score.attempts}</td>
                                  <td>{formatDate(score.completed_at, i18n)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </div>
                ))}
              </div>
            ) : null}

            {/* ─── NON-TEACHER VIEW (admin/school/student) ─── */}
            {!loadingScores && role !== 'teacher' ? (
              <div className="ql-table-wrap">
                <table>
                  <thead>
                    <tr>
                      {role !== 'student' ? <th>{t("management_page.scores.table_head_student")}</th> : null}
                      {role !== 'student' ? <th>{t("management_page.scores.table_head_class")}</th> : null}
                      <th>{t("management_page.scores.table_head_game")}</th>
                      <th>{t("management_page.scores.table_head_score")}</th>
                      <th>{t("management_page.scores.table_head_attempts")}</th>
                      <th>{t("management_page.scores.table_head_time")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredScoreRows.length === 0 ? (
                      <tr>
                        <td colSpan={role === 'student' ? 4 : 6}>{t("management_page.scores.no_score_data")}</td>
                      </tr>
                    ) : (
                      filteredScoreRows.map((score, index) => (
                        <tr key={`${score.game_id || 'game'}-${score.completed_at || index}-${index}`}>
                          {role !== 'student' ? <td>{score.full_name || '-'}</td> : null}
                          {role !== 'student' ? <td>{score.class_name || '-'}</td> : null}
                          <td>{toGameLabel(score.game_id, t)}</td>
                          <td>{score.score}</td>
                          <td>{score.attempts}</td>
                          <td>{formatDate(score.completed_at, i18n)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : null}
          </article>
        </div>

        {transferDraft.classId ? (
          <div className="ql-modal-overlay" role="dialog" aria-modal="true">
            <div className="ql-modal-card">
              <h3>{t("management_page.transfer_modal.title")}</h3>
              <p>{t("management_page.transfer_modal.desc")}</p>
              <select value={transferDraft.targetTeacherId} onChange={handleTransferDraftChange}>
                <option value="">{t("management_page.transfer_modal.select_teacher")}</option>
                {teachersInSchool
                  .filter((teacher) => teacher.id !== user?.id)
                  .map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.full_name} ({teacher.username})
                    </option>
                  ))}
              </select>
              <div className="ql-modal-actions">
                <button type="button" onClick={handleRequestTransfer} disabled={submitting}>
                  {t("management_page.transfer_modal.btn_submit")}
                </button>
                <button type="button" className="ghost" onClick={closeTransferModal}>
                  {t("management_page.transfer_modal.btn_cancel")}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
