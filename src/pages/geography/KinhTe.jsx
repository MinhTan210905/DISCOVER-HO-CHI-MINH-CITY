import './KinhTe.css';
import { useTranslation } from 'react-i18next';
import { DaiCanh, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, useDaXem } from '../../components/noidung/NoiDung';
import CanhKinhTe from './CanhKinhTe';

export default function KinhTe() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`geography_page.economy.${khoa}`);
  const [canhRef, daXem] = useDaXem(0.35);

  return (
    <TrangNoiDung ma="kinh-te">
      <DauTrang
        anh="/images/dia_ly_3.webp"
        canh="50% 45%"
        veMuc="/dia-ly"
        tenMuc={nhan('badge_geo')}
        tenTrang={nhan('badge_kt')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={['pill1', 'pill2', 'pill3'].map((khoa) => [nhan(`${khoa}_title`), nhan(`${khoa}_desc`)])}
      />

      <main>
        <section className="kt-tru-cot">
          <div className="nd-khung kt-dau">
            <DauMuc tieuDe={nhan('sector_title')} />
            <dl className="kt-so">
              {[['3', 'kpi1'], ['10+', 'kpi2'], ['No.1', 'kpi3']].map(([so, khoa]) => (
                <div key={khoa}>
                  <dd>{so}</dd>
                  <dt>{nhan(`${khoa}_top`)} {nhan(`${khoa}_bot`).toLowerCase()}</dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Ba khu vực ghép thành một dải phố đêm */}
          <div className={daXem ? 'kt-sang' : undefined} ref={canhRef}>
            <DaiCanh cac={[1, 2, 3].map((vung) => [<CanhKinhTe vung={vung} />, nhan(`sec${vung}_title`), nhan(`sec${vung}_desc`)])} />
          </div>
        </section>

        <section className="kt-tam-nhin">
          <img src="/images/trang_chu_7.webp" alt="" loading="lazy" />
          <div className="nd-khung">
            <h2>{nhan('outlook_title')}</h2>
            <p>{nhan('outlook_desc')}</p>
          </div>
        </section>

        <TrinhBay
          tieuDe={t('geography_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAG8kxFStN4/ulDiQDr61wl6nEWVh1_TJA/view?embed"
          ten="ĐỊA LÍ KINH TẾ TPHCM"
        />
        <MoiChoi to="/tro-choi-kinh-te" ten={t('learning_page.quiz.games.kinh_te.title')} />
      </main>
    </TrangNoiDung>
  );
}
