// Bàn xếp chữ dùng chung cho Giải Mã Bí Ẩn và Đuổi Hình Bắt Chữ:
// các chữ cái xáo trộn, hàng ô đáp án, nút kiểm tra. Phần tính đúng sai nằm ở từng trò.
import './BanXepChu.css';
import { useTranslation } from 'react-i18next';

/**
 * `nhan` là lời của từng trò: { chu, dapAn, dung, sai, kiemTra, xoa, tiep, lamLai }
 * `batDau(e, i)` chạy khi chạm vào chữ thứ i, `boChu(i)` khi bấm vào ô đáp án thứ i
 */
export default function BanXepChu({ nhan, chu, daDat, dangKeo, dapAn, ketQua, batDau, boChu, kiemTra, xoa, tiep, lamLai }) {
  const { t } = useTranslation();
  const tu = dapAn.split(' ');

  return (
    <div className={`xc${ketQua ? ` xc-${ketQua === 'correct' ? 'dung' : 'sai'}` : ''}`}>
      <h2>{nhan.chu}</h2>
      <div className="xc-chu">
        {chu.map((c, i) => {
          const dung = daDat.includes(i) || dangKeo?.tileIdx === i;
          return (
            <button
              key={i}
              type="button"
              className={dung ? 'xc-het' : undefined}
              disabled={dung || !!ketQua}
              onPointerDown={(e) => batDau(e, i)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                batDau(e, i);
                document.dispatchEvent(new Event('pointerup'));
              }}
            >
              {c}
            </button>
          );
        })}
      </div>

      <h2>{nhan.dapAn}</h2>
      <div className="xc-dap-an">
        {tu.map((w, wi) => {
          const truoc = tu.slice(0, wi).join('').length;
          return (
            <div key={wi}>
              {[...w].map((_, ci) => {
                const i = truoc + ci;
                const c = daDat[i] != null ? chu[daDat[i]] : '';
                return (
                  <button key={i} type="button" data-box-idx={i} className={c ? 'xc-co' : undefined} onClick={() => boChu(i)} disabled={!!ketQua} aria-label={c || t('minigames.common.empty_box', { count: i + 1 })}>
                    {c}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <p className="xc-loi" aria-live="polite">
        {ketQua ? (
          <>
            <i className={ketQua === 'correct' ? 'fas fa-check' : 'fas fa-xmark'} aria-hidden="true"></i> {ketQua === 'correct' ? nhan.dung : nhan.sai}
          </>
        ) : null}
      </p>

      <div className="tg-nut-hang">
        {ketQua ? (
          <>
            <button type="button" className="tg-nut" onClick={tiep}>
              {nhan.tiep} <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
            <button type="button" className="tg-nut tg-vien" onClick={lamLai}>{nhan.lamLai}</button>
          </>
        ) : (
          <>
            <button type="button" className="tg-nut" onClick={kiemTra} disabled={daDat.some((v) => v === null)}>{nhan.kiemTra}</button>
            <button type="button" className="tg-nut tg-vien" onClick={xoa}>{nhan.xoa}</button>
          </>
        )}
      </div>

      {dangKeo ? (
        <b className={`xc-bong${dangKeo.snapBack ? ' xc-ve' : ''}`} style={{ left: dangKeo.x, top: dangKeo.y }} aria-hidden="true">
          {chu[dangKeo.tileIdx]}
        </b>
      ) : null}
    </div>
  );
}
