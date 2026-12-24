import './LeHoi.css';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BaY, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, itChuyenDong } from '../../components/noidung/NoiDung';
import MuaRong from './MuaRong';

// Tên lễ hội dùng chung với trò chơi, xếp theo id: 1 Yang Va, 2 Nghinh Cô, 3 Thắng Tam...
const ANH = {
  2: 'Lễ hội Nghinh Cô.jpg',
  5: 'Lễ hội đường hoa Nguyễn Huệ.jpg',
  7: 'Lễ hội Chùa Bà Thiên Hậu.jpg',
  1: 'Lễ hội Yang Va.webp',
  4: 'Lễ hội chùa Ông.webp',
  3: 'Lễ hội Đình Thắng Tam.jpg',
  8: 'Lễ hội Lái Thiêu mùa trái chín.jpg',
  6: 'Lễ Kỉ Yên.jpg',
};
const THU_TU = [7, 2, 5, 1, 4, 3, 8, 6];

export default function LeHoi() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`culture_page.festival.${khoa}`);
  const daiAnh = useRef(null);
  const tenLeHoi = Object.fromEntries(
    t('minigames.le_hoi.festivals', { returnObjects: true }).map(({ id, name }) => [id, name])
  );
  const truot = (huong) =>
    daiAnh.current.scrollBy({ left: huong * daiAnh.current.clientWidth * 0.7, behavior: itChuyenDong() ? 'auto' : 'smooth' });

  return (
    <TrangNoiDung ma="le-hoi">
      <DauTrang
        anh={`/images/tro_choi/le_hoi/${ANH[2]}`}
        canh="50% 60%"
        veMuc="/van-hoa"
        tenMuc={nhan('badge_cul')}
        tenTrang={nhan('badge_fest')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[1, 2, 3].map((so) => [nhan(`chip${so}_title`), nhan(`chip${so}_desc`)])}
      />

      <main>
        <section className="lh-dai">
          <div className="nd-khung lh-dai-dau">
            <DauMuc tieuDe={nhan('sec_title')} />
            <div className="lh-nut">
              <button type="button" onClick={() => truot(-1)} aria-label={nhan('gallery_prev')}><i className="fas fa-arrow-left" aria-hidden="true" /></button>
              <button type="button" onClick={() => truot(1)} aria-label={nhan('gallery_next')}><i className="fas fa-arrow-right" aria-hidden="true" /></button>
            </div>
          </div>
          <ul ref={daiAnh} tabIndex={0} aria-label={nhan('sec_title')}>
            {THU_TU.map((id) => (
              <li key={id} data-den={id}>
                <img src={`/images/tro_choi/le_hoi/${ANH[id]}`} alt="" loading="lazy" />
                <h3>{tenLeHoi[id]}</h3>
              </li>
            ))}
          </ul>
        </section>

        <MuaRong />
        <BaY chuVua cac={[1, 2, 3].map((so) => [nhan(`str${so}_title`), null, nhan(`str${so}_desc`)])} />

        <TrinhBay
          tieuDe={t('culture_page.canvas_intro_title')}
          moTa={nhan('canvas_desc')}
          src="https://www.canva.com/design/DAG_qp2TOAw/s9BdksGn9vWOZmC9yRzAaw/watch?embed"
          ten="LỄ HỘI TP.HCM"
          tiLe={1.4143}
        />
        <MoiChoi to="/tro-choi-le-hoi" ten={t('learning_page.quiz.games.le_hoi.title')} />
      </main>
    </TrangNoiDung>
  );
}
