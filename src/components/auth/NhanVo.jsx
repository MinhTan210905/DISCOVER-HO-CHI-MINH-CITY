import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './NhanVo.css';

// Khung chung của trang đăng nhập và đổi mật khẩu: một bên là ảnh thành phố,
// một bên là trang vở ô li có dán nhãn vở.

// Mỗi ngày một địa điểm. Tên và mô tả lấy từ phần ảnh của trang chủ.
const PLACES = [
  { image: '/images/trang_chu_8.jpg', key: 'postoffice', focus: '58% 50%' },
  { image: '/images/trang_chu_4.jpg', key: 'notredame', focus: '40% 50%' },
  { image: '/images/trang_chu_2.jpg', key: 'benthanh', focus: '50% 60%' },
  { image: '/images/trang_chu_9.jpg', key: 'tandinh', focus: '52% 50%' },
];

const LANGUAGES = [
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'en', label: 'English' },
];

function placeOfToday(now = new Date()) {
  const dayNumber = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
  return PLACES[dayNumber % PLACES.length];
}

export default function NhanVo({ title, subtitle, children }) {
  const { t, i18n } = useTranslation();
  const place = placeOfToday();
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
      <figure className="nv-photo">
        <img src={place.image} alt="" style={{ objectPosition: place.focus }} />
        <figcaption>
          <strong>{t(`home.slider.${place.key}_title`)}</strong>
          <span>{t(`home.slider.${place.key}_desc`)}</span>
        </figcaption>
      </figure>

      <main className="nv-paper">
        <div className="nv-label">
          <div className="nv-label-inner">
            <img src="/images/logo_truong.png" alt={t('auth_page.login.logo_alt')} className="nv-logo" />
            <h1>{title}</h1>
            <p className="nv-subtitle">{subtitle}</p>
            {children}
          </div>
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
