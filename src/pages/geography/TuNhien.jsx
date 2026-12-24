import './TuNhien.css';
import { useTranslation } from 'react-i18next';
import { DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, itChuyenDong } from '../../components/noidung/NoiDung';
import CanhTuNhien, { MAU } from './CanhTuNhien';

// Từ trên trời xuống lòng đất: [tầng, số thứ tự của mục trong bản dịch]
const TANG = [['khi', 4], ['dia', 5], ['sinh', 1], ['song', 6], ['bien', 7], ['dat', 2], ['khoang', 3]];

export default function TuNhien() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`geography_page.nature.${khoa}`);
  const xuongTang = (tang) =>
    document.getElementById(`tang-${tang}`).scrollIntoView({ behavior: itChuyenDong() ? 'auto' : 'smooth' });

  return (
    <TrangNoiDung ma="tu-nhien">
      <DauTrang
        anh="/images/dia_ly_2.jpg"
        canh="50% 55%"
        veMuc="/dia-ly"
        tenMuc={nhan('badge_geo')}
        tenTrang={nhan('badge_tn')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[[nhan('panel1'), '2000+'], [nhan('panel3'), '27.6°C'], [nhan('panel2'), '8+'], [nhan('panel4'), '7+']]}
      />

      <main>
        <section className="tn-muc-luc">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('biome_title')} />
            <nav aria-label={nhan('biome_title')}>
              {TANG.map(([tang, so]) => (
                <button key={tang} type="button" onClick={() => xuongTang(tang)}>
                  <span style={{ background: MAU[tang] }} aria-hidden="true" />
                  {nhan(`mo${so}_title`)}
                </button>
              ))}
            </nav>
          </div>
        </section>

        {TANG.map(([tang, so]) => (
          <article
            key={tang}
            id={`tang-${tang}`}
            data-den={`mo${so}`}
            className={`tn-tang${tang === 'khi' || tang === 'dia' ? ' tn-tang-sang' : ''}`}
            style={{ background: MAU[tang] }}
          >
            <CanhTuNhien tang={tang} />
            <div className="nd-khung">
              <div className="tn-chu">
                <h3>{nhan(`mo${so}_title`)}</h3>
                <p className="tn-so">
                  {nhan(`mo${so}_badge`).split(' · ').map((soLieu) => <span key={soLieu}>{soLieu}</span>)}
                </p>
                <p>{nhan(`mo${so}_desc`)}</p>
              </div>
            </div>
          </article>
        ))}

        <TrinhBay
          tieuDe={t('geography_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAHCLpToiSA/brS7O1C6CiOfWQrRQvBzlg/view?embed"
          ten="ĐỊA LÍ TỰ NHIÊN TPHCM"
        />
        <MoiChoi to="/tro-choi-dia-li-tu-nhien" ten={t('learning_page.quiz.games.tu_nhien.title')} />
      </main>
    </TrangNoiDung>
  );
}
