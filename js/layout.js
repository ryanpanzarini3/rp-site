// Partes comuns a todas as páginas: menu, links de WhatsApp e dados da loja.
(function () {
  const config = window.RP_CONFIG;

  // Menu do celular.
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
  }

  // Item ativo do menu. "Venda seu carro" é a página de contato com ?assunto=vender.
  let page = document.body.dataset.page;
  if (page === 'contato' && new URLSearchParams(window.location.search).get('assunto') === 'vender') page = 'vender';
  if (page === 'detalhe') page = 'estoque';
  document.querySelectorAll('.main-nav a[data-nav]').forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
  });

  // Botões de WhatsApp.
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    link.href = rpWhatsappUrl(link.dataset.whatsapp || 'Olá! Vim pelo site da RP Multimarcas.');
    if (config.whatsapp) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
  });

  // Textos da loja (endereço, horário...). Links opcionais somem quando não configurados.
  document.querySelectorAll('[data-store]').forEach((element) => {
    const value = config[element.dataset.store];
    if (element.tagName === 'A') {
      if (value) element.href = value;
      else element.hidden = true;
    } else if (value) {
      element.textContent = value;
    }
  });

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
