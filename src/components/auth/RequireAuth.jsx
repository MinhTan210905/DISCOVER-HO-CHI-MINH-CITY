import { Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';

// Lớp này chỉ để giao diện gọn gàng: ẩn trang người dùng không cần.
// Việc chặn thật sự nằm ở server, vì ai cũng sửa được JavaScript chạy trên máy mình.
export default function RequireAuth({ children, roles = [] }) {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <section className="auth-loading-wrap">
        <div className="auth-loading-card">
          <h2>{t('auth_page.loading.title')}</h2>
          <p>{t('auth_page.loading.desc')}</p>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    const redirectPath = `${location.pathname}${location.search}`;
    return <Navigate to={`/dang-nhap?redirect=${encodeURIComponent(redirectPath)}`} replace />;
  }

  if (user.must_change_password && location.pathname !== '/doi-mat-khau') {
    return <Navigate to="/doi-mat-khau" replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/khong-co-quyen" replace />;
  }

  return children;
}
