import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NhanVo, { DongKe } from '../../components/auth/NhanVo';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';

// Trang được quay lại sau khi đăng nhập. Danh sách cố định, nên không ai gửi được đường dẫn
// kiểu /dang-nhap?redirect=... để đưa người vừa đăng nhập sang trang lừa đảo.
const REDIRECT_TARGETS = ['/quan-ly', '/ket-qua', '/doi-mat-khau', '/bai-tap'];

function resolveRedirect(search) {
  const redirect = new URLSearchParams(search).get('redirect');
  return REDIRECT_TARGETS.includes(redirect) ? redirect : '';
}

function landingPage(user, redirectTo) {
  if (user.must_change_password) return '/doi-mat-khau';
  if (redirectTo === '/quan-ly' && user.role === 'student') return '/ket-qua';
  if (redirectTo === '/ket-qua' && user.role !== 'student') return '/quan-ly';
  return redirectTo || '/';
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const redirectTo = useMemo(() => resolveRedirect(location.search), [location.search]);
  const { login, user } = useAuth();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) navigate(landingPage(user, redirectTo), { replace: true });
  }, [navigate, redirectTo, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(form);
    } catch (err) {
      setError(errorText(t, err, t('auth_page.login.error_failed')));
      setSubmitting(false);
    }
  };

  return (
    <NhanVo title={t('auth_page.login.title')} subtitle={t('auth_page.login.subtitle')}>
      <form onSubmit={handleSubmit} className="nv-form">
        <DongKe
          id="username"
          label={t('auth_page.login.label_username')}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck="false"
          value={form.username}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
        />
        <DongKe
          id="password"
          type="password"
          label={t('auth_page.login.label_password')}
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          shown={showPassword}
          onToggle={() => setShowPassword((prev) => !prev)}
          toggleLabel={showPassword ? t('auth_page.login.hide_password') : t('auth_page.login.show_password')}
        />

        {error ? <p className="nv-error" role="alert">{error}</p> : null}

        <button type="submit" className="nv-submit" disabled={submitting}>
          {submitting ? t('auth_page.login.btn_submitting') : t('auth_page.login.btn_login')}
        </button>
      </form>

      <p className="nv-help">{t('auth_page.login.forgot')}</p>
    </NhanVo>
  );
}
