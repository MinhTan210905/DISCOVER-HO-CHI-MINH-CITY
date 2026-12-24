import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CanhSaiGon from './CanhSaiGon';
import './NhanVo.css';

// Khung chung của trang đăng nhập và đổi mật khẩu: tấm nhãn vở đặt trên cảnh sông Sài Gòn.

const LANGUAGES = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
];

export default function NhanVo({ title, subtitle, children }) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language === 'en' ? 'en' : 'vi';

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    try {
      localStorage.setItem('selectedLang', code);
    } catch {
      // Ignore storage write failure in strict privacy contexts.
    }
  };

  return (
    <div className="nv-page">
      <CanhSaiGon />

      <main className="nv-label">
        <div className="nv-label-inner">
          <img src="/images/logo_truong.png" alt={t('auth_page.login.logo_alt')} className="nv-logo" />
          <h1>{title}</h1>
          <p className="nv-subtitle">{subtitle}</p>
          {children}
        </div>

        <div className="nv-foot">
          <Link to="/">{t('auth_page.login.back_home')}</Link>
          <div className="nv-langs">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                lang={lang.code}
                aria-pressed={currentLang === lang.code}
                onClick={() => changeLang(lang.code)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/** Một dòng kẻ chấm trên nhãn vở. Ô mật khẩu có thêm nút hiện/ẩn. */
export function DongKe({ id, label, type = 'text', shown = false, onToggle, toggleLabel, ...inputProps }) {
  return (
    <div className="nv-line">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type === 'password' && shown ? 'text' : type} required {...inputProps} />
      {onToggle ? (
        <button type="button" className="nv-toggle" onClick={onToggle} aria-controls={id} aria-pressed={shown}>
          {toggleLabel}
        </button>
      ) : null}
    </div>
  );
}
