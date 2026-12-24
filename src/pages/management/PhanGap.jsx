import { useId, useState } from 'react';

/** Một mục thu nhỏ còn một dòng, bấm vào mới mở ra. `alert` là việc đang chờ, luôn thấy được dù chưa mở. */
export default function PhanGap({ title, note, alert, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  // Mở lần đầu mới dựng nội dung. Sau đó thu lại chỉ là ẩn đi, để chữ đang gõ
  // và mật khẩu vừa tạo (chỉ hiện một lần) không bị mất.
  const [opened, setOpened] = useState(false);

  const toggle = () => {
    setOpened(true);
    setOpen((value) => !value);
  };

  return (
    <section className="ql-gap">
      <h2>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle}>
          <span>{title}</span>
          {note ? <small>{note}</small> : null}
          {alert ? <strong>{alert}</strong> : null}
          <i className={`fa-solid fa-chevron-${open ? 'up' : 'down'}`} aria-hidden="true"></i>
        </button>
      </h2>
      <div id={id} className="ql-gap-body" hidden={!open}>{opened ? children : null}</div>
    </section>
  );
}
