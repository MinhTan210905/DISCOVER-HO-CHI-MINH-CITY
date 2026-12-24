import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import './Unauthorized.css';

export default function Unauthorized() {
  const { t } = useTranslation();
  const { user } = useAuth();
  return (
    <section className="kcq-page">
      <div className="kcq-band">
        <h2>{t("auth_page.login.unauthorized.title")}</h2>
      </div>
      <p>{t("auth_page.login.unauthorized.desc")}</p>
      <div className="kcq-actions">
        {user?.role === 'student' ? (
          <Link to="/ket-qua">{t("header.my_results")}</Link>
        ) : (
          <Link to="/quan-ly">{t("auth_page.login.unauthorized.btn_management")}</Link>
        )}
        <Link to="/">{t("auth_page.login.unauthorized.btn_home")}</Link>
      </div>
    </section>
  );
}
