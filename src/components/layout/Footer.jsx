import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';
import NutLienKet from "./NutLienKet";

export default function Footer() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const timBai = (event) => {
    event.preventDefault();
    const chu = new FormData(event.currentTarget).get("q").trim();
    event.currentTarget.reset();
    navigate(chu ? `/tim-kiem?q=${encodeURIComponent(chu)}` : "/tim-kiem");
  };

  return (
    <footer className="footer-area">
      <div className="footer-container">
        <div className="footer-row">
          <div className="footer-col left">
            <img src="/images/logo_truong.png" alt="Logo Footer" className="footer-logo" />

            <NutLienKet className="footer-socials" />

            <div className="footer-info">
              <h4>{t("footer.university")}</h4>
              <p>{t("footer.address")}</p>

              <br />

              <h4>{t("footer.faculty")}</h4>
              <p className="footer-link">{t("footer.project")}</p>
              <p>{t("footer.contact")}</p>
            </div>
          </div>

          <div className="footer-col middle">
            <ul className="footer-links">
              <li><Link to="/">{t("header.home")}</Link></li>
              <li><Link to="/dia-ly">{t("header.geography")}</Link></li>
              <li><Link to="/lich-su">{t("header.history")}</Link></li>
              <li><Link to="/van-hoa">{t("header.culture")}</Link></li>
              <li><Link to="/hoc-tap">{t("header.learning")}</Link></li>
            </ul>
          </div>

          <div className="footer-col right">
            <h3>{t("footer.search_title")}</h3>
            <p>{t("footer.search_desc")}</p>

            <form className="subscribe-form" role="search" onSubmit={timBai}>
              <input type="text" name="q" placeholder={t("footer.search_placeholder")} aria-label={t("footer.search_title")} />
              <button type="submit">
                {t("footer.btn_search")} <i className="fas fa-arrow-right"></i>
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-container bottom-row">
          <p>{t("footer.designed_by")}</p>
          <p>{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
