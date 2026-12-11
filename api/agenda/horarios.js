// GET /api/agenda/horarios?inicio=&fim=&modo= → GET {SDR}/agenda/horarios
const { sdr, responde } = require('../_sdr');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return responde(res, 405, { erro: 'metodo', mensagem: 'Use GET.' });
  const q = req.query || {}, p = new URLSearchParams({ inicio: String(q.inicio || ''), fim: String(q.fim || '') });
  if (q.modo) p.set('modo', String(q.modo));
  const { status, body } = await sdr('/agenda/horarios?' + p);
  responde(res, status, body);
};
