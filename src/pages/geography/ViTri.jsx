import './ViTri.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import GameRedirect from '../../components/common/GameRedirect';
import BanDoTuongTac from './BanDoTuongTac';

const LOI_THE = ['hl1', 'hl2', 'hl3', 'hl4'];
const THOI_GIAN_CHUYEN = 7000;

const itChuyenDong = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// Biết khi nào một phần của trang hiện ra trên màn hình
function useTrongManHinh(nguong = 0.3) {
  const ref = useRef(null);
  const [trong, setTrong] = useState(false);

  useEffect(() => {
    const theoDoi = new IntersectionObserver(([muc]) => setTrong(muc.isIntersecting), { threshold: nguong });
    theoDoi.observe(ref.current);
    return () => theoDoi.disconnect();
  }, [nguong]);

  return [ref, trong];
}

// Số chạy từ 0 lên khi phần số liệu hiện ra lần đầu
function SoChay({ den, chay, ngonNgu }) {
  const [so, setSo] = useState(den);

  useEffect(() => {
    if (!chay || itChuyenDong()) return undefined;
    let batDau;
    let khung;
    const buoc = (luc) => {
      batDau ??= luc;
      const phan = Math.min(1, (luc - batDau) / 1400);
      setSo(Math.round(den * (1 - (1 - phan) ** 3)));
      if (phan < 1) khung = requestAnimationFrame(buoc);
    };
    khung = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(khung);
  }, [chay, den]);

  return so.toLocaleString(ngonNgu);
}

// "113 phường · 54 xã · 1 đặc khu" thành từng loại kèm số lượng
const tachDonVi = (chuoi) =>
  chuoi.split('·').map((phan, i) => {
    const [, so, ten] = phan.trim().match(/^(\d+)\s*(.*)$/) ?? [null, '0', phan.trim()];
    return { so: Number(so), ten, loai: ['phuong', 'xa', 'dac-khu'][i] };
  });

export default function ViTri() {
  const { t, i18n } = useTranslation();
  const nhan = (khoa) => t(`geography_page.location.${khoa}`);
  const ngonNgu = i18n.resolvedLanguage;

  const [chon, setChon] = useState('hl1');
  const [tuChay, setTuChay] = useState(true);
  const [loiTheRef, dangXemLoiThe] = useTrongManHinh();
  const [soLieuRef, dangXemSoLieu] = useTrongManHinh();
  const [daXemSoLieu, setDaXemSoLieu] = useState(false);

  useEffect(() => {
    document.body.classList.add('page-vi-tri-active');
    return () => {
      document.body.classList.remove('page-vi-tri-active');
    };
  }, []);

  useEffect(() => {
    if (dangXemSoLieu) setDaXemSoLieu(true);
  }, [dangXemSoLieu]);

  // Tự chuyển qua từng lợi thế, dừng hẳn khi người xem bấm chọn
  useEffect(() => {
    if (!tuChay || !dangXemLoiThe || itChuyenDong()) return undefined;
    const hen = setTimeout(() => {
      setChon((cu) => LOI_THE[(LOI_THE.indexOf(cu) + 1) % LOI_THE.length]);
    }, THOI_GIAN_CHUYEN);
    return () => clearTimeout(hen);
  }, [chon, tuChay, dangXemLoiThe]);

  const bamChon = (khoa) => {
    setTuChay(false);
    setChon(khoa);
  };

  const donVi = tachDonVi(nhan('stat_admin_breakdown'));

  return (
    <div className="vi-tri-page">
      {/* ── ĐẦU TRANG ── */}
      <section className="vt-hero">
        <img className="vt-hero-anh" src="/images/dia_ly_1.jfif" alt="" />
        <div className="vt-khung vt-hero-chu">
          <p className="vt-crumb">
            <Link to="/dia-ly">{nhan('badge_geo')}</Link>
            <span aria-hidden="true">/</span>
            <span>{nhan('badge_vt')}</span>
          </p>
          <h1>
            {nhan('hero_title')} <span>{nhan('highlight')}</span>
          </h1>
          <div className="vt-hero-duoi">
            <p>{nhan('hero_desc')}</p>
            <dl>
              {['pill1', 'pill2', 'pill3'].map((khoa) => (
                <div key={khoa}>
                  <dt>{nhan(`${khoa}_title`)}</dt>
                  <dd>{nhan(`${khoa}_desc`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <main>
        {/* ── QUY MÔ ── */}
        <section className={`vt-quy-mo${daXemSoLieu ? ' vt-da-xem' : ''}`} ref={soLieuRef}>
          <div className="vt-khung">
            <div className="vt-dau-muc">
              <h2>{nhan('stat_title')}</h2>
              <p>{nhan('stat_desc')}</p>
            </div>

            <div className="vt-so-lon">
              <p>
                <strong>
                  <SoChay den={6772} chay={daXemSoLieu} ngonNgu={ngonNgu} />
                  <small>km²</small>
                </strong>
                <span>{nhan('stat_area_label')}</span>
              </p>
              <p>
                <strong>
                  <SoChay den={14} chay={daXemSoLieu} ngonNgu={ngonNgu} />+<small>{nhan('stat_pop_unit')}</small>
                </strong>
                <span>{nhan('stat_pop_label')}</span>
              </p>
            </div>

            {/* 168 vạch, mỗi vạch là một đơn vị cấp xã */}
            <div className="vt-vach" role="img" aria-label={`168 ${nhan('stat_admin_unit')}: ${nhan('stat_admin_breakdown')}`}>
              {donVi.flatMap(({ loai, so }) =>
                Array.from({ length: so }, (_, i) => <i key={`${loai}-${i}`} className={`vt-vach-${loai}`}></i>)
              )}
            </div>
            <ul className="vt-chu-giai">
              {donVi.map(({ loai, so, ten }) => (
                <li key={loai} className={`vt-chu-giai-${loai}`}>
                  <strong>{so}</strong> {ten}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── LỢI THẾ: bấm mục bên trái, bản đồ bên phải đổi theo ── */}
        <section className="vt-loi-the" ref={loiTheRef}>
          <div className="vt-loi-the-ban-do">
            <BanDoTuongTac lop={chon} />
          </div>
          <div className="vt-khung">
            <div className="vt-loi-the-chu">
              <h2>{nhan('hl_title')}</h2>
              <ul className={tuChay && dangXemLoiThe ? 'vt-tu-chay' : undefined}>
                {LOI_THE.map((khoa) => (
                  <li key={khoa} className={khoa === chon ? 'vt-dang-chon' : undefined}>
                    <h3>
                      <button type="button" aria-expanded={khoa === chon} aria-controls={`vt-${khoa}`} onClick={() => bamChon(khoa)}>
                        {nhan(`${khoa}_title`)}
                      </button>
                    </h3>
                    <div id={`vt-${khoa}`} className="vt-mo" aria-hidden={khoa !== chon}>
                      <p>{nhan(`${khoa}_desc`)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── BẢN TRÌNH BÀY TRÊN CANVA ── */}
        <section className="vt-canvas">
          <div className="vt-khung vt-canvas-luoi">
            <div className="vt-dau-muc">
              <h2>{t('geography_page.canvas_intro_title')}</h2>
              <p>{nhan('canvas_intro_desc')}</p>
            </div>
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
        </section>

        <GameRedirect to="/tro-choi-vi-tri" gameName={t('learning_page.quiz.games.vi_tri.title')} />
      </main>
    </div>
  );
}
