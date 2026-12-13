import { initHero } from './hero.js';
import { load, submit, like } from './sheets.js';

const SILA = [
  { n: 'Ketuhanan Yang Maha Esa', makna: 'Setiap warga bebas beribadah menurut keyakinannya dan saling menghormati.', digital: 'Tidak menyebar ujaran kebencian berbau agama di media sosial.', svg: '<polygon points="32,6 39,25 59,25 43,37 49,56 32,44 15,56 21,37 5,25 25,25"/>' },
  { n: 'Kemanusiaan yang Adil dan Beradab', makna: 'Memperlakukan sesama manusia setara, dengan empati dan sopan santun.', digital: 'Melawan perundungan siber dan menjaga tutur kata di kolom komentar.', svg: '<rect x="6" y="22" width="30" height="20" rx="10" fill="none" stroke-width="5"/><rect x="28" y="22" width="30" height="20" rx="10" fill="none" stroke-width="5"/>' },
  { n: 'Persatuan Indonesia', makna: 'Berbeda suku, bahasa, dan budaya, tetapi satu bangsa: Bhinneka Tunggal Ika.', digital: 'Memeriksa fakta sebelum membagikan, supaya hoaks tidak memecah kita.', svg: '<circle cx="32" cy="24" r="17"/><circle cx="20" cy="30" r="12"/><circle cx="44" cy="30" r="12"/><rect x="29" y="38" width="6" height="20"/>' },
  { n: 'Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan', makna: 'Keputusan bersama diambil lewat musyawarah yang mengutamakan akal sehat.', digital: 'Berdiskusi sehat, ikut konsultasi publik, dan menghargai beda pendapat.', svg: '<path d="M8 14c8 6 12 8 24 8s16-2 24-8c-2 14-8 20-14 22v8H22v-8C16 34 10 28 8 14z"/>' },
  { n: 'Keadilan Sosial bagi Seluruh Rakyat Indonesia', makna: 'Kesejahteraan dan kesempatan yang merata dari Sabang sampai Merauke.', digital: 'Mendorong akses internet merata dan membeli dari UMKM lokal.', svg: '<path d="M32 58V14" stroke-width="3" fill="none"/><ellipse cx="22" cy="20" rx="6" ry="11" transform="rotate(-25 22 20)"/><ellipse cx="42" cy="20" rx="6" ry="11" transform="rotate(25 42 20)"/><ellipse cx="21" cy="38" rx="6" ry="11" transform="rotate(-25 21 38)"/><ellipse cx="43" cy="38" rx="6" ry="11" transform="rotate(25 43 38)"/>' },
];
const TIMELINE = [
  ['1 Juni 1945', 'Soekarno menyampaikan pidato tentang dasar negara di sidang BPUPKI dan menyebutnya Pancasila.'],
  ['22 Juni 1945', 'Panitia Sembilan menyepakati rumusan Piagam Jakarta.'],
  ['17 Agustus 1945', 'Soekarno dan Hatta memproklamasikan kemerdekaan Indonesia.'],
  ['18 Agustus 1945', 'PPKI mengesahkan UUD 1945 dengan rumusan final Pancasila di Pembukaannya.'],
];
const TEAM = [ // Ubah peran, bio, dan tautan di sini.
  { nama: 'Faozan', peran: 'Frontend & WebGL', bio: 'Merangkai kode menjadi cahaya yang bercerita tentang Indonesia.', link: '#' },
  { nama: 'Mutia', peran: 'Riset & Konten Pancasila', bio: 'Memastikan setiap kalimat setia pada sejarah dan maknanya.', link: '#' },
  { nama: 'Shafiqa', peran: 'Desain UI & Aksesibilitas', bio: 'Percaya desain yang baik bisa dinikmati semua orang.', link: '#' },
];
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// Kartu sila
SILA.forEach((s, i) => {
  const c = el('article', 'card sila'); c.tabIndex = 0;
  c.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" fill="currentColor" stroke="currentColor">${s.svg}</svg>`);
  c.append(el('h3', '', `Sila ke-${i + 1}`), el('p', 'sila-name', s.n), el('p', '', s.makna), el('p', 'digital', 'Di era digital: ' + s.digital));
  $('#sila-grid').append(c);
  $('#f-sila').append(new Option(`${i + 1}. ${s.n.split(' ').slice(0, 3).join(' ')}…`, i + 1));
});
// Linimasa & tim
TIMELINE.forEach(([d, t]) => { const li = el('li'); li.append(el('time', '', d), el('p', '', t)); $('#timeline').append(li); });
TEAM.forEach(m => {
  const c = el('article', 'card glass team');
  const a = el('a', 'btn ghost', 'GitHub'); a.href = m.link; a.target = '_blank'; a.rel = 'noopener';
  c.append(el('div', 'avatar', m.nama[0]), el('h3', '', m.nama), el('p', 'role', m.peran), el('p', '', m.bio), a);
  $('#team-grid').append(c);
});

// Dinding aspirasi
let items = [];
function render(list) {
  items = list;
  const wall = $('#wall'); wall.replaceChildren();
  list.slice(0, 30).forEach(it => {
    const c = el('article', 'card note');
    const btn = el('button', 'like', `♥ ${it.likes}`); btn.type = 'button'; btn.setAttribute('aria-label', `Dukung aspirasi dari ${it.nama}`);
    btn.onclick = () => render(like(it.id, items));
    c.append(el('p', 'msg', it.komentar), el('p', 'by', `${it.nama} · ${it.daerah} · Sila ${it.sila}`), btn);
    wall.append(c);
  });
  const cnt = [0, 0, 0, 0, 0]; list.forEach(i => cnt[i.sila - 1]++);
  const max = Math.max(1, ...cnt), box = $('#stats'); box.replaceChildren();
  cnt.forEach((n, i) => {
    const row = el('div', 'bar'); const fill = el('span'); fill.style.width = (n / max * 100) + '%';
    const track = el('div', 'track'); track.append(fill);
    row.append(el('b', '', `Sila ${i + 1}`), track, el('i', '', String(n))); box.append(row);
  });
}
load(render);

$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, msg = $('#form-msg');
  if (f.website.value) return; // honeypot
  const last = +localStorage.getItem('garuda.last') || 0;
  if (Date.now() - last < 30000) { msg.textContent = 'Tunggu 30 detik sebelum mengirim lagi.'; return; }
  const entry = { nama: f.nama.value.trim(), daerah: f.daerah.value.trim(), sila: +f.sila.value, komentar: f.komentar.value.trim() };
  if (!entry.nama || !entry.komentar) { msg.textContent = 'Nama dan aspirasi wajib diisi.'; return; }
  render(await submit({ ...entry, website: '' }, items));
  localStorage.setItem('garuda.last', Date.now()); f.reset(); msg.textContent = 'Aspirasi terkirim. Terima kasih!';
});
initHero($('#hero-canvas'));
