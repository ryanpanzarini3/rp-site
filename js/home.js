// Página inicial: destaques do estoque e foto do carro em destaque no topo.
(async function () {
  const grid = document.getElementById('featured-grid');
  const hero = document.getElementById('hero-visual');
  grid.innerHTML = rpSkeletonCards(3);

  let vehicles;
  try {
    vehicles = await rpFetchVehicles({ featured: true });
    // Sem nenhum carro marcado como destaque: mostra os que chegaram por último.
    if (!vehicles.length) vehicles = (await rpFetchVehicles()).slice(0, 3);
  } catch {
    grid.innerHTML = rpErrorHtml();
    grid.removeAttribute('aria-busy');
    return;
  }

  grid.removeAttribute('aria-busy');
  if (!vehicles.length) {
    grid.innerHTML = `<div class="notice-box">
      <p>Estoque sendo atualizado.</p>
      <p class="muted">Fale com a gente para saber o que acabou de chegar.</p>
      <a class="btn btn-primary btn-sm" href="${rpWhatsappUrl('Olá! Quero saber dos carros disponíveis.')}">Falar com a loja</a>
    </div>`;
    return;
  }
  grid.innerHTML = vehicles.slice(0, 6).map(rpCardHtml).join('');

  const star = vehicles.find((vehicle) => vehicle.cover && vehicle.status === 'AVAILABLE') ?? vehicles.find((vehicle) => vehicle.cover);
  if (star) {
    hero.innerHTML = `<img src="${rpEscape(star.cover.url)}" alt="" fetchpriority="high">
      <a class="hero-caption" href="${rpVehicleUrl(star)}">
        <span><span class="buy-brand">${rpEscape(star.brand.toUpperCase())}</span><br><strong>${rpEscape(star.model)} ${rpEscape(star.year)}</strong></span>
        <span class="price">${rpPrice(star.price)}</span>
      </a>`;
  }
})();
