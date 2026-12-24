import express, { Router } from 'express';
import { env } from '../config/env.js';
import { ApiError, badRequest } from '../lib/errors.js';
import { buildPrompt, isOutOfScope } from '../knowledge/prompts.js';
import { chatLimiter } from '../middleware/rateLimit.js';

const router = Router();

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL_FALLBACKS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
const MAX_MESSAGE_CHARS = 52000; // đủ cho phần chữ của file Word mà chatbot cho gửi
const TIMEOUT_MS = 30 * 1000;

async function askGemini(model, prompt) {
  const response = await fetch(`${GEMINI_URL}/${model}:generateContent`, {
    method: 'POST',
    // Khóa nằm trong header của request từ server tới Google, trình duyệt không bao giờ thấy
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.geminiApiKey },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Gemini trả về ${response.status}`);

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini trả về rỗng');
  return text;
}

// POST /api/chat - Khách chưa đăng nhập cũng dùng được, nên phải giới hạn số lần hỏi
router.post('/', chatLimiter, express.json({ limit: '256kb' }), async (req, res) => {
  const { message, lang } = req.body ?? {};
  if (typeof message !== 'string' || !message.trim()) throw badRequest('Bạn chưa nhập câu hỏi.');
  if (message.length > MAX_MESSAGE_CHARS) throw badRequest('Nội dung gửi quá dài.');
  if (!env.geminiApiKey) throw new ApiError(503, 'CHAT_NOT_CONFIGURED', 'Trợ lí ảo chưa được cấu hình.');

  const prompt = buildPrompt(message.trim(), lang);
  for (const model of MODEL_FALLBACKS) {
    try {
      const text = await askGemini(model, prompt);
      return res.json(isOutOfScope(text) ? { out_of_scope: true } : { reply: text });
    } catch (err) {
      console.warn(`[Chat] ${model}:`, err.message);
    }
  }
  throw new ApiError(502, 'CHAT_UNAVAILABLE', 'Trợ lí ảo đang bận, bạn thử lại sau ít phút nhé.');
});

export default router;
