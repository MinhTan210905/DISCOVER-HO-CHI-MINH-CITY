// Đêm hội: đèn lồng, pháo hoa và đoàn múa rồng
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const THAN = 'M1390 300C1330 120 1210 120 1140 220S960 330 890 220 710 110 640 210 460 310 400 205Q366 148 300 152';
// [x của cây sào, y nơi sào chạm thân rồng, dáng người]
const NGUOI_MUA = [[1340, 205, 'nam'], [1210, 162, 'nu'], [1080, 278, 'nam'], [960, 287, 'nam'], [830, 158, 'nu'], [700, 154, 'nam'], [570, 273, 'nam'], [440, 255, 'nu']];
const DEN_LONG = [[80, 70, '#ff9d4d'], [226, 104, '#e5463b'], [372, 88, '#ffd04d'], [520, 46, '#e5463b'], [666, 28, '#ff9d4d'], [812, 44, '#ffd04d'], [960, 82, '#e5463b'], [1106, 102, '#ff9d4d'], [1252, 78, '#ffd04d'], [1392, 34, '#e5463b']];

const PhaoHoa = ({ x, y, r, mau }) => (
  <g className="lh-phao" stroke={mau} strokeWidth="4" strokeLinecap="round">
    {Array.from({ length: 14 }, (_, i) => {
      const g = (i / 14) * Math.PI * 2;
      const [c, s] = [Math.cos(g), Math.sin(g)];
      return <path key={i} d={`M${x + c * r * 0.34} ${y + s * r * 0.34}L${x + c * r * (i % 2 ? 0.8 : 1)} ${y + s * r * (i % 2 ? 0.8 : 1)}`} />;
    })}
  </g>
);

export default function MuaRong() {
  return (
    <svg className="lh-rong" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1440" height="520" fill="#101c4a" />
      <PhaoHoa x={150} y={236} r={92} mau="#ff9d4d" />
      <PhaoHoa x={1010} y={176} r={66} mau="#7fd1e8" />
      <PhaoHoa x={520} y={158} r={54} mau="#ff8fb1" />
      <PhaoHoa x={1330} y={196} r={74} mau="#ffd04d" />

      <path d="M-10 26Q220 130 440 54T880 32t320 44 260-70" stroke="#5a6aa8" strokeWidth="3" fill="none" />
      {DEN_LONG.map(([x, y, mau]) => (
        <g key={x} className="lh-den" style={{ transformOrigin: `${x}px ${y}px` }}>
          <path d={`M${x} ${y - 14}v16`} stroke="#5a6aa8" strokeWidth="3" />
          <ellipse cx={x} cy={y + 24} rx="26" ry="23" fill={mau} />
          <path d={`M${x} ${y + 1}v46M${x - 13} ${y + 4}q-9 20 0 40M${x + 13} ${y + 4}q9 20 0 40`} stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" fill="none" />
          <path d={`M${x - 11} ${y + 1}h22M${x - 11} ${y + 47}h22`} stroke="#8a1420" strokeWidth="5" strokeLinecap="round" />
          <path d={`M${x} ${y + 50}v20`} stroke={mau} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}

      <rect y="496" width="1440" height="24" fill="#04122a" />
      {NGUOI_MUA.map(([x, y]) => <path key={x} d={`M${x} ${y + 60}V430`} stroke="#d9a65c" strokeWidth="8" strokeLinecap="round" />)}
      <path d="M262 210V430" stroke="#d9a65c" strokeWidth="9" strokeLinecap="round" />
      <path d="M96 330V440" stroke="#d9a65c" strokeWidth="7" strokeLinecap="round" />

      <g className="lh-than" transform="translate(0 40)">
        {/* vây lưng */}
        <path d={THAN} stroke="#ff9d4d" strokeWidth="86" strokeDasharray="13 17" fill="none" />
        <path d={THAN} stroke="#d8352c" strokeWidth="62" strokeLinecap="round" fill="none" />
        <path d={THAN} stroke="#ffd04d" strokeWidth="62" strokeDasharray="5 27" fill="none" />
        <path d={THAN} stroke="#d8352c" strokeWidth="20" fill="none" />
        <path d="M1390 300q44-14 56-56 6 50-20 74 30-4 44-24-12 60-78 44z" fill="#ff9d4d" />
        {/* đầu rồng */}
        <g transform="translate(176 66)">
          <path d="M124 26q14-54 58-66-10 34 2 66zM96 22q-4-50 22-78 6 40 20 66z" fill="#ffd04d" />
          <path d="M66 30q50-34 104 2 34 30 14 78-22 40-78 34l-62-12q-20-4-18-24L-4 92q-16-10-6-28 26-2 38 4 14-22 38-38z" fill="#d8352c" />
          <path d="M-2 96l44 8 52 14-8 16-60 4q-26-12-28-42z" fill="#7c1c1c" />
          <path d="M8 98l8 16 9-13zM32 102l8 15 9-12zM58 108l7 14 9-10z" fill="#fff" />
          <path d="M-10 64q-14-20 8-32 20 6 18 32z" fill="#ff9d4d" />
          <circle cx="84" cy="54" r="19" fill="#fff" />
          <circle cx="79" cy="56" r="9" fill="#04122a" />
          <path d="M58 34q24-20 50 0" stroke="#ffd04d" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M164 30q34 10 30 38 22 12 10 42 8 26-18 40-6-24-26-24 24-46 4-96z" fill="#ffd04d" />
          <path d="M30 138q-6 30-32 36M52 144q0 32-20 46M76 146q8 26-6 46" stroke="#ffd04d" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M-6 74q-40 6-58-22" stroke="#ffd04d" strokeWidth="7" strokeLinecap="round" fill="none" />
        </g>
      </g>
      {/* quả châu */}
      <g className="lh-chau">
        <circle cx="96" cy="306" r="44" fill="#ffd04d" opacity="0.3" />
        <circle cx="96" cy="306" r="27" fill="#ffd04d" />
        <path d="M82 300q14-16 28 0-14 20-28 0z" fill="#fff3c4" />
      </g>

      <Nguoi dang="nu" x={96} y={498} k={1.55} ao={0} chan="#fff" />
      <Nguoi dang="nam" x={262} y={498} k={1.6} ao={1} da={1} chan="#d8352c" />
      {NGUOI_MUA.map(([x, , dang], i) => <Nguoi key={x} dang={dang} x={x} y={498} k={1.6} ao={1} da={i % 3} chan="#d8352c" />)}
    </svg>
  );
}
