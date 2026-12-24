import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiAmThuc.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import BanXepChu from "./BanXepChu";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startAmThuc.mp3",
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

/* ═══════════ DATA ═══════════ */
const QUESTIONS_BASE = [
  { image: "/images/tro_choi/am_thuc/p01_a7m2q.jpg" },
  { image: "/images/tro_choi/am_thuc/p02_k9t4n.jpg" },
  { image: "/images/tro_choi/am_thuc/p03_r2v8x.jpg" },
  { image: "/images/tro_choi/am_thuc/p04_j6w1c.jpg" },
  { image: "/images/tro_choi/am_thuc/p05_m3p7d.jpg" },
  { image: "/images/tro_choi/am_thuc/p06_h8s2l.webp" },
  { image: "/images/tro_choi/am_thuc/p07_t5n9b.jpg" },
  { image: "/images/tro_choi/am_thuc/p08_q4y6f.webp" },
  { image: "/images/tro_choi/am_thuc/p09_u1k3e.webp" },
  { image: "/images/tro_choi/am_thuc/p10_z7c5r.webp" },
];

const EXTRA_LETTERS = "ÀÁẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÈÉẺẼẸÊẾỀỂỄỆÌÍỈĨỊÒÓỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÙÚỦŨỤƯỨỪỬỮỰỲÝỶỸĐBCDGHKLMNPQRSTVX"
  .toUpperCase()
  .split("")
  .filter((ch) => /\p{L}/u.test(ch));

const STORAGE_KEY = "tc_amthuc_state";
const BT_PROGRESS_KEY = "bt_game_progress";
const MAX_ATTEMPTS = 3;

function getAttempts() {
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data["tro-choi-am-thuc"]?.attempts || 0;
  } catch { return 0; }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sanitizeAnswer(answer) {
  return answer
    .normalize("NFC")
    .replace(/[^\p{L}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTiles(cleanAnswer) {
  const chars = cleanAnswer.replace(/\s/g, "").split("");
  const extraCount = Math.max(6, 16 - chars.length);
  const extras = [];
  for (let i = 0; i < extraCount; i++) {
    extras.push(EXTRA_LETTERS[Math.floor(Math.random() * EXTRA_LETTERS.length)]);
  }
  return shuffle([...chars, ...extras]);
}

/* ── Session persistence helpers ── */
function loadState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

function saveState(state) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncBaiTapProgress(results) {
  const answered = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const score = correctCount * 10;
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const prev = data["tro-choi-am-thuc"] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    const bestAnswered = Math.max(prev.answered || 0, answered);
    const bestCorrect = Math.max(prev.correctCount || 0, correctCount);
    const bestScore = Math.max(prev.score || 0, score);
    data["tro-choi-am-thuc"] = {
      answered: bestAnswered,
      correctCount: bestCorrect,
      score: bestScore,
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_PROGRESS_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function incrementAttempts() {
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const prev = data["tro-choi-am-thuc"] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    prev.attempts += 1;
    data["tro-choi-am-thuc"] = prev;
    sessionStorage.setItem(BT_PROGRESS_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

/* ═══════════ COMPONENT ═══════════ */
export default function TroChoiAmThuc() {
  const { t } = useTranslation();

  const QUESTIONS = useMemo(() => {
    return QUESTIONS_BASE.map((q, i) => ({
      ...q,
      answer: t(`minigames.am_thuc.questions.${i}`)
    }));
  }, [t]);
  const [dialog, setDialog] = useState({
    open: false,
    type: "alert",
    title: "",
    message: "",
    action: "none",
  });

  /* Restore or init state */
  const saved = useMemo(() => loadState(), []);

  /* Shuffled question order — persisted so "continue" keeps same order */
  const [order, setOrder] = useState(() => {
    if (saved?.order) return saved.order;
    return shuffle(QUESTIONS.map((_, i) => i));
  });

  const [currentQ, setCurrentQ] = useState(saved?.currentQ ?? 0);
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState(saved?.results ?? Array(QUESTIONS.length).fill(null));
  const [hintsUsed, setHintsUsed] = useState(saved?.hintsUsed ?? Array(QUESTIONS.length).fill(false));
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

  // Tự động phát nhạc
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

  const question = QUESTIONS[order[currentQ]];
  const cleanAnswer = sanitizeAnswer(question.answer);
  const answerChars = cleanAnswer.split("");
  const answerLetters = answerChars.filter((c) => c !== " ");
  const nonSpaceCount = answerLetters.length;
  const [placed, setPlaced] = useState(() => Array(nonSpaceCount).fill(null));
  const [dragging, setDragging] = useState(null);
  const draggingRef = useRef(null);
  const dragStartRef = useRef(null);
  const feedbackRef = useRef(null);

  const tiles = useMemo(() => buildTiles(cleanAnswer), [cleanAnswer]);

  const correctCount = results.filter((r) => r === true).length;
  const wrongCount = results.filter((r) => r === false).length;

  /* Save state whenever it changes */
  useEffect(() => {
    saveState({ currentQ, results, hintsUsed, finished, order });
    syncBaiTapProgress(results);
  }, [currentQ, results, hintsUsed, finished, order]);

  /* Keep refs in sync */
  useEffect(() => { draggingRef.current = dragging; }, [dragging]);
  useEffect(() => { feedbackRef.current = feedback; }, [feedback]);

  /* Global pointer handlers for custom drag */
  useEffect(() => {
    const handlePointerMove = (e) => {
      const ds = dragStartRef.current;
      if (!ds) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (!ds.started && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        ds.started = true;
        setDragging({
          tileIdx: ds.tileIdx,
          x: e.clientX,
          y: e.clientY,
          originX: ds.startX,
          originY: ds.startY,
          snapBack: false,
        });
      } else if (ds.started) {
        e.preventDefault();
        setDragging((prev) =>
          prev && !prev.snapBack ? { ...prev, x: e.clientX, y: e.clientY } : prev
        );
      }
    };
    const handlePointerUp = (e) => {
      const ds = dragStartRef.current;
      if (!ds) return;
      dragStartRef.current = null;
      if (!ds.started) {
        /* Tap — place in leftmost empty box */
        if (!feedbackRef.current) {
          setPlaced((prev) => {
            if (prev.includes(ds.tileIdx)) return prev;
            const idx = prev.findIndex((v) => v === null);
            if (idx === -1) return prev;
            const next = [...prev];
            next[idx] = ds.tileIdx;
            return next;
          });
        }
        return;
      }
      /* Was a drag */
      const d = draggingRef.current;
      if (!d) { setDragging(null); return; }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const boxEl = el?.closest("[data-box-idx]");
      if (boxEl && !feedbackRef.current) {
        const boxIdx = parseInt(boxEl.dataset.boxIdx, 10);
        setPlaced((prev) => {
          if (prev.includes(d.tileIdx)) return prev;
          const next = [...prev];
          if (next[boxIdx] !== null) return prev;
          next[boxIdx] = d.tileIdx;
          return next;
        });
        setDragging(null);
      } else {
        setDragging((prev) =>
          prev ? { ...prev, x: prev.originX, y: prev.originY, snapBack: true } : null
        );
        setTimeout(() => setDragging(null), 250);
      }
    };
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* If returning to an already-answered question, show feedback */
  useEffect(() => {
    if (results[currentQ] !== null) {
      setFeedback(results[currentQ] ? "correct" : "wrong");
    } else {
      setFeedback(null);
    }
    setPlaced(Array(nonSpaceCount).fill(null));
    setDragging(null);
    dragStartRef.current = null;
  }, [currentQ, nonSpaceCount]);

  /* ── Handlers ── */
  const handleBoxClick = useCallback(
    (boxIdx) => {
      if (feedback) return;
      setPlaced((prev) => {
        if (prev[boxIdx] === null) return prev;
        const next = [...prev];
        next[boxIdx] = null;
        return next;
      });
    },
    [feedback]
  );

  const handleCheck = useCallback(() => {
    if (placed.some((v) => v === null)) return;
    let placeIdx = 0;
    const playerAnswer = answerChars
      .map((ch) => {
        if (ch === " ") return " ";
        const tileIdx = placed[placeIdx++];
        return tileIdx !== undefined && tileIdx !== null ? tiles[tileIdx] : "";
      })
      .join("");

    const isCorrect = playerAnswer === cleanAnswer;
    if (isCorrect) {
      playAudio("correct");
    } else {
      playAudio("wrong");
    }
    setFeedback(isCorrect ? "correct" : "wrong");
    setResults((prev) => {
      const next = [...prev];
      if (next[currentQ] === null) next[currentQ] = isCorrect;
      return next;
    });
  }, [placed, answerChars, tiles, question.answer, currentQ]);

  const handleClear = useCallback(() => {
    if (feedback) return;
    setPlaced(Array(nonSpaceCount).fill(null));
  }, [feedback, nonSpaceCount]);

  const handleNext = useCallback(() => {
    // Go to next unanswered question, or finish
    const nextUnanswered = results.findIndex((r, i) => r === null && i > currentQ);
    if (nextUnanswered !== -1) {
      setCurrentQ(nextUnanswered);
      setPlaced(Array(nonSpaceCount).fill(null));
      setFeedback(null);
    } else {
      // Check if there are unanswered questions before current
      const beforeUnanswered = results.findIndex((r) => r === null);
      if (beforeUnanswered !== -1) {
        setCurrentQ(beforeUnanswered);
        setPlaced(Array(nonSpaceCount).fill(null));
        setFeedback(null);
      } else {
        // All answered -> finish + count attempt
        incrementAttempts();
        reportGameResult("am_thuc", results.filter((r) => r === true).length);
        stopBGM();
        playAudio("finish");
        setJustFinished(true);
        setFinished(true);
      }
    }
  }, [currentQ, results, nonSpaceCount, stopBGM]);

  const handleGoTo = useCallback(
    (idx) => {
      setCurrentQ(idx);
      setPlaced(Array(nonSpaceCount).fill(null));
      if (results[idx] !== null) {
        setFeedback(results[idx] ? "correct" : "wrong");
      } else {
        setFeedback(null);
      }
    },
    [results, nonSpaceCount]
  );

  const handleHint = useCallback(() => {
    if (feedback || hintsUsed[currentQ]) return;
    const unfilledPositions = [];
    for (let i = 0; i < answerLetters.length; i++) {
      if (placed[i] === null) unfilledPositions.push(i);
    }
    if (unfilledPositions.length === 0) return;

    const randPos = unfilledPositions[Math.floor(Math.random() * unfilledPositions.length)];
    const targetChar = answerLetters[randPos];
    const tileIdx = tiles.findIndex(
      (t, i) => t === targetChar && !placed.includes(i)
    );
    if (tileIdx !== -1) {
      setPlaced((prev) => {
        const next = [...prev];
        next[randPos] = tileIdx;
        return next;
      });
    }
    setHintsUsed((prev) => {
      const next = [...prev];
      next[currentQ] = true;
      return next;
    });
  }, [feedback, hintsUsed, currentQ, answerLetters, placed, tiles]);

  const handleRestart = useCallback(() => {
    const currentAttempts = getAttempts();
    if (currentAttempts >= MAX_ATTEMPTS) {
      setDialog({
        open: true,
        type: "alert",
        title: t("minigames.am_thuc.dialog_max_title"),
        message: t("minigames.am_thuc.dialog_max_desc"),
        action: "none",
      });
      return;
    }
    const remaining = MAX_ATTEMPTS - currentAttempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.am_thuc.dialog_restart_title"),
      message: t("minigames.am_thuc.dialog_restart_desc", { count: remaining }),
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
      setPlaced(Array(nonSpaceCount).fill(null));
      setFeedback(null);
      setResults(Array(QUESTIONS.length).fill(null));
      setHintsUsed(Array(QUESTIONS.length).fill(false));
      setFinished(false);
      setJustFinished(false);
      setOrder(shuffle(QUESTIONS.map((_, i) => i)));
      sessionStorage.removeItem(STORAGE_KEY);
      playBGM();
    }
    closeDialog();
  }, [dialog, closeDialog, nonSpaceCount, playBGM]);

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.am_thuc.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.am_thuc.dialog_btn_confirm"), lam: confirmDialog }
          : { nhan: t("minigames.am_thuc.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (finished) {
    const attemptsLeft = MAX_ATTEMPTS - getAttempts();
    return (
      <KetQua
        ma="am-thuc"
        tieuDe={`${t("minigames.am_thuc.end_title")} <span>${t("minigames.am_thuc.end_subtitle")}</span>`}
        loi={t("minigames.am_thuc.end_desc", { correct: correctCount, total: QUESTIONS.length })}
        diem={correctCount * 10}
        sao={correctCount >= 8 ? 3 : correctCount >= 5 ? 2 : correctCount >= 3 ? 1 : 0}
        phaoHoa={justFinished ? () => fireConfetti(1) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.am_thuc.btn_play_again", { count: attemptsLeft }), lam: handleRestart }
            : { nhan: t("minigames.am_thuc.dialog_max_title") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  return (
    <KhungTroChoi
      ma="am-thuc"
      ten={t("minigames.am_thuc.title")}
      phu={t("minigames.am_thuc.subtitle")}
      so={[
        [t("minigames.common.question"), `${currentQ + 1}/${QUESTIONS.length}`],
        [t("minigames.common.correct"), correctCount],
        [t("minigames.common.wrong"), wrongCount],
      ]}
      vach={{ ketQua: results, dang: currentQ, chon: handleGoTo }}
    >
      <section className="dh">
        <div className="dh-hinh">
          <img key={question.image} src={question.image} alt={t("minigames.common.clue_image")} />
        </div>
        <div className="dh-xep">
          <button type="button" className="tg-nut dh-nut-goi-y" onClick={handleHint} disabled={!!feedback || hintsUsed[currentQ]}>
            <i className="fas fa-lightbulb" aria-hidden="true"></i> {t("minigames.am_thuc.hints")}
          </button>
          <BanXepChu
            nhan={{
              chu: t("minigames.am_thuc.select_letters"),
              dapAn: t("minigames.am_thuc.answer_label"),
              dung: t("minigames.am_thuc.feedback_correct"),
              sai: t("minigames.am_thuc.feedback_wrong", { answer: cleanAnswer }),
              kiemTra: t("minigames.am_thuc.btn_check"),
              xoa: t("minigames.am_thuc.btn_clear"),
              tiep: results.some((r) => r === null) ? t("minigames.am_thuc.btn_next") : t("minigames.am_thuc.btn_result"),
              lamLai: t("minigames.am_thuc.btn_restart")
            }}
            chu={tiles}
            daDat={placed}
            dangKeo={dragging}
            dapAn={cleanAnswer}
            ketQua={feedback}
            batDau={(e, idx) => {
              if (feedback || placed.includes(idx)) return;
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              dragStartRef.current = {
                tileIdx: idx,
                startX: rect.left + rect.width / 2,
                startY: rect.top + rect.height / 2,
                started: false,
              };
            }}
            boChu={handleBoxClick}
            kiemTra={handleCheck}
            xoa={handleClear}
            tiep={handleNext}
            lamLai={handleRestart}
          />
        </div>
      </section>

      {hopThoai}
    </KhungTroChoi>
  );
}
