/* v139: para onde vão os contatos e qual agenda abrir.
   crm.url: endereço (webhook) do CRM da equipe que recebe cada contato em JSON, por POST.
            Enquanto estiver vazio, o contato só segue pelo WhatsApp no passo de agendar.
   agenda:  link da página de agendamento do Google Agenda da equipe
            (Google Agenda > Criar > Agenda de horários > Abrir página de reservas > copiar o link).
            Enquanto estiver vazio, o cliente escolhe dia e período e confirma pelo WhatsApp. */
window.VUCA_CFG = {
  crm: { url: '', headers: {} },
  agenda: '',
  whatsapp: '5562998021164'
};
