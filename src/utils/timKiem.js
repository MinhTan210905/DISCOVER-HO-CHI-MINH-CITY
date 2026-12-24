// Tìm trong nội dung của web, chạy ngay trong trình duyệt nên không cần gọi server.
// Dùng ở trang tìm kiếm và ở trợ lí ảo (khi AI đang tắt).
import { GAME_DEFS } from '../pages/learning/gameDefs';

/** Bỏ dấu mà vẫn giữ nguyên số chữ, để biết chữ khớp nằm ở đâu trong câu gốc */
export const boDau = (chu = '') =>
  [...String(chu).normalize('NFC')]
    .map((c) => c.normalize('NFD')[0].toLowerCase().replace('đ', 'd').replace(/[^a-z0-9]/, ' '))
    .join('');

/** Tách thành từng chữ, mỗi chữ giữ cả bản có dấu lẫn bản không dấu */
const tachTu = (chu) => {
  const goc = String(chu ?? '').normalize('NFC').toLowerCase();
  const tron = boDau(goc);
  return [...tron.matchAll(/\S+/g)].map(({ 0: tron1, index }) => ({ tron: tron1, dau: [...goc].slice(index, index + tron1.length).join('') }));
};

const TRANG = [
  ['vi-tri', 'dia-li', 'header.sub_geo_location', 'vi_tri', '/images/dia_ly_1.webp', 'ranh gioi giap location'],
  ['kinh-te', 'dia-li', 'header.sub_geo_economy', 'kinh_te', '/images/dia_ly_3.webp', 'cong nghiep dich vu nong nghiep economy'],
  ['tu-nhien', 'dia-li', 'header.sub_geo_nature', 'tu_nhien', '/images/dia_ly_2.jpg', 'can gio rung song bien nature'],
  ['dan-cu', 'dia-li', 'header.sub_geo_population', 'dan_cu', '/images/dia_ly_4.webp', 'dan so population'],
  ['di-tich', 'lich-su', 'header.sub_his_relics', 'di_tich', '/images/lich_su_2.jpg', 'bao tang relics'],
  ['nhan-vat', 'lich-su', 'header.sub_his_figures', 'nhan_vat', '/images/lich_su_3.webp', 'anh hung figures'],
  ['am-thuc', 'van-hoa', 'header.sub_cul_food', 'am_thuc', '/images/vanhoa_xahoi_1.jpg', 'mon an ngon food'],
  ['lang-nghe', 'van-hoa', 'header.sub_cul_crafts', 'lang_nghe', '/images/vanhoa_xahoi_4.jpg', 'thu cong craft'],
  ['le-hoi', 'van-hoa', 'header.sub_cul_festivals', 'le_hoi', '/images/vanhoa_xahoi_3.jpg', 'tet festival'],
  ['tai-lieu', 'hoc-tap', 'header.sub_learn_documents', 'tai_lieu', '/images/tailieu_hoctap_1.webp', 'sach pdf documents'],
  ['bai-tap', 'hoc-tap', 'header.sub_learn_games', 'bai_tap', '/images/tailieu_hoctap_2.jpg', 'bai tap quiz games'],
];

const NGUOI = [
  'ho_chi_minh', 'ton_duc_thang', 'nguyen_van_cu', 'van_cong_khai', 'nguyen_van_tiet', 'nguyen_dinh_chieu', 'trinh_hoai_duc',
  'vo_thi_sau', 'tran_cong_an', 'doan_thi_lien', 'le_thi_rieng', 'huynh_thi_chau', 'tran_van_thuong', 'chau_van_biec',
];

const DI_TICH = {
  dinh_thang_tam: ['khai_pha', 'ĐÌNH THẦN THẮNG TAM'],
  chua_hoi_son: ['oc_eo', 'Di tích khảo cổ học chùa Hội Sơn'],
  giong_ca_vo: ['oc_eo', 'Di tích khảo cổ học Giồng Cá Vồ'],
  nha_luu_niem: ['chong_phap_my', 'NHÀ LƯU NIỆM CHỦ TỊCH HỒ CHÍ MINH'],
  dia_dao: ['chong_phap_my', 'ĐỊA ĐẠO KIM LONG'],
  chua_long_ban: ['khai_pha', 'CHÙA LONG BÀN'],
  can_cu: ['chong_phap_my', 'CĂN CỨ MINH ĐẠM'],
  bung_bac: ['oc_eo', 'Di tích khảo cổ học Bưng Bạc'],
  chien_khu: ['chong_phap_my', 'DI TÍCH LỊCH SỬ CHIẾN KHU THUẬN AN HÒA'],
};

const ANH_LE_HOI = {
  1: 'Lễ hội Yang Va.webp',
  2: 'Lễ hội Nghinh Cô.jpg',
  3: 'Lễ hội Đình Thắng Tam.jpg',
  4: 'Lễ hội chùa Ông.webp',
  5: 'Lễ hội đường hoa Nguyễn Huệ.jpg',
  6: 'Lễ Kỉ Yên.jpg',
  7: 'Lễ hội Chùa Bà Thiên Hậu.jpg',
  8: 'Lễ hội Lái Thiêu mùa trái chín.jpg',
};

/** Mọi thứ tìm được trên web: { ma, nhom, loai, to, ten, moTa, anh | tro | trong, them } */
export function taoChiMuc(t) {
  const cac = [];
  const them = (loai, nhom, to, ten, moTa, phan = {}) => cac.push({ ma: `${loai}-${cac.length}`, loai, nhom, to, ten, moTa, ...phan });
  const mang = (khoa) => [].concat(t(khoa, { returnObjects: true })).filter((x) => x?.name);

  TRANG.forEach(([ma, nhom, ten, moTa, anh, tuThem]) =>
    them('page', nhom, `/${ma}`, t(ten), t(`search_page.items.${moTa}_desc`), {
      anh,
      // món ăn trong trò Đuổi Hình Bắt Chữ dẫn về trang Ẩm thực
      them: ma === 'am-thuc' ? `${tuThem} ${[].concat(t('minigames.am_thuc.questions', { returnObjects: true })).join(' ')}` : tuThem,
    })
  );

  const dan = (khoa) => t(`geography_page.population.${khoa}`);
  const viTri = (khoa) => t(`geography_page.location.${khoa}`);
  them('fact', 'dia-li', '/dan-cu', dan('st2_label'), dan('st2_desc'), { anh: '/images/dia_ly_4.webp', them: 'bao nhieu nguoi trieu dan population' });
  them('fact', 'dia-li', '/vi-tri', dan('st3_label'), dan('st3_desc'), { anh: '/images/dia_ly_1.webp', them: 'bao nhieu phuong xa dac khu quan huyen wards communes' });
  them('fact', 'dia-li', '/vi-tri', viTri('pill1_title'), viTri('pill1_desc'), { anh: '/images/dia_ly_1.webp', them: 'bao nhieu rong km2 area' });
  [1, 2, 3, 4].forEach((so) => them('place', 'dia-li', `/vi-tri?den=hl${so}`, viTri(`hl${so}_title`), viTri(`hl${so}_desc`), { anh: '/images/dia_ly_1.webp' }));
  [1, 2, 3].forEach((so) => them('economy', 'dia-li', '/kinh-te', t(`geography_page.economy.sec${so}_title`), t(`geography_page.economy.sec${so}_desc`), { anh: '/images/dia_ly_3.webp' }));
  [1, 2, 3, 4, 5, 6, 7].forEach((so) => them('nature', 'dia-li', `/tu-nhien?den=mo${so}`, t(`geography_page.nature.mo${so}_title`), t(`geography_page.nature.mo${so}_desc`), { anh: '/images/dia_ly_2.jpg' }));
  [1, 2, 3, 4, 5].forEach((so) => them('people', 'dia-li', `/dan-cu?den=eth${so}`, dan(`eth${so}_title`), dan(`eth${so}_desc`), { anh: '/images/dia_ly_4.webp' }));

  NGUOI.forEach((ma) =>
    them('person', 'lich-su', `/nhan-vat?den=${ma}`, t(`history_page.figures.people.${ma}.name`), t(`history_page.figures.people.${ma}.desc`), { trong: true })
  );
  Object.entries(DI_TICH).forEach(([ma, [thoiKi, anh]]) =>
    them('relic', 'lich-su', `/di-tich?den=${ma}`, t(`minigames.di_tich.sites.${ma}`), t(`minigames.di_tich.eras.${thoiKi}.name`), {
      anh: `/images/tro_choi/di_tich_lich_su/${anh}.webp`,
    })
  );
  [1, 2, 3, 4].forEach((so) =>
    them('era', 'lich-su', `/di-tich?den=era${so}`, t(`history_page.relics.era${so}_title`), t(`history_page.relics.era${so}_desc`), { anh: '/images/lich_su_2.jpg' })
  );

  mang('minigames.le_hoi.festivals').forEach(({ id, name }) =>
    them('festival', 'van-hoa', `/le-hoi?den=${id}`, name, '', { anh: `/images/tro_choi/le_hoi/${ANH_LE_HOI[id]}` })
  );
  mang('minigames.lang_nghe.pairs').forEach(({ id, name }) =>
    them('craft', 'van-hoa', '/lang-nghe', name, '', { anh: `/images/tro_choi/lang_nghe/${id}.webp` })
  );

  ['hcm', 'brvt', 'bd'].forEach((ma) =>
    them('book', 'hoc-tap', '/tai-lieu', t(`learning_page.documents.list.${ma}_title`), t(`learning_page.documents.list.${ma}_desc`), { anh: '/images/tailieu_hoctap_1.webp' })
  );
  GAME_DEFS.forEach(({ route, nameKey }, tro) =>
    them('game', 'hoc-tap', route, t(nameKey), t(nameKey.replace(/title$/, 'desc')), { tro, them: 'trò chơi game' })
  );

  return cac.map((muc) => ({ ...muc, tuTen: tachTu(muc.ten), tuKhac: tachTu(`${muc.moTa} ${muc.them ?? ''}`) }));
}

/** Điểm của một chữ: trùng cả chữ hơn trùng phần đầu, nằm trong tên hơn nằm trong mô tả.
    Người gõ có dấu thì chữ khác dấu ("phở" với "phố") chỉ được một phần điểm */
const diemTu = (muc, { tron, dau }) => {
  const xet = (cac, caChu, phanDau) =>
    cac.reduce((cao, x) => {
      const diem = x.tron === tron ? caChu : tron.length > 1 && x.tron.startsWith(tron) ? phanDau : 0;
      return Math.max(cao, dau === tron || x.dau.startsWith(dau) ? diem : diem * 0.3);
    }, 0);
  return Math.max(xet(muc.tuTen, 10, 6), xet(muc.tuKhac, 5, 1));
};

/** Xếp theo mức khớp. `thieu` là số chữ được phép không khớp */
function xepHang(chiMuc, tu, cauGoc, thieu) {
  const cum = tu.map((x) => x.tron).join(' ');
  const thuong = cauGoc.trim().toLowerCase().normalize('NFC');

  return chiMuc
    .map((muc) => {
      const diem = tu.map((x) => diemTu(muc, x));
      const trat = diem.filter((x) => x === 0).length;
      if (trat > thieu || trat === tu.length) return null;
      const ten = muc.tuTen.map((x) => x.tron).join(' ');
      let tong = diem.reduce((a, b) => a + b, 0) / tu.length - trat * 2;
      if (ten === cum) tong += 40;
      else if (` ${ten} `.includes(` ${cum} `)) tong += 25;
      else if (` ${cum} `.includes(` ${ten} `)) tong += 20;
      else if (` ${ten}`.includes(` ${cum}`)) tong += 12;
      // gõ đúng cả dấu thì ưu tiên hơn: "hoa" và "hóa" là hai chữ khác nhau
      if (muc.ten.toLowerCase().normalize('NFC').includes(thuong)) tong += 6;
      if (muc.loai === 'page' && tong >= 3) tong += ten.startsWith(cum) ? 20 : 2;
      return { ...muc, diem: tong };
    })
    .filter(Boolean)
    .sort((a, b) => b.diem - a.diem);
}

export function timKiem(chiMuc, cau) {
  const tu = tachTu(cau);
  if (boDau(cau).replaceAll(' ', '').length < 2) return [];
  let kq = xepHang(chiMuc, tu, cau, 0);
  if (!kq.length && tu.length > 2) kq = xepHang(chiMuc, tu, cau, Math.floor(tu.length / 3));
  // bỏ các mục chỉ khớp lơ mơ khi đã có mục khớp rõ
  return kq.filter((muc) => muc.diem >= Math.min(3.5, kq[0].diem / 2));
}

const TU_HOI = new Set(
  boDau(
    'là ai gì nào đâu ở có bao nhiêu mấy của và cho mình tui tôi bạn hỏi về biết kể nghe nói giới thiệu hãy với thì sao như thế nào khi được không vậy ạ nha nhé những các một tại trong thành phố tp tphcm hcm sài gòn ' +
      'what who where when how many much is are the a an of in to about tell me please does do city there'
  ).split(/\s+/)
);

/** Trả lời một câu hỏi viết tự nhiên: bỏ các chữ để hỏi, lấy vài mục khớp nhất */
export function timTheoCauHoi(chiMuc, cau) {
  const tatCa = tachTu(cau);
  const chinh = tatCa.filter((x) => !TU_HOI.has(x.tron));
  const tu = chinh.length ? chinh : tatCa;
  if (!tu.length) return [];
  const kq = xepHang(chiMuc, tu, tu.map((x) => x.dau).join(' '), Math.floor(tu.length / 2)).filter((muc) => muc.diem >= 3);
  // khớp gần như cả tên thì chỉ cần những mục ngang với mục đầu, không kèm mục khớp lơ mơ
  return kq.filter((muc) => muc.diem >= kq[0].diem * 0.6).slice(0, 3);
}

/** Cắt câu thành các đoạn [chữ, có khớp không] để tô phần trùng với từ khóa */
export function toDam(chu, cau) {
  const goc = [...String(chu).normalize('NFC')];
  const chuTron = boDau(chu);
  const dau = new Array(goc.length).fill(false);
  tachTu(cau).forEach(({ tron: tu }) => {
    for (let i = chuTron.indexOf(tu); i !== -1; i = chuTron.indexOf(tu, i + 1)) {
      if (i === 0 || chuTron[i - 1] === ' ') dau.fill(true, i, i + tu.length);
    }
  });
  const doan = [];
  goc.forEach((c, i) => {
    if (doan.length && doan.at(-1)[1] === dau[i]) doan.at(-1)[0] += c;
    else doan.push([c, dau[i]]);
  });
  return doan;
}
