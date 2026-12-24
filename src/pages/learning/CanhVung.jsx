// Ba cảnh vẽ phía sau ba cuốn sách: thành phố, biển và làng nghề miệt vườn.
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';

const khung = { viewBox: '0 0 480 640', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true };

const CuaSo = ({ x, y, cot, hang, mau }) => (
  <g fill={mau}>
    {Array.from({ length: cot * hang }, (_, i) => (
      <rect key={i} x={x + (i % cot) * 17} y={y + Math.floor(i / cot) * 24} width="8" height="12" />
    ))}
  </g>
);

const May = ({ x, y, k = 1 }) => (
  <g className="tl-may">
    <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 0h104a20 20 0 0 0 0-40q-6-30-36-26-22-26-46 2Q-6-62-10-30A15 15 0 0 0 0 0z" fill="#fff" />
  </g>
);

export function CanhThanhPho() {
  return (
    <svg {...khung}>
      <path d="M0 0h480v640H0z" fill="#ffc24d" />
      <circle cx="372" cy="150" r="78" fill="#ffe6a3" />
      <May x={40} y={128} k={0.9} />
      <path d="M0 640V300h54v-46h48v90h60V214h50v96h54v-60h40v-34h34v62h58v-34h40v96h42v306z" fill="#f79a3d" />
      {/* tòa Bitexco với sân đỗ trực thăng */}
      <path d="M34 560V262q4-84 46-136 40 58 42 136v298z" fill="#e5533c" />
      <path d="M78 126V86" stroke="#e5533c" strokeWidth="6" />
      <ellipse cx="128" cy="258" rx="30" ry="9" fill="#a3161a" />
      <CuaSo x={52} y={290} cot={4} hang={10} mau="#ffd98a" />
      {/* Landmark 81 */}
      <path d="M352 560V214h20v-44h18v-46h22v46h18v44h20v346z" fill="#c93027" />
      <path d="M401 124V74" stroke="#c93027" strokeWidth="7" />
      <CuaSo x={366} y={236} cot={5} hang={12} mau="#ffb35c" />
      <path d="M0 540h480v100H0z" fill="#8f1d22" />
      <path d="M0 540h480v12H0z" fill="#b8322a" />
      <Nguoi dang="hocSinh" x={70} y={606} k={1.35} da={0} chan="#2f4a8c" />
      <Nguoi dang="nu" x={420} y={600} k={1.35} da={1} ao={1} chan="#5a1418" />
    </svg>
  );
}

export function CanhBien() {
  return (
    <svg {...khung}>
      <path d="M0 0h480v640H0z" fill="#b5e8f6" />
      <circle cx="104" cy="148" r="62" fill="#fff3c4" />
      <May x={214} y={112} k={0.95} />
      <path d="M60 236q16-16 30 0 14-16 30 0M150 196q12-12 23 0 11-12 23 0" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M270 420q30-120 130-130 60 0 80 36v114z" fill="#4fa66a" />
      <path d="M330 420q40-70 150-60v80z" fill="#3a8c57" />
      {/* hải đăng */}
      <path d="M382 296l8-112h40l8 112z" fill="#fff" />
      <path d="M386 252l3-34h42l3 34z" fill="#e5463b" />
      <rect x="384" y="172" width="52" height="12" fill="#e5463b" />
      <rect x="394" y="142" width="32" height="30" fill="#ffd04d" />
      <path d="M388 142l22-22 22 22z" fill="#c93027" />
      <path d="M0 392q60-16 120 0t120 0 120 0 120 0v248H0z" fill="#17a3c4" />
      <path d="M0 470q60-16 120 0t120 0 120 0 120 0v170H0z" fill="#0f87a8" />
      <g className="tl-thuyen">
        <path d="M24 440h112q-10 34-34 34H56q-24-4-32-34z" fill="#c93027" />
        <path d="M24 440h112l-3 9H27z" fill="#fff" />
        <path d="M76 440V356l46 66z" fill="#fff" />
        <path d="M70 440v-72l-34 56z" fill="#ffd04d" />
      </g>
      <path d="M0 566q120-40 240-20t240-14v108H0z" fill="#f7dc9b" />
      <g transform="translate(430 640)">
        <path d="M-14 0q-14-90 8-168h12Q-4-86 10 0z" fill="#8a5a34" />
        {[-150, -112, -74, -30, 8].map((g) => <path key={g} transform={`translate(0 -170) rotate(${g})`} d="M0 0q46-26 92 8-50-4-92 6z" fill="#2f8f4e" />)}
      </g>
      <path d="M44 612l9-19 9 19 20 2-15 13 5 20-19-11-19 11 5-20-15-13z" fill="#ff8f4d" />
    </svg>
  );
}

export function CanhLangNghe() {
  return (
    <svg {...khung}>
      <path d="M0 0h480v640H0z" fill="#dff2c4" />
      <circle cx="364" cy="132" r="58" fill="#ffd04d" />
      <May x={50} y={120} k={0.85} />
      <path d="M0 360q90-70 210-24t270-26v330H0z" fill="#a5d77a" />
      {/* nhà xưởng */}
      <path d="M0 470V300l54-34v34l54-34v34l54-34v204z" fill="#fff6e0" />
      <path d="M0 300l54-34v34l54-34v34l54-34v16L0 316z" fill="#e5703b" />
      <path d="M18 226h26v70H18z" fill="#c4562a" />
      <g className="tl-khoi" fill="#fff"><circle cx="34" cy="204" r="16" /><circle cx="54" cy="180" r="21" /></g>
      <CuaSo x={20} y={344} cot={8} hang={2} mau="#6fb7c9" />
      {/* cây măng cụt */}
      <path d="M398 520q-8-90 4-150h18q-2 80 14 150z" fill="#7b4a2b" />
      <path d="M312 330q-10-60 46-74 14-54 66-44 52-8 62 42v116q-40 34-84 14-66 20-90-54z" fill="#2f8f4e" />
      {[[352, 316], [396, 268], [440, 316], [404, 354], [458, 262]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="16" fill="#5a2348" />
          <path d="M-11-12q11 9 22 0-3-9-11-9t-11 9z" fill="#a5d77a" />
        </g>
      ))}
      <path d="M0 470q130-34 250-6t230-10v186H0z" fill="#5fae4a" />
      <path d="M0 560h480v80H0z" fill="#3f8a3a" />
      {/* lu gốm */}
      {[[52, 628, 1.15, '#c4562a'], [112, 634, 0.85, '#a3411f'], [424, 630, 1.2, '#c4562a']].map(([x, y, k, mau]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-18 0q-28-32-12-60h60q16 28-12 60z" fill={mau} />
          <path d="M-22-70h44v12h-44z" fill="#7b2f17" />
          <path d="M-35-36q35 14 70 0" stroke="#ffd98a" strokeWidth="5" fill="none" />
        </g>
      ))}
    </svg>
  );
}

/** Cuốn sách mở, hiện khi chưa chọn tài liệu nào */
export function SachMo() {
  return (
    <svg className="tl-sach-mo" viewBox="0 0 520 300" aria-hidden="true">
      <path d="M20 62q130-44 240 14Q370 18 500 62v206q-130-34-240 14Q150 234 20 268z" fill="#e5463b" />
      <path d="M36 46q124-38 224 22v196Q160 210 36 244z" fill="#fff" />
      <path d="M484 46q-124-38-224 22v196q100-54 224-20z" fill="#eaf2f7" />
      <path d="M66 86q90-20 160 14M66 120q90-20 160 14M66 154q90-20 160 14" stroke="#b9cbd8" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M302 196v-62h22v-24h20v24h18v-46h24v46h22v-18h26v66q-66-12-132 14z" fill="#17a3c4" />
      <circle cx="318" cy="92" r="15" fill="#ffd04d" />
    </svg>
  );
}
