// Shared helpers for the LandBase demo seed: sessions per demo user, persisted id state, date helpers, fictional name generators.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Session, tryDo, ApiError } from './lb-client.mjs';

export { tryDo, ApiError };

export const STATE_FILE = process.env.LB_STATE || path.join(os.tmpdir(), 'landbase-demo-seed-state.json');
export const state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) : {};
export const save = () => fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 1));

const need = (k) => { const v = process.env[k]; if (!v) { console.error(`Set ${k}.`); process.exit(1); } return v; };
export const PW = {
  admin: () => need('LB_ADMIN_PASSWORD'),
  admin2: () => need('LB_ADMIN2_PASSWORD'),
  user: () => need('LB_USER_PASSWORD'),            // final password of every demo staff account
  initial: () => need('LB_USER_INITIAL_PASSWORD'), // initial password given at creation (must be changed at first sign-in)
};

const sessions = {};
/** Signed-in session of a demo user (changes the initial password at first sign-in). */
export async function as(user, le) {
  let s = sessions[user];
  if (!s) {
    const pw = user === 'admin' ? PW.admin() : user === 'admin2' ? PW.admin2() : PW.user();
    s = new Session(user, pw);
    try { await s.login(); }
    catch (e) {
      if (user === 'admin' || user === 'admin2' || e.code !== 'AUTH_INVALID_CREDENTIALS') throw e;
      s = new Session(user, PW.initial()); await s.login(); await s.changePassword(PW.user());
    }
    if (s.mustChange) throw new Error(`${user} must change password`);
    sessions[user] = s;
  }
  s.le = le === undefined ? (state.le?.dev ?? null) : le;
  return s;
}

// ---------------------------------------------------------------- dates
export const TODAY = new Date(process.env.LB_TODAY || new Date().toISOString().slice(0, 10));
export const day = (offset) => { const d = new Date(TODAY); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); };
export const month = (offset, dom = 1) => { const d = new Date(Date.UTC(TODAY.getUTCFullYear(), TODAY.getUTCMonth() + offset, dom)); return d.toISOString().slice(0, 10); };

// ---------------------------------------------------------------- deterministic random
let seed = 20261220;
export const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
export const pick = (a) => a[Math.floor(rnd() * a.length)];
export const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
export const round = (v, step) => Math.round(v / step) * step;

// ---------------------------------------------------------------- fictional people (no real persons; phones 09xx xxx 0xx, example.com e-mails)
const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Trịnh', 'Đinh', 'Mai', 'Tạ'];
const DEM_M = ['Văn', 'Minh', 'Quốc', 'Đức', 'Hoàng', 'Thanh', 'Gia', 'Trung', 'Hữu', 'Công', 'Anh', 'Tuấn'];
const DEM_F = ['Thị', 'Ngọc', 'Thu', 'Thanh', 'Bảo', 'Phương', 'Hoài', 'Kim', 'Mỹ', 'Diệu', 'Khánh', 'Minh'];
const TEN_M = ['An', 'Bình', 'Cường', 'Dũng', 'Hải', 'Hiếu', 'Khang', 'Khoa', 'Long', 'Nam', 'Phong', 'Quân', 'Sơn', 'Tài', 'Thắng', 'Toàn', 'Trí', 'Tùng', 'Việt', 'Vinh'];
const TEN_F = ['Anh', 'Châu', 'Chi', 'Dung', 'Giang', 'Hà', 'Hạnh', 'Hương', 'Lan', 'Linh', 'Mai', 'My', 'Ngân', 'Nhi', 'Oanh', 'Phương', 'Thảo', 'Trang', 'Uyên', 'Vy'];
const strip = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
export function person(i) {
  const female = i % 2 === 1;
  const ho = HO[(i * 7) % HO.length], dem = (female ? DEM_F : DEM_M)[(i * 5) % 12], ten = (female ? TEN_F : TEN_M)[(i * 3 + Math.floor(i / 20)) % 20];
  const fullName = `${ho} ${dem} ${ten}`;
  const phone = `09${String(10 + (i * 37) % 89).padStart(2, '0')}${String(100 + (i * 53) % 899).padStart(3, '0')}0${String(10 + i % 89).padStart(2, '0')}`;
  const email = `${strip(ten).toLowerCase()}.${strip(ho).toLowerCase()}${i}@example.com`;
  const dob = `${1965 + (i * 11) % 32}-${String(1 + i % 12).padStart(2, '0')}-${String(1 + (i * 7) % 28).padStart(2, '0')}`;
  const idNo = `0${String(1 + i % 96).padStart(2, '0')}${female ? 1 : 0}${String(80 + (i % 19)).padStart(2, '0')}${String(100000 + i * 7919).slice(-6)}`;
  return { fullName, phone, email, dob, gender: female ? 'FEMALE' : 'MALE', idNo };
}

export function log(...a) { console.log(...a); }

/** Approves every pending workflow task of the given document type(s) in the inboxes of the given users (four-eyes: never the author). */
export async function approveAll(users, docTypes, comment = 'Đồng ý.', onlyDocumentId = null) {
  const types = Array.isArray(docTypes) ? docTypes : [docTypes];
  let n = 0;
  for (let round = 0; round < 4; round++) {
    let acted = 0;
    for (const u of users) {
      const s = await as(u);
      for (const dt of types) {
        const r = await s.get(`/api/v1/wf/tasks?box=inbox&documentType=${dt}&pageSize=200`, { le: null });
        for (const t of r.items ?? r) {
          if (onlyDocumentId != null && Number(t.documentId) !== Number(onlyDocumentId)) continue;
          const ok = await tryDo(`${u} approve ${dt} #${t.documentId}`, () => s.post(`/api/v1/wf/tasks/${t.taskId}/act`, { action: 'APPROVE', comment }, { le: null }));
          if (ok) { acted++; n++; }
        }
      }
    }
    if (!acted) break;
  }
  return n;
}

/** A small valid one-page PDF ("bản mẫu" scan placeholder) – ASCII text only, marked as demo. */
export function demoPdf(title) {
  const ascii = strip(title).replace(/[()\\]/g, ' ').slice(0, 80);
  const content = `BT /F1 18 Tf 60 760 Td (${ascii}) Tj 0 -30 Td /F1 12 Tf (BAN MAU - DU LIEU TRINH DIEN / DEMO DOCUMENT) Tj ET`;
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

// ---------------------------------------------------------------- simulated business date (libfaketime offset file, see README in seed-landbase-demo.mjs)
// The API is started with LD_PRELOAD=libfaketime and FAKETIME_TIMESTAMP_FILE=$LB_FAKETIME_FILE. Writing an offset there moves the API clock, so
// a deposit, a contract signature or a receipt is recorded on a past business date with every rule applied as on that day. Unset = real time only.
const FT = process.env.LB_FAKETIME_FILE;
let clockKey = null;
export async function at(date, hour = 9, minute = 0) {
  if (!FT) return;
  const key = `${date} ${hour}:${minute}`;
  if (key === clockKey) return;
  const target = Date.parse(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+07:00`);
  const off = Math.round((target - Date.now()) / 1000);
  fs.writeFileSync(FT, off >= 0 ? `+${off}s\n` : `${off}s\n`);
  clockKey = key;
  await new Promise((r) => setTimeout(r, 1300));
}
export async function realTime() { if (!FT) return; fs.writeFileSync(FT, '+0\n'); clockKey = null; await new Promise((r) => setTimeout(r, 1300)); }
