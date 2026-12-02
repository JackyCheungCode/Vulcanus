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
  quantity: 4, finish: 'Painted', colour: 'Satin Black', colourHex: '#202124',
  vehicle: { make: '', model: '', year: '', trim: '' }, fitmentSource: 'manual',
  fitment: {}, contact: {}
};
const accordions = [...document.querySelectorAll('.vw-config-accordion')];
let fitmentRecords = [];
const apiStatus = $('#api-status');
const makeModels = {
  porsche: ['911', '718 Cayman', '718 Boxster', 'Taycan', 'Panamera', 'Cayenne', 'Macan'],
  bmw: ['M2', 'M3', 'M4', 'M5', '8 Series', 'X5', 'X6'],
  'mercedes-benz': ['AMG GT', 'C-Class', 'E-Class', 'S-Class', 'GLE', 'G-Class'],
  audi: ['RS 3', 'RS 4', 'RS 5', 'RS 6', 'R8', 'Q8'],
  'land-rover': ['Defender', 'Range Rover Sport', 'Range Rover'],
  ferrari: ['296 GTB', '812 Superfast', 'F8 Tributo', 'Roma']
};
const demoFitments = {
  'porsche|911': { diameter: [20, 21], front: [9, 45, '245/35 R20'], rear: [11, 58, '305/30 R21'], pcd: '5×130', bore: 71.6, bolt: 'M14 × 1.5', load: 700 },
  'porsche|718 Cayman': { diameter: [19, 20], front: [8, 45, '235/40 R19'], rear: [10, 50, '265/40 R19'], pcd: '5×130', bore: 71.6, bolt: 'M14 × 1.5', load: 650 },
  'porsche|Cayenne': { diameter: [20, 22], front: [9.5, 46, '275/45 R20'], rear: [10.5, 48, '315/35 R20'], pcd: '5×130', bore: 71.6, bolt: 'M14 × 1.5', load: 900 },
  'bmw|M3': { diameter: [19, 20], front: [9.5, 20, '275/35 R19'], rear: [10.5, 20, '285/30 R20'], pcd: '5×112', bore: 66.6, bolt: 'M14 × 1.25', load: 700 },
  'mercedes-benz|AMG GT': { diameter: [19, 20], front: [9, 25, '265/35 R19'], rear: [11, 57, '295/30 R20'], pcd: '5×112', bore: 66.6, bolt: 'M14 × 1.5', load: 700 }
};

function setApiStatus(message, mode = 'info') {
  apiStatus.state = mode === 'live' ? 'success' : mode === 'error' ? 'warning' : mode;
  apiStatus.description = message;
}
function fillSelect(select, values, placeholder) {
  const placeholderOption = document.createElement('p-select-option');
  placeholderOption.value = '';
  placeholderOption.textContent = placeholder;
  select.replaceChildren(placeholderOption);
  values.forEach(value => {
    const option = document.createElement('p-select-option');
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
  select.disabled = false;
}
function resetSelect(select, placeholder) {
  const option = document.createElement('p-select-option');
  option.value = '';
  option.textContent = placeholder;
  select.replaceChildren(option);
  select.value = '';
  select.disabled = true;
}
function setWheelData(data) {
  if (!data) return;
  $('#front-diameter').value = data.diameter?.[0] ?? 20;
  $('#rear-diameter').value = data.diameter?.[1] ?? data.diameter?.[0] ?? 20;
  $('#front-width').value = data.front?.[0] ?? 9;
  $('#front-offset').value = data.front?.[1] ?? 45;
  $('#front-tyre').value = data.front?.[2] ?? '';
  $('#rear-width').value = data.rear?.[0] ?? data.front?.[0] ?? 9;
  $('#rear-offset').value = data.rear?.[1] ?? data.front?.[1] ?? 45;
  $('#rear-tyre').value = data.rear?.[2] ?? data.front?.[2] ?? '';
  $('#pcd').value = data.pcd ?? '';
  $('#centre-bore').value = data.bore ?? '';
  $('#bolt-spec').value = data.bolt ?? '';
  $('#load-rating').value = data.load ?? '';
  state.fitment = data;
}
async function wheelSizeRequest(path, query = {}) {
  const url = new URL('/api/wheel-size/' + path.replace(/^\//, ''), location.origin);
  Object.entries(query).forEach(([key, value]) => { if (value) url.searchParams.set(key, value); });
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Wheel Size API proxy returned ' + response.status);
  return response.json();
}
function normalizeFitmentRecords(payload) {
  const records = payload.data || payload.results || payload.items || (Array.isArray(payload) ? payload : []);
  return records.map((record, index) => {
    const wheel = record.wheel || record;
    const front = wheel.front || wheel;
    const rear = wheel.rear || wheel;
    const data = {
      diameter: [front.rim_diameter || front.rim?.diameter, rear.rim_diameter || rear.rim?.diameter].filter(Boolean),
      front: [front.rim_width || front.rim?.width, front.rim_offset || front.rim?.offset, front.tire_full || front.tire],
      rear: [rear.rim_width || rear.rim?.width, rear.rim_offset || rear.rim?.offset, rear.tire_full || rear.tire],
      pcd: wheel.bolt_pattern || wheel.pcd, bore: wheel.centre_bore || wheel.center_bore,
      bolt: wheel.fasteners?.bolt || wheel.bolt, load: wheel.load_rating
    };
    const title = [record.name, record.trim, record.modification, record.generation].filter(Boolean).join(' · ') || `Specification ${index + 1}`;
    return { title, data, raw: record, source: 'wheel-size' };
  }).filter(item => item.data.front.some(Boolean) || item.data.rear.some(Boolean) || item.data.pcd);
}
function renderFitmentCards(records) {
  const container = $('#fitment-results');
  const group = $('#fitment-options');
  fitmentRecords = records;
  group.replaceChildren();
  group.value = '';
  container.hidden = false;
  if (!records.length) {
    setApiStatus('No wheel specifications found. Please enter dimensions manually.', 'warning');
    return;
  }
  records.forEach((item, index) => {
    const front = item.data.front || [];
    const rear = item.data.rear || [];
    const label = [
      item.title || ('Specification ' + (index + 1)),
      'Front ' + (item.data.diameter?.[0] || '—') + ' × ' + (front[0] || '—') + 'J / ET' + (front[1] ?? '—'),
      'Rear ' + (item.data.diameter?.[1] || item.data.diameter?.[0] || '—') + ' × ' + (rear[0] || '—') + 'J / ET' + (rear[1] ?? '—'),
      'PCD ' + (item.data.pcd || '—') + ' · Centre Bore ' + (item.data.bore || '—') + ' mm',
      item.source === 'demo' ? 'Illustrative demo data — verify before ordering' : 'Wheel Size database result'
    ].join(' · ');
    const option = document.createElement('p-radio-group-option');
    option.value = String(index);
    option.label = label;
    group.append(option);
  });
}
$('#fitment-options').addEventListener('change', event => {
  const index = Number(event.target.value);
  const item = fitmentRecords[index];
  if (!item) return;
  setWheelData(item.data);
  state.fitmentSource = item.source || 'wheel-size';
  setApiStatus('Selected wheel size applied to Wheel Dimensions. All fields remain editable.', 'success');
  syncFitmentState();
});
async function loadVehicleFitment() {
  const key = state.vehicle.make + '|' + state.vehicle.model;
  const button = $('#vehicle-search');
  button.disabled = true;
  button.textContent = 'SEARCHING…';
  $('#fitment-results').hidden = true;
  setApiStatus('Searching Wheel Size vehicle database…');
  try {
    const payload = await wheelSizeRequest('search/by-model', {
      make: state.vehicle.make, model: state.vehicle.model, year: state.vehicle.year,
      modification: state.vehicle.trim, region: 'eudm'
    });
    const records = normalizeFitmentRecords(payload);
    if (!records.length) throw new Error('No matching wheel specifications returned');
    renderFitmentCards(records);
    state.fitmentSource = 'wheel-size';
    setApiStatus(records.length + ' wheel specification(s) found. Swipe horizontally and select one to apply.', 'live');
  } catch (error) {
    const fallback = demoFitments[key];
    if (fallback) {
      renderFitmentCards([{title: state.vehicle.year + ' ' + state.vehicle.make + ' ' + state.vehicle.model + ' · Illustrative reference', data: fallback, source: 'demo'}]);
      state.fitmentSource = 'demo';
      setApiStatus('Wheel Size API is not connected. Showing illustrative reference data only; verify all values before ordering.', 'error');
    } else {
      $('#fitment-results').hidden = true;
      setApiStatus('No live vehicle data available. Enter or adjust the wheel specifications manually.', 'error');
      state.fitmentSource = 'manual';
    }
  } finally {
    button.disabled = false;
    button.textContent = 'SEARCH WHEEL SIZES';
  }
}
$('#vehicle-make').addEventListener('change', event => {
  state.vehicle.make = event.target.value;
  state.vehicle.model = state.vehicle.year = state.vehicle.trim = '';
  fillSelect($('#vehicle-model'), makeModels[state.vehicle.make] || [], 'Select Model');
  resetSelect($('#vehicle-year'), 'Select Year');
  resetSelect($('#vehicle-trim'), 'Select Version');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  setApiStatus('Select year and version, then click Search Wheel Size.');
});
$('#vehicle-model').addEventListener('change', event => {
  state.vehicle.model = event.target.value;
  fillSelect($('#vehicle-year'), Array.from({length: 16}, (_, i) => String(2026 - i)), 'Select Year');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  resetSelect($('#vehicle-trim'), 'Select Version');
});
$('#vehicle-year').addEventListener('change', event => {
  state.vehicle.year = event.target.value;
  const trims = ['Base', 'S', 'GTS', 'Turbo', 'Turbo S', 'GT3', 'GT3 RS'];
  fillSelect($('#vehicle-trim'), trims, 'Select Version');
  $('#vehicle-search').disabled = true;
});
$('#vehicle-trim').addEventListener('change', event => {
  state.vehicle.trim = event.target.value;
  $('#vehicle-search').disabled = !(state.vehicle.make && state.vehicle.model && state.vehicle.year && state.vehicle.trim);
});
$('#vehicle-search').addEventListener('click', loadVehicleFitment);
const fieldIds = ['front-diameter','front-width','front-offset','front-tyre','rear-diameter','rear-width','rear-offset','rear-tyre','pcd','centre-bore','bolt-spec','load-rating'];
function syncFitmentState() {
  fieldIds.forEach(id => state.fitment[id] = $('#' + id).value);
}
fieldIds.forEach(id => $('#' + id).addEventListener('input', syncFitmentState));
$('#same-setup').addEventListener('change', event => {
  if (!event.target.checked) return;
  ['diameter','width','offset','tyre'].forEach(part => $('#rear-' + part).value = $('#front-' + part).value);
  syncFitmentState();
});
$('#finish-process').addEventListener('change', event => {
  state.finish = event.target.value;
  $('#preview-finish').textContent = state.finish.toUpperCase();
  renderSummary();
  updateFooterSummary();
});
$('#finish-colours').addEventListener('change', event => {
  state.colour = event.target.value;
  const colourHex = {
    'Satin Black':'#202124','Gloss Black':'#080808','Titanium':'#858789',
    'Brushed Silver':'#b8b9b7','Champagne Gold':'#b39a70','Bronze':'#76563e',
    'Arctic White':'#e8e8e5','Custom Colour':'#9b9b9b'
  };
  state.colourHex = colourHex[state.colour] || '#9b9b9b';
  $('#preview-finish').textContent = state.colour.toUpperCase();
  $('#custom-colour-field').hidden = state.colour !== 'Custom Colour';
  $('#wheel-preview').style.filter = state.colour === 'Satin Black' || state.colour === 'Gloss Black' ? 'brightness(.72) contrast(1.12)' : state.colour === 'Champagne Gold' || state.colour === 'Bronze' ? 'sepia(.42) saturate(.85)' : state.colour === 'Arctic White' ? 'brightness(1.12)' : 'none';
  renderSummary();
  updateFooterSummary();
});
$('#quantity-value').addEventListener('input', event => setQuantity(event.target.value));
function setQuantity(value) {
  state.quantity = Math.max(4, Math.floor(Number(value) || 4));
  $('#quantity-value').value = String(state.quantity);
  $('#preview-quantity').textContent = String(state.quantity).padStart(2, '0') + ' WHEELS';
  renderSummary();
  updateFooterSummary();
}
function updateFooterSummary() {
  $('#footer-summary').textContent = state.quantity + ' WHEELS · ' + state.colour.toUpperCase() + ' · QUOTE REQUEST';
}
function collectContact() {
  return { name: $('#contact-name').value.trim(), email: $('#contact-email').value.trim(), phone: $('#contact-phone').value.trim(), country: $('#contact-country').value };
}
function renderSummary() {
  const vehicle = [state.vehicle.year, state.vehicle.make, state.vehicle.model, state.vehicle.trim].filter(Boolean).join(' / ') || 'Manual specification';
  const values = [
    ['Product', product.brand + ' · ' + product.title],
    ['Vehicle', vehicle],
    ['Front', $('#front-diameter').value + ' × ' + $('#front-width').value + 'J / ET' + $('#front-offset').value],
    ['Rear', $('#rear-diameter').value + ' × ' + $('#rear-width').value + 'J / ET' + $('#rear-offset').value],
    ['PCD / Centre Bore', $('#pcd').value + ' / ' + $('#centre-bore').value + ' mm'],
    ['Finish', state.finish + ' · ' + state.colour],
    ['Quantity', state.quantity + ' wheels']
  ];
  const summary = $('#review-summary');
  summary.replaceChildren();
  values.forEach(([label, value]) => {
    const line = document.createElement('p-text');
    line.textContent = label + ': ' + value;
    summary.append(line);
  });
}
function initializeAccordions() {
  accordions.forEach((accordion, index) => {
    accordion.open = index === 0;
    accordion.addEventListener('update', event => {
      if (!event.detail?.open) return;
      accordions.forEach(other => {
        if (other !== accordion) other.open = false;
      });
    });
  });
}
$('#step-next').addEventListener('click', async () => {
  syncFitmentState();
  const required = ['front-diameter','front-width','front-offset','rear-diameter','rear-width','rear-offset','pcd','centre-bore'];
  if (required.some(id => !String($('#' + id).value ?? '').trim())) { setApiStatus('Complete the required wheel dimensions before submitting.', 'error'); accordions[0].open = true; return; }
  const contact = collectContact();
  if (!contact.name || !contact.email || !$('#contact-country').value || !$('#contact-consent').checked) {
    $('#submit-status').hidden = false;
    $('#submit-status').state = 'error';
    $('#submit-status').description = 'Please complete your name, email, country / region and consent.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    $('#submit-status').hidden = false;
    $('#submit-status').state = 'error';
    $('#submit-status').description = 'Enter a valid email address.';
    return;
  }
  const request = {
    product, vehicle: state.vehicle, fitment_source: state.fitmentSource,
    wheel_specification: Object.fromEntries(fieldIds.map(id => [id, $('#' + id).value])),
    finish: state.finish, colour: state.colour, custom_colour: $('#custom-colour').value,
    quantity: state.quantity, notes: $('#order-notes').value, contact,
    pricing_mode: 'quote'
  };
  $('#step-next').disabled = true;
  $('#submit-status').hidden = false;
  $('#submit-status').state = 'info';
  $('#submit-status').description = 'Submitting your configuration…';
  try {
    const response = await fetch('/api/configurations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) });
    if (!response.ok) throw new Error('Submission service is not connected (' + response.status + ').');
    const result = await response.json();
    $('#configuration-ref').textContent = 'CONFIGURATION / ' + (result.configuration_number || result.id || 'SUBMITTED');
    $('#submit-status').state = 'success';
    $('#submit-status').description = 'Your configuration has been submitted. Reference: ' + (result.configuration_number || result.id) + '. Vulcanus will review your specification and contact you with a quotation.';
    $('#step-next').textContent = 'SUBMITTED';
  } catch (error) {
    $('#submit-status').state = 'error';
    $('#submit-status').description = error.message + ' Your details remain on this page. Please try again later.';
    $('#step-next').disabled = false;
  }
});
initializeAccordions();
renderSummary();
updateFooterSummary();
