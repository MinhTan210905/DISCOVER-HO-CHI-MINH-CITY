import { apiRequest } from './api';

/** Trời ở TP.HCM lúc này: { condition, temperature }, hoặc null khi chưa có số liệu */
export async function fetchWeather() {
  const { weather } = await apiRequest('/api/weather');
  return weather ?? null;
}
