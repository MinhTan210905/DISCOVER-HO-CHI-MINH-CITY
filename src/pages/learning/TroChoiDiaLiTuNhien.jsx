import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiDiaLiTuNhien.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startDiaLi.mp3",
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

const BAG_COLORS = [
  {
    id: "cam",
    label: "Cam",
    accent: "#f07f1f",
    full: "/images/tro_choi/dia_li_tu_nhien/tui_mu_cam.png",
    left: "/images/tro_choi/dia_li_tu_nhien/tui_mu_cam_trai.png",
    right: "/images/tro_choi/dia_li_tu_nhien/tui_mu_cam_phai.png",
  },
  {
    id: "hong",
    label: "Hồng",
    accent: "#ee2f5b",
    full: "/images/tro_choi/dia_li_tu_nhien/tui_mu_hong.png",
    left: "/images/tro_choi/dia_li_tu_nhien/tui_mu_hong_trai.png",
    right: "/images/tro_choi/dia_li_tu_nhien/tui_mu_hong_phai.png",
  },
  {
    id: "tim",
    label: "Tím",
    accent: "#8e2a8a",
    full: "/images/tro_choi/dia_li_tu_nhien/tui_mu_tim.png",
    left: "/images/tro_choi/dia_li_tu_nhien/tui_mu_tim_trai.png",
    right: "/images/tro_choi/dia_li_tu_nhien/tui_mu_tim_phai.png",
  },
  {
    id: "xanh",
    label: "Xanh",
    accent: "#12a8b8",
    full: "/images/tro_choi/dia_li_tu_nhien/tui_mu_xanh.png",
    left: "/images/tro_choi/dia_li_tu_nhien/tui_mu_xanh_trai.png",
    right: "/images/tro_choi/dia_li_tu_nhien/tui_mu_xanh_phai.png",
  },
];

const STATE_KEY = "tc_dia_li_tu_nhien_state_v2";
const BT_KEY = "bt_game_progress";
const GAME_ID = "tro-choi-dia-li-tu-nhien";
const MAX_ATTEMPTS = 3;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildColorSequence(total) {
  const base = BAG_COLORS.map((c) => c.id);
  const colors = [...base, ...base];
  while (colors.length < total) {
    colors.push(base[Math.floor(Math.random() * base.length)]);
  }
  let candidate = colors;
  for (let i = 0; i < 40; i++) {
    candidate = shuffle(candidate);
    let ok = true;
    for (let j = 1; j < candidate.length; j++) {
      if (candidate[j] === candidate[j - 1]) {
        ok = false;
        break;
      }
    }
    if (ok) return candidate;
  }
  return shuffle(candidate);
}

function initBags(questionOrder, total) {
  const colors = buildColorSequence(total);
  return colors.map((colorId, idx) => ({
    id: `bag-${idx}`,
    questionIndex: questionOrder[idx],
    colorId,
    status: "closed",
  }));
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

function syncProgress(results) {
  const answered = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const score = correctCount * 10;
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

function playRipSound(audioCtxRef) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
  const ctx = audioCtxRef.current;
  if (ctx.state === "suspended") ctx.resume();

  const duration = 0.18;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 700;

  source.buffer = buffer;
  gain.gain.value = 0.45;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start();
  source.stop(ctx.currentTime + duration);
}

export default function TroChoiDiaLiTuNhien() {
  const { t } = useTranslation();

  const QUESTIONS = useMemo(() => {
    const questions = t("minigames.tu_nhien.questions", { returnObjects: true });
    const correctIndices = [0, 1, 2, 0, 1, 3, 2, 2, 1, 1]; // From original QUESTIONS
    return questions.map((q, i) => ({
      ...q,
      correctIndex: correctIndices[i] || 0
    }));
  }, [t]);

  const TOTAL = QUESTIONS.length;

  const saved = useMemo(() => loadState(), []);
  const [questionOrder] = useState(() => saved?.questionOrder || shuffle(QUESTIONS.map((_, i) => i)));
  const [bags, setBags] = useState(() => saved?.bags || initBags(questionOrder, TOTAL));
  const [stage, setStage] = useState(() => saved?.stage || "bags");
  const [activeBagId, setActiveBagId] = useState(() => saved?.activeBagId ?? null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [results, setResults] = useState(() => saved?.results || Array(TOTAL).fill(null));
  const [dialog, setDialog] = useState({ open: false, type: "alert", message: "" });
  const audioCtxRef = useRef(null);
  const finishedRef = useRef(
    saved?.results ? saved.results.filter((r) => r !== null).length === TOTAL : false
  );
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

  // Tự động phát nhạc nếu đang trong game
  useEffect(() => {
    if (stage !== "done") {
      playBGM();
    } else {
      stopBGM();
    }
  }, [stage, playBGM, stopBGM]);

  useEffect(() => {
    return () => stopBGM();
  }, [stopBGM]);

  const answeredCount = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const allDone = answeredCount === TOTAL;

  const activeBag = bags.find((b) => b.id === activeBagId) || null;
  const currentQuestion = activeBag ? QUESTIONS[activeBag.questionIndex] : null;

  useEffect(() => {
    saveState({ bags, stage, activeBagId, results, questionOrder });
  }, [bags, stage, activeBagId, results, questionOrder]);

  useEffect(() => {
    syncProgress(results);
  }, [results]);

  useEffect(() => {
    if (allDone && !finishedRef.current) {
      incrementAttempts();
      reportGameResult("dia_li_tu_nhien", correctCount);
      finishedRef.current = true;
      setJustFinished(true);
    }
  }, [allDone]);

  useEffect(() => {
    if (stage === "question") {
      setSelectedAnswer(null);
    }
  }, [stage, activeBagId]);

  const getBagColor = useCallback((colorId) => BAG_COLORS.find((c) => c.id === colorId), []);

  const handleBagClick = useCallback(
    (bagId) => {
      if (stage !== "bags") return;
      const bag = bags.find((b) => b.id === bagId);
      if (!bag || bag.status !== "closed") return;
      playRipSound(audioCtxRef);
      setBags((prev) =>
        prev.map((b) => (b.id === bagId ? { ...b, status: "opening" } : b))
      );
      setActiveBagId(bagId);
      setTimeout(() => setStage("question"), 520);
    },
    [bags, stage]
  );

  const handleAnswer = useCallback(
    (idx) => {
      if (!currentQuestion || selectedAnswer !== null) return;
      const isCorrect = idx === currentQuestion.correctIndex;
      if (isCorrect) playAudio("correct");
      else playAudio("wrong");
      setSelectedAnswer(idx);
      setResults((prev) => {
        const next = [...prev];
        if (activeBag) next[activeBag.questionIndex] = isCorrect;
        return next;
      });
      if (activeBag) {
        setBags((prev) =>
          prev.map((b) => (b.id === activeBag.id ? { ...b, status: "done" } : b))
        );
      }
    },
    [currentQuestion, selectedAnswer, activeBag]
  );

  const handleBackToBags = useCallback(() => {
    if (allDone) {
      stopBGM();
      playAudio("finish");
      setStage("done");
      setJustFinished(true);
      return;
    }
    setStage("bags");
    setActiveBagId(null);
  }, [allDone, stopBGM]);

  const handleRestart = useCallback(() => {
    const attempts = getAttempts();
    if (attempts >= MAX_ATTEMPTS) {
      setDialog({ open: true, type: "alert", message: t("minigames.tu_nhien.dialog_out_of_attempts") });
      return;
    }
    const remaining = MAX_ATTEMPTS - attempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      message: t("minigames.tu_nhien.dialog_restart_confirm", { count: remaining }),
    });
  }, [t]);

  const closeDialog = useCallback(() => setDialog({ open: false, type: "alert", message: "" }), []);

  const confirmDialog = useCallback(() => {
    if (!finishedRef.current) {
      incrementAttempts();
    }
    const newOrder = shuffle(QUESTIONS.map((_, i) => i));
    setBags(initBags(newOrder, TOTAL));
    setResults(Array(TOTAL).fill(null));
    setStage("bags");
    setActiveBagId(null);
    finishedRef.current = false;
    setJustFinished(false);
    sessionStorage.removeItem(STATE_KEY);
    closeDialog();
    playBGM();
  }, [closeDialog, playBGM, TOTAL, QUESTIONS]);

  const attemptsLeft = MAX_ATTEMPTS - getAttempts();

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={t("minigames.tu_nhien.dialog_restart_title")}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.tu_nhien.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.tu_nhien.dialog_btn_confirm"), lam: confirmDialog }
          : { nhan: t("minigames.tu_nhien.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (stage === "done") {
    return (
      <KetQua
        ma="dia-li-tu-nhien"
        tieuDe={t("minigames.tu_nhien.end_title")}
        loi={t("minigames.tu_nhien.end_stat_correct", { correct: correctCount, total: TOTAL })}
        diem={correctCount * 10}
        sao={correctCount >= 8 ? 3 : correctCount >= 5 ? 2 : correctCount >= 3 ? 1 : 0}
        phaoHoa={justFinished ? () => fireConfetti(Math.floor(Math.random() * 3) + 1) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.tu_nhien.btn_play_again", { count: attemptsLeft }), lam: handleRestart }
            : { nhan: t("minigames.tu_nhien.btn_out_of_attempts") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  const mauDang = getBagColor(activeBag?.colorId);
  const daTraLoi = selectedAnswer !== null;
  const traLoiDung = daTraLoi && selectedAnswer === currentQuestion?.correctIndex;

  return (
    <KhungTroChoi
      ma="dia-li-tu-nhien"
      ten={t("minigames.tu_nhien.title")}
      phu={t("minigames.tu_nhien.subtitle")}
      so={[
        [t("minigames.common.opened"), `${answeredCount}/${TOTAL}`],
        [t("minigames.common.correct"), correctCount],
      ]}
      vach={{ ketQua: bags.map((b) => results[b.questionIndex]), dang: activeBag ? bags.indexOf(activeBag) : -1 }}
    >
      {stage === "bags" && (
        <section className="tm nd-khung">
          <div className="tm-moi">
            <h2>{t("minigames.tu_nhien.bags_head")}</h2>
            <p>{t("minigames.tu_nhien.bags_sub", { count: TOTAL - answeredCount })}</p>
          </div>
          <div className="tm-ke">
            {bags.map((bag, idx) => {
              const color = getBagColor(bag.colorId);
              const kq = results[bag.questionIndex];
              return (
                <button
                  key={bag.id}
                  type="button"
                  className={`tm-tui tm-${bag.status}`}
                  onClick={() => handleBagClick(bag.id)}
                  disabled={bag.status !== "closed"}
                  aria-label={t("minigames.tu_nhien.bag_label", { count: idx + 1 })}
                >
                  <TuiMu mau={color} />
                  <b aria-hidden="true">{idx + 1}</b>
                  {bag.status === "done" && (
                    <i className={kq ? "fas fa-check tm-dung" : "fas fa-xmark tm-sai"} aria-hidden="true"></i>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {stage === "question" && currentQuestion && (
        <section className="tm-hoi" style={{ "--tui": mauDang?.accent }}>
          <div className="tm-hoi-tui" aria-hidden="true">
            <TuiMu mau={mauDang} />
          </div>
          <div className="tm-hoi-noi">
            <p>{t("minigames.tu_nhien.q_label", { current: (activeBag?.questionIndex || 0) + 1, total: TOTAL })}</p>
            <h2>{currentQuestion.question}</h2>
            <div className="tm-chon">
              {currentQuestion.options.map((opt, idx) => {
                let cls = "";
                if (daTraLoi) cls = idx === currentQuestion.correctIndex ? "tm-o-dung" : idx === selectedAnswer ? "tm-o-sai" : "tm-o-mo";
                return (
                  <button key={idx} type="button" className={cls} onClick={() => handleAnswer(idx)} disabled={daTraLoi}>
                    <b aria-hidden="true">{String.fromCharCode(65 + idx)}</b> <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            <div className="tm-sau" aria-live="polite">
              {daTraLoi && (
                <>
                  <strong>{traLoiDung ? t("minigames.tu_nhien.feedback_correct") : t("minigames.tu_nhien.feedback_wrong")}</strong>
                  <button type="button" className="tg-nut" onClick={handleBackToBags}>
                    {allDone ? t("minigames.tu_nhien.btn_view_summary") : t("minigames.tu_nhien.btn_back_bags")}
                    <i className="fas fa-arrow-right" aria-hidden="true"></i>
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {hopThoai}
    </KhungTroChoi>
  );
}

/** Túi nguyên và hai nửa túi, khi xé thì hai nửa bay ra hai bên */
function TuiMu({ mau }) {
  return (
    <span className="tm-hinh">
      <img className="tm-nguyen" src={mau?.full} alt="" />
      <img className="tm-trai" src={mau?.left} alt="" />
      <img className="tm-phai" src={mau?.right} alt="" />
    </span>
  );
}
