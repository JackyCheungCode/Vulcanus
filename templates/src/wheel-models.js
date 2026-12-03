const PREFIX = 'wheel-models/';
const LEGACY_BRANDS = new Map([
  ['bbs', 'BBS'], ['hre', 'HRE'], ['adv1', 'ADV.1'], ['oz', 'OZ'],
  ['rays', 'RAYS'], ['work', 'WORK'], ['enkei', 'ENKEI'],
  ['vossen', 'Vossen'], ['rotiform', 'Rotiform'], ['forgeline', 'Forgeline'],
  ['apex', 'APEX'], ['vorsteiner', 'Vorsteiner'], ['bcforged', 'BC Forged']
]);
const LEGACY_STOP_WORDS = new Set(['free', 'wheel', 'wheels', 'low', 'poly', 'model', '3d', 'download']);

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'public, max-age=60, s-maxage=300',
  'x-content-type-options': 'nosniff'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function safeSegment(value) {
  return typeof value === 'string' &&
    /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,79}$/.test(value) &&
    value !== '.' && value !== '..';
}

function titleCase(value) {
  return value.split(/\s+/).filter(Boolean)
    .map(word => word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

function legacyLabels(key) {
  const base = key.split('/').pop().replace(/\.glb$/i, '');
  const tokens = base.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  while (tokens.length && LEGACY_STOP_WORDS.has(tokens[0])) tokens.shift();
  const brandToken = tokens.shift() || 'Imported';
  const brand = LEGACY_BRANDS.get(brandToken) || titleCase(brandToken);
  const model = titleCase(tokens.filter(token => !LEGACY_STOP_WORDS.has(token)).join(' ')) || titleCase(base);
  return { brand, model };
}

function modelUrls(id) {
  const encoded = encodeURIComponent(id);
  return {
    previewUrl: '/api/wheel-models/' + encoded + '/preview',
    modelUrl: '/api/wheel-models/' + encoded + '/model'
  };
}

async function listAllObjects(bucket) {
  const objects = [];
  let cursor;
  for (let pageNumber = 0; pageNumber < 10; pageNumber += 1) {
    const page = await bucket.list({ cursor, limit: 1000 });
    objects.push(...page.objects);
    if (!page.truncated || !page.cursor) break;
    cursor = page.cursor;
  }
  return objects;
}

async function readModelEntries(bucket) {
  const objects = await listAllObjects(bucket);
  const entries = [];
  const canonicalIds = new Set();

  for (const entry of objects.filter(object =>
    object.key.startsWith(PREFIX) && object.key.endsWith('/metadata.json'))) {
    const object = await bucket.get(entry.key);
    if (!object) continue;
    try {
      const metadata = await object.json();
      const folder = entry.key.slice(PREFIX.length, -'/metadata.json'.length);
      const segments = folder.split('/');
      if (segments.length !== 2 || !segments.every(safeSegment)) continue;

      const modelFile = typeof metadata.modelFile === 'string' ? metadata.modelFile : 'model.glb';
      const previewFile = typeof metadata.previewFile === 'string' ? metadata.previewFile : 'preview.webp';
      if (!safeSegment(modelFile) || !safeSegment(previewFile)) continue;

      const baseKey = PREFIX + folder + '/';
      const modelKey = baseKey + modelFile;
      if (!await bucket.head(modelKey)) continue;
      const previewKey = await bucket.head(baseKey + previewFile) ? baseKey + previewFile : null;
      const brand = String(metadata.brand || segments[0]).slice(0, 100);
      const model = String(metadata.model || segments[1]).slice(0, 120);
      if (!safeSegment(brand) || !safeSegment(model)) continue;

      const id = folder;
      canonicalIds.add(id);
      entries.push({
        id, brand, model,
        construction: String(metadata.construction || '').slice(0, 80),
        design: String(metadata.design || '').slice(0, 80),
        specs: metadata.specs && typeof metadata.specs === 'object' && !Array.isArray(metadata.specs) ? metadata.specs : {},
        ...modelUrls(id)
      });
      // Internal object keys are resolved again from the trusted metadata on asset requests.
      void previewKey;
    } catch {
      // Ignore malformed metadata and keep the rest of the catalogue available.
    }
  }

  // Backward compatibility for GLB files uploaded directly to the bucket root.
  // New uploads should use wheel-models/{brand}/{model}/metadata.json.
  for (const object of objects) {
    if (object.key.includes('/') || !/\.glb$/i.test(object.key)) continue;
    const { brand, model } = legacyLabels(object.key);
    if (!safeSegment(brand) || !safeSegment(model)) continue;
    const id = brand + '/' + model;
    if (canonicalIds.has(id) || entries.some(item => item.id === id)) continue;
    entries.push({
      id, brand, model,
      construction: 'Imported GLB',
      design: '',
      specs: {},
      ...modelUrls(id)
    });
  }

  return entries.sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model));
}

async function findModel(bucket, id) {
  const parts = id.split('/');
  if (parts.length !== 2 || !parts.every(safeSegment)) return null;

  const metadataKey = PREFIX + id + '/metadata.json';
  const object = await bucket.get(metadataKey);
  if (object) {
    try {
      const metadata = await object.json();
      const modelFile = typeof metadata.modelFile === 'string' ? metadata.modelFile : 'model.glb';
      const previewFile = typeof metadata.previewFile === 'string' ? metadata.previewFile : 'preview.webp';
      if (!safeSegment(modelFile) || !safeSegment(previewFile)) return null;
      const baseKey = PREFIX + id + '/';
      const modelKey = baseKey + modelFile;
      if (!await bucket.head(modelKey)) return null;
      const previewKey = await bucket.head(baseKey + previewFile) ? baseKey + previewFile : null;
      return { modelKey, previewKey, brand: String(metadata.brand || parts[0]), model: String(metadata.model || parts[1]) };
    } catch {
      return null;
    }
  }

  // Resolve a legacy root-level GLB by the same deterministic label used in the catalogue.
  const objects = await listAllObjects(bucket);
  const legacy = objects.find(item => {
    if (item.key.includes('/') || !/\.glb$/i.test(item.key)) return false;
    const labels = legacyLabels(item.key);
    return labels.brand === parts[0] && labels.model === parts[1];
  });
  if (!legacy) return null;
  return { modelKey: legacy.key, previewKey: null, brand: parts[0], model: parts[1] };
}

async function streamObject(bucket, key, contentType) {
  const object = await bucket.get(key);
  if (!object) return json({ error: 'Wheel model asset not found.' }, 404);
  const headers = new Headers({
    'content-type': contentType,
    'cache-control': 'public, max-age=86400, s-maxage=604800',
    'x-content-type-options': 'nosniff',
    'etag': object.httpEtag
  });
  if (object.size != null) headers.set('content-length', String(object.size));
  return new Response(object.body, { headers });
}

function fallbackPreview(brand, model) {
  const escape = value => String(value).replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[char]);
  const label = escape((brand + ' ' + model).slice(0, 56));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">' +
    '<rect width="640" height="480" fill="#eef0f2"/>' +
    '<circle cx="320" cy="220" r="154" fill="#25292d"/>' +
    '<circle cx="320" cy="220" r="130" fill="#b7bcc1"/>' +
    '<circle cx="320" cy="220" r="108" fill="#343a40"/>' +
    '<circle cx="320" cy="220" r="39" fill="#aeb4ba"/>' +
    '<circle cx="320" cy="220" r="18" fill="#343a40"/>' +
    '<g stroke="#d4d8dc" stroke-width="16" stroke-linecap="round">' +
    '<path d="M320 112V181 M320 259V328 M212 220H281 M359 220H428 M244 144L293 193 M347 247L396 296 M396 144L347 193 M293 247L244 296"/>' +
    '</g><text x="320" y="430" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" fill="#333">' +
    label + '</text></svg>';
  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=300',
      'x-content-type-options': 'nosniff'
    }
  });
}

export async function handleWheelModels(request, env) {
  if (!env.WHEEL_MODELS) return json({ error: 'Wheel model storage is not configured.' }, 503);
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ error: 'Method not allowed.' }, 405);
  }
  if (url.pathname === '/api/wheel-models' || url.pathname === '/api/wheel-models/') {
    try {
      const models = await readModelEntries(env.WHEEL_MODELS);
      return json({ models, count: models.length });
    } catch {
      return json({ error: 'Unable to read the wheel model catalogue.' }, 500);
    }
  }

  const match = url.pathname.match(/^\/api\/wheel-models\/([^/]+)\/(model|preview)$/);
  if (!match) return json({ error: 'Wheel model route not found.' }, 404);
  let id;
  try { id = decodeURIComponent(match[1]); } catch { return json({ error: 'Invalid model identifier.' }, 400); }

  try {
    const model = await findModel(env.WHEEL_MODELS, id);
    if (!model) return json({ error: 'Wheel model not found.' }, 404);
    if (match[2] === 'preview') {
      if (!model.previewKey) return fallbackPreview(model.brand, model.model);
      return streamObject(env.WHEEL_MODELS, model.previewKey, 'image/webp');
    }
    return streamObject(env.WHEEL_MODELS, model.modelKey, 'model/gltf-binary');
  } catch {
    return json({ error: 'Unable to read the wheel model from storage.' }, 500);
  }
}
