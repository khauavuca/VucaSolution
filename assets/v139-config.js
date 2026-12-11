/* v140: para onde o site manda os contatos e de onde vem a agenda.
   api: o intermediário da própria Vercel (pasta api/), que repassa à API do SDR.
        A chave do SDR fica só nas variáveis da Vercel (SDR_API_URL e SDR_API_KEY), nunca aqui.
        Se a API não responder (ou o site estiver aberto direto do disco), o contato segue pelo WhatsApp. */
window.VUCA_CFG = {
  api: '/api',
  whatsapp: '5562998021164'
};
