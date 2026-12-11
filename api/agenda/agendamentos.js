// POST /api/agenda/agendamentos → POST {SDR}/agenda/agendamentos
const { sdr, corpo, responde } = require('../_sdr');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return responde(res, 405, { erro: 'metodo', mensagem: 'Use POST.' });
  const { lead_id, slot } = corpo(req);
  const { status, body } = await sdr('/agenda/agendamentos', { method: 'POST', body: JSON.stringify({ lead_id, slot }) }, 15000);
  responde(res, status, body);
};
