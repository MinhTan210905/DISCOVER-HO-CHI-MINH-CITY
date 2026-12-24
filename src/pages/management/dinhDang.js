// Cách hiện ngày giờ và tên trò chơi, dùng chung trong trang quản lí
const locale = (i18n) => (i18n.language === 'vi' ? 'vi-VN' : 'en-US');

function format(value, i18n, options) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString(locale(i18n), options) : '-';
}

const DAY = { day: '2-digit', month: '2-digit', year: 'numeric' };

export const formatDay = (value, i18n) => format(value, i18n, DAY);
export const formatTime = (value, i18n) => format(value, i18n, { ...DAY, hour: '2-digit', minute: '2-digit' });

export const ALL_GAME_IDS = ['am_thuc', 'di_tich', 'dia_li_tu_nhien', 'dan_cu', 'lang_nghe', 'le_hoi', 'nhan_vat_lich_su', 'kinh_te', 'vi_tri'];

export function toGameLabel(gameId, t) {
  const gameKey = gameId.replace('dia_li_tu_nhien', 'tu_nhien').replace('nhan_vat_lich_su', 'nhan_vat');
  return t(`learning_page.quiz.games.${gameKey}.title`, { defaultValue: gameId || '-' });
}
