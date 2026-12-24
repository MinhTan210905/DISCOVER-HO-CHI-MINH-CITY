import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

/** Tên mục kèm nút Thêm ở bên phải. Form thêm chỉ hiện khi bấm, hoặc khi danh sách còn trống (`startOpen`). */
export default function DauMuc({ title, note, addLabel, startOpen = false, children }) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false); // đã mở một lần thì chỉ ẩn đi, để không mất mật khẩu vừa tạo

  const show = (value) => {
    setOpen(value);
    if (value) setOpened(true);
  };
  useEffect(() => {
    if (startOpen) show(true);
  }, [startOpen]);

  return (
    <>
      <div className="ql-main-head">
        {title ? <h2>{title}</h2> : null}
        {note ? <small>{note}</small> : null}
        <button type="button" className={`sd-btn${open ? ' ghost' : ''}`} aria-expanded={open} aria-controls={id} onClick={() => show(!open)}>
          {open ? t('management_page.sections.close_add') : addLabel}
        </button>
      </div>
      <div id={id} className="ql-add-body" hidden={!open}>{opened ? children : null}</div>
    </>
  );
}
