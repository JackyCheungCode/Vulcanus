import './style.css';
import './configure.css';
import './forged-navigation.js';

const $ = (selector) => document.querySelector(selector);
const pdsFlagCodes = new Set('ad ae al am ar at au az ba bd be bg bh bn bo br by ca ch cl cn co cr cw cy cz de dk do dz ec ee eg es fi fr gb ge gh gi gr gt hn hr ht hu id ie il is it jm jo jp ke kh kr kw kz lb li lk lt lu lv ma mc md me mk mt mu mx my ng nl no nz om pa pe pf ph pk pl pr pt py qa re ro rs ru sa se si sk sv th tn tr tt tw ua us uy uz ve vn za ae il mo hk'.split(' '));
const countryGroups = [
  { continent: 'Asia', countries: [
    ['cn','China (Mainland)'],['hk','China · Hong Kong SAR'],['mo','China · Macao SAR'],['tw','China · Taiwan'],
    ['jp','Japan'],['kr','South Korea'],['in','India'],['sg','Singapore'],['my','Malaysia'],['th','Thailand'],['id','Indonesia'],['ph','Philippines'],['vn','Vietnam'],['bn','Brunei'],['kh','Cambodia'],['la','Laos'],['mm','Myanmar'],['np','Nepal'],['pk','Pakistan'],['bd','Bangladesh'],['lk','Sri Lanka'],['mn','Mongolia'],['kz','Kazakhstan'],['uz','Uzbekistan'],['ae','United Arab Emirates'],['sa','Saudi Arabia'],['qa','Qatar'],['kw','Kuwait'],['bh','Bahrain'],['om','Oman'],['il','Israel'],['jo','Jordan'],['lb','Lebanon'],['tr','Türkiye'],['ge','Georgia'],['am','Armenia'],['az','Azerbaijan']
  ]},
  { continent: 'Europe', countries: [
    ['gb','United Kingdom'],['ie','Ireland'],['de','Germany'],['fr','France'],['it','Italy'],['es','Spain'],['pt','Portugal'],['nl','Netherlands'],['be','Belgium'],['lu','Luxembourg'],['ch','Switzerland'],['at','Austria'],['se','Sweden'],['no','Norway'],['dk','Denmark'],['fi','Finland'],['is','Iceland'],['pl','Poland'],['cz','Czechia'],['sk','Slovakia'],['hu','Hungary'],['ro','Romania'],['bg','Bulgaria'],['gr','Greece'],['hr','Croatia'],['si','Slovenia'],['rs','Serbia'],['me','Montenegro'],['mk','North Macedonia'],['al','Albania'],['ba','Bosnia and Herzegovina'],['ua','Ukraine'],['ru','Russia'],['ee','Estonia'],['lv','Latvia'],['lt','Lithuania'],['cy','Cyprus'],['mt','Malta'],['mc','Monaco'],['li','Liechtenstein'],['md','Moldova']
  ]},
  { continent: 'North America', countries: [
    ['us','United States'],['ca','Canada'],['mx','Mexico'],['gt','Guatemala'],['cr','Costa Rica'],['pa','Panama'],['hn','Honduras'],['sv','El Salvador'],['do','Dominican Republic'],['jm','Jamaica'],['tt','Trinidad and Tobago'],['ht','Haiti']
  ]},
  { continent: 'South America', countries: [
    ['br','Brazil'],['ar','Argentina'],['cl','Chile'],['co','Colombia'],['pe','Peru'],['uy','Uruguay'],['py','Paraguay'],['bo','Bolivia'],['ec','Ecuador'],['ve','Venezuela']
  ]},
  { continent: 'Africa', countries: [
    ['za','South Africa'],['eg','Egypt'],['ma','Morocco'],['dz','Algeria'],['tn','Tunisia'],['ng','Nigeria'],['gh','Ghana'],['ke','Kenya'],['et','Ethiopia'],['tz','Tanzania'],['ug','Uganda'],['rw','Rwanda'],['sn','Senegal'],['ci',"Côte d’Ivoire"],['cm','Cameroon'],['ao','Angola'],['mz','Mozambique'],['mu','Mauritius']
  ]},
  { continent: 'Oceania', countries: [
    ['au','Australia'],['nz','New Zealand'],['fj','Fiji'],['pg','Papua New Guinea']
  ]}
];
const additionalCountryGroups = [
  { continent: 'Asia', countries: [
    ['af','Afghanistan'],['bt','Bhutan'],['ir','Iran'],['iq','Iraq'],['kp','North Korea'],['kg','Kyrgyzstan'],['mv','Maldives'],['ps','Palestine'],['sy','Syria'],['tj','Tajikistan'],['tl','Timor-Leste'],['tm','Turkmenistan'],['ye','Yemen']
  ]},
  { continent: 'Europe', countries: [
    ['ad','Andorra'],['by','Belarus'],['sm','San Marino'],['va','Vatican City'],['xk','Kosovo']
  ]},
  { continent: 'North America', countries: [
    ['ag','Antigua and Barbuda'],['bs','Bahamas'],['bb','Barbados'],['bz','Belize'],['cu','Cuba'],['dm','Dominica'],['gd','Grenada'],['ni','Nicaragua'],['kn','Saint Kitts and Nevis'],['lc','Saint Lucia'],['vc','Saint Vincent and the Grenadines'],['pr','Puerto Rico'],['bm','Bermuda']
  ]},
  { continent: 'South America', countries: [
    ['gy','Guyana'],['sr','Suriname'],['gf','French Guiana']
  ]},
  { continent: 'Africa', countries: [
    ['bj','Benin'],['bw','Botswana'],['bf','Burkina Faso'],['bi','Burundi'],['cv','Cabo Verde'],['cf','Central African Republic'],['td','Chad'],['km','Comoros'],['cg','Republic of the Congo'],['cd','Democratic Republic of the Congo'],['dj','Djibouti'],['gq','Equatorial Guinea'],['er','Eritrea'],['sz','Eswatini'],['ga','Gabon'],['gm','Gambia'],['gn','Guinea'],['gw','Guinea-Bissau'],['ls','Lesotho'],['lr','Liberia'],['ly','Libya'],['mg','Madagascar'],['mw','Malawi'],['ml','Mali'],['mr','Mauritania'],['na','Namibia'],['ne','Niger'],['sc','Seychelles'],['sl','Sierra Leone'],['so','Somalia'],['ss','South Sudan'],['sd','Sudan'],['tg','Togo'],['zm','Zambia'],['zw','Zimbabwe'],['st','São Tomé and Príncipe']
  ]},
  { continent: 'Oceania', countries: [
    ['fj','Fiji'],['ki','Kiribati'],['mh','Marshall Islands'],['fm','Micronesia'],['nr','Nauru'],['pw','Palau'],['pg','Papua New Guinea'],['ws','Samoa'],['sb','Solomon Islands'],['to','Tonga'],['tv','Tuvalu'],['vu','Vanuatu'],['nc','New Caledonia'],['pf','French Polynesia'],['gu','Guam']
  ]}
];
additionalCountryGroups.forEach(extra => {
  const target = countryGroups.find(group => group.continent === extra.continent);
  if (!target) return;
  const existing = new Set(target.countries.map(([code]) => code));
  extra.countries.forEach(country => { if (!existing.has(country[0])) target.countries.push(country); });
});
function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, location.origin);
    return url.protocol === 'https:' || url.origin === location.origin ? url.href : '';
  } catch { return ''; }
}
function appendFlag(parent, code, label, optionContent = false) {
  if (!optionContent && pdsFlagCodes.has(code)) {
    const flag = document.createElement('p-flag');
    flag.name = code;
    flag.size = 'medium';
    flag.setAttribute('size', 'medium');
    flag.setAttribute('aria-label', label + ' flag');
    parent.append(flag);
    return;
  }
  const image = document.createElement('img');
  image.src = 'https://flagcdn.com/w40/' + code + '.png';
  image.alt = label + ' flag';
  image.loading = 'lazy';
  image.width = 24;
  image.height = 16;
  parent.append(image);
}
function syncMakeSelectedLabel(value) {
  const selected = $('#vehicle-make-selected');
  const option = [...$('#vehicle-make').querySelectorAll('p-select-option')].find(node => String(node.value) === String(value));
  selected.replaceChildren();
  if (!option) {
    selected.textContent = 'Select Make';
    return;
  }
  const image = option.querySelector('img');
  if (image) {
    const preview = image.cloneNode();
    preview.width = 28;
    preview.height = 21;
    selected.append(preview);
  }
  selected.append(document.createTextNode(option.textContent.trim()));
}
function fillMakeSelect(items) {
  const select = $('#vehicle-make');
  const placeholder = makeSelectOption('Select Make', '');
  placeholder.disabled = true;
  const options = [placeholder];
  const seen = new Set();
  items.forEach(item => {
    const value = itemValue(item);
    const label = itemLabel(item);
    if (!value || !label || seen.has(value)) return;
    seen.add(value);
    const option = document.createElement('p-select-option');
    option.value = value;
    option.setAttribute('value', String(value));
    const rawLogo = item.logo ?? item.logo_url ?? item.image ?? item.image_url ?? item.icon ?? '';
    const logo = safeImageUrl(typeof rawLogo === 'object' ? rawLogo.url ?? rawLogo.src : rawLogo);
    if (logo) {
      const image = document.createElement('img');
      image.src = logo;
      image.alt = '';
      image.loading = 'lazy';
      image.width = 40;
      image.height = 30;
      option.append(image);
    }
    option.append(document.createTextNode(label));
    options.push(option);
  });
  replaceSelectOptions(select, options);
  select.value = '';
  select.removeAttribute('disabled');
  select.disabled = false;
  syncMakeSelectedLabel('');
}
function renderCountryOptions() {
  const select = $('#contact-country');
  const selected = $('#contact-country-selected');
  if (!select || !selected) return;
  selected.textContent = 'Select Country / Region';
  countryGroups.forEach(group => {
    const optgroup = document.createElement('p-optgroup');
    optgroup.label = group.continent;
    // Connect the group to p-select before its options are connected, so PDS can
    // resolve the parent select context during each option's lifecycle callbacks.
    select.append(optgroup);
    group.countries.forEach(([code, label]) => {
      const option = document.createElement('p-select-option');
      option.value = label;
      // PDS select options support text and img children; p-flag is used in the
      // selected renderer below, outside the option's restricted content slot.
      appendFlag(option, code, label, true);
      option.append(document.createTextNode(label));
      optgroup.append(option);
    });
  });
  select.addEventListener('change', () => {
    const code = select.value === 'China (Mainland)' ? 'cn'
      : select.value === 'China · Hong Kong SAR' ? 'hk'
      : select.value === 'China · Macao SAR' ? 'mo'
      : select.value === 'China · Taiwan' ? 'tw'
      : countryGroups.flatMap(group => group.countries).find(([, label]) => label === select.value)?.[0];
    if (!selected) return;
    selected.replaceChildren();
    if (code) appendFlag(selected, code, select.value);
    selected.append(document.createTextNode(select.value || ''));
  });
}

const params = new URLSearchParams(location.search);
const product = {
  title: params.get('product') || 'Forged Wheel',
  category: params.get('category') || 'monoblock',
  brand: params.get('brand') || 'Vulcanus',
  image: params.get('image') || 'https://bcforged.com.tw/upload_image/product/product_38252.png',
  design: params.get('design') || '',
  series: params.get('series') || '',
  construction: params.get('construction') || '',
  application: params.get('application') || '',
  profile: params.get('profile') || '',
  sizes: params.get('sizes') || '',
  source: params.get('source') || ''
};

$('#product-title').textContent = product.title.replaceAll('-', ' ');
$('#product-subtitle').textContent = [product.brand, product.series || 'Custom Forged Series'].filter(Boolean).join(' · ');
$('#product-construction').textContent = (product.construction || product.category).replaceAll('-', ' ').toUpperCase();
$('#wheel-preview').src = product.image;
$('#wheel-preview').alt = [product.brand, product.title, 'forged wheel product preview'].filter(Boolean).join(' ');
$('#product-details').textContent = [
  product.design,
  product.application,
  product.profile,
  product.sizes
].filter(Boolean).join(' · ');
try {
  const sourceUrl = new URL(product.source, location.origin);
  if (['http:', 'https:'].includes(sourceUrl.protocol) && /^https?:$/.test(sourceUrl.protocol)) {
    const sourceLink = $('#product-source');
    sourceLink.href = sourceUrl.href;
    sourceLink.hidden = false;
  }
} catch { /* No manufacturer URL was supplied for this product. */ }

const state = {
  quantity: 4,
  finish: 'Painted',
  customFinish: '',
  colour: 'Satin Black',
  vehicle: { make: '', model: '', year: '', trim: '' },
  fitmentSource: 'manual',
  fitment: {},
  sameSetup: false
};
const accordions = [...document.querySelectorAll('.vw-config-accordion')];
let currentStep = 0;
let isSubmitting = false;
const apiStatus = $('#api-status');
const catalogControllers = new Map();
let fitmentSearchController = null;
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
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal
  });
  const raw = await response.text();
  let payload;
  try { payload = raw ? JSON.parse(raw) : {}; }
  catch {
    throw new Error('Wheel Size returned a non-JSON response (' + response.status + '). Check the API proxy and upstream service.');
  }
  if (!response.ok) {
    const detail = payload.error?.message ?? payload.error?.detail ?? payload.error ?? payload.message ?? payload.detail;
    const code = payload.code ? ' [' + payload.code + ']' : '';
    throw new Error((typeof detail === 'string' ? detail : 'Wheel Size request failed') + code + ' (HTTP ' + response.status + ').');
  }
  return payload;
}
function catalogItems(payload, depth = 0) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object' || depth > 5) return [];
  // The fitment endpoint can return either a list or one vehicle record containing wheels.
  if (Array.isArray(payload.wheels) || (payload.wheel && typeof payload.wheel === 'object')) return [payload];
  for (const key of ['data', 'results', 'items', 'makes', 'models', 'years', 'generations', 'modifications', 'fitments', 'records', 'search_results', 'vehicle', 'result', 'response', 'wheel_data']) {
    if (payload[key] !== undefined) {
      const found = catalogItems(payload[key], depth + 1);
      if (found.length) return found;
    }
  }
  return [];
}
function itemValue(item) {
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  const scalar = value => (typeof value === 'string' || typeof value === 'number') ? String(value) : '';
  return scalar(item.slug) || scalar(item.value) || scalar(item.id) || scalar(item.code) || scalar(item.make?.slug) || scalar(item.model?.slug) || scalar(item.modification?.slug) || scalar(item.year) || scalar(item.production_start_year) || scalar(item.make) || scalar(item.model) || scalar(item.modification) || scalar(item.name) || scalar(item.title) || scalar(item.trim) || '';
}
function itemLabel(item) {
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  const scalar = value => (typeof value === 'string' || typeof value === 'number') ? String(value) : '';
  return scalar(item.name) || scalar(item.title) || scalar(item.label) || scalar(item.trim) || scalar(item.model?.name) || scalar(item.make?.name) || scalar(item.modification?.name) || scalar(item.model) || scalar(item.make) || scalar(item.modification) || scalar(item.year) || scalar(item.production_start_year) || scalar(item.slug) || scalar(item.value) || '';
}
function selectedValue(event, select) {
  const candidates = [event?.detail?.value, select?.value, event?.target?.value];
  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null || candidate === '') continue;
    if (typeof candidate === 'object') {
      const value = candidate.value ?? candidate.slug ?? candidate.id ?? candidate.code;
      if (value !== undefined && value !== null && String(value) !== '') return String(value);
      continue;
    }
    return String(candidate);
  }
  return '';
}
function replaceSelectOptions(select, options) {
  if (!select) throw new Error('Vehicle selector is unavailable. Please reload the configurator.');
  const namedSlots = [...select.children].filter(child => child.hasAttribute('slot'));
  select.replaceChildren(...namedSlots, ...options);
}
function makeSelectOption(label, value = '') {
  const option = document.createElement('p-select-option');
  option.value = value;
  option.setAttribute('value', String(value));
  option.textContent = label;
  return option;
}
function fillSelect(select, items, placeholder) {
  if (!select) throw new Error('The requested vehicle selector could not be found.');
  const options = [makeSelectOption(placeholder)];
  const seen = new Set();
  items.forEach(item => {
    const value = itemValue(item);
    const label = itemLabel(item);
    if (value && label && !seen.has(value)) {
      seen.add(value);
      options.push(makeSelectOption(label, value));
    }
  });
  replaceSelectOptions(select, options);
  select.value = '';
  select.removeAttribute('disabled');
  select.disabled = false;
  select.toggleAttribute('disabled', false);
  select.setAttribute('aria-disabled', 'false');
  return options.length - 1;
}
function resetSelect(select, placeholder) {
  replaceSelectOptions(select, [makeSelectOption(placeholder)]);
  select.value = '';
  select.disabled = true;
  select.setAttribute('disabled', '');
}
function fieldValue(id) {
  const value = $('#' + id).value;
  return value == null ? '' : String(value).trim();
}
function syncFitmentState() {
  const ids = ['front-diameter','front-width','front-offset','front-tyre','rear-diameter','rear-width','rear-offset','rear-tyre','pcd','centre-bore','bolt-spec','load-rating'];
  ids.forEach(id => { state.fitment[id] = fieldValue(id); });
}
function setRearFieldsLinked(linked) {
  ['rear-diameter','rear-width','rear-offset','rear-tyre'].forEach(id => { $('#' + id).disabled = linked; });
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
function parseRimLabel(value) {
  if (typeof value !== 'string') return {};
  const match = value.match(/(\d+(?:\.\d+)?)\s*J?\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*ET\s*(-?\d+(?:\.\d+)?))?/i);
  return match ? { width: match[1], diameter: match[2], offset: match[3] ?? '' } : {};
}
function normalizeFitmentRecords(payload) {
  return catalogItems(payload).flatMap((record, recordIndex) => {
    const wheels = Array.isArray(record.wheels) ? record.wheels
      : record.wheel && typeof record.wheel === 'object' ? [record.wheel] : [];
    const setups = wheels;
    const technical = record.technical ?? {};
    return setups.map((setup, setupIndex) => {
      const front = setup.front ?? setup.wheel?.front ?? {};
      const rear = setup.rear ?? setup.wheel?.rear ?? front;
      const frontRim = parseRimLabel(front.rim);
      const rearRim = parseRimLabel(rear.rim);
      const fasteners = technical.wheel_fasteners ?? setup.wheel_fasteners;
      const bolt = typeof fasteners === 'string'
        ? fasteners
        : fasteners?.thread_size ?? fasteners?.thread ?? fasteners?.bolt ?? '';
      const data = {
        diameter: [
          front.rim_diameter ?? front.rim?.diameter ?? frontRim.diameter ?? '',
          rear.rim_diameter ?? rear.rim?.diameter ?? rearRim.diameter ?? front.rim_diameter ?? frontRim.diameter ?? ''
        ],
        front: [
          front.rim_width ?? front.rim?.width ?? frontRim.width ?? '',
          front.rim_offset ?? front.rim?.offset ?? frontRim.offset ?? '',
          front.tire_full ?? tireLabel(front)
        ],
        rear: [
          rear.rim_width ?? rear.rim?.width ?? rearRim.width ?? front.rim_width ?? frontRim.width ?? '',
          rear.rim_offset ?? rear.rim?.offset ?? rearRim.offset ?? front.rim_offset ?? frontRim.offset ?? '',
          rear.tire_full ?? tireLabel(rear)
        ],
        pcd: technical.bolt_pattern ?? technical.pcd ?? '',
        bore: technical.centre_bore ?? technical.center_bore ?? '',
        bolt,
        load: setup.load_index ?? setup.load ?? ''
      };
      const generation = record.generation?.name ?? '';
      const isOriginalEquipment = setup.is_stock === true;
      const title = [
        record.name ?? record.trim ?? 'Vehicle fitment',
        record.trim && record.trim !== record.name ? record.trim : '',
        generation,
        isOriginalEquipment ? 'Original Equipment (OE)' : 'Additional / Non-OE Fitment',
        setups.length > 1 ? 'Option ' + (setupIndex + 1) : ''
      ].filter(Boolean).join(' · ') || 'Wheel Size record ' + (recordIndex + 1);
      return { title, data, source: 'wheel-size', fitmentType: isOriginalEquipment ? 'OE' : 'NON-OE' };
    }).filter(item => item.data.front[0] || item.data.front[1] || item.data.diameter[0] || item.data.pcd);
  });
}
function renderFitmentOptions(records) {
  const container = $('#fitment-results');
  const track = $('#fitment-options');
  if (!container || !track) throw new Error('The wheel fitment results panel is unavailable.');
  fitmentRecords = records;
  track.replaceChildren();
  container.hidden = false;
  $('#wheel-dimensions-fieldset').hidden = true;
  $('#manual-fitment').hidden = false;
  if (!records.length) {
    setApiStatus('No usable wheel specifications were returned. You can enter dimensions manually.', 'warning');
    return;
  }
  records.forEach((item, index) => {
    const front = item.data.front;
    const rear = item.data.rear;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'vw-fitment-card';
    card.setAttribute('role', 'option');
    card.setAttribute('aria-selected', 'false');
    card.dataset.index = String(index);
    const type = document.createElement('span');
    type.className = 'vw-fitment-card__type';
    type.textContent = item.fitmentType === 'OE' ? 'ORIGINAL EQUIPMENT' : 'ALTERNATIVE FITMENT';
    const title = document.createElement('strong');
    title.className = 'vw-fitment-card__title';
    title.textContent = item.title;
    const specs = document.createElement('span');
    specs.className = 'vw-fitment-card__specs';
    specs.textContent = 'FRONT  ' + (item.data.diameter[0] || '—') + ' × ' + (front[0] || '—') + 'J / ET' + (front[1] || '—') +
      '     REAR  ' + (item.data.diameter[1] || '—') + ' × ' + (rear[0] || '—') + 'J / ET' + (rear[1] || '—');
    const technical = document.createElement('span');
    technical.className = 'vw-fitment-card__technical';
    technical.textContent = 'PCD ' + (item.data.pcd || '—') + '  ·  CB ' + (item.data.bore || '—') + ' mm';
    card.append(type, title, specs, technical);
    card.addEventListener('click', () => {
      track.querySelectorAll('.vw-fitment-card').forEach(node => node.setAttribute('aria-selected', node === card ? 'true' : 'false'));
      setWheelData(item.data);
      state.fitmentRecord = item;
      state.fitmentModified = false;
      state.fitmentSource = 'wheel-size';
      $('#wheel-dimensions-fieldset').hidden = false;
      $('#wheel-dimensions-fieldset').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setApiStatus('Selected fitment applied. All wheel dimensions remain editable.', 'success');
      renderSummary();
    });
    track.append(card);
  });
}
async function loadCatalog(path, query, select, placeholder) {
  catalogControllers.get(path)?.abort();
  const controller = new AbortController();
  catalogControllers.set(path, controller);
  try {
    const payload = await apiRequest('/api/wheel-size/' + path, query, { signal: controller.signal });
    if (controller.signal.aborted) return;
    const items = catalogItems(payload);
    const optionCount = fillSelect(select, items, placeholder);
    if (!optionCount) {
      const meta = payload && typeof payload === 'object' ? Object.keys(payload).join(', ') : typeof payload;
      throw new Error('Wheel Size returned no ' + path + ' options for the selected vehicle (response keys: ' + (meta || 'none') + ').');
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
    throw error;
  } finally {
    if (catalogControllers.get(path) === controller) catalogControllers.delete(path);
  }
}
function abortCatalogs(...paths) {
  paths.forEach(path => {
    catalogControllers.get(path)?.abort();
    catalogControllers.delete(path);
  });
}
function clearWheelSpecification() {
  fieldIds.forEach(id => { $('#' + id).value = ''; });
  $('#same-setup').checked = false;
  state.sameSetup = false;
  setRearFieldsLinked(false);
  state.fitment = {};
  state.fitmentRecord = null;
  state.fitmentModified = false;
  state.fitmentSource = 'manual';
  fitmentRecords = [];
  $('#fitment-options')?.replaceChildren();
  $('#fitment-results').hidden = true;
  $('#manual-fitment').hidden = true;
  $('#wheel-dimensions-fieldset').hidden = true;
  syncFitmentState();
  renderSummary();
}
async function loadVehicleFitment() {
  if (fitmentSearchController && !fitmentSearchController.signal.aborted) return;
  if (!state.vehicle.make || !state.vehicle.model || !state.vehicle.year) {
    setApiStatus('Select a make, model and year before searching wheel specifications. Version is optional.', 'warning');
    return;
  }
  fitmentSearchController?.abort();
  const controller = new AbortController();
  fitmentSearchController = controller;
  const signature = [state.vehicle.make, state.vehicle.model, state.vehicle.year, state.vehicle.trim].join('|');
  const button = $('#vehicle-search');
  button.disabled = true;
  button.textContent = 'SEARCHING…';
  $('#fitment-results').hidden = true;
  $('#wheel-dimensions-fieldset').hidden = true;
  setApiStatus('Searching the live Wheel Size database…');
  const baseQuery = { make: state.vehicle.make, model: state.vehicle.model, limit: 100 };
  const queries = [
    ...(state.vehicle.trim ? [{ ...baseQuery, year: state.vehicle.year, modification: state.vehicle.trim }] : []),
    { ...baseQuery, year: state.vehicle.year }
  ];
  let lastError = new Error('No matching live wheel specifications were returned for this model.');
  let matchedRecords = [];
  try {
    for (const query of queries) {
      try {
        const payload = await apiRequest('/api/wheel-size/search/by_model', query, { signal: controller.signal });
        if (controller.signal.aborted || signature !== [state.vehicle.make, state.vehicle.model, state.vehicle.year, state.vehicle.trim].join('|')) return;
        const records = normalizeFitmentRecords(payload);
        if (records.length) {
          matchedRecords = records;
          break;
        }
        lastError = new Error('No wheel records matched the selected vehicle filters.');
      } catch (error) {
        if (error.name === 'AbortError') throw error;
        lastError = error;
      }
    }
    if (controller.signal.aborted) return;
    if (!matchedRecords.length) throw lastError;
    renderFitmentOptions(matchedRecords);
    state.fitmentSource = 'manual';
    setApiStatus(matchedRecords.length + ' live Wheel Size specification(s) found. Select a specification to apply its dimensions.', 'success');
  } catch (error) {
    if (error.name === 'AbortError') return;
    state.fitmentSource = 'manual';
    $('#fitment-results').hidden = true;
    $('#wheel-dimensions-fieldset').hidden = false;
    setApiStatus(error.message + ' No sample or substitute data will be shown. You can enter dimensions manually.', 'error');
  } finally {
    if (fitmentSearchController === controller) {
      fitmentSearchController = null;
      button.disabled = !(state.vehicle.make && state.vehicle.model && state.vehicle.year);
      button.textContent = 'SEARCH WHEEL SIZES';
    }
  }
}
async function loadMakes() {
  try {
    const payload = await apiRequest('/api/wheel-size/makes');
    const items = catalogItems(payload);
    if (!items.length) throw new Error('The Wheel Size catalog returned no manufacturers.');
    fillMakeSelect(items);
    setApiStatus('Live vehicle catalog loaded. Select Make, Model and Year; Version is an optional refinement.');
  } catch (error) {
    setApiStatus(error.message + ' You can still enter wheel dimensions manually.', 'error');
  }
}

async function handleMakeChange(event) {
  abortCatalogs('models', 'years', 'modifications');
  fitmentSearchController?.abort();
  clearWheelSpecification();
  state.vehicle.make = selectedValue(event, $('#vehicle-make'));
  syncMakeSelectedLabel(state.vehicle.make);
  if (!state.vehicle.make) {
    resetSelect($('#vehicle-model'), 'Select Make First');
    setApiStatus('The selected manufacturer value could not be read. Please select Make again.', 'error');
    return;
  }
  state.vehicle.model = state.vehicle.year = state.vehicle.trim = '';
  const modelSelect = $('#vehicle-model');
  modelSelect.replaceChildren(makeSelectOption('Loading Models…'));
  modelSelect.removeAttribute('disabled');
  modelSelect.disabled = false;
  modelSelect.setAttribute('aria-disabled', 'false');
  resetSelect($('#vehicle-year'), 'Select Year');
  resetSelect($('#vehicle-trim'), 'Select Version');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    const requestedMake = state.vehicle.make;
    await loadCatalog('models', { make: requestedMake }, $('#vehicle-model'), 'Select Model');
    if (requestedMake !== state.vehicle.make) return;
    setApiStatus('Model loaded. Select a year to search wheel specifications; version selection is optional.');
  } catch (error) {
    if (error.name === 'AbortError' || !state.vehicle.make) return;
    fillSelect($('#vehicle-model'), [], 'Catalog unavailable');
    setApiStatus(error.message, 'error');
  }
}
$('#vehicle-make').addEventListener('change', handleMakeChange);
async function handleModelChange(event) {
  abortCatalogs('years', 'modifications');
  fitmentSearchController?.abort();
  clearWheelSpecification();
  state.vehicle.model = selectedValue(event, $('#vehicle-model'));
  state.vehicle.year = state.vehicle.trim = '';
  resetSelect($('#vehicle-year'), 'Loading Years…');
  resetSelect($('#vehicle-trim'), 'Select Version');
  $('#vehicle-search').disabled = true;
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    const requestedModel = state.vehicle.model;
    await loadCatalog('years', { make: state.vehicle.make, model: requestedModel }, $('#vehicle-year'), 'Select Year');
    if (requestedModel !== state.vehicle.model) return;
  } catch (error) {
    if (error.name === 'AbortError' || !state.vehicle.model) return;
    resetSelect($('#vehicle-year'), 'Catalog unavailable');
    setApiStatus(error.message, 'error');
  }
}
$('#vehicle-model').addEventListener('change', handleModelChange);
$('#vehicle-year').addEventListener('change', async event => {
  abortCatalogs('modifications');
  fitmentSearchController?.abort();
  clearWheelSpecification();
  state.vehicle.year = selectedValue(event, $('#vehicle-year'));
  state.vehicle.trim = '';
  resetSelect($('#vehicle-trim'), 'Loading Versions…');
  $('#vehicle-search').disabled = !(state.vehicle.make && state.vehicle.model && state.vehicle.year);
  $('#fitment-results').hidden = true;
  renderSummary();
  try {
    const requestedYear = state.vehicle.year;
    await loadCatalog('modifications', { make: state.vehicle.make, model: state.vehicle.model, year: requestedYear }, $('#vehicle-trim'), 'Select Version');
    if (requestedYear !== state.vehicle.year) return;
    $('#vehicle-search').removeAttribute('disabled');
    $('#vehicle-search').disabled = false;
    setApiStatus('Vehicle selected. Search wheel sizes now. Choose a version only if you want a more specific result.');
  } catch (error) {
    if (error.name === 'AbortError' || !state.vehicle.year) return;
    resetSelect($('#vehicle-trim'), 'Catalog unavailable');
    $('#vehicle-search').removeAttribute('disabled');
    $('#vehicle-search').disabled = false;
    setApiStatus(error.message + ' Wheel size search is still available using Make, Model and Year.', 'error');
  }
});
$('#vehicle-trim').addEventListener('change', event => {
  fitmentSearchController?.abort();
  clearWheelSpecification();
  state.vehicle.trim = selectedValue(event, $('#vehicle-trim'));
  $('#vehicle-search').disabled = !(state.vehicle.make && state.vehicle.model && state.vehicle.year);
  renderSummary();
});
const vehicleSearchButton = $('#vehicle-search');
const triggerVehicleSearch = event => {
  if (event.type === 'click') event.preventDefault();
  void loadVehicleFitment();
};
// PDS buttons expose a composed click event; pointerup is retained as a fallback
// for embedded/shadow-button activation. The active-request guard prevents duplicates.
vehicleSearchButton.addEventListener('pointerup', triggerVehicleSearch);
vehicleSearchButton.addEventListener('click', triggerVehicleSearch);
$('#manual-fitment').addEventListener('click', () => {
  $('#wheel-dimensions-fieldset').hidden = false;
  state.fitmentRecord = null;
  state.fitmentSource = 'manual';
  setApiStatus('Manual wheel dimensions enabled.', 'info');
  $('#wheel-dimensions-fieldset').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

const fieldIds = ['front-diameter','front-width','front-offset','front-tyre','rear-diameter','rear-width','rear-offset','rear-tyre','pcd','centre-bore','bolt-spec','load-rating'];
fieldIds.forEach(id => {
  $('#' + id).addEventListener('input', () => {
    if (state.sameSetup && id.startsWith('front-')) copyFrontToRear();
    else syncFitmentState();
    if (state.fitmentRecord) { state.fitmentModified = true; state.fitmentSource = 'wheel-size-modified'; }
    renderSummary();
  });
});
$('#same-setup').addEventListener('change', event => {
  state.sameSetup = Boolean(event.target.checked);
  setRearFieldsLinked(state.sameSetup);
  if (state.sameSetup) {
    copyFrontToRear();
    if (state.fitmentRecord) { state.fitmentModified = true; state.fitmentSource = 'wheel-size-modified'; }
  }
  renderSummary();
});
function updateFinishPreview() {
  $('#preview-finish').textContent = (state.finish + ' · ' + state.colour).toUpperCase();
  $('#preview-disclaimer').textContent = 'Selected: ' + state.finish + ' / ' + state.colour + '. Swatches are representative references; the product image is not a material-rendered preview.';
  $('#wheel-stage').dataset.finish = state.finish;
  $('#wheel-stage').dataset.colour = state.colour;
}
$('#finish-process').addEventListener('change', event => {
  state.finish = event.target.value;
  $('#custom-finish-field').hidden = state.finish !== 'Custom';
  updateFinishPreview();
  renderSummary();
});
$('#custom-finish').addEventListener('input', event => {
  state.customFinish = event.target.value.trim();
  renderSummary();
});
$('#finish-colours').addEventListener('change', event => {
  state.colour = event.target.value;
  updateFinishPreview();
  $('#custom-colour-field').hidden = state.colour !== 'Custom Colour';
  renderSummary();
});
$('#quantity-value').addEventListener('input', event => {
  state.quantity = Math.min(999, Math.max(4, Math.floor(Number(event.target.value) || 4)));
  $('#quantity-value').value = String(state.quantity);
  $('#preview-quantity').textContent = String(state.quantity).padStart(2, '0') + ' WHEELS';
  renderSummary();
});
['order-notes','custom-colour','custom-finish','contact-name','contact-email','contact-phone','contact-country','contact-consent'].forEach(id => {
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
  const groups = [
    { title: 'PRODUCT & VEHICLE', rows: [
      ['Product', product.brand + ' · ' + product.title],
      ['Vehicle', vehicle]
    ]},
    { title: 'WHEEL SPECIFICATION', rows: [
      ['Front axle', fieldValue('front-diameter') + ' × ' + fieldValue('front-width') + 'J / ET' + fieldValue('front-offset') + (fieldValue('front-tyre') ? ' · ' + fieldValue('front-tyre') : '')],
      ['Rear axle', fieldValue('rear-diameter') + ' × ' + fieldValue('rear-width') + 'J / ET' + fieldValue('rear-offset') + (fieldValue('rear-tyre') ? ' · ' + fieldValue('rear-tyre') : '')],
      ['PCD / Centre bore', fieldValue('pcd') + ' / ' + fieldValue('centre-bore') + ' mm'],
      ['Bolt / Load', fieldValue('bolt-spec') + ' / ' + (fieldValue('load-rating') ? fieldValue('load-rating') + ' kg' : '')],
      ['Fitment record', state.fitmentRecord ? state.fitmentRecord.title + ' · ' + state.fitmentRecord.fitmentType : 'No database record selected'],
      ['Fitment source', state.fitmentSource === 'wheel-size' ? 'Wheel Size database · Unmodified' : state.fitmentSource === 'wheel-size-modified' ? 'Wheel Size database · User modified' : 'Manual specification'],
      ['Original database specification', state.fitmentRecord ? 'Front ' + state.fitmentRecord.data.diameter[0] + ' × ' + state.fitmentRecord.data.front[0] + 'J / ET' + state.fitmentRecord.data.front[1] + ' · Rear ' + state.fitmentRecord.data.diameter[1] + ' × ' + state.fitmentRecord.data.rear[0] + 'J / ET' + state.fitmentRecord.data.rear[1] : '—']
    ]},
    { title: 'FINISH & COLOUR', rows: [
      ['Surface treatment', state.finish + (state.finish === 'Custom' && fieldValue('custom-finish') ? ' (' + fieldValue('custom-finish') + ')' : '')],
      ['Colour', state.colour + (state.colour === 'Custom Colour' && fieldValue('custom-colour') ? ' (' + fieldValue('custom-colour') + ')' : '')]
    ]},
    { title: 'ORDER', rows: [
      ['Quantity', state.quantity + ' wheels'],
      ['Additional requirements', fieldValue('order-notes') || '—']
    ]},
    { title: 'CONTACT', rows: [
      ['Name', fieldValue('contact-name') || '—'],
      ['Email', fieldValue('contact-email') || '—'],
      ['Phone', fieldValue('contact-phone') || '—'],
      ['Country / Region', fieldValue('contact-country') || '—'],
      ['Contact consent', $('#contact-consent')?.checked ? 'Confirmed' : 'Not confirmed']
    ]}
  ];
  const summary = $('#review-summary');
  summary.replaceChildren();
  groups.forEach(group => {
    const section = document.createElement('section');
    section.className = 'vw-review-group';
    const heading = document.createElement('h4');
    heading.textContent = group.title;
    section.append(heading);
    const rows = document.createElement('dl');
    rows.className = 'vw-review-group__rows';
    group.rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'vw-review-row';
      const term = document.createElement('dt');
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.textContent = value || '—';
      row.append(term, detail);
      rows.append(row);
    });
    section.append(rows);
    summary.append(section);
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
let reviewExpanded = false;
function updateStepButton() {
  $('#footer-product-name').textContent = (product.title || 'FORGED WHEEL').replaceAll('-', ' ').toUpperCase();
  const isFinalStep = currentStep === accordions.length - 1;
  $('#step-next').textContent = isSubmitting ? 'SUBMITTING…' : isFinalStep ? 'SUBMIT' : 'CONTINUE';
  $('#step-next').disabled = isSubmitting;
  $('#review-toggle').disabled = isSubmitting;
}
function setActiveStep(index) {
  currentStep = Math.max(0, Math.min(index, accordions.length - 1));
  openSection(currentStep);
  updateStepButton();
  if (currentStep === accordions.length - 1) renderSummary();
}
function initializeAccordions() {
  accordions.forEach((accordion, index) => {
    accordion.open = index === 0;
    accordion.addEventListener('update', event => {
      const isOpen = Boolean(event.detail?.open);
      accordion.open = isOpen;
      if (isOpen) {
        currentStep = index;
        accordions.forEach((other, otherIndex) => {
          if (otherIndex !== index) other.open = false;
        });
        updateStepButton();
        if (index === accordions.length - 1) renderSummary();
      }
    });
  });
  updateStepButton();
}
function validateStep(index) {
  if (index === 0) {
    syncFitmentState();
    const required = ['front-diameter','front-width','front-offset','rear-diameter','rear-width','rear-offset','pcd','centre-bore'];
    if (required.some(id => !fieldValue(id))) {
      validationError('Complete all required wheel dimensions.', 0);
      return false;
    }
    const ranges = [
      ['front-diameter',14,24],['rear-diameter',14,24],
      ['front-width',5,15],['rear-width',5,15],
      ['front-offset',-30,80],['rear-offset',-30,80]
    ];
    for (const [id,min,max] of ranges) {
      const value = Number(fieldValue(id));
      if (!Number.isFinite(value) || value < min || value > max) {
        validationError('Check ' + id.replaceAll('-', ' ') + '. Enter a value from ' + min + ' to ' + max + '.', 0);
        $('#' + id).focus?.();
        return false;
      }
    }
    if (!(Number(fieldValue('centre-bore')) > 0)) {
      validationError('Centre Bore must be greater than zero.', 0);
      return false;
    }
    return true;
  }
  if (index === 1 && state.finish === 'Custom' && !fieldValue('custom-finish')) {
    validationError('Enter the custom surface treatment reference.', 1);
    return false;
  }
  if (index === 1 && state.colour === 'Custom Colour' && !fieldValue('custom-colour')) {
    validationError('Enter the custom colour reference.', 1);
    return false;
  }
  if (index === 2 && (!Number.isInteger(state.quantity) || state.quantity < 4 || state.quantity > 999)) {
    validationError('Quantity must be between 4 and 999 wheels.', 2);
    return false;
  }
  if (index === 3) {
    const contact = collectContact();
    if (!contact.name || !contact.email || !contact.country || !$('#contact-consent').checked) {
      validationError('Complete your name, email, country / region and consent.', 3);
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      validationError('Enter a valid email address.', 3);
      return false;
    }
  }
  return true;
}
async function submitConfiguration() {
  if (isSubmitting) return;
  for (let index = 0; index < 4; index++) {
    if (!validateStep(index)) {
      setActiveStep(index);
      return;
    }
  }
  const contact = collectContact();
  const request = {
    product,
    vehicle: {
      ...state.vehicle,
      fitment_metadata: {
        source: state.fitmentSource,
        modified: state.fitmentModified,
        original_specification: state.fitmentRecord?.data ?? null
      }
    },
    fitment_source: state.fitmentSource,
    wheel_specification: Object.fromEntries(fieldIds.map(id => [id, fieldValue(id)])),
    finish: state.finish === 'Custom' ? 'Custom: ' + fieldValue('custom-finish') : state.finish,
    colour: state.colour,
    custom_colour: fieldValue('custom-colour'),
    quantity: state.quantity,
    notes: fieldValue('order-notes'),
    contact,
    consent: true,
    pricing_mode: 'quote'
  };
  const button = $('#step-next');
  isSubmitting = true;
  updateStepButton();
  setSubmitStatus('Submitting your configuration securely…', 'info');
  try {
    const result = await apiRequest('/api/configurations', {}, { method: 'POST', body: request });
    $('#configuration-ref').textContent = 'CONFIGURATION / ' + result.configuration_number;
    setSubmitStatus('Configuration received and stored. Reference: ' + result.configuration_number + '. Vulcanus will review your specification and contact you.', 'success');
    button.textContent = 'SUBMITTED';
  } catch (error) {
    setSubmitStatus(error.message + ' Your entries remain on this page. Please try again.', 'error');
    isSubmitting = false;
    updateStepButton();
  }
}

$('#review-toggle').addEventListener('click', () => {
  reviewExpanded = !reviewExpanded;
  $('#review-panel').hidden = !reviewExpanded;
  $('#review-toggle').textContent = reviewExpanded ? '↓' : '↑';
  $('#review-toggle').setAttribute('aria-label', reviewExpanded ? 'Hide configuration review' : 'Show configuration review');
  $('#review-toggle').setAttribute('aria-expanded', String(reviewExpanded));
  if (reviewExpanded) {
    renderSummary();
    $('#review-panel').scrollTop = 0;
  }
});
$('#step-next').addEventListener('click', () => {
  if (isSubmitting) return;
  $('#submit-status').hidden = true;
  if (currentStep < accordions.length - 1) {
    if (!validateStep(currentStep)) return;
    setActiveStep(currentStep + 1);
    return;
  }
  void submitConfiguration();
});

initializeAccordions();
renderCountryOptions();
$('#configure-banner-video')?.addEventListener('error', () => {
  $('#configure-banner-video').hidden = true;
  $('#configure-banner-fallback').hidden = false;
});
renderSummary();
loadMakes();
