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

module.exports = { sdr, corpo, responde };
