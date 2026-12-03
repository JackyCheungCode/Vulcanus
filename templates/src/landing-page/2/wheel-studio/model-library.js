import './model-library.css';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const library = document.createElement('section');
library.className = 'vw-model-library';
library.setAttribute('aria-label', 'Wheel model library');
library.innerHTML = `
  <div class="vw-model-library__head">
    <div>
      <p class="vw-studio__eyebrow">R2 MODEL LIBRARY</p>
      <h2>SELECT A WHEEL MODEL</h2>
      <p class="vw-model-library__description">Choose a model from the Vulcanus library to begin customization.</p>
    </div>
    <div class="vw-model-library__tools">
      <p-input-text id="vw-model-search" name="model-search" label="Search models" placeholder="Search brand or model"></p-input-text>
      <span class="vw-model-library__count" id="vw-model-count">Loading models…</span>
    </div>
  </div>
  <div class="vw-model-library__grid" id="vw-model-grid" aria-live="polite">
    <div class="vw-model-library__state">Loading model catalogue…</div>
  </div>
`;

const intro = document.querySelector('.vw-studio__intro');
if (intro) intro.insertAdjacentElement('afterend', library);

let models = [];
const grid = library.querySelector('#vw-model-grid');
const count = library.querySelector('#vw-model-count');
const search = library.querySelector('#vw-model-search');

function render() {
  const query = String(search?.value || '').trim().toLowerCase();
  const visible = models.filter(item => [item.brand, item.model, item.construction, item.design]
    .some(value => String(value || '').toLowerCase().includes(query)));
  count.textContent = visible.length + (visible.length === 1 ? ' MODEL' : ' MODELS');
  if (!models.length) {
    grid.innerHTML = `
      <div class="vw-model-library__state vw-model-library__empty">
        <strong>No wheel models uploaded yet</strong>
        <p>Upload each model to the R2 bucket <code>vulcanus-wheel-models</code> using the structure documented in the repository.</p>
        <p>Each model needs a <code>model.glb</code>, <code>preview.webp</code> and <code>metadata.json</code>.</p>
      </div>`;
    return;
  }
  if (!visible.length) {
    grid.innerHTML = '<div class="vw-model-library__state">No models match this search.</div>';
    return;
  }
  grid.innerHTML = visible.map(item => {
    const specs = item.specs || {};
    const specPairs = [
      ['Diameter', specs.diameter ? specs.diameter + '"' : ''],
      ['Width', specs.width ? specs.width + '"' : ''],
      ['PCD', specs.pcd || ''],
      ['ET', specs.et != null ? specs.et : '']
    ].filter(pair => pair[1]);
    return `
      <article class="vw-model-card">
        <div class="vw-model-card__image">
          <img src="${escapeHtml(item.previewUrl)}" alt="${escapeHtml(item.brand + ' ' + item.model)}" loading="lazy">
          <span class="vw-model-card__brand">${escapeHtml(item.brand)}</span>
        </div>
        <div class="vw-model-card__body">
          <h3>${escapeHtml(item.model)}</h3>
          <p class="vw-model-card__type">${escapeHtml([item.construction, item.design].filter(Boolean).join(' · ') || 'Forged wheel')}</p>
          ${specPairs.length ? '<dl>' + specPairs.map(([label, value]) => '<div><dt>' + escapeHtml(label) + '</dt><dd>' + escapeHtml(value) + '</dd></div>').join('') + '</dl>' : ''}
          <p-button class="vw-model-card__action" type="button" data-model-id="${escapeHtml(item.id)}">Customize model</p-button>
        </div>
      </article>`;
  }).join('');
}

async function loadCatalogue() {
  try {
    const response = await fetch('/api/wheel-models', { headers: { accept: 'application/json' } });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Catalogue request failed');
    models = Array.isArray(payload.models) ? payload.models : [];
    render();
  } catch (error) {
    count.textContent = 'UNAVAILABLE';
    grid.innerHTML = '<div class="vw-model-library__state vw-model-library__error">The model catalogue could not be loaded. ' + escapeHtml(error.message) + '</div>';
  }
}

search?.addEventListener('input', render);
library.addEventListener('click', event => {
  const button = event.target.closest('[data-model-id]');
  if (!button) return;
  const model = models.find(item => item.id === button.dataset.modelId);
  if (!model) return;
  window.dispatchEvent(new CustomEvent('vulcanus:load-wheel-model', { detail: model }));
});
loadCatalogue();
