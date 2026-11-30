// Página de contato. Também é a "Venda seu carro" (contato.html?assunto=vender).
// O contato vai para a API e aparece no painel, na aba "Contatos do site".
(async function () {
  const params = new URLSearchParams(window.location.search);
  const selling = params.get('assunto') === 'vender';
  const vehicleId = Number(params.get('carro')) || null;

  const form = document.getElementById('c-form');
  const errorBox = document.getElementById('c-error');
  const success = document.getElementById('c-success');
  const fields = form.elements;

  if (selling) {
    document.getElementById('c-title').innerHTML = 'Venda ou troque <span class="accent">seu carro</span>';
    document.getElementById('c-lead').textContent = 'Conte qual é o seu carro (modelo, ano e km). A gente avalia e chama você no WhatsApp com uma proposta.';
    document.title = 'Venda seu carro | RP Multimarcas';
    fields.message.placeholder = 'Ex.: Gol 1.6 2015, 98 mil km, único dono';
  }
  fields.interest.value = params.get('interesse') ?? (selling ? 'Quero vender ou trocar meu carro' : '');

  // Veio do botão "Dar meu carro na troca" de um carro: completa o interesse com o nome dele.
  if (vehicleId && !params.get('interesse')) {
    rpFetchVehicle(vehicleId)
      .then((vehicle) => {
        if (vehicle.status === 'SOLD' || fields.interest.dataset.touched) return;
        const name = `${rpTitle(vehicle)} ${vehicle.year}`;
        fields.interest.value = selling ? `Dar meu carro na troca do ${name}` : name;
      })
      .catch(() => {});
  }
  fields.interest.addEventListener('input', () => { fields.interest.dataset.touched = '1'; });

  // Máscara do telefone: (00) 00000-0000.
  const maskPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };
  fields.phone.addEventListener('input', () => { fields.phone.value = maskPhone(fields.phone.value); });

  const showError = (message, whatsappText) => {
    errorBox.innerHTML = rpEscape(message)
      + (whatsappText && window.RP_CONFIG.whatsapp
        ? ` <a href="${rpWhatsappUrl(whatsappText)}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>`
        : '');
    errorBox.hidden = false;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const name = fields.name.value.trim();
    const phoneDigits = fields.phone.value.replace(/\D/g, '');
    const interest = fields.interest.value.trim();
    const message = fields.message.value.trim();

    if (name.length < 2 || phoneDigits.length < 10) {
      showError('Preencha nome e WhatsApp (com DDD) para continuar.');
      (name.length < 2 ? fields.name : fields.phone).focus();
      return;
    }

    const button = form.querySelector('button[type=submit]');
    button.disabled = true;
    button.textContent = 'Enviando...';
    try {
      await rpSendLead({
        name,
        phone: phoneDigits,
        interest: interest || null,
        message: message || null,
        kind: selling ? 'SELL' : 'CONTACT',
        vehicleId,
        website: fields.website.value,
      });
    } catch (error) {
      const text = [`Olá! Sou ${name}.`, interest && `Interesse: ${interest}.`, message].filter(Boolean).join(' ');
      showError(`${error.message}`, text);
      button.disabled = false;
      button.textContent = 'Enviar';
      return;
    }

    document.getElementById('c-first-name').textContent = name.split(/\s+/)[0];
    document.getElementById('c-phone').textContent = maskPhone(phoneDigits);
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
})();
