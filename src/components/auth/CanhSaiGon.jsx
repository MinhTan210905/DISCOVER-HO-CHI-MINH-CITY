import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchWeather } from '../../services/weatherService';
import './CanhSaiGon.css';

// Nền của trang đăng nhập và trang quản lí: bờ sông Sài Gòn, vẽ bằng SVG nên không phải tải ảnh nào.
// Trời đổi theo hai thứ: giờ trên máy người xem (ban ngày, hoàng hôn, ban đêm) và thời tiết thật ở TP.HCM.
// Màu của từng buổi, từng kiểu trời nằm trong CanhSaiGon.css.

const GROUND = 430; // chân các tòa nhà, phía dưới là mặt sông

// [vị trí ngang, bề rộng, chiều cao]
const FAR = [
  [-20, 70, 150], [56, 44, 190], [108, 62, 138], [178, 40, 176], [226, 70, 120], [304, 46, 168],
  [358, 60, 146], [426, 40, 196], [474, 66, 158], [548, 44, 186], [600, 62, 140], [670, 48, 202],
  [726, 66, 162], [800, 40, 184], [848, 60, 148], [916, 48, 200], [972, 60, 150], [1040, 44, 178],
  [1092, 66, 132], [1166, 46, 172], [1220, 62, 146], [1290, 42, 188], [1340, 60, 154], [1408, 60, 176],
];
const MIDDLE = [
  [-14, 50, 96], [40, 40, 128], [150, 46, 142], [204, 58, 100], [330, 48, 150], [386, 56, 108],
  [556, 52, 124], [614, 42, 164], [664, 60, 112], [732, 46, 150], [786, 58, 118], [852, 44, 158],
  [904, 58, 110], [1118, 46, 138], [1172, 58, 104], [1338, 48, 132], [1394, 60, 106],
];
// Landmark 81 là một bó tháp cao dần về giữa
const LANDMARK = [[0, 17, 135], [17, 16, 197], [33, 16, 248], [49, 22, 300], [71, 16, 273], [87, 16, 219], [103, 17, 162]];

const blocks = (list, x0 = 0) => list.map(([x, w, h]) => `M${x0 + x} ${GROUND}v${-h}h${w}v${h}z`).join('');

// Cửa sổ xếp theo lưới, bỏ bớt theo một quy luật cố định để không bị đều tăm tắp
function windows(list, { x0 = 0, gapX = 12, gapY = 15, skip = 3 }) {
  let d = '';
  list.forEach(([x, w, h], n) => {
    for (let row = 0, y = GROUND - h + 11; y < GROUND - 24; row += 1, y += gapY) {
      for (let col = 0, wx = x0 + x + 6; wx + 5 <= x0 + x + w - 4; col += 1, wx += gapX) {
        if ((n * 5 + row * 7 + col * 3) % skip === 0) d += `M${wx} ${y}h5v7h-5z`;
      }
    }
  });
  return d;
}

const arch = (x, w, h) => `M${x} 0v${w / 2 - h}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`;
const wave = (y, step) => `M-40 ${y}${`q${step / 4} -5 ${step / 2} 0t${step / 2} 0`.repeat(Math.ceil(1520 / step))}`;

const FAR_PATH = blocks(FAR);
const MIDDLE_PATH = blocks(MIDDLE);
const MIDDLE_WINDOWS = windows(MIDDLE, {});
const LANDMARK_WINDOWS = windows(LANDMARK, { gapX: 9, gapY: 13, skip: 2 });
const STARS = [[70, -210], [190, -120], [310, -250], [415, -60], [452, -190], [985, -230], [1070, -110], [1130, -260], [1235, -170], [1330, -240], [1395, -90], [120, -20], [260, 10], [1020, 20]];
const TREES = [[6, 15], [28, 11], [156, 12], [172, 16], [478, 14], [502, 18], [528, 12], [580, 16], [640, 13], [700, 17], [760, 12], [820, 16], [880, 13], [936, 17], [964, 12], [1132, 15], [1156, 11]];
// Vệt nắng (ban đêm là vệt trăng) trên mặt nước, ngay dưới mặt trời
const GLINT = [[92, 14], [70, 24], [100, 34], [54, 46], [80, 57], [38, 69]]
  .map(([w, y]) => `M${1170 - w / 2} ${GROUND + y}h${w}`)
  .join('');

const CLOUD = 'M0 0h136a23 23 0 0 0 2 -46a42 42 0 0 0 -78 -14a30 30 0 0 0 -46 20a20 20 0 0 0 -14 40z';
// Mây kéo kín trời khi nhiều mây hoặc mưa: [vị trí ngang, vị trí dọc, cỡ]. Ba đám cuối chỉ điện thoại màn hình cao mới thấy.
const CLOUD_BANK = [
  [-90, -262, 2.6], [150, -214, 1.9], [420, -270, 2.7], [760, -222, 2.0], [1010, -268, 2.7], [1300, -218, 2.0],
  [60, -96, 1.4], [470, -118, 1.2], [830, -84, 1.5], [1190, -58, 1.2],
  [330, -430, 2.6], [700, -500, 2.8], [500, -690, 2.6],
];

// Kiểu trời server trả về ứng với lớp CSS nào. Ít mây hoặc chưa có số liệu thì giữ cảnh gốc.
const SKY_CLASS = { clear: ' sg-quang', cloudy: ' sg-may', rain: ' sg-mua', storm: ' sg-mua sg-giong' };

const REFRESH_MS = 10 * 60 * 1000;
let lastWeather = null; // nhớ lại để lúc chuyển từ trang đăng nhập sang trang quản lí nền không chớp

function buoiTrongNgay(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 16) return 'sang';
  if (hour >= 16 && hour < 19) return 'chieu';
  return 'dem';
}

function ChoBenThanh() {
  const doors = [10, 36, 62, 88, 196, 222, 248, 274].map((x) => arch(x, 16, 28)).join('');
  return (
    <g className="sg-cho" transform={`translate(176 ${GROUND})`}>
      <path className="sg-wall" d="M0 0V-48H300V0zM116 0V-108H184V0z" />
      <path className="sg-roof" d="M-10 -46L14 -78H116V-46zM310 -46L286 -78H184V-46zM108 -106L122 -126H178L192 -106zM132 -126L150 -146L168 -126z" />
      <path className="sg-line" d="M116 -56H184M116 -100H184" />
      <circle className="sg-clock" cx="150" cy="-78" r="14" />
      <path className="sg-hand" d="M150 -78V-87M150 -78L156 -74" />
      <path className="sg-door" d={doors + arch(132, 36, 46)} />
    </g>
  );
}

function NhaThoDucBa() {
  return (
    <g className="sg-nhatho" transform={`translate(38 ${GROUND})`}>
      <path className="sg-brick" d="M0 0V-108H32V0zM78 0V-108H110V0zM32 0V-74L55 -100L78 -74V0z" />
      <path className="sg-spire" d="M-2 -108L16 -172L34 -108zM76 -108L94 -172L112 -108z" />
      <path className="sg-spire" d="M15 -186h2v5h4v2h-4v8h-2v-8h-4v-2h4zM93 -186h2v5h4v2h-4v8h-2v-8h-4v-2h4z" />
      <circle className="sg-door" cx="55" cy="-62" r="9" />
      <path className="sg-door" d={arch(43, 24, 36) + arch(9, 14, 24) + arch(87, 14, 24)} />
      <path className="sg-door" d="M11 -52v-26a5 5 0 0 1 10 0v26zM89 -52v-26a5 5 0 0 1 10 0v26z" />
    </g>
  );
}

function CauBaSon() {
  // Dây văng nối từ trụ nghiêng xuống mặt cầu ở hai phía
  const cables = Array.from({ length: 10 }, (_, i) => {
    const x = 1233 + i * 6;
    const y = GROUND - 262 + i * 21;
    return `M${x} ${y}L${1034 + i * 19} ${GROUND - 24}M${x} ${y}L${1500 - i * 20} ${GROUND - 26}`;
  }).join('');
  return (
    <g className="sg-cau">
      <path className="sg-cable" d={cables} />
      <path className="sg-pier" d={`M1282 ${GROUND + 22}h46l6 12h-58z`} />
      <path className="sg-pylon" d={`M1291 ${GROUND + 26}L1226 ${GROUND - 272}h11L1319 ${GROUND + 26}z`} />
      <path className="sg-pylon" d={`M990 ${GROUND + 6}C1120 ${GROUND - 30} 1330 ${GROUND - 34} 1500 ${GROUND - 26}v11C1330 ${GROUND - 23} 1130 ${GROUND - 18} 1010 ${GROUND + 6}z`} />
    </g>
  );
}

// Tàu nằm ở thẻ svg riêng, để lúc tàu chạy trình duyệt chỉ dời một hình nhỏ chứ không vẽ lại cả cảnh
function TauBuyt() {
  return (
    <svg className="sg-tau" viewBox="0 -24 150 46" focusable="false">
      <path className="sg-boat" d="M0 0H150L136 22H16z" />
      <path className="sg-cabin" d="M14 0V-24H104L122 0z" />
      <path className="sg-glass" d="M22 -18h16v11h-16zM44 -18h16v11h-16zM66 -18h16v11h-16zM88 -18h14l8 11h-22z" />
      <path className="sg-stripe" d="M4 6H146L143 11H8z" />
    </svg>
  );
}

const Dieu = ({ className, x, y }) => (
  <g className={`sg-dieu ${className}`} transform={`translate(${x} ${y})`}>
    <path className="sg-string" d="M0 30q14 18 -4 38t6 40q12 18 -6 40" />
    <path d="M0 -34L22 0L0 30L-22 0z" />
    <path className="sg-rib" d="M0 -34V30M-22 0H22" />
  </g>
);

export function Canh({ buoi, condition }) {
  return (
    <div className={`sg-canh sg-${buoi}${SKY_CLASS[condition] ?? ''}`} aria-hidden="true">
      <svg className="sg-bo-song" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" focusable="false">
        <g className="sg-stars">{STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r={x % 4 ? 1.6 : 2.4} />)}</g>
        <circle className="sg-sun" cx="1170" cy="96" r="66" />
        <g className="sg-cloud">
          <path d="M104 -120h136a23 23 0 0 0 2 -46a42 42 0 0 0 -78 -14a30 30 0 0 0 -46 20a20 20 0 0 0 -14 40z" />
          <path d="M1142 -190h160a22 22 0 0 0 2 -44a38 38 0 0 0 -70 -18a34 34 0 0 0 -58 14a24 24 0 0 0 -34 48z" />
          <path d="M344 26h92a17 17 0 0 0 1 -34a30 30 0 0 0 -56 -9a21 21 0 0 0 -37 43z" />
        </g>
        <g className="sg-cloud sg-cloud-bank">
          {CLOUD_BANK.map(([x, y, size]) => <path key={`${x} ${y}`} d={CLOUD} transform={`translate(${x} ${y}) scale(${size})`} />)}
        </g>
        <path className="sg-chop" d="M742 -190l-40 96h30l-46 104h32l-66 138" />
        <Dieu className="sg-dieu-1" x={330} y={-150} />
        <Dieu className="sg-dieu-2" x={1064} y={-60} />

        <path className="sg-far" d={FAR_PATH} />
        <path className="sg-middle" d={MIDDLE_PATH} />
        <path className="sg-windows" d={MIDDLE_WINDOWS} />

        <g className="sg-bitexco" transform={`translate(474 ${GROUND})`}>
          <path className="sg-tower" d="M0 0C-4 -108 6 -219 33 -286C56 -240 72 -140 72 0z" />
          <path className="sg-tower-edge" d="M50 -204h40a5 5 0 0 1 0 10H53z" />
          <path className="sg-floor" d="M3 -40H70M1 -70H69M2 -100H66M4 -130H63M8 -160H59M12 -190H54M18 -220H48M24 -250H42" />
        </g>
        <g className="sg-landmark" transform="translate(988 0)">
          <path className="sg-tower" d={blocks(LANDMARK)} />
          <path className="sg-tower-edge" d={`M71 ${GROUND}v-273h16v273zM103 ${GROUND}v-162h17v162zM58 ${GROUND - 300}v-34h4v34z`} />
          <path className="sg-windows" d={LANDMARK_WINDOWS} />
        </g>

        <NhaThoDucBa />
        <ChoBenThanh />

        <path className="sg-trunk" d={TREES.map(([x, r]) => `M${x - 1.5} ${GROUND}v${-r * 1.6}h3v${r * 1.6}z`).join('')} />
        <g className="sg-tree">{TREES.map(([x, r]) => <circle key={x} cx={x} cy={GROUND - r * 1.7} r={r} />)}</g>

        <rect className="sg-water" x="-40" y={GROUND} width="1520" height="140" />
        <rect className="sg-quay" x="-40" y={GROUND - 2} width="1520" height="9" />
        <path className="sg-glint" d={GLINT} />
        <path className="sg-wave" d={wave(GROUND + 36, 90) + wave(GROUND + 66, 130)} />
        <CauBaSon />
        <path className="sg-wave" d={wave(GROUND + 94, 110) + wave(GROUND + 116, 160)} />
        <rect className="sg-mist" x="-40" y="-1400" width="1520" height="1970" />
      </svg>
      <TauBuyt />
      <div className="sg-hat-mua" />
    </div>
  );
}

function CanhSaiGon() {
  const { t } = useTranslation();
  const [buoi, setBuoi] = useState(() => buoiTrongNgay());
  const [weather, setWeather] = useState(lastWeather);

  useEffect(() => {
    let active = true;
    const update = () => {
      if (document.hidden) return;
      setBuoi(buoiTrongNgay());
      fetchWeather()
        .then((result) => {
          lastWeather = result;
          if (active) setWeather(result);
        })
        .catch(() => {}); // không hỏi được thời tiết thì nền cứ theo giờ như cũ
    };

    update();
    const timer = setInterval(update, REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <>
      <Canh buoi={buoi} condition={weather?.condition} />
      {weather ? (
        <p className="sg-nguon">
          {t('weather.now', { condition: t(`weather.${weather.condition}`), temperature: weather.temperature })}{' '}
          {t('weather.source')}{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" title="Weather data by Open-Meteo.com (CC BY 4.0)">
            Open-Meteo.com
          </a>
        </p>
      ) : null}
    </>
  );
}

// Gõ vào ô đăng nhập không làm cảnh phải vẽ lại
export default memo(CanhSaiGon);
