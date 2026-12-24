import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GAME_DEFS } from "./gameDefs";
import { TrangNoiDung, DauMuc } from "../../components/noidung/NoiDung";
import BanDoTroChoi from "./BanDoTroChoi";
import "./BaiTap.css";

/* -- Game definitions -- */
const MAX_ATTEMPTS = 3;

const STORAGE_KEY = "bt_game_progress";

function loadProgress() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const data = {};
  GAME_DEFS.forEach((g) => {
    data[g.id] = { answered: 0, correctCount: 0, score: 0, attempts: 0 };
  });
  return data;
}

function getSessionProgress(def) {
  if (!def.storageKey) return { answered: 0, hasSession: false, sessionScore: 0 };
  try {
    const raw = sessionStorage.getItem(def.storageKey);
    if (!raw) return { answered: 0, hasSession: false, sessionScore: 0 };
    const state = JSON.parse(raw);

    /* Games using results array (Lễ hội, Ẩm thực, Địa lí, Nhân vật, v.v.) */
    if (state.results && Array.isArray(state.results)) {
      const answered = state.results.filter((r) => r !== null).length;
      const correct = state.results.filter((r) => r === true).length;
      return { answered, hasSession: true, sessionScore: Math.round((correct / def.totalQuestions) * 100) };
    }
    
    /* Di tích lịch sử: placements object */
    if (state.placements && typeof state.placements === "object") {
      const answered = Object.keys(state.placements).length;
      return { answered, hasSession: true, sessionScore: null };
    }
    
    /* Làng nghề: v2 links */
    if (state.links && typeof state.links === "object" && def.id === "tro-choi-lang-nghe") {
      const answered = state.allDone ? def.totalQuestions : Object.keys(state.links).length;
      const correct = state.results ? Object.values(state.results).filter((x) => x).length : 0;
      return { answered, hasSession: true, sessionScore: Math.round((correct / def.totalQuestions) * 100) };
    }
    
    return { answered: 0, hasSession: true, sessionScore: 0 };
  } catch {
    /* ignore */
  }
  return { answered: 0, hasSession: false, sessionScore: 0 };
}

function buildGames(progress, t) {
  return GAME_DEFS.map((def) => {
    // Map def.id to i18n key used in translation.json
    const rawGameKey = def.id.replace("tro-choi-", "").replace(/-/g, "_");
    const gameKey = {
      dia_li_tu_nhien: "tu_nhien",
      di_tich_lich_su: "di_tich",
      nhan_vat_lich_su: "nhan_vat",
    }[rawGameKey] || rawGameKey;
    
    // Set category based on parent folder or map it
    let cat = def.category;
    if (def.route.includes('/dia-ly') || def.id.includes('dia-li') || def.id.includes('vi-tri') || def.id.includes('kinh-te') || def.id.includes('dan-cu')) {
      cat = t("header.geography");
    } else if (def.route.includes('/lich-su') || def.id.includes('lich-su')) {
      cat = t("header.history");
    } else if (def.route.includes('/van-hoa') || def.id.includes('am-thuc') || def.id.includes('lang-nghe') || def.id.includes('le-hoi')) {
      cat = t("header.culture");
    }

    const p = progress[def.id] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    const session = getSessionProgress(def);
    const answered = Math.max(p.answered || 0, session.answered || 0);
    const displayAnswered = session.hasSession ? session.answered : answered;
    const sessionScore = session.sessionScore !== null && session.sessionScore !== undefined
      ? session.sessionScore
      : (p.score || 0);
      
    return {
      ...def,
      title: t(`learning_page.quiz.games.${gameKey}.title`, { defaultValue: def.title }),
      description: t(`learning_page.quiz.games.${gameKey}.desc`, { defaultValue: def.description }),
      category: cat,
      ...p,
      answered,
      displayAnswered,
      sessionAnswered: session.answered,
      hasSession: session.hasSession,
      sessionScore,
      bestScore: p.score || 0,
    };
  });
}

/* Determine game status */
function getGameStatus(game) {
  if (game.hasSession) {
    if (game.sessionAnswered >= game.totalQuestions) return "completed";
    return "in-progress";
  }
  if (game.answered >= game.totalQuestions) return "completed";
  if (game.answered > 0) return "in-progress";
  return "not-started";
}

// Ba môn, mỗi môn gồm các trò và bài học tương ứng
const MON = [
  { ma: "dia-li", ten: "header.geography", bai: { "tro-choi-vi-tri": "/vi-tri", "tro-choi-kinh-te": "/kinh-te", "tro-choi-dia-li-tu-nhien": "/tu-nhien", "tro-choi-dan-cu": "/dan-cu" } },
  { ma: "lich-su", ten: "header.history", bai: { "tro-choi-di-tich-lich-su": "/di-tich", "tro-choi-nhan-vat-lich-su": "/nhan-vat" } },
  { ma: "van-hoa", ten: "header.culture", bai: { "tro-choi-am-thuc": "/am-thuc", "tro-choi-lang-nghe": "/lang-nghe", "tro-choi-le-hoi": "/le-hoi" } },
];

const NHAN = { completed: "status_done", "in-progress": "status_progress", "not-started": "status_new" };
const LOC = [["all", "filter_all"], ["not-started", "filter_new"], ["in-progress", "filter_progress"], ["completed", "filter_done"]];

// Hình của mỗi trò gợi đúng cách chơi: bảng ô chữ, túi mù, chữ cái xáo trộn
const O_CHU = ["CHỢBẾNT", "SÀIGÒNÀ", "THUYỀNU", "KÊNHPHỐ"];
const TUI_MU = ["xanh", "tim", "cam", "hong"];
const CHU_XAO = ["Â", "V", "N", "T", "H", "Ậ", "N"];

const HINH = {
  "tro-choi-vi-tri": (g) => <img className="bt-nhan-vat bt-nhun" src={g.image} alt="" />,
  "tro-choi-kinh-te": (g) => (
    <>
      <img className="bt-anh" src={g.image} alt="" />
      <div className="bt-o-chu" aria-hidden="true">
        {O_CHU.map((dong, h) => [...dong].map((chu, c) => <b key={`${h}${c}`} className={h === 1 && c < 6 ? "bt-trung" : undefined}>{chu}</b>))}
      </div>
    </>
  ),
  "tro-choi-dia-li-tu-nhien": () => TUI_MU.map((mau) => <img key={mau} className={`bt-tui bt-tui-${mau}`} src={`/images/tro_choi/dia_li_tu_nhien/tui_mu_${mau}.png`} alt="" />),
  "tro-choi-dan-cu": (g) => <img className="bt-nhan-vat bt-dung" src={g.image} alt="" />,
  "tro-choi-nhan-vat-lich-su": (g) => (
    <>
      <img className="bt-anh" src={g.image} alt="" />
      <div className="bt-xao" aria-hidden="true">{CHU_XAO.map((chu, i) => <b key={i}>{chu}</b>)}</div>
    </>
  ),
};

function OTroChoi({ game, so, bai, t }) {
  const status = getGameStatus(game);
  const xong = status === "completed" || game.attempts >= MAX_ATTEMPTS;
  const daLam = game.displayAnswered ?? game.answered;
  const nut = xong ? "btn_result" : status === "in-progress" ? "btn_continue" : "btn_start";

  return (
    <article className={`bt-o bt-o-${game.id.replace("tro-choi-", "")}`}>
      <div className="bt-hinh">{HINH[game.id]?.(game) ?? <img className="bt-anh" src={game.image} alt="" />}</div>
      <div className="bt-noi">
        <p className="bt-tt">
          <b>{so}</b> {t(`learning_page.quiz.${NHAN[status]}`)}
        </p>
        <h3>
          <Link to={game.route}>{game.title}</Link>
        </h3>
        <p className="bt-mo-ta">{game.description}</p>

        <div className="bt-vach" aria-hidden="true">
          {Array.from({ length: game.totalQuestions }, (_, i) => <i key={i} className={i < daLam ? "bt-xong" : undefined} />)}
        </div>
        <p className="bt-diem">
          <span>{t("learning_page.quiz.progress_label", { current: daLam, total: game.totalQuestions })}</span>
          <span>{t("learning_page.quiz.score_label", { score: game.hasSession ? game.sessionScore : game.bestScore })}</span>
          <span>{t("learning_page.quiz.attempts_label", { current: game.attempts, total: MAX_ATTEMPTS })}</span>
        </p>
        {game.bestScore > 0 && <p className="bt-cao-nhat">{t("learning_page.quiz.best_score", { score: game.bestScore })}</p>}

        <div className="bt-nut">
          <Link to={game.route} aria-label={`${t(`learning_page.quiz.${nut}`)}: ${game.title}`}>
            {t(`learning_page.quiz.${nut}`)} <i className="fas fa-arrow-right" aria-hidden="true"></i>
          </Link>
          <Link to={bai} className="bt-on">{t("learning_page.quiz.btn_lesson")}</Link>
        </div>
      </div>
    </article>
  );
}

export default function BaiTap() {
  const { t } = useTranslation();
  const [progress, setProgress] = useState(loadProgress);
  const [filter, setFilter] = useState("all");
  const games = useMemo(() => buildGames(progress, t), [progress, t]);

  /* Quay lại tab này thì đọc lại tiến độ */
  useEffect(() => {
    const onFocus = () => setProgress(loadProgress());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  /* Số liệu chung */
  const stats = useMemo(() => {
    const daChoi = games.filter((g) => g.answered > 0);
    return {
      played: daChoi.length,
      totalCorrect: games.reduce((s, g) => s + g.correctCount, 0),
      totalQuestions: games.reduce((s, g) => s + g.totalQuestions, 0),
      avgScore: daChoi.length ? Math.round(daChoi.reduce((s, g) => s + g.score, 0) / daChoi.length) : 0,
    };
  }, [games]);

  const dem = (loai) => (loai === "all" ? games.length : games.filter((g) => getGameStatus(g) === loai).length);
  const hien = games.filter((g) => filter === "all" || getGameStatus(g) === filter);

  return (
    <TrangNoiDung ma="bai-tap">
      <section className="bt-dau">
        <div className="nd-khung">
          <p className="nd-crumb">
            <Link to="/hoc-tap">{t("learning_page.badge_corner")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("learning_page.badge_quiz")}</span>
          </p>
          <h1>{t("learning_page.quiz.hero_highlight")}</h1>
          <div className="bt-dau-duoi">
            <p>{t("learning_page.quiz.hero_desc")}</p>
            <dl className="bt-so-lieu">
              {[
                [`${stats.played}/${games.length}`, "stat_played"],
                [`${stats.totalCorrect}/${stats.totalQuestions}`, "stat_correct"],
                [stats.avgScore, "stat_avg"],
              ].map(([so, ten]) => (
                <div key={ten}>
                  <dt>{t(`learning_page.quiz.${ten}`)}</dt>
                  <dd>{so}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <BanDoTroChoi cac={games.map((g) => ({ ...g, status: getGameStatus(g), nhan: t(`learning_page.quiz.${NHAN[getGameStatus(g)]}`) }))} />
      </section>

      <main className="bt-ds">
        <div className="nd-khung">
          <DauMuc tieuDe={t("learning_page.quiz.list_title")} />
          <div className="bt-loc">
            {LOC.map(([loai, ten]) => (
              <button key={loai} type="button" aria-pressed={filter === loai} onClick={() => setFilter(loai)}>
                {t(`learning_page.quiz.${ten}`)} ({dem(loai)})
              </button>
            ))}
          </div>
        </div>

        {MON.map(({ ma, ten, bai }) => {
          const cac = hien.filter((g) => bai[g.id]);
          return cac.length ? (
            <section key={ma} className={`bt-nhom bt-nhom-${ma}`}>
              <h2 className="nd-khung">{t(ten)}</h2>
              <div className="bt-luoi">
                {cac.map((g) => <OTroChoi key={g.id} game={g} so={games.indexOf(g) + 1} bai={bai[g.id]} t={t} />)}
              </div>
            </section>
          ) : null;
        })}

        {hien.length === 0 && <p className="nd-khung bt-trong">{t("learning_page.quiz.empty_msg")}</p>}
      </main>
    </TrangNoiDung>
  );
}
