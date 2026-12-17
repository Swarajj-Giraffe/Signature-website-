/**
 * Sample request endpoint (Vercel function). Validates, then forwards the lead as JSON to LEAD_WEBHOOK_URL
 * (for example a Google Apps Script that writes to a Sheet and emails sales). Works with and without JS:
 * a normal form post gets a 303 redirect; fetch() gets JSON.
 */
import type { APIRoute } from 'astro';
import { validate } from '../../data/form';
import { products } from '../../data/products';

export const prerender = false;
const known = products.map((p) => p.slug);

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  let input: Record<string, unknown> = {};
  try {
    if ((request.headers.get('content-type') ?? '').includes('application/json')) input = await request.json();
    else {
      const fd = await request.formData();
      input = Object.fromEntries([...fd.keys()].map((k) => [k, k === 'products' ? fd.getAll(k) : fd.get(k)]));
    }
  } catch {
    return reply(400, { ok: false, errors: { form: 'Could not read the form.' } });
  }

  if (String(input.website ?? '')) return wantsJson ? reply(200, { ok: true }) : redirect('/request-a-sample/thanks/', 303); // honeypot

  const { lead, errors } = validate(input, known);
  if (!lead) return wantsJson ? reply(422, { ok: false, errors }) : redirect('/request-a-sample/?error=1', 303);

  const hook = import.meta.env.LEAD_WEBHOOK_URL ?? process.env.LEAD_WEBHOOK_URL;
  if (!hook) {
    if (import.meta.env.DEV) { console.info('[lead:dev]', lead); return wantsJson ? reply(200, { ok: true }) : redirect('/request-a-sample/thanks/', 303); }
    console.error('LEAD_WEBHOOK_URL is not set: lead not delivered');
    return reply(503, { ok: false });
  }
  try {
    const r = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...lead, source: 'signaturefoods.co.in/request-a-sample', received_at: new Date().toISOString() }) });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
  } catch (e) {
    console.error('lead webhook failed', e);
    return wantsJson ? reply(502, { ok: false }) : redirect('/request-a-sample/?error=1', 303);
  }
  return wantsJson ? reply(200, { ok: true }) : redirect('/request-a-sample/thanks/', 303);
};

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
