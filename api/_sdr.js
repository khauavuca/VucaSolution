// v139: intermediário entre o site e a API do SDR. A chave fica só nas variáveis da Vercel
// (SDR_API_URL e SDR_API_KEY); o navegador nunca fala direto com o SDR.
const FORA = { erro: 'agenda_indisponivel', mensagem: 'Fale com a gente no WhatsApp.' };

async function sdr(path, init = {}, timeoutMs = 10000) {
  const base = process.env.SDR_API_URL, key = process.env.SDR_API_KEY;
  if (!base || !key) return { status: 503, body: FORA };
  try {
    const r = await fetch(base.replace(/\/$/, '') + path, {
      ...init,
      headers: { Authorization: 'Bearer ' + key, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs)
    });
    const body = await r.json().catch(() => ({ erro: 'erro_interno', mensagem: 'Fale com a gente no WhatsApp.' }));
    return { status: r.status, body };
  } catch (e) {
    return { status: 503, body: FORA };
  }
}

function corpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

function responde(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(body);
}

// O código do contato vai ao navegador lacrado (HMAC com a chave do SDR, que só o servidor conhece).
// O agendamento só é repassado se o lacre conferir: um código de contato vazado ou inventado não serve.
const crypto = require('crypto');
function lacre(id) { return crypto.createHmac('sha256', 'vuca-site-lead:' + (process.env.SDR_API_KEY || '')).update(String(id)).digest('base64url').slice(0, 32); }
function assina(id) { return Buffer.from(String(id)).toString('base64url') + '.' + lacre(id); }
function confere(tok) {
  if (typeof tok !== 'string' || tok.length > 300 || !process.env.SDR_API_KEY) return null;
  const [a, s] = tok.split('.'); if (!a || !s) return null;
  let id; try { id = Buffer.from(a, 'base64url').toString(); } catch (e) { return null; }
  const certo = Buffer.from(lacre(id)), veio = Buffer.from(s);
  return certo.length === veio.length && crypto.timingSafeEqual(certo, veio) ? id : null;
}
// Só os campos que o site usa voltam ao navegador.
function erro(b) { return { erro: String((b && b.erro) || 'erro_interno').slice(0, 60), mensagem: String((b && b.mensagem) || 'Fale com a gente no WhatsApp.').slice(0, 300) }; }

module.exports = { sdr, corpo, responde, assina, confere, erro };
