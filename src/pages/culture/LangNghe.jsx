import './LangNghe.css';
import { useTranslation } from 'react-i18next';
import { BaY, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay } from '../../components/noidung/NoiDung';

// Ảnh và màu của ba giá trị: heo đất vẽ tay, lục bình, nhang phơi nắng
const GIA_TRI = [
  ['lang_nghe_04', '#d63f34'],
  ['lang_nghe_05', '#17603f'],
  ['lang_nghe_01', '#8a1420'],
];

export default function LangNghe() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`culture_page.craft.${khoa}`);

  return (
    <TrangNoiDung ma="lang-nghe">
      <DauTrang
        anh="/images/vanhoa_xahoi_4.jpg"
        canh="50% 30%"
        veMuc="/van-hoa"
        tenMuc={nhan('badge_cul')}
        tenTrang={nhan('badge_craft')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[1, 2, 3].map((so) => [nhan(`pill${so}_title`), nhan(`pill${so}_desc`)])}
      />

      <main>
        <section className="ln-mo">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('sec_title')} />
          </div>
        </section>

        {/* Ba tấm lớn, tấm sau trượt lên đè tấm trước */}
        <section className="ln-xep">
          {GIA_TRI.map(([anh, mau], i) => (
            <article key={anh} className="ln-tam" style={{ background: mau }}>
              <img src={`/images/tro_choi/lang_nghe/${anh}.webp`} alt="" loading="lazy" />
              <div>
                <strong>{nhan(`rib${i + 1}_badge`)}</strong>
                <h3>{nhan(`rib${i + 1}_title`)}</h3>
                <p>{nhan(`rib${i + 1}_desc`)}</p>
              </div>
            </article>
          ))}
        </section>

        <div className="ln-ba-y">
          <BaY cac={[1, 2, 3].map((so) => [nhan(`ins${so}_top`), nhan(`ins${so}_bot`)])} />
        </div>

        <TrinhBay
          tieuDe={t('culture_page.canvas_intro_detail')}
          moTa={nhan('canvas_desc')}
          src="https://www.canva.com/design/DAG-Bhhk3ik/ve17K-ECprFUqmYm_MMWTA/view?embed"
          ten="LÀNG NGHỀ TPHCM"
          tiLe={1.25}
        />
        <MoiChoi to="/tro-choi-lang-nghe" ten={t('learning_page.quiz.games.lang_nghe.title')} />
      </main>
    </TrangNoiDung>
  );
}
