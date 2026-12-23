import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiAmThuc.css";
import { reportGameResult } from "../../services/scoreService";

function ConfettiOnMount() {
  useEffect(() => {
    fireConfetti(1);
  }, []);
  return null;
}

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
  { image: "/images/tro_choi/am_thuc/p06_h8s2l.jpg" },
  { image: "/images/tro_choi/am_thuc/p07_t5n9b.jpg" },
  { image: "/images/tro_choi/am_thuc/p08_q4y6f.jpg" },
  { image: "/images/tro_choi/am_thuc/p09_u1k3e.jpg" },
  { image: "/images/tro_choi/am_thuc/p10_z7c5r.jpg" },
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
  const { t, i18n } = useTranslation();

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

  /* White header override */
  useEffect(() => {
    document.body.classList.add("page-tro-choi-active");
    return () => document.body.classList.remove("page-tro-choi-active");
  }, []);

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
  }, []);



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

  /* ── Render END screen ── */
  if (finished) {
    const score = correctCount * 10;
    const stars = correctCount >= 8 ? 3 : correctCount >= 5 ? 2 : correctCount >= 3 ? 1 : 0;
    const endIcon =
      stars === 3 ? "fa-trophy" : stars === 2 ? "fa-medal" : "fa-star";
    const attemptsLeft = MAX_ATTEMPTS - getAttempts();
    return (
      <div className="tc-page">
        {justFinished && <ConfettiOnMount />}
        <div className="tc-end">
          <div className="tc-end-icon">
            <i className={`fa-solid ${endIcon}`} />
          </div>
          <h2>
            {t("minigames.am_thuc.end_title")} <span>{t("minigames.am_thuc.end_subtitle")}</span>
          </h2>
          <p dangerouslySetInnerHTML={{ __html: t("minigames.am_thuc.end_desc", { correct: correctCount, total: QUESTIONS.length }) }} />

          <div className="tc-end-stats">
            <div className="tc-end-stat">
              <div className="tc-end-stat-num">{score}</div>
              <div className="tc-end-stat-label">{t("minigames.am_thuc.stat_score")}</div>
            </div>
            <div className="tc-end-stat">
              <div className="tc-end-stat-num">{correctCount}/{QUESTIONS.length}</div>
              <div className="tc-end-stat-label">{t("minigames.am_thuc.stat_correct")}</div>
            </div>
            <div className="tc-end-stat">
              <div className="tc-end-stat-num">{"⭐".repeat(stars) || "—"}</div>
              <div className="tc-end-stat-label">{t("minigames.am_thuc.stat_rating")}</div>
            </div>
          </div>

          <div className="tc-end-actions">
            {attemptsLeft > 0 ? (
              <button className="tc-end-btn primary" onClick={handleRestart}>
                <i className="fa-solid fa-rotate-right" />
                {t("minigames.am_thuc.btn_play_again", { count: attemptsLeft })}
              </button>
            ) : (
              <span className="tc-end-btn disabled">
                <i className="fa-solid fa-lock" />
                {t("minigames.am_thuc.dialog_max_title")}
              </span>
            )}
            <Link to="/bai-tap" className="tc-end-btn secondary">
              <i className="fa-solid fa-arrow-left" />
              {t("minigames.am_thuc.btn_back_learning")}
            </Link>
          </div>
        </div>

        {dialog.open && (
          <div className="tc-dialog-overlay" onClick={closeDialog}>
            <div className="tc-dialog" onClick={(e) => e.stopPropagation()}>
              <h3>{dialog.title}</h3>
              <p>{dialog.message}</p>
              <div className="tc-dialog-actions">
                {dialog.type === "confirm" && (
                  <button className="tc-dialog-btn ghost" onClick={closeDialog}>
                    {t("minigames.am_thuc.dialog_btn_cancel")}
                  </button>
                )}
                <button className="tc-dialog-btn primary" onClick={dialog.type === "confirm" ? confirmDialog : closeDialog}>
                  {dialog.type === "confirm" ? t("minigames.am_thuc.dialog_btn_confirm") : t("minigames.am_thuc.dialog_btn_ok")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ── Build answer boxes grouped by word ── */
  const words = cleanAnswer.split(" ");
  let globalBoxIdx = 0;
  const answerWordGroups = words.map((word, wi) => {
    const boxes = word.split("").map((ch, ci) => {
      const bi = globalBoxIdx;
      globalBoxIdx++;
      const tileIdx = placed[bi];
      const letter = tileIdx !== null && tileIdx !== undefined ? tiles[tileIdx] : "";
      const boxClass = [
        "tc-answer-box",
        letter ? "filled" : "",
        feedback === "correct" ? "correct" : "",
        feedback === "wrong" ? "wrong" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return (
        <div
          key={`box-${wi}-${ci}`}
          className={boxClass}
          data-box-idx={bi}
          onClick={() => handleBoxClick(bi)}
        >
          {letter}
        </div>
      );
    });
    return (
      <div key={`word-${wi}`} className="tc-answer-word">
        {boxes}
      </div>
    );
  });

  return (
    <div className="tc-page">
      {/* ── TOP BAR ── */}
      <div className="tc-topbar">
        <div className="tc-topbar-left">
          <Link to="/bai-tap" className="tc-back">
            <i className="fa-solid fa-arrow-left" />
          </Link>
          <div>
            <h1>
              <i className="fa-solid fa-images" />
              {t("minigames.am_thuc.title")}
            </h1>
            <p>{t("minigames.am_thuc.subtitle")}</p>
          </div>
        </div>
        <div className="tc-score-bar">
          <div className="tc-score-item">
            <i className="fa-solid fa-circle-question tc-qnum" />
            {currentQ + 1}/{QUESTIONS.length}
          </div>
          <div className="tc-score-item">
            <i className="fa-solid fa-circle-check tc-correct" />
            {correctCount}
          </div>
          <div className="tc-score-item">
            <i className="fa-solid fa-circle-xmark tc-wrong" />
            {wrongCount}
          </div>
        </div>
      </div>

      {/* ── GAME AREA ── */}
      <div className={`tc-game${dragging ? " dragging" : ""}`}>
        {/* Left: image only */}
        <div className="tc-left">
          <div className="tc-image-wrap">
            <img src={question.image} alt="Món ăn" />
            <div className="tc-image-number">{currentQ + 1}</div>
            <button
              className="tc-hint-btn"
              onClick={handleHint}
              disabled={!!feedback || hintsUsed[currentQ]}
            >
              <i className="fa-solid fa-lightbulb" />
              {t("minigames.am_thuc.hints")}
            </button>
          </div>
        </div>

        {/* Right: tiles + answer + actions */}
        <div className="tc-right">
          <div className="tc-tiles-label">{t("minigames.am_thuc.select_letters")}</div>
          <div className="tc-tiles-grid">
            {tiles.map((letter, idx) => {
              const isUsed = placed.includes(idx) || (dragging && dragging.tileIdx === idx);
              return (
                <div
                  key={idx}
                  className={`tc-tile${isUsed ? " used" : ""}`}
                  onPointerDown={(e) => {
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
                >
                  {letter}
                </div>
              );
            })}
          </div>

          {/* Answer boxes - now on right below tiles */}
          <div className="tc-answer-section">
            <div className="tc-answer-label">{t("minigames.am_thuc.answer_label")}</div>
            <div className="tc-answer-row">{answerWordGroups}</div>
          </div>

          {/* Feedback & Actions container to reserve space */}
          <div className="tc-feedback-wrap">
            {feedback && (
              <div className={`tc-feedback ${feedback === "correct" ? "success" : "fail"}`}>
                {feedback === "correct" ? (
                  <>
                    <i className="fa-solid fa-check-circle" /> {t("minigames.am_thuc.feedback_correct")}
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-times-circle" /> {t("minigames.am_thuc.feedback_wrong", { answer: cleanAnswer })}
                  </>
                )}
              </div>
            )}

            {!feedback && <div className="tc-feedback-placeholder" />}

            {/* Actions */}
            <div className="tc-actions">
              {!feedback ? (
                <>
                  <button
                    className="tc-btn tc-btn-check"
                    onClick={handleCheck}
                    disabled={placed.some((v) => v === null)}
                  >
                    <i className="fa-solid fa-paper-plane" />
                    {t("minigames.am_thuc.btn_check")}
                  </button>
                  <button className="tc-btn tc-btn-clear" onClick={handleClear}>
                    <i className="fa-solid fa-eraser" />
                    {t("minigames.am_thuc.btn_clear")}
                  </button>
                </>
              ) : (
                <>
                  <button className="tc-btn tc-btn-next" onClick={handleNext}>
                    <i className="fa-solid fa-arrow-right" />
                    {results.some((r) => r === null) ? t("minigames.am_thuc.btn_next") : t("minigames.am_thuc.btn_result")}
                  </button>
                  <button className="tc-btn tc-btn-clear" onClick={handleRestart}>
                    <i className="fa-solid fa-rotate-right" />
                    {t("minigames.am_thuc.btn_restart")}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Question dots */}
          <div className="tc-dots">
            {QUESTIONS.map((_, idx) => {
              let cls = "tc-dot";
              if (idx === currentQ) cls += " active";
              if (results[idx] === true) cls += " done-correct";
              if (results[idx] === false) cls += " done-wrong";
              return <button key={idx} className={cls} onClick={() => handleGoTo(idx)} />;
            })}
          </div>
        </div>
      </div>

      {/* Drag ghost */}
      {dragging && (
        <div
          className={`tc-drag-ghost${dragging.snapBack ? " snap-back" : ""}`}
          style={{ left: dragging.x, top: dragging.y }}
        >
          {tiles[dragging.tileIdx]}
        </div>
      )}

      {dialog.open && (
        <div className="tc-dialog-overlay" onClick={closeDialog}>
          <div className="tc-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>{dialog.title}</h3>
            <p>{dialog.message}</p>
              <div className="tc-dialog-actions">
                {dialog.type === "confirm" && (
                  <button className="tc-dialog-btn ghost" onClick={closeDialog}>
                    {t("minigames.am_thuc.dialog_btn_cancel")}
                  </button>
                )}
                <button className="tc-dialog-btn primary" onClick={dialog.type === "confirm" ? confirmDialog : closeDialog}>
                  {dialog.type === "confirm" ? t("minigames.am_thuc.dialog_btn_confirm") : t("minigames.am_thuc.dialog_btn_ok")}
                </button>
              </div>
          </div>
        </div>
      )}
    </div>
  );
}
