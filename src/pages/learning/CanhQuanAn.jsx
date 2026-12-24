// Quán Ăn Hạnh Phúc: mặt tiền quán ở màn mở đầu và gian bếp phía sau các màn chơi.
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const MaiHien = ({ x, y, rong, cao = 74, so }) => {
  const w = rong / so;
  return Array.from({ length: so }, (_, i) => (
    <path key={i} d={`M${x + i * w} ${y}h${w}v${cao}q-${w / 2} ${w * 0.62} -${w} 0z`} fill={i % 2 ? '#fff' : '#e5463b'} />
  ));
};

const ChauCay = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0-44q-46-20-40-74 40 12 44 62Q6-118 50-126 60-68 8-44z" fill="#2f8f5b" />
    <path d="M-26-48h56l-8 48h-40z" fill="#e8772e" />
  </g>
);

const BanGhe = ({ x, mau }) => (
  <g transform={`translate(${x} 596)`}>
    <path d="M-58 0l10-76h96l10 76" stroke="#0b2a5b" strokeWidth="7" fill="none" />
    <path d="M-70-88H70v14H-70z" fill={mau} />
    <path d="M-38-88q0-30 26-30t26 30zM22-88v-24h22v24z" fill="#fff" />
    <path d="M-34-100h44" stroke="#e5463b" strokeWidth="6" />
  </g>
);

/** Mặt tiền quán, chỗ trống bên phải để đầu bếp đứng */
export function MatTienQuan({ ten }) {
  return (
    <svg className="qa-pho" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 596V430h90v-54h84v70h70v-96h112v80h70v-104h96v90h100v170z" fill="#3b8cc9" />
      <path d="M0 596V500h140v-34h110v60h96v70z" fill="#5aa6dc" />
      {[[108, 396], [136, 396], [272, 372], [300, 372], [272, 412], [300, 412], [450, 348], [478, 348], [450, 388], [478, 388]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y}h14v20h-14z`} fill="#ffe08a" />)}
      {/* quán */}
      <path d="M610 596V96h760v500z" fill="#fff3dc" />
      <path d="M590 36h800v64H590z" fill="#0b2a5b" />
      <text x="990" y="82" textAnchor="middle" fill="#ffd04d" fontFamily="Montserrat, sans-serif" fontSize="38" fontWeight="900" letterSpacing="3">{ten}</text>
      <path d="M640 330h196v266H640z" fill="#8a4b2a" />
      <path d="M656 346h164v150H656z" fill="#bfe6f7" /><path d="M738 346v150M656 420h164" stroke="#8a4b2a" strokeWidth="10" />
      <circle cx="816" cy="528" r="8" fill="#ffd04d" />
      <path d="M880 330h450v190H880z" fill="#0b2a5b" /><path d="M896 346h418v158H896z" fill="#ffe08a" />
      <path d="M896 504V430h60v-26h40v26h70v74zM1180 504v-58h60v-30h34v88z" fill="#ffc24d" />
      <Nguoi dang="nam" x={1010} y={504} k={1.5} da={0} ao={2} />
      <Nguoi dang="nu" x={1110} y={504} k={1.5} da={1} ao={6} />
      <path d="M868 520h474v18H868z" fill="#c98a4b" />
      <MaiHien x={590} y={206} rong={800} so={16} />
      <path d="M590 190h800v18H590z" fill="#a3161a" />
      {/* đèn treo dưới mái */}
      {[700, 860, 1020, 1180, 1300].map((x) => (
        <g key={x}><path d={`M${x} 100v26`} stroke="#0b2a5b" strokeWidth="4" /><path d={`M${x - 22} 148q0-24 22-24t22 24z`} fill="#e5463b" /><circle cx={x} cy="150" r="9" fill="#ffd04d" /></g>
      ))}
      <ChauCay x={600} y={596} k={1.2} />
      <path d="M0 596h1440v44H0z" fill="#0b2a5b" />
      <path d="M0 596h1440v10H0z" fill="#e9c98a" />
      <BanGhe x={440} mau="#ffd04d" />
      <Nguoi dang="hocSinh" x={330} y={596} k={1.5} da={2} chan="#2f4a8c" />
    </svg>
  );
}

const Lo = ({ x, y, mau, cao = 50 }) => (
  <g>
    <path d={`M${x} ${y}v-${cao}h32v${cao}z`} fill={mau} />
    <path d={`M${x + 4} ${y - cao}h24v-9h-24z`} fill="#fff" />
  </g>
);

/** Gian bếp: đèn, kệ, mái hiên nhìn từ trong ra */
export function GianBep() {
  return (
    <svg className="qa-bep" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d="M0 0h1440v640H0z" fill="#1f6fb0" />
      <path d="M0 330h1440v310H0z" fill="#2a80c4" />
      {Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${i * 60} 330v310`} stroke="#1f6fb0" strokeWidth="3" />)}
      {[400, 470, 540, 610].map((y) => <path key={y} d={`M0 ${y}h1440`} stroke="#1f6fb0" strokeWidth="3" />)}
      <MaiHien x={0} y={0} rong={1440} so={24} cao={26} />
      {/* kệ chén lọ */}
      <path d="M36 214h330v14H36z" fill="#c98a4b" />
      <Lo x={58} y={214} mau="#ffd04d" /><Lo x={100} y={214} mau="#e8772e" cao={66} /><Lo x={142} y={214} mau="#7ed48a" cao={42} />
      <path d="M200 214q0 0 0 0h70q-4-34-35-34t-35 34zM286 214h64q-4-46-32-46t-32 46z" fill="#fff" />
      <path d="M36 118h200" stroke="#c98a4b" strokeWidth="10" />
      {[66, 116, 166, 212].map((x, i) => <g key={x}><path d={`M${x} 118v28`} stroke="#dbe6ee" strokeWidth="6" /><circle cx={x} cy={160} r={i % 2 ? 15 : 19} fill="#dbe6ee" /></g>)}
      {[560, 860, 1160].map((x) => (
        <g key={x}><path d={`M${x} 0v66`} stroke="#0b2a5b" strokeWidth="5" /><path d={`M${x - 40} 104q0-40 40-40t40 40z`} fill="#ffd04d" /><circle cx={x} cy="108" r="13" fill="#fff" /></g>
      ))}
    </svg>
  );
}
