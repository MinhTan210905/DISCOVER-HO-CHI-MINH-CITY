import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiDanCu.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import { GianBep, MatTienQuan } from "./CanhQuanAn";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startQuanAnHanhPhuc.mp3",
  correct: "/audio/correctQuanAnHanhPhuc.mp3",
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

const ASSETS = {
  chef1: "/images/tro_choi/dan_cu/dau_bep_1.webp",
  chef2: "/images/tro_choi/dan_cu/dau_bep_2.webp",
  chef3: "/images/tro_choi/dan_cu/dau_bep_3.webp",
  chef4: "/images/tro_choi/dan_cu/dau_bep_4.webp",
  tray: "/images/tro_choi/dan_cu/khay_dung.png",
  dishes: [
    "/images/tro_choi/dan_cu/mon_1.webp",
    "/images/tro_choi/dan_cu/mon_2.png",
    "/images/tro_choi/dan_cu/mon_3.png",
    "/images/tro_choi/dan_cu/mon_4.png",
    "/images/tro_choi/dan_cu/mon_5.webp",
  ],
};

const GAME_ID = "tro-choi-dan-cu";
const STATE_KEY = "tc_dan_cu_state";
const BT_KEY = "bt_game_progress";
const MAX_ATTEMPTS = 3;

function loadState() {
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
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
  } catch {
    /* ignore */
  }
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
  } catch {
    /* ignore */
  }
}

export default function TroChoiDanCu() {
  const { t } = useTranslation();

  const DISH_NAMES = useMemo(() => t("minigames.dan_cu.dishes", { returnObjects: true }), [t]);

  const QUESTIONS = useMemo(() => {
    const questions = t("minigames.dan_cu.questions", { returnObjects: true });
    return questions.map((q, i) => ({
      ...q,
      correctIndex: [2, 1, 3, 1, 0][i],
      prompt: q.prompt.normalize("NFC"),
      answers: q.answers.map((a) => a.normalize("NFC")),
    }));
  }, [t]);

  const TOTAL = QUESTIONS.length;

  const saved = useMemo(() => loadState(), []);

  const [screen, setScreen] = useState(saved?.screen ?? "intro1");
  const [selectedDish, setSelectedDish] = useState(saved?.selectedDish ?? null);
  const [results, setResults] = useState(() => saved?.results ?? Array(TOTAL).fill(null));
  const [justFinished, setJustFinished] = useState(false);

  // question-screen state
  const [picked, setPicked] = useState(saved?.picked ?? null); // index 0..3
  const [reveal, setReveal] = useState(saved?.reveal ?? false);
  const [dialog, setDialog] = useState({ open: false, type: "", title: "", message: "", action: "" });

  const finishedRef = useRef(saved?.finishedOnce ?? false);
  const bgmRef = useRef(null);

  const playBGM = useCallback(() => {
    if (!bgmRef.current) {
      bgmRef.current = new Audio(AUDIO_MAP.start);
      bgmRef.current.loop = true;
    }
    // Only play if not already playing
    if (bgmRef.current.paused) {
      bgmRef.current.play().catch(e => console.log("BGM auto-play blocked by browser, waiting for interaction."));
    }
  }, []);

  const stopBGM = useCallback(() => {
    if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
  }, []);

  // Tự động phát lại nhạc nền nếu đang trong game (trường hợp load lại trang)
  useEffect(() => {
    const activeScreens = ["intro2", "menu", "question"];
    if (activeScreens.includes(screen)) {
      playBGM();
    }
  }, [screen, playBGM]);

  const correctCount = results.filter((r) => r === true).length;
  const allDone = results.every((r) => r !== null);
  const attemptsLeft = MAX_ATTEMPTS - getAttempts();

  useEffect(() => {
    return () => {
      stopBGM(); // Dừng nhạc khi thoát khỏi trang
    };
  }, [stopBGM]);

  useEffect(() => {
    saveState({ screen, selectedDish, results, picked, reveal, finishedOnce: finishedRef.current });
    syncProgress(results, TOTAL);
  }, [screen, selectedDish, results, picked, reveal, TOTAL]);

  // Không tự chuyển sang finish nữa, chờ người dùng nhấn nút "Xem tổng kết"
  const handleViewSummary = useCallback(() => {
    if (!finishedRef.current) {
      incrementAttempts();
      reportGameResult("dan_cu", results.filter((r) => r === true).length);
      finishedRef.current = true;
    }
    stopBGM(); // Dừng nhạc nền
    playAudio("finish"); // Added audio for finish
    setJustFinished(true);
    setScreen("finish");
  }, [results, stopBGM]);

  const handleStart = useCallback(() => {
    if (attemptsLeft <= 0) {
      // vẫn cho xem, nhưng không reset được
      setScreen("menu");
      return;
    }
    playBGM(); // Phát nhạc nền (thay cho playAudio("start"))
    setScreen("menu");
  }, [attemptsLeft, playBGM]);

  const handlePickDish = useCallback((idx) => {
    setSelectedDish(idx);
    setPicked(null);
    setReveal(false);
    setScreen("question");
  }, []);

  const handleChoose = useCallback((ansIdx) => {
    if (reveal) return;
    setPicked(ansIdx);
    setReveal(true);
    const qIdx = selectedDish;
    const q = QUESTIONS[qIdx];
    const isCorrect = ansIdx === q.correctIndex;
    if (isCorrect) {
      playAudio("correct"); // Added audio for correct answer
    } else {
      playAudio("wrong"); // Added audio for wrong answer
    }
    setResults((prev) => {
      const next = [...prev];
      next[qIdx] = isCorrect;
      return next;
    });
  }, [reveal, selectedDish]);

  const backToMenu = useCallback(() => {
    setScreen("menu");
    setPicked(null);
    setReveal(false);
  }, []);

  const handleRestart = useCallback(() => {
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.dan_cu.dialog_restart_title"),
      message: t("minigames.dan_cu.dialog_restart_desc"),
      action: "restart",
    });
  }, [t]);

  const closeDialog = useCallback(() => setDialog({ open: false, type: "", title: "", message: "", action: "" }), []);

  const confirmDialog = useCallback(() => {
    if (dialog.action === "restart") {
      stopBGM();
      sessionStorage.removeItem(STATE_KEY);
      finishedRef.current = false;
      setScreen("intro1");
      setSelectedDish(null);
      setResults(Array(TOTAL).fill(null));
      setPicked(null);
      setReveal(false);
      setJustFinished(false);
    }
    closeDialog();
  }, [dialog, closeDialog, stopBGM, TOTAL]);

  const question = selectedDish !== null ? QUESTIONS[selectedDish] : null;

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={t("minigames.dan_cu.dialog_btn_cancel")}
      dongY={{ nhan: t("minigames.dan_cu.dialog_btn_confirm"), lam: confirmDialog }}
      dong={closeDialog}
    />
  );

  if (screen === "finish") {
    return (
      <KetQua
        ma="dan-cu"
        tieuDe={t("minigames.dan_cu.end_title")}
        loi={t("minigames.dan_cu.end_badge")}
        diem={Math.round((correctCount / TOTAL) * 100)}
        sao={correctCount === TOTAL ? 3 : correctCount >= 3 ? 2 : correctCount >= 1 ? 1 : 0}
        so={[
          [t("minigames.dan_cu.end_stat_correct"), `${correctCount}/${TOTAL}`],
          [t("minigames.common.attempts"), `${getAttempts()}/${MAX_ATTEMPTS}`],
        ]}
        phaoHoa={justFinished ? () => fireConfetti(2) : null}
        choiLai={{ nhan: t("minigames.dan_cu.btn_play_again"), lam: handleRestart }}
      >
        {hopThoai}
      </KetQua>
    );
  }

  const traLoiDung = reveal && question && picked === question.correctIndex;

  return (
    <KhungTroChoi
      ma="dan-cu"
      lop={screen === "intro1" ? "tg-mo" : ""}
      ten={t("minigames.dan_cu.title")}
      phu={t("minigames.dan_cu.subtitle")}
      so={[
        [t("minigames.common.correct"), `${correctCount}/${TOTAL}`],
        [t("minigames.common.attempts"), `${getAttempts()}/${MAX_ATTEMPTS}`],
      ]}
      vach={{ ketQua: results, dang: screen === "question" ? selectedDish : -1 }}
    >
      {screen === "intro1" && (
        <section className="qa qa-mo">
          <MatTienQuan ten={t("minigames.dan_cu.title").toUpperCase()} />
          <div className="nd-khung">
            <button type="button" className="tg-nut" onClick={() => setScreen("intro2")}>
              {t("minigames.dan_cu.btn_enter")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
          <img className="qa-bep-truong" src={ASSETS.chef1} alt="" />
        </section>
      )}

      {screen === "intro2" && (
        <section className="qa qa-chao">
          <GianBep />
          <div className="nd-khung">
            <img src={ASSETS.chef2} alt="" />
            <div>
              <p>{t("minigames.dan_cu.welcome_greeting")}</p>
              <h2>{t("minigames.dan_cu.title")}</h2>
              <p>{t("minigames.dan_cu.welcome_desc")}</p>
              <button type="button" className="tg-nut" onClick={handleStart}>
                {t("minigames.dan_cu.btn_start")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </section>
      )}

      {screen === "menu" && (
        <section className="qa qa-thuc-don">
          <GianBep />
          <div className="nd-khung qa-moi">
            <img src={ASSETS.chef3} alt="" />
            <p>{t("minigames.dan_cu.menu_bubble")}</p>
            {allDone && (
              <button type="button" className="tg-nut" onClick={handleViewSummary}>
                {t("minigames.dan_cu.btn_summary")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            )}
          </div>

          <div className="qa-quay">
            <div className="nd-khung">
              {results.map((status, i) => (
                <button
                  key={i}
                  type="button"
                  className={`qa-khay${status === true ? " qa-xong" : ""}${status === false ? " qa-vo" : ""}`}
                  onClick={() => handlePickDish(i)}
                  disabled={status === true}
                >
                  <span className="qa-mon">
                    {status === true ? (
                      <img src={ASSETS.dishes[i]} alt="" />
                    ) : status === false ? (
                      <>
                        <img className="qa-manh-trai" src={ASSETS.tray} alt="" />
                        <img className="qa-manh-phai" src={ASSETS.tray} alt="" />
                      </>
                    ) : (
                      <img src={ASSETS.tray} alt="" />
                    )}
                  </span>
                  <b>{status === true ? DISH_NAMES[i] : t("minigames.dan_cu.dish_default_label", { count: i + 1 })}</b>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {screen === "question" && question && (
        <section className="qa qa-hoi">
          <GianBep />
          <div className="nd-khung">
            <img className="qa-dau-bep" src={ASSETS.chef4} alt="" />
            <div>
              <h2>{question.prompt}</h2>
              <div className="qa-chon">
                {question.answers.map((txt, idx) => {
                  const isCorrect = idx === question.correctIndex;
                  let cls = "";
                  if (reveal) cls = isCorrect ? "qa-dung" : picked === idx ? "qa-sai" : "qa-mo-nhat";
                  return (
                    <button key={idx} type="button" className={cls} onClick={() => handleChoose(idx)} disabled={reveal}>
                      <img src={reveal && isCorrect ? ASSETS.dishes[selectedDish] : ASSETS.tray} alt="" />
                      <b aria-hidden="true">{"ABCD"[idx]}</b>
                      <span>{txt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="qa-sau" aria-live="polite">
                <button type="button" className={reveal ? "tg-nut" : "tg-nut tg-vien"} onClick={backToMenu}>
                  <i className="fas fa-arrow-left" aria-hidden="true"></i> {t("minigames.dan_cu.btn_back_menu")}
                </button>
                {reveal && <strong>{traLoiDung ? t("minigames.dan_cu.feedback_correct") : t("minigames.dan_cu.feedback_wrong")}</strong>}
              </div>
            </div>
          </div>
        </section>
      )}

      {hopThoai}
    </KhungTroChoi>
  );
}
