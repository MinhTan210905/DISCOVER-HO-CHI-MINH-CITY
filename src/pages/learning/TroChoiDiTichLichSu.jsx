import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { fireConfetti } from "./confettiEffect";
import "./TroChoiDiTichLichSu.css";
import { KhungTroChoi, KetQua, HopThoai } from "./KhungTroChoi";
import CanhThoiKi from "../history/CanhThoiKi";
import { reportGameResult } from "../../services/scoreService";

const AUDIO_MAP = {
  start: "/audio/startDiTich.mp3",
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

const TOTAL = 9;
const BT_KEY = "bt_game_progress";
const STATE_KEY = "tc_ditichlichsu_state";
const GAME_ID = "tro-choi-di-tich-lich-su";
const MAX_ATTEMPTS = 3;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getAttempts() {
  try { return (JSON.parse(sessionStorage.getItem(BT_KEY)) || {})[GAME_ID]?.attempts || 0; }
  catch { return 0; }
}

function syncProgress(correct) {
  try {
    const data = JSON.parse(sessionStorage.getItem(BT_KEY)) || {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    const score = Math.round((correct / TOTAL) * 100);
    data[GAME_ID] = {
      answered: Math.max(prev.answered || 0, TOTAL),
      correctCount: Math.max(prev.correctCount || 0, correct),
      score: Math.max(prev.score || 0, score),
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
}

function syncPartialProgress(placedCount) {
  try {
    const data = JSON.parse(sessionStorage.getItem(BT_KEY)) || {};
    const prev = data[GAME_ID] || { answered: 0, correctCount: 0, score: 0, attempts: 0 };
    data[GAME_ID] = {
      answered: Math.max(prev.answered || 0, placedCount),
      correctCount: prev.correctCount || 0,
      score: prev.score || 0,
      attempts: prev.attempts || 0,
    };
    sessionStorage.setItem(BT_KEY, JSON.stringify(data));
  } catch { /* ignore */ }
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

function loadState() {
  try { const r = sessionStorage.getItem(STATE_KEY); return r ? JSON.parse(r) : null; }
  catch { return null; }
}

function saveState(s) { sessionStorage.setItem(STATE_KEY, JSON.stringify(s)); }

function fmtTime(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }

/* ═══════════ COMPONENT ═══════════ */
export default function TroChoiLichSu() {
  const { t } = useTranslation();

  const ERAS = useMemo(() => [
    { id: "oc-eo", name: t("minigames.di_tich.eras.oc_eo.name"), period: t("minigames.di_tich.eras.oc_eo.period"), canh: 0 },
    { id: "khai-pha", name: t("minigames.di_tich.eras.khai_pha.name"), period: t("minigames.di_tich.eras.khai_pha.period"), canh: 1 },
    { id: "chong-phap-my", name: t("minigames.di_tich.eras.chong_phap_my.name"), period: t("minigames.di_tich.eras.chong_phap_my.period"), canh: 2 },
  ], [t]);

  const SITES = useMemo(() => [
    { id: "chua-hoi-son", name: t("minigames.di_tich.sites.chua_hoi_son"), era: "oc-eo", image: "/images/tro_choi/di_tich_lich_su/Di tích khảo cổ học chùa Hội Sơn.webp" },
    { id: "giong-ca-vo", name: t("minigames.di_tich.sites.giong_ca_vo"), era: "oc-eo", image: "/images/tro_choi/di_tich_lich_su/Di tích khảo cổ học Giồng Cá Vồ.webp" },
    { id: "bung-bac", name: t("minigames.di_tich.sites.bung_bac"), era: "oc-eo", image: "/images/tro_choi/di_tich_lich_su/Di tích khảo cổ học Bưng Bạc.webp" },
    { id: "dinh-thang-tam", name: t("minigames.di_tich.sites.dinh_thang_tam"), era: "khai-pha", image: "/images/tro_choi/di_tich_lich_su/ĐÌNH THẦN THẮNG TAM.webp" },
    { id: "chua-long-ban", name: t("minigames.di_tich.sites.chua_long_ban"), era: "khai-pha", image: "/images/tro_choi/di_tich_lich_su/CHÙA LONG BÀN.webp" },
    { id: "nha-luu-niem", name: t("minigames.di_tich.sites.nha_luu_niem"), era: "chong-phap-my", image: "/images/tro_choi/di_tich_lich_su/NHÀ LƯU NIỆM CHỦ TỊCH HỒ CHÍ MINH.webp" },
    { id: "chien-khu", name: t("minigames.di_tich.sites.chien_khu"), era: "chong-phap-my", image: "/images/tro_choi/di_tich_lich_su/DI TÍCH LỊCH SỬ CHIẾN KHU THUẬN AN HÒA.webp" },
    { id: "dia-dao", name: t("minigames.di_tich.sites.dia_dao"), era: "chong-phap-my", image: "/images/tro_choi/di_tich_lich_su/ĐỊA ĐẠO KIM LONG.webp" },
    { id: "can-cu", name: t("minigames.di_tich.sites.can_cu"), era: "chong-phap-my", image: "/images/tro_choi/di_tich_lich_su/CĂN CỨ MINH ĐẠM.webp" },
  ], [t]);
  const saved = useRef(loadState()).current;

  const [order, setOrder] = useState(() => saved?.order || shuffle(SITES.map((_, i) => i)));
  const [placements, setPlacements] = useState(() => saved?.placements || {});
  const [selected, setSelected] = useState(null);
  const [phase, setPhase] = useState(() => saved?.phase || "playing");
  const [resultMap, setResultMap] = useState(() => saved?.resultMap || null);
  const [timer, setTimer] = useState(() => saved?.timer || 0);
  const [finalTime, setFinalTime] = useState(() => saved?.finalTime || null);
  const timerRef = useRef(null);

  const [dialog, setDialog] = useState({ open: false, type: "", title: "", message: "", action: "" });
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
    if (phase !== "done") {
      playBGM();
    } else {
      stopBGM();
    }
  }, [phase, playBGM, stopBGM]);

  useEffect(() => {
    return () => stopBGM();
  }, [stopBGM]);

  const [dragging, setDragging] = useState(null);
  const [dragGhost, setDragGhost] = useState(null);
  const suppressClickRef = useRef(false);
  const dragStateRef = useRef(null);
  const placementsRef = useRef(placements);

  /* Derived */
  const placedCount = Object.keys(placements).length;
  const allPlaced = placedCount === TOTAL;
  const poolSites = order.map((i) => SITES[i]).filter((s) => !(s.id in placements));
  const correctCount = resultMap ? Object.values(resultMap).filter(Boolean).length : 0;

  /* Timer */
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  /* Save state */
  useEffect(() => {
    saveState({ order, placements, phase, resultMap, timer, finalTime });
  }, [order, placements, phase, resultMap, timer, finalTime]);

  useEffect(() => {
    placementsRef.current = placements;
  }, [placements]);

  /* ── Handlers ── */
  const handleSelectCard = useCallback(
    (siteId) => {
      if (phase !== "playing") return;
      setSelected((prev) => (prev === siteId ? null : siteId));
    },
    [phase]
  );

  const handlePlaceInEra = useCallback(
    (eraId) => {
      if (phase !== "playing" || !selected) return;
      setPlacements((prev) => {
        const next = { ...prev, [selected]: eraId };
        syncPartialProgress(Object.keys(next).length);
        return next;
      });
      setSelected(null);
    },
    [phase, selected]
  );

  const handleRemoveFromEra = useCallback(
    (siteId) => {
      if (phase !== "playing") return;
      setPlacements((prev) => {
        const next = { ...prev };
        delete next[siteId];
        return next;
      });
    },
    [phase]
  );

  const handlePointerDown = useCallback(
    (e, siteId) => {
      if (phase !== "playing") return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest(".xl-bo")) return;
      suppressClickRef.current = false;
      dragStateRef.current = {
        siteId,
        startX: e.clientX,
        startY: e.clientY,
        started: false,
        originEra: placementsRef.current[siteId] || null,
      };
    },
    [phase]
  );

  useEffect(() => {
    const handlePointerMove = (e) => {
      const ds = dragStateRef.current;
      if (!ds) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (!ds.started) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        ds.started = true;
        suppressClickRef.current = true;
        setDragging(ds.siteId);
        setDragGhost({ id: ds.siteId, x: e.clientX, y: e.clientY });
        setSelected(null);
      }
      if (e.cancelable) e.preventDefault();
      setDragGhost((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : prev));
    };

    const handlePointerUp = (e) => {
      const ds = dragStateRef.current;
      if (!ds) return;
      dragStateRef.current = null;
      if (!ds.started) return;
      const pointEl = document.elementFromPoint(e.clientX, e.clientY);
      const eraEl = pointEl?.closest?.("[data-era-id]");
      const eraId = eraEl?.dataset?.eraId || null;
      if (phase === "playing" && eraId) {
        setPlacements((prev) => {
          const next = { ...prev, [ds.siteId]: eraId };
          syncPartialProgress(Object.keys(next).length);
          return next;
        });
      }
      setDragging(null);
      setDragGhost(null);
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    };

    document.addEventListener("pointermove", handlePointerMove, { passive: false });
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerUp);
    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [phase]);


  const handleCheck = useCallback(() => {
    if (!allPlaced) return;
    const map = {};
    SITES.forEach((site) => {
      map[site.id] = placements[site.id] === site.era;
    });
    setResultMap(map);
    setFinalTime(timer);
    if (timerRef.current) clearInterval(timerRef.current);
    const correct = Object.values(map).filter(Boolean).length;
    incrementAttempts();
    reportGameResult("di_tich", correct);
    syncProgress(correct);
    setPhase("results");
  }, [allPlaced, placements, timer]);

  const handleFinish = useCallback(() => {

    stopBGM();
    playAudio("finish");
    setPhase("done");
    setJustFinished(true);
  }, [stopBGM]);

  const doRestart = useCallback(() => {
    setPlacements({});
    setSelected(null);
    setPhase("playing");
    setResultMap(null);
    setTimer(0);
    setFinalTime(null);
    setOrder(shuffle(SITES.map((_, i) => i)));
    sessionStorage.removeItem(STATE_KEY);
    playBGM();
  }, [playBGM]);

  const handleRestart = useCallback(() => {
    const attempts = getAttempts();
    if (attempts >= MAX_ATTEMPTS) {
      setDialog({ open: true, type: "alert", title: t("minigames.di_tich.error_max_title"), message: t("minigames.di_tich.error_max_attempts"), action: "" });
      return;
    }
    setDialog({
      open: true,
      type: "confirm",
      title: t("minigames.di_tich.dialog_restart_title"),
      message: t("minigames.di_tich.dialog_restart_desc", { count: MAX_ATTEMPTS - attempts - 1 }),
      action: "restart",
    });
  }, []);

  const closeDialog = useCallback(() => setDialog((d) => ({ ...d, open: false })), []);

  const confirmDialog = useCallback(() => {
    if (dialog.action === "restart") doRestart();
    closeDialog();
  }, [dialog, doRestart, closeDialog]);

  const hopThoai = (
    <HopThoai
      mo={dialog.open}
      tieuDe={dialog.title}
      loi={dialog.message}
      huy={dialog.type === "confirm" ? t("minigames.di_tich.dialog_btn_cancel") : null}
      dongY={
        dialog.type === "confirm"
          ? { nhan: t("minigames.di_tich.dialog_btn_start"), lam: confirmDialog }
          : { nhan: t("minigames.di_tich.dialog_btn_ok"), lam: closeDialog }
      }
      dong={closeDialog}
    />
  );

  if (phase === "done") {
    const attemptsLeft = MAX_ATTEMPTS - getAttempts();

    return (
      <KetQua
        ma="di-tich-lich-su"
        tieuDe={`${t("minigames.di_tich.done_title")} <span>${t("minigames.di_tich.done_highlight")}</span>`}
        loi={t("minigames.di_tich.done_desc", { correct: correctCount, total: TOTAL })}
        diem={Math.round((correctCount / TOTAL) * 100)}
        sao={correctCount >= 8 ? 3 : correctCount >= 5 ? 2 : correctCount >= 3 ? 1 : 0}
        so={[[t("minigames.di_tich.stat_time"), fmtTime(finalTime || 0)]]}
        phaoHoa={justFinished ? () => fireConfetti(2) : null}
        choiLai={
          attemptsLeft > 0
            ? { nhan: t("minigames.di_tich.btn_play_again", { count: attemptsLeft }), lam: handleRestart }
            : { nhan: t("minigames.di_tich.error_max_title") }
        }
      >
        {hopThoai}
      </KetQua>
    );
  }

  const dangCho = (!!selected || !!dragging) && phase === "playing";
  const diTichKeo = dragGhost ? SITES.find((s) => s.id === dragGhost.id) : null;

  return (
    <KhungTroChoi
      ma="di-tich-lich-su"
      lop={dragging ? "xl-dang-keo" : ""}
      ten={t("minigames.di_tich.title")}
      phu={t("minigames.di_tich.subtitle")}
      so={[
        [t("minigames.common.time"), fmtTime(phase === "results" ? finalTime || 0 : timer)],
        phase === "results"
          ? [t("minigames.common.correct"), `${correctCount}/${TOTAL}`]
          : [t("minigames.common.placed"), `${placedCount}/${TOTAL}`],
      ]}
      onClick={() => playBGM()} /* trình duyệt chỉ cho phát nhạc sau lần bấm đầu tiên */
    >
      {/* Ba giai đoạn */}
      <section className={`xl-ba${dangCho ? " xl-cho" : ""}`}>
        {ERAS.map((era) => {
          const eraSites = SITES.filter((s) => placements[s.id] === era.id);

          return (
            <div key={era.id} className={`xl-thoi xl-${era.id}`} data-era-id={era.id} onClick={() => handlePlaceInEra(era.id)}>
              <div className="xl-canh"><CanhThoiKi so={era.canh} hien /></div>
              <h2>
                <button type="button" disabled={phase !== "playing"}>{era.name}</button>
              </h2>
              <p>{era.period}</p>

              <div className="xl-o">
                {eraSites.length === 0 && phase === "playing" && <p className="xl-trong">{t("minigames.di_tich.era_empty")}</p>}
                {eraSites.map((site) => {
                  const res = resultMap?.[site.id];
                  const correctEra = res === false ? ERAS.find((e) => e.id === site.era) : null;
                  return (
                    <div
                      key={site.id}
                      className={`xl-da-xep${dragging === site.id ? " xl-mo" : ""}${res === true ? " xl-dung" : ""}${res === false ? " xl-sai" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (phase === "playing" && !suppressClickRef.current) handleRemoveFromEra(site.id);
                      }}
                      onPointerDown={(e) => handlePointerDown(e, site.id)}
                    >
                      <img src={site.image} alt="" draggable="false" />
                      <span>
                        {site.name}
                        {correctEra ? <small>→ {correctEra.name}</small> : null}
                      </span>
                      {res === true && <i className="fas fa-check" aria-hidden="true"></i>}
                      {res === false && <i className="fas fa-xmark" aria-hidden="true"></i>}
                      {phase === "playing" && (
                        <button
                          type="button"
                          className="xl-bo"
                          aria-label={`${t("minigames.di_tich.remove_btn")}: ${site.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFromEra(site.id);
                          }}
                        >
                          <i className="fas fa-xmark" aria-hidden="true"></i>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Các di tích còn chờ xếp, xếp hết thì tới nút kiểm tra */}
      <section className="xl-kho">
        <div className="nd-khung">
          {poolSites.length > 0 && (
            <>
              <div className="xl-kho-dau">
                <h2>{t("minigames.di_tich.pool_label")} ({poolSites.length})</h2>
                <p>{dangCho ? t("minigames.di_tich.instruction_active") : t("minigames.di_tich.instruction_idle")}</p>
              </div>
              <div className="xl-the">
                {poolSites.map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    className={`${selected === site.id ? "xl-chon" : ""}${dragging === site.id ? " xl-mo" : ""}`}
                    aria-pressed={selected === site.id}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      handleSelectCard(site.id);
                    }}
                    onPointerDown={(e) => handlePointerDown(e, site.id)}
                  >
                    <img src={site.image} alt="" draggable="false" />
                    <b>{site.name}</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {phase === "playing" && allPlaced && (
            <button type="button" className="tg-nut" onClick={handleCheck}>
              {t("minigames.di_tich.btn_check")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          )}
          {phase === "results" && (
            <button type="button" className="tg-nut" onClick={handleFinish}>
              {t("minigames.di_tich.btn_finish")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          )}
        </div>
      </section>

      {diTichKeo && (
        <div className="xl-bong" style={{ left: dragGhost.x, top: dragGhost.y }} aria-hidden="true">
          <img src={diTichKeo.image} alt="" draggable="false" />
          <b>{diTichKeo.name}</b>
        </div>
      )}

      {hopThoai}
    </KhungTroChoi>
  );
}
