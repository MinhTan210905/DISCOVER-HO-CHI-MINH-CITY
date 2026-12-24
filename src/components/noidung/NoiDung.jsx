// Khung chung của các trang nội dung: đầu trang, tiêu đề mục, bản trình bày Canva, lời mời chơi.
// Mỗi trang chỉ còn phải lo phần nội dung riêng ở giữa.
import './NoiDung.css';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GameRedirect from '../common/GameRedirect';

export const itChuyenDong = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Biết khi nào một phần của trang đang hiện trên màn hình */
export function useTrongManHinh(nguong = 0.3) {
  const ref = useRef(null);
  const [trong, setTrong] = useState(false);

  useEffect(() => {
    const theoDoi = new IntersectionObserver(([muc]) => setTrong(muc.isIntersecting), { threshold: nguong });
    theoDoi.observe(ref.current);
    return () => theoDoi.disconnect();
  }, [nguong]);

  return [ref, trong];
}

/** Như trên, nhưng đã thấy một lần thì giữ luôn */
export function useDaXem(nguong) {
  const [ref, trong] = useTrongManHinh(nguong);
  const [daXem, setDaXem] = useState(false);

  useEffect(() => {
    if (trong) setDaXem(true);
  }, [trong]);

  return [ref, daXem];
}

/** Số chạy từ 0 lên khi phần số liệu hiện ra lần đầu */
export function SoChay({ den, chay, ngonNgu }) {
  const [so, setSo] = useState(den);

  useEffect(() => {
    if (!chay || itChuyenDong()) return undefined;
    let batDau;
    let khung;
    const buoc = (luc) => {
      batDau ??= luc;
      const phan = Math.min(1, (luc - batDau) / 1400);
      setSo(Math.round(den * (1 - (1 - phan) ** 3)));
      if (phan < 1) khung = requestAnimationFrame(buoc);
    };
    khung = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(khung);
  }, [chay, den]);

  return so.toLocaleString(ngonNgu);
}

/** Địa chỉ có ?den=... (bấm từ trang tìm kiếm) thì cuộn tới phần có data-den đó và nháy lên một cái */
function useNhayToi() {
  const den = useSearchParams()[0].get('den');

  useEffect(() => {
    if (!den || !/^[\w-]+$/.test(den)) return undefined;
    // lần sau để chỉnh lại khi ảnh phía trên tải xong làm trang dài ra
    const hen = [80, 500].map((cho) =>
      setTimeout(() => {
        const muc = document.querySelector(`[data-den="${den}"]`);
        muc?.scrollIntoView({ block: 'center', inline: 'center' });
        muc?.classList.add('nd-toi-noi');
      }, cho)
    );
    return () => hen.forEach(clearTimeout);
  }, [den]);
}

/** Vỏ ngoài. `ma` là tên ngắn của trang, ví dụ "kinh-te" */
export function TrangNoiDung({ ma, children }) {
  useEffect(() => {
    const lop = ['page-noi-dung-active', `page-${ma}-active`];
    document.body.classList.add(...lop);
    return () => document.body.classList.remove(...lop);
  }, [ma]);

  useNhayToi();

  return <div className={`nd-trang ${ma}-page`}>{children}</div>;
}

/** Đầu trang: ảnh tràn màn hình, tên trang chữ lớn, vài ý chính ở dưới */
export function DauTrang({ anh, canh, veMuc, tenMuc, tenTrang, tieuDe, nhan, moTa, yChinh }) {
  return (
    <section className="nd-hero">
      <img className="nd-hero-anh" src={anh} alt="" style={canh ? { objectPosition: canh } : undefined} />
      <div className="nd-khung nd-hero-chu">
        <p className="nd-crumb">
          <Link to={veMuc}>{tenMuc}</Link>
          <span aria-hidden="true">/</span>
          <span>{tenTrang}</span>
        </p>
        <h1>
          {tieuDe} {nhan ? <span>{nhan}</span> : null}
        </h1>
        <div className="nd-hero-duoi">
          <p>{moTa}</p>
          <dl>
            {yChinh.map(([ten, y]) => (
              <div key={ten}>
                <dt>{ten}</dt>
                <dd>{y}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function DauMuc({ tieuDe, moTa }) {
  return (
    <div className="nd-dau-muc">
      <h2>{tieuDe}</h2>
      {moTa ? <p>{moTa}</p> : null}
    </div>
  );
}

/** Dải nền tối có ba ý đứng cạnh nhau: [chữ lớn, nhãn, mô tả] */
export function BaY({ cac, chuVua }) {
  return (
    <section className={`nd-ba-y${chuVua ? ' nd-ba-y-vua' : ''}`}>
      <div className="nd-khung">
        {cac.map(([lon, nhan, moTa]) => (
          <div key={lon}>
            <h3>{lon}</h3>
            {nhan ? <strong>{nhan}</strong> : null}
            {moTa ? <p>{moTa}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Ba cảnh vẽ ghép liền thành một dải: [hình svg, tên, mô tả] */
export function DaiCanh({ cac }) {
  return (
    <div className="nd-dai-canh">
      {cac.map(([hinh, ten, moTa]) => (
        <article key={ten}>
          {hinh}
          <div>
            <h3>{ten}</h3>
            <p>{moTa}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Bản trình bày trên Canva. `tiLe` là chiều cao chia chiều rộng của bản đó */
export function TrinhBay({ tieuDe, moTa, src, ten, tiLe = 0.5625 }) {
  return (
    <section className={`nd-canvas${tiLe > 1 ? ' nd-canvas-doc' : ''}`}>
      <div className="nd-khung nd-canvas-luoi">
        <DauMuc tieuDe={tieuDe} moTa={moTa} />
        <div className="nd-canvas-embed" style={{ paddingBottom: `${tiLe * 100}%` }}>
          <iframe loading="lazy" src={src} allowFullScreen allow="fullscreen" title={ten}></iframe>
        </div>
      </div>
    </section>
  );
}

export function MoiChoi({ to, ten }) {
  return <GameRedirect to={to} gameName={ten} />;
}
