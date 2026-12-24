import './TaiLieuHocTap.css';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrangNoiDung, DauTrang, DauMuc, itChuyenDong } from '../../components/noidung/NoiDung';
import { CanhThanhPho, CanhBien, CanhLangNghe, SachMo } from './CanhVung';

// Ba tài liệu giáo dục địa phương lớp 4. Số trang và dung lượng lấy từ chính các file PDF.
const TAI_LIEU = [
  { ma: 'hcm', file: '/documents/LOP 4 - TP. HO CHI MINH.pdf', bia: '/images/tailieu_hoctap_3.webp', trang: 68, mb: 15.7, Canh: CanhThanhPho },
  { ma: 'brvt', file: '/documents/LOP 4 - BA RIA - VUNG TAU.pdf', bia: '/images/tailieu_hoctap_4.png', trang: 73, mb: 7.7, Canh: CanhBien },
  { ma: 'bd', file: '/documents/LOP 4 - BINH DUONG.pdf', bia: '/images/tailieu_hoctap_5.png', trang: 56, mb: 15.9, Canh: CanhLangNghe },
];

export default function TaiLieuHocTap() {
  const { t, i18n } = useTranslation();
  const [dangDoc, setDangDoc] = useState(null);
  const phongDoc = useRef(null);

  const cacSach = useMemo(
    () =>
      TAI_LIEU.map((s) => ({
        ...s,
        vung: t(`common.regions.${s.ma}`),
        ten: t(`learning_page.documents.list.${s.ma}_title`),
        moTa: t(`learning_page.documents.list.${s.ma}_desc`),
        thongTin: t('learning_page.documents.facts', { trang: s.trang, mb: s.mb.toLocaleString(i18n.language) }),
      })),
    [t, i18n.language]
  );
  const sach = cacSach.find((s) => s.ma === dangDoc);

  const doc = (ma) => {
    setDangDoc(ma);
    setTimeout(() => phongDoc.current?.scrollIntoView({ behavior: itChuyenDong() ? 'auto' : 'smooth', block: 'start' }), 60);
  };

  return (
    <TrangNoiDung ma="tai-lieu">
      <DauTrang
        anh="/images/tailieu_hoctap_1.webp"
        canh="50% 60%"
        veMuc="/hoc-tap"
        tenMuc={t('learning_page.badge_corner')}
        tenTrang={t('learning_page.badge_doc')}
        tieuDe={t('learning_page.documents.hero_title')}
        nhan={t('learning_page.documents.hero_highlight')}
        moTa={t('learning_page.documents.hero_desc')}
        yChinh={[1, 2, 3].map((i) => [t(`learning_page.documents.stat${i}_title`), t(`learning_page.documents.stat${i}_desc`)])}
      />

      <main>
        <div className="nd-khung tl-mo">
          <DauMuc tieuDe={t('learning_page.documents.sec_title')} />
        </div>

        <section className="tl-ke">
          {cacSach.map(({ ma, bia, vung, ten, moTa, thongTin, Canh }) => (
            <article key={ma} className={`tl-cuon tl-cuon-${ma}${dangDoc === ma ? ' tl-dang-doc' : ''}`}>
              <div className="tl-canh">
                <Canh />
                <span className="tl-sach">
                  <img src={bia} alt={ten} />
                </span>
              </div>
              <div className="tl-chu">
                <h3>{vung}</h3>
                <p>{moTa}</p>
                <p className="tl-thong-tin">{thongTin}</p>
                <button type="button" onClick={() => doc(ma)} aria-label={`${t('learning_page.documents.btn_read')}: ${ten}`}>
                  {t('learning_page.documents.btn_read')} <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </button>
              </div>
            </article>
          ))}
        </section>

        <section className="tl-phong" ref={phongDoc}>
          <div className="nd-khung">
            <DauMuc tieuDe={t('learning_page.documents.canvas_title')} moTa={t('learning_page.documents.canvas_desc')} />

            <div className="tl-chon">
              {cacSach.map(({ ma, vung }) => (
                <button key={ma} type="button" aria-pressed={dangDoc === ma} onClick={() => setDangDoc(ma)}>
                  {vung}
                </button>
              ))}
            </div>

            {sach ? (
              <div className="tl-doc">
                <div className="tl-doc-dau">
                  <strong>{t('learning_page.documents.viewing', { title: sach.ten })}</strong>
                  <div>
                    <a href={sach.file} target="_blank" rel="noreferrer">
                      {t('learning_page.documents.btn_new_tab')}
                    </a>
                    <button type="button" onClick={() => setDangDoc(null)}>
                      {t('learning_page.documents.btn_close')}
                    </button>
                  </div>
                </div>
                {/* #toolbar=1 để có sẵn công cụ phóng to, in và lưu của trình duyệt */}
                <iframe loading="lazy" src={`${sach.file}#toolbar=1&navpanes=0&view=FitH`} title={sach.ten}></iframe>
              </div>
            ) : (
              <div className="tl-trong">
                <SachMo />
                <div>
                  <h3>{t('learning_page.documents.empty_title')}</h3>
                  <p>{t('learning_page.documents.empty_desc')}</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </TrangNoiDung>
  );
}
