import './AmThuc.css';
import { useTranslation } from 'react-i18next';
import { BaY, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay } from '../../components/noidung/NoiDung';
import PhoAnUong from './PhoAnUong';

export default function AmThuc() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`culture_page.food.${khoa}`);
  // "Top 20" đứng riêng cho thật lớn, phần còn lại của câu nằm ngay dưới
  const hang = nhan('stat1_val');
  const conLai = nhan('bento_title').replace(hang, '').trim();

  return (
    <TrangNoiDung ma="am-thuc">
      <DauTrang
        anh="/images/vanhoa_xahoi_1.jpg"
        canh="50% 62%"
        veMuc="/van-hoa"
        tenMuc={nhan('badge_cul')}
        tenTrang={nhan('badge_food')}
        tieuDe={nhan('hero_title')}
        moTa={nhan('hero_desc')}
        yChinh={[1, 2, 3].map((so) => [nhan(`stat${so}_label`), nhan(`stat${so}_val`)])}
      />

      <main>
        <section className="at-hoi-tu">
          <div className="nd-khung">
            <div className="at-hoi-tu-chu">
              <DauMuc tieuDe={nhan('sec_title')} />
              <p className="at-hang">
                <strong>{hang}</strong> {conLai}
              </p>
              <p>{nhan('bento_desc')}</p>
            </div>
            {/* Bốn phía dồn về một đĩa cơm */}
            <div className="at-dia">
              <img src="/images/vanhoa_xahoi_1.jpg" alt="" loading="lazy" />
              <span className="at-bac">{nhan('north')}</span>
              <span className="at-trung">{nhan('central')}</span>
              <span className="at-nam">{nhan('south')}</span>
              <span className="at-phuong-dong">{nhan('orient')}</span>
            </div>
          </div>
        </section>

        <div className="at-pho-cuon"><PhoAnUong /></div>
        <BaY chuVua cac={[1, 2, 3].map((so) => [nhan(`card${so}_title`), null, nhan(`card${so}_desc`)])} />

        <TrinhBay
          tieuDe={t('culture_page.canvas_intro_detail')}
          moTa={nhan('canvas_desc')}
          src="https://www.canva.com/design/DAG9QlrPYmY/5Ra1NBbgB0OT_NpMmPNX9Q/view?embed"
          ten="ẨM THỰC TP.HCM"
        />
        <MoiChoi to="/tro-choi-am-thuc" ten={t('learning_page.quiz.games.am_thuc.title')} />
      </main>
    </TrangNoiDung>
  );
}
