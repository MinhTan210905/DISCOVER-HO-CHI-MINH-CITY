import './ViTri.css';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  DauMuc, DauTrang, itChuyenDong, MoiChoi, SoChay, TrangNoiDung, TrinhBay, useDaXem, useTrongManHinh,
} from '../../components/noidung/NoiDung';
import BanDoTuongTac from './BanDoTuongTac';

const LOI_THE = ['hl1', 'hl2', 'hl3', 'hl4'];
const THOI_GIAN_CHUYEN = 7000;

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

  const den = useSearchParams()[0].get('den'); // tới từ trang tìm kiếm thì mở sẵn đúng mục
  const [chon, setChon] = useState(LOI_THE.includes(den) ? den : 'hl1');
  const [tuChay, setTuChay] = useState(!den);
  const [loiTheRef, dangXemLoiThe] = useTrongManHinh();
  const [soLieuRef, daXemSoLieu] = useDaXem();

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
    <TrangNoiDung ma="vi-tri">
      <DauTrang
        anh="/images/dia_ly_1.webp"
        veMuc="/dia-ly"
        tenMuc={nhan('badge_geo')}
        tenTrang={nhan('badge_vt')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={['pill1', 'pill2', 'pill3'].map((khoa) => [nhan(`${khoa}_title`), nhan(`${khoa}_desc`)])}
      />

      <main>
        {/* ── QUY MÔ ── */}
        <section className={`vt-quy-mo${daXemSoLieu ? ' vt-da-xem' : ''}`} ref={soLieuRef}>
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('stat_title')} moTa={nhan('stat_desc')} />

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
          <div className="nd-khung">
            <div className="vt-loi-the-chu">
              <h2>{nhan('hl_title')}</h2>
              <ul className={tuChay && dangXemLoiThe ? 'vt-tu-chay' : undefined}>
                {LOI_THE.map((khoa) => (
                  <li key={khoa} data-den={khoa} className={khoa === chon ? 'vt-dang-chon' : undefined}>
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

        <TrinhBay
          tieuDe={t('geography_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAG6jKSZUe0/DCjgreIvm-qjpmn5JVA_lw/view?embed"
          ten="VỊ TRÍ ĐỊA LÍ TPHCM"
          tiLe={1.41}
        />
        <MoiChoi to="/tro-choi-vi-tri" ten={t('learning_page.quiz.games.vi_tri.title')} />
      </main>
    </TrangNoiDung>
  );
}
