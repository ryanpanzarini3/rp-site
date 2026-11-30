// Página de estoque: filtros, ordenação e a lista de carros.
// Os filtros ficam na URL, então dá para mandar o link de uma busca para alguém.
(async function () {
  const el = (id) => document.getElementById(id);
  const grid = el('stock-grid');
  const count = el('f-count');
  const searchInput = el('f-q');
  const catRow = el('f-cat');
  const brandSelect = el('f-marca');
  const priceInput = el('f-preco');
  const priceText = el('f-preco-txt');
  const sortSelect = el('f-ordem');

  const PRICE_STEP = 5000;
  const CATEGORY_ORDER = ['HATCH', 'SEDAN', 'SUV', 'PICKUP'];
  const params = new URLSearchParams(window.location.search);
  const state = {
    q: params.get('q') ?? '',
    cat: (params.get('cat') ?? '').toUpperCase(),
    marca: params.get('marca') ?? '',
    preco: Number(params.get('preco')) || null,
    ordem: params.get('ordem') ?? 'rel',
  };

  // Busca sem acento e sem diferença de maiúsculas: "seda" acha "Sedã".
  const normalize = (text) => String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  grid.innerHTML = rpSkeletonCards(6);
  let vehicles;
  try {
    vehicles = await rpFetchVehicles();
  } catch {
    grid.innerHTML = rpErrorHtml();
    grid.removeAttribute('aria-busy');
    count.textContent = '';
    return;
  }
  grid.removeAttribute('aria-busy');

  // ---------- Monta os filtros a partir do que existe no estoque ----------
  const present = [...new Set(vehicles.map((vehicle) => vehicle.category).filter(Boolean))];
  if (state.cat && !present.includes(state.cat)) present.push(state.cat);
  const categories = [
    ...CATEGORY_ORDER.filter((category) => present.includes(category)),
    ...present.filter((category) => !CATEGORY_ORDER.includes(category)).sort(),
  ];
  const drawPills = () => {
    catRow.innerHTML = [['', 'Todos'], ...categories.map((category) => [category, rpCategoryLabel(category)])]
      .map(([value, label]) => `<button type="button" class="pill" data-cat="${rpEscape(value)}" aria-pressed="${state.cat === value}">${rpEscape(label)}</button>`)
      .join('');
  };

  const brands = [...new Set(vehicles.map((vehicle) => vehicle.brand))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  brandSelect.insertAdjacentHTML('beforeend', brands.map((brand) => `<option value="${rpEscape(brand)}">${rpEscape(brand)}</option>`).join(''));
  if (!brands.includes(state.marca)) state.marca = '';

  const prices = vehicles.map((vehicle) => vehicle.price);
  const priceMax = prices.length ? Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP : 0;
  const priceMin = prices.length ? Math.max(PRICE_STEP, Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP) : 0;
  priceInput.min = String(priceMin);
  priceInput.max = String(priceMax);
  if (!state.preco || state.preco > priceMax) state.preco = priceMax;
  priceInput.disabled = priceMax === 0;

  const syncControls = () => {
    searchInput.value = state.q;
    brandSelect.value = state.marca;
    priceInput.value = String(state.preco);
    sortSelect.value = ['rel', 'menor', 'maior', 'km', 'ano'].includes(state.ordem) ? state.ordem : 'rel';
    drawPills();
  };

  // ---------- Filtra, ordena e desenha ----------
  const SORTERS = {
    rel: (a, b) => Number(b.featured) - Number(a.featured) || a.index - b.index,
    menor: (a, b) => a.price - b.price,
    maior: (a, b) => b.price - a.price,
    km: (a, b) => (a.km ?? Infinity) - (b.km ?? Infinity),
    ano: (a, b) => b.year - a.year || a.index - b.index,
  };
  const indexed = vehicles.map((vehicle, index) => ({ ...vehicle, index }));

  const updateUrl = () => {
    const next = new URLSearchParams();
    if (state.q.trim()) next.set('q', state.q.trim());
    if (state.cat) next.set('cat', state.cat);
    if (state.marca) next.set('marca', state.marca);
    if (state.preco && state.preco < priceMax) next.set('preco', String(state.preco));
    if (state.ordem !== 'rel') next.set('ordem', state.ordem);
    const query = next.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  };

  const render = () => {
    const query = normalize(state.q.trim());
    const list = indexed
      .filter((vehicle) => (!state.cat || vehicle.category === state.cat)
        && (!state.marca || vehicle.brand === state.marca)
        && vehicle.price <= state.preco
        && (!query || normalize(`${vehicle.brand} ${vehicle.model} ${vehicle.year}`).includes(query)))
      .sort(SORTERS[state.ordem] ?? SORTERS.rel);

    const priceLabel = state.preco >= priceMax ? 'Qualquer valor' : rpPrice(state.preco);
    priceText.textContent = priceLabel;
    priceInput.setAttribute('aria-valuetext', priceLabel);
    count.textContent = list.length === 1 ? '1 carro encontrado' : `${list.length} carros encontrados`;

    if (!vehicles.length) {
      grid.innerHTML = `<div class="notice-box"><p>Estoque sendo atualizado.</p>
        <p class="muted">Fale com a gente para saber o que acabou de chegar.</p>
        <a class="btn btn-primary btn-sm" href="${rpWhatsappUrl('Olá! Quero saber dos carros disponíveis.')}">Falar com a loja</a></div>`;
    } else if (!list.length) {
      grid.innerHTML = `<div class="notice-box"><p>Nenhum carro com esses filtros.</p>
        <button type="button" class="btn btn-primary btn-sm" data-clear>Limpar filtros</button></div>`;
    } else {
      grid.innerHTML = list.map(rpCompactCardHtml).join('');
    }
    updateUrl();
  };

  const clearFilters = () => {
    Object.assign(state, { q: '', cat: '', marca: '', preco: priceMax, ordem: 'rel' });
    syncControls();
    render();
  };

  // ---------- Eventos ----------
  searchInput.addEventListener('input', () => {
    state.q = searchInput.value;
    render();
  });
  catRow.addEventListener('click', (event) => {
    const pill = event.target.closest('button[data-cat]');
    if (!pill) return;
    state.cat = pill.dataset.cat;
    catRow.querySelectorAll('button[data-cat]').forEach((button) => button.setAttribute('aria-pressed', String(button === pill)));
    render();
  });
  brandSelect.addEventListener('change', () => {
    state.marca = brandSelect.value;
    render();
  });
  priceInput.addEventListener('input', () => {
    state.preco = Number(priceInput.value);
    render();
  });
  sortSelect.addEventListener('change', () => {
    state.ordem = sortSelect.value;
    render();
  });
  el('f-limpar').addEventListener('click', clearFilters);
  grid.addEventListener('click', (event) => {
    if (event.target.closest('[data-clear]')) clearFilters();
  });

  syncControls();
  render();
})();
