// Trang Dân cư: đám đông 140 người và năm bộ trang phục
import { AO, DA, DANG_NGUOI, TOC } from '../../components/noidung/HinhNguoi';

const THU_TU = ['nam', 'nu', 'hocSinh', 'nonLa', 'nam', 'nu', 'ongBa', 'nu', 'hocSinh', 'nam', 'nonLa'];

/** Mỗi hình là 100.000 người, 140 hình là 14 triệu */
export function DamDong({ hien, moTa }) {
  return (
    <div className={`dc-dam-dong${hien ? ' dc-hien' : ''}`} role="img" aria-label={moTa}>
      {Array.from({ length: 140 }, (_, i) => {
        const Dang = DANG_NGUOI[THU_TU[(i * 5 + Math.floor(i / 11)) % THU_TU.length]];
        return (
          <svg key={i} viewBox="0 0 40 74" style={{ '--lech': `${(i * 37) % 23 - 11}%`, '--cao': `${(i * 29) % 13 - 6}%`, transitionDelay: `${((i * 53) % 140) * 7}ms` }}>
            <Dang da={DA[(i * 7) % 3]} ao={AO[(i * 3 + Math.floor(i / 8)) % AO.length]} />
          </svg>
        );
      })}
    </div>
  );
}

const Mat = () => (
  <g>
    <circle cx="109" cy="96" r="3.2" fill={TOC} />
    <circle cx="131" cy="96" r="3.2" fill={TOC} />
    <path d="M112 108q8 7 16 0" stroke="#b5532f" strokeWidth="3" strokeLinecap="round" fill="none" />
    <circle cx="100" cy="106" r="5" fill="#f08b7a" opacity="0.5" />
    <circle cx="140" cy="106" r="5" fill="#f08b7a" opacity="0.5" />
  </g>
);

const Dau = ({ da = DA[0] }) => (
  <>
    <path d="M110 116h20v28q-10 8-20 0z" fill={da} />
    <circle cx="120" cy="92" r="32" fill={da} />
  </>
);

const Tay = ({ d, mau, da = DA[0], x, y }) => (
  <>
    <path d={d} stroke={mau} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={x} cy={y} r="9.5" fill={da} />
  </>
);

const TocMai = () => <path d="M88 94q-2-42 32-42t32 42q-8-22-32-22T88 94z" fill={TOC} />;
const Giay = ({ mau }) => <path d="M88 392q0-14 14-14h12v14zM152 392q0-14-14-14h-12v14z" fill={mau} />;

const TRANG_PHUC = {
  // áo dài và nón lá
  kinh: () => (
    <>
      <path d="M86 92q0-42 34-42t34 42v84q-34 14-68 0z" fill={TOC} />
      <Giay mau="#ff9d4d" />
      <path d="M94 240l-8 140h32l2-110 2 110h32l-8-140z" fill="#fff" />
      <path d="M90 150q30-16 60 0l6 28-10 44 24 138q-22 8-44 8l-6-120-6 120q-22 0-44-8l24-138-10-44z" fill="#3a9be0" />
      <Tay d="M93 160q-26 40-6 74l22 6" mau="#2f87c8" x={116} y={242} />
      <Tay d="M147 160q26 40 6 74l-22 6" mau="#2f87c8" x={126} y={242} />
      <path d="M120 236q-26-6-22-30 12 0 18 10-2-18 4-26 6 8 4 26 6-10 18-10 4 24-22 30z" fill="#ff8fb1" />
      <Dau />
      <path d="M106 138q14 10 28 0v10q-14 8-28 0z" fill="#2f87c8" />
      <TocMai />
      <Mat />
      <path d="M46 84L120 24l74 60q-74 20-148 0z" fill="#f2dba0" />
      <path d="M71 64q49 13 98 0M95 44q25 8 50 0" stroke="#d9b968" strokeWidth="2.5" fill="none" />
    </>
  ),
  // áo cổ đứng cài chéo, đèn lồng
  hoa: () => (
    <>
      <circle cx="91" cy="60" r="17" fill={TOC} />
      <circle cx="149" cy="60" r="17" fill={TOC} />
      <Giay mau="#7c1c1c" />
      <path d="M104 340h12v44h-12zM124 340h12v44h-12z" fill={DA[0]} />
      <path d="M90 150q30-14 60 0l6 30-8 40 16 132q-44 12-88 0l16-132-8-40z" fill="#d8352c" />
      <path d="M77 344q43 12 86 0l1 12q-44 12-88 0z" fill="#ffd04d" />
      <Tay d="M93 160q-22 38-10 78" mau="#bf2820" x={84} y={250} />
      <Tay d="M147 160q18 34 42 44" mau="#bf2820" x={196} y={206} />
      <Dau />
      <path d="M104 136q16 12 32 0v14q-16 10-32 0z" fill="#ffd04d" />
      <path d="M122 152q8 26 28 32" stroke="#ffd04d" strokeWidth="5" strokeLinecap="round" fill="none" />
      <TocMai />
      <Mat />
      <path d="M196 206v18" stroke="#8a4b2a" strokeWidth="4" />
      <ellipse cx="196" cy="252" rx="27" ry="30" fill="#ff7a50" />
      <path d="M182 226h28M182 278h28M196 222v60M182 230q-10 22 0 44M210 230q10 22 0 44" stroke="#ffd04d" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M196 282v24" stroke="#ffd04d" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  // áo dài Chăm, khăn trùm và dải thắt chéo
  cham: () => (
    <>
      <path d="M78 96q0-54 42-54t42 54l12 104q-54 22-108 0z" fill="#fff" />
      <Giay mau="#8a4b2a" />
      <path d="M90 150q30-14 60 0l6 30-6 38 20 156q-50 14-100 0l20-156-6-38z" fill="#1f8f68" />
      <Tay d="M93 160q-26 40-8 76l24 8" mau="#18785a" da={DA[1]} x={116} y={246} />
      <Tay d="M147 160q26 40 8 76l-24 8" mau="#18785a" da={DA[1]} x={126} y={246} />
      <path d="M96 148l58 66-10 12-60-66z" fill="#e5463b" />
      <path d="M99 160l46 53" stroke="#ffd04d" strokeWidth="4" strokeDasharray="7 6" />
      <path d="M90 214h60v14H90z" fill="#e5463b" />
      <path d="M94 221h52" stroke="#ffd04d" strokeWidth="4" strokeDasharray="7 6" />
      <Dau da={DA[1]} />
      <TocMai />
      <Mat />
      <path d="M78 100q-2-58 42-58t42 58q-6-36-42-36t-42 36z" fill="#fff" />
      <path d="M79 100q5-36 41-36t41 36" stroke="#e5463b" strokeWidth="5" strokeDasharray="6 4" fill="none" />
    </>
  ),
  // áo tầm vông, xà rông và khăn rằn
  khmer: () => (
    <>
      <circle cx="120" cy="48" r="16" fill={TOC} />
      <Giay mau="#8a4b2a" />
      <path d="M92 226h56l16 146q-44 12-88 0z" fill="#6b3fa0" />
      <path d="M81 330q39 10 78 0l3 28q-42 12-84 0z" fill="#ffd04d" />
      <path d="M86 344l10-9 10 11 10-9 10 9 10-9 10 9 10-11 6 6" stroke="#6b3fa0" strokeWidth="4" fill="none" />
      <path d="M90 150q30-14 60 0l6 30-8 52H92l-8-52z" fill="#e0559a" />
      <path d="M90 222h60v14H90z" fill="#ffd04d" />
      <Tay d="M93 160q-22 38-12 80" mau="#c9438a" da={DA[2]} x={82} y={252} />
      <Tay d="M147 160q22 38 12 80" mau="#c9438a" da={DA[2]} x={158} y={252} />
      <Dau da={DA[2]} />
      <TocMai />
      <Mat />
      <path d="M94 138q26 22 52 0l8 14q-14 14-28 16l4 58h-22l2-58q-14-4-24-16z" fill="#fff" />
      <path d="M97 148q23 16 46 0M100 158q20 10 40 0M112 172v54M121 172v54M110 184h18M110 198h18M110 212h18" stroke="#e5463b" strokeWidth="4" fill="none" />
      <circle cx="104" cy="52" r="7" fill="#fff" />
      <circle cx="104" cy="52" r="3" fill="#ffd04d" />
    </>
  ),
  // áo chàm, vòng bạc và khăn chàm của người Tày
  tay: () => (
    <>
      <path d="M84 96q0-46 36-46t36 46l4 52H80z" fill="#25377a" />
      <Giay mau="#8a4b2a" />
      <path d="M98 330h20v52H98zM122 330h20v52h-20z" fill="#1d2b60" />
      <path d="M90 150q30-14 60 0l6 30-8 40 18 120q-46 12-92 0l18-120-8-40z" fill="#2f489c" />
      <path d="M88 212h64v18H88z" fill="#49b6c9" />
      <path d="M134 230l10 62h-16l-4-62z" fill="#49b6c9" />
      <Tay d="M93 160q-26 40-6 74l22 8" mau="#25377a" x={116} y={244} />
      <Tay d="M147 160q26 40 6 74l-22 8" mau="#25377a" x={126} y={244} />
      <Dau />
      <path d="M98 146q22 34 44 0" stroke="#e8eef5" strokeWidth="6" fill="none" />
      <path d="M92 150q28 48 56 0" stroke="#c9d5e2" strokeWidth="5" fill="none" />
      <TocMai />
      <Mat />
      <path d="M82 96q-2-50 38-54 40 4 38 54-8-28-38-32-30 4-38 32z" fill="#2f489c" />
      <path d="M84 88q8-24 36-28 28 4 36 28" stroke="#49b6c9" strokeWidth="4" fill="none" />
    </>
  ),
};

export function TrangPhuc({ ten }) {
  const Bo = TRANG_PHUC[ten];
  return (
    <svg viewBox="30 16 200 378" aria-hidden="true">
      <Bo />
    </svg>
  );
}
