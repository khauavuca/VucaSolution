// POST /api/agenda/agendamentos → POST {SDR}/agenda/agendamentos
// Só repassa contato com o lacre certo e devolve só o que a confirmação mostra.
const { sdr, corpo, responde, confere, erro } = require('../_sdr');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return responde(res, 405, { erro: 'metodo', mensagem: 'Use POST.' });
  const { lead_id, slot } = corpo(req), id = confere(lead_id);
  if (!id) return responde(res, 404, { erro: 'contato_nao_encontrado', mensagem: 'Preencha o formulário de novo, por favor.' });
  if (typeof slot !== 'string' || slot.length > 40) return responde(res, 400, { erro: 'horario_invalido', mensagem: 'Escolha o horário de novo.' });
  const { status, body } = await sdr('/agenda/agendamentos', { method: 'POST', body: JSON.stringify({ lead_id: id, slot }) }, 15000);
  if (status === 200 || status === 201) {
    const b = body || {};
    return responde(res, 201, {
      slot: typeof b.slot === 'string' ? b.slot : slot,
      duracao_min: Number(b.duracao_min) || 30,
      consultor: b.consultor && b.consultor.nome ? { nome: String(b.consultor.nome).slice(0, 80) } : null,
      link_reuniao: typeof b.link_reuniao === 'string' && /^https:\/\//.test(b.link_reuniao) ? b.link_reuniao : ''
    });
  }
  responde(res, status >= 400 ? status : 503, erro(body));
};
