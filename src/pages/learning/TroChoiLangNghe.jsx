import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiLangNghe.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startLangNghe.mp3",
  finish: "/audio/finish.mp3",
};

const playAudio = (type) => {
  const path = AUDIO_MAP[type];
  if (path) {
    const audio = new Audio(path);
    audio.play().catch(e => console.log("Audio play failed:", e));
  }
};

const PAIRS_DATA = [
  { id: "lang_nghe_01", image: "/images/tro_choi/lang_nghe/lang_nghe_01.webp" },
  { id: "lang_nghe_02", image: "/images/tro_choi/lang_nghe/lang_nghe_02.webp" },
  { id: "lang_nghe_03", image: "/images/tro_choi/lang_nghe/lang_nghe_03.webp" },
  { id: "lang_nghe_04", image: "/images/tro_choi/lang_nghe/lang_nghe_04.webp" },
  { id: "lang_nghe_05", image: "/images/tro_choi/lang_nghe/lang_nghe_05.webp" },
];

const STATE_KEY = "tc_lang_nghe_state_v3";
const BT_KEY = "bt_game_progress";
const GAME_ID = "tro-choi-lang-nghe";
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

function syncProgress(matchedCount, score) {
  try {
    const data = JSON.parse(sessionStorage.getItem(BT_KEY)) || {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    data[GAME_ID] = {
      answered: Math.max(prev.answered || 0, matchedCount),
      correctCount: Math.max(prev.correctCount || 0, matchedCount),
      score: Math.max(prev.score || 0, score),
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

// Mỗi ảnh một màu dây, dây nối tới tên nào thì tên đó mang cùng màu.
// Không dùng đỏ và xanh lá, để khỏi lẫn với đúng và sai.
const MAU_DAY = ["#1f6fb0", "#e8772e", "#7a3fa0", "#0b8a86", "#c2387a"];

export default function TroChoiLangNghe() {
  const { t } = useTranslation();

  const PAIRS = useMemo(() => {
    const translated = t("minigames.lang_nghe.pairs", { returnObjects: true });
    return translated.map(item => ({
      ...item,
      image: PAIRS_DATA.find(p => p.id === item.id)?.image || ""
    }));
  }, [t]);

  const TOTAL = PAIRS.length;

  const saved = useMemo(() => loadState(), []);
  const [leftOrder, setLeftOrder] = useState(() => saved?.leftOrder || shuffle(PAIRS.map((p) => p.id)));
  const [rightOrder, setRightOrder] = useState(() => saved?.rightOrder || shuffle(PAIRS.map((p) => p.id)));
  const [links, setLinks] = useState(() => saved?.links || {});
  const [selectedLeft, setSelectedLeft] = useState(saved?.selectedLeft ?? null);
  const [selectedRight, setSelectedRight] = useState(saved?.selectedRight ?? null);

  const [isChecked, setIsChecked] = useState(saved?.isChecked ?? false);
  const [results, setResults] = useState(saved?.results ?? {}); // { leftId: boolean }

  const [dialog, setDialog] = useState({ open: false, type: "alert", message: "" });
  const [allDone, setAllDone] = useState(saved?.allDone ?? false);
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
    if (!allDone) {
      playBGM();
    } else {
      stopBGM();
    }
  }, [allDone, playBGM, stopBGM]);

  useEffect(() => {
    return () => stopBGM();
  }, [stopBGM]);

  const pairsById = useMemo(() => {
    const map = {};
    PAIRS.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [PAIRS]);

  const linkCount = Object.keys(links).length;
  const isCompleteForm = linkCount === TOTAL;

  const correctCount = Object.values(results).filter((r) => r === true).length;
  const score = correctCount * 20;

  useEffect(() => {
    saveState({
      leftOrder,
      rightOrder,
      links,
      selectedLeft,
      selectedRight,
      isChecked,
      results,
      allDone,
    });
  }, [leftOrder, rightOrder, links, selectedLeft, selectedRight, isChecked, results, allDone]);

  const handleSelectLeft = useCallback((id) => {
    if (isChecked || allDone) return;
    if (selectedLeft === id) {
      setSelectedLeft(null);
      return;
    }

    if (links[id]) {
      const newLinks = { ...links };
      delete newLinks[id];
      setLinks(newLinks);
    }

    if (selectedRight) {
      setLinks((prev) => ({ ...prev, [id]: selectedRight }));
      setSelectedRight(null);
      setSelectedLeft(null);
    } else {
      setSelectedLeft(id);
    }
  }, [isChecked, allDone, selectedLeft, selectedRight, links]);

  const handleSelectRight = useCallback((id) => {
    if (isChecked || allDone) return;
    if (selectedRight === id) {
      setSelectedRight(null);
      return;
    }

    const existingLeft = Object.keys(links).find((leftId) => links[leftId] === id);
    if (existingLeft) {
      const newLinks = { ...links };
      delete newLinks[existingLeft];
      setLinks(newLinks);
    }

    if (selectedLeft) {
      setLinks((prev) => ({ ...prev, [selectedLeft]: id }));
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setSelectedRight(id);
    }
  }, [isChecked, allDone, selectedRight, selectedLeft, links]);

  const handleCheck = useCallback(() => {
    if (!isCompleteForm || isChecked) return;

    let newCorrect = 0;
    const newResults = {};
    Object.keys(links).forEach((leftId) => {
      const rightId = links[leftId];
      const isCorrect = leftId === rightId;
      newResults[leftId] = isCorrect;
      if (isCorrect) newCorrect++;
    });

    setResults(newResults);
    setIsChecked(true);

    syncProgress(newCorrect, newCorrect * 20);
    incrementAttempts();
    reportGameResult("lang_nghe", newCorrect);
  }, [links, isCompleteForm, isChecked]);

  const handleRestartFull = useCallback(() => {
    const attempts = getAttempts();
    if (attempts >= MAX_ATTEMPTS) {
      setDialog({ open: true, type: "alert", message: t("minigames.lang_nghe.dialog_out_of_attempts_msg") });
      return;
    }
    const remaining = MAX_ATTEMPTS - attempts - 1;
    setDialog({
      open: true,
      type: "confirm",
      message: t("minigames.lang_nghe.dialog_restart_msg", { count: remaining }),
    });
  }, [t]);

  const closeDialog = useCallback(() => setDialog({ open: false, type: "alert", message: "" }), []);

  const confirmDialog = useCallback(() => {
    if (!allDone) {
      incrementAttempts();
    }
    setLeftOrder(shuffle(PAIRS.map((p) => p.id)));
    setRightOrder(shuffle(PAIRS.map((p) => p.id)));
    setLinks({});
    setSelectedLeft(null);
    setSelectedRight(null);
    setIsChecked(false);
    setResults({});
    setAllDone(false);
    setJustFinished(false);
    sessionStorage.removeItem(STATE_KEY);
    closeDialog();
    playBGM();
  }, [allDone, closeDialog, playBGM, PAIRS]);

  const attemptsLeft = MAX_ATTEMPTS - getAttempts();

  const mauCua = (leftId) => MAU_DAY[leftOrder.indexOf(leftId) % MAU_DAY.length];

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={t("minigames.lang_nghe.dialog_restart_title")}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.lang_nghe.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.lang_nghe.dialog_btn_confirm"), lam: confirmDialog }
          : { nhan: t("minigames.lang_nghe.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (allDone) {
    return (
      <KetQua
        ma="lang-nghe"
        tieuDe={t("minigames.lang_nghe.end_title")}
        loi={t("minigames.lang_nghe.end_stat_pairs", { correct: correctCount, total: TOTAL })}
        diem={score}
        sao={correctCount >= 5 ? 3 : correctCount >= 3 ? 2 : 1}
        phaoHoa={justFinished ? () => fireConfetti(4) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.lang_nghe.btn_play_again", { count: attemptsLeft }), lam: handleRestartFull }
            : { nhan: t("minigames.lang_nghe.btn_out_of_attempts") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  /* Hai hàng cùng năm cột đều nhau nên chỉ cần biết số thứ tự là vẽ được dây.
     Máy tính: ảnh ở trên, tên ở dưới. Điện thoại: ảnh bên trái, tên bên phải. */
  const day = leftOrder
    .filter((id) => links[id])
    .map((id) => ({ id, tu: leftOrder.indexOf(id) * 20 + 10, den: rightOrder.indexOf(links[id]) * 20 + 10 }));

  return (
    <KhungTroChoi
      ma="lang-nghe"
      ten={t("minigames.lang_nghe.title")}
      phu={t("minigames.lang_nghe.subtitle")}
      so={[
        isChecked
          ? [t("minigames.common.correct"), `${correctCount}/${TOTAL}`]
          : [t("minigames.common.linked"), `${linkCount}/${TOTAL}`],
        [t("minigames.common.attempts"), `${getAttempts()}/${MAX_ATTEMPTS}`],
      ]}
      onClick={() => playBGM()} /* trình duyệt chỉ cho phát nhạc sau lần bấm đầu tiên */
    >
      <section className="gn">
        <div className="gn-anh">
          {leftOrder.map((id, i) => {
            const item = pairsById[id];
            if (!item) return null;
            const res = isChecked ? results[id] : undefined;
            return (
              <button
                key={id}
                type="button"
                className={[selectedLeft === id && "gn-chon", links[id] && "gn-noi"].filter(Boolean).join(" ")}
                style={{ "--day": mauCua(id) }}
                aria-pressed={selectedLeft === id}
                aria-label={t("minigames.common.photo", { count: i + 1 })}
                onClick={() => handleSelectLeft(id)}
                disabled={isChecked}
              >
                <img src={item.image} alt="" />
                {res !== undefined && <i className={res ? "fas fa-check gn-dung" : "fas fa-xmark gn-sai"} aria-hidden="true"></i>}
              </button>
            );
          })}
        </div>

        <div className="gn-day" aria-hidden="true">
          <svg className="gn-doc" viewBox="0 0 100 100" preserveAspectRatio="none">
            {day.map(({ id, tu, den }) => <path key={id} d={`M${tu} 0C${tu} 55 ${den} 45 ${den} 100`} stroke={mauCua(id)} strokeWidth="7" fill="none" vectorEffect="non-scaling-stroke" />)}
          </svg>
          <svg className="gn-ngang" viewBox="0 0 100 100" preserveAspectRatio="none">
            {day.map(({ id, tu, den }) => <path key={id} d={`M0 ${tu}C55 ${tu} 45 ${den} 100 ${den}`} stroke={mauCua(id)} strokeWidth="7" fill="none" vectorEffect="non-scaling-stroke" />)}
          </svg>
        </div>

        <div className="gn-ten">
          {rightOrder.map((id) => {
            const item = pairsById[id];
            if (!item) return null;
            const leftLinked = Object.keys(links).find((l) => links[l] === id);
            const res = isChecked && leftLinked ? results[leftLinked] : undefined;
            return (
              <button
                key={id}
                type="button"
                className={[selectedRight === id && "gn-chon", leftLinked && "gn-noi", res === false && "gn-lech"].filter(Boolean).join(" ")}
                style={leftLinked ? { "--day": mauCua(leftLinked) } : undefined}
                aria-pressed={selectedRight === id}
                onClick={() => handleSelectRight(id)}
                disabled={isChecked}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="nd-khung gn-duoi" aria-live="polite">
          {isChecked ? (
            <>
              <button
                type="button"
                className="tg-nut"
                onClick={() => {
                  stopBGM();
                  if (correctCount > 0) {
                    playAudio("finish");
                    setJustFinished(true);
                  }
                  setAllDone(true);
                }}
              >
                {t("minigames.lang_nghe.btn_view_summary")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
              <p>
                {correctCount === TOTAL
                  ? t("minigames.lang_nghe.feedback_perfect")
                  : t("minigames.lang_nghe.feedback_partial", { correct: correctCount, total: TOTAL })}
              </p>
            </>
          ) : isCompleteForm ? (
            <button type="button" className="tg-nut" onClick={handleCheck}>
              {t("minigames.lang_nghe.btn_check")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          ) : (
            <p>{t("minigames.lang_nghe.remaining_msg", { count: TOTAL - linkCount })}</p>
          )}
        </div>
      </section>

      {hopThoai}
    </KhungTroChoi>
  );
}
