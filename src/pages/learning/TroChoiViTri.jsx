import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiViTri.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import DuongTaoDo from "./DuongTaoDo";
import { reportGameResult } from "../../services/scoreService";

const GAME_ID = "tro-choi-vi-tri";
const STATE_KEY = "tc_vi_tri_state";
const BT_KEY = "bt_game_progress";
const MAX_ATTEMPTS = 3;

// Hàm phát âm thanh
const AUDIO_MAP = {
  start: "/audio/start.mp3",
  correct: "/audio/correct.mp3",
  wrong: "/audio/wrong.wav",
  finish: "/audio/finish.mp3",
  attack: "/audio/attack.wav",
};

const playAudio = (type) => {
  const path = AUDIO_MAP[type];
  if (path) {
    const audio = new Audio(path);
    audio.play().catch(e => console.log("Audio play failed:", e));
  }
};

const ASSETS = {
  dung: "/images/tro_choi/vi_tri/tao_do.png",
  chay: "/images/tro_choi/vi_tri/tao_do_di_chuyen.gif",
  cho: "/images/tro_choi/vi_tri/tao_do_di_chuyen_xong.gif",
  danh: "/images/tro_choi/vi_tri/tao_do_tan_cong.gif",
  obstacles: [
    "/images/tro_choi/vi_tri/chuong_ngai_1.png",
    "/images/tro_choi/vi_tri/chuong_ngai_2.png",
    "/images/tro_choi/vi_tri/chuong_ngai_3.png",
    "/images/tro_choi/vi_tri/chuong_ngai_4.webp",
    "/images/tro_choi/vi_tri/chuong_ngai_5.webp",
  ]
};

const TOTAL = 5;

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

function syncProgress(results) {
  const answered = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const score = Math.round((correctCount / TOTAL) * 100);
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

export default function TroChoiViTri() {
  const { t } = useTranslation();

  const QUESTIONS = useMemo(() => {
    const questions = t("minigames.vi_tri.questions", { returnObjects: true }) || [];
    return questions.map((q, i) => ({
      ...q,
      correct: [3, 2, 0, 1, 0][i]
    }));
  }, [t]);

  const TOTAL = QUESTIONS.length;

  const saved = useMemo(() => loadState(), []);

  const [screen, setScreen] = useState(saved?.screen ?? "intro");
  const [currentQ, setCurrentQ] = useState(saved?.currentQ ?? 0);
  const [results, setResults] = useState(() => saved?.results ?? Array(TOTAL).fill(null));

  // Anim state specifically for 'play'
  const [animState, setAnimState] = useState(saved?.animState ?? "moving"); // moving, idle, attacking, broken
  const [picked, setPicked] = useState(saved?.picked ?? null);
  const [reveal, setReveal] = useState(saved?.reveal ?? false);
  const [showNextObj, setShowNextObj] = useState(saved?.showNextObj ?? false); // Currently wait for user to click next
  const [showObstacle, setShowObstacle] = useState(true); // New state to hide old obstacle during transition
  const [justFinished, setJustFinished] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "", title: "", message: "", action: "" });

  const finishedRef = useRef(saved?.finishedOnce ?? false);
  const bgmRef = useRef(null);

  const playBGM = useCallback(() => {
    if (!bgmRef.current) {
      bgmRef.current = new Audio(AUDIO_MAP.start);
      bgmRef.current.loop = true;
    }
    if (bgmRef.current.paused) {
      bgmRef.current.play().catch(e => console.log("BGM auto-play blocked by browser."));
    }
  }, []);

  const stopBGM = useCallback(() => {
    if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
  }, []);

  const correctCount = results.filter((r) => r === true).length;
  const attemptsLeft = MAX_ATTEMPTS - getAttempts();

  useEffect(() => {
    return () => {
      stopBGM(); // Dừng nhạc khi thoát khỏi trang
    };
  }, [stopBGM]);

  // Tự động phát lại nhạc nền nếu đang trong game
  useEffect(() => {
    if (screen === "story" || screen === "play") {
      playBGM();
    }
  }, [screen, playBGM]);

  useEffect(() => {
    saveState({ screen, currentQ, results, animState, picked, reveal, showNextObj, finishedOnce: finishedRef.current });
    syncProgress(results, TOTAL);
  }, [screen, currentQ, results, animState, picked, reveal, showNextObj, TOTAL]);

  // Rút ngắn thời gian chạy của Táo xuống còn 1.2s vì chướng ngại vật gần hơn
  useEffect(() => {
    if (screen === 'play' && animState === 'moving') {
      const timer = setTimeout(() => {
        setAnimState("idle");
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [screen, animState, currentQ]);

  const handleStart = () => {
    if (attemptsLeft <= 0 && !finishedRef.current) {
      setDialog({ open: true, type: "alert", title: t("minigames.vi_tri.dialog_max_title"), message: t("minigames.vi_tri.dialog_max_desc") });
      return;
    }
    playBGM(); // Phát nhạc nền thay cho playAudio("start")
    setScreen("story");
  };

  const handleContinueToPlay = () => {
    setScreen("play");
    setAnimState("moving");
  };

  const advanceQuestion = () => {
    if (!showNextObj) return; // Chặn nhấn liên tục
    setShowNextObj(false); // Ẩn nút ngay để không bị nhấn lần 2
    setShowObstacle(false); // Ẩn vật cũ
    const isCorrect = results[currentQ] === true;

    if (isCorrect) {
      // Nếu đúng thì chạy qua phải rồi mới sang câu mới
      setAnimState("leaving");
      setTimeout(() => {
        if (currentQ < TOTAL - 1) {
          setCurrentQ(q => q + 1);
          setPicked(null);
          setReveal(false);
          setAnimState("moving");
          // Hiện lại vật mới sau khi bắt đầu chạy một chút
          setTimeout(() => setShowObstacle(true), 100);
        } else {
          finishGame();
        }
      }, 800);
    } else {
      // Nếu sai thì đứng yên rồi chuyển câu mới
      if (currentQ < TOTAL - 1) {
        setCurrentQ(q => q + 1);
        setPicked(null);
        setReveal(false);
        setAnimState("moving");
        setTimeout(() => setShowObstacle(true), 100);
      } else {
        finishGame();
      }
    }
  };

  const finishGame = () => {
    if (!finishedRef.current) {
      incrementAttempts();
      reportGameResult("vi_tri", correctCount);
      finishedRef.current = true;
    }
    stopBGM(); // Dừng nhạc nền
    playAudio("finish");
    setJustFinished(true);
    setScreen("finish");
  };

  const handleChoose = useCallback((idx) => {
    if (reveal || animState !== "idle") return; // Ngăn bấm lúc đang chạy
    setPicked(idx);
    setReveal(true);

    const isCorrect = idx === QUESTIONS[currentQ].correct;
    setResults(prev => {
      const next = [...prev];
      next[currentQ] = isCorrect;
      return next;
    });

    if (isCorrect) {
      playAudio("correct");
      setTimeout(() => playAudio("attack"), 100); // Phát tiếng tấn công sau tiếng correct một chút
      setAnimState("attacking");
      // Tăng thời gian tấn công lên một chút hoặc căn chỉnh để bớt "ảo"
      setTimeout(() => {
        setAnimState("broken"); // Chuyển sang trạng thái đã phá vỡ
        setShowNextObj(true);
      }, 400); // Rút ngắn lại để khớp với Dash của CSS (0.4s)
    } else {
      playAudio("wrong");
      // Bấm sai -> táo đỏ k làm gì, chỉ báo sai
      setAnimState("idle");
      setShowNextObj(true);
    }
  }, [reveal, animState, currentQ]);

  const doRestart = useCallback(() => {
    stopBGM();
    sessionStorage.removeItem(STATE_KEY);
    finishedRef.current = false;
    setScreen("story");
    setResults(Array(TOTAL).fill(null));
    setCurrentQ(0);
    setPicked(null);
    setReveal(false);
    setShowNextObj(false);
    setShowObstacle(true);
    setAnimState("moving");
    setJustFinished(false);
    playBGM(); // Phát lại từ đầu nếu chơi lại
  }, [playBGM, stopBGM]);

  const handleRestart = useCallback(() => {
    const attempts = getAttempts();
    if (attempts >= MAX_ATTEMPTS) {
      setDialog({ open: true, type: "alert", title: t("minigames.vi_tri.dialog_max_title"), message: t("minigames.vi_tri.dialog_max_desc") });
      return;
    }
    const remaining = MAX_ATTEMPTS - attempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.vi_tri.dialog_restart_title"),
      message: t("minigames.vi_tri.dialog_restart_desc", { count: remaining }),
      action: "restart",
    });
  }, [t]);

  const closeDialog = useCallback(() => setDialog({ open: false, type: "", title: "", message: "", action: "" }), []);

  const confirmDialog = useCallback(() => {
    if (dialog.action === "restart") doRestart();
    closeDialog();
  }, [dialog, doRestart, closeDialog]);

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.vi_tri.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.vi_tri.dialog_btn_start_new"), lam: confirmDialog }
          : { nhan: t("minigames.vi_tri.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (screen === "finish") {
    const stars = correctCount === TOTAL ? 3 : (correctCount >= 3 ? 2 : (correctCount >= 1 ? 1 : 0));
    const muc = stars === 3 ? "3" : stars === 2 ? "2" : "else";

    return (
      <KetQua
        ma="vi-tri"
        tieuDe={t(`minigames.vi_tri.finish_greeting_${muc}`)}
        loi={t(`minigames.vi_tri.finish_message_${muc}`)}
        diem={Math.round((correctCount / TOTAL) * 100)}
        sao={stars}
        so={[
          [t("minigames.vi_tri.stat_correct"), `${correctCount}/${TOTAL}`],
          [t("minigames.common.attempts"), `${getAttempts()}/${MAX_ATTEMPTS}`],
        ]}
        phaoHoa={justFinished && correctCount >= 3 ? () => fireConfetti(3) : null}
        choiLai={{ nhan: t("minigames.vi_tri.btn_play_again"), lam: handleRestart }}
      >
        {hopThoai}
      </KetQua>
    );
  }

  const q = QUESTIONS[currentQ];
  const dangChoi = screen === "play";
  const daQua = dangChoi ? currentQ + (reveal ? 1 : 0) : 0;
  /* Cả con đường chia sáu chặng, mỗi câu đi thêm một chặng */
  const di = dangChoi ? (currentQ + 1 + (animState === "leaving" ? 0.4 : 0)) / (TOTAL + 1) : 0;
  const hinhTao = !dangChoi ? ASSETS.dung : animState === "attacking" ? ASSETS.danh : ["moving", "leaving"].includes(animState) ? ASSETS.chay : ASSETS.cho;

  /* ── UI RENDER ── */
  return (
    <KhungTroChoi
      ma="vi-tri"
      lop={screen === "intro" ? "tg-mo" : ""}
      ten={t("minigames.vi_tri.title")}
      phu={t("minigames.vi_tri.subtitle")}
      so={[
        [t("minigames.common.question"), `${daQua}/${TOTAL}`],
        [t("minigames.common.attempts"), `${getAttempts()}/${MAX_ATTEMPTS}`],
      ]}
      vach={{ ketQua: results, dang: dangChoi ? currentQ : -1 }}
    >
      <section className="tao">
        <div className="nd-khung">
          {screen === "intro" && (
            <button type="button" className="tg-nut tao-bat-dau" onClick={handleStart}>
              {t("minigames.vi_tri.btn_start")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          )}

          {screen === "story" && (
            <div className="tao-loi">
              <p>{t("minigames.vi_tri.story_bubble")}</p>
              <button type="button" className="tg-nut" onClick={handleContinueToPlay}>
                {t("minigames.vi_tri.btn_story_next")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          )}

          {dangChoi && (
            <>
              <h2>{q.question}</h2>
              <div className="tao-chon">
                {q.options.map((opt, i) => {
                  let cls = "";
                  if (reveal) cls = i === q.correct ? "tao-dung" : i === picked ? "tao-sai" : "tao-mo";
                  return (
                    <button key={i} type="button" className={cls} onClick={() => handleChoose(i)} disabled={reveal || animState !== "idle"}>
                      <b aria-hidden="true">{"ABCD"[i]}</b> <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className={`tao-canh tao-canh-${screen}`}>
          <DuongTaoDo di={di} />
          {dangChoi && showObstacle && (
            <img
              key={currentQ}
              className={`tao-vat ${animState === "attacking" ? "tao-vat-vo" : ["broken", "leaving"].includes(animState) ? "tao-vat-mat" : ""}`}
              src={ASSETS.obstacles[currentQ % 5]}
              alt=""
            />
          )}
          <img className={`tao-do tao-do-${dangChoi ? animState : "dung"}`} src={hinhTao} alt="Táo Đỏ" />
          {dangChoi && showNextObj && (
            <button type="button" className="tg-nut tao-tiep" onClick={advanceQuestion}>
              {currentQ < TOTAL - 1 ? t("minigames.vi_tri.btn_next_obstacle") : t("minigames.vi_tri.btn_view_result")}
              <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          )}
        </div>
      </section>

      {hopThoai}
    </KhungTroChoi>
  );
}
