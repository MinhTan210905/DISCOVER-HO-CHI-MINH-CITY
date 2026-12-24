import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiLeHoi.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startLeHoi.mp3",
  correct: "/audio/correct.mp3",
  wrong: "/audio/wrong.wav",
  finish: "/audio/finish.mp3",
};

const playAudio = (type) => {
  const path = AUDIO_MAP[type];
  if (path) {
    const audio = new Audio(path);
    audio.play().catch(e => console.log("Audio play failed:", e));
  }
};

const FESTIVALS_IMAGES = [
  { id: 1, imageUrl: "/images/tro_choi/le_hoi/Lễ hội Yang Va.webp" },
  { id: 2, imageUrl: "/images/tro_choi/le_hoi/Lễ hội Nghinh Cô.jpg" },
  { id: 3, imageUrl: "/images/tro_choi/le_hoi/Lễ hội Đình Thắng Tam.jpg" },
  { id: 4, imageUrl: "/images/tro_choi/le_hoi/Lễ hội chùa Ông.webp" },
  { id: 5, imageUrl: "/images/tro_choi/le_hoi/Lễ hội đường hoa Nguyễn Huệ.jpg" },
  { id: 6, imageUrl: "/images/tro_choi/le_hoi/Lễ Kỉ Yên.jpg" },
  { id: 7, imageUrl: "/images/tro_choi/le_hoi/Lễ hội Chùa Bà Thiên Hậu.jpg" },
  { id: 8, imageUrl: "/images/tro_choi/le_hoi/Lễ hội Lái Thiêu mùa trái chín.jpg" },
];

const STATE_KEY = "tc_le_hoi_state_v2";
const BT_KEY = "bt_game_progress";
const GAME_ID = "tro-choi-le-hoi";
const MAX_ATTEMPTS = 3;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadState() {
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveState(state) {
  sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function getAttempts() {
  try {
    return (JSON.parse(sessionStorage.getItem(BT_KEY)) || {})[GAME_ID]?.attempts || 0;
  } catch {
    return 0;
  }
}

function incrementAttempts() {
  try {
    const data = JSON.parse(sessionStorage.getItem(BT_KEY)) || {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    prev.attempts += 1;
    data[GAME_ID] = prev;
    sessionStorage.setItem(BT_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function syncProgress(results, total) {
  const answered = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const score = Math.round((correctCount / total) * 100);
  try {
    const data = JSON.parse(sessionStorage.getItem(BT_KEY)) || {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    data[GAME_ID] = {
      answered: Math.max(prev.answered || 0, answered),
      correctCount: Math.max(prev.correctCount || 0, correctCount),
      score: Math.max(prev.score || 0, score),
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

export default function TroChoiLeHoi() {
  const { t } = useTranslation();

  const FESTIVALS = useMemo(() => {
    const translated = t("minigames.le_hoi.festivals", { returnObjects: true });
    return translated.map(f => ({
      ...f,
      imageUrl: FESTIVALS_IMAGES.find(img => img.id === f.id)?.imageUrl || ""
    }));
  }, [t]);

  const TOTAL = FESTIVALS.length;

  const saved = useMemo(() => loadState(), []);

  const [order, setOrder] = useState(() => {
    if (saved?.order && saved.order.length === TOTAL) return saved.order;
    return shuffle(FESTIVALS.map((_, i) => i));
  });

  const [currentQ, setCurrentQ] = useState(saved?.currentQ ?? 0);
  const [results, setResults] = useState(() => saved?.results ?? Array(TOTAL).fill(null));
  const [finished, setFinished] = useState(saved?.finished ?? false);
  const [justFinished, setJustFinished] = useState(false);

  const bgmRef = useRef(null);

  const playBGM = useCallback(() => {
    if (!bgmRef.current) {
      bgmRef.current = new Audio(AUDIO_MAP.start);
      bgmRef.current.loop = true;
    }
    if (bgmRef.current.paused) {
      bgmRef.current.play().catch(e => console.log("BGM auto-play blocked."));
    }
  }, []);

  const stopBGM = useCallback(() => {
    if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
  }, []);

  useEffect(() => {
    if (!finished) {
      playBGM();
    } else {
      stopBGM();
    }
  }, [finished, playBGM, stopBGM]);

  useEffect(() => {
    return () => stopBGM();
  }, [stopBGM]);

  const [selected, setSelected] = useState(() => saved?.selected ?? {});
  const [checked, setChecked] = useState(saved?.checked ?? false);

  const [dialog, setDialog] = useState({
    open: false,
    type: "alert",
    title: "",
    message: "",
    action: "none",
  });

  const festival = FESTIVALS[order[currentQ]] || FESTIVALS[0];
  const shuffledOptions = useMemo(() => {
    if (!festival) return [];
    return shuffle(festival.options.map((o, i) => ({ ...o, idx: i })));
  }, [festival]);

  const correctCount = results.filter((r) => r === true).length;
  const wrongCount = results.filter((r) => r === false).length;

  useEffect(() => {
    saveState({ currentQ, results, finished, order, selected, checked });
    syncProgress(results, TOTAL);
  }, [currentQ, results, finished, order, selected, checked, TOTAL]);

  useEffect(() => {
    if (results[currentQ] !== null) {
      setChecked(true);
    } else {
      setChecked(false);
      setSelected({});
    }
  }, [currentQ]);

  const handleTagClick = useCallback((optIdx) => {
    if (checked) return;
    setSelected((prev) => {
      const next = { ...prev };
      if (next[optIdx]) {
        delete next[optIdx];
      } else {
        next[optIdx] = true;
      }
      return next;
    });
  }, [checked]);

  const handleCheck = useCallback(() => {
    if (checked || !festival) return;
    const selectedIdxs = Object.keys(selected).map(Number);
    if (selectedIdxs.length === 0) return;

    const correctTags = festival.options
      .map((o, i) => (o.isCorrect ? i : -1))
      .filter((i) => i >= 0);
    const selectedSet = new Set(selectedIdxs);
    const allCorrectSelected = correctTags.every((i) => selectedSet.has(i));
    const noWrongSelected = selectedIdxs.every((i) => festival.options[i].isCorrect);
    const isCorrect = allCorrectSelected && noWrongSelected;

    if (isCorrect) playAudio("correct");
    else playAudio("wrong");

    setChecked(true);
    setResults((prev) => {
      const next = [...prev];
      if (next[currentQ] === null) next[currentQ] = isCorrect;
      return next;
    });
  }, [checked, selected, festival, currentQ]);

  const handleNext = useCallback(() => {
    const nextUnanswered = results.findIndex((r, i) => r === null && i > currentQ);
    if (nextUnanswered !== -1) {
      setCurrentQ(nextUnanswered);
    } else {
      const beforeUnanswered = results.findIndex((r) => r === null);
      if (beforeUnanswered !== -1) {
        setCurrentQ(beforeUnanswered);
      } else {
        incrementAttempts();
        reportGameResult("le_hoi", results.filter((r) => r === true).length);
        stopBGM();
        playAudio("finish");
        setFinished(true);
        setJustFinished(true);
      }
    }
  }, [currentQ, results, stopBGM]);

  const handleGoTo = useCallback((idx) => {
    setCurrentQ(idx);
  }, []);

  const handleRestart = useCallback(() => {
    const currentAttempts = getAttempts();
    if (currentAttempts >= MAX_ATTEMPTS) {
      setDialog({
        open: true,
        type: "alert",
        title: t("minigames.le_hoi.dialog_out_of_attempts_title"),
        message: t("minigames.le_hoi.dialog_out_of_attempts_msg"),
        action: "none",
      });
      return;
    }
    const remaining = MAX_ATTEMPTS - currentAttempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.le_hoi.dialog_restart_title"),
      message: t("minigames.le_hoi.dialog_restart_msg", { count: remaining }),
      action: "restart",
    });
  }, [t]);

  const closeDialog = useCallback(() => {
    setDialog((d) => ({ ...d, open: false }));
  }, []);

  const confirmDialog = useCallback(() => {
    if (dialog.action === "restart") {
      if (!finished) {
        incrementAttempts();
      }
      setCurrentQ(0);
      setSelected({});
      setChecked(false);
      setResults(Array(TOTAL).fill(null));
      setFinished(false);
      setJustFinished(false);
      setOrder(shuffle(FESTIVALS.map((_, i) => i)));
      sessionStorage.removeItem(STATE_KEY);
      playBGM();
    }
    closeDialog();
  }, [dialog, closeDialog, finished, playBGM, TOTAL, FESTIVALS]);

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.le_hoi.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.le_hoi.dialog_btn_confirm"), lam: confirmDialog }
          : { nhan: t("minigames.le_hoi.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (finished) {
    const attemptsLeft = MAX_ATTEMPTS - getAttempts();

    return (
      <KetQua
        ma="le-hoi"
        tieuDe={t("minigames.le_hoi.end_title")}
        loi={t("minigames.le_hoi.end_stat_msg", { correct: correctCount, total: TOTAL })}
        diem={Math.round((correctCount / TOTAL) * 100)}
        sao={correctCount >= 7 ? 3 : correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0}
        phaoHoa={justFinished ? () => fireConfetti(3) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.le_hoi.btn_play_again", { count: attemptsLeft }), lam: handleRestart }
            : { nhan: t("minigames.le_hoi.btn_out_of_attempts") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  const isCorrectRound = checked && results[currentQ] === true;

  return (
    <KhungTroChoi
      ma="le-hoi"
      ten={t("minigames.le_hoi.title")}
      phu={t("minigames.le_hoi.subtitle")}
      so={[
        [t("minigames.common.question"), `${currentQ + 1}/${TOTAL}`],
        [t("minigames.common.correct"), correctCount],
        [t("minigames.common.wrong"), wrongCount],
      ]}
      vach={{ ketQua: results, dang: currentQ, chon: handleGoTo }}
    >
      <section className="hoi">
        <div className="hoi-anh">
          <img key={festival?.imageUrl} src={festival?.imageUrl} alt="" />
          <DayDen />
          <h2>{festival?.name}</h2>
        </div>

        <div className="hoi-chon">
          <p>{t("minigames.le_hoi.tags_label")}</p>
          <div className="hoi-tu">
            {shuffledOptions.map((opt) => {
              const isSelected = !!selected[opt.idx];
              let cls = "";
              if (!checked) cls = isSelected ? "hoi-dang" : "";
              else if (isSelected) cls = opt.isCorrect ? "hoi-dung" : "hoi-sai";
              else cls = opt.isCorrect ? "hoi-sot" : "hoi-mo";

              return (
                <button key={opt.idx} type="button" className={cls} aria-pressed={isSelected} onClick={() => handleTagClick(opt.idx)} disabled={checked}>
                  <i className={checked && isSelected && !opt.isCorrect ? "fas fa-xmark" : isSelected || (checked && opt.isCorrect) ? "fas fa-check" : ""} aria-hidden="true"></i>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <p className="hoi-loi" aria-live="polite">
            {checked ? (isCorrectRound ? t("minigames.le_hoi.feedback_correct") : t("minigames.le_hoi.feedback_wrong")) : null}
          </p>

          <div className="tg-nut-hang">
            {!checked ? (
              <>
                <button type="button" className="tg-nut" onClick={handleCheck} disabled={Object.keys(selected).length === 0}>
                  {t("minigames.le_hoi.btn_check")}
                </button>
                <button type="button" className="tg-nut tg-vien" onClick={() => setSelected({})}>{t("minigames.le_hoi.btn_clear")}</button>
              </>
            ) : (
              <>
                <button type="button" className="tg-nut" onClick={handleNext}>
                  {results.some((r) => r === null) ? t("minigames.le_hoi.btn_next") : t("minigames.le_hoi.btn_summary")}
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </button>
                <button type="button" className="tg-nut tg-vien" onClick={handleRestart}>{t("minigames.le_hoi.btn_restart_game")}</button>
              </>
            )}
          </div>
        </div>
      </section>

      {hopThoai}
    </KhungTroChoi>
  );
}

/** Dây đèn lồng và cờ hội treo trên đầu ảnh */
function DayDen() {
  return (
    <svg className="hoi-den" viewBox="0 0 720 130" aria-hidden="true">
      <path d="M-10 8Q175 74 360 26T730 12" stroke="#ffd04d" strokeWidth="4" fill="none" />
      {[[54, 27, '#e5463b'], [172, 47, '#ffd04d'], [300, 38, '#e5463b'], [430, 14, '#ffd04d'], [552, 9, '#e5463b'], [664, 10, '#ffd04d']].map(([x, y, mau], i) =>
        i % 2 ? (
          <path key={x} d={`M${x - 20} ${y}h40v52l-20-14-20 14z`} fill="#3fb4d8" />
        ) : (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0 0v14" stroke="#ffd04d" strokeWidth="4" /><path d="M-11 12h22v8h-22zM-9 58H9v8H-9z" fill="#ffd04d" />
            <ellipse cy="39" rx="27" ry="21" fill={mau} /><path d="M0 18v42M-13 21q-10 18 0 36M13 21q10 18 0 36" stroke="#a3161a" strokeWidth="2.5" fill="none" /><path d="M0 66v20" stroke="#ffd04d" strokeWidth="5" />
          </g>
        )
      )}
    </svg>
  );
}
