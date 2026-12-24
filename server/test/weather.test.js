// Thời tiết cho nền trang đăng nhập: đọc bản tin của sân bay Tân Sơn Nhất, giữ lại 10 phút, hỏng thì web vẫn chạy
import assert from 'node:assert/strict';
import test, { after, mock } from 'node:test';
import { newClient, stop } from './helpers.js';
import { conditionOf } from '../routes/weather.js';

const MINUTE = 60 * 1000;
const realFetch = globalThis.fetch;
let answer; // trang METAR giả trả lời gì
let asked = 0;
globalThis.fetch = async (url, options) => {
  if (!String(url).startsWith('https://aviationweather.gov/')) return realFetch(url, options);
  asked += 1;
  return answer();
};
const report = (wxString, cover, temp, obsTime = Math.floor(Date.now() / 1000)) => () =>
  Response.json([{ icaoId: 'VVTS', obsTime, temp, wxString, clouds: [{ cover, base: 2000 }] }]);

after(async () => {
  globalThis.fetch = realFetch;
  mock.timers.reset();
  await stop();
});

test('đọc đúng kiểu trời từ bản tin', () => {
  const layers = (...covers) => covers.map((cover) => ({ cover, base: 1800 }));
  const cases = [
    ['clear', null, layers('CAVOK')],
    ['clear', undefined, undefined],
    ['partly', null, layers('FEW', 'SCT')],
    ['cloudy', 'BR', layers('FEW', 'BKN')],
    ['cloudy', null, layers('OVC')],
    ['rain', '-RA BR', layers('SCT', 'BKN')],
    ['rain', '+SHRA', layers('BKN')],
    ['rain', '-DZ', layers('OVC')],
    ['storm', '+TSRA', layers('FEW', 'BKN')],
    ['storm', 'TS', layers('SCT')],
    ['partly', 'VCSH', layers('SCT')], // mưa ở gần đó, chỗ đo vẫn tạnh
    ['cloudy', 'VCTS', layers('BKN')],
  ];
  for (const [expected, wxString, clouds] of cases) assert.equal(conditionOf({ wxString, clouds }), expected, String(wxString));
});

test('không cần đăng nhập, giữ số liệu 10 phút, và chịu được lúc trang METAR hỏng', async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const get = () => newClient()('GET', '/api/weather');

  answer = () => new Response(null, { status: 204 });
  const none = await get();
  assert.deepEqual([none.status, none.body], [200, { weather: null }]);
  assert.match(none.headers.get('cache-control'), /s-maxage=60$/);

  answer = report('-RA', 'BKN', 26.6);
  const rain = await get();
  assert.deepEqual(rain.body, { weather: { condition: 'rain', temperature: 27 } });
  assert.match(rain.headers.get('cache-control'), /public.*s-maxage=600/);

  answer = report(null, 'FEW', 33);
  const before = asked;
  assert.equal((await get()).body.weather.condition, 'rain', 'chưa tới 10 phút thì chưa hỏi lại');
  assert.equal(asked, before);

  mock.timers.tick(11 * MINUTE);
  answer = report(null, 'FEW', 33, new Date(Date.now()).toISOString()); // thời điểm đo có thể là chữ thay vì số
  assert.deepEqual((await get()).body.weather, { condition: 'partly', temperature: 33 });

  // Hỏng sau khi đã có số liệu: dùng tạm bản tin cũ, quá 2 giờ thì thôi
  answer = () => Response.json([]);
  mock.timers.tick(60 * MINUTE);
  assert.equal((await get()).body.weather.condition, 'partly');
  mock.timers.tick(61 * MINUTE);
  assert.equal((await get()).body.weather, null);

  answer = report('TSRA', 'BKN', 25, Math.floor(Date.now() / 1000) - 3 * 3600);
  assert.equal((await get()).body.weather, null, 'bản tin mới tải về nhưng đo từ 3 giờ trước');
});
