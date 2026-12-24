// Khung chung của chín trò chơi: đầu trang, màn kết quả, hộp hỏi lại.
// Mỗi trò chỉ còn phải lo phần chơi của mình ở giữa.
import './KhungTroChoi.css';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrangNoiDung } from '../../components/noidung/NoiDung';
import { NguoiTrongCanh as Nguoi } from '../../components/noidung/HinhNguoi';
import { Cup, HinhChang } from './BanDoTroChoi';
import { GAME_DEFS } from './gameDefs';

const thuTu = (ma) => GAME_DEFS.findIndex((g) => g.id === `tro-choi-${ma}`);

/**
 * `so` là các số liệu góc phải: [[nhãn, giá trị], ...]
 * `vach` là dải câu hỏi: { ketQua: [true, false, null...], dang, chon }
 */
export function KhungTroChoi({ ma, ten, phu, so = [], vach, lop = '', children, ...rest }) {
  const { t } = useTranslation();

  return (
    <TrangNoiDung ma="choi">
      <div className={`tg tg-${ma} ${lop}`} {...rest}>
        <div className="tg-dau">
          <div className="nd-khung">
            <div>
              <Link to="/bai-tap" className="tg-ve">
                <i className="fas fa-arrow-left" aria-hidden="true"></i> {t('minigames.common.back')}
              </Link>
              <h1>
                <b>{thuTu(ma) + 1}</b> {ten}
              </h1>
              <p>{phu}</p>
            </div>
            <dl>
              {so.map(([nhan, gia]) => (
                <div key={nhan}>
                  <dt>{nhan}</dt>
                  <dd>{gia}</dd>
                </div>
              ))}
            </dl>
          </div>
          {vach ? <VachCau {...vach} /> : null}
        </div>
        {children}
      </div>
    </TrangNoiDung>
  );
}

/** Mỗi câu một vạch: xanh là đúng, đỏ là sai, vàng là câu đang làm */
function VachCau({ ketQua, dang, chon }) {
  const { t } = useTranslation();
  const lop = (kq, i) => [kq === true && 'tg-dung', kq === false && 'tg-sai', i === dang && 'tg-dang'].filter(Boolean).join(' ') || undefined;

  return (
    <div className="tg-vach">
      {ketQua.map((kq, i) =>
        chon ? (
          <button key={i} type="button" className={lop(kq, i)} aria-current={i === dang ? 'step' : undefined} aria-label={t('minigames.common.go_to', { count: i + 1 })} onClick={() => chon(i)} />
        ) : (
          <i key={i} className={lop(kq, i)} />
        )
      )}
    </div>
  );
}

// Trò có nền vàng thì sao phải đổi màu mới nổi
const MAU_SAO = { 'vi-tri': '#d8231f', 'am-thuc': '#e8772e' };

const Sao = ({ sang, tre, mau }) => (
  <svg viewBox="0 0 60 58" className={sang ? 'tg-sao-sang' : undefined} style={{ animationDelay: `${tre}s` }} aria-hidden="true">
    <path fill={sang ? mau : 'none'} stroke={sang ? mau : 'currentColor'} strokeWidth="3" strokeLinejoin="round" d="M30 2l8.600 18.200 19.400 2.700-14.100 13.900 3.500 19.900L30 47.200l-17.400 9.500 3.500-19.900L2 22.900l19.400-2.700z" />
  </svg>
);

/** Màn cuối của mỗi trò */
export function KetQua({ ma, tieuDe, loi, diem, sao, so = [], phaoHoa, choiLai, children }) {
  const { t } = useTranslation();
  const i = thuTu(ma);
  const ke = GAME_DEFS[i + 1];

  useEffect(() => {
    phaoHoa?.();
    // chỉ bắn một lần khi màn này vừa hiện
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TrangNoiDung ma="choi">
      <div className={`tg tg-${ma} tg-ket`}>
        <div className="nd-khung">
          <div className="tg-ket-chu">
            <p className="tg-sao" role="img" aria-label={t('minigames.common.stars', { count: sao })}>
              {[1, 2, 3].map((n) => <Sao key={n} sang={n <= sao} tre={0.15 * n} mau={MAU_SAO[ma] ?? '#ffd04d'} />)}
            </p>
            <h1 dangerouslySetInnerHTML={{ __html: tieuDe }} />
            <p className="tg-diem">
              <strong>{diem}</strong> {t('minigames.common.points')}
            </p>
            <p className="tg-ket-loi" dangerouslySetInnerHTML={{ __html: loi }} />
            {so.length ? (
              <dl>
                {so.map(([nhan, gia]) => (
                  <div key={nhan}>
                    <dt>{nhan}</dt>
                    <dd>{gia}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="tg-nut-hang">
              {choiLai.lam ? (
                <button type="button" className="tg-nut" onClick={choiLai.lam}>
                  <i className="fas fa-rotate-right" aria-hidden="true"></i> {choiLai.nhan}
                </button>
              ) : (
                <span className="tg-nut tg-khoa">
                  <i className="fas fa-lock" aria-hidden="true"></i> {choiLai.nhan}
                </span>
              )}
              <Link to="/bai-tap" className="tg-nut tg-vien">{t('minigames.common.back')}</Link>
            </div>
            <p className="tg-di-tiep">
              <Link to={GAME_DEFS[i].lesson}>{t('minigames.common.lesson')}</Link>
              {ke ? <Link to={ke.route}>{t('minigames.common.next_stop', { name: t(ke.nameKey) })}</Link> : null}
            </p>
          </div>
          <CanhMung so={i} sao={sao} />
        </div>
        {children}
      </div>
    </TrangNoiDung>
  );
}

/** Hình của chặng vừa qua, các bạn nhỏ đứng mừng; đủ ba sao thì có cúp */
function CanhMung({ so, sao }) {
  return (
    <svg className="tg-canh-mung" viewBox="0 0 640 620" aria-hidden="true">
      <circle cx="330" cy="290" r="250" fill="#ffd04d" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M330 290L306 12h48z" fill="#ffdf85" transform={`rotate(${i * 30} 330 290)`} />)}
      <path d="M40 530q290-96 580 0v90H40z" fill="#86cd69" />
      <path d="M0 566q320-60 640 0v54H0z" fill="#5fb04e" />
      <g transform="translate(330 506) scale(2.15)"><HinhChang so={so} /></g>
      <Nguoi dang="hocSinh" x={96} y={600} k={1.75} da={0} chan="#2f4a8c" />
      <Nguoi dang="hocSinh" x={176} y={612} k={1.75} da={1} chan="#2f4a8c" />
      {sao === 3 ? <g transform="translate(540 604) scale(1.35)"><Cup /></g> : <Nguoi dang="hocSinh" x={540} y={606} k={1.75} da={2} chan="#2f4a8c" />}
    </svg>
  );
}

/** Hộp hỏi lại. `huy` có thể bỏ trống khi chỉ cần một nút */
export function HopThoai({ mo, tieuDe, loi, huy, dongY, dong }) {
  useEffect(() => {
    if (!mo) return undefined;
    const phim = (e) => e.key === 'Escape' && dong();
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [mo, dong]);

  if (!mo) return null;
  return (
    <div className="tg-hop-nen" onClick={dong}>
      <div className="tg-hop" role="dialog" aria-modal="true" aria-label={tieuDe} onClick={(e) => e.stopPropagation()}>
        <h2>{tieuDe}</h2>
        <p>{loi}</p>
        <div className="tg-nut-hang">
          <button type="button" className="tg-nut" autoFocus onClick={dongY.lam}>{dongY.nhan}</button>
          {huy ? <button type="button" className="tg-nut tg-vien" onClick={dong}>{huy}</button> : null}
        </div>
      </div>
    </div>
  );
}
