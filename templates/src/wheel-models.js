const PREFIX = 'wheel-models/';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'public, max-age=60, s-maxage=300',
  'x-content-type-options': 'nosniff'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function safeSegment(value) {
  return /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,79}$/.test(value) && value !== '.' && value !== '..';
}

async function readModelEntries(bucket) {
  const entries = [];
  let cursor;
  do {
    const page = await bucket.list({ prefix: PREFIX, cursor, limit: 1000 });
    entries.push(...page.objects.filter(object => object.key.endsWith('/metadata.json')));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  const models = [];
  for (const entry of entries) {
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
      models.push({
        id: folder,
        brand: String(metadata.brand || segments[0]).slice(0, 100),
        model: String(metadata.model || segments[1]).slice(0, 120),
        construction: String(metadata.construction || '').slice(0, 80),
        design: String(metadata.design || '').slice(0, 80),
        specs: metadata.specs && typeof metadata.specs === 'object' ? metadata.specs : {},
        previewUrl: '/api/wheel-models/' + encodeURIComponent(folder) + '/preview',
        modelUrl: '/api/wheel-models/' + encodeURIComponent(folder) + '/model',
        modelKey: PREFIX + folder + '/' + modelFile,
        previewKey: PREFIX + folder + '/' + previewFile
      });
    } catch {
      // Ignore malformed metadata and keep the rest of the catalogue available.
    }
  }
  return models.sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model));
}

async function findModel(bucket, id) {
  const parts = id.split('/');
  if (parts.length !== 2 || !parts.every(safeSegment)) return null;
  const metadataKey = PREFIX + id + '/metadata.json';
  const object = await bucket.get(metadataKey);
  if (!object) return null;
  try {
    const metadata = await object.json();
    const modelFile = typeof metadata.modelFile === 'string' ? metadata.modelFile : 'model.glb';
    const previewFile = typeof metadata.previewFile === 'string' ? metadata.previewFile : 'preview.webp';
    if (!safeSegment(modelFile) || !safeSegment(previewFile)) return null;
    return { modelKey: PREFIX + id + '/' + modelFile, previewKey: PREFIX + id + '/' + previewFile };
  } catch {
    return null;
  }
}

async function streamObject(bucket, key, contentType) {
  const object = await bucket.get(key);
  if (!object) return json({ error: 'Wheel model asset not found.' }, 404);
  const headers = new Headers({
    'content-type': contentType,
    'cache-control': 'public, max-age=86400, s-maxage=604800, immutable',
    'x-content-type-options': 'nosniff',
    'etag': object.httpEtag
  });
  if (object.size != null) headers.set('content-length', String(object.size));
  return new Response(object.body, { headers });
}

export async function handleWheelModels(request, env) {
  if (!env.WHEEL_MODELS) return json({ error: 'Wheel model storage is not configured.' }, 503);
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ error: 'Method not allowed.' }, 405);
  }
  if (url.pathname === '/api/wheel-models') {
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
  const model = await findModel(env.WHEEL_MODELS, id);
  if (!model) return json({ error: 'Wheel model not found.' }, 404);
  const isPreview = match[2] === 'preview';
  return streamObject(env.WHEEL_MODELS, isPreview ? model.previewKey : model.modelKey,
    isPreview ? 'image/webp' : 'model/gltf-binary');
}
