// POST /api/leads → POST {SDR}/leads
const { sdr, corpo, responde } = require('./_sdr');
const CAMPOS = ['nome', 'whatsapp', 'restaurante', 'faturamento', 'modo', 'origem', 'produto', 'pagina'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return responde(res, 405, { erro: 'metodo', mensagem: 'Use POST.' });
  const d = corpo(req), envio = { data: new Date().toISOString() };
  CAMPOS.forEach(k => { if (d[k] != null && d[k] !== '') envio[k] = String(d[k]); });
  const { status, body } = await sdr('/leads', { method: 'POST', body: JSON.stringify(envio) });
  responde(res, status, body);
};
