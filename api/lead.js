const REQUIRED_FIELDS = ['nome', 'email', 'whatsapp', 'empresa', 'plano'];

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
  }

  const webhookUrl = process.env.WEBHOOK_URL;
  const webhookSecret = process.env.WEBHOOK_SECRET;

  if (!webhookUrl || !webhookSecret) {
    console.error('Missing WEBHOOK_URL or WEBHOOK_SECRET environment variables');
    return sendJson(res, 500, { ok: false, error: 'Server configuration error' });
  }

  let body;
  try {
    body = await parseBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON payload' });
  }

  const missing = REQUIRED_FIELDS.filter((field) => {
    const val = body?.[field];
    return typeof val !== 'string' || !val.trim();
  });

  if (missing.length > 0) {
    return sendJson(res, 400, {
      ok: false,
      error: `Missing required fields: ${missing.join(', ')}`
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    return sendJson(res, 400, { ok: false, error: 'Invalid email address' });
  }

  const payload = {
    nome: body.nome.trim(),
    email: body.email.trim(),
    whatsapp: body.whatsapp.trim(),
    empresa: body.empresa.trim(),
    plano: body.plano.trim(),
    utm_source: typeof body.utm_source === 'string' ? body.utm_source.slice(0, 200) : '',
    utm_medium: typeof body.utm_medium === 'string' ? body.utm_medium.slice(0, 200) : '',
    utm_campaign: typeof body.utm_campaign === 'string' ? body.utm_campaign.slice(0, 200) : '',
    pagina: typeof body.pagina === 'string' ? body.pagina.slice(0, 500) : '',
    timestamp: typeof body.timestamp === 'string' ? body.timestamp : new Date().toISOString(),
    origem: typeof body.origem === 'string' ? body.origem : 'landing_page_b2b_alcateia'
  };

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': webhookSecret
      },
      body: JSON.stringify(payload)
    });

    if (!upstream.ok) {
      return sendJson(res, 502, {
        ok: false,
        error: `Upstream webhook responded with ${upstream.status}`
      });
    }

    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('Upstream webhook request failed:', err);
    return sendJson(res, 502, { ok: false, error: 'Failed to reach webhook' });
  }
}
