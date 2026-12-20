// Minimal LandBase API client for the demo seed (Node 20+, global fetch). Talks to the API directly (default http://localhost:5132).
import { randomUUID } from 'node:crypto';

export const API = process.env.LB_API || 'http://localhost:5132';
export const TENANT = process.env.LB_TENANT || 'DEMO';

export class ApiError extends Error {
  constructor(status, body, method, path) {
    super(`${method} ${path} -> ${status} ${body?.error?.code || ''} ${body?.error?.message || JSON.stringify(body)?.slice(0, 400)} ${body?.error?.details ? JSON.stringify(body.error.details).slice(0, 400) : ''}`);
    this.status = status; this.body = body; this.code = body?.error?.code;
  }
}

export class Session {
  constructor(user, password) { this.user = user; this.password = password; this.token = null; this.le = null; }
  async login(otp) {
    const r = await raw('POST', '/api/v1/auth/login', { tenantCode: TENANT, userName: this.user, password: this.password, otpCode: otp });
    this.token = r.data.accessToken; this.mustChange = r.data.mustChangePassword; return this;
  }
  async changePassword(newPassword) {
    const r = await this.post('/api/v1/auth/change-password', { currentPassword: this.password, newPassword });
    this.password = newPassword; this.token = r.accessToken; this.mustChange = false; return this;
  }
  async stepUp() { return this.post('/api/v1/security/step-up', { password: this.password }); }
  headers(extra = {}) {
    const h = { 'Content-Type': 'application/json', ...extra };
    if (this.token) h.Authorization = `Bearer ${this.token}`;
    if (this.le) h['X-Legal-Entity-Id'] = String(this.le);
    return h;
  }
  async req(method, path, body, { le, raw: rawOut } = {}) {
    const h = this.headers(method === 'POST' ? { 'Idempotency-Key': randomUUID() } : {});
    if (le !== undefined) { if (le === null) delete h['X-Legal-Entity-Id']; else h['X-Legal-Entity-Id'] = String(le); }
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(API + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
      const text = await res.text();
      let json; try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
      if (res.status === 401 && attempt === 0 && this.password) { await this.login(); h.Authorization = `Bearer ${this.token}`; continue; }
      if (res.status === 403 && json?.error?.code === 'STEP_UP_REQUIRED' && attempt < 2) { await this.stepUp(); continue; }
      if (res.status === 429 && attempt < 5) { await new Promise((r) => setTimeout(r, 3000)); continue; }
      if (!res.ok) throw new ApiError(res.status, json, method, path);
      return rawOut ? json : (json && 'data' in json ? json.data : json);
    }
  }
  /** multipart upload to /api/v1/doc/documents */
  async upload(fields, fileName, bytes, mime = 'application/pdf', retried = false) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) if (v != null) fd.append(k, String(v));
    fd.append('file', new Blob([bytes], { type: mime }), fileName);
    const h = this.headers({ 'Idempotency-Key': randomUUID() }); delete h['Content-Type'];
    const res = await fetch(API + '/api/v1/doc/documents', { method: 'POST', headers: h, body: fd });
    const json = await res.json().catch(() => null);
    if (res.status === 403 && json?.error?.code === 'STEP_UP_REQUIRED') { await this.stepUp(); return this.upload(fields, fileName, bytes, mime, retried); }
    if (res.status === 401 && !retried && this.password) { await this.login(); return this.upload(fields, fileName, bytes, mime, true); }
    if (!res.ok) throw new ApiError(res.status, json, 'POST', '/api/v1/doc/documents');
    return json.data;
  }
  get(p, o) { return this.req('GET', p, undefined, o); }
  post(p, b = {}, o) { return this.req('POST', p, b, o); }
  put(p, b = {}, o) { return this.req('PUT', p, b, o); }
  patch(p, b = {}, o) { return this.req('PATCH', p, b, o); }
  del(p, o) { return this.req('DELETE', p, undefined, o); }
}

async function raw(method, path, body) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json, method, path);
  return json;
}

/** Runs fn, logs and swallows errors so a re-run continues past already-done / blocked steps. */
export async function tryDo(label, fn) {
  try { return await fn(); } catch (e) { console.warn(`  ! ${label}: ${e.message}`); return undefined; }
}
