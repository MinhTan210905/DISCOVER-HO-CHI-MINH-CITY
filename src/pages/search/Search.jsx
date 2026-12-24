import './Search.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrangNoiDung } from '../../components/noidung/NoiDung';
import { taoChiMuc, timKiem, toDam } from '../../utils/timKiem';
import { TrongDong } from '../history/CanhNhanVat';
import { HinhChang } from '../learning/BanDoTroChoi';

const NHOM = [
  ['dia-li', 'header.geography'],
  ['lich-su', 'header.history'],
  ['van-hoa', 'header.culture'],
  ['hoc-tap', 'header.learning'],
];

const ToDam = ({ chu, cau }) => toDam(chu, cau).map(([doan, khop], i) => (khop ? <mark key={i}>{doan}</mark> : doan));

/** Hình của một kết quả: ảnh thật, trống đồng cho nhân vật, cảnh của trò chơi */
function Hinh({ muc }) {
  if (muc.anh) return <img src={muc.anh} alt="" loading="lazy" />;
  if (muc.trong) return <TrongDong />;
  return (
    <svg viewBox="-150 -170 300 200" aria-hidden="true">
      <HinhChang so={muc.tro} />
    </svg>
  );
}

export default function Search() {
  const { t } = useTranslation();
  const [thamSo, setThamSo] = useSearchParams();
  const tuDiaChi = thamSo.get('q') || '';
  const [cau, setCau] = useState(tuDiaChi);
  const [nhom, setNhom] = useState(null);
  const vuaGhi = useRef(tuDiaChi);

  // Địa chỉ đổi từ nơi khác (ô tìm trên đầu trang, nút quay lại) thì ô lớn đổi theo
  useEffect(() => {
    if (tuDiaChi === vuaGhi.current) return;
    vuaGhi.current = tuDiaChi;
    setCau(tuDiaChi);
  }, [tuDiaChi]);

  // Gõ tới đâu ra kết quả tới đó; ngừng gõ một chút thì ghi lên địa chỉ để gửi link cho nhau được
  useEffect(() => {
    const gon = cau.trim();
    if (gon === vuaGhi.current) return undefined;
    const hen = setTimeout(() => {
      vuaGhi.current = gon;
      setThamSo(gon ? { q: gon } : {}, { replace: true });
    }, 350);
    return () => clearTimeout(hen);
  }, [cau, setThamSo]);

  const chiMuc = useMemo(() => taoChiMuc(t), [t]);
  const ketQua = useMemo(() => timKiem(chiMuc, cau), [chiMuc, cau]);
  const cacNhom = NHOM.map(([ma, ten]) => [ma, t(ten), ketQua.filter((muc) => muc.nhom === ma).length]).filter(([, , so]) => so);
  const dangLoc = cacNhom.some(([ma]) => ma === nhom) ? nhom : null;
  const hienRa = dangLoc ? ketQua.filter((muc) => muc.nhom === dangLoc) : ketQua;
  const coGo = cau.trim().length > 1;
  const goiY = [].concat(t('search_page.suggestions', { returnObjects: true }));

  return (
    <TrangNoiDung ma="tim">
      <section className="tim-dau">
        <form className="nd-khung" role="search" onSubmit={(e) => e.preventDefault()}>
          <h1>
            <label htmlFor="tim-o">{t('search_page.page_title')}</label>
          </h1>
          <div className="tim-o">
            <input
              id="tim-o"
              type="search"
              value={cau}
              onChange={(e) => setCau(e.target.value)}
              placeholder={t('search_page.ask')}
              autoComplete="off"
              autoFocus
            />
            {cau ? (
              <button type="button" onClick={() => setCau('')} aria-label={t('search_page.clear_button')}>
                <i className="fas fa-xmark" aria-hidden="true"></i>
              </button>
            ) : (
              <i className="fas fa-search" aria-hidden="true"></i>
            )}
          </div>
          <p className="tim-goi-y">
            {t('search_page.try')}
            {goiY.map((chu) => <button key={chu} type="button" onClick={() => setCau(chu)}>{chu}</button>)}
          </p>
        </form>
      </section>

      {coGo && ketQua.length ? (
        <section className="nd-khung tim-ra">
          <div className="tim-dem">
            <p aria-live="polite">
              <strong>{hienRa.length}</strong> {t('search_page.count_label')}
            </p>
            {cacNhom.length > 1 ? (
              <div>
                {[[null, t('search_page.all'), ketQua.length], ...cacNhom].map(([ma, ten, so]) => (
                  <button key={ma ?? 'tat-ca'} type="button" aria-pressed={dangLoc === ma} onClick={() => setNhom(ma)}>
                    {ten} <span>{so}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <ol className="tim-danh-sach">
            {hienRa.map((muc) => (
              <li key={muc.ma} className={`tim-${muc.nhom}`}>
                <Link to={muc.to}>
                  <div className="tim-hinh"><Hinh muc={muc} /></div>
                  <div className="tim-chu">
                    <span>{t(`search_page.kinds.${muc.loai}`)}</span>
                    <h2><ToDam chu={muc.ten} cau={cau} /></h2>
                    {muc.moTa ? <p><ToDam chu={muc.moTa} cau={cau} /></p> : null}
                  </div>
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <>
          {coGo ? (
            <section className="nd-khung tim-khong" aria-live="polite">
              <h2>{t('search_page.none', { query: cau.trim() })}</h2>
              <p>{t('search_page.none_desc')}</p>
            </section>
          ) : null}
          <section className="tim-cot">
            {NHOM.map(([ma, ten]) => (
              <div key={ma} className={`tim-${ma}`}>
                <h2>{t(ten)}</h2>
                <ul>
                  {chiMuc.filter((muc) => muc.nhom === ma && muc.loai === 'page').map((muc) => (
                    <li key={muc.ma}>
                      <Link to={muc.to}>{muc.ten}</Link>
                      <p>{muc.moTa}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </>
      )}
    </TrangNoiDung>
  );
}
