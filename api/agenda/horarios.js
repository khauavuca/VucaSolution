// GET /api/agenda/horarios?inicio=&fim=&modo= → GET {SDR}/agenda/horarios
const { sdr, responde, erro } = require('../_sdr');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return responde(res, 405, { erro: 'metodo', mensagem: 'Use GET.' });
  const q = req.query || {}, p = new URLSearchParams({ inicio: String(q.inicio || ''), fim: String(q.fim || '') });
  if (q.modo) p.set('modo', String(q.modo));
  const { status, body } = await sdr('/agenda/horarios?' + p);
  if (status === 200 && body && Array.isArray(body.horarios)) return responde(res, 200, {
    duracao_min: Number(body.duracao_min) || 30,
    fuso: 'America/Sao_Paulo',
    horarios: body.horarios.filter(h => h && typeof h.slot === 'string').slice(0, 1000).map(h => ({ slot: h.slot }))
  });
  responde(res, status >= 400 ? status : 503, erro(body));
};
