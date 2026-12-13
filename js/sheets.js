// Isi dengan URL Web App Google Apps Script (berakhiran /exec). Kosong = mode demo.
export const API_URL = 'https://script.google.com/macros/s/AKfycbwU_Vl4pZEQXxsOR35lLIrfeh6k5Dje6VaimD6o1PJ0pmJPvy6MPe8UWKlqIfLYdp_9/exec';
const KEY = 'garuda.aspirasi.v1', TTL = 120000;
const DEMO = [
  { id: 'd1', nama: 'Rani', daerah: 'Pekanbaru, Riau', sila: 3, komentar: 'Beda suku, satu tujuan. Semoga kita makin saling jaga.', likes: 12 },
  { id: 'd2', nama: 'Yohanes', daerah: 'Kupang, NTT', sila: 5, komentar: 'Internet cepat sampai desa, itu keadilan yang nyata.', likes: 8 },
  { id: 'd3', nama: 'Dewi', daerah: 'Denpasar, Bali', sila: 2, komentar: 'Sopan di kolom komentar juga bagian dari beradab.', likes: 5 },
];
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const write = items => { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), items })); } catch {} };

// Stale-While-Revalidate: tampilkan cache dulu, lalu sinkronkan bila sudah > TTL.
export async function load(onData) {
  const c = read();
  onData(c ? c.items : DEMO);
  if (!API_URL || (c && Date.now() - c.t < TTL)) return;
  try {
    const r = await fetch(API_URL, { cache: 'no-store' });
    const j = await r.json();
    if (j.ok) { write(j.items); onData(j.items); }
  } catch (e) { console.warn('Sinkronisasi gagal, memakai cache.', e); }
}
const post = body => API_URL
  ? fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(r => r.json())
  : Promise.resolve({ ok: true });
export async function submit(entry, items) {
  const item = { ...entry, id: 'l' + Date.now(), likes: 0 };
  const next = [item, ...items]; write(next);           // optimistic
  post(entry).catch(() => {});
  return next;
}
export function like(id, items) {
  const next = items.map(i => i.id === id ? { ...i, likes: i.likes + 1 } : i); write(next);
  post({ action: 'like', id }).catch(() => {});
  return next;
}
