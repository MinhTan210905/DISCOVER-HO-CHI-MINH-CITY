import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NhanVo, { DongKe } from '../../components/auth/NhanVo';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';

const EMPTY_FORM = { current_password: '', new_password: '', repeat_password: '' };

export default function DoiMatKhau() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, changePassword } = useAuth();
  // Giữ câu mở đầu ổn định trong lúc lưu, dù user.must_change_password đã đổi
  const [isForced] = useState(Boolean(user.must_change_password));

  const [form, setForm] = useState(EMPTY_FORM);
  const [shown, setShown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.new_password !== form.repeat_password) {
      setError(t('auth_page.change_password.error_mismatch'));
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(form.current_password, form.new_password);
      navigate(user.role === 'student' ? '/ket-qua' : '/quan-ly', { replace: true });
    } catch (err) {
      setError(errorText(t, err, t('auth_page.change_password.error_failed')));
      setSubmitting(false);
    }
  };

  const passwordLine = (id, autoComplete, extra = {}) => (
    <DongKe
      id={id}
      type="password"
      label={t(`auth_page.change_password.${id}`)}
      autoComplete={autoComplete}
      value={form[id]}
      onChange={handleChange}
      shown={shown}
      {...extra}
    />
  );

  return (
    <NhanVo
      title={t('auth_page.change_password.title')}
      subtitle={t(isForced ? 'auth_page.change_password.forced' : 'auth_page.change_password.subtitle')}
    >
      <form onSubmit={handleSubmit} className="nv-form">
        {/* Để trình quản lí mật khẩu biết đang đổi mật khẩu của tài khoản nào */}
        <input type="text" name="username" autoComplete="username" value={user.username} readOnly hidden />
        {passwordLine('current_password', 'current-password', {
          onToggle: () => setShown((prev) => !prev),
          toggleLabel: shown ? t('auth_page.login.hide_password') : t('auth_page.login.show_password'),
        })}
        {passwordLine('new_password', 'new-password')}
        {passwordLine('repeat_password', 'new-password')}

        {error ? <p className="nv-error" role="alert">{error}</p> : null}

        <button type="submit" className="nv-submit" disabled={submitting}>
          {submitting ? t('auth_page.change_password.btn_submitting') : t('auth_page.change_password.btn_save')}
        </button>
      </form>
      <p className="nv-help">
        {t(user.role === 'student' ? 'auth_page.change_password.rule_student' : 'auth_page.change_password.rule_staff')}
      </p>
    </NhanVo>
  );
}
