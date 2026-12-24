import './DiTich.css';
import { useTranslation } from 'react-i18next';
import { DauMuc, DauTrang, MoiChoi, TrangNoiDung, TrinhBay, useDaXem } from '../../components/noidung/NoiDung';

export default function DiTich() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`history_page.relics.${khoa}`);
  const [dongRef, daXem] = useDaXem(0.05);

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
        <div className={`section-wrapper${daXem ? ' active' : ''}`} ref={dongRef}>
          {/* Timeline */}
          <section className="dt-timeline-section">
            <div className="container">
              <DauMuc tieuDe={nhan('tl_title')} />

              <div className="dt-timeline reveal fade-up delay-200">
                <div className="dt-timeline-line" aria-hidden="true"></div>

                {/* — Thời kì 1 — */}
                <div className="dt-tl-item dt-tl-left">
                  <div className="dt-tl-dot">
                    <i className="fas fa-gopuram"></i>
                  </div>
                  <div className="dt-tl-card">
                    <span className="dt-tl-era">{t("history_page.relics.era1_tag")}</span>
                    <h3>{t("history_page.relics.era1_title")}</h3>
                    <p>
                      {t("history_page.relics.era1_desc")}
                    </p>
                  </div>
                </div>

                {/* — Thời kì 2 — */}
                <div className="dt-tl-item dt-tl-right">
                  <div className="dt-tl-dot">
                    <i className="fas fa-compass"></i>
                  </div>
                  <div className="dt-tl-card">
                    <span className="dt-tl-era">{t("history_page.relics.era2_tag")}</span>
                    <h3>{t("history_page.relics.era2_title")}</h3>
                    <p>
                      {t("history_page.relics.era2_desc")}
                    </p>
                  </div>
                </div>

                {/* — Thời kì 3 — */}
                <div className="dt-tl-item dt-tl-left">
                  <div className="dt-tl-dot">
                    <i className="fas fa-fist-raised"></i>
                  </div>
                  <div className="dt-tl-card">
                    <span className="dt-tl-era">{t("history_page.relics.era3_tag")}</span>
                    <h3>{t("history_page.relics.era3_title")}</h3>
                    <p>
                      {t("history_page.relics.era3_desc")}
                    </p>
                  </div>
                </div>

                {/* — Thời kì 4 — */}
                <div className="dt-tl-item dt-tl-right">
                  <div className="dt-tl-dot dt-tl-dot-accent">
                    <i className="fas fa-star"></i>
                  </div>
                  <div className="dt-tl-card dt-tl-card-accent">
                    <span className="dt-tl-era">{t("history_page.relics.era4_tag")}</span>
                    <h3>{t("history_page.relics.era4_title")}</h3>
                    <p>
                      {t("history_page.relics.era4_desc")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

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
