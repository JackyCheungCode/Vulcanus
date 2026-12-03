import { handleWheelModels } from './wheel-models.js';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function cleanString(value, maxLength = 2000) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

async function wheelSizeProxy(url, env) {
  if (!env.WHEELSIZE_API_KEY) {
    return json({
      error: 'Wheel Size API is not configured. Add WHEELSIZE_API_KEY as a Worker secret to enable live vehicle data.'
    }, 503);
  }

  const resource = url.pathname.replace(/^\/api\/wheel-size\//, '').replace(/\/$/, '');
  const allowed = new Set([
    'makes',
    'models',
    'years',
    'generations',
    'modifications',
    'search/by_model'
  ]);
  if (!allowed.has(resource)) return json({ error: 'Wheel Size endpoint is not allowed.' }, 404);

  const required = resource === 'models' ? ['make']
    : resource === 'years' ? ['make', 'model']
    : resource === 'modifications' ? ['make', 'model']
    : resource === 'search/by_model' ? ['make', 'model'] : [];
  const missing = required.filter(key => !url.searchParams.get(key));
  if (resource === 'search/by_model' &&
      !['year', 'generation', 'modification'].some(key => url.searchParams.get(key))) {
    missing.push('year, generation or modification');
  }
  if (missing.length) return json({ error: 'Missing required Wheel Size parameter(s): ' + missing.join(', ') + '.' }, 400);

  const upstreamUrl = new URL('https://api.wheel-size.com/v2/' + resource + '/');
  for (const key of ['make', 'model', 'year', 'generation', 'modification', 'region', 'offset', 'limit']) {
    const value = url.searchParams.get(key);
    if (value) upstreamUrl.searchParams.set(key, value);
  }
  upstreamUrl.searchParams.set('user_key', env.WHEELSIZE_API_KEY);

  try {
    const upstream = await fetch(upstreamUrl.toString(), {
      headers: { accept: 'application/json' }
    });
    const body = await upstream.text();
    if (!upstream.ok) {
      let details = {};
      try { details = body ? JSON.parse(body) : {}; } catch { details = { message: body.slice(0, 500) }; }
      const detail = details.detail ?? details.message ?? details.error ?? 'Wheel Size upstream request failed.';
      return json({
        error: typeof detail === 'string' ? detail : 'Wheel Size upstream request failed.',
        code: details.code ?? null,
        upstream_status: upstream.status
      }, upstream.status);
    }
    return new Response(body, {
      status: upstream.status,
      headers: {
        ...JSON_HEADERS,
        'cache-control': 'no-store'
      }
    });
  } catch {
    return json({ error: 'Unable to reach the Wheel Size service. Please try again.' }, 502);
  }
}


async function saveManufacturingInquiry(request, env) {
  if (!env.DB) return json({ error: 'Enquiry storage is not available. Please email contact@vulcanus.com.' }, 503);
  const raw = await request.text();
  if (raw.length > 12000) return json({ error: 'Enquiry is too large.' }, 413);
  let input;
  try { input = JSON.parse(raw); } catch { return json({ error: 'Invalid enquiry.' }, 400); }
  if (cleanString(input.website, 200)) return json({ success: true }, 200);
  const name = cleanString(input.name, 120);
  const email = cleanString(input.email, 254);
  const company = cleanString(input.company, 160);
  const specification = cleanString(input.specification, 1000);
  const message = cleanString(input.message, 4000);
  const quantity = Number(input.quantity);
  const sourcePage = cleanString(input.source_page, 180) || '/forged-wheel-manufacturing-process';
  if (!name || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99999) {
    return json({ error: 'Please provide a valid name, email and whole-number quantity.' }, 400);
  }
  if (!sourcePage.startsWith('/') || sourcePage.startsWith('//')) return json({ error: 'Invalid source page.' }, 400);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  try {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS manufacturing_inquiries (
      id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
      company TEXT, quantity INTEGER NOT NULL, specification TEXT, message TEXT, source_page TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new'
    )`).run();
    await env.DB.prepare(`INSERT INTO manufacturing_inquiries
      (id, created_at, name, email, company, quantity, specification, message, source_page, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`)
      .bind(id, createdAt, name, email, company, quantity, specification, message, sourcePage).run();
  } catch {
    return json({ error: 'We could not save your enquiry. Please email contact@vulcanus.com.' }, 500);
  }

  let emailSent = false;
  if (env.RESEND_API_KEY && env.ENQUIRY_NOTIFICATION_EMAIL) {
    try {
      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({
          from: env.ENQUIRY_FROM_EMAIL || 'Vulcanus Website <onboarding@resend.dev>',
          to: [env.ENQUIRY_NOTIFICATION_EMAIL],
          subject: 'New Vulcanus manufacturing enquiry',
          text: ['Name: ' + name, 'Email: ' + email, 'Company: ' + company, 'Quantity: ' + quantity,
            'Specification: ' + specification, 'Message: ' + message, 'Source: ' + sourcePage, 'ID: ' + id].join('\
')
        })
      });
      emailSent = mail.ok;
    } catch { emailSent = false; }
  }
  return json({ success: true, id, email_notification_sent: emailSent }, 201);
}

async function saveConfiguration(request, env) {
  if (!env.DB) return json({ error: 'Configuration storage is not available.' }, 503);

  const length = Number(request.headers.get('content-length') || 0);
  if (length > 40000) return json({ error: 'Configuration payload is too large.' }, 413);

  let input;
  try {
    const raw = await request.text();
    if (raw.length > 40000) return json({ error: 'Configuration payload is too large.' }, 413);
    input = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid JSON request.' }, 400);
  }

  const contact = input.contact || {};
  const quantity = Number(input.quantity);
  const email = cleanString(contact.email, 254);
  if (!cleanString(contact.name, 120) || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !cleanString(contact.country, 100) || input.consent !== true) {
    return json({ error: 'Valid contact details and explicit consent are required.' }, 400);
  }
  if (!Number.isInteger(quantity) || quantity < 4 || quantity > 999) {
    return json({ error: 'Quantity must be an integer between 4 and 999 wheels.' }, 400);
  }
  if (!input.wheel_specification || typeof input.wheel_specification !== 'object') {
    return json({ error: 'Wheel specification is required.' }, 400);
  }
  const wheel = input.wheel_specification;
  const requiredWheelFields = ['front-diameter','front-width','front-offset','rear-diameter','rear-width','rear-offset','pcd','centre-bore'];
  if (requiredWheelFields.some(field => !cleanString(String(wheel[field] ?? ''), 40))) {
    return json({ error: 'Required front/rear wheel dimensions, PCD and centre bore must be supplied.' }, 400);
  }
  const numericRules = [
    ['front-diameter', 14, 24], ['rear-diameter', 14, 24],
    ['front-width', 5, 15], ['rear-width', 5, 15],
    ['front-offset', -30, 80], ['rear-offset', -30, 80],
    ['centre-bore', 0.1, 200]
  ];
  for (const [field, min, max] of numericRules) {
    const value = Number(wheel[field]);
    if (!Number.isFinite(value) || value < min || value > max) {
      return json({ error: 'Invalid wheel specification: ' + field + ' must be between ' + min + ' and ' + max + '.' }, 400);
    }
  }
  if (wheel['load-rating'] && (!Number.isFinite(Number(wheel['load-rating'])) || Number(wheel['load-rating']) <= 0 || Number(wheel['load-rating']) > 10000)) {
    return json({ error: 'Load rating must be a positive value no greater than 10000 kg.' }, 400);
  }
  const fitmentSource = cleanString(input.fitment_source, 40) || 'manual';
  if (!['manual', 'wheel-size', 'wheel-size-modified'].includes(fitmentSource)) {
    return json({ error: 'Invalid fitment data source.' }, 400);
  }
  if (!cleanString(input.finish, 80) || !cleanString(input.colour, 80)) {
    return json({ error: 'Finish and colour selections are required.' }, 400);
  }
  if (String(input.finish).startsWith('Custom:') && !cleanString(String(input.finish).slice(7), 120)) {
    return json({ error: 'A custom surface treatment reference is required.' }, 400);
  }
  if (input.colour === 'Custom Colour' && !cleanString(input.custom_colour, 120)) {
    return json({ error: 'A custom colour reference is required.' }, 400);
  }

  const id = crypto.randomUUID();
  const stamp = new Date().toISOString();
  const datePart = stamp.slice(0, 10).replaceAll('-', '');
  const configurationNumber = 'VUL-' + datePart + '-' + crypto.randomUUID().slice(0, 6).toUpperCase();

  try {
    await env.DB.prepare(
      `INSERT INTO configurations (
        id, configuration_number, created_at, status, product_json, vehicle_json,
        wheel_specification_json, finish, colour, custom_colour, quantity,
        notes, contact_json, fitment_source, pricing_mode, consent_at, consent_version
      ) VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'quote', ?, 'contact-response-v1')`
    ).bind(
      id,
      configurationNumber,
      stamp,
      JSON.stringify(input.product || {}),
      JSON.stringify(input.vehicle || {}),
      JSON.stringify(input.wheel_specification),
      cleanString(input.finish, 80),
      cleanString(input.colour, 80),
      cleanString(input.custom_colour, 120),
      quantity,
      cleanString(input.notes, 5000),
      JSON.stringify({
        name: cleanString(contact.name, 120),
        email,
        phone: cleanString(contact.phone, 60),
        country: cleanString(contact.country, 100)
      }),
      fitmentSource,
      stamp
    ).run();

    return json({
      success: true,
      id,
      configuration_number: configurationNumber,
      created_at: stamp,
      status: 'submitted'
    }, 201);
  } catch {
    return json({ error: 'The configuration could not be saved. No submission was recorded; please retry.' }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/wheel-models' || url.pathname.startsWith('/api/wheel-models/')) {
      return handleWheelModels(request, env);
    }

    if (url.pathname.startsWith('/api/wheel-size/')) {
      if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
      return wheelSizeProxy(url, env);
    }

    if (url.pathname === '/api/inquiries') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
      return saveManufacturingInquiry(request, env);
    }

    if (url.pathname === '/api/configurations') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
      return saveConfiguration(request, env);
    }

    if (url.pathname.startsWith('/api/')) return json({ error: 'API route not found.' }, 404);
    return env.ASSETS.fetch(request);
  }
};
