import './DanCu.css';
import { useTranslation } from 'react-i18next';
import { BaY, DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, useDaXem } from '../../components/noidung/NoiDung';
import { DamDong, TrangPhuc } from './NguoiDan';

const DAN_TOC = ['kinh', 'hoa', 'cham', 'khmer', 'tay'];

export default function DanCu() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`geography_page.population.${khoa}`);
  const [damDongRef, daXem] = useDaXem(0.15);

  return (
    <TrangNoiDung ma="dan-cu">
      <DauTrang
        anh="/images/tailieu_hoctap_2.jpg"
        canh="50% 40%"
        veMuc="/dia-ly"
        tenMuc={nhan('badge_geo')}
        tenTrang={nhan('badge_dc')}
        tieuDe={nhan('hero_title')}
        nhan={nhan('highlight')}
        moTa={nhan('hero_desc')}
        yChinh={[[nhan('bar1_label'), '14+'], [nhan('bar2_label'), '168'], [nhan('bar4_label'), '54']]}
      />

      <main>
        <section className="dc-dan-so" ref={damDongRef}>
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('stat_title')} />
            <p className="dc-so-dan">{nhan('st2_num')}</p>
            <div className="dc-dan-so-duoi">
              <p>{nhan('st2_desc')}</p>
              <p className="dc-chu-thich">{nhan('crowd_note')}</p>
            </div>
          </div>
          <DamDong hien={daXem} moTa={`${nhan('st2_label')}: ${nhan('st2_num')}`} />
        </section>

        <BaY cac={[1, 3, 4].map((so) => [nhan(`st${so}_num`), nhan(`st${so}_label`), nhan(`st${so}_desc`)])} />

        <section className="dc-dan-toc">
          <div className="nd-khung">
            <DauMuc tieuDe={nhan('eth_title')} />
            <ul>
              {DAN_TOC.map((ten, i) => (
                <li key={ten} data-den={`eth${i + 1}`}>
                  <TrangPhuc ten={ten} />
                  <div>
                    <h3>{nhan(`eth${i + 1}_title`)}</h3>
                    <p>{nhan(`eth${i + 1}_desc`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TrinhBay
          tieuDe={t('geography_page.canvas_intro_title')}
          moTa={nhan('canvas_intro_desc')}
          src="https://www.canva.com/design/DAG6vtt7LLo/aI7TalSv9HgnBja0iMEEeQ/view?embed"
          ten="DÂN CƯ TPHCM"
        />
        <MoiChoi to="/tro-choi-dan-cu" ten={t('learning_page.quiz.games.dan_cu.title')} />
      </main>
    </TrangNoiDung>
  );
}
