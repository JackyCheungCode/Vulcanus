import './style.css';
import './configure.css';
import './forged-navigation.js';

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const product = {
  title: params.get('product') || 'Forged Wheel',
  category: params.get('category') || 'monoblock',
  brand: params.get('brand') || 'Vulcanus',
  image: params.get('image') || 'https://bcforged.com.tw/upload_image/product/product_38252.png'
};

$('#product-title').textContent = product.title.replaceAll('-', ' ');
$('#product-subtitle').textContent = product.brand + ' · Custom Forged Series';
$('#product-construction').textContent = product.category.replaceAll('-', ' ').toUpperCase();
$('#wheel-preview').src = product.image;

const state = {
  quantity: 4,
  finish: 'Painted',
  colour: 'Satin Black',
  vehicle: { make: '', model: '', year: '', trim: '' },
  fitmentSource: 'manual',
  fitment: {},
  sameSetup: false
};
const accordions = [...document.querySelectorAll('.vw-config-accordion')];
const apiStatus = $('#api-status');
let fitmentRecords = [];

function setApiStatus(message, mode = 'info') {
  apiStatus.state = mode === 'live' ? 'success' : mode === 'error' ? 'warning' : mode;
  apiStatus.description = message;
}
function setSubmitStatus(message, mode = 'info') {
  const node = $('#submit-status');
  node.hidden = false;
  node.state = mode;
  node.description = message;
}
async function apiRequest(path, query = {}, options = {}) {
  const url = new URL(path, location.origin);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(key, value);
  });
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || payload.message || 'Request failed (' + response.status + ').');
  return payload;
}
function catalogItems(payload) {
  const source = payload.data ?? payload.results ?? payload.items ?? payload;
  if (Array.isArray(source)) return source;
  if (source && typeof source === 'object') {
    for (const key of ['makes', 'models', 'years', 'generations', 'modifications', 'items', 'results']) {
      if (Array.isArray(source[key])) return source[key];
    }
  }
  return [];
}
function itemValue(item) {
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  return String(item.slug ?? item.id ?? item.code ?? item.name ?? item.title ?? item.trim ?? '');
}
function itemLabel(item) {
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  return String(item.name ?? item.title ?? item.trim ?? item.label ?? item.slug ?? '');
}
function makeSelectOption(label, value = '') {
  const option = document.createElement('p-select-option');
  option.value = value;
  option.textContent = label;
  return option;
}
function fillSelect(select, items, placeholder) {
  const options = [makeSelectOption(placeholder)];
  items.forEach(item => {
    const value = itemValue(item);
    const label = itemLabel(item);
    if (value && label) options.push(makeSelectOption(label, value));
  });
  select.replaceChildren(...options);
  select.value = '';
  select.disabled = false;
}
function resetSelect(select, placeholder) {
  select.replaceChildren(makeSelectOption(placeholder));
  select.value = '';
  select.disabled = true;
}
function fieldValue(id) {
  const value = $('#' + id).value;
  return value == null ? '' : String(value).trim();
}
function syncFitmentState() {
  const ids = ['front-diameter','front-width','front-offset','front-tyre','rear-diameter','rear-width','rear-offset','rear-tyre','pcd','centre-bore','bolt-spec','load-rating'];
  ids.forEach(id => { state.fitment[id] = fieldValue(id); });
}
function copyFrontToRear() {
  ['diameter','width','offset','tyre'].forEach(part => {
    $('#rear-' + part).value = $('#front-' + part).value;
  });
  syncFitmentState();
  renderSummary();
}
function setWheelData(data) {
  if (!data) return;
  $('#front-diameter').value = data.diameter?.[0] ?? '';
  $('#rear-diameter').value = data.diameter?.[1] ?? data.diameter?.[0] ?? '';
  $('#front-width').value = data.front?.[0] ?? '';
  $('#front-offset').value = data.front?.[1] ?? '';
  $('#front-tyre').value = data.front?.[2] ?? '';
  $('#rear-width').value = data.rear?.[0] ?? data.front?.[0] ?? '';
  $('#rear-offset').value = data.rear?.[1] ?? data.front?.[1] ?? '';
  $('#rear-tyre').value = data.rear?.[2] ?? data.front?.[2] ?? '';
  $('#pcd').value = data.pcd ?? '';
  $('#centre-bore').value = data.bore ?? '';
  $('#bolt-spec').value = data.bolt ?? '';
  $('#load-rating').value = data.load ?? '';
  if (state.sameSetup) copyFrontToRear();
  syncFitmentState();
  renderSummary();
}
function nestedNumber(object, keys) {
  for (const key of keys) {
    const value = key.split('.').reduce((current, part) => current?.[part], object);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
}
function tireLabel(side) {
  const tire = side?.tire;
  if (typeof tire === 'string') return tire;
  return tire?.full ?? tire?.size ?? tire?.designation ?? side?.tire_full ?? side?.tire_size ?? '';
}
function normalizeFitmentRecords(payload) {
  return catalogItems(payload).flatMap((record, recordIndex) => {
    const wheels = Array.isArray(record.wheels) ? record.wheels : [];
    const stockWheels = wheels.filter(wheel => wheel.is_stock === true);
    const setups = stockWheels.length ? stockWheels : wheels;
    const technical = record.technical ?? {};
    return setups.map((setup, setupIndex) => {
      const front = setup.front ?? {};
      const rear = setup.rear ?? front;
      const fasteners = technical.wheel_fasteners;
      const bolt = typeof fasteners === 'string'
        ? fasteners
        : fasteners?.thread_size ?? fasteners?.thread ?? fasteners?.bolt ?? '';
      const data = {
        diameter: [front.rim_diameter ?? front.rim?.diameter ?? '', rear.rim_diameter ?? rear.rim?.diameter ?? front.rim_diameter ?? ''],
        front: [
          front.rim_width ?? front.rim?.width ?? '',
          front.rim_offset ?? front.rim?.offset ?? '',
          front.tire_full ?? tireLabel(front)
        ],
        rear: [
          rear.rim_width ?? rear.rim?.width ?? front.rim_width ?? '',
          rear.rim_offset ?? rear.rim?.offset ?? front.rim_offset ?? '',
          rear.tire_full ?? tireLabel(rear)
        ],
        pcd: technical.bolt_pattern ?? technical.pcd ?? '',
        bore: technical.centre_bore ?? technical.center_bore ?? '',
        bolt,
        load: ''
      };
      const generation = record.generation?.name ?? '';
      const title = [
        record.name ?? record.trim ?? 'Vehicle fitment',
        record.trim && record.trim !== record.name ? record.trim : '',
        generation,
        setup.is_stock ? 'Original Equipment' : 'Additional Fitment',
        setups.length > 1 ? 'Option ' + (setupIndex + 1) : ''
      ].filter(Boolean).join(' · ') || 'Wheel Size record ' + (recordIndex + 1);
      return { title, data, source: 'wheel-size' };
    }).filter(item => item.data.front[0] || item.data.front[1] || item.data.pcd);
  });
}
function renderFitmentOptions(records) {
  const container = $('#fitment-results');
  const group = $('#fitment-options');
  fitmentRecords = records;
  group.replaceChildren();
  group.value = '';
  container.hidden = false;
  if (!records.length) {
    setApiStatus('The live Wheel Size response contained no usable wheel specifications. Enter dimensions manually.', 'warning');
    return;
  }
  records.forEach((item, index) => {
    const front = item.data.front;
    const rear = item.data.rear;
    const label = [
      item.title,
      'Front ' + (item.data.diameter[0] || '—') + ' × ' + (front[0] || '—') + 'J / ET' + (front[1] || '—'),
      'Rear ' + (item.data.diameter[1] || '—') + ' × ' + (rear[0] || '—') + 'J / ET' + (rear[1] || '—'),
      'PCD ' + (item.data.pcd || '—') + ' · Centre Bore ' + (item.data.bore || '—') + ' mm'
    ].join(' · ');
    const option = document.createElement('p-radio-group-option');
    option.value = String(index);
    option.label = label;
    group.append(option);
  });
}
async function loadCatalog(path, query, select, placeholder) {
  const payload = await apiRequest('/api/wheel-size/' + path, query);
  const items = catalogItems(payload);
  fillSelect(select, items, placeholder);
  if (!items.length) throw new Error('The Wheel Size catalog returned no options for this selection.');
}
async function loadVehicleFitment() {
  const button = $('#vehicle-search');
  button.disabled = true;
  button.textContent = 'SEARCHING…';
  $('#fitment-results').hidden = true;
  setApiStatus('Searching the live Wheel Size database…');
  try {
    const payload = await apiRequest('/api/wheel-size/search/by_model', {
      make: state.vehicle.make,
      model: state.vehicle.model,
      year: state.vehicle.year,
      modification: state.vehicle.trim
    });
    const records = normalizeFitmentRecords(payload);
    if (!records.length) throw new Error('No matching live wheel specifications were returned.');
    renderFitmentOptions(records);
    state.fitmentSource = 'wheel-size';
    setApiStatus(records.length + ' live Wheel Size specification(s) found. Select one to apply the dimensions.', 'live');
  } catch (error) {
    state.fitmentSource = 'manual';
    $('#fitment-results').hidden = true;
    setApiStatus(error.message + ' No sample or substitute data will be shown.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'SEARCH WHEEL SIZES';
  }
}
async function loadMakes() {
  try {
    await loadCatalog('makes', {}, $('#vehicle-make'), 'Select Make');
    setApiStatus('Live vehicle catalog loaded. Select Make, Model, Year and Version.');
  } catch (error) {
    setApiStatus(error.message + ' You can still enter wheel dimensions manually.', 'error');
  }
}

$('#vehicle-make').addEventListener('change', async event => {
  state.fitmentSource = 'manual';
  state.vehicle.make = event.target.value;
  state.vehicle.model = state.vehicle.year = state.vehicle.trim = '';
  resetSelect($('#vehicle-model'), 'Loading Models…');
  resetSelect($('#vehicle-year'), 'Select Year');
  resetSelect($('#vehicle-trim'), 'Select Version');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    await loadCatalog('models', { make: state.vehicle.make }, $('#vehicle-model'), 'Select Model');
    setApiStatus('Select a model to continue.');
  } catch (error) {
    resetSelect($('#vehicle-model'), 'Catalog unavailable');
    setApiStatus(error.message, 'error');
  }
});
$('#vehicle-model').addEventListener('change', async event => {
  state.fitmentSource = 'manual';
  state.vehicle.model = event.target.value;
  state.vehicle.year = state.vehicle.trim = '';
  resetSelect($('#vehicle-year'), 'Loading Years…');
  resetSelect($('#vehicle-trim'), 'Select Version');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    await loadCatalog('years', { make: state.vehicle.make, model: state.vehicle.model }, $('#vehicle-year'), 'Select Year');
  } catch (error) {
    resetSelect($('#vehicle-year'), 'Catalog unavailable');
    setApiStatus(error.message, 'error');
  }
});
$('#vehicle-year').addEventListener('change', async event => {
  state.fitmentSource = 'manual';
  state.vehicle.year = event.target.value;
  state.vehicle.trim = '';
  resetSelect($('#vehicle-trim'), 'Loading Versions…');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    await loadCatalog('modifications', { make: state.vehicle.make, model: state.vehicle.model, year: state.vehicle.year }, $('#vehicle-trim'), 'Select Version');
  } catch (error) {
    resetSelect($('#vehicle-trim'), 'Catalog unavailable');
    setApiStatus(error.message, 'error');
  }
});
$('#vehicle-trim').addEventListener('change', event => {
  state.fitmentSource = 'manual';
  state.vehicle.trim = event.target.value;
  $('#vehicle-search').disabled = !(state.vehicle.make && state.vehicle.model && state.vehicle.year && state.vehicle.trim);
  renderSummary();
});
$('#vehicle-search').addEventListener('click', loadVehicleFitment);
$('#fitment-options').addEventListener('change', event => {
  const item = fitmentRecords[Number(event.target.value)];
  if (!item) return;
  setWheelData(item.data);
  state.fitmentSource = 'wheel-size';
  setApiStatus('Live Wheel Size specification applied. Dimensions remain editable.', 'success');
});

const fieldIds = ['front-diameter','front-width','front-offset','front-tyre','rear-diameter','rear-width','rear-offset','rear-tyre','pcd','centre-bore','bolt-spec','load-rating'];
fieldIds.forEach(id => {
  $('#' + id).addEventListener('input', () => {
    if (state.sameSetup && id.startsWith('front-')) copyFrontToRear();
    else syncFitmentState();
    renderSummary();
  });
});
$('#same-setup').addEventListener('change', event => {
  state.sameSetup = Boolean(event.target.checked);
  if (state.sameSetup) copyFrontToRear();
});
$('#finish-process').addEventListener('change', event => {
  state.finish = event.target.value;
  $('#preview-finish').textContent = state.finish.toUpperCase();
  renderSummary();
});
$('#finish-colours').addEventListener('change', event => {
  state.colour = event.target.value;
  $('#preview-finish').textContent = state.colour.toUpperCase();
  $('#custom-colour-field').hidden = state.colour !== 'Custom Colour';
  $('#wheel-preview').style.filter = state.colour === 'Satin Black' || state.colour === 'Gloss Black'
    ? 'brightness(.72) contrast(1.12)'
    : state.colour === 'Champagne Gold' || state.colour === 'Bronze'
      ? 'sepia(.42) saturate(.85)'
      : state.colour === 'Arctic White' ? 'brightness(1.12)' : 'none';
  renderSummary();
});
$('#quantity-value').addEventListener('input', event => {
  state.quantity = Math.max(4, Math.floor(Number(event.target.value) || 4));
  $('#quantity-value').value = String(state.quantity);
  $('#preview-quantity').textContent = String(state.quantity).padStart(2, '0') + ' WHEELS';
  renderSummary();
});
['order-notes','custom-colour','contact-name','contact-email','contact-phone','contact-country'].forEach(id => {
  const field = $('#' + id);
  field.addEventListener('input', renderSummary);
  field.addEventListener('change', renderSummary);
});

function collectContact() {
  return {
    name: fieldValue('contact-name'),
    email: fieldValue('contact-email'),
    phone: fieldValue('contact-phone'),
    country: fieldValue('contact-country')
  };
}
function renderSummary() {
  const vehicle = [state.vehicle.year, state.vehicle.make, state.vehicle.model, state.vehicle.trim].filter(Boolean).join(' / ') || 'Manual specification';
  const values = [
    ['Product', product.brand + ' · ' + product.title],
    ['Vehicle', vehicle],
    ['Front', fieldValue('front-diameter') + ' × ' + fieldValue('front-width') + 'J / ET' + fieldValue('front-offset') + (fieldValue('front-tyre') ? ' · ' + fieldValue('front-tyre') : '')],
    ['Rear', fieldValue('rear-diameter') + ' × ' + fieldValue('rear-width') + 'J / ET' + fieldValue('rear-offset') + (fieldValue('rear-tyre') ? ' · ' + fieldValue('rear-tyre') : '')],
    ['PCD / Centre Bore', fieldValue('pcd') + ' / ' + fieldValue('centre-bore') + ' mm'],
    ['Bolt / Load', fieldValue('bolt-spec') + ' / ' + (fieldValue('load-rating') ? fieldValue('load-rating') + ' kg' : '')],
    ['Finish', state.finish + ' · ' + state.colour + (state.colour === 'Custom Colour' && fieldValue('custom-colour') ? ' (' + fieldValue('custom-colour') + ')' : '')],
    ['Quantity', state.quantity + ' wheels'],
    ['Notes', fieldValue('order-notes') || '—']
  ];
  const summary = $('#review-summary');
  summary.replaceChildren();
  values.forEach(([label, value]) => {
    const line = document.createElement('p-text');
    line.textContent = label + ': ' + (value || '—');
    summary.append(line);
  });
}
function openSection(index) {
  accordions.forEach((accordion, current) => { accordion.open = current === index; });
  accordions[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function validationError(message, sectionIndex) {
  setSubmitStatus(message, 'error');
  openSection(sectionIndex);
}
function initializeAccordions() {
  accordions.forEach((accordion, index) => {
    accordion.open = index === 0;
    accordion.addEventListener('update', event => {
      const isOpen = Boolean(event.detail?.open);
      accordion.open = isOpen;
      if (isOpen) {
        accordions.forEach((other, otherIndex) => {
          if (otherIndex !== index) other.open = false;
        });
      }
    });
  });
}

$('#step-next').addEventListener('click', async () => {
  syncFitmentState();
  const requiredDimensions = ['front-diameter','front-width','front-offset','rear-diameter','rear-width','rear-offset','pcd','centre-bore'];
  if (requiredDimensions.some(id => !fieldValue(id))) {
    validationError('Complete all required wheel dimensions in Vehicle & Fitment.', 0);
    return;
  }
  const contact = collectContact();
  if (!contact.name || !contact.email || !contact.country || !$('#contact-consent').checked) {
    validationError('Complete your name, email, country / region and consent before submitting.', 3);
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    validationError('Enter a valid email address.', 3);
    return;
  }
  if (state.colour === 'Custom Colour' && !fieldValue('custom-colour')) {
    validationError('Enter the custom colour reference.', 1);
    return;
  }
  const request = {
    product,
    vehicle: state.vehicle,
    fitment_source: state.fitmentSource,
    wheel_specification: Object.fromEntries(fieldIds.map(id => [id, fieldValue(id)])),
    finish: state.finish,
    colour: state.colour,
    custom_colour: fieldValue('custom-colour'),
    quantity: state.quantity,
    notes: fieldValue('order-notes'),
    contact,
    consent: true,
    pricing_mode: 'quote'
  };
  const button = $('#step-next');
  button.disabled = true;
  setSubmitStatus('Saving your configuration securely…', 'info');
  try {
    const result = await apiRequest('/api/configurations', {}, { method: 'POST', body: request });
    $('#configuration-ref').textContent = 'CONFIGURATION / ' + result.configuration_number;
    setSubmitStatus('Configuration received and stored. Reference: ' + result.configuration_number + '. Vulcanus will review your specification and contact you.', 'success');
    button.textContent = 'SUBMITTED';
  } catch (error) {
    setSubmitStatus(error.message + ' Your entries remain on this page. Please try again.', 'error');
    button.disabled = false;
    openSection(3);
  }
});

initializeAccordions();
renderSummary();
loadMakes();
