import './style.css';
import './forged-navigation.js';
import './manufacturing-process.css';
import { manufacturingSteps, processFaq } from './manufacturing-process-data.js';

const tabs = document.querySelector('#mp-tabs');
const panel = document.querySelector('#mp-stage-panel');
let active = 0;
const viewedAt = new Map();
const emit = (name, detail = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...detail });
};

function renderTabs() {
  tabs.innerHTML = manufacturingSteps.map((step, index) =>
    '<button class="mp-tab' + (index === active ? ' is-active' : '') + '" id="mp-tab-' + index + '" type="button" role="tab" aria-controls="mp-stage-panel" aria-selected="' + (index === active) + '" tabindex="' + (index === active ? '0' : '-1') + '" data-stage="' + index + '">' +
      '<span class="mp-tab__number">' + step.no + '</span><span class="mp-tab__label">' + step.title + '</span></button>'
  ).join('');
}

function renderStage() {
  const step = manufacturingSteps[active];
  panel.setAttribute('aria-labelledby', 'mp-tab-' + active);
  panel.innerHTML =
    '<div class="mp-stage-panel__media"><img src="' + step.media.src + '" alt="' + step.media.alt + '" fetchpriority="high" decoding="async"></div>' +
    '<div class="mp-stage-panel__copy"><p class="mp-eyebrow">PROCESS / ' + step.no + ' — 09</p>' +
    '<h3>' + step.title + '</h3><p class="mp-stage-panel__description">' + step.desc + '</p>' +
    '<div class="mp-stage-panel__facts"><div><span>KEY PARAMETER</span><strong>' + step.paramTag + '</strong></div>' +
    '<div><span>QUALITY CONTROL</span><strong>' + step.qcTag + '</strong></div></div>' +
    '<div class="mp-stage-panel__controls"><span>' + step.no + ' / 09</span><div class="mp-stage-panel__progress" role="progressbar" aria-label="Selected manufacturing stage" aria-valuemin="1" aria-valuemax="9" aria-valuenow="' + (active + 1) + '"><span style="width:' + ((active + 1) / manufacturingSteps.length * 100) + '%"></span></div>' +
    '<button type="button" class="mp-stage-arrow" data-direction="-1" ' + (active === 0 ? 'disabled' : '') + ' aria-label="Previous stage">←</button>' +
    '<button type="button" class="mp-stage-arrow" data-direction="1" ' + (active === manufacturingSteps.length - 1 ? 'disabled' : '') + ' aria-label="Next stage">→</button></div></div>';
}

function setActive(index, moveFocus = false) {
  active = Math.max(0, Math.min(manufacturingSteps.length - 1, index));
  [...tabs.children].forEach((tab, i) => {
    const selected = i === active;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) tab.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
  });
  renderStage();
  if (moveFocus) tabs.children[active]?.focus();
  if (!viewedAt.has(active)) {
    viewedAt.set(active, performance.now());
    emit('manufacturing_step_view', { step: active + 1, title: manufacturingSteps[active].title });
  }
}

renderTabs();
setActive(0);

tabs.addEventListener('click', event => {
  const tab = event.target.closest('[data-stage]');
  if (tab) setActive(Number(tab.dataset.stage));
});
tabs.addEventListener('keydown', event => {
  let next = active;
  if (event.key === 'ArrowRight') next = (active + 1) % manufacturingSteps.length;
  else if (event.key === 'ArrowLeft') next = (active - 1 + manufacturingSteps.length) % manufacturingSteps.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = manufacturingSteps.length - 1;
  else return;
  event.preventDefault();
  setActive(next, true);
});
panel.addEventListener('click', event => {
  const arrow = event.target.closest('[data-direction]');
  if (arrow && !arrow.disabled) setActive(active + Number(arrow.dataset.direction));
});

document.querySelector('#mp-faq').innerHTML = processFaq.map((item, index) =>
  '<p-accordion background="surface"><span slot="heading"><span class="mp-faq__number">0' + (index + 1) + '</span>' + item[0] + '</span><p-text>' + item[1] + '</p-text></p-accordion>'
).join('');
document.querySelectorAll('#mp-faq p-accordion').forEach(accordion => {
  accordion.addEventListener('update', event => { event.target.open = event.detail.open; });
});

const gallery = [manufacturingSteps[2], manufacturingSteps[4], manufacturingSteps[3], manufacturingSteps[5], manufacturingSteps[6], manufacturingSteps[8]];
document.querySelector('.mp-media__gallery').innerHTML = gallery.map((step, index) =>
  '<figure class="mp-gallery-item"><img src="' + step.media.src + '" alt="' + step.media.alt + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
  '<figcaption><span>0' + (index + 1) + ' / ' + step.title + '</span></figcaption></figure>'
).join('');

// A video element is present in the hero. Attach a source only when a first-party
// Vulcanus video asset is configured; otherwise the poster remains the safe fallback.
const heroVideo = document.querySelector('.mp-hero__video');
const heroVideoSource = heroVideo?.dataset.src;
if (heroVideo && heroVideoSource) {
  heroVideo.src = heroVideoSource;
  heroVideo.play().catch(() => {});
}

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