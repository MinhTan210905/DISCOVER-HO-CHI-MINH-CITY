// Thời tiết cho nền trang đăng nhập: lấy từ Open-Meteo, giữ lại 10 phút, hỏng thì web vẫn chạy
import assert from 'node:assert/strict';
import test, { after, mock } from 'node:test';
import { newClient, stop } from './helpers.js';
import { conditionOf } from '../routes/weather.js';

const MINUTE = 60 * 1000;
const realFetch = globalThis.fetch;
let answer; // Open-Meteo giả trả lời gì
let asked = 0;
globalThis.fetch = async (url, options) => {
  if (!String(url).startsWith('https://api.open-meteo.com/')) return realFetch(url, options);
  asked += 1;
  return answer();
};
const weatherNow = (weather_code, temperature_2m) => () => Response.json({ current: { weather_code, temperature_2m } });

after(async () => {
  globalThis.fetch = realFetch;
  mock.timers.reset();
  await stop();
});

test('đổi mã thời tiết sang kiểu trời', () => {
  const expected = { clear: [0, 1], partly: [2], cloudy: [3, 45, 48], rain: [51, 55, 61, 65, 80, 82], storm: [95, 96, 99] };
  for (const [condition, codes] of Object.entries(expected)) {
    for (const code of codes) assert.equal(conditionOf(code), condition, `mã ${code}`);
  }
});

test('không cần đăng nhập, giữ số liệu 10 phút, và chịu được lúc Open-Meteo hỏng', async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const get = () => newClient()('GET', '/api/weather');

  answer = () => new Response('bận', { status: 503 });
  const none = await get();
  assert.deepEqual([none.status, none.body], [200, { weather: null }]);
  assert.match(none.headers.get('cache-control'), /s-maxage=60$/);

  answer = weatherNow(63, 26.6);
  const rain = await get();
  assert.deepEqual(rain.body, { weather: { condition: 'rain', temperature: 27 } });
  assert.match(rain.headers.get('cache-control'), /public.*s-maxage=600/);

  answer = weatherNow(0, 33);
  const before = asked;
  assert.equal((await get()).body.weather.condition, 'rain', 'chưa tới 10 phút thì chưa hỏi lại');
  assert.equal(asked, before);

  mock.timers.tick(11 * MINUTE);
  assert.deepEqual((await get()).body.weather, { condition: 'clear', temperature: 33 });

  // Hỏng sau khi đã có số liệu: dùng tạm số liệu cũ, quá 2 giờ thì thôi
  answer = () => Response.json({ current: {} });
  mock.timers.tick(60 * MINUTE);
  assert.equal((await get()).body.weather.condition, 'clear');
  mock.timers.tick(61 * MINUTE);
  assert.equal((await get()).body.weather, null);
});
