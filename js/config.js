// Dados da loja. Edite aqui: todas as páginas leem deste arquivo.
// O WhatsApp fica fixo no código, nunca vem da API: mesmo que alguém invada o painel,
// não consegue trocar o número de contato do site.
window.RP_CONFIG = {
  apiUrl: ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:3000'
    : 'https://rp-api-production.up.railway.app',

  // Só números, com 55 + DDD. Ex.: '5542999998888'. Vazio: os botões de WhatsApp levam para a página de contato.
  whatsapp: '5511970388883',
  // Como o número aparece escrito no site. Ex.: '(42) 99999-8888'.
  whatsappLabel: '(11) 97038-8883',

  endereco: 'Av. Marechal Tito, 5385',
  cidade: 'São Paulo/SP',
  horario: 'Seg a sáb, 9h às 18h20 · Dom, 9h às 14h',

  // Links opcionais. Vazio: o link não aparece.
  instagram: 'https://www.instagram.com/rpmultcars/',
  facebook: '',
  mapa: 'https://www.google.com/maps/dir/?api=1&destination=Av.+Marechal+Tito,+5385,+S%C3%A3o+Paulo+-+SP,+08115-100', // link do Google Maps ("Como chegar")

  // Terceiro diferencial da página inicial.
  procedencia: 'Ética, comprometimento e responsabilidade com nossos clientes.',

  // Simulador de parcela (taxa ilustrativa, ao mês).
  taxaMensal: 0.0189,
  prazos: [24, 36, 48, 60],
};
