// Ba khung cảnh ghép liền thành một dải phố đêm: dịch vụ, công nghiệp, nông nghiệp.
// Đèn (lớp kt-den) tắt khi chưa xem tới, bật lên khi cuộn đến.

const DEM = '#0b2347';
const NHA = ['#12315f', '#173c73', '#1d4886', '#0f2b55'];
const DEN = '#ffd04d';

// Số trông ngẫu nhiên nhưng lần nào vẽ cũng ra như nhau
const ngauNhien = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function CuaSo({ x, y, cot, hang, rong = 7, cao = 10, ngang = 15, doc = 19, tiLe = 0.62, giong = 1 }) {
  const o = [];
  for (let h = 0; h < hang; h += 1) {
    for (let c = 0; c < cot; c += 1) {
      if (ngauNhien(giong * 97 + h * 31 + c * 17) < tiLe) {
        o.push(<rect key={`${h}-${c}`} className="kt-den" x={x + c * ngang} y={y + h * doc} width={rong} height={cao} fill={DEN} />);
      }
    }
  }
  return o;
}

function Nha({ x, rong, cao, mau, giong, mai }) {
  const y = 380 - cao;
  const cot = Math.floor((rong - 10) / 15);
  return (
    <>
      {mai}
      <rect x={x} y={y} width={rong} height={cao} fill={mau} />
      <CuaSo x={x + (rong - cot * 15 + 8) / 2} y={y + 14} cot={cot} hang={Math.floor((cao - 24) / 19)} giong={giong} />
    </>
  );
}

function DichVu() {
  return (
    <>
      <Nha x={-10} rong={66} cao={150} mau={NHA[0]} giong={3} />
      <Nha x={54} rong={58} cao={214} mau={NHA[1]} giong={5} />
      {/* tháp cao vót nhọn */}
      <path d="M128 380V150q0-52 34-84 34 32 34 84v230z" fill={NHA[2]} />
      <ellipse cx="190" cy="176" rx="24" ry="6" fill="#2c61a8" />
      <CuaSo x={139} y={136} cot={3} hang={12} giong={9} tiLe={0.75} />
      <path d="M162 66V30" stroke="#2c61a8" strokeWidth="3" />
      <Nha x={210} rong={74} cao={182} mau={NHA[3]} giong={11} />
      <Nha x={296} rong={52} cao={256} mau={NHA[1]} giong={13} mai={<path d="M296 124l26-34 26 34z" fill={NHA[1]} />} />
      {/* ngân hàng */}
      <path d="M352 292l64-34 64 34z" fill="#2c61a8" />
      <rect x="358" y="292" width="122" height="88" fill={NHA[2]} />
      {[368, 392, 416, 440, 464].map((x) => <rect key={x} className="kt-den" x={x} y="302" width="9" height="66" fill={DEN} />)}
      {/* máy bay */}
      <path className="kt-may-bay" d="M382 92l54-14 14-15 9 1-6 17 8 2-1 4-22 3-30 29-8 1 13-26-25 3z" fill="#e8f1ff" />
      {/* xe buýt */}
      <rect x="226" y="346" width="78" height="30" fill="#e5463b" />
      {[232, 249, 266, 283].map((x) => <rect key={x} className="kt-den" x={x} y="351" width="13" height="10" fill={DEN} />)}
      <circle cx="243" cy="377" r="6" fill="#04122a" />
      <circle cx="287" cy="377" r="6" fill="#04122a" />
    </>
  );
}

function CongNghiep() {
  return (
    <>
      <Nha x={0} rong={54} cao={120} mau={NHA[1]} giong={21} />
      {/* nhà máy mái răng cưa và ống khói */}
      {[94, 128].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 262l4-${112 - i * 22}h16l4 ${112 - i * 22}z`} fill="#24548f" />
          <rect x={x + 3} y={164 + i * 22} width="18" height="7" fill="#e5463b" />
          <circle className="kt-khoi" cx={x + 18} cy={132 + i * 20} r="13" fill="#38598a" />
          <circle className="kt-khoi" cx={x + 38} cy={112 + i * 20} r="18" fill="#2b4a7a" />
        </g>
      ))}
      <path d="M66 380V262l40-30v30l40-30v30l40-30v30l40-30v148z" fill={NHA[2]} />
      <CuaSo x={78} y={282} cot={6} hang={2} rong={15} cao={16} ngang={24} doc={30} tiLe={0.85} giong={23} />
      <rect x="126" y="342" width="34" height="38" fill="#04122a" />
      {/* tòa nhà đang xây */}
      {[380, 340, 300, 260, 220].map((y, tang) => (
        <g key={y} fill={tang === 4 ? '#24548f' : NHA[1]}>
          <rect x="262" y={y - 6} width="104" height="6" />
          {tang < 4 ? [262, 294, 328, 360].map((x) => <rect key={x} x={x} y={y - 40} width="6" height="36" />) : null}
        </g>
      ))}
      <CuaSo x={274} y={308} cot={4} hang={2} rong={12} cao={14} ngang={24} doc={40} tiLe={0.7} giong={27} />
      {/* cần cẩu tháp */}
      <g stroke={DEN} strokeWidth="3" fill="none">
        <path d="M392 380V96M404 380V96M392 96h12M392 120l12 24-12 24 12 24-12 24 12 24-12 24 12 24-12 24 12 24-12 24" />
        <path d="M398 62l-6 34M398 62l6 34M398 66L268 92M398 66l66 26M250 96h216M250 104h216" />
        <path d="M296 104v62" />
      </g>
      <rect x="282" y="166" width="28" height="14" fill="#e5463b" />
      <rect x="446" y="104" width="20" height="16" fill="#e8f1ff" />
      {/* thùng hàng */}
      {[[410, '#e5463b', 356], [445, '#2f8fd0', 356], [424, '#ff9d4d', 332]].map(([x, mau, y]) => (
        <rect key={x} x={x} y={y} width="34" height="24" fill={mau} />
      ))}
    </>
  );
}

function NhaMang({ x, rong, cao }) {
  const y = 380 - cao;
  const nan = [0.2, 0.4, 0.6, 0.8].map((k) => x + rong * k);
  return (
    <>
      <path className="kt-den" d={`M${x} 380V${y + cao * 0.45}q${rong / 2} -${cao * 0.8} ${rong} 0V380z`} fill="#c8e98a" />
      <path d={`M${x} 380V${y + cao * 0.45}q${rong / 2} -${cao * 0.8} ${rong} 0V380`} stroke="#eaf7d2" strokeWidth="3" fill="none" />
      {nan.map((nx) => <path key={nx} d={`M${nx} 380V${y + cao * 0.2}`} stroke="#eaf7d2" strokeWidth="1.5" />)}
      {nan.map((nx, i) => <circle key={nx} cx={nx - rong * 0.1} cy="368" r={i % 2 ? 11 : 13} fill="#2f8f4e" />)}
    </>
  );
}

function NongNghiep() {
  return (
    <>
      <path d="M-4 380V316q70-44 150-20t150-10 190 22v72z" fill="#0f3a4d" />
      <NhaMang x={22} rong={132} cao={86} />
      <NhaMang x={164} rong={112} cao={74} />
      {/* pin mặt trời */}
      {[304, 350].map((x) => (
        <g key={x}>
          <path d={`M${x} 352l12-34h36l-12 34z`} fill="#2f6fc0" stroke="#9cc6f5" strokeWidth="2" />
          <path d={`M${x + 6} 335h36M${x + 14} 318l-3 34M${x + 28} 318l-6 34`} stroke="#9cc6f5" strokeWidth="1.2" fill="none" />
          <path d={`M${x + 20} 352v28`} stroke="#9cc6f5" strokeWidth="3" />
        </g>
      ))}
      {/* bò sữa */}
      <g transform="translate(404 336)">
        <path d="M6 10h40l8-8 12 4-4 10-8 2-2 12H12Q4 26 6 10z" fill="#f3efe4" />
        <path d="M16 11h12q2 10-6 10t-6-10zM36 20h10v9H34q-2-6 2-9z" fill="#3a2a25" />
        <path d="M12 28h6v16h-6zM22 28h6v16h-6zM36 28h6v16h-6zM46 28h6v16h-6z" fill="#f3efe4" />
        <path d="M6 12q-6 4-4 16" stroke="#f3efe4" strokeWidth="2.5" fill="none" />
      </g>
      {/* trăng */}
      <circle className="kt-den" cx="396" cy="92" r="30" fill="#fff3c4" />
      <circle cx="384" cy="84" r="26" fill={DEM} />
    </>
  );
}

const CANH = { 1: DichVu, 2: CongNghiep, 3: NongNghiep };

export default function CanhKinhTe({ vung }) {
  const Canh = CANH[vung];
  return (
    <svg viewBox="0 0 480 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="480" height="400" fill={DEM} />
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={ngauNhien(vung * 40 + i) * 480} cy={ngauNhien(vung * 80 + i) * 190} r={i % 3 ? 1.2 : 2} fill="#8fb4e6" />
      ))}
      <Canh />
      <rect y="380" width="480" height="20" fill="#061833" />
    </svg>
  );
}
