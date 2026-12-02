import './style.css';
import './forged-navigation.js';
import './manufacturing-process.css';
import { manufacturingSteps, processFaq } from './manufacturing-process-data.js';

const track = document.querySelector('#mp-timeline');
const overview = document.querySelector('#mp-overview');
const progress = document.querySelector('#mp-progress-fill');
const progressBar = document.querySelector('.mp-progress');
const stepCount = document.querySelector('#mp-step-count');
let active = 0;
const viewedAt = new Map();
const emit = (name, detail = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...detail });
};

function render() {
  track.innerHTML = manufacturingSteps.map((s, i) =>
    '<article class="mp-step-card" data-step="' + i + '" id="step-' + s.id + '" aria-label="Step ' + s.no + ': ' + s.title + '">' +
      '<div class="mp-step-card__top"><span>' + s.no + '</span><span>PROCESS / 09</span></div>' +
      '<div class="mp-step-card__media"><img src="' + s.media.src + '" alt="' + s.media.alt + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
      '<span class="mp-step-card__media-label">INDUSTRY REFERENCE / ' + s.no + '</span></div>' +
      '<div class="mp-step-card__body"><h3>' + s.title + '</h3><p>' + s.desc + '</p>' +
      '<p-tag variant="secondary">' + s.paramTag + '</p-tag><p-tag variant="info">' + s.qcTag + '</p-tag>' +
      '<a class="mp-media-credit" href="' + s.media.creditUrl + '" target="_blank" rel="noopener noreferrer">Image: ' + s.media.credit + ' ↗</a></div></article>'
  ).join('');

  overview.innerHTML = manufacturingSteps.map((s, i) =>
    '<p-link-pure href="#step-' + s.id + '" data-overview-step="' + i + '" class="mp-overview__item" aria-label="Go to step ' + s.no + ': ' + s.title + '">' +
    '<span>' + s.no + '</span><small>' + s.title + '</small></p-link-pure>'
  ).join('');

  document.querySelector('#mp-faq').innerHTML = processFaq.map((f, i) =>
    '<p-accordion background="surface"><span slot="heading"><span class="mp-faq__number">0' + (i + 1) + '</span>' + f[0] + '</span><p-text>' + f[1] + '</p-text></p-accordion>'
  ).join('');

  document.querySelectorAll('#mp-faq p-accordion').forEach(accordion => {
    accordion.addEventListener('update', event => { event.target.open = event.detail.open; });
  });

  const gallery = [manufacturingSteps[2], manufacturingSteps[4], manufacturingSteps[3], manufacturingSteps[5], manufacturingSteps[6], manufacturingSteps[8]];
  document.querySelector('.mp-media__gallery').innerHTML = gallery.map((s, i) =>
    '<figure class="mp-gallery-item"><img src="' + s.media.src + '" alt="' + s.media.alt + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
    '<figcaption><span>0' + (i + 1) + ' / ' + s.title + '</span><a href="' + s.media.creditUrl + '" target="_blank" rel="noopener noreferrer">' + s.media.credit + ' ↗</a></figcaption></figure>'
  ).join('');
}

function setActive(index) {
  active = Math.max(0, Math.min(manufacturingSteps.length - 1, index));
  [...track.children].forEach((card, i) => {
    card.classList.toggle('is-active', i === active);
    card.classList.toggle('is-dimmed', i !== active);
  });
  [...overview.children].forEach((item, i) => {
    item.classList.toggle('is-active', i === active);
    if (i === active) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  progress.style.width = ((active + 1) / manufacturingSteps.length * 100) + '%';
  progressBar.setAttribute('aria-valuenow', String(active + 1));
  stepCount.textContent = manufacturingSteps[active].no + ' / 09';
  if (!viewedAt.has(active)) {
    viewedAt.set(active, performance.now());
    emit('manufacturing_step_view', { step: active + 1, title: manufacturingSteps[active].title });
  }
}

function goTo(index) {
  const card = track.children[index];
  if (!card) return;
  card.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'nearest',
    inline: 'start'
  });
  setActive(index);
}

render();
setActive(0);
overview.addEventListener('click', event => {
  const item = event.target.closest('[data-overview-step]');
  if (!item) return;
  event.preventDefault();
  goTo(Number(item.dataset.overviewStep));
});
document.querySelector('#mp-prev').addEventListener('click', () => goTo(active - 1));
document.querySelector('#mp-next').addEventListener('click', () => goTo(active + 1));
track.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); goTo(active + 1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(active - 1); }
});

let scrollTimer;
track.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    let nearest = 0, distance = Infinity;
    [...track.children].forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const nextDistance = Math.abs(rect.left + rect.width / 2 - center);
      if (nextDistance < distance) { distance = nextDistance; nearest = i; }
    });
    if (nearest !== active) {
      const previous = active;
      const elapsed = Math.round(performance.now() - (viewedAt.get(previous) || performance.now()));
      emit('manufacturing_step_dwell', { step: previous + 1, duration_ms: elapsed });
      setActive(nearest);
    }
  }, 90);
}, { passive: true });

const form = document.querySelector('#mp-inquiry-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const status = document.querySelector('#mp-form-status');
  const button = form.querySelector('p-button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.website) {
    status.textContent = 'Thank you. Your enquiry has been received.';
    return;
  }
  if (!form.reportValidity()) return;
  button.loading = true;
  status.textContent = '';
  try {
    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to submit your enquiry.');
    form.reset();
    status.textContent = 'Thank you. Your enquiry has been received. Our team will respond within 24 hours on business days.';
    emit('manufacturing_inquiry_success', { source_page: data.source_page });
  } catch (error) {
    status.textContent = error.message || 'Submission failed. Please email contact@vulcanus.com.';
    emit('manufacturing_inquiry_failure', { source_page: data.source_page });
  } finally {
    button.loading = false;
  }
});

document.querySelectorAll('[data-cta]').forEach(element => {
  element.addEventListener('click', () => emit('manufacturing_cta_click', { position: element.dataset.cta }));
});
