import './DiTich.css';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, itChuyenDong } from '../../components/noidung/NoiDung';
import CanhThoiKi from './CanhThoiKi';

const THOI_KI = [1, 2, 3, 4];

// Tên và nhóm thời kì dùng chung với trò chơi Phân Loại Di Tích
const NHOM = ['oc_eo', 'khai_pha', 'chong_phap_my'];
const DI_TICH = [
  ['dinh_thang_tam', 'khai_pha', 'ĐÌNH THẦN THẮNG TAM.webp'],
  ['chua_hoi_son', 'oc_eo', 'Di tích khảo cổ học chùa Hội Sơn.webp'],
  ['giong_ca_vo', 'oc_eo', 'Di tích khảo cổ học Giồng Cá Vồ.webp'],
  ['nha_luu_niem', 'chong_phap_my', 'NHÀ LƯU NIỆM CHỦ TỊCH HỒ CHÍ MINH.webp'],
  ['dia_dao', 'chong_phap_my', 'ĐỊA ĐẠO KIM LONG.webp'],
  ['chua_long_ban', 'khai_pha', 'CHÙA LONG BÀN.webp'],
  ['can_cu', 'chong_phap_my', 'CĂN CỨ MINH ĐẠM.webp'],
  ['bung_bac', 'oc_eo', 'Di tích khảo cổ học Bưng Bạc.webp'],
  ['chien_khu', 'chong_phap_my', 'DI TÍCH LỊCH SỬ CHIẾN KHU THUẬN AN HÒA.webp'],
];

export default function DiTich() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`history_page.relics.${khoa}`);
  const [dang, setDang] = useState(0);
  const [nhom, setNhom] = useState(null);
  const chuong = useRef([]);

  // Chương nào đi qua vạch thì cảnh đổi theo. Máy tính: vạch ở giữa màn hình.
  // Điện thoại: cảnh ghim ở nửa trên nên vạch nằm thấp hơn, giữa phần chữ.
  useEffect(() => {
    const manHinhNho = window.matchMedia?.('(max-width: 1024px)').matches ?? false;
    const theoDoi = new IntersectionObserver(
      (cac) => cac.forEach((muc) => muc.isIntersecting && setDang(chuong.current.indexOf(muc.target))),
      { rootMargin: manHinhNho ? '-74% 0px -26% 0px' : '-50% 0px -50% 0px' }
    );
    chuong.current.forEach((muc) => theoDoi.observe(muc));
    return () => theoDoi.disconnect();
  }, []);

  const toi = (i) => chuong.current[i].scrollIntoView({ behavior: itChuyenDong() ? 'auto' : 'smooth' });

  return (
    <TrangNoiDung ma="di-tich">
      <DauTrang
        anh="/images/lich_su_2.jpg"
        canh="50% 60%"
        veMuc="/lich-su"
        tenMuc={nhan('badge_his')}
        tenTrang={nhan('badge_relics')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[1, 2, 3].map((so) => [nhan(`pill${so}_title`), nhan(`pill${so}_desc`)])}
      />

      <main>
        <section className="dt-mo">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('tl_title')} />
          </div>
        </section>

        {/* Cảnh đứng yên phía sau, chữ cuộn qua phía trước */}
        <section className="dt-xuyen">
          <div className="dt-san">
            {THOI_KI.map((so, i) => <CanhThoiKi key={so} so={i} hien={dang === i} />)}
          </div>
          <div className="dt-chuong">
            {THOI_KI.map((so, i) => (
              <article key={so} data-den={`era${so}`} ref={(muc) => { chuong.current[i] = muc; }}>
                <div className="nd-khung">
                  <p className="dt-nam">
                    <span>{nhan(`era${so}_unit`)}</span> {nhan(`era${so}_years`)}
                  </p>
                  <h3>{nhan(`era${so}_title`)}</h3>
                  <p>{nhan(`era${so}_desc`)}</p>
                </div>
              </article>
            ))}
          </div>
          <nav className="dt-moc" aria-label={nhan('tl_title')}>
            {THOI_KI.map((so, i) => (
              <button key={so} type="button" aria-current={dang === i ? 'step' : undefined} onClick={() => toi(i)}>
                <strong>{nhan(`era${so}_years`)}</strong>
                <span>{nhan(`era${so}_title`)}</span>
              </button>
            ))}
          </nav>
        </section>

        <section className="dt-tuong">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('sites_title')} />
            <div className="dt-loc">
              {[null, ...NHOM].map((ma) => (
                <button key={ma ?? 'tat-ca'} type="button" aria-pressed={nhom === ma} onClick={() => setNhom(ma)}>
                  {ma ? t(`minigames.di_tich.eras.${ma}.name`) : nhan('sites_all')}
                </button>
              ))}
            </div>
            <ul>
              {DI_TICH.map(([ma, cua, anh]) => (
                <li key={ma} data-den={ma} className={`dt-${ma.replaceAll('_', '-')}${nhom && nhom !== cua ? ' dt-mo-di' : ''}`}>
                  <img src={`/images/tro_choi/di_tich_lich_su/${anh}`} alt="" loading="lazy" />
                  <div>
                    <span>{t(`minigames.di_tich.eras.${cua}.name`)}</span>
                    <h3>{t(`minigames.di_tich.sites.${ma}`)}</h3>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TrinhBay
          tieuDe={t('history_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAHAV9VyCHk/Ry-x2mIW4x9NgMCCnnogCg/watch?embed"
          ten="DI TÍCH LỊCH SỬ TPHCM"
          tiLe={1.4143}
        />
        <MoiChoi to="/tro-choi-di-tich-lich-su" ten={t('learning_page.quiz.games.di_tich.title')} />
      </main>
    </TrangNoiDung>
  );
}
