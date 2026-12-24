import './ViTri.css';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import GameRedirect from '../../components/common/GameRedirect';
import BanDoViTri from './BanDoViTri';

const LOI_THE = [
  { khoa: 'hl1', bieuTuong: 'fa-compass' },
  { khoa: 'hl2', bieuTuong: 'fa-water' },
  { khoa: 'hl3', bieuTuong: 'fa-plane-departure' },
  { khoa: 'hl4', bieuTuong: 'fa-globe-asia' },
];

const LOAI_DON_VI = ['phuong', 'xa', 'dac-khu'];

// "113 phường · 54 xã · 1 đặc khu" thành từng loại kèm số lượng
const tachDonVi = (chuoi) =>
  chuoi.split('·').map((phan, i) => ({
    ten: phan.trim(),
    so: parseInt(phan, 10) || 0,
    loai: LOAI_DON_VI[i],
  }));

export default function ViTri() {
  const { t, i18n } = useTranslation();
  const nhan = (khoa) => t(`geography_page.location.${khoa}`);

  useEffect(() => {
    document.body.classList.add('page-vi-tri-active');
    return () => {
      document.body.classList.remove('page-vi-tri-active');
    };
  }, []);

  const donVi = tachDonVi(nhan('stat_admin_breakdown'));

  return (
    <div className="vi-tri-page">
      {/* ── ĐẦU TRANG: chữ bên trái, bản đồ bên phải ── */}
      <section className="vt-hero">
        <div className="container vt-hero-inner">
          <div className="vt-hero-text">
            <p className="vt-crumb">
              <Link to="/dia-ly">{nhan('badge_geo')}</Link>
              <span aria-hidden="true">/</span>
              <span>{nhan('badge_vt')}</span>
            </p>

            <h1 className="vt-hero-title">
              {nhan('hero_title')} <span className="vt-highlight">{nhan('highlight')}</span>
            </h1>

            <p className="vt-hero-desc">{nhan('hero_desc')}</p>

            <dl className="vt-facts">
              {['pill1', 'pill2', 'pill3'].map((khoa) => (
                <div key={khoa}>
                  <dt>{nhan(`${khoa}_title`)}</dt>
                  <dd>{nhan(`${khoa}_desc`)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="vt-map">
            <BanDoViTri />
          </div>
        </div>
      </section>

      {/* ── NỘI DUNG ── */}
      <main className="vt-geo-content">
        {/* Quy mô */}
        <section className="vt-geo-stats">
          <div className="container">
            <div className="vt-stats-head">
              <span className="vt-tag">{nhan('stat_tag')}</span>
              <h2 className="vt-section-title">{nhan('stat_title')}</h2>
              <p className="vt-stats-subtitle">{nhan('stat_desc')}</p>
            </div>

            <div className="vt-stats-grid">
              <div className="vt-stat-big">
                <p>
                  <strong>{(6772).toLocaleString(i18n.resolvedLanguage)}</strong> <span>km²</span>
                </p>
                <p className="vt-stat-label">{nhan('stat_area_label')}</p>
              </div>

              <div className="vt-stat-big">
                <p>
                  <strong>14+</strong> <span>{nhan('stat_pop_unit')}</span>
                </p>
                <p className="vt-stat-label">{nhan('stat_pop_label')}</p>
              </div>

              {/* Mỗi chấm là một đơn vị cấp xã */}
              <div className="vt-stat-units">
                <p>
                  <strong>168</strong> <span>{nhan('stat_admin_unit')}</span>
                </p>
                <div className="vt-dots" role="img" aria-label={nhan('stat_admin_breakdown')}>
                  {donVi.flatMap(({ loai, so }) =>
                    Array.from({ length: so }, (_, i) => <i key={`${loai}-${i}`} className={`vt-dot-${loai}`}></i>)
                  )}
                </div>
                <ul className="vt-legend">
                  {donVi.map(({ loai, ten }) => (
                    <li key={loai}>
                      <i className={`vt-dot-${loai}`} aria-hidden="true"></i>
                      {ten}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Đặc điểm nổi bật */}
        <section className="vt-highlights">
          <div className="container vt-highlights-grid">
            <img className="vt-hl-photo" src="/images/dia_ly_1.jfif" alt="" loading="lazy" />
            <div>
              <span className="vt-tag">{nhan('hl_tag')}</span>
              <h2 className="vt-section-title">{nhan('hl_title')}</h2>
              <ul className="vt-hl-list">
                {LOI_THE.map(({ khoa, bieuTuong }) => (
                  <li key={khoa}>
                    <i className={`fas ${bieuTuong}`} aria-hidden="true"></i>
                    <div>
                      <h3>{nhan(`${khoa}_title`)}</h3>
                      <p>{nhan(`${khoa}_desc`)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Bản trình bày trên Canva */}
        <section className="vt-canvas">
          <div className="container">
            <div className="vt-canvas-intro">
              <h3>{t('geography_page.canvas_intro_title')}</h3>
              <p>{nhan('canvas_intro_desc')}</p>
            </div>
            <div className="vt-canvas-frame">
              <div className="vt-canvas-embed">
                <iframe
                  loading="lazy"
                  src="https://www.canva.com/design/DAG6jKSZUe0/DCjgreIvm-qjpmn5JVA_lw/view?embed"
                  allowFullScreen
                  allow="fullscreen"
                  title="VỊ TRÍ ĐỊA LÍ TPHCM"
                ></iframe>
              </div>
            </div>
          </div>

          <GameRedirect to="/tro-choi-vi-tri" gameName={t('learning_page.quiz.games.vi_tri.title')} />
        </section>
      </main>
    </div>
  );
}
