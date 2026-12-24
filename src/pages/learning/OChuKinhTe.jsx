// Năm hình nhỏ cạnh năm từ khóa kinh tế, theo đúng thứ tự từ khóa trong bài.
// Chưa tìm ra thì hình còn mờ, tìm ra thì hiện màu.
const Khung = ({ children }) => (
  <svg viewBox="0 0 96 72" aria-hidden="true">{children}</svg>
);

const GiaoThong = () => (
  <Khung>
    <path d="M4 16h52v38H4z" fill="#ff9d4d" /><path d="M56 26h18l14 14v14H56z" fill="#ffd04d" /><path d="M62 31h10l9 9H62z" fill="#0b2a5b" />
    <path d="M12 16v38M24 16v38M36 16v38M48 16v38" stroke="#e8772e" strokeWidth="3" />
    <circle cx="22" cy="58" r="9" fill="#fff" /><circle cx="22" cy="58" r="4" fill="#0b2a5b" /><circle cx="70" cy="58" r="9" fill="#fff" /><circle cx="70" cy="58" r="4" fill="#0b2a5b" />
  </Khung>
);
const DuLich = () => (
  <Khung>
    <circle cx="72" cy="20" r="13" fill="#ffd04d" /><path d="M0 56q24-10 48 0t48 0v16H0z" fill="#3fb4d8" />
    <path d="M38 58V22" stroke="#fff" strokeWidth="4" /><path d="M8 30Q14 6 38 6t30 24z" fill="#ff6a5e" /><path d="M28 30q0-20 10-24 10 4 10 24z" fill="#fff" />
    <path d="M54 58l8-14h20" stroke="#ff9d4d" strokeWidth="5" strokeLinecap="round" fill="none" />
  </Khung>
);
const CoKhi = () => (
  <Khung>
    {[[36, 38, 1, '#a7c4e6'], [74, 24, 0.62, '#ffd04d']].map(([x, y, k, mau]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill={mau}>
        {[0, 45, 90, 135].map((g) => <path key={g} d="M-6-31H6v62H-6z" transform={`rotate(${g})`} />)}
        <circle r="23" /><circle r="9" fill="#0b2a5b" />
      </g>
    ))}
  </Khung>
);
const ChanNuoi = () => (
  <Khung>
    <path d="M12 26h50l10-10 16 6-6 14-10 2-2 14H22Q8 50 12 26z" fill="#fff" /><path d="M24 27h16q2 13-8 13t-8-13zM50 38h12v12H47q-2-8 3-12z" fill="#7b4a2b" />
    <path d="M20 48h8v20h-8zM32 48h8v20h-8zM52 48h8v20h-8zM64 48h8v20h-8z" fill="#fff" /><path d="M82 26h8v8h-8z" fill="#f3a6a0" /><path d="M12 28Q4 34 6 48" stroke="#fff" strokeWidth="4" fill="none" />
  </Khung>
);
const TrongTrot = () => (
  <Khung>
    <path d="M2 58h92v14H2z" fill="#a5693a" />
    {[20, 48, 76].map((x, i) => (
      <g key={x} transform={`translate(${x} 58) scale(${1 - (i % 2 ? 0 : 0.16)})`}><path d="M0 0v-40" stroke="#7ed48a" strokeWidth="5" /><path d="M0-22q-20 0-20-18 18 0 20 18zM0-32q20 0 20-18-18 0-20 18z" fill="#7ed48a" /></g>
    ))}
  </Khung>
);

export const HINH_TU_KHOA = [GiaoThong, DuLich, CoKhi, ChanNuoi, TrongTrot];
