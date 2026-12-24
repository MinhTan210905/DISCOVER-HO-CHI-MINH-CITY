import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiNhanVatLichSu.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import BanXepChu from "./BanXepChu";
import KhungTranh from "./KhungTranh";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startLichSu.mp3",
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

const STORAGE_KEY = "tc_nhanvatlichsu_state_v2";
const BT_PROGRESS_KEY = "bt_game_progress";
const GAME_ID = "tro-choi-nhan-vat-lich-su";
const MAX_ATTEMPTS = 3;

function getAttempts() {
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data[GAME_ID]?.attempts || 0;
  } catch {
    return 0;
  }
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
  if (!answer) return "";
  return answer
    .normalize("NFC")
    .replace(/[^\p{L}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTiles(cleanAnswer) {
  const chars = cleanAnswer.replace(/\s/g, "").split("");
  return shuffle(chars);
}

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

function syncBaiTapProgress(results, totalCount) {
  const answered = results.filter((r) => r !== null).length;
  const correctCount = results.filter((r) => r === true).length;
  const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    data[GAME_ID] = {
      answered: Math.max(prev.answered || 0, answered),
      correctCount: Math.max(prev.correctCount || 0, correctCount),
      score: Math.max(prev.score || 0, score),
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_PROGRESS_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function incrementAttempts() {
  try {
    const raw = sessionStorage.getItem(BT_PROGRESS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    prev.attempts += 1;
    data[GAME_ID] = prev;
    sessionStorage.setItem(BT_PROGRESS_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

export default function TroChoiNhanVatLichSu() {
  const { t } = useTranslation();

  const QUESTIONS = useMemo(() => t("minigames.lich_su.questions", { returnObjects: true }), [t]);
  const TOTAL = QUESTIONS.length;

  const [dialog, setDialog] = useState({
    open: false,
    type: "alert",
    title: "",
    message: "",
    action: "none",
  });

  const saved = useMemo(() => loadState(), []);

  const [order, setOrder] = useState(() => {
    if (saved?.order && saved.order.length === TOTAL) return saved.order;
    return shuffle(QUESTIONS.map((_, i) => i));
  });

  const [currentQ, setCurrentQ] = useState(saved?.currentQ ?? 0);
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState(saved?.results ?? Array(TOTAL).fill(null));
  const [hintsUsed, setHintsUsed] = useState(saved?.hintsUsed ?? Array(TOTAL).fill(false));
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

  const question = QUESTIONS[order[currentQ]] || QUESTIONS[0];
  const cleanAnswer = useMemo(() => sanitizeAnswer(question?.answer), [question]);
  const answerChars = useMemo(() => cleanAnswer.split(""), [cleanAnswer]);
  const answerLetters = useMemo(() => answerChars.filter((c) => c !== " "), [answerChars]);
  const nonSpaceCount = answerLetters.length;

  const [placed, setPlaced] = useState(() => Array(nonSpaceCount).fill(null));
  const [dragging, setDragging] = useState(null);
  const draggingRef = useRef(null);
  const dragStartRef = useRef(null);
  const feedbackRef = useRef(null);

  const tiles = useMemo(() => buildTiles(cleanAnswer), [cleanAnswer]);

  const correctCount = results.filter((r) => r === true).length;
  const wrongCount = results.filter((r) => r === false).length;

  useEffect(() => {
    saveState({ currentQ, results, hintsUsed, finished, order });
    syncBaiTapProgress(results, TOTAL);
  }, [currentQ, results, hintsUsed, finished, order, TOTAL]);

  useEffect(() => {
    draggingRef.current = dragging;
  }, [dragging]);
  useEffect(() => {
    feedbackRef.current = feedback;
  }, [feedback]);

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
        setDragging((prev) => (prev && !prev.snapBack ? { ...prev, x: e.clientX, y: e.clientY } : prev));
      }
    };
    const handlePointerUp = (e) => {
      const ds = dragStartRef.current;
      if (!ds) return;
      dragStartRef.current = null;
      if (!ds.started) {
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
      const d = draggingRef.current;
      if (!d) {
        setDragging(null);
        return;
      }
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
        setDragging((prev) => (prev ? { ...prev, x: prev.originX, y: prev.originY, snapBack: true } : null));
        setTimeout(() => setDragging(null), 250);
      }
    };
    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  useEffect(() => {
    if (results[currentQ] !== null) {
      setFeedback(results[currentQ] ? "correct" : "wrong");
    } else {
      setFeedback(null);
    }
    setPlaced(Array(nonSpaceCount).fill(null));
    setDragging(null);
    dragStartRef.current = null;
  }, [currentQ, nonSpaceCount]); // eslint-disable-line react-hooks/exhaustive-deps -- không theo results, để chữ vừa xếp còn nguyên sau khi kiểm tra

  const handleBoxClick = useCallback((boxIdx) => {
    if (feedback) return;
    setPlaced((prev) => {
      if (prev[boxIdx] === null) return prev;
      const next = [...prev];
      next[boxIdx] = null;
      return next;
    });
  }, [feedback]);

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
    if (isCorrect) playAudio("correct");
    else playAudio("wrong");
    setFeedback(isCorrect ? "correct" : "wrong");
    setResults((prev) => {
      const next = [...prev];
      if (next[currentQ] === null) next[currentQ] = isCorrect;
      return next;
    });
  }, [placed, answerChars, tiles, cleanAnswer, currentQ]);

  const handleClear = useCallback(() => {
    if (feedback) return;
    setPlaced(Array(nonSpaceCount).fill(null));
  }, [feedback, nonSpaceCount]);

  const handleNext = useCallback(() => {
    const nextUnanswered = results.findIndex((r, i) => r === null && i > currentQ);
    if (nextUnanswered !== -1) {
      setCurrentQ(nextUnanswered);
      setPlaced(Array(nonSpaceCount).fill(null));
      setFeedback(null);
    } else {
      const beforeUnanswered = results.findIndex((r) => r === null);
      if (beforeUnanswered !== -1) {
        setCurrentQ(beforeUnanswered);
        setPlaced(Array(nonSpaceCount).fill(null));
        setFeedback(null);
      } else {
        incrementAttempts();
        reportGameResult("nhan_vat_lich_su", results.filter((r) => r === true).length);
        stopBGM();
        playAudio("finish");
        setJustFinished(true);
        setFinished(true);
      }
    }
  }, [currentQ, results, nonSpaceCount, stopBGM]);

  const handleGoTo = useCallback((idx) => {
    setCurrentQ(idx);
    setPlaced(Array(nonSpaceCount).fill(null));
    if (results[idx] !== null) {
      setFeedback(results[idx] ? "correct" : "wrong");
    } else {
      setFeedback(null);
    }
  }, [results, nonSpaceCount]);

  const handleHint = useCallback(() => {
    if (feedback || hintsUsed[currentQ]) return;
    const unfilledPositions = [];
    for (let i = 0; i < answerLetters.length; i++) {
      if (placed[i] === null) unfilledPositions.push(i);
    }
    if (unfilledPositions.length === 0) return;

    const randPos = unfilledPositions[Math.floor(Math.random() * unfilledPositions.length)];
    const targetChar = answerLetters[randPos];
    const tileIdx = tiles.findIndex((t, i) => t === targetChar && !placed.includes(i));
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
        title: t("minigames.lich_su.dialog_out_of_attempts_title"),
        message: t("minigames.lich_su.dialog_out_of_attempts_msg"),
        action: "none",
      });
      return;
    }
    const remaining = MAX_ATTEMPTS - currentAttempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.lich_su.dialog_restart_title"),
      message: t("minigames.lich_su.dialog_restart_msg", { count: remaining }),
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
      setResults(Array(TOTAL).fill(null));
      setHintsUsed(Array(TOTAL).fill(false));
      setFinished(false);
      setOrder(shuffle(QUESTIONS.map((_, i) => i)));
      sessionStorage.removeItem(STORAGE_KEY);
      playBGM();
    }
    closeDialog();
  }, [dialog, closeDialog, nonSpaceCount, finished, playBGM, TOTAL, QUESTIONS]);

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.lich_su.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.lich_su.dialog_btn_confirm"), lam: confirmDialog }
          : { nhan: t("minigames.lich_su.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (finished) {
    const attemptsLeft = MAX_ATTEMPTS - getAttempts();
    return (
      <KetQua
        ma="nhan-vat-lich-su"
        tieuDe={t("minigames.lich_su.end_title")}
        loi={t("minigames.lich_su.end_stat_msg", { correct: correctCount, total: TOTAL })}
        diem={Math.round((correctCount / TOTAL) * 100)}
        sao={correctCount >= 12 ? 3 : correctCount >= 8 ? 2 : correctCount >= 4 ? 1 : 0}
        phaoHoa={justFinished ? () => fireConfetti(1) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.lich_su.btn_play_again", { count: attemptsLeft }), lam: handleRestart }
            : { nhan: t("minigames.lich_su.btn_out_of_attempts") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  return (
    <KhungTroChoi
      ma="nhan-vat-lich-su"
      ten={t("minigames.lich_su.title")}
      phu={t("minigames.lich_su.subtitle")}
      so={[
        [t("minigames.common.question"), `${currentQ + 1}/${TOTAL}`],
        [t("minigames.common.correct"), correctCount],
        [t("minigames.common.wrong"), wrongCount],
      ]}
      vach={{ ketQua: results, dang: currentQ, chon: handleGoTo }}
    >
      <section className="gm">
        <div className="gm-goi-y">
          <KhungTranh dung={feedback === "correct"} />
          <div>
            <p>{t("minigames.lich_su.clue_header", { count: currentQ + 1 })}</p>
            <blockquote className={question?.clue.length > 190 ? "gm-dai" : undefined}>
              {question?.clue.split("\n").map((line, idx) => <p key={idx}>{line}</p>)}
            </blockquote>
          </div>
        </div>
        <div className="gm-xep">
          <button type="button" className="tg-nut gm-nut-goi-y" onClick={handleHint} disabled={!!feedback || hintsUsed[currentQ]}>
            <i className="fas fa-lightbulb" aria-hidden="true"></i> {t("minigames.lich_su.btn_hint")}
          </button>
          <BanXepChu
            nhan={{
              chu: t("minigames.lich_su.tiles_label"),
              dapAn: t("minigames.lich_su.answer_label"),
              dung: t("minigames.lich_su.feedback_correct"),
              sai: t("minigames.lich_su.feedback_wrong", { answer: cleanAnswer }),
              kiemTra: t("minigames.lich_su.btn_check"),
              xoa: t("minigames.lich_su.btn_clear"),
              tiep: results.some((r) => r === null) ? t("minigames.lich_su.btn_next") : t("minigames.lich_su.btn_summary"),
              lamLai: t("minigames.lich_su.btn_restart_game")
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
