// Khung tranh còn để trống trong trò Giải Mã Bí Ẩn. Đoán đúng thì khung sáng lên với bông sen;
// không vẽ mặt người, vì đây là các nhân vật lịch sử có thật.
const CANH_SEN = [[-68, 0.86, '#e8628f'], [68, 0.86, '#e8628f'], [-44, 1, '#f08bb4'], [44, 1, '#f08bb4'], [-20, 1.08, '#f7b3cd'], [20, 1.08, '#f7b3cd'], [0, 1.14, '#fbd3e2']];

export default function KhungTranh({ dung }) {
  return (
    <svg className={`gm-khung${dung ? ' gm-sang' : ''}`} viewBox="0 0 300 380" aria-hidden="true">
      <path d="M150 0v34" stroke="#c98a1b" strokeWidth="5" />
      <circle cx="150" cy="8" r="7" fill="#c98a1b" />
      <path d="M10 34h280v336H10z" fill="#c98a1b" />
      <path d="M24 48h252v308H24z" fill="#8a5a10" />
      {dung ? (
        <>
          <path d="M36 60h228v284H36z" fill="#c2272d" />
          <circle cx="150" cy="196" r="96" fill="#ffd04d" />
          <path d="M150 262q-6 40 4 82" stroke="#1c6b45" strokeWidth="9" fill="none" />
          <path d="M52 330q50-44 98-6-52 34-98 6zM248 316q-44-34-88 0 46 32 88 0z" fill="#2f8f5b" />
          {CANH_SEN.map(([goc, k, mau]) => <path key={goc} d="M0 0q-34-46 0-112 34 66 0 112z" fill={mau} transform={`translate(150 266) rotate(${goc}) scale(${k})`} />)}
          <path d="M122 254q28 22 56 0-6 20-28 20t-28-20z" fill="#1c6b45" />
        </>
      ) : (
        <>
          <path d="M36 60h228v284H36z" fill="#3f1d08" />
          <path d="M62 344q0-94 88-94t88 94z" fill="#6b3410" />
          <path d="M132 224h36v40q-18 16-36 0z" fill="#7d4218" />
          <circle cx="150" cy="184" r="54" fill="#7d4218" />
          <text x="150" y="214" textAnchor="middle" fill="#ffd04d" fontFamily="Montserrat, sans-serif" fontWeight="900" fontSize="86">?</text>
        </>
      )}
    </svg>
  );
}
