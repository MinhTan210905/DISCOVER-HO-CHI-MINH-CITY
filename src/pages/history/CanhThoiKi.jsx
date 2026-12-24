// Bốn thời kì, mỗi thời kì một cảnh toàn màn hình.
// Khung 1440 x 780, vật chính nằm từ x = 660 trở đi, bên trái để trống cho chữ.
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const Song = ({ y, mau, day = 780 }) => (
  <path d={`M0 ${y}q60-16 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V${day}H0z`} fill={mau} />
);

const GonSong = ({ mau, cac }) => (
  <g stroke={mau} strokeWidth="5" strokeLinecap="round" fill="none">
    {cac.map(([x, y, d]) => <path key={`${x}-${y}`} d={`M${x} ${y}q${d / 4}-12 ${d / 2} 0t${d / 2} 0`} />)}
  </g>
);

/** Cây thốt nốt: tán tròn xòe trên thân thẳng */
const ThotNot = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-7 0L-5-210H5L7 0z" fill="#6b3b22" />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d="M0-214q-15-42 0-88 15 46 0 88z" fill={i % 2 ? '#4f7a35' : '#3c6330'} transform={`rotate(${-125 + i * 25} 0 -214)`} />
    ))}
  </g>
);

const CayDua = ({ x, y, k = 1, nga = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k * nga} ${k})`}>
    <path d="M-9 0Q-4-120 44-216l12 6Q18-110 11 0z" fill="#8a5a38" />
    {[-168, -128, -78, -34, 14, 52].map((g, i) => (
      <path key={g} d="M0 0q54-38 118 4-60-8-118 8z" fill={i % 2 ? '#2f8f4e' : '#237a40'} transform={`translate(50 -212) rotate(${g})`} />
    ))}
    <circle cx="44" cy="-202" r="10" fill="#7ea73a" />
    <circle cx="60" cy="-198" r="10" fill="#93bd49" />
  </g>
);

const NhaSan = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[12, 62, 112, 162].map((c) => <rect key={c} x={c} y="-62" width="9" height="86" fill="#5b2f1b" />)}
    <rect x="0" y="-70" width="184" height="11" fill="#7a4326" />
    <rect x="16" y="-128" width="150" height="58" fill="#b9743c" />
    <rect x="74" y="-116" width="32" height="46" fill="#5b2f1b" />
    <path d="M-14-122L36-196h112l50 74z" fill="#f0cb7a" />
    <path d="M10-134l34-50M48-134l16-50M92-134v-50M136-134l-16-50M172-134l-34-50" stroke="#d6a84f" strokeWidth="4" />
    <path d="M168-70l34 92M184-70l34 92M176-44h16M186-18h16M194 6h16" stroke="#5b2f1b" strokeWidth="6" />
  </g>
);

function OcEo() {
  return (
    <>
      <rect width="1440" height="780" fill="#f6ad55" />
      <circle cx="1010" cy="300" r="196" fill="#fbc677" />
      <circle cx="1010" cy="300" r="128" fill="#ffe2a0" />
      <path d="M0 610V500q160-60 330-26t300-70 250 26 220-60 340 90v150z" fill="#e08a3e" />
      <path d="M0 610v-62q240-46 520-14t460-26 460 30v72z" fill="#c26d31" />
      <ThotNot x={700} y={596} k={1.15} />
      <ThotNot x={1016} y={590} k={0.9} />
      <ThotNot x={1404} y={600} k={1.25} />
      {/* đền gạch nhiều tầng */}
      <g transform="translate(1210 600)">
        <path d="M-128 0v-34h256V0zM-104-34v-26h208v26z" fill="#7c2f1b" />
        <path d="M-82-60v-124H82v124z" fill="#a8452a" />
        <path d="M-94-184h188v-18H-94z" fill="#c9603c" />
        <path d="M-62-202v-54H62v54z" fill="#a8452a" />
        <path d="M-72-256H72v-16H-72z" fill="#c9603c" />
        <path d="M-42-272v-42h84v42z" fill="#a8452a" />
        <path d="M-50-314h100v-14H-50zM-24-328q24-46 48 0z" fill="#c9603c" />
        <path d="M-24-60v-68q24-34 48 0v68z" fill="#4a1a0e" />
        <path d="M-66-150h22v60h-22zM44-150h22v60H44z" fill="#8c3520" />
        <path d="M-70-118h140M-78-86h156M-54-228h108" stroke="#8c3520" strokeWidth="3" strokeDasharray="16 5" fill="none" />
      </g>
      <NhaSan x={770} y={612} k={1.02} />
      <Song y={612} mau="#1f7a80" />
      <GonSong mau="#47a3a4" cac={[[620, 660, 120], [1130, 668, 140], [800, 740, 160], [1240, 738, 120]]} />
      {/* thuyền buôn */}
      <g className="dt-troi">
        <path d="M988 480v176" stroke="#4a1a0e" strokeWidth="9" strokeLinecap="round" />
        <path d="M996 490q104 48 92 150h-92zM980 512q-70 40-74 128h74z" fill="#fff1d0" />
        <path d="M996 540q56 6 84 34M996 588q58 4 92 26M980 556q-38 8-58 30M980 600q-40 4-70 20" stroke="#e08a3e" strokeWidth="4" fill="none" />
        <Nguoi dang="nam" x={934} y={682} k={0.95} da={2} ao={4} />
        <Nguoi dang="nam" x={1044} y={682} k={0.95} da={1} ao={3} />
        <path d="M850 656q36 24 74 24h140q50 0 92-34-14 84-112 84h-96q-78 0-98-74z" fill="#5b2412" />
        <path d="M872 692q26 14 58 14h136q32 0 62-16" stroke="#f0cb7a" strokeWidth="6" fill="none" />
      </g>
      {/* đồ gốm bên bến */}
      <path d="M1290 780v-46q90-30 150-22v68z" fill="#8a4b2a" />
      {[[1330, 736, 1], [1376, 728, 1.25], [1422, 734, 0.95]].map(([x, y, k], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-10-52h20l-3 10q24 12 16 34Q14 4 0 4T-23-8q-8-22 16-34z" fill={['#d2714a', '#e8955f', '#b9552f'][i]} />
          <path d="M-21-22h42" stroke="#fff1d0" strokeWidth="4" strokeDasharray="6 4" />
        </g>
      ))}
    </>
  );
}

function KhaiPha() {
  return (
    <>
      <rect width="1440" height="780" fill="#a8dcf0" />
      <g className="dt-may" fill="#fff">
        <path d="M720 150a30 30 0 0 1 6-60 46 46 0 0 1 88-6 34 34 0 0 1 46 32 18 18 0 0 1 2 34z" />
        <path d="M1160 96a22 22 0 0 1 4-44 34 34 0 0 1 64-6 25 25 0 0 1 36 24 14 14 0 0 1 0 26z" />
      </g>
      <path d="M0 470q120-70 260-34t250-30 230 26 250-40 220 34 230-20v200H0z" fill="#4a9a5c" />
      <path d="M0 520q360-44 760-18t680-12v300H0z" fill="#a9cf5a" />
      {/* bờ ruộng */}
      <g stroke="#7fae3e" strokeWidth="7" fill="none">
        <path d="M560 520L380 700M760 508l-40 200M960 510l110 190M1160 508l250 170M340 590q500-34 1100-8" />
      </g>
      <CayDua x={690} y={540} k={1.15} nga={-1} />
      <CayDua x={1400} y={548} k={1.3} nga={-1} />
      {/* đình làng */}
      <g transform="translate(1146 556)">
        <path d="M-188 0v-22h376V0z" fill="#c9b28a" />
        <rect x="-160" y="-116" width="320" height="94" fill="#f7e6bf" />
        {[-160, -98, -36, 22, 84, 146].map((c) => <rect key={c} x={c} y="-116" width="14" height="94" fill="#b8322a" />)}
        <path d="M-22-22v-66h44v66z" fill="#6b1f16" />
        <path d="M-226-128q46-4 62-46l20-34h288l20 34q16 42 62 46l-14 16h-424z" fill="#b5452c" />
        <path d="M-150-208q30-4 40-34l8-22h204l8 22q10 30 40 34z" fill="#cf5a38" />
        <path d="M-108-264q-6-22-28-26 26-10 40 14h192q14-24 40-14-22 4-28 26z" fill="#8f2f1c" />
        <circle cy="-288" r="15" fill="#ffd04d" />
        <path d="M-190-140h380M-172-160h344M-158-180h316" stroke="#9c3822" strokeWidth="4" />
      </g>
      {/* em bé cưỡi trâu */}
      <g transform="translate(790 640)">
        <Nguoi dang="mucDong" x={56} y={-80} k={1.2} da={1} />
        <path d="M48-92q6 24-8 40M66-92q10 22 4 40" stroke="#5d3b22" strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M-12-44Q-18-92 40-92h68q30 0 40 20l30-4q26 4 30 30l-12 16-34-2-18 22-6 58h-20l-4-44H34l-6 44H8l-6-52q-10-16-14-40z" fill="#4b4550" />
        <path d="M150-74q-10-36 14-46 0 26 20 40zM190-78q22-18 18-44-22 12-34 38z" fill="#2f2b34" />
        <circle cx="188" cy="-54" r="4" fill="#fff" />
        <path d="M-12-50q-20 24-12 52" stroke="#4b4550" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
      {/* người đi cấy */}
      {[[660, 672, 1.15, 2], [1040, 640, 1.05, 0], [1128, 660, 1.1, 3]].map(([x, y, k, ao]) => <Nguoi key={x} dang="nonLa" x={x} y={y} k={k} ao={ao} chan="#3a2a25" />)}
      <g stroke="#3f8f3c" strokeWidth="5" strokeLinecap="round">
        {Array.from({ length: 22 }, (_, i) => {
          const x = 600 + i * 40;
          const y = 684 + (i % 3) * 7;
          return <path key={i} d={`M${x} ${y}v-22M${x} ${y}l-9-19M${x} ${y}l9-19`} />;
        })}
      </g>
      <Song y={708} mau="#2e8ea6" />
      <g className="dt-troi">
        <Nguoi dang="nonLa" x={1286} y={744} k={1.05} ao={6} />
        <path d="M1150 716q40 18 90 18h90q44 0 84-24-16 56-84 56h-90q-68 0-90-50z" fill="#7a4326" />
      </g>
    </>
  );
}

function ChongPhap() {
  return (
    <>
      <rect width="1440" height="780" fill="#4b3f7f" />
      <rect y="250" width="1440" height="180" fill="#a0567f" />
      <rect y="360" width="1440" height="260" fill="#ee8a5c" />
      <circle cx="800" cy="500" r="92" fill="#ffd38a" />
      <path d="M0 610V520h90v-40h60v50h110v-70h50v60h120v-34h80v44h110v-24h90v104z" fill="#7a3f6a" />
      {/* bến Nhà Rồng */}
      <g transform="translate(1160 604)">
        <rect x="-236" y="-206" width="472" height="206" fill="#f2c7a0" />
        <rect x="-236" y="-112" width="472" height="12" fill="#c98862" />
        {[-216, -152, -88, -24, 40, 104, 168].map((c) => (
          <g key={c}>
            <path d={`M${c} 0v-66q24-34 48 0V0z`} fill="#4d2f58" />
            <path d={`M${c} -112v-54q24-32 48 0v54z`} fill="#4d2f58" />
            <path className="dt-den" d={`M${c + 8} -112v-50q16-22 32 0v50z`} fill="#ffd04d" />
          </g>
        ))}
        <path d="M-262-206l54-74h416l54 74z" fill="#a8372e" />
        <path d="M-226-222h452M-214-240h428M-204-258h408" stroke="#8a2a24" strokeWidth="4" />
        <path d="M-208-280h416v-14h-416z" fill="#7c241f" />
        <circle cy="-322" r="26" fill="#ffd04d" />
        {/* hai con rồng chầu trên nóc */}
        {[1, -1].map((h) => (
          <path key={h} transform={`scale(${h} 1)`} d="M206-294q-6-40-44-36-34 6-52-14-16-18-44-4l-20 6 14 12 26-4q14 26 52 22 28-4 34 18z" fill="#3aa86c" />
        ))}
        <path d="M0-348v-62" stroke="#4d2f58" strokeWidth="6" />
      </g>
      <Song y={610} mau="#3b3566" />
      <GonSong mau="#6a5f9c" cac={[[640, 726, 140], [980, 746, 170]]} />
      {/* tàu hơi nước */}
      <g className="dt-tau">
        <g className="dt-khoi" fill="#d9a0a8">
          <circle cx="742" cy="392" r="26" /><circle cx="702" cy="362" r="34" /><circle cx="648" cy="338" r="42" />
        </g>
        <path d="M758 548V420h46v128z" fill="#2a2450" />
        <path d="M758 440h46v26h-46z" fill="#e5463b" />
        <path d="M664 600v-44h216v44z" fill="#fff1e2" />
        {[684, 716, 748, 780, 812, 844].map((x) => <circle key={x} className="dt-den" cx={x} cy="578" r="9" fill="#ffd04d" />)}
        <path d="M626 556V452M914 556V452M626 460l138 40M914 460L800 500" stroke="#2a2450" strokeWidth="5" />
        <path d="M560 594h412l-34 88H624q-44-20-64-88z" fill="#2a2450" />
        <path d="M566 612h400" stroke="#e5463b" strokeWidth="9" />
      </g>
      {/* cầu cảng và người đưa tiễn */}
      <path d="M1010 654h430v126h-430z" fill="#5c3a4a" />
      <path d="M1010 654h430v16h-430z" fill="#8a5a62" />
      {[1040, 1130, 1220, 1310, 1400].map((x) => <rect key={x} x={x} y="670" width="18" height="110" fill="#452b3a" />)}
      <path d="M1034 658V470M1390 658V470" stroke="#241d45" strokeWidth="8" />
      {[1034, 1390].map((x) => (
        <g key={x}>
          <circle cx={x} cy="452" r="46" fill="#ffd04d" opacity="0.24" />
          <path d={`M${x - 15} 470l-6-34h42l-6 34z`} fill="#ffe08a" />
          <path d={`M${x - 25} 436h50L${x} 414z`} fill="#241d45" />
        </g>
      ))}
      <path d="M1096 592L1070 530" stroke="#f3c9a1" strokeWidth="13" strokeLinecap="round" />
      <Nguoi dang="nam" x={1112} y={660} k={1.45} ao={2} chan="#241d45" />
      <path d="M1134 628h34v26h-34zM1144 628v-8h14v8" fill="#8a4b2a" stroke="#4a2616" strokeWidth="3" />
      <Nguoi dang="nonLa" x={1214} y={660} k={1.35} ao={0} chan="#241d45" />
      <Nguoi dang="nam" x={1266} y={660} k={1.4} da={1} ao={3} chan="#241d45" />
      <Nguoi dang="nu" x={1326} y={660} k={1.35} da={2} ao={1} chan="#241d45" />
    </>
  );
}

const CoDo = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 0v-104" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <g className="dt-co">
      <path d="M2-102q22-10 44 0t44 0v54q-22 10-44 0t-44 0z" fill="#d8231f" />
      <path d="M46-92l4 11 12 .600-9.400 7.600 3.200 11.800-9.800-6.600-9.800 6.600 3.200-11.800-9.400-7.600 12-.600z" fill="#ffe14d" />
    </g>
  </g>
);

const Phong = ({ d }) => <path d={d} fill="#d9a066" />;

function ChongMy() {
  return (
    <>
      <rect width="1440" height="780" fill="#f0654a" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d="M1050 470L1000-420h100z" fill="#f58162" transform={`rotate(${-90 + i * 15} 1050 470)`} />)}
      <circle cx="1050" cy="330" r="150" fill="#ffc46b" />
      <path d="M0 470V400q90-52 190-14t200-30 190 34q60-40 120-10v90zM1440 470V390q-60-40-120 4v76z" fill="#a83a34" />
      {/* Dinh Độc Lập */}
      <g transform="translate(1050 466)">
        <path d="M-318 0v-26h636V0z" fill="#d8c8b4" />
        <rect x="-296" y="-172" width="592" height="146" fill="#fff6e6" />
        <rect x="-296" y="-104" width="592" height="13" fill="#d8c8b4" />
        {Array.from({ length: 23 }, (_, i) => (
          <g key={i} fill="#4b5f7d">
            <path d={`M${-282 + i * 24.600} -160h13l-3 24 3 24h-13l3-24z`} />
            <path d={`M${-282 + i * 24.600} -84h13l-3 24 3 24h-13l3-24z`} />
          </g>
        ))}
        <rect x="-314" y="-188" width="628" height="18" fill="#fff" />
        <rect x="-98" y="-222" width="196" height="34" fill="#fff6e6" />
        <path d="M-84-214h20v20h-20zM-48-214h20v20h-20zM-12-214h20v20h-20zM24-214h20v20H24zM60-214h20v20H60z" fill="#4b5f7d" />
        <rect x="-116" y="-234" width="232" height="13" fill="#fff" />
        <path d="M-46 0v-74h92V0z" fill="#fff" />
        <path d="M-32 0v-60h64V0z" fill="#33445f" />
      </g>
      <CoDo x={1050} y={234} k={1.3} />
      {[[742, 0, 'nam', 2], [800, 1, 'nu', 1], [858, 2, 'nonLa', 3], [916, 0, 'nam', 5], [1184, 1, 'nu', 7], [1242, 2, 'nam', 1], [1300, 0, 'nonLa', 2], [1358, 1, 'nu', 3]].map(([x, da, dang, ao], i) => (
        <g key={x}>
          {i % 2 ? <CoDo x={x + 20} y={456} k={0.62} /> : null}
          <Nguoi dang={dang} x={x} y={490} k={1.05} da={da} ao={ao} />
        </g>
      ))}
      {/* mặt cắt địa đạo */}
      <path d="M0 484q360-16 720 0t720 0v296H0z" fill="#6b3d22" />
      <path d="M0 484q360-16 720 0t720 0v20q-360 14-720 0t-720 0z" fill="#4f8a3f" />
      <path d="M0 654q420-24 760 4t680-12v134H0z" fill="#57301a" />
      <g fill="#8a5432">{[[700, 560, 13], [1010, 540, 10], [1180, 640, 14], [1410, 690, 16], [760, 742, 15], [1096, 752, 11]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.68} />)}</g>
      <Phong d="M742 498h34v70q30 6 40 34h104q10-62 82-62h86q60 0 74 60l40 26h70v-128h34v128q58 0 58 52t-58 54h-124q-40 0-54-40l-58-26q-20 24-62 24h-70q-46 0-66-34H812q-70 0-70-70z" />
      <path d="M716 500q6-30 42-30t44 30zM1256 500q6-30 42-30t44 30z" fill="#3c7031" />
      {/* phòng họp dưới lòng đất */}
      <circle className="dt-den" cx="1040" cy="566" r="50" fill="#ffe08a" opacity="0.55" />
      <path d="M1040 540v18" stroke="#4a2616" strokeWidth="4" />
      <path d="M1030 558h20l5 18h-30z" fill="#ffd04d" />
      <Nguoi dang="nam" x={978} y={652} k={0.95} ao={5} da={1} />
      <Nguoi dang="nu" x={1102} y={652} k={0.92} ao={3} da={0} />
      <path d="M1000 624h80v9h-80zM1012 633h9v22h-9zM1060 633h9v22h-9z" fill="#7a4326" />
      <path d="M1022 616h34v8h-34z" fill="#fff" />
      {/* bếp Hoàng Cầm */}
      <Nguoi dang="nu" x={1238} y={728} k={0.95} ao={4} da={2} />
      <path d="M1290 730v-28h58v28z" fill="#5a3420" />
      <path className="dt-lua" d="M1319 730q-20-14-6-32 2 10 8 10 0-14 10-22 0 16 8 22 6 14-8 22z" fill="#ff7a2f" />
      <path d="M1296 702q0-20 23-20t23 20z" fill="#2a2a33" />
    </>
  );
}

const CANH = [OcEo, KhaiPha, ChongPhap, ChongMy];

export default function CanhThoiKi({ so, hien }) {
  const Canh = CANH[so];
  return (
    <svg className={`dt-canh${hien ? ' dt-hien' : ''}`} viewBox="0 0 1440 780" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <Canh />
    </svg>
  );
}
