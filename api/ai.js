import { z } from 'zod';
import { parseDto } from './dto.js';
import { readObjectBody, respond } from './http.js';

export const aiRoute = /^\/api\/ai\/repair-advice$/;

const repairAdviceDto = z.object({
  description: z.string().trim().min(10).max(1200),
}).strict();

export async function handleAiRequest(request, response) {
  if (request.method !== 'POST') {
    respond(response, 405, { message: 'Method tidak diizinkan' });
    return;
  }

  const { description } = parseDto(repairAdviceDto, await readObjectBody(request));
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    const error = new Error('Integrasi AI belum dikonfigurasi: GROQ_API_KEY belum diisi');
    error.status = 503;
    throw error;
  }

  let upstream;
  try {
    upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        messages: [
          {
            role: 'system',
            content: 'Kamu membantu menjelaskan kemungkinan penyebab kerusakan kendaraan. Jawab dalam Bahasa Indonesia secara ringkas, sebutkan langkah aman dan kapan kendaraan harus diperiksa mekanik. Jangan memberi diagnosis pasti atau menyarankan pengguna memperbaiki komponen berbahaya sendiri.',
          },
          { role: 'user', content: description },
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });
  } catch {
    const error = new Error('Layanan AI tidak dapat dihubungi');
    error.status = 502;
    throw error;
  }

  if (!upstream.ok) {
    let providerMessage = '';
    try {
      const errBody = await upstream.json();
      if (typeof errBody?.error?.message === 'string') {
        providerMessage = errBody.error.message.trim();
      }
    } catch {
      // Ignore non-JSON error bodies
    }

    console.error(`[AI] Groq API error ${upstream.status}: ${providerMessage || upstream.statusText}`);

    let userMessage = `Layanan AI gagal memproses permintaan (HTTP ${upstream.status})`;
    if (upstream.status === 401) {
      userMessage = 'GROQ_API_KEY tidak valid atau kedaluwarsa (HTTP 401). Periksa .env lalu restart server API.';
    } else if (upstream.status === 429) {
      userMessage = 'Batas permintaan/kuota Groq AI tercapai (HTTP 429). Coba lagi beberapa saat.';
    } else if (upstream.status === 400 || upstream.status === 404) {
      userMessage = `Model atau permintaan Groq AI tidak valid (HTTP ${upstream.status}). Periksa GROQ_MODEL di .env.`;
    }

    const error = new Error(userMessage);
    error.status = 502;
    throw error;
  }

  let result;
  try {
    result = await upstream.json();
  } catch {
    const error = new Error('Layanan AI mengembalikan respons yang tidak dapat dibaca');
    error.status = 502;
    throw error;
  }
  const advice = result.choices?.[0]?.message?.content;
  if (typeof advice !== 'string' || !advice.trim()) {
    const error = new Error('Layanan AI mengembalikan respons yang tidak valid');
    error.status = 502;
    throw error;
  }

  respond(response, 200, { advice: advice.trim() });
}
