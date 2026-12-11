// POST /api/leads → POST {SDR}/leads
// Devolve só o código lacrado do contato (ou o erro), nunca a resposta crua do SDR.
const { sdr, corpo, responde, assina, erro } = require('./_sdr');
const CAMPOS = ['nome', 'whatsapp', 'restaurante', 'faturamento', 'modo', 'origem', 'produto', 'pagina'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return responde(res, 405, { erro: 'metodo', mensagem: 'Use POST.' });
  const d = corpo(req), envio = { data: new Date().toISOString() };
  CAMPOS.forEach(k => { if (d[k] != null && d[k] !== '') envio[k] = String(d[k]).slice(0, 200); });
  const { status, body } = await sdr('/leads', { method: 'POST', body: JSON.stringify(envio) });
  if ((status === 200 || status === 201) && body && body.id) return responde(res, 201, { id: assina(body.id) });
  responde(res, status >= 400 ? status : 503, erro(body));
};
