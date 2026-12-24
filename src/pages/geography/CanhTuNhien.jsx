// Bảy tầng của một khung cảnh đi từ trên trời xuống lòng đất.
// Mỗi cảnh rộng 1440, cao 640; mép dưới vẽ sẵn màu của tầng kế tiếp nên các tầng dính liền nhau.
// Vật chính nằm ở nửa phải (x từ 680), nửa trái để trống cho chữ.

export const MAU = {
  khi: '#c9eafc',
  dia: '#b7e2c4',
  sinh: '#12513a',
  song: '#17808f',
  bien: '#0a4a86',
  dat: '#7c4a2d',
  khoang: '#241f33',
};

const May = ({ x, y, k = 1, mau = '#fff' }) => (
  <path
    transform={`translate(${x} ${y}) scale(${k})`}
    d="M34 96a34 34 0 0 1 4-68 52 52 0 0 1 98-10 40 40 0 0 1 58 34 23 23 0 0 1 6 44z"
    fill={mau}
  />
);

function KhiHau() {
  return (
    <>
      <circle cx="838" cy="232" r="168" fill="#fff6cf" opacity="0.65" />
      <circle cx="838" cy="232" r="108" fill="#ffd04d" />
      <g className="tn-troi"><May x={866} y={268} k={0.9} /></g>
      <g stroke="#3f7fb0" strokeWidth="5" strokeLinecap="round">
        {Array.from({ length: 27 }, (_, i) => {
          const x = 1118 + (i % 9) * 32;
          const y = 300 + Math.floor(i / 9) * 74 + (i % 3) * 20;
          return <path key={i} className="tn-mua" style={{ animationDelay: `${(i * 37) % 90 / -100}s` }} d={`M${x} ${y}l-9 34`} />;
        })}
      </g>
      <May x={1084} y={106} k={1.75} mau="#55758f" />
      <May x={1238} y={168} k={1.1} mau="#7f9db4" />
      <g className="tn-troi tn-troi-cham"><May x={1010} y={70} k={0.55} /></g>
      <path d="M0 566q220-46 420-8t410 2 330-34 280 26v88H0z" fill={MAU.dia} />
    </>
  );
}

function DiaHinh() {
  const cay = [40, 118, 205, 300, 372, 460, 548, 640, 716, 806, 890, 975, 1062, 1150, 1232, 1320, 1404];
  return (
    <>
      {/* đồi núi thấp */}
      <path d="M330 640Q470 520 560 440l120-116 74 52 128-168 118 142 66-54 150 158 224-60v246z" fill="#7fbf98" />
      <path d="M882 208l-46 60 34-8 26 22 24-16 32 24z" fill="#a6d8b6" />
      {/* gò cao lượn sóng */}
      <path d="M300 640q160-130 260-170 90-60 170-22t206-20 190 14 314-34v232z" fill="#57a276" />
      {/* đồng bằng phẳng với ruộng */}
      <path d="M0 640v-92q420-62 760-34t680-34v160z" fill="#8fc45d" />
      <g stroke="#6da642" strokeWidth="4" fill="none">
        <path d="M640 640l66-122M760 640l22-122M880 640l-20-120M1000 640l-70-122M1130 640l-128-128M1280 640l-196-136" />
        <path d="M600 560q340-28 700-22" />
      </g>
      {/* vùng trũng, đầm lầy */}
      <ellipse cx="742" cy="586" rx="72" ry="15" fill="#4aa3b5" />
      <ellipse cx="864" cy="606" rx="52" ry="11" fill="#4aa3b5" />
      {/* ven biển */}
      <path d="M1440 640V470q-70 10-120 52t-150 58v60z" fill="#f3dca4" />
      <path d="M1440 640V506q-54 10-92 46t-108 48v40z" fill="#2f9fbe" />
      {/* tán rừng của tầng dưới */}
      <g fill={MAU.sinh}>
        {cay.map((x, i) => <circle key={x} cx={x} cy={648 - (i % 3) * 9} r={52 - (i % 4) * 5} />)}
      </g>
    </>
  );
}

function CayDuoc({ x, k = 1, mau }) {
  return (
    <g transform={`translate(${x} 560) scale(${k})`}>
      <g fill={mau}>
        <circle cx="-46" cy="-250" r="58" />
        <circle cx="48" cy="-262" r="66" />
        <circle cx="0" cy="-322" r="62" />
        <circle cx="4" cy="-216" r="48" />
      </g>
      <g stroke="#d08a5c" strokeLinecap="round" fill="none">
        <path d="M0-60V-226M0-150l-34-60M0-170l36-56" strokeWidth="13" />
        <path d="M0-96q-52 12-74 100M0-84q-26 22-34 88M0-96q52 12 74 100M0-84q26 22 34 88M0-70v74" strokeWidth="8" />
      </g>
    </g>
  );
}

const Co = ({ x, y, k = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${k})`}
    d="M0 0q34-34 70-14 24-34 74-36-34 22-46 48 22 2 40 16-34 4-54-6-34 20-84-8z"
    fill="#fff"
  />
);

function SinhVat() {
  return (
    <>
      <g opacity="0.55">
        <CayDuoc x={690} k={0.72} mau="#1c6b4b" />
        <CayDuoc x={952} k={0.8} mau="#1c6b4b" />
        <CayDuoc x={1240} k={0.74} mau="#1c6b4b" />
      </g>
      <CayDuoc x={818} mau="#2f9460" />
      <CayDuoc x={1098} k={1.18} mau="#3aa86c" />
      <CayDuoc x={1370} k={1.04} mau="#2f9460" />
      <g className="tn-co"><Co x={878} y={104} /><Co x={742} y={168} k={0.6} /></g>
      {/* cò đứng dưới nước */}
      <g transform="translate(958 424)">
        <path d="M22 70v82M40 70v82" stroke="#ffb648" strokeWidth="4" />
        <path d="M2 44q20-26 62-10l34 14q-34 32-74 26Q2 70 2 44z" fill="#fff" />
        <path d="M12 52Q-22 22-2-6q10-14 22-6-16 8-10 24 8 16 20 22z" fill="#fff" />
        <path d="M2-12l-40 10 40 2z" fill="#ffb648" />
        <circle cx="4" cy="-7" r="2.5" fill="#12513a" />
      </g>
      <path d="M0 574q90-22 180 0t180 0 180 0 180 0 180 0 180 0 180 0 180 0v66H0z" fill={MAU.song} />
    </>
  );
}

function SongNgoi() {
  return (
    <>
      <g stroke="#3fa9b5" strokeWidth="6" strokeLinecap="round" fill="none">
        {[[640, 96, 150], [1160, 74, 190], [900, 150, 90], [620, 300, 120], [1230, 330, 150], [760, 452, 170], [1080, 474, 130]].map(([x, y, dai]) => (
          <path key={x + y} d={`M${x} ${y}q${dai / 4}-14 ${dai / 2} 0t${dai / 2} 0`} />
        ))}
      </g>
      {/* ghe chở trái cây */}
      <g className="tn-ghe">
        <path d="M1066 176v96M1066 176l58 40h-116z" stroke="#ffe7b0" strokeWidth="6" fill="#ffe7b0" />
        {[[846, '#ff7a50'], [884, '#ffd04d'], [922, '#ff7a50'], [960, '#a5d64c'], [866, '#ffd04d'], [904, '#a5d64c'], [942, '#ffd04d']].map(([x, mau], i) => (
          <circle key={i} cx={x} cy={i < 4 ? 266 : 238} r="22" fill={mau} />
        ))}
        <circle cx="1144" cy="196" r="17" fill="#f3c9a1" />
        <path d="M1108 192l36-30 36 30z" fill="#ffe7b0" />
        <path d="M1126 214h38l10 62h-58z" fill="#e5463b" />
        <path d="M1172 232l74 118" stroke="#d08a5c" strokeWidth="7" strokeLinecap="round" />
        <path d="M740 246q42 26 94 26h316q62 0 124-34-26 98-116 98H856q-92 0-116-90z" fill="#8a4b2a" />
        <path d="M762 288q40 10 82 10h326q36 0 74-14" stroke="#d08a5c" strokeWidth="7" fill="none" />
      </g>
      {/* lục bình */}
      {[[674, 392, 1], [1296, 446, 1.2], [1354, 208, 0.8]].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 24Q-34 20-30-8-4-8 0 24zM4 24Q36 18 34-12 8-10 4 24zM2 22Q-14-18 4-34 20-14 2 22z" fill="#74c05e" />
          <circle cx="4" cy="-38" r="9" fill="#c9a4f0" />
        </g>
      ))}
      <path d="M0 566q120 40 240 0t240 0 240 0 240 0 240 0 240 0v74H0z" fill={MAU.bien} />
    </>
  );
}

const Ca = ({ x, y, k = 1, mau }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 0q44-40 96 0l32-24v48L96 0Q44 40 0 0z" fill={mau} />
    <circle cx="22" cy="-5" r="4" fill="#04122a" />
  </g>
);

function Bien() {
  return (
    <>
      {/* tàu chở hàng */}
      <g className="tn-tau">
        {['#e5463b', '#ffd04d', '#3fa9b5', '#ff9d4d', '#e8f1ff', '#e5463b', '#3fa9b5', '#ffd04d', '#ff9d4d', '#e5463b'].map((mau, i) => (
          <rect key={i} x={852 + (i % 5) * 66} y={i < 5 ? 134 : 102} width="62" height="29" fill={mau} />
        ))}
        <path d="M1196 62h82v101h-82z" fill="#fff" />
        <path d="M1206 78h62v14h-62z" fill="#0a4a86" />
        <rect x="1240" y="30" width="26" height="32" fill="#e5463b" />
        <path d="M776 164h548l-34 74H836z" fill="#d8392f" />
        <path d="M776 164h548l-9 20H790z" fill="#fff" />
      </g>
      <path d="M0 236q60-20 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v404H0z" fill="#083b6d" />
      <g className="tn-ca"><Ca x={1190} y={352} mau="#ffd04d" /><Ca x={1016} y={302} k={0.6} mau="#ff9d4d" /></g>
      <g className="tn-ca tn-ca-cham"><Ca x={842} y={400} k={0.8} mau="#7fd1e8" /><Ca x={950} y={446} k={0.5} mau="#7fd1e8" /></g>
      {/* san hô và rong */}
      <g strokeLinecap="round" fill="none">
        <path d="M744 600v-92M744 548l-30-32M744 534l30-34M714 600v-40" stroke="#ff7a50" strokeWidth="15" />
        <path d="M1100 600v-70M1100 566l-26-30M1100 556l28-34" stroke="#f08bb4" strokeWidth="13" />
        <path d="M1318 600q-26-40 0-74t0-70M1356 600q22-32 0-60t0-56" stroke="#3aa86c" strokeWidth="13" />
      </g>
      <path d="M0 592q240-30 460-8t420-8 340 10 220-8v62H0z" fill="#e9c98a" />
      <path d="M0 622q300-16 620-2t820-6v26H0z" fill={MAU.dat} />
    </>
  );
}

function Dat() {
  return (
    <>
      <path d="M0 226q260-40 540 0t520-12 380 16v410H0z" fill="#69391f" />
      <path d="M0 412q300 40 600 4t480 10 360-20v234H0z" fill="#532b17" />
      {/* rễ cây */}
      <g stroke="#e0b487" strokeLinecap="round" fill="none">
        <path d="M1010 0q4 90-10 170t10 190M1006 96q-70 34-96 120M1004 150q66 26 104 110M1000 220q-42 50-40 116M1006 260q44 26 58 84" strokeWidth="9" />
        <path d="M910 216q-34 24-38 60M1108 260q26 20 30 54M960 336q-10 30-34 40" strokeWidth="5" />
      </g>
      {/* sỏi */}
      <g fill="#a0704b">
        {[[742, 118, 26], [1262, 92, 34], [1352, 188, 18], [820, 330, 22], [1226, 338, 30], [700, 486, 28], [1130, 498, 20], [1330, 470, 36], [900, 520, 16]].map(([x, y, r]) => (
          <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.68} />
        ))}
      </g>
      {/* giun đất */}
      <path className="tn-giun" d="M1168 196q26-30 50 0t50 0 46-6" stroke="#f0a08c" strokeWidth="16" strokeLinecap="round" fill="none" />
      <path d="M0 590l120-26 130 22 150-34 170 32 140-20 160 26 150-36 160 30 120-24 140 26v54H0z" fill={MAU.khoang} />
    </>
  );
}

function KhoangSan() {
  return (
    <>
      <path d="M340 640l150-70 160-80 130 40 90-190 180 60 110-160 150 120 130-60v340z" fill="#322b47" />
      {/* cát */}
      <path d="M650 566q76-118 152 0z" fill="#f0cf86" />
      <g fill="#c99a4f">{[[700, 546], [724, 520], [748, 540], [726, 556], [768, 554], [682, 558]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" />)}</g>
      {/* sỏi */}
      {[[846, 548, 24, '#8fa3b8'], [892, 546, 28, '#6d8197'], [868, 512, 22, '#b4c4d3'], [914, 508, 18, '#8fa3b8']].map(([x, y, r, mau]) => (
        <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.76} fill={mau} />
      ))}
      {/* đá */}
      <path d="M968 566l-14-92 54-66 82 4 46 74-20 80z" fill="#7c8ea3" />
      <path d="M1008 408l82 4-34 58-68-6z" fill="#c1cedb" />
      <path d="M1056 470l34-58 46 74-20 80h-48z" fill="#5c6e84" />
      {/* sét */}
      <path d="M1180 566v-60q0-14 16-14h122q16 0 16 14v60z" fill="#d2714a" />
      <path d="M1206 492v-44q0-12 14-12h74q14 0 14 12v44z" fill="#e48b62" />
      {/* tinh thể */}
      <path className="tn-long-lanh" d="M1226 270l34-46 34 46-34 92z" fill="#6fe0d2" />
      <path d="M1226 270h68l-34 92z" fill="#38b9aa" />
      <path className="tn-long-lanh" d="M806 306l22-30 22 30-22 58z" fill="#ffb3d1" />
      <path d="M806 306h44l-22 58z" fill="#ef7fae" />
      <path className="tn-long-lanh" d="M1034 214l18-24 18 24-18 48z" fill="#ffe08a" />
      <path d="M1034 214h36l-18 48z" fill="#ffc53d" />
      <path d="M0 566h1440v74H0z" fill="#191526" />
    </>
  );
}

const CANH = { khi: KhiHau, dia: DiaHinh, sinh: SinhVat, song: SongNgoi, bien: Bien, dat: Dat, khoang: KhoangSan };

export default function CanhTuNhien({ tang }) {
  const Canh = CANH[tang];
  return (
    <svg className="tn-canh" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <Canh />
    </svg>
  );
}
