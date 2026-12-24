// Bàn cờ chín chặng ở đầu trang Trò chơi ôn tập. Mỗi chặng là một trò chơi,
// bên cạnh là hình gợi nhớ bài học của chặng đó.
import { Link } from 'react-router-dom';
import { NguoiTrongCanh as Nguoi, DANG_NGUOI, DA } from '../../components/noidung/HinhNguoi';

const RONG = 1440;
const CAO = 560;
const DUONG =
  'M-30 506C160 466 300 541 470 511S780 486 930 516 1230 526 1320 466 1360 296 1230 291 1000 326 850 311 600 256 450 266 240 311 130 286';

// Chín chặng cách đều nhau trên con đường ở trên
const CHANG = [[159, 497], [457, 513], [753, 492], [1046, 529], [1330, 459], [1204, 291], [907, 314], [613, 274], [317, 284]];
const DICH = [130, 286];

const CuaSo = ({ x, y, cot, hang, mau = '#cfeefb' }) =>
  Array.from({ length: cot * hang }, (_, i) => (
    <rect key={i} x={x + (i % cot) * 13} y={y + Math.floor(i / cot) * 18} width="7" height="10" fill={mau} />
  ));

const Cay = ({ x, y, k = 1, mau = '#3a9a50' }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-5 0v-34H5V0z" fill="#7b4a2b" />
    <circle cy="-52" r="27" fill={mau} />
    <circle cx="17" cy="-38" r="17" fill={mau} />
  </g>
);

const NenXa = () => (
  <>
    {/* thành phố phía xa */}
    <path
      d="M0 330V150h46v-34h40v62h34v-40h44v26h30V96h12V66h12v30h14v70h40v-30h50v44h36v-60h42v40h60v-26h36v40h52v-66h30v44h44v24h58v-44h40v-30h34v60h52v-28h46v40h42V84l24-40 24 40v96h40v-36h54v26h46v-46h40v60h46v-34h42v20h46v160z"
      fill="#a5dbf1"
    />
    <path d="M0 236q200-60 420-26t430-14 590 10v354H0z" fill="#9ad97c" />
    <path d="M0 356q260-46 560-8t880-22v234H0z" fill="#86cd69" />
  </>
);

const Song = () => (
  <>
    <path d="M1156 208q-116 52-76 112t-60 120-10 130h150q-40-70 26-130t10-126 -30-106z" fill="#3fb4d8" />
    <path d="M1084 272q-14 22-2 46M1060 402q-30 40-18 84M1130 372q-16 26-34 40" stroke="#8fdcf0" strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M632 214q-26 52-86 92t20 130-26 126h112q-24-60 6-126t-20-124 8-98z" fill="#3fb4d8" />
    <path d="M610 262q-8 28-28 48M596 388q14 36 0 70" stroke="#8fdcf0" strokeWidth="7" strokeLinecap="round" fill="none" />
  </>
);

/* ── Hình của từng chặng, chân đặt ở gốc tọa độ ── */
const ViTri = () => (
  <g>
    <ellipse rx="42" ry="10" fill="#6fb757" />
    <path className="bt-nhun" d="M0-2q-54-66-54-106a54 54 0 0 1 108 0q0 40-54 106z" fill="#e5463b" />
    <circle className="bt-nhun" cy="-108" r="23" fill="#fff" />
  </g>
);
const KinhTe = () => (
  <g>
    <path d="M-92 0v-92h46V0z" fill="#2f8fd0" /><CuaSo x={-84} y={-82} cot={3} hang={4} />
    <path d="M-42 0v-116q3-40 28-60 25 22 26 60V0z" fill="#1d5fa8" /><CuaSo x={-30} y={-112} cot={3} hang={6} />
    <path d="M18 0v-74h54V0z" fill="#2f8fd0" /><CuaSo x={26} y={-64} cot={3} hang={3} />
    <path d="M92 0v-142M40-142h84M92-142l-30 0M92-162l-46 20M92-162l28 20M92-162v20" stroke="#ff9d4d" strokeWidth="6" fill="none" />
    <path d="M56-142v32" stroke="#4b5a6a" strokeWidth="3" /><path d="M46-110h20v16H46z" fill="#e5463b" />
  </g>
);
const TuNhien = () => (
  <g>
    {[[-52, 0.9], [44, 1.05]].map(([x, k]) => (
      <g key={x} transform={`translate(${x} 0) scale(${k})`}>
        <path d="M-26 0q6-34 24-46M26 0Q18-36 2-46M-10 0q2-30 8-46M12 0Q8-30 2-46M0-40v-34" stroke="#8a5a34" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cy="-94" r="32" fill="#1f7a4a" /><circle cx="-26" cy="-78" r="20" fill="#2f8f5b" /><circle cx="26" cy="-80" r="22" fill="#2f8f5b" />
      </g>
    ))}
    <path className="bt-nhun" d="M-18-132q12-14 24-2 12-12 26 0-14-4-26 8-10-12-24-6z" fill="#fff" />
  </g>
);
const DanCu = () => (
  <g>
    <path d="M-84 0v-66h92V0z" fill="#fff3dc" /><path d="M-98-62l60-48 60 48z" fill="#d8582f" /><path d="M-52 0v-38h26V0z" fill="#8a4b2a" />
    <path d="M-76-48h16v18h-16zM-18-48H-2v18h-16z" fill="#6fb7c9" />
    <Nguoi dang="nam" x={42} y={2} k={0.95} da={1} ao={2} chan="#20364f" />
    <Nguoi dang="nu" x={82} y={2} k={0.95} da={0} ao={6} chan="#7d2f52" />
  </g>
);
const DiTich = () => (
  <g>
    <path d="M-78 0v-64h24V0zM54 0v-64h24V0zM-34 0v-84h18V0zM16 0v-84h18V0z" fill="#fff0d2" />
    <path d="M-92-62q14-4 20-22h36q6 18 20 22zM16-62q14-4 20-22h36q6 18 20 22z" fill="#c4452c" />
    <path d="M-54-82q18-4 26-30h56q8 26 26 30z" fill="#d8582f" />
    <path d="M-30-112q-4-14-16-16 16-6 24 8h44q8-14 24-8-12 2-16 16z" fill="#8f2f1c" />
    <circle cy="-124" r="8" fill="#ffd04d" /><path d="M-92 0H92v8H-92z" fill="#d9c49a" />
  </g>
);
const NhanVat = () => (
  <g>
    <path d="M-40 0l6-40h68l6 40z" fill="#dfe5ea" /><path d="M-34-40h68v-9h-68z" fill="#b9c4cd" />
    <path d="M-20-48q-6-44 0-62 20-14 40 0 6 18 0 62z" fill="#c98a1b" />
    <path d="M18-104l24-22" stroke="#c98a1b" strokeWidth="11" strokeLinecap="round" />
    <circle cy="-126" r="15" fill="#e0a52e" /><path d="M-15-130q15-20 30 0z" fill="#a86f10" />
    <path d="M42-126V-164l34 11-34 12" fill="#e5463b" stroke="#a86f10" strokeWidth="3" />
  </g>
);
const AmThuc = () => (
  <g>
    <g className="bt-khoi" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none"><path d="M-24-102q-10-14 0-28t0-28M6-106q-10-14 0-28t0-28M34-102q-10-14 0-28" /></g>
    <path d="M58-140L22-70M78-130L34-68" stroke="#8a4b2a" strokeWidth="7" strokeLinecap="round" />
    <ellipse cy="-68" rx="74" ry="20" fill="#ffe08a" />
    <path d="M-46-70q14-12 28 0t28 0 28 0" stroke="#f29b2e" strokeWidth="7" strokeLinecap="round" fill="none" />
    <circle cx="-30" cy="-76" r="11" fill="#e5463b" /><path d="M10-82q14-10 26 2-14 8-26-2z" fill="#3aa86c" />
    <path d="M-76-68h152q-6 58-46 64h-60q-40-6-46-64z" fill="#fff" /><path d="M-72-48q72 20 144 0l-4 14q-68 18-136 0z" fill="#2f8fd0" />
    <path d="M-28-4h56v8h-56z" fill="#d5dde4" />
  </g>
);
const LangNghe = () => (
  <g>
    {[[-52, 0.86, '#c93027'], [52, 0.86, '#c93027'], [0, 1.1, '#e5463b']].map(([x, k, mau]) => (
      <g key={x} transform={`translate(${x} 0) scale(${k})`}>
        <path d="M-9 0l-39-72q48-44 96 0L9 0z" fill={mau} />
        <path d="M-6-6l-30-68M-2-6l-13-80M2-6l13-80M6-6l30-68" stroke="#8f1d22" strokeWidth="3" />
        <path d="M-12-20h24l-4 20H-8z" fill="#f0d79a" /><path d="M-14-26h28v8h-28z" fill="#ffd04d" />
      </g>
    ))}
  </g>
);
const LeHoi = () => (
  <g>
    <path d="M-86-124q86 34 172 0" stroke="#8a4b2a" strokeWidth="4" fill="none" />
    {[[-58, -112, '#e5463b'], [0, -106, '#ffd04d'], [58, -112, '#e5463b']].map(([x, y, mau]) => (
      <g key={x} transform={`translate(${x} ${y})`}><ellipse cy="16" rx="15" ry="18" fill={mau} /><path d="M-7-3H7v5H-7zM-6 32H6v5H-6zM0 37v12" stroke="#8a4b2a" strokeWidth="3" fill="#8a4b2a" /></g>
    ))}
    <path d="M-34 0l12-20M34 0L22-20" stroke="#8a4b2a" strokeWidth="8" strokeLinecap="round" />
    <path d="M-42-58q-10 26 0 48h84q10-22 0-48z" fill="#c93027" /><ellipse cy="-58" rx="42" ry="13" fill="#fff0d2" />
    <path d="M-45-34q45 14 90 0" stroke="#ffd04d" strokeWidth="6" fill="none" />
    <path d="M-26-86L-4-60M28-88L8-60" stroke="#f0d79a" strokeWidth="7" strokeLinecap="round" />
  </g>
);

// [hình, x, y, tỉ lệ]
const HINH = [
  [ViTri, 160, 446, 0.92], [KinhTe, 440, 452, 0.94], [TuNhien, 772, 440, 0.98], [DanCu, 968, 474, 0.98], [DiTich, 1226, 436, 0.8],
  [NhanVat, 1236, 236, 0.98], [AmThuc, 922, 262, 0.9], [LangNghe, 480, 226, 0.92], [LeHoi, 316, 236, 0.94],
];

/** Hình của chặng thứ `so` (0 đến 8), dùng lại ở màn kết quả */
export function HinhChang({ so }) {
  const [Hinh] = HINH[so];
  return <Hinh />;
}

export const Cup = () => (
  <g>
    <path d="M-26 0h52v-12h-52z" fill="#8a4b2a" /><path d="M-7-12v-22H7v22z" fill="#e0a52e" />
    <path d="M-34-96h68q2 62-34 64-36-2-34-64z" fill="#ffd04d" />
    <path d="M-33-86q-24-2-20 18t27 20M33-86q24-2 20 18T26-48" stroke="#ffd04d" strokeWidth="8" fill="none" />
    <path d="M0-84l6 12 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z" fill="#e5463b" />
  </g>
);

/** `cac` là chín trò theo thứ tự: { route, title, status, nhan } */
export default function BanDoTroChoi({ cac }) {
  const ke = cac.findIndex((g) => g.status !== 'completed');
  const [x, y] = ke < 0 ? DICH : CHANG[ke];
  const Em = DANG_NGUOI.hocSinh;

  return (
    <div className="bt-ban-do">
      <div>
        <svg viewBox={`0 0 ${RONG} ${CAO}`} aria-hidden="true">
          <NenXa />
          <Song />
          {[[60, 420, 1], [276, 420, 0.8], [600, 440, 0.7], [1410, 340, 0.8], [660, 420, 0.8], [740, 244, 0.7], [1040, 236, 0.7], [1390, 232, 0.8], [176, 238, 0.6]].map(([cx, cy, k]) => (
            <Cay key={`${cx}-${cy}`} x={cx} y={cy} k={k} />
          ))}
          <path d={DUONG} stroke="#d9c08a" strokeWidth="54" strokeLinecap="round" fill="none" />
          <path d={DUONG} stroke="#fbeecb" strokeWidth="44" strokeLinecap="round" fill="none" />
          <path d={DUONG} stroke="#e5cd98" strokeWidth="5" strokeLinecap="round" strokeDasharray="16 20" fill="none" />
          {HINH.map(([Hinh, hx, hy, k], i) => (
            <g key={i} transform={`translate(${hx} ${hy}) scale(${k})`}><Hinh /></g>
          ))}
          <g transform="translate(64 292)"><Cup /></g>
          {/* bạn nhỏ đứng ở chặng đang chờ */}
          <g transform={`translate(${x - 74} ${y - 92})`}>
            <g className="bt-nhun"><path d="M9 70h9v30H9zM22 70h9v30h-9z" fill="#2f4a8c" /><Em da={DA[0]} /></g>
          </g>
        </svg>
        {cac.map((g, i) => (
          <Link
            key={g.id}
            to={g.route}
            className={`bt-tram bt-tram-${g.status}${i === ke ? ' bt-tram-ke' : ''}`}
            style={{ left: `${(CHANG[i][0] / RONG) * 100}%`, top: `${(CHANG[i][1] / CAO) * 100}%` }}
            aria-label={`${i + 1}. ${g.title}, ${g.nhan}`}
          >
            {g.status === 'completed' ? <i className="fas fa-check" aria-hidden="true"></i> : i + 1}
            <span aria-hidden="true">{g.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
