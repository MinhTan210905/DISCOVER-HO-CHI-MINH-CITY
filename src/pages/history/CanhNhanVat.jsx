// Ba cảnh cho ba nhóm nhân vật: thuyền chiến, trang sách, lá cờ
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

function AnhHung() {
  return (
    <>
      <rect y="-80" width="480" height="480" fill="#c9372e" />
      <circle cx="250" cy="206" r="128" fill="#ffb648" />
      {/* cọc gỗ nhọn dưới sông */}
      {[34, 72, 410, 446].map((x, i) => <path key={x} d={`M${x} 400V${268 + (i % 2) * 22}l9-24 9 24v${132 - (i % 2) * 22}z`} fill="#5b2a18" transform={`rotate(${i < 2 ? 8 : -8} ${x} 400)`} />)}
      <g className="nv-thuyen">
        <path d="M246 306V56" stroke="#5b2a18" strokeWidth="8" strokeLinecap="round" />
        <path d="M254 70q112 44 104 190-58-20-104 8z" fill="#fff3d6" />
        <path d="M254 118q66 18 92 46M254 168q66 14 102 40M254 218q60 6 102 24" stroke="#d9a65c" strokeWidth="4" fill="none" />
        <path d="M242 58l-52 18 52 18z" fill="#ffd04d" />
        {[110, 152, 194, 330, 372].map((x, i) => (
          <g key={x}>
            <path d={`M${x + 19} 330V${196 + (i % 2) * 14}`} stroke="#fff3d6" strokeWidth="5" />
            <path d={`M${x + 19} ${174 + (i % 2) * 14}l7 26h-14z`} fill="#fff" />
            <Nguoi dang="nonLa" x={x} y={334} k={1.15} da={i % 3} ao={i % 2 ? 2 : 3} />
          </g>
        ))}
        <path d="M46 268q34 40 92 42h210q62 0 98-46-10 100-116 100H160Q62 364 46 268z" fill="#7a3a20" />
        <path d="M70 312q40 18 90 18h180q50 0 84-20" stroke="#ffb648" strokeWidth="7" fill="none" />
        {[150, 200, 250, 300, 350].map((x) => <circle key={x} cx={x} cy="326" r="15" fill="#ffd04d" stroke="#5b2a18" strokeWidth="5" />)}
      </g>
      <path d="M0 356q40-16 80 0t80 0 80 0 80 0 80 0 80 0v44H0z" fill="#8a1f1a" />
      <path d="M0 382q40-12 80 0t80 0 80 0 80 0 80 0 80 0v18H0z" fill="#6d1512" />
    </>
  );
}

function VanHoa() {
  return (
    <>
      <rect y="-80" width="480" height="480" fill="#1d6aa5" />
      <path d="M240 236L0-80h480z" fill="#3b8cc9" opacity="0.55" />
      <g className="nv-chu" fill="#ffd04d" fontFamily="Montserrat, sans-serif" fontWeight="900">
        <text x="92" y="132" fontSize="74">A</text>
        <text x="206" y="92" fontSize="80">Ă</text>
        <text x="330" y="136" fontSize="74">Â</text>
      </g>
      <Nguoi dang="ongBa" x={240} y={286} k={1.75} ao={3} />
      <Nguoi dang="hocSinh" x={150} y={284} k={1.4} da={1} />
      <Nguoi dang="hocSinh" x={330} y={284} k={1.4} da={0} />
      {/* cuốn sách mở */}
      <path d="M30 262q120-22 210 34 90-56 210-34v112q-120-20-210 26-90-46-210-26z" fill="#e5463b" />
      <path d="M46 250q112-18 194 36 82-54 194-36v106q-112-16-194 32-82-48-194-32z" fill="#fff" />
      <path d="M240 286v102" stroke="#c9d5e2" strokeWidth="5" />
      <path d="M76 280q74-4 134 30M76 306q74-4 134 30M76 332q74-4 134 28M404 280q-74-4-134 30M404 306q-74-4-134 30M404 332q-74-4-134 28" stroke="#9fb4c8" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  );
}

function LanhDao() {
  const dam = [['nu', 1], ['nam', 2], ['hocSinh', 0], ['nonLa', 5], ['nam', 7], ['nu', 3], ['ongBa', 4], ['nam', 5]];
  return (
    <>
      <rect y="-80" width="480" height="480" fill="#f7b23e" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M236 400L180-300h112z" fill="#ffc968" transform={`rotate(${-84 + i * 24} 236 400)`} />)}
      <path d="M96 400V34" stroke="#5b2a18" strokeWidth="10" strokeLinecap="round" />
      <g className="nv-co">
        <path d="M102 44q70-32 140 0t140 0v168q-70 32-140 0t-140 0z" fill="#d8231f" />
        <path d="M242 72l15.600 38.500 41.400 3-31.700 26.900 9.900 40.400-35.200-22-35.200 22 9.900-40.400L185 113.500l41.400-3z" fill="#ffe14d" />
      </g>
      {dam.map(([dang, ao], i) => (
        <g key={i}>
          {i % 3 !== 2 ? <path d={`M${44 + i * 57} 356l${i % 2 ? 22 : -20}-62`} stroke={['#f3c9a1', '#e3ad82', '#d49a70'][i % 3]} strokeWidth="13" strokeLinecap="round" /> : null}
          <Nguoi dang={dang} x={40 + i * 57} y={i % 2 ? 404 : 416} k={1.7} da={i % 3} ao={ao} />
        </g>
      ))}
    </>
  );
}

const CANH = [AnhHung, VanHoa, LanhDao];

export default function CanhNhanVat({ nhom }) {
  const Canh = CANH[nhom];
  return (
    <svg viewBox="0 -80 480 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Canh />
    </svg>
  );
}

/** Mặt trống đồng làm nền sau câu thơ */
export function TrongDong() {
  return (
    <svg className="nv-trong" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      {[196, 186, 160, 150, 118, 108, 78, 70].map((r) => <circle key={r} r={r} strokeWidth="2" />)}
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0-64L9-26 0-16-9-26z" fill="currentColor" stroke="none" transform={`rotate(${(i * 360) / 14})`} />)}
      {Array.from({ length: 48 }, (_, i) => <path key={i} d="M0-184l5 11-5 11-5-11z" strokeWidth="1.6" transform={`rotate(${i * 7.5})`} />)}
      {/* chim Lạc bay ngược chiều kim đồng hồ */}
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M-24-134l18 3 8-13 4 13 18 5-18 3-4 11-8-12z" fill="currentColor" stroke="none" transform={`rotate(${(i * 360) / 14})`} />)}
      {Array.from({ length: 36 }, (_, i) => <circle key={i} cy="-93" r="5" strokeWidth="1.6" transform={`rotate(${i * 10})`} />)}
    </svg>
  );
}
