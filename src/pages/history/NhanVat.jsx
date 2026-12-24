import './NhanVat.css';
import { useTranslation } from 'react-i18next';
import { DaiCanh, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay } from '../../components/noidung/NoiDung';
import CanhNhanVat, { TrongDong } from './CanhNhanVat';

export default function NhanVat() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`history_page.figures.${khoa}`);

  return (
    <TrangNoiDung ma="nhan-vat">
      <DauTrang
        anh="/images/lich_su_3.jpg"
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
          <img src="/images/dia_ly_4.jpg" alt="" loading="lazy" />
          <figure>
            <TrongDong />
            <blockquote>
              {[1, 2, 3, 4].map((dong) => <p key={dong}>{nhan(`quote_line${dong}`)}</p>)}
            </blockquote>
            <figcaption>{nhan('quote_author')}</figcaption>
          </figure>
        </section>

        <section className="nv-nhom">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('tribute_title')} />
          </div>
          <DaiCanh cac={[1, 2, 3].map((so) => [<CanhNhanVat nhom={so - 1} />, nhan(`card${so}_title`), nhan(`card${so}_desc`)])} />
        </section>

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
