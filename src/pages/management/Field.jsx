/** Một ô nhập có nhãn, nằm trên dòng kẻ chấm giống trang đăng nhập */
export default function Field({ label, children }) {
  return (
    <label className="ql-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
