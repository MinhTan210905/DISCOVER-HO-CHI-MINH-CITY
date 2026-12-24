// Một con phố ăn uống kéo từ sáng sớm sang trưa rồi đến khuya
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const DAT = 408;

const Banh = ({ x, r = 22 }) => (
  <>
    <circle cx={x} cy={DAT - r} r={r} fill="#04122a" />
    <circle cx={x} cy={DAT - r} r={r * 0.45} fill="#c9cddd" />
  </>
);

const BangHieu = ({ x, y, rong, nen, mau, children }) => (
  <>
    <rect x={x} y={y} width={rong} height="38" fill={nen} />
    <text x={x + rong / 2} y={y + 27} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight="900" fontSize="23" fill={mau}>
      {children}
    </text>
  </>
);

const Khoi = ({ x, y }) => (
  <g className="at-khoi" fill="#fff" opacity="0.6">
    <circle cx={x} cy={y} r="9" />
    <circle cx={x + 10} cy={y - 18} r="13" />
    <circle cx={x - 2} cy={y - 40} r="16" />
  </g>
);

/** Bàn thấp và ghế nhựa */
const BanNhua = ({ x, mau, ghe }) => (
  <>
    <path d={`M${x - 24} ${DAT}l5-38h38l5 38z`} fill={ghe} />
    <rect x={x - 40} y={DAT - 46} width="80" height="9" fill={mau} />
    <ellipse cx={x - 14} cy={DAT - 48} rx="17" ry="5" fill="#fff" />
    <ellipse cx={x - 14} cy={DAT - 51} rx="8" ry="3.5" fill="#ffd04d" />
    <path d={`M${x + 14} ${DAT - 66}h13l-2 20h-9z`} fill="#8a4b2a" />
  </>
);

function NhaXa({ tu, den, mau, denSang }) {
  const nha = [];
  for (let x = tu, i = 0; x < den; i += 1) {
    const rong = 46 + ((i * 37) % 40);
    const cao = 90 + ((i * 53) % 110);
    nha.push(<rect key={x} x={x} y={DAT - cao - 60} width={rong} height={cao + 60} fill={mau} />);
    if (denSang) {
      for (let k = 0; k < 10; k += 1) {
        if ((i * 7 + k * 5) % 3) {
          nha.push(<rect key={`${x}-${k}`} x={x + 9 + (k % 2) * 18} y={DAT - cao - 46 + Math.floor(k / 2) * 24} width="8" height="11" fill="#ffd04d" opacity="0.8" />);
        }
      }
    }
    x += rong + 6;
  }
  return nha;
}

export default function PhoAnUong() {
  return (
    <svg className="at-pho" viewBox="0 0 1440 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="at-troi">
          <stop offset="0" stopColor="#ffd2a0" />
          <stop offset="0.24" stopColor="#ffe9c4" />
          <stop offset="0.42" stopColor="#aee1f8" />
          <stop offset="0.62" stopColor="#93cff0" />
          <stop offset="0.76" stopColor="#4a5aa0" />
          <stop offset="1" stopColor="#131c44" />
        </linearGradient>
      </defs>
      <rect width="1440" height="460" fill="url(#at-troi)" />
      <circle cx="96" cy="176" r="58" fill="#ff9d4d" />
      <circle cx="1352" cy="78" r="30" fill="#fff3c4" />
      <circle cx="1340" cy="70" r="27" fill="#18214d" />
      <NhaXa tu={-10} den={450} mau="#f6bd8a" />
      <NhaXa tu={462} den={960} mau="#79bcdf" />
      <NhaXa tu={968} den={1440} mau="#222d64" denSang />

      {/* Sáng: gánh hàng rong và xe bánh mì */}
      <path d="M52 282q70-18 140 0" stroke="#8a4b2a" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M52 282l-24 66M52 282l24 66M192 282l-24 66M192 282l24 66" stroke="#6b3b22" strokeWidth="3" />
      {[[50, 344], [82, 344], [66, 334], [164, 344], [196, 344], [180, 334]].map(([x, y], i) => (
        <circle key={i} cx={x - 14} cy={y} r="14" fill={['#ff7a50', '#a5d64c', '#ffd04d'][i % 3]} />
      ))}
      <path d="M20 346h64l-12 44H32zM160 346h64l-12 44h-40z" fill="#d9a65c" />
      <Nguoi dang="nonLa" x={122} y={DAT} k={1.5} ao={6} chan="#04122a" />

      <path d="M352 82v220" stroke="#8a4b2a" strokeWidth="7" />
      <path d="M226 152q126-108 252 0z" fill="#e5463b" />
      <path d="M268 152q32-72 84-82-4 40-4 82zM436 152q-32-72-84-82 40 30 46 82z" fill="#ffd04d" />
      <Nguoi dang="nonLa" x={434} y={DAT} k={1.65} da={1} ao={5} chan="#04122a" />
      <rect x="262" y="230" width="176" height="78" fill="#eaf6ff" />
      <path d="M262 268h176" stroke="#9cc6e0" strokeWidth="4" />
      {[284, 318, 352, 386, 414].map((x, i) => <ellipse key={x} cx={x} cy={i % 2 ? 256 : 258} rx="17" ry="8" fill="#e09a45" transform={`rotate(-18 ${x} 256)`} />)}
      {[290, 324, 358, 392].map((x) => <ellipse key={x} cx={x} cy="294" rx="17" ry="8" fill="#e09a45" transform={`rotate(-18 ${x} 294)`} />)}
      <rect x="250" y="306" width="200" height="74" fill="#2f8fd0" />
      <BangHieu x={262} y={324} rong={176} nen="#fff" mau="#d8352c">BÁNH MÌ</BangHieu>
      <Banh x={290} />
      <Banh x={410} />
      <Nguoi dang="hocSinh" x={502} y={DAT} k={1.3} da={0} chan="#2f4a8c" />

      {/* Trưa: quán cơm tấm */}
      <rect x="584" y="196" width="292" height="212" fill="#fff3d6" />
      <rect x="606" y="256" width="108" height="100" fill="#ffd9a8" />
      <Nguoi dang="nu" x={660} y={352} k={1.3} ao={0} />
      <rect x="596" y="340" width="132" height="68" fill="#17808f" />
      <Khoi x={626} y={318} />
      <path d="M604 332h44v8h-44z" fill="#04122a" />
      <path d="M572 190h316l20 44H552z" fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${572 + i * 71} 190h36l${-2 + i * 2} 44h-38z`} fill="#e5463b" />)}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <circle key={i} cx={570 + i * 35.6} cy="234" r="17.8" fill={i % 2 ? '#fff' : '#e5463b'} />)}
      <BangHieu x={622} y={146} rong={216} nen="#1f8f68" mau="#fff">CƠM TẤM</BangHieu>
      <Nguoi dang="nam" x={746} y={DAT - 8} k={1.35} da={1} ao={2} />
      <Nguoi dang="nu" x={844} y={DAT - 8} k={1.3} da={0} ao={7} />
      <BanNhua x={796} mau="#2f8fd0" ghe="#1d5f91" />

      {/* gốc cây, cà phê vỉa hè */}
      <path d="M972 408V240" stroke="#6b3b22" strokeWidth="20" />
      <g fill="#3aa86c">
        <circle cx="932" cy="192" r="52" />
        <circle cx="1010" cy="184" r="58" />
        <circle cx="972" cy="136" r="54" />
      </g>
      <Nguoi dang="ongBa" x={926} y={DAT - 8} k={1.3} da={1} ao={4} />
      <Nguoi dang="nam" x={1022} y={DAT - 8} k={1.35} da={0} ao={0} />
      <BanNhua x={974} mau="#e5463b" ghe="#a52c23" />

      {/* Khuya: xe hủ tiếu */}
      <path d="M1040 150q100 46 200 6t200 0" stroke="#0b1230" strokeWidth="3" fill="none" />
      {[[1078, 164], [1124, 176], [1172, 175], [1220, 164], [1266, 148], [1312, 142], [1358, 148], [1404, 155]].map(([x, y]) => (
        <g key={x} className="at-bong-den">
          <circle cx={x} cy={y + 10} r="17" fill="#ffd04d" opacity="0.28" />
          <circle cx={x} cy={y + 10} r="7" fill="#ffe08a" />
        </g>
      ))}
      <path d="M1100 220v96M1282 220v96" stroke="#c9cddd" strokeWidth="6" />
      <circle cx="1190" cy="262" r="62" fill="#ffd04d" opacity="0.24" />
      <Nguoi dang="nam" x={1212} y={DAT - 20} k={1.6} da={2} ao={3} />
      <path d="M1082 204h218l12 20h-242z" fill="#ffd04d" />
      <path d="M1112 304q0 14 14 14h40q14 0 14-14v-14h-68z" fill="#c9cddd" />
      <Khoi x={1146} y={278} />
      <rect x="1088" y="316" width="206" height="64" fill="#c9372e" />
      <BangHieu x={1102} y={328} rong={178} nen="#ffd04d" mau="#04122a">HỦ TIẾU</BangHieu>
      <Banh x={1124} />
      <Banh x={1258} />
      <Nguoi dang="nu" x={1340} y={DAT - 8} k={1.3} da={1} ao={1} />
      <Nguoi dang="nam" x={1430} y={DAT - 8} k={1.35} da={0} ao={6} />
      <BanNhua x={1386} mau="#3aa86c" ghe="#226b45" />

      <rect y={DAT} width="1440" height="52" fill="#04122a" />
      <rect y={DAT} width="1440" height="8" fill="#c9cddd" />
    </svg>
  );
}
