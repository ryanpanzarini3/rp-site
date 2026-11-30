// Leitura do estoque (rp-api) e utilitários comuns às páginas.
// Todo texto vindo da API passa por rpEscape antes de virar HTML.

const RP = window.RP_CONFIG;

function rpEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const rpNumber = (value) => Number(value || 0).toLocaleString('pt-BR');
const rpPrice = (value) => `R$ ${rpNumber(Math.round(value))}`;
const rpMoney = (value) => `R$ ${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const rpKm = (value) => (value == null ? null : `${rpNumber(value)} km`);

const RP_CATEGORY_LABELS = {
  HATCH: 'Hatch',
  SEDAN: 'Sedã',
  SUV: 'SUV',
  PICKUP: 'Picape',
  MINIVAN: 'Minivan',
  MOTO: 'Moto',
  'UTILITÁRIO': 'Utilitário',
  'CONVERSÍVEL': 'Conversível',
};

function rpCategoryLabel(category) {
  if (!category) return null;
  return RP_CATEGORY_LABELS[category] ?? category.charAt(0) + category.slice(1).toLowerCase();
}

const rpTitle = (vehicle) => `${vehicle.brand} ${vehicle.model}`.trim();
const rpSummary = (vehicle) => [vehicle.year, rpKm(vehicle.km), vehicle.transmission].filter(Boolean).join(' · ');
const rpVehicleUrl = (vehicle) => `detalhes.html?id=${encodeURIComponent(vehicle.id)}`;

// Desenho do carro (o mesmo do protótipo), usado quando ainda não há foto.
function rpCarArt({ stroke = '#3A4238', accent = null, width = 5 } = {}) {
  return `<svg viewBox="0 0 400 140" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 98 C40 72 92 62 140 54 C178 32 232 22 282 30 C322 36 352 54 378 70 C388 78 390 92 382 100" stroke="${accent ?? stroke}" stroke-width="${width}"></path>
    ${accent ? `<path d="M150 54 C190 46 250 44 300 50" stroke="#F2F4F1" stroke-width="2.5"></path>` : ''}
    <circle cx="96" cy="100" r="20" stroke="${accent ? '#F2F4F1' : stroke}" stroke-width="${width}"></circle>
    <circle cx="306" cy="100" r="20" stroke="${accent ? '#F2F4F1' : stroke}" stroke-width="${width}"></circle>
  </svg>`;
}

function rpPhotoHtml(vehicle, { size = 'thumb', eager = false } = {}) {
  if (!vehicle.cover) return rpCarArt();
  const src = size === 'full' ? vehicle.cover.url : vehicle.cover.thumbUrl;
  return `<img src="${rpEscape(src)}" alt="${rpEscape(rpTitle(vehicle))}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
}

function rpTagsHtml(vehicle) {
  const tags = [];
  const category = rpCategoryLabel(vehicle.category);
  if (category) tags.push(`<span class="tag">${rpEscape(category)}</span>`);
  if (vehicle.status === 'RESERVED') tags.push('<span class="tag tag-accent">Reservado</span>');
  return tags.length ? `<div class="car-tags">${tags.join('')}</div>` : '';
}

// Cartão grande (destaques da home).
function rpCardHtml(vehicle) {
  const chips = [vehicle.year, rpKm(vehicle.km), vehicle.transmission].filter(Boolean);
  return `<article class="car-card">
    <div class="car-photo">${rpPhotoHtml(vehicle)}${rpTagsHtml(vehicle)}</div>
    <div class="car-body">
      <h3>${rpEscape(rpTitle(vehicle))}</h3>
      <div class="chips">${chips.map((chip) => `<span>${rpEscape(chip)}</span>`).join('')}</div>
      <div class="car-foot">
        <span class="price">${rpPrice(vehicle.price)}</span>
        <a class="btn-card" href="${rpVehicleUrl(vehicle)}" aria-label="Detalhes do ${rpEscape(rpTitle(vehicle))}">Detalhes</a>
      </div>
    </div>
  </article>`;
}

// Cartão compacto (lista do estoque).
function rpCompactCardHtml(vehicle) {
  return `<article class="car-card">
    <div class="car-photo">${rpPhotoHtml(vehicle)}${rpTagsHtml(vehicle)}</div>
    <div class="car-body">
      <h3>${rpEscape(rpTitle(vehicle))}</h3>
      <span class="car-summary">${rpEscape(rpSummary(vehicle))}</span>
      <span class="price" style="margin-top: 6px">${rpPrice(vehicle.price)}</span>
      <a class="btn-card" href="${rpVehicleUrl(vehicle)}" aria-label="Ver detalhes do ${rpEscape(rpTitle(vehicle))}">Ver detalhes</a>
    </div>
  </article>`;
}

function rpSkeletonCards(count) {
  return Array.from({ length: count }, () => `<div class="car-card skeleton" aria-hidden="true">
    <div class="car-photo"></div>
    <div class="car-body"><div class="sk" style="width: 70%"></div><div class="sk" style="width: 45%"></div><div class="sk" style="width: 35%; height: 24px"></div></div>
  </div>`).join('');
}

function rpErrorHtml(message = 'Não foi possível carregar o estoque agora.') {
  return `<div class="notice-box" role="status">
    <p>${rpEscape(message)}</p>
    <p class="muted">Tente de novo em instantes ou fale com a gente.</p>
    <a class="btn btn-primary btn-sm" href="${rpWhatsappUrl('Olá! Vi o site da RP Multimarcas e quero saber dos carros disponíveis.')}">Falar com a loja</a>
  </div>`;
}

async function rpFetchJson(path) {
  const response = await fetch(`${RP.apiUrl}${path}`, { headers: { accept: 'application/json' } });
  if (!response.ok) {
    const error = new Error(`Erro ${response.status} ao consultar o estoque.`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

const rpFetchVehicles = ({ featured = false } = {}) => rpFetchJson(`/api/vehicles${featured ? '?featured=1' : ''}`);
const rpFetchVehicle = (id) => rpFetchJson(`/api/vehicles/${encodeURIComponent(id)}`);

async function rpSendLead(data) {
  let response;
  try {
    response = await fetch(`${RP.apiUrl}/api/leads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error('Sem conexão com a loja agora.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.fields?.[0]?.message ?? body?.message ?? 'Não foi possível enviar agora.');
  }
}

// Link do WhatsApp da loja; sem número configurado, leva para a página de contato.
function rpWhatsappUrl(text) {
  if (!RP.whatsapp) return 'contato.html';
  return `https://wa.me/${RP.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
