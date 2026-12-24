import { Router } from 'express';

const router = Router();

// Số liệu của Open-Meteo: miễn phí cho web phi thương mại và không cần khóa.
// Giấy phép CC BY 4.0 yêu cầu ghi nguồn cạnh chỗ hiện số liệu, phần đó nằm trong CanhSaiGon.jsx.
const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=10.7769&longitude=106.7009&current=temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh';
const TIMEOUT_MS = 5 * 1000;
const FRESH_MS = 10 * 60 * 1000;
const USABLE_MS = 2 * 60 * 60 * 1000; // Open-Meteo bận thì dùng tạm số liệu cũ, nhưng không cũ quá 2 giờ

/** Đổi mã thời tiết của Tổ chức Khí tượng Thế giới (WMO) thành năm kiểu trời mà web có hình vẽ */
export function conditionOf(code) {
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code <= 1) return 'clear';
  if (code === 2) return 'partly';
  return 'cloudy';
}

async function askOpenMeteo() {
  const response = await fetch(WEATHER_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Open-Meteo trả về ${response.status}`);

  const { current } = await response.json();
  if (!Number.isFinite(current?.weather_code) || !Number.isFinite(current?.temperature_2m)) {
    throw new Error('Open-Meteo trả về thiếu số liệu');
  }
  return { condition: conditionOf(current.weather_code), temperature: Math.round(current.temperature_2m) };
}

let latest = null; // { at, weather }

// GET /api/weather - Trời ở TP.HCM lúc này, để vẽ nền trang đăng nhập và trang quản lí.
// Trình duyệt hỏi server của mình chứ không hỏi thẳng Open-Meteo, nên địa chỉ mạng của học sinh không bị gửi ra ngoài.
router.get('/', async (req, res) => {
  if (!latest || Date.now() - latest.at > FRESH_MS) {
    try {
      latest = { at: Date.now(), weather: await askOpenMeteo() };
    } catch (err) {
      console.warn('[Thời tiết]', err.message);
    }
  }

  // Không có số liệu thì trả về null chứ không báo lỗi: web vẫn chạy, chỉ là nền không theo thời tiết
  const weather = latest && Date.now() - latest.at < USABLE_MS ? latest.weather : null;
  // Ai cũng nhận cùng một câu trả lời, nên để Vercel giữ sẵn và trả lời thay server trong 10 phút
  res.set('Cache-Control', weather ? 'public, max-age=300, s-maxage=600' : 'public, max-age=60, s-maxage=60');
  res.json({ weather });
});

export default router;
