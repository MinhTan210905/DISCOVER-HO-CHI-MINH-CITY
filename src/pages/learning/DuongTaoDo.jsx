// Con đường Táo Đỏ đi qua: Bình Dương, trung tâm thành phố, Cần Giờ rồi ra biển Vũng Tàu.
// Khung 4800 x 620, mặt đường ở y = 520. Trò chơi kéo cả dải này sang trái sau mỗi câu.
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const CuaSo = ({ x, y, cot, hang, mau }) => (
  <g fill={mau}>
    {Array.from({ length: cot * hang }, (_, i) => (
      <rect key={i} x={x + (i % cot) * 17} y={y + Math.floor(i / cot) * 24} width="8" height="12" />
    ))}
  </g>
);

const May = ({ x, y, k = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 0h104a20 20 0 0 0 0-40q-6-30-36-26-22-26-46 2Q-6-62-10-30A15 15 0 0 0 0 0z" fill="#fff" />
);

const Cay = ({ x, y, k = 1, mau = '#2f8f4e', qua }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-7 0v-60H7V0z" fill="#7b4a2b" />
    <circle cy="-92" r="44" fill={mau} />
    <circle cx="-30" cy="-68" r="27" fill={mau} />
    <circle cx="32" cy="-70" r="29" fill={mau} />
    {qua ? [[-22, -84], [6, -110], [28, -76], [0, -66]].map(([qx, qy]) => <circle key={qx} cx={qx} cy={qy} r="8" fill={qua} />) : null}
  </g>
);

const Dua = ({ x, y, k = 1, nga = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k * nga} ${k})`}>
    <path d="M-9 0Q-4-120 44-216l12 6Q18-110 11 0z" fill="#8a5a38" />
    {[-168, -128, -78, -34, 14, 52].map((g, i) => (
      <path key={g} d="M0 0q54-38 118 4-60-8-118 8z" fill={i % 2 ? '#2f8f4e' : '#237a40'} transform={`translate(50 -212) rotate(${g})`} />
    ))}
    <circle cx="44" cy="-202" r="10" fill="#7ea73a" />
    <circle cx="60" cy="-198" r="10" fill="#93bd49" />
  </g>
);

const Lu = ({ x, k = 1, mau = '#c4562a' }) => (
  <g transform={`translate(${x} 520) scale(${k})`}>
    <path d="M-18 0q-28-32-12-60h60q16 28-12 60z" fill={mau} />
    <path d="M-22-70h44v12h-44z" fill="#7b2f17" />
    <path d="M-35-36q35 14 70 0" stroke="#ffd98a" strokeWidth="5" fill="none" />
  </g>
);

const BinhDuong = () => (
  <>
    <path d="M620 520V330l62-38v38l62-38v38l62-38v38l62-38v228z" fill="#fff6e0" />
    <path d="M620 330l62-38v38l62-38v38l62-38v38l62-38v20L620 350z" fill="#e5703b" />
    <path d="M646 236h30v64h-30zM706 252h28v44h-28z" fill="#c4562a" />
    <CuaSo x={644} y={386} cot={12} hang={2} mau="#6fb7c9" />
    <path d="M724 520v-62h54v62z" fill="#8a4b2a" />
    <Cay x={132} y={520} k={1.3} qua="#5a2348" />
    <Cay x={346} y={520} k={1} mau="#3a9a50" />
    <Cay x={506} y={520} k={1.45} qua="#5a2348" />
    <Cay x={1010} y={520} k={1.2} mau="#3a9a50" qua="#ffb648" />
    <Lu x={930} k={1.05} />
    <Lu x={246} k={0.85} mau="#a3411f" />
    <Nguoi dang="nonLa" x={430} y={520} k={1.25} da={1} ao={2} chan="#20364f" />
  </>
);

const TrungTam = () => (
  <>
    <path d="M1180 520V360h58v-54h50v92h62V274h54v104h60v-64h44v-38h36v66h62v-38h44v100h60V300h48v70h66v-52h52v84h58v-60h48v178z" fill="#7cc4de" />
    {/* tòa Bitexco */}
    <path d="M1330 520V256q6-104 58-172 50 72 52 172v264z" fill="#1d5fa8" />
    <path d="M1387 84V44" stroke="#1d5fa8" strokeWidth="7" />
    <ellipse cx="1450" cy="226" rx="36" ry="10" fill="#0b2a5b" />
    <CuaSo x={1350} y={264} cot={5} hang={10} mau="#cfeefb" />
    {/* chợ Bến Thành */}
    <path d="M1540 520v-92h270v92z" fill="#ffe3a8" />
    <path d="M1524 430l30-34h242l30 34z" fill="#c4452c" />
    <path d="M1640 520V322h70v198z" fill="#fff0cf" />
    <path d="M1628 326l47-44 47 44z" fill="#c4452c" />
    <circle cx="1675" cy="362" r="19" fill="#fff" stroke="#8a4b2a" strokeWidth="5" />
    <path d="M1675 350v13l8 5" stroke="#04122a" strokeWidth="4" fill="none" />
    <path d="M1654 520v-62q21-26 42 0v62zM1562 520v-50h48v50zM1740 520v-50h48v50z" fill="#8a4b2a" />
    {/* Landmark 81 */}
    <path d="M1880 520V204h22v-50h20v-52h26v52h20v50h22v316z" fill="#2f8fd0" />
    <path d="M1935 102V44" stroke="#2f8fd0" strokeWidth="8" />
    <CuaSo x={1896} y={226} cot={5} hang={11} mau="#e6f7fd" />
    {/* cầu dây văng bắc qua sông */}
    <path d="M2030 520h430v100h-430z" fill="#3fb4d8" />
    <path d="M2064 566q18-10 36 0t36 0M2250 582q18-10 36 0t36 0M2370 556q16-9 32 0t32 0" stroke="#a7e4f4" strokeWidth="6" strokeLinecap="round" fill="none" />
    <path d="M2272 520L2316 214h16l-22 306z" fill="#fff" />
    {[2060, 2104, 2148, 2192, 2236].map((x, i) => <path key={x} d={`M${x} 508L${2316 - i * 3} ${236 + i * 24}`} stroke="#fff" strokeWidth="4" />)}
    {[2366, 2404, 2440].map((x, i) => <path key={x} d={`M${x} 508L${2326 - i * 3} ${236 + i * 30}`} stroke="#fff" strokeWidth="4" />)}
    <path d="M2020 504h450v18h-450z" fill="#e8772e" />
    <Nguoi dang="hocSinh" x={1500} y={520} k={1.25} da={0} chan="#2f4a8c" />
    <Nguoi dang="nu" x={1846} y={520} k={1.25} da={1} ao={0} chan="#5a1418" />
  </>
);

const Duoc = ({ x, k = 1 }) => (
  <g transform={`translate(${x} 540) scale(${k})`}>
    <path d="M-52 0q10-60 44-86M52 0Q38-62 6-86M-26 0q6-54 22-80M26 0Q18-54 4-80M0 0v-150" stroke="#8a5a34" strokeWidth="11" strokeLinecap="round" fill="none" />
    <circle cy="-190" r="54" fill="#1f7a4a" />
    <circle cx="-46" cy="-160" r="34" fill="#2f8f5b" />
    <circle cx="46" cy="-164" r="37" fill="#2f8f5b" />
  </g>
);

const CanGio = () => (
  <>
    <path d="M2460 520h960v100h-960z" fill="#2f9fb4" />
    <path d="M2500 566q18-10 36 0t36 0M2760 580q18-10 36 0t36 0M3050 562q18-10 36 0t36 0M3270 584q18-10 36 0t36 0" stroke="#9fe0ea" strokeWidth="6" strokeLinecap="round" fill="none" />
    <path d="M2440 520q60-70 150-66t170-20 200 10 230-14 250 90z" fill="#2f8f5b" />
    {[[2560, 1], [2700, 1.2], [2850, 0.92], [3180, 1.15], [3320, 0.95]].map(([x, k]) => <Duoc key={x} x={x} k={k} />)}
    {/* nhà sàn */}
    <g transform="translate(2948 520)">
      {[10, 60, 110, 160].map((c) => <rect key={c} x={c} y="-62" width="9" height="86" fill="#5b2f1b" />)}
      <path d="M-4-74h188v14H-4z" fill="#7a4326" />
      <path d="M14-140h150v68H14z" fill="#e0a85a" />
      <path d="M70-124h34v52H70zM126-120h24v22h-24z" fill="#5b2f1b" />
      <path d="M-16-134l50-70h114l50 70z" fill="#f0cb7a" />
    </g>
    <path d="M2620 244q18-20 34-2 14-20 34-2-18-6-32 12-16-14-36-8zM2740 204q14-16 26-2 12-14 26-2-14-4-24 10-12-10-28-6zM3260 226q16-18 30-2 14-16 30-2-16-6-28 10-14-10-32-6z" fill="#fff" />
  </>
);

const VungTau = () => (
  <>
    <path d="M3400 470h1400v150H3400z" fill="#17a3c4" />
    <path d="M3440 494q20-10 40 0t40 0M3700 486q20-10 40 0t40 0M4320 492q20-10 40 0t40 0M4620 486q20-10 40 0t40 0" stroke="#a7e9f6" strokeWidth="6" strokeLinecap="round" fill="none" />
    <path d="M3720 520q50-190 230-212 190 8 250 212z" fill="#4fa66a" />
    <path d="M3890 520q60-110 190-116 90 36 120 116z" fill="#3a8c57" />
    <path d="M3914 322l12-132h48l12 132z" fill="#fff" />
    <path d="M3920 268l4-40h52l4 40z" fill="#e5463b" />
    <path d="M3916 178h68v14h-68z" fill="#e5463b" />
    <path d="M3930 142h40v36h-40z" fill="#ffd04d" />
    <path d="M3922 142l28-28 28 28z" fill="#c93027" />
    <g transform="translate(3520 486)">
      <path d="M0 0h132q-12 42-42 42H38Q8 36 0 0z" fill="#c93027" /><path d="M62-4v-100l58 78z" fill="#fff" /><path d="M54-4v-86L12-22z" fill="#ffd04d" />
    </g>
    <path d="M3400 520q240-26 500-8t460-6 440 10v104H3400z" fill="#f7dc9b" />
    <Dua x={3480} y={524} k={1.05} />
    <Dua x={4300} y={524} k={1.15} />
    <Dua x={4730} y={524} k={1} nga={-1} />
    {/* dù và ghế trên bãi biển */}
    <path d="M4452 520V392" stroke="#fff" strokeWidth="8" />
    <path d="M4372 404q16-68 80-72 64 4 80 72z" fill="#e5463b" />
    <path d="M4426 404q4-66 26-72 22 6 26 72z" fill="#fff" />
    {/* vạch đích */}
    <path d="M4560 520V330M4690 520V330" stroke="#5b2f1b" strokeWidth="10" />
    <path d="M4548 318h154v50h-154z" fill="#fff" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${4548 + (i % 6) * 25.67} ${318 + Math.floor(i / 6) * 25}h25.67v25h-25.67z`} fill={(i + Math.floor(i / 6)) % 2 ? '#fff' : '#04122a'} />)}
  </>
);

export default function DuongTaoDo({ di }) {
  return (
    <svg className="tao-duong" viewBox="0 0 4800 620" style={{ '--di': di }} aria-hidden="true">
      {[[180, 190, 1.1], [820, 150, 0.8], [1160, 210, 1], [1760, 150, 0.9], [2140, 180, 1.1], [2900, 170, 0.9], [3400, 210, 1.1], [4140, 180, 1], [4560, 220, 0.8]].map(([x, y, k]) => <May key={x} x={x} y={y} k={k} />)}
      <path d="M0 520V420q200-90 460-50t520-30 420 60q300-60 560-20t520-10 700 40v110z" fill="#a9dd86" />
      <path d="M0 520v-46q300-60 640-20t600-10 420 30h400v46z" fill="#8bcf6a" />
      <BinhDuong />
      <TrungTam />
      <CanGio />
      <VungTau />
      {/* mặt đường */}
      <path d="M0 520h4800v100H0z" fill="#e9c98a" />
      <path d="M0 520h4800v10H0z" fill="#c99f5c" />
      <path d="M0 578h4800" stroke="#fff3d6" strokeWidth="7" strokeDasharray="60 46" />
    </svg>
  );
}
