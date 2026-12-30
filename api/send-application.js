// api/send-application.js
// Vercel Serverless Function — runs ONLY on the server, never sent to the browser.
//
// Ikkita usuldan biri bilan sozlanadi:
//   1) Vercel Dashboard → Settings → Environment Variables (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_IDS)
//   2) api/config.js fayli (config.example.js'dan nusxalab, .gitignore'da qoladi,
//      va saytni "vercel --prod" CLI orqali kompyuteringizdan deploy qilganda ishlaydi)
//
// Environment variable topilsa — o'sha ustunlik qiladi; bo'lmasa config.js'ga qaraladi.

let fileConfig = {};
try {
  fileConfig = require('./config');
} catch (e) {
  // config.js yo'q — muammo emas, environment variables ishlatiladi
  fileConfig = {};
}

const COURSES = [
  'AI bilan dasturlaş',
  'IT Foundation',
  'Frontend Development',
  'Graphic Design + AI',
  'AI & Digital Skills',
  'IT Explorer Kids'
];

const PHONE_RE = /^\+?[0-9\s\-()]{9,17}$/;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Very small in-memory rate limiter (per serverless instance).
// Not a substitute for a real WAF/rate-limit layer, but stops naive spam bursts.
const recentHits = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (recentHits.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  hits.push(now);
  recentHits.set(ip, hits);
  return hits.length > RATE_LIMIT_MAX;
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
    return;
  }

  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(ip)) {
    res.status(429).json({ ok: false, error: 'too_many_requests' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  body = body || {};

  // Honeypot: real users never fill this hidden field, bots often do.
  if (body.website) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = String(body.name || '').trim().slice(0, 80);
  const phone = String(body.phone || '').trim().slice(0, 30);
  const course = String(body.course || '').trim();

  if (name.length < 2 || !PHONE_RE.test(phone) || !COURSES.includes(course)) {
    res.status(400).json({ ok: false, error: 'invalid_input' });
    return;
  }

  const token = process.env.TELEGRAM_BOT_TOKEN || fileConfig.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.TELEGRAM_CHAT_IDS || fileConfig.TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    console.error('TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_IDS is not configured in environment variables');
    res.status(500).json({ ok: false, error: 'server_not_configured' });
    return;
  }

  const text =
    '🆕 <b>Yangi ariza — Bepul darsga yoziliş</b>\n\n' +
    '👤 Ism: ' + escapeHtml(name) + '\n' +
    '📞 Tel: ' + escapeHtml(phone) + '\n' +
    '📚 Kurs: ' + escapeHtml(course) + '\n' +
    '🕒 ' + new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });

  try {
    const results = await Promise.all(
      chatIds.map((chatId) =>
        fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: 'HTML' })
        }).then((r) => r.json())
      )
    );

    const allOk = results.every((r) => r && r.ok);
    if (!allOk) {
      console.error('Telegram API rejected a message', results);
      res.status(502).json({ ok: false, error: 'telegram_failed' });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Failed to reach Telegram API', err);
    res.status(502).json({ ok: false, error: 'telegram_unreachable' });
  }
};