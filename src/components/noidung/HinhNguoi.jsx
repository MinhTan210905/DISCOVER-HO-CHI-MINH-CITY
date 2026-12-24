// Hình người vẽ phẳng dùng chung cho các trang nội dung. Mỗi dáng nằm trong khung 40 x 74.

export const DA = ['#f3c9a1', '#e3ad82', '#d49a70'];
export const AO = ['#e5463b', '#ffd04d', '#2f8fd0', '#17808f', '#ff9d4d', '#3aa86c', '#f08bb4', '#7d6bd0'];
export const TOC = '#2a1e1c';

export const DANG_NGUOI = {
  nam: ({ da, ao }) => (
    <>
      <path d="M3 74V48q0-14 17-14t17 14v26z" fill={ao} />
      <path d="M16 26h8v10q-4 4-8 0z" fill={da} />
      <circle cx="20" cy="19" r="10" fill={da} />
      <path d="M9 19Q8 6 20 6t11 13q-3-6-11-6T9 19z" fill={TOC} />
    </>
  ),
  nu: ({ da, ao }) => (
    <>
      <path d="M8 18Q8 5 20 5t12 13v18H8z" fill={TOC} />
      <path d="M5 74l3-28q2-12 12-12t12 12l3 28z" fill={ao} />
      <path d="M16 26h8v10q-4 4-8 0z" fill={da} />
      <circle cx="20" cy="19" r="9" fill={da} />
      <path d="M11 18q1-9 9-9t9 9q-5-4-9-4t-9 4z" fill={TOC} />
    </>
  ),
  nonLa: ({ da, ao }) => (
    <>
      <path d="M5 74l3-28q2-12 12-12t12 12l3 28z" fill={ao} />
      <path d="M16 26h8v10q-4 4-8 0z" fill={da} />
      <circle cx="20" cy="20" r="9" fill={da} />
      <path d="M1 18L20 3l19 15q-19 5-38 0z" fill="#f0d79a" />
    </>
  ),
  hocSinh: ({ da }) => (
    <g transform="translate(3 13) scale(.85)">
      <path d="M4 74V48q0-13 16-13t16 13v26z" fill="#fff" />
      <path d="M12 36q8 7 16 0l-6 9 3 13-5-4-5 4 3-13z" fill="#e5463b" />
      <circle cx="20" cy="20" r="11" fill={da} />
      <path d="M8 20Q7 7 20 7t12 13q-4-7-12-7T8 20z" fill={TOC} />
    </g>
  ),
  mucDong: ({ da }) => (
    <g transform="translate(3 13) scale(.85)">
      <path d="M4 74V48q0-13 16-13t16 13v26z" fill="#8a5a34" />
      <path d="M20 35v39" stroke="#6b4325" strokeWidth="2" />
      <circle cx="20" cy="20" r="11" fill={da} />
      <path d="M13 11q0-9 7-10 7 1 7 10-7-4-14 0z" fill={TOC} />
    </g>
  ),
  ongBa: ({ da, ao }) => (
    <>
      <path d="M4 74V50q0-14 16-14t16 14v24z" fill={ao} />
      <path d="M16 28h8v10q-4 4-8 0z" fill={da} />
      <circle cx="20" cy="21" r="10" fill={da} />
      <path d="M9 22Q8 9 20 9t11 13q-2-7-11-7T9 22z" fill="#dfe5ea" />
    </>
  ),
};

/** Đặt một người vào cảnh, chân chạm (x, y) */
export function NguoiTrongCanh({ dang, x, y, k = 1, da = 0, ao = 0, chan }) {
  const Dang = DANG_NGUOI[dang];
  return (
    <g transform={`translate(${x - 20 * k} ${y - (chan ? 100 : 74) * k}) scale(${k})`}>
      {chan ? <path d="M9 70h9v30H9zM22 70h9v30h-9z" fill={chan} /> : null}
      <Dang da={DA[da]} ao={AO[ao]} />
    </g>
  );
}
