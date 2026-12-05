/* Sin pedigrí, pero con hogar — interactive behaviors */

const PAW_SVG = (color) => `
<svg viewBox="0 0 32 32" aria-hidden="true">
  <g fill="${color}">
    <ellipse cx="16" cy="21" rx="8" ry="6.5"/>
    <ellipse cx="7" cy="12.5" rx="3.4" ry="4.6"/>
    <ellipse cx="13.5" cy="8.5" rx="3.4" ry="4.8"/>
    <ellipse cx="20.5" cy="8.5" rx="3.4" ry="4.8"/>
    <ellipse cx="26" cy="12.5" rx="3.4" ry="4.6"/>
  </g>
</svg>`;

/* ---- infografía: paw grid (each paw = 10 adoptions, dummy data) ---- */
const pawGrid = document.getElementById('paw-grid');
if (pawGrid) {
  const species = [
    { n: 62, color: '#F2B90C' }, // perros
    { n: 41, color: '#A6492E' }, // gatos
    { n: 21, color: '#3F5E4E' }, // otros
  ];
  pawGrid.innerHTML = species
    .map((s) => Array.from({ length: s.n }, () => PAW_SVG(s.color)).join(''))
    .join('');
}

/* ---- infografía: bars by localidad ---- */
document.querySelectorAll('#localidad-bars li').forEach((li) => {
  const count = Number(li.dataset.count);
  const bar = li.querySelector('.bars__bar');
  if (bar) bar.style.setProperty('--w', (count / 447) * 100);
});

/* ---- dataset (dummy) ---- */
const ANIMALS = [
  { name: 'Kira',      especie: 'perro', edad: '3 años',    localidad: 'Suba',        estado: 'espera',   energia: 'alta' },
  { name: 'Tomás',     especie: 'gato',  edad: '2 años',    localidad: 'Chapinero',   estado: 'adoptado', energia: 'baja' },
  { name: 'Nube',      especie: 'perro', edad: '8 meses',   localidad: 'Kennedy',     estado: 'espera',   energia: 'alta' },
  { name: 'Rolo',      especie: 'perro', edad: '6 años',    localidad: 'Engativá',    estado: 'espera',   energia: 'baja' },
  { name: 'Mora',      especie: 'gato',  edad: '1 año',     localidad: 'Usaquén',     estado: 'adoptado', energia: 'alta' },
  { name: 'Chester',   especie: 'perro', edad: '5 años',    localidad: 'Kennedy',     estado: 'adoptado', energia: 'baja' },
  { name: 'Luna',      especie: 'gato',  edad: '4 meses',   localidad: 'Suba',        estado: 'espera',   energia: 'alta' },
  { name: 'Rocky',     especie: 'perro', edad: '2 años',    localidad: 'Chapinero',   estado: 'adoptado', energia: 'alta' },
  { name: 'Pelusa',    especie: 'gato',  edad: '7 años',    localidad: 'Engativá',    estado: 'espera',   energia: 'baja' },
  { name: 'Simba',     especie: 'perro', edad: '1 año',     localidad: 'Usaquén',     estado: 'espera',   energia: 'alta' },
  { name: 'Frida',     especie: 'gato',  edad: '3 años',    localidad: 'Suba',        estado: 'adoptado', energia: 'baja' },
  { name: 'Tobi',      especie: 'perro', edad: '10 años',   localidad: 'Kennedy',     estado: 'espera',   energia: 'baja' },
  { name: 'Michi',     especie: 'gato',  edad: '9 meses',   localidad: 'Chapinero',   estado: 'espera',   energia: 'alta' },
  { name: 'Bruno',     especie: 'perro', edad: '4 años',    localidad: 'Engativá',    estado: 'adoptado', energia: 'baja' },
  { name: 'Canela',    especie: 'gato',  edad: '5 años',    localidad: 'Usaquén',     estado: 'espera',   energia: 'baja' },
  { name: 'Max',       especie: 'perro', edad: '7 meses',   localidad: 'Suba',        estado: 'adoptado', energia: 'alta' },
];

function animalCard(a) {
  return `
    <li class="animal-card">
      <p class="animal-card__name">${a.name}</p>
      <p class="animal-card__tags">${a.especie === 'perro' ? 'Perro' : 'Gato'} · ${a.edad} · ${a.localidad}</p>
      <span class="animal-card__estado animal-card__estado--${a.estado}">
        ${a.estado === 'espera' ? 'EN ESPERA' : 'ADOPTADO'}
      </span>
    </li>`;
}

/* ---- explorador ---- */
const filters = {
  especie: document.getElementById('f-especie'),
  localidad: document.getElementById('f-localidad'),
  estado: document.getElementById('f-estado'),
};
const grid = document.getElementById('animal-grid');
const count = document.getElementById('explorer-count');

if (filters.localidad) {
  [...new Set(ANIMALS.map((a) => a.localidad))].sort().forEach((loc) => {
    const opt = document.createElement('option');
    opt.value = loc;
    opt.textContent = loc;
    filters.localidad.appendChild(opt);
  });
}

function renderAnimals() {
  const e = filters.especie.value, l = filters.localidad.value, s = filters.estado.value;
  const found = ANIMALS.filter(
    (a) => (!e || a.especie === e) && (!l || a.localidad === l) && (!s || a.estado === s)
  );
  count.textContent = `${found.length} resultado${found.length === 1 ? '' : 's'} (datos demo)`;
  grid.innerHTML = found.map(animalCard).join('');
}

Object.values(filters).forEach((f) => f && f.addEventListener('change', renderAnimals));
if (grid) renderAnimals();

/* ---- matcher: three questions, one match ---- */
const matcherForm = document.getElementById('matcher-form');
const matcherResult = document.getElementById('matcher-result');

if (matcherForm) {
  matcherForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(matcherForm);
    const especie = data.get('q-especie');
    const energia = data.get('q-energia');

    // cats cope better with empty homes: "mucho" tiempo fuera relaxes the energy filter
    const muchoTiempoFuera = data.get('q-tiempo') === 'mucho';
    const pool = ANIMALS.filter(
      (a) => a.especie === especie && a.estado === 'espera' && (muchoTiempoFuera || a.energia === energia)
    );
    const matches = pool.slice(0, 3);

    matcherResult.innerHTML = matches.length
      ? `<h4>Tu match te espera en ${matches.map((m) => m.localidad).join(', ')}:</h4>
         <ul class="animal-grid">${matches.map(animalCard).join('')}</ul>
         <p class="matcher__empty">Llevan meses esperando. Escribir su nombre en el tablero también cuenta.</p>`
      : `<p class="matcher__empty">Nadie encajó esta vez — pero en el explorador hay ${ANIMALS.filter((a) => a.estado === 'espera').length} animales en espera.</p>`;
  });
}

/* ---- episodes: switcher (dummy — all share the same sample audio) ---- */
const audioEl = document.getElementById('audio-el');
const epTitle = document.getElementById('ep-title');
document.querySelectorAll('.episode').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.episode').forEach((b) => b.setAttribute('aria-current', 'false'));
    btn.setAttribute('aria-current', 'true');
    epTitle.textContent = btn.dataset.title;
    if (audioEl && btn.dataset.ep !== '1') {
      // episodes 2-3 not produced yet: keep the sample but say so
      epTitle.textContent = `${btn.dataset.title} (muestra provisional)`;
    }
  });
});
document.querySelector('.episode[data-ep="1"]')?.setAttribute('aria-current', 'true');

/* ---- mes a mes del albergue (dummy) ---- */
const MONTHS = [
  { m: 'Ene', llegaron: 34, adoptados: 22, esperan: 298 },
  { m: 'Feb', llegaron: 41, adoptados: 26, esperan: 313 },
  { m: 'Mar', llegaron: 38, adoptados: 30, esperan: 321 },
  { m: 'Abr', llegaron: 29, adoptados: 31, esperan: 319 },
  { m: 'May', llegaron: 45, adoptados: 28, esperan: 336 },
  { m: 'Jun', llegaron: 37, adoptados: 33, esperan: 340 },
];

const monthPicker = document.getElementById('month-picker');
const monthStats = document.getElementById('month-stats');

function renderMonth(idx) {
  const d = MONTHS[idx];
  monthStats.innerHTML = `
    <div><dt>Llegaron</dt><dd>${d.llegaron}</dd></div>
    <div><dt>Se fueron adoptados</dt><dd>${d.adoptados}</dd></div>
    <div><dt>Siguen esperando</dt><dd>${d.esperan}</dd></div>`;
  monthPicker.querySelectorAll('button').forEach((b, i) =>
    b.setAttribute('aria-pressed', i === idx ? 'true' : 'false'));
}

if (monthPicker) {
  MONTHS.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = d.m;
    btn.addEventListener('click', () => renderMonth(i));
    monthPicker.appendChild(btn);
  });
  renderMonth(MONTHS.length - 1);
}

/* ---- retratos (dummy SVG portraits) ---- */
const PORTRAITS = [
  { name: 'Kira', cap: 'Llegó en marzo. Ya conoce su nombre y tres trucos.', kind: 'dog', bg: '#F2B90C' },
  { name: 'Tobi', cap: 'Diez años. El más antiguo del albergue y el más tranquilo.', kind: 'dog', bg: '#A6492E', light: true },
  { name: 'Luna', cap: 'Cuatro meses de ronroneo y cables mordidos.', kind: 'cat', bg: '#3F5E4E', light: true },
  { name: 'Nube', cap: 'La perrita que ladra a los buses de TransMilenio.', kind: 'dog', bg: '#8B8680', light: true },
  { name: 'Pelusa', cap: 'Siete años de dignidad. Acepta caricias con reserva.', kind: 'cat', bg: '#1C1B1A', light: true },
  { name: 'Simba', cap: 'Un año de energía. Necesita parque, no apartamento.', kind: 'dog', bg: '#EFEBE1' },
];

const DOG_SVG = (ink) => `
  <ellipse cx="110" cy="150" rx="42" ry="34" fill="${ink}"/>
  <circle cx="150" cy="105" r="26" fill="${ink}"/>
  <path d="M140 84 l-12 -28 24 14 z" fill="${ink}"/>
  <path d="M163 82 l14 -26 10 30 z" fill="${ink}"/>
  <path d="M78 132 q-40 -18 -34 -42" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`;

const CAT_SVG = (ink) => `
  <ellipse cx="110" cy="155" rx="40" ry="28" fill="${ink}"/>
  <circle cx="150" cy="110" r="24" fill="${ink}"/>
  <path d="M136 94 l-8 -24 20 12 z" fill="${ink}"/>
  <path d="M164 94 l8 -24 8 24 z" fill="${ink}"/>
  <path d="M75 155 q-45 5 -42 -35" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`;

const portraitGrid = document.getElementById('portrait-grid');
if (portraitGrid) {
  portraitGrid.innerHTML = PORTRAITS.map((p) => {
    const ink = p.light ? '#F7F4ED' : '#1C1B1A';
    const art = p.kind === 'cat' ? CAT_SVG(ink) : DOG_SVG(ink);
    return `
    <li>
      <figure class="portrait">
        <svg viewBox="0 0 220 200" role="img" aria-label="Retrato provisional de ${p.name}">
          <rect width="220" height="200" fill="${p.bg}"/>${art}
        </svg>
        <figcaption>
          <span class="portrait__name">${p.name}</span>
          <span class="portrait__cap">${p.cap}</span>
        </figcaption>
      </figure>
    </li>`;
  }).join('');
}

/* ---- glosario ---- */
const GLOSSARY = [
  ['Mestizo', 'Animal mezcla de razas o sin raza definida. En Bogotá son la mayoría de los que esperan hogar.'],
  ['Tenencia responsable', 'Compromiso legal y ético de cuidar al animal toda su vida: alimento, salud, ejercicio y cariño.'],
  ['Esterilización', 'Cirugía que evita camadas no deseadas. La primera respuesta contra el abandono.'],
  ['Chip de identificación', 'Microchip con los datos del animal y su familia; ayuda a reunirlos si se pierde.'],
  ['Periodo de adaptación', 'Las primeras semanas en casa: el animal aprende rutinas y la familia aprende a leerlo.'],
  ['Fundación / albergue', 'Organización que rescata, recupera y entrega en adopción animales en condición de calle.'],
  ['Volante de adopción', 'El aviso clásico pegado en postes y tiendas: foto, nombre y teléfono de quien espera.'],
  ['Eutanasia por sobrepoblación', 'Práctica que las fundaciones "no-kill" evitan buscando hogares en vez de sacrificios.'],
  ['Apadrinamiento', 'Apoyar con dinero o tiempo a un animal sin llevarlo a casa.'],
  ['Hogar de paso', 'Familia temporal que cuida al animal mientras aparece el hogar definitivo.'],
];

const glossList = document.getElementById('glossary-list');
const glossSearch = document.getElementById('glossary-search');
const glossEmpty = document.getElementById('glossary-empty');

function renderGlossary(term = '') {
  const q = term.trim().toLowerCase();
  const found = GLOSSARY.filter(
    ([t, d]) => t.toLowerCase().includes(q) || d.toLowerCase().includes(q)
  );
  glossList.innerHTML = found
    .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`)
    .join('');
  glossEmpty.hidden = found.length > 0;
}

if (glossList) {
  renderGlossary();
  glossSearch.addEventListener('input', () => renderGlossary(glossSearch.value));
}

/* ---- tablero de historias (localStorage, prosumer space) ---- */
const LS_KEY = 'spch-historias';
const wall = document.getElementById('story-wall');
const form = document.getElementById('story-form');

const TEMA_LABELS = {
  adopcion: '🐾 Mi adopción',
  rescate: '🧡 Rescate',
  consejo: '💡 Consejo',
  primera: '🌱 Primera vez',
};

const SEED_STORIES = [
  { pet: 'Tango', author: 'Andrés', localidad: 'Teusaquillo', tema: 'adopcion', text: 'Lo adoptamos “un mes de prueba”. El mes terminó hace dos años.' },
  { pet: 'Sushi', author: 'Valeria', localidad: 'Fontibón', tema: 'primera', text: 'Nadie la quería porque le faltaba un ojo. A nosotros nos sobran razones para quererla.' },
];

function loadStories() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || SEED_STORIES;
  } catch {
    return SEED_STORIES;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderStories() {
  wall.innerHTML = loadStories()
    .map(
      (s) => `
    <li class="story-note">
      <p class="story-note__pet">${escapeHtml(s.pet)}</p>
      <p class="story-note__text">${escapeHtml(s.text)}</p>
      <p class="story-note__meta">${escapeHtml(s.author)} · ${escapeHtml(s.localidad)}</p>
      <span class="story-note__tema">${TEMA_LABELS[s.tema] || TEMA_LABELS.adopcion}</span>
    </li>`
    )
    .join('');
}

if (form) {
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const stories = loadStories();
    stories.unshift({
      pet: data.get('pet').trim(),
      author: data.get('author').trim(),
      localidad: data.get('localidad').trim(),
      tema: data.get('tema'),
      text: data.get('story').trim(),
    });
    localStorage.setItem(LS_KEY, JSON.stringify(stories));
    form.reset();
    renderStories();
    wall.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  renderStories();
}
