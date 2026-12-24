// Hình của mỗi trò gợi đúng cách chơi: bảng ô chữ, túi mù, chữ cái xáo trộn
const O_CHU = ["CHỢBẾNT", "SÀIGÒNÀ", "THUYỀNU", "KÊNHPHỐ"];
const TUI_MU = ["xanh", "tim", "cam", "hong"];
const CHU_XAO = ["Â", "V", "N", "T", "H", "Ậ", "N"];

const HINH = {
  "tro-choi-vi-tri": (g) => <img className="bt-nhan-vat bt-nhun" src={g.image} alt="" />,
  "tro-choi-kinh-te": (g) => (
    <>
      <img className="bt-anh" src={g.image} alt="" />
      <div className="bt-o-chu" aria-hidden="true">
        {O_CHU.map((dong, h) => [...dong].map((chu, c) => <b key={`${h}${c}`} className={h === 1 && c < 6 ? "bt-trung" : undefined}>{chu}</b>))}
      </div>
    </>
  ),
  "tro-choi-dia-li-tu-nhien": () => TUI_MU.map((mau) => <img key={mau} className={`bt-tui bt-tui-${mau}`} src={`/images/tro_choi/dia_li_tu_nhien/tui_mu_${mau}.png`} alt="" />),
  "tro-choi-dan-cu": (g) => <img className="bt-nhan-vat bt-dung" src={g.image} alt="" />,
  "tro-choi-nhan-vat-lich-su": (g) => (
    <>
      <img className="bt-anh" src={g.image} alt="" />
      <div className="bt-xao" aria-hidden="true">{CHU_XAO.map((chu, i) => <b key={i}>{chu}</b>)}</div>
    </>
  ),
};

/** Bìa của một trò, dùng ở trang Trò chơi ôn tập và trang Kết quả của em. Kiểu dáng nằm trong BaiTap.css */
export default function BiaTroChoi({ game }) {
  return <div className="bt-hinh">{HINH[game.id]?.(game) ?? <img className="bt-anh" src={game.image} alt="" />}</div>;
}
