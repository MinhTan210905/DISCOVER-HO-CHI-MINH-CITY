import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GAME_DEFS } from '../../pages/learning/gameDefs';

const TEN_TRANG = {
  '/dia-ly': 'header.geography',
  '/vi-tri': 'header.sub_geo_location',
  '/kinh-te': 'header.sub_geo_economy',
  '/tu-nhien': 'header.sub_geo_nature',
  '/dan-cu': 'header.sub_geo_population',
  '/lich-su': 'header.history',
  '/di-tich': 'header.sub_his_relics',
  '/nhan-vat': 'header.sub_his_figures',
  '/van-hoa': 'header.culture',
  '/am-thuc': 'header.sub_cul_food',
  '/lang-nghe': 'header.sub_cul_crafts',
  '/le-hoi': 'header.sub_cul_festivals',
  '/hoc-tap': 'header.learning',
  '/tai-lieu': 'header.sub_learn_documents',
  '/bai-tap': 'header.sub_learn_games',
  '/ket-qua': 'header.my_results',
  '/quan-ly': 'header.management',
  '/doi-mat-khau': 'header.change_password',
  '/dang-nhap': 'header.login',
  '/tim-kiem': 'page_title.search',
  '/search': 'page_title.search',
  '/khong-co-quyen': 'page_title.forbidden',
  '/vr360': 'page_title.vr360',
  ...Object.fromEntries(GAME_DEFS.map((g) => [g.route, g.nameKey])),
};

/** Tên trên tab trình duyệt đổi theo từng trang, để mở nhiều tab hay xem lại lịch sử vẫn biết trang nào */
export default function TieuDeTrang() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const duong = pathname.replace(/\/+$/, '') || '/';
    const ten = duong === '/' ? '' : t(TEN_TRANG[duong] ?? 'page_title.not_found');
    document.title = ten ? `${ten} | ${t('page_title.site')}` : t('page_title.home');
    // Trình đọc màn hình dựa vào thuộc tính này để chọn giọng đọc
    document.documentElement.lang = i18n.language === 'en' ? 'en' : 'vi';
  }, [pathname, t, i18n.language]);

  return null;
}
