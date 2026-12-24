import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import Field from './Field';
import NhapExcel from './NhapExcel';

const EMPTY = { username: '', password: '', full_name: '', class_id: '' };

/** Thêm tài khoản cho cấp ngay dưới mình: gõ từng người, hoặc đưa cả danh sách bằng file Excel */
export default function ThemTaiKhoan({ newRole, classes, users, notify, onCreated }) {
  const { authRequest } = useAuth();
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleInput = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    notify.clear();
    setSubmitting(true);
    try {
      const body = { username: form.username.trim(), password: form.password, full_name: form.full_name.trim() };
      if (newRole === 'student') body.class_id = Number(form.class_id);
      await authRequest('/api/users', { method: 'POST', body });
      notify.success(t('management_page.alerts.create_user_success'));
      setForm(EMPTY);
      onCreated();
    } catch (err) {
      notify.error(errorText(t, err, t('management_page.alerts.create_user_error')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ql-add">
      <h3>{t('management_page.users.create_title', { role: t(`common.roles.${newRole}`).toLowerCase() })}</h3>
      <form className="ql-create-form" onSubmit={handleSubmit}>
        <Field label={t(`management_page.users.placeholder_${newRole === 'school' ? 'school' : 'full'}_name`)}>
          <input name="full_name" value={form.full_name} onChange={handleInput} autoComplete="off" required />
        </Field>
        <Field label={t('management_page.users.placeholder_username')}>
          <input name="username" value={form.username} onChange={handleInput} autoComplete="off" autoCapitalize="none" spellCheck="false" required />
        </Field>
        <div className="ql-field">
          <label htmlFor="ql-new-password">{t('management_page.users.placeholder_password')}</label>
          <div className="ql-pwd-field">
            <input
              id="ql-new-password"
              name="password"
              value={form.password}
              onChange={handleInput}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="ql-link"
              onClick={() => setShowPassword((value) => !value)}
              aria-controls="ql-new-password"
              aria-pressed={showPassword}
            >
              {t(`auth_page.login.${showPassword ? 'hide' : 'show'}_password`)}
            </button>
          </div>
        </div>
        {newRole === 'student' ? (
          <Field label={t('management_page.users.table_head_class')}>
            <select name="class_id" value={form.class_id} onChange={handleInput} required>
              <option value="">{t('management_page.import.pick_class_empty')}</option>
              {classes.map((row) => (
                <option key={row.id} value={row.id}>{t('management_page.gradebook.title', { name: row.class_name })}</option>
              ))}
            </select>
          </Field>
        ) : null}
        <button type="submit" disabled={submitting}>
          {t(`management_page.users.btn_${submitting ? 'submitting' : 'create'}`)}
        </button>
      </form>

      <NhapExcel newRole={newRole} classes={classes} users={users} onCreated={onCreated} />
    </div>
  );
}
