import { Router } from 'express';

const router = Router();

// Bản tin METAR của sân bay Tân Sơn Nhất (mã VVTS), nửa tiếng một lần: người ở đài quan trắc nhìn trời thật rồi ghi lại.
// Dùng bản tin này thay cho các trang dự báo, vì dự báo là máy tính đoán, hay báo mưa trong lúc trời đang nắng.
// Cơ quan khí tượng hàng không Mỹ (NOAA) phát miễn phí, không cần khóa.
const METAR_URL = 'https://aviationweather.gov/api/data/metar?ids=VVTS&format=json';
const TIMEOUT_MS = 5 * 1000;
const FRESH_MS = 10 * 60 * 1000;
const USABLE_MS = 2 * 60 * 60 * 1000; // bản tin cũ quá 2 giờ thì không còn là "lúc này" nữa

/**
 * Đổi bản tin thành năm kiểu trời mà web có hình vẽ.
 * wxString là hiện tượng đang xảy ra: TS là giông, RA là mưa, DZ là mưa phùn.
 * clouds là các lớp mây: FEW, SCT là vài đám, BKN, OVC là gần kín hoặc kín trời.
 */
export function conditionOf({ wxString, clouds }) {
  // VC đứng đầu nghĩa là ở vùng lân cận, còn ngay chỗ đo thì chưa có
  const here = (wxString ?? '').split(/\s+/).filter((code) => !code.startsWith('VC'));
  if (here.some((code) => code.includes('TS'))) return 'storm';
  if (here.some((code) => /RA|DZ/.test(code))) return 'rain';

  const covers = (clouds ?? []).map((layer) => layer.cover);
  if (covers.some((cover) => ['BKN', 'OVC', 'OVX'].includes(cover))) return 'cloudy';
  if (covers.some((cover) => ['FEW', 'SCT'].includes(cover))) return 'partly';
  return 'clear';
}

async function readMetar() {
  const response = await fetch(METAR_URL, {
    headers: { 'User-Agent': 'school-learning-site/1.0' }, // họ yêu cầu chương trình tự xưng tên
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status !== 200) throw new Error(`Trang METAR trả về ${response.status}`);

  const [report] = await response.json();
  const measuredAt = typeof report?.obsTime === 'number' ? report.obsTime * 1000 : Date.parse(report?.obsTime);
  if (!Number.isFinite(measuredAt) || !Number.isFinite(report.temp)) throw new Error('Bản tin METAR thiếu số liệu');
  return { measuredAt, weather: { condition: conditionOf(report), temperature: Math.round(report.temp) } };
}

let latest = null; // { measuredAt, weather }
let askedAt = 0;

// GET /api/weather - Trời ở TP.HCM lúc này, để vẽ nền trang đăng nhập và trang quản lí.
// Trình duyệt chỉ hỏi server của mình, nên địa chỉ mạng của học sinh không bị gửi ra ngoài.
router.get('/', async (req, res) => {
  if (Date.now() - askedAt > FRESH_MS) {
    try {
      latest = await readMetar();
      askedAt = Date.now();
    } catch (err) {
      console.warn('[Thời tiết]', err.message);
    }
  }

  // Không có số liệu thì trả về null chứ không báo lỗi: web vẫn chạy, chỉ là nền không theo thời tiết
  const weather = latest && Date.now() - latest.measuredAt < USABLE_MS ? latest.weather : null;
  // Ai cũng nhận cùng một câu trả lời, nên để Vercel giữ sẵn và trả lời thay server trong 10 phút
  res.set('Cache-Control', weather ? 'public, max-age=300, s-maxage=600' : 'public, max-age=60, s-maxage=60');
  res.json({ weather });
});

export default router;
