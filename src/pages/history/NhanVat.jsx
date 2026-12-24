import './NhanVat.css';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay } from '../../components/noidung/NoiDung';
import CanhNhanVat, { TrongDong } from './CanhNhanVat';

// Ba nhóm: anh hùng, nhà văn hóa, lãnh đạo. Tên và câu chuyện lấy từ trò chơi Giải Mã Bí Ẩn
const NHOM = [
  ['vo_thi_sau', 'tran_cong_an', 'doan_thi_lien', 'le_thi_rieng', 'huynh_thi_chau', 'tran_van_thuong', 'chau_van_biec'],
  ['nguyen_dinh_chieu', 'trinh_hoai_duc'],
  ['ho_chi_minh', 'ton_duc_thang', 'nguyen_van_cu', 'van_cong_khai', 'nguyen_van_tiet'],
];

/** Tranh một bên, tên chữ lớn một bên; bấm vào tên thì mở câu chuyện của người đó */
function NhomNhanVat({ so, nguoi, nhan }) {
  const den = useSearchParams()[0].get('den');
  const [dang, setDang] = useState(nguoi.includes(den) ? den : nguoi[0]);

  return (
    <section className={`nv-nhom nv-nhom-${so + 1}`}>
      <div className="nv-tranh"><CanhNhanVat nhom={so} /></div>
      <div className="nv-chuyen">
        <h3>{nhan(`card${so + 1}_title`)}</h3>
        <p>{nhan(`card${so + 1}_desc`)}</p>
        <ul>
          {nguoi.map((ma) => (
            <li key={ma} data-den={ma} className={dang === ma ? 'nv-dang-mo' : undefined}>
              <h4>
                <button type="button" aria-expanded={dang === ma} onClick={() => setDang(dang === ma ? null : ma)}>
                  {nhan(`people.${ma}.name`)}
                </button>
              </h4>
              {dang === ma ? <p>{nhan(`people.${ma}.desc`)}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function NhanVat() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`history_page.figures.${khoa}`);

  return (
    <TrangNoiDung ma="nhan-vat">
      <DauTrang
        anh="/images/lich_su_3.webp"
        canh="50% 24%"
        veMuc="/lich-su"
        tenMuc={nhan('badge_his')}
        tenTrang={nhan('badge_figures')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[1, 2, 3].map((so) => [nhan(`pill${so}_title`), nhan(`pill${so}_desc`)])}
      />

      <main>
        <section className="nv-loi-bac">
          <img src="/images/dia_ly_4.webp" alt="" loading="lazy" />
          <figure>
            <TrongDong />
            <blockquote>
              {[1, 2, 3, 4].map((dong) => <p key={dong}>{nhan(`quote_line${dong}`)}</p>)}
            </blockquote>
            <figcaption>{nhan('quote_author')}</figcaption>
          </figure>
        </section>

        <section className="nv-mo">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('tribute_title')} />
          </div>
        </section>

        {NHOM.map((nguoi, i) => (
          <NhomNhanVat key={nguoi[0]} so={i} nguoi={nguoi} nhan={nhan} />
        ))}

        <TrinhBay
          tieuDe={t('history_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAG_hUQYIHw/nlEr6NL1q7U20XhyZN2yZg/view?embed"
          ten="NHÂN VẬT LỊCH SỬ TPHCM"
        />
        <MoiChoi to="/tro-choi-nhan-vat-lich-su" ten={t('learning_page.quiz.games.nhan_vat.title')} />
      </main>
    </TrangNoiDung>
  );
}
