// Página do carro: galeria, ficha, simulador de parcela e botões de interesse.
(async function () {
  const body = document.getElementById('detail-body');
  const id = Number(new URLSearchParams(window.location.search).get('id'));

  const notice = (title, text) => {
    body.removeAttribute('aria-busy');
    body.innerHTML = `<div class="notice-box">
      <p>${title}</p>
      <p class="muted">${text}</p>
      <a class="btn btn-primary btn-sm" href="estoque.html">Ver carros disponíveis</a>
    </div>`;
  };

  if (!Number.isInteger(id) || id <= 0) {
    notice('Carro não encontrado.', 'Confira o link ou veja o estoque completo.');
    return;
  }

  let vehicle;
  try {
    vehicle = await rpFetchVehicle(id);
  } catch (error) {
    if (error.status === 404) notice('Carro não encontrado.', 'Ele pode ter saído do estoque. Veja os outros carros disponíveis.');
    else {
      body.removeAttribute('aria-busy');
      body.innerHTML = rpErrorHtml('Não foi possível carregar este carro agora.');
    }
    return;
  }

  const title = rpTitle(vehicle);
  if (vehicle.status === 'SOLD') {
    document.title = `${title} ${vehicle.year} vendido | RP Multimarcas`;
    notice(`O ${rpEscape(title)} ${rpEscape(vehicle.year)} já foi vendido.`, 'Temos outros carros esperando por você.');
    return;
  }
  document.title = `${title} ${vehicle.year} | RP Multimarcas`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${title} ${vehicle.year}, ${rpSummary(vehicle)}, por ${rpPrice(vehicle.price)}. Fotos e simulação de parcela.`);

  // ---------- Ficha ----------
  const specs = [
    ['Ano', vehicle.year],
    ['Quilometragem', rpKm(vehicle.km)],
    ['Câmbio', vehicle.transmission],
    ['Combustível', vehicle.fuel],
    ['Categoria', rpCategoryLabel(vehicle.category)],
    ['Cor', vehicle.color],
    ['Motor', vehicle.engine],
    ['Potência', vehicle.power],
    ['Portas', vehicle.doors],
    ['Final da placa', vehicle.plateEnd],
    ['IPVA', vehicle.ipva],
  ].filter(([, value]) => value != null && value !== '');

  const photos = vehicle.photos ?? [];
  const config = window.RP_CONFIG;
  const prazos = config.prazos;
  const sim = {
    entradaMax: Math.round((vehicle.price * 0.8) / 1000) * 1000,
    entrada: Math.round((vehicle.price * 0.2) / 1000) * 1000,
    prazo: prazos.includes(48) ? 48 : prazos[prazos.length - 1],
    foto: 0,
  };

  const arrow = (direction) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction === 'prev' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"></path></svg>`;

  body.removeAttribute('aria-busy');
  body.innerHTML = `<div class="detail-layout">
    <div class="gallery">
      <div class="gallery-main" id="g-main">
        ${photos.length
          ? `<img id="g-img" src="${rpEscape(photos[0].url)}" alt="${rpEscape(title)}, foto 1 de ${photos.length}">`
          : rpCarArt({ accent: '#5FE02B', width: 4 })}
        ${photos.length > 1 ? `
          <button type="button" class="gallery-nav prev" id="g-prev" aria-label="Foto anterior">${arrow('prev')}</button>
          <button type="button" class="gallery-nav next" id="g-next" aria-label="Próxima foto">${arrow('next')}</button>
          <span class="gallery-count" id="g-count" aria-hidden="true">1 / ${photos.length}</span>` : ''}
      </div>
      ${photos.length > 1 ? `<div class="thumbs" role="group" aria-label="Fotos" id="g-thumbs">
        ${photos.map((photo, index) => `<button type="button" data-index="${index}" aria-pressed="${index === 0}" aria-label="Foto ${index + 1}">
          <img src="${rpEscape(photo.thumbUrl)}" alt="" loading="lazy" decoding="async"></button>`).join('')}
      </div>` : ''}
    </div>

    <div class="detail-info">
      <div class="specs-block">
        <h2 class="block-title">Ficha do carro</h2>
        <dl class="specs">
          ${specs.map(([key, value]) => `<div><dt>${key}</dt><dd>${rpEscape(value)}</dd></div>`).join('')}
        </dl>
      </div>
      ${vehicle.features?.length ? `<div class="specs-block">
        <h2 class="block-title">Opcionais</h2>
        <ul class="features">${vehicle.features.map((feature) => `<li>${rpEscape(feature)}</li>`).join('')}</ul>
      </div>` : ''}
      ${vehicle.description ? `<div class="specs-block">
        <h2 class="block-title">Sobre o carro</h2>
        <p class="description">${rpEscape(vehicle.description)}</p>
      </div>` : ''}
    </div>

    <aside class="buy-box" aria-label="Preço e simulação">
      <div class="buy-head">
        <span class="buy-brand">${rpEscape(vehicle.brand.toUpperCase())}</span>
        <h1>${rpEscape(title)}</h1>
        <span class="car-summary">${rpEscape(rpSummary(vehicle))}</span>
      </div>
      <div>
        ${vehicle.status === 'RESERVED' ? '<span class="tag tag-accent">Reservado</span>' : ''}
        ${vehicle.oldPrice && vehicle.oldPrice > vehicle.price ? `<div class="old-price">De ${rpPrice(vehicle.oldPrice)}</div>` : ''}
        <span class="buy-price">${rpPrice(vehicle.price)}</span>
      </div>

      <div class="sim">
        <h2>Simule a parcela</h2>
        <label class="sim-label">Entrada: <strong id="s-entrada-txt"></strong>
          <input type="range" id="s-entrada" min="0" max="${sim.entradaMax}" step="1000" value="${sim.entrada}">
        </label>
        <div class="sim-label" role="group" aria-labelledby="s-prazo-label">
          <span id="s-prazo-label">Prazo</span>
          <div class="term-grid" id="s-prazos">
            ${prazos.map((months) => `<button type="button" class="pill" data-months="${months}" aria-pressed="${months === sim.prazo}">${months}x</button>`).join('')}
          </div>
        </div>
        <div class="sim-result" aria-live="polite">
          <span id="s-n"></span>
          <strong id="s-parcela"></strong>
          <small id="s-fin"></small>
        </div>
      </div>

      <a class="btn btn-primary" id="b-interesse" href="contato.html">Tenho interesse</a>
      <a class="btn btn-outline" href="contato.html?assunto=vender&amp;carro=${vehicle.id}">Dar meu carro na troca</a>
      ${config.whatsapp ? `<a class="link-accent buy-whats" id="b-whats" href="#" target="_blank" rel="noopener">Prefere falar agora? Chamar no WhatsApp</a>` : ''}
    </aside>
  </div>`;

  // ---------- Galeria ----------
  if (photos.length > 1) {
    const img = document.getElementById('g-img');
    const counter = document.getElementById('g-count');
    const thumbs = document.getElementById('g-thumbs');
    const show = (index) => {
      sim.foto = (index + photos.length) % photos.length;
      img.src = photos[sim.foto].url;
      img.alt = `${title}, foto ${sim.foto + 1} de ${photos.length}`;
      counter.textContent = `${sim.foto + 1} / ${photos.length}`;
      thumbs.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.index) === sim.foto)));
      thumbs.children[sim.foto]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    document.getElementById('g-prev').addEventListener('click', () => show(sim.foto - 1));
    document.getElementById('g-next').addEventListener('click', () => show(sim.foto + 1));
    thumbs.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-index]');
      if (button) show(Number(button.dataset.index));
    });
    // Deixa a próxima foto pronta para a troca ser instantânea.
    photos.slice(1, 3).forEach((photo) => { new Image().src = photo.url; });
  }

  // ---------- Simulador ----------
  const entradaInput = document.getElementById('s-entrada');
  const interestLink = document.getElementById('b-interesse');
  const whatsLink = document.getElementById('b-whats');

  const update = () => {
    const financed = Math.max(0, vehicle.price - sim.entrada);
    const rate = config.taxaMensal;
    const installment = financed <= 0 ? 0 : (financed * rate) / (1 - Math.pow(1 + rate, -sim.prazo));
    const rateText = (rate * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    document.getElementById('s-entrada-txt').textContent = rpPrice(sim.entrada);
    entradaInput.setAttribute('aria-valuetext', rpPrice(sim.entrada));
    document.getElementById('s-n').textContent = `${sim.prazo}x de`;
    document.getElementById('s-parcela').textContent = rpMoney(installment);
    document.getElementById('s-fin').textContent = `Financiado: ${rpPrice(financed)} · taxa ilustrativa de ${rateText}% a.m.`;

    const interest = `${title} ${vehicle.year} — ${sim.prazo}x de ${rpMoney(installment)}`;
    interestLink.href = `contato.html?carro=${vehicle.id}&interesse=${encodeURIComponent(interest)}`;
    if (whatsLink) {
      whatsLink.href = rpWhatsappUrl(`Olá! Tenho interesse no ${title} ${vehicle.year} (${rpPrice(vehicle.price)}). Simulei entrada de ${rpPrice(sim.entrada)} em ${sim.prazo}x. ${window.location.href}`);
    }
  };

  entradaInput.addEventListener('input', () => {
    sim.entrada = Number(entradaInput.value);
    update();
  });
  document.getElementById('s-prazos').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-months]');
    if (!button) return;
    sim.prazo = Number(button.dataset.months);
    document.querySelectorAll('#s-prazos button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    update();
  });
  update();
})();
