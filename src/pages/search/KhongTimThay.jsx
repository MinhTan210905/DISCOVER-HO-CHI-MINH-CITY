import './KhongTimThay.css';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrangNoiDung } from '../../components/noidung/NoiDung';

const BIEN = [
  ['/dia-ly', 'header.geography', '#0f6f66'],
  ['/lich-su', 'header.history', '#a3161a'],
  ['/van-hoa', 'header.culture', '#5a2a86'],
  ['/hoc-tap', 'header.learning', '#0b2a5b'],
];

/** Gõ sai địa chỉ thì tới đây: Táo Đỏ đứng cạnh cột chỉ đường, mỗi tấm biển là một lối đi */
export default function KhongTimThay() {
  const { t } = useTranslation();

  return (
    <TrangNoiDung ma="lac">
      <section className="lac">
        <div className="nd-khung">
          <div className="lac-chu">
            <h1>{t('not_found.title')}</h1>
            <p>{t('not_found.desc')}</p>
            <Link to="/">
              {t('not_found.home')} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
          <nav className="lac-cot" aria-label={t('not_found.signs')}>
            {BIEN.map(([to, ten, mau]) => <Link key={to} to={to} style={{ background: mau }}>{t(ten)}</Link>)}
          </nav>
          <img src="/images/tro_choi/vi_tri/tao_do.png" alt="" />
        </div>
      </section>
    </TrangNoiDung>
  );
}
