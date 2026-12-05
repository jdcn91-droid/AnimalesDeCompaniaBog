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

/* ---- explorador: dummy dataset ---- */
const ANIMALS = [
  { name: 'Kira',      especie: 'perro', edad: '3 años',    localidad: 'Suba',        estado: 'espera' },
  { name: 'Tomás',     especie: 'gato',  edad: '2 años',    localidad: 'Chapinero',   estado: 'adoptado' },
  { name: 'Nube',      especie: 'perro', edad: '8 meses',   localidad: 'Kennedy',     estado: 'espera' },
  { name: 'Rolo',      especie: 'perro', edad: '6 años',    localidad: 'Engativá',    estado: 'espera' },
  { name: 'Mora',      especie: 'gato',  edad: '1 año',     localidad: 'Usaquén',     estado: 'adoptado' },
  { name: 'Chester',   especie: 'perro', edad: '5 años',    localidad: 'Kennedy',     estado: 'adoptado' },
  { name: 'Luna',      especie: 'gato',  edad: '4 meses',   localidad: 'Suba',        estado: 'espera' },
  { name: 'Rocky',     especie: 'perro', edad: '2 años',    localidad: 'Chapinero',   estado: 'adoptado' },
  { name: 'Pelusa',    especie: 'gato',  edad: '7 años',    localidad: 'Engativá',    estado: 'espera' },
  { name: 'Simba',     especie: 'perro', edad: '1 año',     localidad: 'Usaquén',     estado: 'espera' },
  { name: 'Frida',     especie: 'gato',  edad: '3 años',    localidad: 'Suba',        estado: 'adoptado' },
  { name: 'Tobi',      especie: 'perro', edad: '10 años',   localidad: 'Kennedy',     estado: 'espera' },
  { name: 'Michi',     especie: 'gato',  edad: '9 meses',   localidad: 'Chapinero',   estado: 'espera' },
  { name: 'Bruno',     especie: 'perro', edad: '4 años',    localidad: 'Engativá',    estado: 'adoptado' },
  { name: 'Canela',    especie: 'gato',  edad: '5 años',    localidad: 'Usaquén',     estado: 'espera' },
  { name: 'Max',       especie: 'perro', edad: '7 meses',   localidad: 'Suba',        estado: 'adoptado' },
];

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
  grid.innerHTML = found
    .map(
      (a) => `
    <li class="animal-card">
      <p class="animal-card__name">${a.name}</p>
      <p class="animal-card__tags">${a.especie === 'perro' ? 'Perro' : 'Gato'} · ${a.edad} · ${a.localidad}</p>
      <span class="animal-card__estado animal-card__estado--${a.estado}">
        ${a.estado === 'espera' ? 'EN ESPERA' : 'ADOPTADO'}
      </span>
    </li>`
    )
    .join('');
}

Object.values(filters).forEach((f) => f && f.addEventListener('change', renderAnimals));
renderAnimals();

/* ---- tablero de historias (localStorage, prosumer space) ---- */
const LS_KEY = 'spch-historias';
const wall = document.getElementById('story-wall');
const form = document.getElementById('story-form');

const SEED_STORIES = [
  { pet: 'Tango', author: 'Andrés', localidad: 'Teusaquillo', text: 'Lo adoptamos “un mes de prueba”. El mes terminó hace dos años.' },
  { pet: 'Sushi', author: 'Valeria', localidad: 'Fontibón', text: 'Nadie la quería porque le faltaba un ojo. A nosotros nos sobran razones para quererla.' },
];

function loadStories() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || SEED_STORIES;
  } catch {
    return SEED_STORIES;
  }
}

function renderStories() {
  wall.innerHTML = loadStories()
    .map(
      (s) => `
    <li class="story-note">
      <p class="story-note__pet">${escapeHtml(s.pet)}</p>
      <p class="story-note__text">${escapeHtml(s.text)}</p>
      <p class="story-note__meta">${escapeHtml(s.author)} · ${escapeHtml(s.localidad)}</p>
    </li>`
    )
    .join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const data = new FormData(form);
  const stories = loadStories();
  stories.unshift({
    pet: data.get('pet').trim(),
    author: data.get('author').trim(),
    localidad: data.get('localidad').trim(),
    text: data.get('story').trim(),
  });
  localStorage.setItem(LS_KEY, JSON.stringify(stories));
  form.reset();
  renderStories();
  wall.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

renderStories();
