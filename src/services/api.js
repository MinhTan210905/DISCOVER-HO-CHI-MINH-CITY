// Mọi lời gọi tới server đi qua file này.
//
// Phiên đăng nhập nằm trong cookie HttpOnly: trình duyệt tự gửi kèm, JavaScript không đọc được.
// Vì vậy ở đây không có token nào để lưu hay để lộ.
//
// Web và API luôn chung một địa chỉ: trên Vercel do vercel.json lo, trên máy do proxy trong vite.config.js lo.

export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.message || 'Request failed.');
    this.status = status;
    this.code = payload?.code || '';
    this.retryAfter = payload?.retry_after || 0;
  }
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    // Không phải JSON (vd: trang lỗi của nhà cung cấp hosting) thì không đưa nguyên văn lên màn hình
    return { code: 'BAD_RESPONSE' };
  }
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: 'include',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { code: 'NETWORK' });
  }

  const payload = await readJson(response);
  if (!response.ok || payload.code === 'BAD_RESPONSE') throw new ApiError(response.status, payload);
  return payload;
}

/** Câu báo lỗi theo ngôn ngữ đang chọn. Lỗi chưa có bản dịch thì dùng câu của server. */
export function errorText(t, err, fallback) {
  if (err?.code === 'TOO_MANY_REQUESTS') {
    return t('errors.TOO_MANY_REQUESTS', { count: Math.max(1, Math.ceil(err.retryAfter / 60)) });
  }
  const serverText = err instanceof ApiError && err.message !== 'Request failed.' ? err.message : fallback;
  return err?.code ? t(`errors.${err.code}`, { defaultValue: serverText }) : serverText;
}
