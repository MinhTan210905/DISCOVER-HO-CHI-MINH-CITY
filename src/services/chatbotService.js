import { apiRequest } from './api';

/** Hỏi trợ lí ảo qua server của mình. Khóa Gemini nằm ở server, không có trong trình duyệt. */
export const sendMessage = (message, lang) => apiRequest('/api/chat', { method: 'POST', body: { message, lang } });
