'use strict';
/* SOUND ARCHIVE — phone player screen. Talks to the phone through window.SA (see Web.java), and to the PC through /pc/… */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const SA = window.SA;

/* ---------- icons ---------- */
const P = {
  pic: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m4.5 17.5 4.6-4.4 3.4 3.1 3-2.7 4.3 4"/>',
  mon: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/>',
  spk: '<path d="M4 9.5v5h3.5L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
  homeK: '<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><circle cx="12" cy="12.4" r="1.7"/><path d="M12 14.1v2.9"/>',
  home: '<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
  folder: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/>',
  grip: '<path d="M5 9.500h14M5 14.500h14"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  have: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.5 12.3 3 3 6-6.4" stroke="#12151F" stroke-width="2.4"/>',
  off: '<path d="M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.5 4.5 0 0 0 7 18.500zM4 4l16 17"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  rank: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0z"/>',
  shuffle: '<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h2a4 4 0 0 0 3.3-1.7l5.4-7.6A4 4 0 0 1 16 7h6M2 6h2a4 4 0 0 1 3.3 1.7l.4.5M22 18h-6a4 4 0 0 1-3.3-1.8l-.4-.4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z"/>',
  next: '<path d="M5 5v14l10-7zM18 5v14"/>',
  prev: '<path d="M19 5v14L9 12zM6 5v14"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
  note: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  cloud: '<path d="M17.5 19H8a5 5 0 1 1 1.2-9.86A6 6 0 0 1 20.5 11a4 4 0 0 1-3 8z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lyrsync: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.200 2"/>',
  dig: '<path d="M3 5h4v4H3zM3 15h4v4H3zM7 7h4v10H7M11 12h5M16 10h5v4h-5z"/>',
  queue: '<path d="M4 6h12M4 11h12M4 16h7"/><path d="M15 14.500v6l5-3z" fill="currentColor"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  listadd: '<path d="M4 6h15M4 11h9M4 16h7M17 12v8M13 16h8"/>',
  bt: '<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9"/>',
  man: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.500" y="14" width="4" height="6" rx="1.500"/><rect x="16.500" y="14" width="4" height="6" rx="1.500"/>',
  lyrics: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  album: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  nx: '<path fill="currentColor" fill-rule="evenodd" d="M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4zM6.9 10.6h10.2v2.8H6.9z"/>',
  cloud: '<path d="M7 18.5a4.3 4.3 0 0 1-.5-8.6 5.8 5.8 0 0 1 11.2 1.3 3.7 3.7 0 0 1-.4 7.3z"/>',
  sortD: '<path d="M7 5v14M3.500 15.500 7 19l3.500-3.500M13 6.500h8M13 12h6M13 17.500h4"/>', sortU: '<path d="M7 19V5M3.500 8.500 7 5l3.500 3.500M13 6.500h8M13 12h6M13 17.500h4"/>',
  sPc: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>', sPlay: '<path d="M4 12h3l2.5-6 4 12 2.500-6h4"/>', sData: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19.500h14"/>',
  sPhone: '<path d="M3.500 6.500h6l2 2.500h9v9.500h-17z"/>', sSync: '<path d="M19.500 8.500A8 8 0 0 0 5 7.500M4.500 4v4h4M4.500 15.500A8 8 0 0 0 19 16.500M19.500 20v-4h-4"/>', sLook: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M12 7h7M12 12h8.500M12 17h7"/>', sApp: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.1"/>',
  star: '<path d="M11.5 2.9a.55.55 0 0 1 1 0l2.3 4.6a2 2 0 0 0 1.5 1.1l5.1.8a.55.55 0 0 1 .3.95l-3.7 3.6a2 2 0 0 0-.6 1.8l.9 5.1a.55.55 0 0 1-.8.6l-4.6-2.4a2 2 0 0 0-1.8 0l-4.6 2.4a.55.55 0 0 1-.8-.6l.9-5.1a2 2 0 0 0-.6-1.8L1.8 10.4a.55.55 0 0 1 .3-.95l5.1-.8a2 2 0 0 0 1.5-1.1z"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${P[n]}</svg>`;
const FILL = new Set(['play', 'pause', 'next', 'prev']);
const icf = n => ic(n, FILL.has(n) ? 'f' : '');

/* ---------- small helpers ---------- */
// asking the phone takes a while each time, so what it said is kept (only this page writes these)
const prefs = new Map();
let dataN = 0;   // goes up whenever the library, the ratings or the songs on the phone change
const pref = (k, d) => { try{ if (!prefs.has(k)) prefs.set(k, SA ? SA.get(k) : localStorage.getItem('sa.' + k)); const v = prefs.get(k); return v == null ? d : JSON.parse(v); }catch{ return d; } };
const setPref = (k, v) => { try{ const s = JSON.stringify(v); prefs.set(k, s); SA ? SA.set(k, s) : localStorage.setItem('sa.' + k, s); }catch{} };
const dayKey = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const fmt = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const normed = new Map(), norm = s => { let x = normed.get(s); if (x == null){ x = plain(s); if (normed.size > 60000) normed.clear(); normed.set(s, x); } return x; };
const plain = s => String(s || '').toLowerCase().normalize('NFKC').replace(/[\s\-_.·,'"!?()\[\]【】「」『』~〜]/g, '');
let toastT = 0;
function toast(msg, ms = 2600){ const t = $('#toast'); t.textContent = msg; t.classList.remove('bye'); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.classList.add('bye'); toastT = setTimeout(() => { t.hidden = true; t.classList.remove('bye'); }, 170); }, ms); }

// slow work on the phone: SA.run(id, what, arg) answers through SA_done
const calls = new Map(); let callN = 0;
function run(what, arg){
  if (!SA) return Promise.reject(new Error('폰 앱 안에서만 돼요'));
  return new Promise((ok, no) => { const id = 'c' + (++callN); calls.set(id, {ok, no}); SA.run(id, what, arg == null ? '' : typeof arg === 'string' ? arg : JSON.stringify(arg)); });
}
window.SA_done = (id, good, res) => { const c = calls.get(id); if (!c) return; calls.delete(id); good ? c.ok(res) : c.no(new Error(String(res))); };
const evs = {};
window.SA_ev = (name, data) => { (evs[name] || []).forEach(f => f(data)); };
const onEv = (name, f) => (evs[name] ||= []).push(f);
let kbIn = [24, 16, 0], fullH = innerHeight;
window.SA_insets = (top, bottom, kb) => { kbIn = [top, bottom, kb]; const r = document.documentElement; r.style.setProperty('--st', Math.max(top, 8) + 'px'); r.style.setProperty('--sb', Math.max(bottom, 6) + 'px'); r.classList.toggle('kb', kb > 0); kbSpace(); };
// how much of the page the keyboard covers (nothing when the page itself was made shorter for it)
function kbSpace(){ fullH = Math.max(fullH, innerHeight); const [, bottom, kb] = kbIn; document.documentElement.style.setProperty('--kb', (kb > 0 ? Math.max(0, kb - bottom - (fullH - innerHeight)) : 0) + 'px'); }
addEventListener('resize', kbSpace);
let infoNow = null;   // good for one drawing of the screen, which may ask many times
function info(){ try{ if (SA){ if (!infoNow){ infoNow = JSON.parse(SA.info()); queueMicrotask(() => { infoNow = null; }); } return {...infoNow}; } return {configured: true, host: 'test', pc: 'TEST-PC', version: 0, pa: false, storage: true, notif: true, metered: false, wifiOnly: true, warnData: true, ahead: true, gapless: true, xfade: 0, xfadeAlbum: false, autoSync: false, pending: 0}; }catch{ return {}; } }

/* ---------- the library ---------- */
let listN = 0;   // goes up when the lists of albums may look different
let lib = null, libFrom = '', libWhy = '', tracks = new Map(), albumsByKey = new Map(), tree = null, local = new Set(), libLoading = false;
const coverUrl = a => a ? `/cover?k=${encodeURIComponent(a.k)}&v=${encodeURIComponent(a.cv || '')}` : '';
// small covers for the lists: 1 for the rows, 2 for tiles
const cvHtml = (a, cls = '', s = 1) => `<span class="cv ${cls}">${a ? `<img src="${coverUrl(a)}&s=${s}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;
const fileTitle = k => k.slice(k.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '').replace(/^\s*(\d{1,2}[-.]\s*)?\d{1,3}\s*[.\-_)]?\s+/, '');

function buildLib(j){ dataN++; listN++;
  lib = j; tracks = new Map(); albumsByKey = new Map();
  for (const a of lib.albums){
    a.path = a.k ? a.k.split('/') : [];
    a.tracks = a.f.map(([k, t, ar, no, disc, dur]) => ({k, t: t || fileTitle(k), ar: ar || a.ar, no, disc, dur, a}));
    a.tracks.forEach(t => tracks.set(t.k, t));
    albumsByKey.set(a.k, a);
  }
  setLocal();
  // the folders, built from the album paths: a folder holds sub-folders and the albums right in it
  tree = {name: lib.root || '음악', path: [], kids: new Map(), albums: []};
  for (const a of lib.albums){
    let n = tree;
    const p = a.l ? a.path : a.path.slice(0, -1);
    for (const part of p){ if (!n.kids.has(part)) n.kids.set(part, {name: part, path: [...n.path, part], kids: new Map(), albums: [], up: n}); n = n.kids.get(part); }
    if (a.l) n.loose = a; else n.albums.push(a);
  }
  applyPending();
}
function nodeAt(path){ let n = tree; for (const p of path){ n = n?.kids.get(p); if (!n) return null; } return n; }
function allAlbums(n, out = []){ out.push(...n.albums); if (n.loose) out.push(n.loose); for (const c of n.kids.values()) allAlbums(c, out); return out; }
const nodeCover = n => { const a = allAlbums(n).find(x => !x.l) || allAlbums(n)[0]; return a; };
const rating = k => lib?.rt[k] || 0;
const albumRating = k => lib?.ra[k] || 0;
const isEx = k => exSet.has(k);
// karaoke tracks and short versions the PC leaves out of what is suggested (its settings, 추천 곡)
let rxOf = null, rxSet = new Set(); const isOut = k => { if (rxOf !== lib?.rx){ rxOf = lib?.rx; rxSet = new Set(rxOf || []); } return rxSet.has(k); };
let exSet = new Set();

let pendingOps = [];
const canEdit = () => lib?.ver >= 2;   // the PC app is new enough to take these changes (1.38.0)
function putNextTo(keys, k, ref, after){
  const from = keys.indexOf(k); if (from < 0 || k === ref || !keys.includes(ref)) return;
  keys.splice(from, 1); keys.splice(keys.indexOf(ref) + (after ? 1 : 0), 0, k);
}
// the songs / albums with stars, best first; the same stars keep the order made on the PC or here
function ratedKeys(al){
  const bag = al ? lib.ra : lib.rt, pos = new Map(((al ? lib.aord : lib.ord) || []).map((k, n) => [k, n]));
  const out = Object.keys(bag).filter(k => bag[k] > 0 && (al ? albumsByKey.has(k) && !albumsByKey.get(k).l : tracks.has(k) && !isEx(k)));
  return out.sort((x, y) => bag[y] - bag[x] || (pos.get(x) ?? 1e9) - (pos.get(y) ?? 1e9) || x.localeCompare(y, 'ja', {numeric: true, sensitivity: 'base'}));
}
function applyOp(o){ dataN++; libKey = '';
  const L = id => lib.lists.find(x => x.id === id || x.tmp && id === 'tmp:' + x.tmp);
  if (o.t === 'order'){ const keys = ratedKeys(o.a); putNextTo(keys, o.k, o.ref, o.after); if (o.a) lib.aord = keys; else lib.ord = keys; return; }
  if (o.t === 'listMove'){ const l = L(o.id); if (l) putNextTo(l.items, o.k, o.ref, o.after); return; }
  if (o.t === 'listCut'){ const l = L(o.id), n = l ? l.items.indexOf(o.k) : -1; if (n >= 0) l.items.splice(n, 1); return; }
  if (o.t === 'listDel'){ const l = L(o.id); if (l) lib.lists = lib.lists.filter(x => x !== l); return; }
  if (o.t === 'listName'){ const l = L(o.id); if (l) l.name = o.name; return; }
  if (o.t === 'ex'){ o.v ? exSet.add(o.k) : exSet.delete(o.k); return; }
  if (o.t === 'rate'){ const bag = o.a ? lib.ra : lib.rt; if (o.v) bag[o.k] = o.v; else delete bag[o.k]; }
  else if (o.t === 'play'){ const d = lib.days[o.day] ||= {}; d[o.k] = (d[o.k] || 0) + (o.n || 1); lib.total[o.k] = (lib.total[o.k] || 0) + (o.n || 1); }
  else if (o.t === 'digWin'){ lib.wins ||= []; if (!lib.wins.some(w => w.k === o.k && Date.parse(w.at) === o.at)) lib.wins.unshift({k: o.k, title: o.title, artist: o.artist, size: o.size, at: new Date(o.at || Date.now()).toISOString()}); }
  else if (o.t === 'listAdd'){ const l = lib.lists.find(x => x.id === o.id); if (l) for (const k of o.keys) if (!l.items.includes(k)) l.items.push(k); }
  else if (o.t === 'listNew'){ if (!lib.lists.some(x => x.tmp === o.tmp)) lib.lists.push({id: 'tmp:' + o.tmp, tmp: o.tmp, name: o.name, items: [...o.keys]}); }
}
function applyPending(){ exSet = new Set(lib.ex || []); for (const o of pendingOps) applyOp(o); }
async function loadPending(){ try{ pendingOps = SA ? (await run('pending')) : []; }catch{ pendingOps = []; } }
let localRaw = [];
async function loadLocal(){ let l = []; try{ l = SA ? (await run('local')) : []; }catch{} if (local.size && l.length === localRaw.length && l.every((k, n) => k === localRaw[n])) return; localRaw = l; setLocal(); }
// the phone sees no difference between big and small letters in names, so a song counts as here even when only those differ
function setLocal(){ dataN++; listN++; if (!lib){ local = new Set(localRaw); return; } let low; local = new Set(localRaw.map(k => tracks.has(k) ? k : (low ||= new Map([...tracks.keys()].map(x => [x.toLowerCase(), x]))).get(k.toLowerCase()) || k)); }

let fingers = 0;
['touchstart', 'touchend', 'touchcancel'].forEach(t => document.addEventListener(t, e => { fingers = e.touches.length; }, {capture: true, passive: true}));
let libKey = '';   // the library as it last came, without its time
let tagsT = 0, tagsMs = 6000, tagsWas = -1;
async function loadLibrary(quiet){
  if (libLoading) return; libLoading = true;
  const t0 = Date.now(); let same = false; const was = libFrom;
  try{
    const r = await fetch('/pc/library'), text = await r.text(), key = r.ok ? text.replace(/"at":\d+,/, '') : '';
    same = !!lib && r.ok && key === libKey && !justNow.some(o => o.at >= t0); const j = same ? lib : JSON.parse(text);
    if (!r.ok){ libFrom = 'none'; libWhy = j.error || '보관함을 불러오지 못했어요'; }
    else {
      libFrom = r.headers.get('X-From') || 'pc'; libWhy = decodeURIComponent(r.headers.get('X-Why') || '');
      if (!same){ await loadPending(); buildLib(j); libKey = pendingOps.length ? '' : key; }
      // changed here while the PC was answering: its answer may not have them yet
      justNow = justNow.filter(o => o.at >= t0); if (!same) for (const o of justNow) if (o.t !== 'listNew' || !lib.lists.some(l => l.name === o.name)) applyOp(o);
      if (libFrom === 'pc') lib.loadedAt = Date.now();
      // the PC is still reading tags: ask again soon, more and more rarely when nothing comes of it (some files have none that can be read)
      clearTimeout(tagsT); if (libFrom === 'pc' && j.tagsLeft > 0){ tagsMs = j.tagsLeft === tagsWas ? Math.min(tagsMs * 2, 600000) : 6000; tagsWas = j.tagsLeft; tagsT = setTimeout(() => { if (!document.hidden) loadLibrary(true); }, tagsMs); }
    }
  }catch(e){ libFrom = 'none'; libWhy = e.message; }
  libLoading = false;
  while (fingers || dnd || pz || fx) await new Promise(r => setTimeout(r, 120));   // a redraw under a finger would cut the swipe short
  if (same && (was === libFrom || !was && libFrom === 'pc')){ paintStatus(); if (here().v === 'album') needTags(here().k); return; }   // nothing on the screen would change but the word at the top
  if (!quiet || lib){ const y = scrollY; render(); if (y && scrollY !== y) scrollTo(0, y); }
  warm(); if (libFrom === 'pc' && !quiet) setTimeout(rmLook, 300);
}
// the names put in order while nothing is asked of the phone, so the first long list opens at once
function warm(){ setTimeout(() => { if (lib && !fingers) placeAll(lib.albums.flatMap(a => [a.l ? a.t + ' 개별곡' : a.t, ...a.path])); }, 1200); }
// the list kept from last time, shown while the PC is being asked
async function loadKept(){
  try{ const r = await fetch('/pc/library?kept=1'); if (!r.ok || lib) return; const text = await r.text(), j = JSON.parse(text); await loadPending(); buildLib(j); libKey = pendingOps.length ? '' : text.replace(/"at":\d+,/, ''); render(); warm(); }catch{}
}
function paintStatus(){ if (here().v === 'home'){ const b = $('#view .hd1 .st'); if (b){ const d = document.createElement('div'); d.innerHTML = stHtml(); b.replaceWith(d.firstElementChild); } } else if (tab === 'set') render(); }

// a change on the phone: shown at once, sent to the PC (kept until it arrives)
let justNow = [];
function op(o){
  o.at = Date.now(); justNow.push(o); pendingOps.push(o); if (lib) applyOp(o);
  if (SA) run('ops', [o]).catch(() => {});
}
// several changes that belong together: sent at once, so they arrive in this order
function ops(l){ const at = Date.now(); l.forEach((o, n) => { o.at = at + n; justNow.push(o); pendingOps.push(o); if (lib) applyOp(o); }); if (SA) run('ops', l).catch(() => {}); }
function rate(k, v, album){ op({t: 'rate', k, v, a: album ? 1 : 0}); }

/* ---------- stars ---------- */
const starRow = () => `<span class="srow">${ic('star').repeat(5)}</span>`;
const starW = v => { const full = Math.floor(v), half = v - full; return `calc(var(--sz) * ${full + half} + var(--sz) * .16 * ${full})`; };
const starHtml = (v, cls, key) => `<span class="stars ${cls || ''}${key ? ' live' : ''}"${key ? ` data-rate="${esc(key)}"` : ''}>${starRow()}<span class="fill" style="width:${starW(v)}">${starRow()}</span></span>`;
// how many stars the finger is on: whole or half (left side of a star)
function starAt(s, x){
  const row = s.querySelector('.srow').getBoundingClientRect(), one = row.width / (5 + 4 * .16), at = x - row.left, n = Math.floor(at / (one * 1.16)), inStar = Math.min(1, (at - n * one * 1.16) / one);
  return Math.min(5, Math.max(.5, n + (inStar <= .5 ? .5 : 1)));
}
function setStars(s, v, tap){
  const [kind, k] = [s.dataset.rate[0], s.dataset.rate.slice(2)], cur = kind === 'a' ? albumRating(k) : rating(k);
  if (tap && v === cur) v = 0;   // tapping the same value again clears it
  if (v !== cur) rate(k, v, kind === 'a');
  s.querySelector('.fill').style.width = starW(v);
  const say = s.parentElement.querySelector('.pts'); if (say) say.textContent = v ? v + '점' : '별점 없음';
  document.querySelectorAll('[data-st]').forEach(x => { if (x.dataset.st === k) x.innerHTML = v ? starHtml(v, 's-sm') : ''; });
  if (kind === 't') document.querySelectorAll('#view .stars.live,#np .stars.live').forEach(x => { if (x.dataset.rate === 't:' + k) x.querySelector('.fill').style.width = starW(v); });
  if (kind === 't' && here().v === 'home') setTimeout(render, 300);
}
document.addEventListener('click', e => {
  const s = e.target.closest('.stars.live'); if (!s) return;
  e.stopPropagation(); e.preventDefault(); setStars(s, starAt(s, e.clientX), true);
}, true);
// sliding over the stars: they follow the finger and count when it leaves; past the left end is no stars. The number stands above the finger
let slide = null;
document.addEventListener('pointerdown', e => { const s = e.isPrimary && e.target.closest('.stars.live'); slide = s ? {s, x: e.clientX, y: e.clientY, on: false, v: -1} : null; });
document.addEventListener('pointermove', e => {
  const d = slide; if (!d || !e.isPrimary) return;
  if (!d.on){ const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y); if (dy > 12 && dy > dx){ slide = null; return; } if (dx < 6) return; d.on = true; clearTimeout(longT); d.s.setPointerCapture(e.pointerId); $('#rv').hidden = false; }
  const row = d.s.querySelector('.srow').getBoundingClientRect(), v = e.clientX < row.left - 3 ? 0 : starAt(d.s, e.clientX); if (v === d.v) return;
  if (d.v >= 0) navigator.vibrate?.(4); d.v = v; d.s.querySelector('.fill').style.width = starW(v);
  const b = $('#rv'); b.textContent = v ? v + '점' : '없음'; b.style.left = Math.max(36, Math.min(innerWidth - 36, row.left + row.width * v / 5)) + 'px'; b.style.top = row.top - 14 + 'px';
});
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => {
  const d = slide; slide = null; if (!d?.on) return; $('#rv').hidden = true;
  if (t === 'pointerup'){ longFired = true; setStars(d.s, d.v); }
  else { const k = d.s.dataset.rate.slice(2); d.s.querySelector('.fill').style.width = starW(d.s.dataset.rate[0] === 'a' ? albumRating(k) : rating(k)); }
}));
// a song that gets no stars (intros, instrumentals, dramas…): 평점 제외 on the PC. Its stars are kept for when this is taken back
const exRow = k => `${isEx(k) ? '<span class="exn">별점 매기지 않음</span>' : starHtml(rating(k), 's-card', 't:' + k)}<button class="nx${isEx(k) ? ' on' : ''}" data-nx aria-pressed="${isEx(k)}" aria-label="별점 매기지 않기">${ic('nx')}</button>`;
function toggleEx(k){
  if (!(lib?.ver >= 4)){ toast('PC 앱을 1.39.1로 업데이트하고 연결하면 쓸 수 있어요', 4000); return; }
  const on = !isEx(k); op({t: 'ex', k, v: on ? 1 : 0}); toast(on ? '별점을 매기지 않는 곡으로 정했어요' : '다시 별점을 매길 수 있어요');
  const y = scrollY; render(); scrollTo(0, y); npDrawn = ''; if (lastState?.item) paintNp();
}

// the small stars of a song in a list: only there once it is rated (rating happens in the song menu)
const rowStars = k => `<span class="rs" data-st="${esc(k)}">${rating(k) && !isEx(k) ? starHtml(rating(k), 's-sm') : ''}</span>`;

/* ---------- navigation: five tabs, each with its own stack of screens ---------- */
const stacks = {home: [{v: 'home'}], lib: [{v: 'lib'}], find: [{v: 'search'}], lists: [{v: 'lists'}], set: [{v: 'set'}]};
let tab = 'home';
const here = () => stacks[tab][stacks[tab].length - 1];
/* The screen being left is lifted out as it is (a layer of its own) and goes while the next one, already drawn, comes in.
   What the app shows changes at the tap; everything that moves is only a picture laid over it, put away at once when the next move begins,
   so no order or speed of taps can catch it half way. Only position, size and transparency change, which the phone draws without working out the page again. */
let ghost = null;
const calmly = matchMedia('(prefers-reduced-motion:reduce)'), EASE = 'cubic-bezier(.2,.7,.2,1)';
const lerp = (a, b, p) => a + (b - a) * p, cl01 = v => Math.max(0, Math.min(1, v)), OUT = 'cubic-bezier(.25,.85,.2,1)';
let fx = null;   // the pictures of the move that is running: {els to take away, hid: hidden meanwhile, an: movements}
function fxEnd(){ const f = fx; if (!f) return; fx = null; f.an.forEach(a => a.cancel()); f.els.forEach(e => e.remove()); f.hid.forEach(e => { e.style.visibility = ''; }); veil(0); }
function fxNew(){ fxEnd(); return fx = {els: [], hid: [], an: []}; }
const fxAdd = (f, el, frames, o) => { f.an.push(el.animate(frames, {duration: 400, easing: OUT, fill: 'both', ...o})); };
const fxIdle = async () => { while (fx || sb?.on) await new Promise(r => setTimeout(r, 60)); };   // a redraw in the middle of a move would cut it short
const fxWait = f => { Promise.all(f.an.map(a => a.finished)).then(() => { if (fx === f) fxEnd(); }).catch(() => {}); };
let veilEl = null;
function veil(o){ if (!veilEl){ if (!o) return; veilEl = document.createElement('div'); veilEl.id = 'veil'; $('#app').append(veilEl); } veilEl.hidden = !o; veilEl.style.opacity = o; }
// where a screen was opened from: the row or tile that was tapped, found again on the way back
const srcSel = v => v.v === 'album' ? `[data-album="${CSS.escape(v.k)}"]` : v.v === 'folder' ? `[data-folder="${CSS.escape(v.path.join('/'))}"]` : v.v === 'box' && v.path ? `[data-bdir="${CSS.escape(v.path)}"]` : v.v === 'list' ? `[data-list="${CSS.escape(v.id)}"]` : '';
const onScreen = r => r.width > 0 && r.bottom > r.height * .5 && r.top < innerHeight - ($('#dock').offsetHeight || 0) - r.height * .3 && r.right > r.width * .4 && r.left < innerWidth - r.width * .4;
function coverOf(el){ const c = el?.querySelector('.cv'), i = c?.querySelector('img'); if (!i) return null; const b = c.getBoundingClientRect(); return onScreen(b) ? {c, src: i.currentSrc || i.src, b: {x: b.left, y: b.top, w: b.width}} : null; }
function coverFrom(v){ const s = srcSel(v); if (!s) return null; const l = document.querySelectorAll('#view ' + s); return coverOf(l[v.src || 0]) || (l.length > 1 ? [...l].map(coverOf).find(Boolean) : null) || null; }
// one cover travels from a place to another
function fly(f, src, a, b, hide, ms = 400){
  const w = Math.min(Math.max(a.w, b.w), 260), i = new Image(); i.decoding = 'sync'; i.src = src; i.className = 'fly'; i.style.width = i.style.height = w + 'px'; $('#app').append(i); f.els.push(i);
  for (const h of hide) if (h){ h.style.visibility = 'hidden'; f.hid.push(h); }
  fxAdd(f, i, [{transform: `translate3d(${a.x}px,${a.y}px,0) scale(${a.w / w})`}, {transform: `translate3d(${b.x}px,${b.y}px,0) scale(${b.w / w})`}], {duration: ms}); return i;
}
function lift(){
  fxEnd(); sinkAn?.cancel();
  ghost?.remove(); const g = $('#view'), y = scrollY, n = document.createElement('main'), fixed = [...g.children].filter(c => getComputedStyle(c).position === 'fixed');
  n.id = 'view'; g.removeAttribute('id'); g.before(n); g.classList.add('ghost'); g.scrollTop = y; for (const c of fixed) c.style.translate = `0 ${y}px`;
  g.lifted = {y, fixed}; ghost = g;
  if (['lib', 'folder'].includes(here().v)) here().page = {g, of: pageOf()};   // a long list is kept, to be there at once on the way back
  return g;
}
const pageOf = () => [['plays', 'rating'].includes(sortF().by) ? dataN : listN, libFrom, levelOf(here().mode || (here().v === 'lib' ? pref('libMode', 'folders') : 'folders')), here().mode, innerWidth, JSON.stringify(sortF())].join('|');
// the screen come back to: the kept list if nothing has changed since, else drawn anew
let entering = false;   // drawing a screen that is being moved to, from its top
function renderTop(){ entering = true; try{ render(); } finally { entering = false; } scrollTo(0, 0); }
function arrive(){
  const v = here(), k = v.page; v.page = null;
  if (!k || k.of !== pageOf()){ entering = true; try{ render(); } finally { entering = false; } }
  else { const g = k.g; g.leaving?.cancel(); if (ghost === g) ghost = null; for (const c of g.lifted.fixed) c.style.translate = ''; g.classList.remove('ghost', 'card'); g.style.transform = g.style.opacity = ''; $('#view').replaceWith(g); g.id = 'view';
    g.querySelectorAll('[data-play]').forEach(e => e.classList.toggle('now', e.dataset.play === nowKey())); $('#mvbar').hidden = true; paintTabs(); if (g.querySelector('.lay')) coversAhead(g.querySelector('.lay')); }
  scrollTo(0, v.y || 0);
}
function putBack(g){ $('#view').remove(); g.classList.remove('ghost', 'card'); g.id = 'view'; g.style.transform = g.style.opacity = ''; for (const c of g.lifted.fixed) c.style.translate = ''; scrollTo(0, g.lifted.y); ghost = null; }
const flow = el => [...el.children].filter(c => getComputedStyle(c).position !== 'fixed');
// away for good, or kept aside for the way back: either way without the effect, which would otherwise still hold when it returns
function gone(g, to, ms, easing = 'ease-out'){ const a = g.leaving = g.animate(to, {duration: ms, easing, fill: 'forwards'}); a.finished.then(() => { g.remove(); a.cancel(); if (ghost === g) ghost = null; }).catch(() => {}); }
// what comes up one after another on a new screen: the first rows one by one, a long grid as one
function risers(n){
  const out = []; for (const c of flow(n)){ if (c.matches('.alb')) out.push(c.lastElementChild); else if (c.matches('.tracks,.rows')) out.push(...[...c.children].slice(0, 14)); else out.push(c); }
  return out.slice(0, 20);
}
// kind: in (deeper), back, tab. o: src = the cover it opens from, view = the view being left (back), dir = which way the tab lies
function move(kind, change, o = {}){
  endSel();
  if (calmly.matches || npOpen || lyOpen || document.hidden) return change();
  const from = kind === 'back' && ['album', 'box'].includes(o.view?.v) ? coverOf($('#view .alb')) : null;   // read before anything changes
  const g = lift(); change(); const n = $('#view'), f = fxNew();
  if (kind === 'in'){
    gone(g, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.96)'}], 220);
    const to = o.src && coverOf($('#view .alb')); if (to){ to.c.style.backgroundImage = `url("${o.src.src}")`; fly(f, o.src.src, o.src.b, to.b, [to.c]); }
    risers(n).forEach((c, i) => fxAdd(f, c, [{transform: 'translate3d(0,22px,0)', opacity: 0}, {transform: 'none', opacity: 1}], {delay: 50 + Math.min(i, 12) * 22, fill: 'backwards'}));
  } else if (kind === 'back'){
    gone(g, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translate3d(0,14px,0)'}], 180);
    fxAdd(f, n, [{opacity: 0}, {opacity: 1}], {duration: 300, fill: 'backwards'});
    const to = from && coverFrom(o.view); if (to){ const c = g.querySelector('.alb .cv'); if (c) c.style.visibility = 'hidden'; fly(f, to.src, from.b, to.b, [to.c]); }
  } else {
    const d = o.dir || 1; gone(g, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translate3d(${-d * 26}%,0,0)`}], 240);
    for (const c of g.lifted.fixed.length || flow(n).length !== n.children.length ? flow(n) : [n]) fxAdd(f, c, [{transform: `translate3d(${d * 26}%,0,0)`, opacity: 0}, {transform: 'none', opacity: 1}], {fill: 'backwards'});
    const i = $(`#tabs [data-tab="${tab}"] svg`); if (i) fxAdd(f, i, [{transform: 'none'}, {transform: 'scale(1.12)', offset: .3}, {transform: 'none'}], {duration: 360, easing: 'ease-out', fill: 'none'});
  }
  fxWait(f);
}
function go(view, el){
  here().y = scrollY; const s = srcSel(view); if (el && s) view.src = Math.max(0, [...document.querySelectorAll('#view ' + s)].indexOf(el));
  move('in', () => { stacks[tab].push(view); renderTop(); }, {src: coverOf(el)});
}
function goTab(t){
  if (npOpen) closeNp();
  closeLy();
  if (t === tab){ if (stacks[t].length > 1){ const view = here(); move('back', () => { stacks[t].length = 1; render(); scrollTo(0, 0); }, {view}); } else scrollTo({top: 0, behavior: 'smooth'}); if (t === 'find') $('#q')?.focus(); return; }
  const O = Object.keys(TAB_IC), dir = O.indexOf(t) > O.indexOf(tab) ? 1 : -1; here().y = scrollY; move('tab', () => { if (tab === 'home'){ const n = stacks.home.findIndex(v => v.v === 'box'); if (n > 0) stacks.home.length = n; } tab = t; arrive(); paintTabs(); }, {dir});
  if (t === 'find' && here().v === 'search' && !here().q) $('#q')?.focus();
}
function back(){
  if (bxw){ bxShut(); return true; }
  if (moving){ setMoving(''); return true; }
  if (sel && !npOpen && !lyOpen && $('#sheet').hidden){ endSel(); return true; }
  if (!$('#sheet').hidden){ closeSheet(); return true; }
  if (dig) return dgBack();
  if (npOpen){ closeNp(); return true; }
  if (lyOpen){ lyBack(); return true; }
  if (stacks[tab].length > 1){ const view = here(); move('back', () => { stacks[tab].pop(); arrive(); }, {view}); return true; }
  if (tab !== 'home'){ goTab('home'); return true; }
  return false;
}
window.SA_back = back;
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b || performance.now() < bxHush) return; goTab(b.dataset.tab); });
let bxHush = 0;   // the finger that opened the hidden folders is not a tap
const TAB_IC = {home: ['home', '홈'], lib: ['grid', '보관함'], find: ['search', '검색'], lists: ['list', '재생목록'], set: ['gear', '설정']};
document.querySelectorAll('#tabs [data-tab]').forEach(b => { const [i, l] = TAB_IC[b.dataset.tab]; b.innerHTML = ic(i) + `<span>${l}</span>`; });
$('#tabs').insertAdjacentHTML('afterbegin', '<i id="pill"><u></u></i>');
function paintTabs(){ bxWatch(); { const b = $('#tabs [data-tab=home]'), i = bxReady && bxIn() ? 'homeK' : 'home'; if ((b.dataset.i || 'home') !== i){ b.dataset.i = i; b.querySelector('svg').outerHTML = ic(i); b.querySelector('svg').animate([{transform: 'scale(.7)', opacity: .3}, {transform: 'none', opacity: 1}], {duration: 220, easing: 'cubic-bezier(.2,.9,.3,1)'}); } } $('#pill').style.transform = `translate3d(${Object.keys(TAB_IC).indexOf(tab) * 100}%,0,0)`; document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab && !npOpen)); }

// putting rows in order: a long press brings out the handles, and only a handle moves a row
let moving = '', mvKey = '';   // '' | 'page' | 'queue'
const viewKey = () => { const v = here(); return [tab, v.v, v.id || '', v.v === 'home' ? homeRank : v.n || 0].join('|'); };
function setMoving(m){
  const was = moving; moving = m; mvKey = viewKey();
  document.querySelectorAll('[data-dnd]').forEach(b => b.classList.toggle('mv', b.dataset.dnd === 'queue' ? m === 'queue' : m === 'page'));
  $('#mvbar').hidden = m !== 'page'; if (m === 'queue' || was === 'queue') queueHead();
}
/* choosing several songs: a long press on a song starts it, taps add or take away, and the buttons in place of the tabs work on all of them.
   In a playlist and among songs with stars the handles are there too. */
let sel = null;   // {keys: Set, at: viewKey}
const selBox = () => here().v === 'home' && byPer(RANKS[homeRank][0]) ? $('#pgs')?.children[perAt()] || $('#view') : $('#view');
const selRows = () => [...selBox().querySelectorAll('.row[data-play],.tr[data-play]')];
const selKeys = () => { const l = [...new Set(selRows().map(x => x.dataset.play))].filter(k => sel.keys.has(k)); return [...l, ...[...sel.keys].filter(k => !l.includes(k))]; };
function startSel(k){ if (moving) setMoving(''); document.activeElement?.blur?.(); sel = {keys: new Set([k]), at: viewKey()}; paintSel(); }
function endSel(){ if (!sel) return; sel = null; paintSel(); }
function paintSel(){
  const v = $('#view'), on = !!sel; $('#app').classList.toggle('picking', on); $('#selbar').hidden = $('#selact').hidden = !on; v.classList.toggle('pick', on);
  v.querySelectorAll('[data-dnd="list"],[data-dnd="rated"]').forEach(b => b.classList.toggle('mv', on || moving === 'page'));
  v.querySelectorAll('.row[data-play],.tr[data-play]').forEach(x => { let c = x.querySelector(':scope>.rc'); const y = on && sel.keys.has(x.dataset.play); x.classList.toggle('sel', y);
    if (!on) return c?.remove(); if (!c){ c = document.createElement('i'); c.className = 'rc'; c.innerHTML = ic('check'); x.prepend(c); } x.setAttribute('aria-pressed', y); });
  if (!on) return;
  const all = [...new Set(selRows().map(x => x.dataset.play))], n = sel.keys.size, here_ = [...sel.keys].every(k => local.has(k));
  $('#selbar b').textContent = n + '곡 선택'; $('#selbar .lk').textContent = all.length && all.every(k => sel.keys.has(k)) ? '선택 해제' : '전체 선택';
  const b = (m, i, l) => `<button data-sa="${m}">${ic(i)}<span>${l}</span></button>`;
  $('#selact').innerHTML = b('next', 'queue', '다음에 재생') + b('end', 'plus', '큐에 넣기') + b('list', 'listadd', '재생목록') + (here_ ? b('del', 'trash', '폰에서 지우기') : b('get', 'save', '폰에 받기')) + (here().v === 'list' && canEdit() ? b('cut', 'x', '목록에서 빼기') : '');
}
function tapSel(k){ if (!sel.keys.delete(k)) sel.keys.add(k); sel.keys.size ? paintSel() : endSel(); }
const manyName = ts => ts.length > 1 ? `${ts[0].t} 외 ${ts.length - 1}곡` : ts[0]?.t || '';
$('#selbar .ico').innerHTML = ic('x'); $('#selbar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !sel) return; if (!b.classList.contains('lk')) return endSel();
  const all = selRows().map(x => x.dataset.play); if (all.every(k => sel.keys.has(k))) return endSel(); sel.keys = new Set([...sel.keys, ...all]); paintSel(); });
$('#selact').addEventListener('click', e => { const b = e.target.closest('[data-sa]'); if (!b || !sel) return;
  const m = b.dataset.sa, ks = selKeys(), ts = ks.map(k => tracks.get(k)).filter(Boolean);
  if (m === 'next' || m === 'end'){
    const l = libFrom === 'cache' ? ts.filter(t => local.has(t.k)) : ts; if (!l.length) return toast('폰에 없는 곡이에요. PC에 연결되면 들을 수 있어요', 3500);
    cmd(m === 'next' ? 'addNext' : 'addEnd', JSON.stringify(l.map(itemOf))); toast(m === 'next' ? `${l.length}곡을 다음에 재생해요` : `큐에 ${l.length}곡을 넣었어요`);
    return endSel(); }
  if (m === 'list') return listPick(ks, endSel);
  if (m === 'del') return removeLocal(ks, '', endSel);
  if (m === 'cut'){ const l = lib.lists.find(x => x.id === here().id); if (!l) return; ops(ks.map(k => ({t: 'listCut', id: l.id, k}))); sel = null; const y = scrollY; render(); scrollTo(0, y); return toast(`「${l.name}」에서 ${ks.length}곡을 뺐어요`); }
  const need = ts.filter(t => !local.has(t.k)), had = ts.length - need.length;   // only what the phone does not have yet
  if (dlBusy) return toast('다른 곡을 받는 중이에요'); download(need.map(t => t.k), manyName(need)); if (had) toast(`이미 폰에 있는 ${had}곡은 빼고 ${need.length}곡을 받아요`, 3500); endSel();
});
const grip = `<span class="grip" aria-label="잡고 끌어서 옮기기">${ic('grip')}</span>`;
function render(){
  paintTabs();
  if (sel && sel.at !== viewKey()) sel = null;
  if (moving === 'page' && mvKey !== viewKey()) moving = '';   // another screen or another ranking: done
  const v = here(), el = $('#view'); v.page = null;
  const fn = VIEWS[v.v] || VIEWS.home, q = document.activeElement?.id === 'q' ? document.activeElement.selectionStart : null;
  el.className = 'v-' + v.v;
  const typed = ['#f-host', '#f-code'].map(s => [s, $(s)?.value]);   // coming back from looking up the code must not empty the form
  const old = rest; rest = null; cutting = entering && !((v.y || 0) > 150);
  const html = fn(v); cutting = false;
  if (old && !el.contains(old.box)){ if (rest){ const r = rest; rest = old; fillLay(true); rest = r; } else rest = old; }   // the list of the screen being left is kept, so it is finished too
  el.innerHTML = html; if (rest && rest !== old){ const r = rest; r.box = el.querySelector('.lay'); setTimeout(() => { if (rest === r) fillLay(); }, 460); }
  { const l = el.querySelector('.lay'); if (l && (rest || l.childElementCount > 24)) coversAhead(l); }
  for (const [s, x] of typed) if (x != null && $(s)) $(s).value = x;
  if (q != null && $('#q')){ $('#q').focus(); $('#q').setSelectionRange(q, q); }   // redrawn while typing: the keyboard stays
  if (v.v === 'home') pagerHome();
  document.querySelectorAll('#view [data-dnd]').forEach(b => b.classList.toggle('mv', moving === 'page')); $('#mvbar').hidden = moving !== 'page';
  if (sel || $('#app').classList.contains('picking')) paintSel();
  if (v.v === 'album') needTags(v.k);
}
const headBig = (title, right = '') => `<div class="big"><h1 class="one">${esc(title)}</h1>${right}</div>`;
const backLink = (label, right = '') => `<div class="bk"><button class="back" data-act="back">${ic('back')}<span class="one">${esc(label)}</span></button>${right}</div>`;
const icb = (act, icon, label, cls = '') => `<button class="ico ${cls}" data-act="${act}" aria-label="${label}">${icf(icon)}</button>`;
const playBtn = (act, label = '재생') => `<button class="pc" data-act="${act}" aria-label="${label}">${icf('play')}</button>`;
const moreBtn = k => `<button class="mo" data-more="${esc(k)}" aria-label="메뉴">${ic('more')}</button>`;
const have = `<i class="ok" role="img" aria-label="폰에 있음">${ic('have')}</i>`;
const allHere = ts => ts.length > 0 && ts.every(t => local.has(t.k));
// a song in a list
// out of reach of the PC, what is not on the phone is shown faintly
const away = (...ts) => libFrom === 'cache' && !ts.some(t => local.has(t.k)) ? ' away' : '';
// connected: a small cloud beside what is only on the PC; covers and titles stay as they are. Not connected: greyed out instead (away)
const cloud = (...ts) => libFrom !== 'cache' && !ts.some(t => local.has(t.k)) ? `<i class="cl" role="img" aria-label="폰에 없음">${ic('cloud')}</i>` : '';
const songRow = (t, {ctx = 'album', lead = '', end = null, name, mv = ''} = {}) => `<div class="row${nowKey() === t.k ? ' now' : ''}${away(t)}" role="button" ${mv} data-play="${esc(t.k)}" data-ctx="${ctx}" data-long="track">${lead}${cvHtml(t.a)}<p><b class="one">${name || esc(t.t)}</b><span class="one">${cloud(t)}${esc([t.ar, t.a.t].filter(Boolean).join(' · '))}</span></p>${end ?? rowStars(t.k) + moreBtn(t.k)}</div>`;
const noLib = () => {
  if ((libLoading || !libFrom) && !lib) return '<div class="spin"></div>';
  if (!info().configured) return `<p class="empty">PC와 아직 연결되지 않았어요.<br>설정에서 PC 주소와 연결 코드를 넣어 주세요.<br><br><button class="btn p" data-act="tab:set">설정 열기</button></p>`;
  return `<p class="empty">${esc(libWhy || 'PC에 연결할 수 없어요.')}<br><br><button class="btn" data-act="reload">다시 시도</button></p>`;
};
function stHtml(){
  const st = libFrom === 'pc' ? ['on', '<u></u>PC 연결됨'] : libFrom === 'cache' ? ['off', ic('off') + '오프라인'] : libLoading || !libFrom ? ['', '연결하는 중…'] : ['off', ic('off') + '연결 안 됨'];
  return `<button class="st ${st[0]}" data-act="${libFrom === 'pc' || !info().configured ? 'tab:set' : 'reload'}">${st[1]}</button>`;
}
const offlineNote = () => libFrom === 'cache' ? `<p class="offline">${ic('off')}PC에 연결되지 않았어요. 폰에 받은 곡만 들을 수 있어요.</p>` : '';

/* ---------- home ---------- */
let today = null;
function weekCounts(days){
  const out = new Map(), from = dayKey(new Date(Date.now() - (days - 1) * 86400000));
  for (const [d, m] of Object.entries(lib.days || {})){ if (d < from) continue; for (const [k, n] of Object.entries(m)) if (tracks.has(k)) out.set(k, (out.get(k) || 0) + n); }
  return out;
}
function recentAlbums(max = 14){
  const seen = new Map();
  for (const d of Object.keys(lib.days || {}).sort().reverse()){
    for (const [k] of Object.entries(lib.days[d]).sort((x, y) => y[1] - x[1])){ const t = tracks.get(k); if (t && !seen.has(t.a)) seen.set(t.a, d); }
    if (seen.size >= max) break;
  }
  const st = lastState?.item; if (st && albumsByKey.get(st.ak) && !seen.has(albumsByKey.get(st.ak))) return [[albumsByKey.get(st.ak), dayKey()], ...seen].slice(0, max);
  return [...seen].slice(0, max);
}
function agoText(day){
  const d = Math.round((new Date(dayKey() + 'T00:00') - new Date(day + 'T00:00')) / 86400000);
  return d <= 0 ? '오늘' : d === 1 ? '어제' : d < 7 ? d + '일 전' : d < 14 ? '지난주' : Math.floor(d / 7) + '주 전';
}
const VIEWS = {};
const albCard = (a, sub) => `<button class="card${away(...a.tracks)}" data-album="${esc(a.k)}"><span class="cw">${cvHtml(a, '', 2)}</span><b class="one">${esc(a.l ? a.t + ' 개별곡' : a.t)}</b><span class="one">${cloud(...a.tracks)}${esc(sub)}</span></button>`;
VIEWS.home = () => {
  const off = libFrom === 'cache';
  let h = `<div class="hd1"><img src="web/icon.png" alt=""><h1><b>Sound</b> Archive</h1>${stHtml()}</div>`;
  if (!lib) return h + noLib();
  today = lib.today && tracks.get(lib.today) || null;
  if (off) h += `<p class="note">${local.size ? `폰에 있는 ${local.size}곡을 들을 수 있어요.` : '폰에 받아 둔 곡이 없어요. PC에 연결되면 앨범을 폰에 받을 수 있어요.'}</p>`;
  h += `<div id="rmh">${rmRowHtml()}</div>`;
  if (today){ const v = rating(today.k), done = v > 0 || isEx(today.k), left = done ? unrated().length : 0;
    h += `<div class="today${done ? ' done' : ''}${away(today)}" role="button" data-play="${esc(today.k)}" data-ctx="album" data-long="track">${cvHtml(today.a, '', 2)}<div class="tx"><small>오늘의 곡${done ? ' · 평가 완료' : ''}</small><b class="one">${esc(today.t)}</b><span class="s one">${esc([today.ar, today.a.t].filter(Boolean).join(' · '))}</span>${isEx(today.k) ? '' : starHtml(v, 's-day', 't:' + today.k)}</div><span class="pc" id="today-pp">${icf(todayOn() ? 'pause' : 'play')}</span>${left ? `<div class="tmore"><span>평가 안 한 곡 ${left.toLocaleString()}곡 남음</span><button data-dg="more">한 곡 더</button></div>` : ''}</div>`; }
  h += `<div class="qa"><button data-act="queue">${ic('queue')}<p><b>큐</b><span id="qa-n">${qaText()}</span></p></button><button data-act="tab:lists">${ic('list')}<p><b>재생목록</b><span>${lib.lists.length ? lib.lists.length + '개' : '아직 없음'}</span></p></button><button data-act="dig">${ic('dig')}<p><b>디깅</b><span>곡 대결</span></p></button></div>`;
  const rec = recentAlbums(20);
  if (rec.length) h += `<div class="sec"><b>최근 들은 앨범</b></div><div class="car">${rec.map(([a, d]) => albCard(a, a.ar || agoText(d))).join('')}</div>`;
  // a tap picks the ranking; a swipe goes through its periods
  const kind = RANKS[homeRank][0];
  h += rankTabs(homeRank) + `<div class="pad">${perRow(kind)}</div><div class="pgs" id="pgs">${(byPer(kind) ? PERS.map(p => p[0]) : [rankPer]).map(per => `<div class="pg">${rankRows(kind, rankItems(kind, per, false).slice(0, 10), false, false, per)}</div>`).join('')}</div>`;
  return h;
};
const qaText = () => { const n = lastState?.n || 0, w = lastState?.nl || 0; return !n ? '비어 있음' : w && w < n ? `${n}곡 · 남은 ${w}곡` : n + '곡'; };
const todayOn = () => !!today && nowKey() === today.k && !!(lastState.playing || lastState.buffering);
/* ---------- ranking: the same four as on the PC ---------- */
const RANKS = [['songs', '많이 들은 곡'], ['albums', '많이 들은 앨범'], ['rated', '곡 별점'], ['arated', '앨범 별점']];
const PERS = [['day', '오늘'], ['week', '이번 주'], ['month', '이번 달'], ['all', '전체 기간']];
let homeRank = 0, rankPer = pref('rankPer', 'week');
let rankKept = new Map(), rankOf = '';   // worked out once until something changes
function rankItems(kind, per, onlyHere){
  const at = `${dataN}|${dayKey()}`; if (rankOf !== at || rankKept.lib !== lib){ rankKept = new Map(); rankKept.lib = lib; rankOf = at; }
  const id = kind + per; if (!rankKept.has(id)) rankKept.set(id, rankAll(kind, per)); const all = rankKept.get(id);
  return (onlyHere ? all.filter(x => x.t ? local.has(x.t.k) : x.a.tracks.some(t => local.has(t.k))) : all).slice(0, 100);
}
function rankAll(kind, per){
  let out;
  if (kind === 'rated') out = ratedKeys(false).map(k => ({t: tracks.get(k), v: lib.rt[k]}));
  else if (kind === 'arated') out = ratedKeys(true).map(k => ({a: albumsByKey.get(k), v: lib.ra[k]}));
  else {
    const c = per === 'all' ? new Map(Object.entries(lib.total).filter(([k]) => tracks.has(k))) : weekCounts({day: 1, week: 7, month: 30}[per]);
    if (kind === 'songs') out = [...c].map(([k, n]) => ({t: tracks.get(k), n}));
    else { const by = new Map(); for (const [k, n] of c){ const a = tracks.get(k).a, x = by.get(a) || {a, n: 0}; x.n += n; by.set(a, x); } out = [...by.values()]; }
    out.sort((x, y) => y.n - x.n);
  }
  return out;
}
const rankTabs = n => `<div class="tabs rkt">${RANKS.map(([, l], x) => `<button data-rank="${x}" class="${x === n ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const byPer = kind => kind === 'songs' || kind === 'albums';
const perRow = kind => `<div class="per">${byPer(kind) ? PERS.map(([p, l]) => `<button data-per="${p}" class="${p === rankPer ? 'on' : ''}">${l}</button>`).join('') : `<span>별점이 높은 순서${canEdit() ? ' · 꾹 눌러서 순서 바꾸기' : ''}</span>`}</div>`;
function rankRows(kind, list, onlyHere, whole, per = rankPer){
  if (!list.length) return `<p class="empty">${onlyHere ? '폰에 있는 것 중에는 아직 없어요.' : kind === 'rated' ? '별점을 매긴 곡이 아직 없어요.' : kind === 'arated' ? '별점을 매긴 앨범이 아직 없어요.' : per === 'all' ? '들은 기록이 아직 없어요.' : per === 'day' ? '오늘은 들은 곡이 아직 없어요.' : `${PERS.find(p => p[0] === per)[1]}에는 들은 곡이 아직 없어요.`}</p>`;
  return `<div class="rows sm" data-rk="${kind}"${canEdit() && !byPer(kind) ? ` data-dnd="${kind}"` : ''}>${list.map((x, n) => { const gr = byPer(kind) ? '' : list.some((y, m) => m !== n && y.v === x.v) ? grip : '<span class="grip none"></span>', mv = byPer(kind) ? '' : `data-mv="${esc(x.t ? x.t.k : x.a.k)}" data-g="${x.v}"`, lead = `<i class="rk${n < 3 ? ' f' : ''}">${n + 1}</i>`, end = x.v ? `<span class="rs">${starHtml(x.v, 's-sm')}</span>` : `<em class="cnt">${x.n}회</em>`;
    return x.t ? songRow(x.t, {ctx: 'rank', lead, end: end + gr, mv}) : `<button class="row${away(...x.a.tracks)}" data-album="${esc(x.a.k)}" ${mv}>${lead}${cvHtml(x.a)}<p><b class="one">${esc(x.a.l ? x.a.t + ' 개별곡' : x.a.t)}</b><span class="one">${cloud(...x.a.tracks)}${esc(x.a.ar || '')}</span></p>${end}${gr}</button>`; }).join('')}</div>`
    + (whole ? '' : `<button class="all" data-act="rank">전체 순위 보기${ic('right')}</button>`);
}
VIEWS.rank = v => {
  const n = v.n || 0, kind = RANKS[n][0];
  const h = backLink('홈') + headBig('순위') + rankTabs(n); if (!lib) return h + noLib();
  const off = libFrom === 'cache';
  return h + `<div class="pad" id="rkb">${perRow(kind)}${rankRows(kind, rankItems(kind, rankPer, false), false, true)}</div>`;
};
// the periods on the home screen: the name above follows the finger
let pgTouch = 0, carX = 0;
const pgStep = () => { const p = $('#pgs')?.children; return p?.length > 1 ? p[1].offsetLeft - p[0].offsetLeft : 1; };
const perAt = () => Math.max(0, PERS.findIndex(p => p[0] === rankPer));
function setPer(p){ rankPer = p; setPref('rankPer', p); document.querySelectorAll('#view .per button').forEach(b => b.classList.toggle('on', b.dataset.per === p)); }
function pagerHome(){
  const car = $('#view .car'); if (car){ car.scrollLeft = carX; car.addEventListener('scroll', () => { carX = car.scrollLeft; pgTouch = Date.now(); }, {passive: true}); }
  const el = $('#pgs'); if (!el || el.children.length < 2) return;
  el.scrollLeft = perAt() * pgStep();
  el.addEventListener('scroll', () => { pgTouch = Date.now(); const n = Math.max(0, Math.min(PERS.length - 1, Math.round(el.scrollLeft / pgStep()))); if (PERS[n][0] !== rankPer) setPer(PERS[n][0]); }, {passive: true});
  el.addEventListener('touchstart', () => { pgTouch = Date.now(); }, {passive: true});
}
function pickRank(n){
  if (here().v === 'home'){ homeRank = n; const y = scrollY; render(); scrollTo(0, y); return; }
  here().n = n; render(); scrollTo(0, 0);
}
function pickPer(p){
  if (here().v === 'home'){ $('#pgs')?.scrollTo({left: PERS.findIndex(x => x[0] === p) * pgStep(), behavior: 'smooth'}); return; }
  const dir = PERS.findIndex(x => x[0] === p) > perAt() ? 1 : -1; setPer(p); render(); scrollTo(0, 0); slideIn('#rkb .rows,#rkb .empty', dir);
}
const slideIn = (sel, dir) => document.querySelector(sel)?.animate([{transform: `translateX(${dir * 24}%)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 240, easing: 'cubic-bezier(.2,.75,.25,1)'});

/* ---------- putting lists in order ---------- */
/* Two of them: the folders and albums (one choice for the whole library) and the songs in an album (kept for that album alone).
   The usual way round goes down, from the first or the most; the other way goes up. What has no value (no year, no stars) always comes last. */
const SORTF = [['name', '이름'], ['artist', '아티스트'], ['year', '연도'], ['rating', '별점'], ['plays', '많이 들은'], ['added', '추가한 날짜']];
const SORTT = [['no', '트랙 번호'], ['title', '제목'], ['file', '파일 이름'], ['artist', '아티스트'], ['rating', '별점'], ['plays', '많이 들은'], ['dur', '길이']];
const sortF = () => ({by: 'name', up: false, first: false, ...pref('sortF', {})}), sortT = a => ({by: 'no', up: false, ...pref('sortT', {})?.[a.k]});
const coll = new Intl.Collator('ko', {numeric: true, sensitivity: 'base'});
/* Comparing names the proper way is slow, so each name is given its place among all names once, and the places are compared from then on. */
let places = new Map();
function placeAll(names){
  if (names.every(n => places.has(n))) return;
  if (places.size > 20000) places = new Map();
  const l = [...new Set([...places.keys(), ...names])].sort(coll.compare); let at = 0;
  l.forEach((n, i) => { if (i && coll.compare(l[i - 1], n)) at++; places.set(n, at); });
}
const byText = (x, y) => places.get(x) - places.get(y);
// val: a text, or a number whose larger values come first
function sorted(list, val, name, up){
  const none = v => v == null || v === '' || v === 0, l = list.map(x => { const v = val(x); return [x, typeof v === 'number' || v == null ? v : String(v), String(name(x))]; });
  placeAll(l.flatMap(([, v, n]) => typeof v === 'string' ? [v, n] : [n]));
  return l.sort(([, a, m], [, b, n]) => none(a) || none(b) ? none(a) - none(b) || byText(m, n) : (typeof a === 'number' ? b - a : byText(a, b)) * (up ? -1 : 1) || byText(m, n)).map(x => x[0]);
}
const plays = a => a.tracks.reduce((s, t) => s + (lib.total[t.k] || 0), 0);
// what a folder or an album (as = the albums in it) counts as
function sortVal(by, name, as){
  if (by === 'name') return name;
  if (by === 'artist'){ const l = [...new Set(as.map(a => a.ar).filter(Boolean))]; return as.length === 1 || l.length === 1 ? l[0] || '' : name; }
  if (by === 'year') return Math.max(0, ...as.map(a => parseInt(a.y, 10) || 0));
  if (by === 'rating'){ const l = as.map(a => albumRating(a.k)).filter(Boolean); return l.length ? l.reduce((s, x) => s + x, 0) / l.length : 0; }
  if (by === 'plays') return as.reduce((s, a) => s + plays(a), 0);
  return Math.max(0, ...as.map(a => a.ad || 0));
}
const dayText = t => { const d = new Date(t); return `${String(d.getFullYear()).slice(2)}.${d.getMonth() + 1}.${d.getDate()}`; };
const sortShow = (by, v, one) => !v || by === 'name' || by === 'artist' ? '' : by === 'year' ? String(v) : by === 'plays' ? v + '회' : by === 'added' ? dayText(v) : one ? starHtml(v, 's-sm') : v.toFixed(1) + '점';
// folders and albums as they stand in a list: [{key, …, sv}]
function sortItems(items){
  const {by, up, first} = sortF(), l = sorted(items, x => x.sv, x => x.t, up); for (const x of l) x.v = sortShow(by, x.sv, !x.dir), x.vt = by === 'rating' && x.sv ? x.sv.toFixed(1).replace('.0', '') + '점' : x.v;
  return first ? [...l.filter(x => x.dir), ...l.filter(x => !x.dir)] : l;
}
function songsOf(a){
  const {by, up} = sortT(a), l = a.tracks; if (by === 'no') return up ? [...l].reverse() : l;
  return sorted(l, {title: t => t.t, file: t => baseOf(t.k), artist: t => t.ar || '', rating: t => rating(t.k), plays: t => lib.total[t.k] || 0, dur: t => t.dur || 0}[by], t => t.t, up);
}
const songsAsUsual = a => { const {by, up} = sortT(a); return by === 'no' && !up; };
const sortBtn = (what, on, up) => `<button class="ico srt${on ? ' on' : ''}" data-act="${what}" aria-label="정렬">${ic(up ? 'sortU' : 'sortD')}</button>`;
const sortFBtn = () => { const s = sortF(); return sortBtn('sortF', s.by !== 'name' || s.up, s.up); };
const sortTBtn = a => sortBtn('sortT', !songsAsUsual(a), sortT(a).up);
function sortSheet(a){
  const now = a ? sortT(a) : sortF(), list = a ? SORTT : SORTF, noDay = !a && !(lib.ver >= 6);
  openSheet(`<div class="sth"><h3>정렬</h3><div class="sdr">${[[0, 'sortD', '아래로'], [1, 'sortU', '위로 (거꾸로)']].map(([u, i, l]) => `<button data-sd="${u}" class="${!!u === !!now.up ? 'on' : ''}" aria-pressed="${!!u === !!now.up}" aria-label="${l}">${ic(i)}</button>`).join('')}</div></div>
    ${list.map(([k, l]) => `<button class="so${k === now.by ? ' on' : ''}" data-sb="${k}"><i></i>${l}${k === 'added' && noDay ? '<small>PC 앱 업데이트 필요</small>' : ''}</button>`).join('')}
    ${a || here().v === 'lib' && (here().mode || pref('libMode', 'folders')) !== 'folders' ? '' : `<button class="sf1" data-sfirst><span>폴더를 먼저 보기</span><span class="tg${now.first ? ' on' : ''}"></span></button>`}`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-sb],[data-sd],[data-sfirst]'); if (!b) return; const d = b.dataset;
    if (d.sb === 'added' && noDay) return toast('PC 앱을 1.39.4로 업데이트하고 연결하면 쓸 수 있어요', 4000);
    if (d.sb) now.by = d.sb; else if (d.sd) now.up = d.sd === '1'; else now.first = !now.first;
    if (a){ const all = {...pref('sortT', {})}; if (now.by === 'no' && !now.up) delete all[a.k]; else all[a.k] = {by: now.by, up: now.up}; setPref('sortT', all); } else setPref('sortF', now);
    if (a) render(); else { here().y = 0; renderTop(); } const s = $('#sheet');
    s.querySelectorAll('[data-sb]').forEach(x => x.classList.toggle('on', x.dataset.sb === now.by)); s.querySelectorAll('[data-sd]').forEach(x => { const y = (x.dataset.sd === '1') === !!now.up; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); s.querySelector('.tg')?.classList.toggle('on', !!now.first); };
}

/* ---------- library ---------- */
// one list, five arrangements (pinch to change): small rows, medium rows, large rows, 4 across, 3 across
const LEVELS = 5;
const MODES = [['folders', '폴더'], ['albums', '앨범'], ['phone', '폰에 있는 앨범']];
const levelOf = mode => mode === 'box' && pref('lay.box', null) == null ? levelOf('folders') : Math.max(0, Math.min(LEVELS - 1, pref('lay.' + mode, mode === 'folders' ? 1 : 4)));
VIEWS.lib = v => {
  const mode = v.mode || pref('libMode', 'folders');
  let h = headBig('보관함', (lib ? sortFBtn() : '') + icb('shuffleAll', 'shuffle', '전체 셔플'));
  if (!lib) return h + noLib();
  h += offlineNote();
  h += `<div class="tabs">${MODES.map(([m, l]) => `<button data-mode="${m}" class="${m === mode ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (mode === 'folders') h += layHtml(nodeItems(tree, true), mode);
  else if (mode === 'albums') h += layHtml(sortItems(lib.albums.filter(a => !a.l).map(albumItem)), mode);
  else { const list = lib.albums.filter(a => a.tracks.some(t => local.has(t.k)));
    h += list.length ? layHtml(sortItems(list.map(albumItem)), mode) : `<p class="empty">폰에 받은 곡이 아직 없어요.<br>앨범을 열고 받기 버튼을 누르면 받아져요.</p>`; }
  return h;
};
function folderInfo(n){ const as = allAlbums(n), nt = as.reduce((s, a) => s + a.tracks.length, 0), dur = as.reduce((s, a) => s + a.tracks.reduce((x, t) => x + (t.dur || 0), 0), 0); return {as, nt, dur}; }
const metaText = (nt, dur) => `${nt}곡${dur ? ' · ' + fmt(dur) : ''}`;
function albumItem(a){
  const dur = a.tracks.reduce((x, t) => x + (t.dur || 0), 0), n = a.tracks.filter(t => local.has(t.k)).length;
  return {alb: a, sv: sortVal(sortF().by, a.l ? a.t + ' 개별곡' : a.t, [a]), key: 'a:' + a.k, attr: `data-album="${esc(a.k)}"`, a, t: a.l ? a.t + ' 개별곡' : a.t, s: [a.ar || (a.path.length > 1 ? a.path[a.path.length - 2] : ''), n && n < a.tracks.length ? n + '곡 폰에 있음' : ''].filter(Boolean).join(' · '),
    m: metaText(a.tracks.length, dur), cl: cloud(...a.tracks), cls: away(...a.tracks)};
}
// a folder's contents: sub-folders and the albums right in it (a folder holding just one album opens that album)
function nodeItems(n, withOwn){
  const own = withOwn ? n.albums.map(a => ({name: a.t, path: a.path, kids: new Map(), albums: [a]})) : n.albums.map(a => ({name: a.t, path: a.path, kids: new Map(), albums: [a]}));
  const kids = [...n.kids.values(), ...own], by = sortF().by;
  return sortItems(kids.map(c => { const {as, nt, dur} = folderInfo(c), single = !c.kids.size && c.albums.length === 1 && !c.loose;
    if (single) return {...albumItem(c.albums[0]), ...(by === 'name' ? {sv: c.name} : {}), t: c.name, key: 'a:' + c.albums[0].k};
    return {node: c, sv: sortVal(by, c.name, as.filter(a => !a.l || as.length === 1)), key: 'f:' + c.path.join('/'), attr: `data-folder="${esc(c.path.join('/'))}"`, a: nodeCover(c), t: c.name, s: folderSub(as),
      m: metaText(nt, dur), dir: true, cl: cloud(...as.flatMap(a => a.tracks)), cls: away(...as.flatMap(a => a.tracks))}; }));
}
// every song of a folder in the order its lists show
function songsIn(n){ return [...nodeItems(n, false).flatMap(x => x.node ? songsIn(x.node) : songsOf(x.alb)), ...(n.loose ? songsOf(n.loose) : [])]; }
function folderSub(as){
  const al = as.filter(a => !a.l), on = al.filter(a => a.tracks.some(t => local.has(t.k))).length, all = al.length && as.every(a => allHere(a.tracks));
  return (al.length ? `앨범 ${al.length}장` : `개별곡 ${as.reduce((s, a) => s + a.tracks.length, 0)}곡`) + (all ? ' · 모두 폰에 있음' : on ? ` · ${on}장 폰에 있음` : '');
}
/* A long list is drawn in parts: what fits on the first screens at once, the rest a moment later in small pieces, so opening it does not stop the picture. */
let cutting = false, rest = null; const FIRST = 36, PIECE = 48;
const layRow = lv => lv < 3 ? [48, 62, 106][lv] : ((innerWidth - (lv === 3 ? 62 : 56)) / (lv === 3 ? 4 : 3) + (lv === 3 ? 57 : 61)) / (lv === 3 ? 4 : 3);   // height for each item
function layHtml(items, mode){
  const lv = levelOf(mode), cut = cutting && items.length > FIRST + PIECE; if (cut) rest = {items: items.slice(FIRST), lv};
  return `<div class="lay l${lv}" data-lay="${mode}">${itHtml(cut ? items.slice(0, FIRST) : items, lv)}${cut ? `<i class="lfill" style="height:${Math.round((items.length - FIRST) * layRow(lv))}px"></i>` : ''}</div>`;
}
function fillLay(all){
  const r = rest; if (!r) return; r.box ||= $('#view .lay'); const f = r.box?.querySelector('.lfill'); if (!f){ rest = null; return; }
  const l = r.items.splice(0, all ? r.items.length : PIECE); f.insertAdjacentHTML('beforebegin', itHtml(l, r.lv));
  if (r.items.length){ f.style.height = Math.round(r.items.length * layRow(r.lv)) + 'px'; setTimeout(() => { if (rest === r) fillLay(); }, 12); } else { f.remove(); rest = null; }
}
// the covers further down are fetched a few at a time while the list is at rest, so that scrolling only has to draw them; not on mobile data
let coversRun = 0, rolledAt = 0; addEventListener('scroll', () => { rolledAt = Date.now(); }, {passive: true});
async function coversAhead(box){
  const run = ++coversRun, nap = ms => new Promise(r => setTimeout(r, ms)); await nap(900);
  while (run === coversRun && box?.isConnected && box.closest('#view') && libFrom === 'pc' && !document.hidden && !info().metered){
    if (fingers || npOpen || lyOpen || Date.now() - rolledAt < 400){ await nap(300); continue; }
    const l = [...box.querySelectorAll('img[loading=lazy]')].slice(0, 4); if (!l.length) return;
    await Promise.race([Promise.all(l.map(i => new Promise(r => { i.addEventListener('load', r, {once: true}); i.addEventListener('error', r, {once: true}); i.loading = 'eager'; if (i.complete) r(); }))), nap(4000)]);
    await nap(30);
  }
}
function itHtml(items, lv){
  return items.map(x => `<button class="it${x.cls || ''}" data-key="${esc(x.key)}" ${x.attr}>${x.cv ?? cvHtml(x.a, '', lv > 1 ? 2 : 1)}<b class="t one">${esc(x.t)}</b><span class="s one">${x.cl}${esc(lv > 2 && x.vt ? x.vt : x.s)}</span><small class="m">${x.m}</small><span class="k">${lv < 3 && x.v ? `<span class="vl">${x.v}</span>` : ''}${x.dir ? `<i class="ch">${ic('right')}</i>` : ''}</span></button>`).join('');
}
VIEWS.folder = v => {
  const n = lib && nodeAt(v.path);
  if (!n) return backLink('보관함') + noLib();
  const up = v.path.length > 1 ? v.path[v.path.length - 2] : '보관함';
  let h = backLink(up) + headBig(n.name, (n.kids.size + n.albums.length ? sortFBtn() : '') + icb('shuffleFolder', 'shuffle', '이 폴더 셔플') + playBtn('playFolder', '이 폴더 재생'));
  h += layHtml(nodeItems(n, false), 'folders');
  if (n.loose) h += `<div class="sec"><b>개별곡</b><small>${n.loose.tracks.length}곡</small>${sortTBtn(n.loose)}</div>` + trackList(n.loose);
  return h;
};

// pinch: spread two fingers for bigger covers, pinch them together for more on the screen.
// The covers follow the fingers from one arrangement to the next, and finish by themselves when the fingers leave.
const PZ = Math.log(1.55);   // how far the fingers go for one step
let pinch = null, pz = null, pzRun = 0;
const fingerGap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 2 || dnd || !$('#sheet').hidden || npOpen || lyOpen) return;
  const lay = document.querySelector('#view .lay'); if (!lay) return;
  if (pz) pzEnd(pz.p > .5, true);   // the last one is still finishing
  const [a, b] = e.touches; pinch = {d: fingerGap(e), now: 0, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, mode: lay.dataset.lay, raf: 0};
  swipe = null; clearTimeout(longT);
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!pinch || e.touches.length !== 2) return;
  if (e.cancelable) e.preventDefault();
  pinch.now = fingerGap(e); pinch.raf ||= requestAnimationFrame(pzFrame);
}, {passive: false});
['touchend', 'touchcancel'].forEach(t => document.addEventListener(t, e => {
  if (!pinch || e.touches.length > 1) return;
  if (pinch.raf){ cancelAnimationFrame(pinch.raf); pzFrame(); }
  pinch = null; longFired = true; if (pz) pzEnd(pz.p > .35);
}, {passive: true}));
function pzFrame(){
  if (!pinch) return; pinch.raf = 0;
  let q = Math.log(pinch.now / pinch.d) / PZ;   // + bigger, - smaller; 1 is one step
  if (pz && Math.sign(q) !== pz.dir && Math.abs(q) > .02) pzEnd(false, true);
  if (pz && pz.dir * q >= 1){ const d = pz.dir; pzEnd(true, true); pinch.d *= Math.exp(d * PZ); q -= d; }
  if (!pz){ if (Math.abs(q) < .04) return; const lv = levelOf(pinch.mode) + Math.sign(q); if (lv < 0 || lv >= LEVELS){ pinch.d = pinch.now; return; } pzStart(lv, Math.sign(q)); }
  if (pz) pzPaint(Math.max(0, Math.min(1, pz.dir * q)));
}
// lays the list out the new way at once and holds everything that can be seen where it was; pzPaint then moves it over
function pzStart(lv, dir){ fillLay(true);
  const view = $('#view'), lay = view.querySelector('.lay'); if (!lay) return;
  const items = [...lay.children], cvs = items.map(x => x.firstElementChild), rect = x => x.getBoundingClientRect(), vh = innerHeight, seen = (r, m = 60) => r.bottom > -m && r.top < vh + m;
  const sibs = [...view.children].filter(x => x !== lay), sa = sibs.map(rect), a = cvs.map(rect), y0 = scrollY, was = lay.className, from = levelOf(pinch.mode);
  // rows to rows: each cover moves by itself. Where the number of columns changes, both arrangements grow or shrink around the album under the fingers and one fades into the other
  const mix = from > 2 || lv > 2, far = mix ? vh * .5 : 60;
  const ghost = document.createElement('div'); ghost.className = was + ' gh';
  let anchor = 0, best = 1e9;
  a.forEach((r, n) => { if (!seen(r)) return; const d = Math.hypot(r.left + r.width / 2 - pinch.x, r.top + r.height / 2 - pinch.y); if (d < best){ best = d; anchor = n; } });
  const boxes = a.map((r, n) => seen(r, far) ? rect(items[n]) : null), old = [];
  boxes.forEach((r, n) => { if (!r) return; const c = items[n].cloneNode(true); if (!mix) c.firstElementChild.replaceChildren(); else { const i = c.querySelector('img'); if (i){ i.loading = 'eager'; i.decoding = 'sync'; } old.push({el: c, x: r.left - a[anchor].left, y: r.top - a[anchor].top}); } c.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; ghost.append(c); });
  lay.className = 'lay l' + lv;
  const m = rect(cvs[anchor]); scrollTo(0, scrollY + m.top + m.height / 2 - a[anchor].top - a[anchor].height / 2);
  const sb = sibs.map(rect), b = cvs.map(rect), set = [];
  if (mix){ ghost.classList.add('mix'); const ib = items.map(rect); ib.forEach((r, n) => { if (seen(b[n], far)) set.push({el: items[n], x: r.left - b[anchor].left, y: r.top - b[anchor].top, l: r.left, t: r.top}); }); old.forEach((o, n) => { o.l = parseFloat(o.el.style.left); o.t = parseFloat(o.el.style.top); }); }
  else cvs.forEach((cv, n) => { if ((seen(a[n]) || seen(b[n])) && b[n].width) set.push({cv, a: a[n], b: b[n], tx: [...items[n].children].slice(1)}); });
  view.append(ghost);
  pz = {mix, old, A: a[anchor], B: b[anchor], lay, was, lv, dir, y0, set, ghost, sibs: sibs.map((x, n) => ({x, dy: sa[n].top - sb[n].top})), mode: pinch.mode, p: 0};
  if (mix) view.insertBefore(ghost, lay);   // the new one comes in over the old one
  for (const o of mix ? [...set, ...old] : []){ o.el.style.transformOrigin = '0 0'; o.el.style.willChange = 'transform,opacity'; }
  if (!mix) for (const o of set){ o.cv.style.transformOrigin = '0 0'; o.cv.style.willChange = 'transform'; }
}
function pzPaint(p){
  const z = pz, q = 1 - p; z.p = p;
  if (z.mix){
    const w = z.A.width + (z.B.width - z.A.width) * p, ax = z.A.left * q + z.B.left * p, ay = z.A.top * q + z.B.top * p, sn = w / z.B.width, so = w / z.A.width;
    const k = Math.max(0, Math.min(1, (p - .25) / .35)), on = k * k * (3 - 2 * k), oo = 1 - on;   // one arrangement at a time for most of the way
    for (const o of z.set){ o.el.style.transform = `translate3d(${ax + o.x * sn - o.l}px,${ay + o.y * sn - o.t}px,0) scale(${sn})`; o.el.style.opacity = on; }
    for (const o of z.old){ o.el.style.transform = `translate3d(${ax + o.x * so - o.l}px,${ay + o.y * so - o.t}px,0) scale(${so})`; o.el.style.opacity = oo; }
  } else for (const {cv, a, b, tx} of z.set){
    cv.style.transform = `translate3d(${(a.left - b.left) * q}px,${(a.top - b.top) * q}px,0) scale(${(b.width + (a.width - b.width) * q) / b.width})`;
    const o = String(Math.max(0, (p - .2) / .5)); for (const t of tx) t.style.opacity = o;
  }
  for (const {x, dy} of z.sibs) if (dy) x.style.transform = `translateY(${dy * q}px)`;
  if (!z.mix) z.ghost.style.opacity = String(Math.max(0, 1 - p * 2));
}
function pzEnd(go, now){
  cancelAnimationFrame(pzRun);
  const z = pz, done = () => {
    if (z.mix) for (const o of z.set) o.el.style.transform = o.el.style.transformOrigin = o.el.style.willChange = o.el.style.opacity = '';
    else for (const {cv, tx} of z.set){ cv.style.transform = cv.style.transformOrigin = cv.style.willChange = ''; for (const t of tx) t.style.opacity = ''; }
    for (const {x} of z.sibs) x.style.transform = '';
    z.ghost.remove(); pz = null;
    if (go){ setPref('lay.' + z.mode, z.lv); navigator.vibrate?.(8); } else { z.lay.className = z.was; scrollTo(0, z.y0); } };
  if (now || !z.lay.isConnected) return done();
  const from = z.p, to = go ? 1 : 0, ms = 90 + 170 * Math.abs(to - from), t0 = performance.now();
  const step = t => { if (pz !== z) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); pzPaint(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) pzRun = requestAnimationFrame(step); else done(); };
  pzRun = requestAnimationFrame(step);
}

// dragging a row by its handle: songs with the same stars, a playlist, the queue
let dnd = null;
function dndStart(row, y){
  const box = row.closest('[data-dnd]'); if (!box || dnd) return false;
  const all = [...box.children].filter(x => x.dataset.mv != null), rows = all.filter(x => x.dataset.g === row.dataset.g);
  // chosen songs go together: they gather around the one held, in the order they have, and land as one block
  const group = sel && sel.keys.has(row.dataset.play) ? rows.filter(x => sel.keys.has(x.dataset.play)) : [row], rest = rows.filter(x => !group.includes(x)), at = group.indexOf(row);
  const sc = row.closest('#sheet') || document.scrollingElement, tops = rows.map(x => x.offsetTop), from = rest.filter(x => rows.indexOf(x) < rows.indexOf(row)).length;
  dnd = {box, row, rows, group, rest, at, from, to: from, tops, y0: y, y, sc, s0: sc.scrollTop, moved: false, kind: box.dataset.dnd};
  swipe = null; longFired = true; for (const x of group) x.classList.add('lift'); box.classList.add('dragging'); navigator.vibrate?.(12);
  dnd.raf = requestAnimationFrame(dndRoll);
  return true;
}
const dndPut = (d, x, top) => { x.style.transform = `translateY(${top - d.tops[d.rows.indexOf(x)]}px)`; };
// where everything stands with the block before the to-th of the others
function dndLay(d, top){ const m = d.group.length; d.rest.forEach((x, k) => dndPut(d, x, d.tops[k < d.to ? k : k + m])); d.group.forEach((x, k) => dndPut(d, x, top + d.tops[k] - d.tops[0])); }
function dndPaint(){
  const d = dnd, m = d.group.length, last = d.rows.length - m; let dy = d.y - d.y0 + d.sc.scrollTop - d.s0;
  if (!d.moved && Math.abs(d.y - d.y0) > 6){ d.moved = true; if (m > 1){ d.box.classList.add('many'); setTimeout(() => d.box.classList.remove('many'), 170); } } if (!d.moved) return;
  const top = Math.max(d.tops[0], Math.min(d.tops[last], d.tops[d.rows.indexOf(d.row)] + dy - (d.tops[d.at] - d.tops[0])));
  let to = 0; for (let k = 1; k <= last; k++) if (Math.abs(d.tops[k] - top) < Math.abs(d.tops[to] - top)) to = k;
  if (to !== d.to){ d.to = to; navigator.vibrate?.(4); }
  dndLay(d, top); d.row.style.transform += ' scale(1.02)';
}
// near the top or the bottom the list rolls on by itself
function dndRoll(){
  const d = dnd; if (!d || d.end) return;
  const sheet = d.sc.id === 'sheet', top = sheet ? d.sc.getBoundingClientRect().top + 60 : 90, bot = sheet ? innerHeight - 70 : (sel ? $('#dock') : $('#mvbar')).getBoundingClientRect().top - 24;
  const v = d.y < top ? -(top - d.y) : d.y > bot ? d.y - bot : 0;
  if (v && d.moved){ d.sc.scrollTop += Math.max(-13, Math.min(13, v / 5)); dndPaint(); }
  d.raf = requestAnimationFrame(dndRoll);
}
function dndEnd(ok){
  const d = dnd; if (!d || d.end) return; d.end = true; cancelAnimationFrame(d.raf);
  const go = ok && d.moved, m = d.group.length; for (const x of d.group) x.style.transition = 'transform .16s cubic-bezier(.2,.75,.25,1)';
  const order = go ? [...d.rest.slice(0, d.to), ...d.group, ...d.rest.slice(d.to)] : d.rows, same = order.every((x, k) => x === d.rows[k]);
  if (go) dndLay(d, d.tops[d.to]); else d.rows.forEach(x => { x.style.transform = ''; });
  setTimeout(() => {
    dnd = null; d.box.classList.remove('dragging', 'many'); d.rows.forEach(x => { x.classList.remove('lift'); x.style.transition = x.style.transform = ''; });
    if (same) return;
    if (d.kind === 'queue'){ const to = order.indexOf(d.row), was = d.rows[to]; cmd('move', d.row.dataset.mv + ',' + was.dataset.mv); const y = d.sc.scrollTop; if (to > d.rows.indexOf(d.row)) was.after(d.row); else was.before(d.row); setTimeout(() => { if (d.box.isConnected && !dnd) queueSheet(y); }, 180); return; }
    const make = (k, ref, after) => d.kind === 'list' ? {t: 'listMove', id: here().id, k, ref, after} : {t: 'order', a: d.kind === 'arated' ? 1 : 0, k, ref, after}, K = d.group.map(x => x.dataset.mv);
    ops(K.map((k, n) => n ? make(k, K[n - 1], 1) : d.to ? make(k, d.rest[d.to - 1].dataset.mv, 1) : make(k, d.rest[0].dataset.mv, 0)));
    const y = scrollY; render(); scrollTo(0, y);
  }, d.moved ? 165 : 0);
}
document.addEventListener('touchstart', e => { const g = e.touches.length === 1 && e.target.closest('.grip'); if (g){ clearTimeout(longT); dndStart(g.closest('[data-mv]'), e.touches[0].clientY); } else if (dnd && e.touches.length > 1) dndEnd(false); }, {passive: true});
document.addEventListener('touchmove', e => { if (!dnd) return; if (e.cancelable) e.preventDefault(); if (dnd.end) return; dnd.y = e.touches[0].clientY; dndPaint(); }, {passive: false});
document.addEventListener('touchend', () => dndEnd(true), {passive: true});
document.addEventListener('touchcancel', () => dndEnd(false), {passive: true});

// swipe the library left / right: 폴더 ↔ 모든 앨범 ↔ 폰에 있는
let swipe = null;
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1 || sel || !['lib', 'rank'].includes(here().v) || npOpen || lyOpen || !$('#sheet').hidden) { swipe = null; return; }
  if (e.target.closest('.tabs,#dock')) { swipe = null; return; }
  swipe = {x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now()};
}, {passive: true});
document.addEventListener('touchend', e => {
  if (!swipe || pinch) { swipe = null; return; }
  const p = e.changedTouches[0], dx = p.clientX - swipe.x, dy = p.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
  if (here().v === 'rank'){ const n = perAt() + (dx < 0 ? 1 : -1); if (byPer(RANKS[here().n || 0][0]) && PERS[n]) pickPer(PERS[n][0]); return; }
  const cur = here().mode || pref('libMode', 'folders'), k = MODES.findIndex(m => m[0] === cur), nk = k + (dx < 0 ? 1 : -1);
  if (nk < 0 || nk >= MODES.length) return;
  switchMode(MODES[nk][0], dx < 0 ? 1 : -1);
}, {passive: true});
// swipe an inner screen (album, folder, playlist, settings pages…) either way: one step back, as in Poweramp.
// The page gets smaller under the finger; let go, it goes into the cover it was opened from. The one before is already waiting behind it
let sb = null;
function sbPaint(s){
  const W = innerWidth, H = innerHeight, q = .62 * Math.min(1, Math.abs(s.dx) / (W * .75)), b = s.b, k = lerp(1, b.w / W, q), x = lerp((W - W * k) / 2, b.x, q * q) + s.dx * .55 * (1 - q), y = lerp((H - H * k) * .42, b.y, q * q);
  s.at = {x, y, k}; s.g.style.transform = `translate3d(${x}px,${y}px,0) scale(${k})`; veilEl.style.opacity = s.veil = .65 * (1 - cl01(q * 1.4));
}
function sbStart(s){
  s.on = true; s.tab = tab; s.g = lift(); s.view = stacks[tab].pop(); arrive(); s.t = coverFrom(s.view); s.b = s.t?.b || {x: innerWidth * .36, y: innerHeight * .34, w: innerWidth * .28};
  if (s.t) s.t.c.style.visibility = 'hidden'; s.g.classList.add('card'); veil(.65);
}
// back to where it was: it stays
function sbStay(s, ms){
  s.done = true; const g = s.g; let a = null, over = false;
  s.fin = () => { if (over) return; over = true; a?.cancel(); if (s.t) s.t.c.style.visibility = ''; g.classList.remove('card'); g.style.pointerEvents = ''; if (ghost === g){ veil(0); stacks[s.tab].push(s.view); putBack(g); paintTabs(); } if (sb === s) sb = null; };
  if (!ms || !s.at) return s.fin();
  g.style.pointerEvents = 'auto';   // a touch now is meant for the page that is coming back
  veilEl.animate([{opacity: s.veil}, {opacity: .65}], {duration: ms}); a = g.animate([{transform: g.style.transform}, {transform: 'none'}], {duration: ms, easing: OUT, fill: 'forwards'}); a.finished.then(s.fin).catch(() => {});
}
// away: the page fades while it shrinks on, the cover comes out of it and lands in the list
function sbGo(s){
  const {g, t, b} = s, at = s.at, W = innerWidth, ms = 320, E = 'cubic-bezier(.22,.7,.25,1)'; sb = null; if (t) t.c.style.visibility = '';
  if (calmly.matches || !at){ g.remove(); if (ghost === g) ghost = null; veil(0); return; }
  const f = fxNew(); veil(s.veil || .001); fxAdd(f, veilEl, [{opacity: s.veil}, {opacity: 0}], {duration: 240});
  gone(g, [{transform: g.style.transform, opacity: 1}, {opacity: t ? 0 : .35, offset: .55}, {transform: `translate3d(${b.x}px,${b.y}px,0) scale(${b.w / W})`, opacity: 0}], ms, E);
  if (t){ const i = fly(f, t.src, {x: at.x, y: at.y, w: W * at.k}, b, [t.c], ms); f.an.at(-1).effect.updateTiming({easing: E}); fxAdd(f, i, [{opacity: 0}, {opacity: 1, offset: .38}, {opacity: 1}], {duration: ms, easing: 'linear'}); }
  fxWait(f);
}
document.addEventListener('touchstart', e => {
  if (sb?.done) sb.fin();   // a new touch does not wait for the page to come back
  if (e.touches.length !== 1){ if (sb?.on) sbStay(sb, 0); sb = null; return; }
  sb = null;
  if (stacks[tab].length < 2 || here().v === 'rank' || npOpen || lyOpen || moving || sel || dnd || !$('#sheet').hidden) return;   // the ranking uses the swipe for its periods
  if (!e.target.closest('#view') || e.target.closest('.stars.live,.car,.pgs,.gs,.grip,.tabs,input')) return;
  const p = e.touches[0]; sb = {x: p.clientX, y: p.clientY, dx: 0, on: false, lx: p.clientX, lt: e.timeStamp, vx: 0};
}, {passive: true});
document.addEventListener('touchmove', e => {
  const s = sb; if (!s || s.done) return;
  if (pinch || dnd || e.touches.length !== 1){ if (s.on) sbStay(s, 0); sb = null; return; }
  const p = e.touches[0], dx = p.clientX - s.x, dy = p.clientY - s.y;
  if (!s.on){
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * .8){ sb = null; return; }
    if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    s.x += Math.sign(dx) * 14; clearTimeout(longT); sbStart(s);
  }
  if (e.cancelable) e.preventDefault();
  const dt = e.timeStamp - s.lt; if (dt > 0){ s.vx = s.vx * .4 + (p.clientX - s.lx) / dt * .6; s.lx = p.clientX; s.lt = e.timeStamp; }
  s.dx = p.clientX - s.x; sbPaint(s);
}, {passive: false});
document.addEventListener('touchend', e => {
  const s = sb; if (!s || s.done) return; if (!s.on){ sb = null; return; }
  longFired = true;   // the finger's way was a swipe, not a tap
  const v = e.timeStamp - s.lt > 90 ? 0 : s.vx, dir = Math.sign(s.dx) || 1, going = Math.abs(s.dx) > innerWidth * .26 && v * dir > -.2 || Math.abs(s.dx) > 24 && v * dir > .45;
  if (!going) return sbStay(s, 220);
  sbGo(s);
}, {passive: true});
document.addEventListener('touchcancel', () => { if (sb && !sb.done){ if (sb.on) sbStay(sb, 160); else sb = null; } }, {passive: true});
function switchMode(mode, dir){
  setPref('libMode', mode); here().mode = mode; renderTop();
  const lay = document.querySelector('#view .lay, #view .empty');
  if (lay && dir) lay.animate([{transform: `translateX(${dir * 36}%)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)'});
}

/* ---------- album ---------- */
const tagWait = new Set();
async function needTags(k){
  const a = albumsByKey.get(k); if (!a || a.tg || tagWait.has(k) || libFrom !== 'pc') return;
  tagWait.add(k);
  try{ const r = await fetch('/pc/album?k=' + encodeURIComponent(k)); if (r.ok){ const j = await r.json();
    a.ar = j.ar; a.y = j.y; a.tg = 1; a.f = j.f;
    a.tracks.forEach(t => tracks.delete(t.k));
    a.tracks = a.f.map(([tk, t, ar, no, disc, dur]) => ({k: tk, t: t || fileTitle(tk), ar: ar || a.ar, no, disc, dur, a})); a.tracks.forEach(t => tracks.set(t.k, t));
    await fxIdle(); if (here().v === 'album' && here().k === k){ const y = scrollY; render(); scrollTo(0, y); } } }catch{}
  tagWait.delete(k);
}
function trackList(a, disc){
  const by = sortT(a).by, list = disc == null ? songsOf(a) : songsOf(a).filter(t => (t.disc || 1) === disc);
  return `<div class="tracks">${list.map((t, i) => `<div class="tr${nowKey() === t.k ? ' now' : ''}${away(t)}" role="button" data-play="${esc(t.k)}" data-ctx="album" data-long="track"><div class="nt"><em>${t.no || i + 1}</em><p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.dur ? fmt(t.dur) : '', t.ar && t.ar !== a.ar ? t.ar : ''].filter(Boolean).join(' · '))}</span></p></div>${cloud(t)}${by === 'plays' && lib.total[t.k] ? `<span class="vl">${lib.total[t.k]}회</span>` : rowStars(t.k)}${moreBtn(t.k)}</div>`).join('')}</div>`;
}
VIEWS.album = v => {
  const a = lib && albumsByKey.get(v.k);
  if (!a) return backLink('뒤로') + noLib();
  const n = a.tracks.filter(t => local.has(t.k)).length;
  const rated = a.tracks.map(t => isEx(t.k) ? 0 : rating(t.k)).filter(Boolean), avg = rated.length ? rated.reduce((s, x) => s + x, 0) / rated.length : 0;
  const upName = a.path.length > 1 ? a.path[a.path.length - 2] : '보관함';
  const discs = sortT(a).by === 'no' ? [...new Set(a.tracks.map(t => t.disc || 1))].sort((x, y) => x - y) : [];   // in any other order the discs are mixed
  if (discs.length && !discs.includes(v.disc)) v.disc = a.tracks.find(t => t.k === nowKey())?.disc || discs[0];
  return backLink(stacks[tab].length > 1 ? upName : '뒤로', icb('albumMenu', 'more', '앨범 메뉴')) + `<div class="alb">${cvHtml(a, '', 2)}<div><h2>${esc(a.l ? a.t + ' 개별곡' : a.t)}</h2><p>${esc([a.ar, a.y, a.tracks.length + '곡'].filter(Boolean).join(' · '))}</p>
    ${a.l ? '' : starHtml(albumRating(a.k), 's-alb', 'a:' + a.k)}${avg ? `<small>곡 평균 ${avg.toFixed(1)}점</small>` : ''}</div></div>
    <div class="acts">${icb('shuffleAlbum', 'shuffle', '셔플')}${n === a.tracks.length ? `<button class="ico" data-act="delAlbum" aria-label="폰에 있음">${have}</button>` : icb('getAlbum', 'save', '폰에 받기')}${icb('queueAlbum', 'plus', '큐에 넣기')}${sortTBtn(a)}<span class="one">${n && n < a.tracks.length ? `${n}곡 폰에 있음` : ''}</span>${playBtn('playAlbum')}</div>`
    + (discs.length > 1 ? `<div class="tabs dc">${discs.map(d => `<button data-disc="${d}" class="${d === v.disc ? 'on' : ''}">Disc ${d}</button>`).join('')}</div>` : '')
    + trackList(a, discs.length > 1 ? v.disc : null);
};

/* ---------- search ---------- */
VIEWS.search = v => headBig('검색') + `<div id="sres">${searchHtml(v.q || '')}</div><label class="sf">${ic('search')}<input id="q" type="text" placeholder="앨범, 곡, 아티스트, 검색 태그" value="${esc(v.q || '')}" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false"><button data-act="clearQ" aria-label="지우기"${v.q ? '' : ' hidden'}>${ic('x')}</button></label>`;
function markQ(text, q){ q = q.trim(); const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length)); }
// the PC's search tags (search_tags.txt): words given to a folder find every album inside it
let stagFor = null, stags = new Map();
function tagHit(a, n){
  if (stagFor !== lib){ stagFor = lib; stags = new Map((lib.stags || []).map(([p, w]) => [p, w.split(',').map(norm).filter(Boolean)])); }
  for (let p = a.k.replace(/\/$/, ''); p; p = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''){ const w = stags.get(p); if (w && w.some(x => x.includes(n))) return true; }
  return false;
}
function searchHtml(q){
  if (!lib) return noLib();
  const n = norm(q); if (!n) return '';
  const own = lib.albums.filter(a => norm(a.k).includes(n) || norm(a.t).includes(n) || norm(a.ar).includes(n)), has = new Set(own);
  const found = [...own, ...lib.albums.filter(a => !has.has(a) && tagHit(a, n))], as = here().allA ? found : found.slice(0, 30);
  const ts = []; for (const t of tracks.values()){ if (norm(t.t).includes(n) || norm(t.ar).includes(n)) ts.push(t); if (ts.length >= 60) break; }
  if (!as.length && !ts.length) return `<p class="empty">「${esc(q)}」에 맞는 게 없어요.</p>`;
  return (as.length ? `<div class="sec"><b>앨범</b><small>${found.length}장</small></div><div class="rows">${as.map(a => `<div class="row${away(...a.tracks)}" role="button" data-album="${esc(a.k)}">${cvHtml(a)}<p><b class="one">${markQ(a.l ? a.t + ' 개별곡' : a.t, q)}</b><span class="one">${cloud(...a.tracks)}${esc([a.ar, a.tracks.length + '곡'].filter(Boolean).join(' · '))}</span></p><button class="mo pl" data-playalb="${esc(a.k)}" aria-label="재생">${icf('play')}</button></div>`).join('')}</div>${found.length > as.length ? `<button class="lk tda" data-act="allAlbums">앨범 ${found.length}장 모두 보기</button>` : ''}` : '')
    + (ts.length ? `<div class="sec"><b>곡</b><small>${ts.length}${ts.length >= 60 ? '곡 넘게' : '곡'}</small></div><div class="rows">${ts.map(t => songRow(t, {name: markQ(t.t, q)})).join('')}</div>` : '');
}
function openFind(q){ if (tab !== 'find') goTab('find'); stacks.find.length = 1; stacks.find[0].q = q; stacks.find[0].allA = false; render(); scrollTo(0, 0); }
document.addEventListener('input', e => { if (e.target.id === 'q'){ here().q = e.target.value; here().allA = false; $('#sres').innerHTML = searchHtml(e.target.value); $('.sf button').hidden = !e.target.value; scrollTo(0, 0); } });

/* ---------- playlists ---------- */
const listSub = l => { const ts = l.items.map(k => tracks.get(k)).filter(Boolean), n = ts.filter(t => local.has(t.k)).length, dur = ts.reduce((s, t) => s + (t.dur || 0), 0);
  return [l.items.length + '곡', dur ? fmt(dur) : '', n ? (n === l.items.length ? '모두 폰에 있음' : n + '곡 폰에 있음') : ''].filter(Boolean).join(' · '); };
VIEWS.lists = () => {
  let h = headBig('재생목록', icb('newList', 'plus', '새 재생목록'));
  const q = queueNow();
  h += `<div class="rows"><button class="row" data-act="queue"><span class="cv qi">${ic('queue')}</span><p><b>큐</b><span>${q.items.length ? q.items.length + '곡' : '비어 있음'}</span></p></button>`;
  if (!lib) return h + '</div>' + noLib();
  h += lib.lists.map(l => `<button class="row" data-list="${esc(l.id)}"${canEdit() ? ' data-long="list"' : ''}>${cvHtml(l.items.map(k => tracks.get(k)).find(Boolean)?.a)}<p><b class="one">${esc(l.name)}</b><span class="one">${listSub(l)}</span></p><i class="ch">${ic('right')}</i></button>`).join('') + '</div>';
  if (!lib.lists.length) h += `<p class="empty">PC에서 만든 재생목록이 여기 나와요.</p>`;
  return h;
};
VIEWS.list = v => {
  const l = lib?.lists.find(x => x.id === v.id);
  if (!l) return backLink('재생목록') + noLib();
  const ts = l.items.map(k => tracks.get(k)).filter(Boolean);
  return backLink('재생목록', canEdit() ? icb('listMenu', 'more', '재생목록 메뉴') : '') + headBig(l.name) + `<div class="acts">${icb('shuffleList', 'shuffle', '셔플')}${allHere(ts) ? `<span class="ico">${have}</span>` : icb('getList', 'save', '폰에 받기')}<span class="one">${listSub(l)}</span>${playBtn('playList')}</div>`
    + `<div class="rows"${canEdit() ? ' data-dnd="list"' : ''}>${ts.map(t => songRow(t, {ctx: 'list', mv: `data-mv="${esc(t.k)}"`, end: rowStars(t.k) + moreBtn(t.k) + grip})).join('')}</div>`
    + (ts.length ? '' : '<p class="empty">아직 곡이 없어요.<br>곡의 메뉴에서 「재생목록에 넣기」를 누르면 들어가요.</p>');
};

/* ---------- songs on the phone ---------- */
VIEWS.phone = () => {
  let h = backLink(prevName()) + headBig('폰에 받은 음악');
  if (!lib) return h + noLib();
  const list = lib.albums.filter(a => a.tracks.some(t => local.has(t.k)));
  const n = list.reduce((s, a) => s + a.tracks.filter(t => local.has(t.k)).length, 0);
  h += `<p class="note">${n}곡 · 앨범 ${list.length}개 · 폰의 「${esc(rootOf())}」 폴더에 PC와 같은 구조로 들어 있어요.</p>`;
  return h + (list.length ? `<div class="rows">${list.map(a => { const have = a.tracks.filter(t => local.has(t.k)).length;
    return `<div class="row">${cvHtml(a)}<p data-album="${esc(a.k)}"><b class="one">${esc(a.t)}</b><span class="one">${have}/${a.tracks.length}곡${a.ar ? ' · ' + esc(a.ar) : ''}</span></p><button class="mo" data-del="${esc(a.k)}" aria-label="폰에서 지우기">${ic('trash')}</button></div>`; }).join('')}</div>` : '');
};

/* ---------- settings ---------- */
let setForm = false, setMsg = '', upd = null, updBusy = '';
const tgRow = (k, t, sub, on, off) => `<button class="r" data-flag="${k}"${off ? ' disabled' : ''}><p><b>${t}</b><span>${sub}</span></p><span class="tg${on ? ' on' : ''}"></span></button>`;
// a few choices side by side
const segRow = (k, t, l, now) => `<div class="r sgr"><b>${t}</b><div class="sg" role="group" aria-label="${t}">${l.map(([v, x]) => `<button data-seg="${k}" data-val="${v}" class="${String(v) === String(now) ? 'on' : ''}" aria-pressed="${String(v) === String(now)}">${x}</button>`).join('')}</div></div>`;
const JOINS = [['plain', '그대로'], ['gap', '갭리스'], ['fade', '크로스페이드']], ENDS = [['0', '다음 곡'], ['1', '멈추기']], joinOf = I => I.xfade ? 'fade' : I.gapless ? 'gap' : 'plain';
const xfRow = (id, n) => `<div class="r xf"><p><b>겹치는 시간</b><em>${n}초</em><input type="range" id="${id}" min="1" max="12" step="1" value="${n}" style="--v:${(n - 1) / 11 * 100}%" aria-label="겹치는 시간"></p></div>`;
function segPick(k, v){
  const I = info();
  if (k === 'join'){ if (v === 'fade') SA?.setXfade(pref('xfLast', 5)); else if (I.xfade){ setPref('xfLast', I.xfade); SA?.setXfade(0); } SA?.setFlag('gapless', v !== 'plain'); }
  else if (k === 'stop' || k === 'boxStop') SA?.setFlag(k, v === '1');
  else if (k === 'boxJoin') SA?.setBoxJoin(v, I.boxXfade || 5);
  else if (k === 'boxSkip'){ setPref(k, +v); $('#bxb').dataset.k = ''; bxBar(); }
  infoNow = null; const y = scrollY; render(); scrollTo(0, y);
}
const xfText = n => n ? n + '초' : '끔';
document.addEventListener('input', e => { if (!/^b?xf$/.test(e.target.id)) return; const n = +e.target.value; e.target.style.setProperty('--v', (n - 1) / 11 * 100 + '%'); e.target.parentElement.querySelector('em').textContent = n + '초'; });
document.addEventListener('change', e => { if (!/^b?xf$/.test(e.target.id)) return; const n = +e.target.value; e.target.id === 'xf' ? SA?.setXfade(n) : SA?.setBoxJoin('fade', n); infoNow = null; });
const SETP = [
  [['pc', 'PC 연결', 'sPc', I => I.configured ? `${I.pc || 'PC'} · ${libFrom === 'pc' ? '연결됨' : libFrom ? '연결 안 됨' : '연결하는 중'}` : '아직 연결하지 않았어요']],
  [['play', '재생', 'sPlay', I => I.xfade ? `크로스페이드 ${xfText(I.xfade)}` : I.gapless ? '갭리스' : '곡 사이 그대로'], ['data', '데이터와 받기', 'sData', I => I.wifiOnly ? '와이파이에서만 받기' : '모바일 데이터로도 받기'], ['phone', '폰의 음악', 'sPhone', () => `${local.size}곡 · ${rootOf()} 폴더`]],
  [['pa', 'Poweramp 동기화', 'sSync', I => !I.pa ? '폰에 Poweramp가 없어요' : syncBusy ? '동기화하는 중…' : I.lastSync ? whenText(I.lastSync) + '에 마쳤어요' : '아직 한 적이 없어요']],
  [['look', '화면', 'sLook', () => `배경과 글꼴 · ${FONTS.find(f => f[0] === fontNow())[1]}`], ['app', '앱 정보', 'sApp', I => upd ? `새 버전 ${upd.number}이 있어요` : `버전 ${I.version}`]],
];
const setName = p => SETP.flat().find(x => x[0] === p)[1];
// what the back button leads to
const prevName = () => { const p = stacks[tab][stacks[tab].length - 2]; return p?.v === 'setp' ? setName(p.p) : p?.v === 'tidy' ? '폰 음악 정리' : '설정'; };
const syncAlert = I => I.syncWaiting || syncPlan?.conflicts?.length ? `<div class="alert"><b>고를 것이 있어요</b><span>폰과 PC에서 다르게 바꾼 별점이 있어요. 어느 쪽을 남길지 골라야 자동 동기화가 이어져요.</span><button class="btn p" data-act="syncNow">지금 고르기</button></div>` : '';
const goRow = (act, b, sub, end = '') => `<button class="r" data-act="${act}"><p><b>${b}</b>${sub ? `<span>${sub}</span>` : ''}</p>${end}<i class="ch">${ic('right')}</i></button>`;
const pcForm = I => `<div class="card"><div class="form"><label>PC 주소 (PC의 「폰 연결」에 나오는 100.으로 시작하는 주소)</label><input id="f-host" inputmode="decimal" placeholder="100.x.x.x" value="${esc(I.host || '')}">
      <label>연결 코드 (6자리)</label><input id="f-code" inputmode="numeric" maxlength="7" placeholder="123 456" value="${esc(I.code || '')}">
      ${setMsg ? `<div class="msg">${esc(setMsg)}</div>` : ''}<div style="display:flex;gap:8px"><button class="btn p" data-act="savePc" style="flex:1;justify-content:center">연결</button>${I.configured ? '<button class="btn" data-act="cancelPc">취소</button>' : ''}</div></div></div>`;
VIEWS.set = () => {
  const I = info(); let h = headBig('설정') + '<div class="set">' + syncAlert(I);
  if (!I.storage || !I.notif){
    h += `<div class="h">허용이 필요해요</div><div class="card">`;
    if (!I.storage) h += `<button class="r" data-act="storagePerm"><p><b>모든 파일 접근</b><span>폰에 곡을 받아 두고 재생하려면 필요해요</span></p><em>허용</em></button>`;
    if (!I.notif) h += `<button class="r" data-act="notifPerm"><p><b>알림</b><span>화면이 꺼져도 재생을 조절하는 알림에 필요해요</span></p><em>허용</em></button>`;
    h += `</div>`;
  }
  if (!I.configured) h += `<div class="h">PC 연결</div>` + pcForm(I);
  return h + SETP.map(g => g.filter(x => x[0] !== 'pc' || I.configured)).filter(g => g.length).map(g => `<div class="card gp">${g.map(([p, n, i, sub]) => `<button class="r" data-setp="${p}"><span class="sic">${ic(i)}</span><p><b>${n}</b><span class="one">${esc(sub(I))}</span></p>${p === 'app' && upd || p === 'pa' && I.syncWaiting ? '<u class="new"></u>' : ''}<i class="ch">${ic('right')}</i></button>`).join('')}</div>`).join('') + '</div>';
};
const SETV = {
  pc: I => (setForm || !I.configured ? pcForm(I) : `<div class="card"><div class="r"><span class="dot ${libFrom === 'pc' ? 'ok' : 'bad'}"></span><p><b>${esc(I.pc || 'PC')}</b><span>${esc(I.host)}${libFrom === 'pc' ? ' · 연결됨' : ' · 연결 안 됨'}${I.pending ? ` · 보낼 변경 ${I.pending}개` : ''}</span></p><button class="lk" data-act="editPc">바꾸기</button></div></div>`)
    + `<div class="h">보관함</div><div class="card">${goRow('reload', '보관함 새로 받기', lib ? `앨범 ${lib.albums.length}장 · ${tracks.size}곡` : '아직 없음')}</div>`,
  play: I => `<div class="card">${segRow('join', '곡이 넘어갈 때', JOINS, joinOf(I))}${I.xfade ? xfRow('xf', I.xfade) + tgRow('xfadeAlbum', '같은 앨범 안에서도 겹치기', '끄면 한 앨범의 이어지는 곡은 겹치지 않고 바로 이어져요', I.xfadeAlbum) : ''}${segRow('stop', '곡이 끝나면', ENDS, I.stop ? 1 : 0)}</div>
    <div class="card gp">${tgRow('ahead', '다음 곡 미리 받기', '신호가 약해도 이어서 들어요. 와이파이에서는 두 곡, 데이터로는 한 곡을 받아요', I.ahead)}${tgRow('soft', '부드럽게 켜고 끄기', '재생하거나 멈출 때, 직접 곡을 넘길 때 소리가 서서히 바뀌어요', I.soft !== false)}</div>`,
  data: I => `<div class="card">${tgRow('warnData', '데이터로 들을 때 먼저 묻기', 'FLAC은 한 곡에 30~40MB예요', I.warnData)}${tgRow('wifiOnly', '와이파이에서만 받기', '폰에 곡을 받을 때 적용돼요', I.wifiOnly)}</div>`,
  phone: () => `<div class="card">${goRow('phoneView', '폰에 받은 음악', '', `<em class="v">${local.size}곡</em>`)}${goRow('rootView', '음악 폴더', esc(rootOf()))}${goRow('tidyView', '폰 음악 정리', '원래 폰에 있던 곡을 PC와 같은 폴더로 옮겨요')}</div>`,
  pa: I => syncAlert(I) + (!I.pa ? `<div class="card"><div class="r"><p><b>Poweramp가 없어요</b><span>Poweramp를 설치하면 별점, 들은 횟수, 재생목록을 맞춰요</span></p></div></div>`
    : `<div class="card"><div class="r"><p><b>마지막 동기화</b><span>${I.lastSync ? esc(whenText(I.lastSync) + ' · ' + (I.lastSyncText || '')) : '아직 한 적이 없어요'}</span></p></div>${tgRow('autoSync', '자동으로 동기화하기', '앱을 열 때와 와이파이에서 3시간마다', I.autoSync)}</div><button class="btn p w sy" data-act="syncNow"${syncBusy ? ' disabled' : ''}>${syncBusy ? '동기화하는 중…' : '지금 동기화'}</button>`),
  look: () => `<div class="h">배경</div>${ambPick()}
    <div class="h">글꼴</div><div class="card">${goRow('fontPick', '앱 글꼴', `<i style="font-family:${FONTS.find(f => f[0] === fontNow())[2]}">${FONTS.find(f => f[0] === fontNow())[1]} · 가나다 ABC あいう</i>`)}${goRow('titleFont', '곡 제목 글꼴', `${tfontNow()[1]} · 재생 화면과 가사 화면`)}</div>`,
  app: I => `<div class="card">${goRow('update', upd ? `새 버전 ${upd.number} 설치` : '업데이트 확인', updBusy || `지금 버전 ${I.version}`)}${goRow('hitches', '재생 끊김 기록', I.hitches ? `${I.hitches}번 기록했어요` : '아직 끊긴 적이 없어요')}</div>` + notesHtml(I),
};
// what changed: the list that came with the app, and above it what a newer version brings
let notes = null, notesAll = false;
function notesHtml(I){
  if (!notes){ notes = []; fetch('/web/notes.json').then(r => r.json()).then(l => { notes = l; if (here().v === 'setp' && here().p === 'app'){ const y = scrollY; render(); scrollTo(0, y); } }).catch(() => {}); }
  const fresh = (upd?.notes || []).filter(x => x.n > I.version), old = notes.filter(x => !fresh.some(f => f.n === x.n)), list = notesAll ? old : old.slice(0, 6); if (!fresh.length && !old.length) return '';
  const one = (x, tag) => `<div class="ptn"><h4>빌드 ${x.n}<span>${+x.d.slice(5, 7)}월 ${+x.d.slice(8)}일</span>${tag ? `<em>${tag}</em>` : ''}</h4><ul>${x.l.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
  return `<div class="h">패치노트</div>${fresh.length ? `<div class="card ptw">${fresh.map(x => one(x, '새 버전')).join('')}</div>` : ''}<div class="card${fresh.length ? ' gp' : ''}">${list.map(x => one(x, x.n === I.version ? '지금 버전' : '')).join('')}${list.length < old.length ? '<button class="r" data-act="notesAll"><p><b class="ac">지난 내역 모두 보기</b></p></button>' : ''}</div>`;
}
VIEWS.setp = v => backLink('설정') + headBig(setName(v.p), v.p === 'app' ? `<button class="ico lkb${pref('boxKey', false) ? ' on' : ''}" data-act="lock" aria-pressed="${pref('boxKey', false)}" aria-label="자물쇠">${ic('lock')}</button>` : '') + `<div class="set">${SETV[v.p](info())}</div>`;
function whenText(t){ const d = new Date(t), now = new Date(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; return dayKey(d) === dayKey(now) ? '오늘 ' + hm : `${d.getMonth() + 1}월 ${d.getDate()}일 ${hm}`; }

/* ---------- Poweramp sync ---------- */
let syncPlan = null, syncBusy = false, syncPick = {};
async function syncNow(){
  if (syncBusy) return; syncBusy = true; render();
  try{
    syncPlan = (await run('sync'));
    if (syncPlan.conflicts?.length){ syncBusy = false; syncPick = {}; render(); return conflictSheet(); }
    await syncFinish({});
  }catch(e){ toast(e.message, 4000); }
  syncBusy = false; render();
}
async function syncFinish(choices){
  syncBusy = true;
  try{ const r = (await run('syncFinish', choices)); syncPlan = null; const sm = r.summary || {};
    const stars = (sm.toPcRatings || 0) + (sm.toPhoneRatings || 0) + (sm.conflicts || 0);
    toast(stars || sm.toPcPlays || sm.lists ? `동기화했어요 · 별점 ${stars}곡 · Poweramp에서 들은 ${sm.toPcPlays || 0}회` : '동기화했어요 · 바뀐 것 없음', 4000);
    loadLibrary(true);
  }catch(e){ toast(e.message, 4000); }
  syncBusy = false; render();
}
function conflictSheet(){
  const cf = syncPlan.conflicts;
  openSheet(`<h3>남길 별점을 골라 주세요</h3><p class="txt">폰(Poweramp)과 PC에서 다르게 바꾼 곡이에요. 안 고르면 PC 쪽을 남겨요.</p>
    ${cf.map(c => { const pick = syncPick[c.k] || 'pc'; return `<div class="cf"><p><b class="one">${esc(c.title)}</b><span class="one">${esc(c.sub || '')}</span></p><div class="pick">
      <button data-pick="${esc(c.k)}|pc" class="${pick === 'pc' ? 'on' : ''}">PC ${starHtml(c.pc, 's-sm')}</button><button data-pick="${esc(c.k)}|phone" class="${pick === 'phone' ? 'on' : ''}">폰 ${starHtml(c.phone, 's-sm')}</button></div></div>`; }).join('')}
    <div class="acts2"><button class="btn" data-act="closeSheet">나중에</button><button class="btn p" data-act="syncGo">이대로 동기화</button></div>`);
}

/* ---------- the player ---------- */
let lastState = null, stateAt = 0, npOpen = false, npLyr = null, npLyrK = null, dataOk = false;
// Android runs a phone function only when it gets exactly as many values as it was written for: always two here
/* ---------- the PC's player in the hand: while this is on, every song tapped plays on the PC, and the player, the queue and the bar show the PC's.
   The phone's own player rests meanwhile and is found again as it was. ---------- */
let rm = null, rmHome = null, rmOld = false;
const RM_CMD = new Set(['toggle', 'next', 'prev', 'seek', 'shuffle', 'repeat', 'addNext', 'addEnd', 'jump', 'remove', 'move', 'clear']);
const rmIt = it => { if (!it) return null; const t = tracks.get(it.k); return t ? {...itemOf(t), ...(it.qp != null ? {qp: it.qp} : {})} : {...it, cv: ''}; };
function rmGot(s){
  if (!rm) return; rm.bad = 0; if (s.q) rm.q = s.q; rm.qv = s.qv; if (!rm.volOn) rm.vol = s.vol;
  const st = {...s, q: null, rm: true, item: rmIt(s.item), nx: rmIt(s.nx), pv: rmIt(s.pv), counted: countedSeen};
  if (st.playing && lastState?.rm && lastState.playing && nowKey() === st.item?.k && Math.abs(st.at - posNow() * 1000) < 700) st.at = posNow() * 1000;   // the answer's way through the air is not a jump in the song
  SA_state(st); rmVol();
}
async function rmSend(c, a){
  const me = rm, n = ++me.seq;
  if (c === 'toggle' && lastState?.item) SA_state({...lastState, at: posNow() * 1000, playing: !lastState.playing, buffering: false});
  try{ const s = await run('remote', {c, a, qv: me.qv}); if (rm === me && n === me.seq) rmGot(s); }catch(e){ if (rm === me) toast(e.message, 3500); }
}
async function rmPoll(){
  const me = rm; if (!me || me.busy || document.hidden) return; me.busy = true; const n = me.seq;
  try{ const s = await run('remote', {qv: me.qv}); if (rm === me && n === me.seq) rmGot(s); }
  catch(e){ if (rm === me && ++me.bad >= 2 && lastState?.item) SA_state({...lastState, at: posNow() * 1000, playing: false, buffering: false, err: 'PC와 연결이 끊겼어요'}); }
  me.busy = false;
}
async function rmOn(){
  if (rm || !SA) return; let s; try{ s = await run('remote', {}); }catch(e){ return toast(e.message, 3500); }
  if (!s.item) return toast('PC에서 재생 중인 곡이 없어요'); if (rm) return;
  if (lastState?.playing) SA.cmd('pause', ''); rm = {seq: 0, bad: 0, q: [], qv: null, vol: 0, since: Date.now()}; rm.t = setInterval(rmPoll, 1000); SA.setRemote(true); $('#app').classList.add('remote'); rmHome = null; npDrawn = ''; rmGot(s); rmRow(); openNp();
}
function rmOff(why){
  if (!rm) return; clearInterval(rm.t); rm = null; SA.setRemote(false); $('#app').classList.remove('remote'); npDrawn = ''; if (npOpen) closeNp(); if (!$('#sheet').hidden) closeSheet();
  let s = null; try{ s = JSON.parse(SA.state()); }catch{} lastState = null; if (s) SA_state({...s, counted: countedSeen}); if (why) toast(why, 3000); setTimeout(rmLook, 400);
}
// the row on the first screen: only while music plays on the PC
const rmRowHtml = () => !rmHome || rm ? '' : `<button class="rmh" data-act="rmOn">${cvHtml(albumsByKey.get(rmHome.ak) || {k: rmHome.ak, cv: rmHome.cv}, '', 2)}<p><small>${ic('mon')}PC에서 재생 중</small><b class="one">${esc(rmHome.t)}<span>${esc(rmHome.ar)}</span></b></p><em>리모컨</em></button>`;
function rmRow(){ const e = $('#rmh'); if (!e) return; const h = rmRowHtml(); if (e.dataset.h !== h){ e.dataset.h = h; e.innerHTML = h; } }
async function rmLook(){
  if (rm || rmOld || !SA || document.hidden || libFrom !== 'pc' || dig) return;
  try{ const s = await run('remote', {qv: 'no'}); if (rm) return; rmHome = s.playing ? rmIt(s.item) : null; }catch(e){ rmHome = null; if (/없는 주소/.test(e.message)) rmOld = true; }   // an older PC app
  rmRow();
}
setInterval(() => { if (here().v === 'home' && !npOpen) rmLook(); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) rm ? rmPoll() : rmLook(); });
// the PC's volume: the bar in the player, and the phone's volume keys
function rmVol(){ const i = $('#np .rmv input'); if (!i || !rm) return; if (!rm.volOn) i.value = rm.vol; i.style.setProperty('--v', i.value + '%'); $('#np .rmv span').textContent = i.value; }
function rmSetVol(v){ if (!rm) return; rm.vol = Math.max(0, Math.min(100, v)); rm.volOn = true; rmVol(); clearTimeout(rm.vt); const me = rm; rm.vt = setTimeout(async () => { await rmSend('vol', me.vol); setTimeout(() => { me.volOn = false; }, 300); }, 70); }
window.SA_vol = d => { if (!rm) return; rmSetVol(rm.vol + d * 4); const i = $('#np .rmv input'); if (i){ i.value = rm.vol; rmVol(); } if (!npOpen) toast(`PC 음량 ${rm.vol}`, 900); };
document.addEventListener('input', e => { if (e.target.closest('.rmv')) rmSetVol(+e.target.value); });

const cmd = (c, arg) => { if (rm && RM_CMD.has(c)) return rmSend(c, c === 'addNext' || c === 'addEnd' ? JSON.parse(arg).map(x => x.k) : arg == null ? '' : String(arg)); if (SA) SA.cmd(c, arg == null ? '' : String(arg)); };
const nowKey = () => lastState?.item?.k || null;
const itemOf = t => ({k: t.k, t: t.t, ar: t.ar || '', al: t.a.l ? '' : t.a.t, ak: t.a.k, cv: t.a.cv || '', d: t.dur || 0});
function queueNow(){ if (rm) return {items: rm.q.map(rmIt), pos: lastState?.pos ?? -1}; try{ return SA ? JSON.parse(SA.queue()) : {items: [], pos: -1}; }catch{ return {items: [], pos: -1}; } }

async function okToStream(list){
  if (!SA || dataOk || rm) return true;
  const I = info(); if (!I.metered || !I.warnData) return true;
  if (list.every(t => local.has(t.k))) return true;
  return new Promise(res => {
    openSheet(`<h3>데이터로 스트리밍할까요?</h3><p class="txt">지금 와이파이가 아니에요. 폰에 없는 곡은 PC에서 받아 오며 재생해요. FLAC은 한 곡에 30~40MB예요.</p>
      <div class="acts2"><button class="btn" data-r="0">취소</button><button class="btn p" data-r="1">계속 듣기</button></div>`);
    $('#sheet').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; closeSheet(); if (b.dataset.r === '1') dataOk = true; res(b.dataset.r === '1'); };
  });
}
async function playList(list, start = 0, shuffle){
  if (libFrom === 'cache'){   // only what is on the phone can play
    const at = list.findIndex((t, n) => n >= start && local.has(t.k)), k = list[at]?.k; list = list.filter(t => local.has(t.k)); start = Math.max(0, list.findIndex(t => t.k === k));
    if (!list.length){ toast('폰에 받은 곡이 없어요. PC에 연결되면 들을 수 있어요', 3500); return; }
  }
  if (!list.length) return;
  if (!(await okToStream(list.slice(start, start + 3)))) return;
  if (!SA){ toast('폰 앱 안에서만 재생돼요'); return; }
  if (rm) return rmSend('start', {keys: list.map(t => t.k), at: start, shuffle: shuffle ?? null});
  if (shuffle != null) cmd('shuffle', shuffle ? '1' : '0');
  SA.play(JSON.stringify(list.map(itemOf)), start, 0);
}
function playTrackIn(k, ctx, el){
  const t = tracks.get(k); if (!t) return;
  if (libFrom === 'cache' && !local.has(k) && nowKey() !== k){ toast('폰에 없는 곡이에요. PC에 연결되면 들을 수 있어요', 3500); return; }
  let list = songsOf(t.a);
  if (ctx === 'list'){ const l = lib.lists.find(x => x.id === here().id); if (l) list = l.items.map(x => tracks.get(x)).filter(Boolean); }
  else if (ctx === 'rank') list = rankItems(el.closest('[data-rk]').dataset.rk, rankPer, false).map(x => x.t);
  if (nowKey() === k && lastState){ cmd('toggle'); return; }
  playList(list, Math.max(0, list.indexOf(t)));   // shuffle stays as it was: the song tapped comes first, the rest is mixed
}
// mixed play: the queue keeps the order of the library and shuffle is switched on, so the player shows it and switching it off goes on in order
function playMixed(list){
  if (libFrom === 'cache' && list.some(t => local.has(t.k))) list = list.filter(t => local.has(t.k));
  if (list.length > 400){ const some = new Set(shuffled(list).slice(0, 400)); list = list.filter(t => some.has(t)); }
  playList(list, Math.floor(Math.random() * list.length), true);
}
function shuffled(list){ const a = [...list]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

window.SA_state = s => {
  if (bxState(s)) return;
  if (rm && !s.rm){   // the phone's own player speaks
    if (s.counted !== countedSeen){ countedSeen = s.counted; if (s.counted && lib) applyOp({t: 'play', k: s.counted, day: dayKey()}); }
    if (!s.playing || Date.now() - rm.since < 2000) return; rmOff();   // started from the notification or the headphones: then it is the phone's turn
  }
  const prevK = nowKey(), prevQv = lastState?.qv;
  lastState = s; stateAt = performance.now();
  if (dig){ dgPaint(); if (s.counted !== countedSeen){ countedSeen = s.counted; if (s.counted && lib) applyOp({t: 'play', k: s.counted, day: dayKey()}); } return; }   // a match lies over everything else
  if (s.trial){ if (Date.now() - dgLeft > 1000){ dgLeft = Date.now(); cmd('tryEnd'); } return; }   // left over: the page was loaded anew in the middle of a match
  paintMini(); if (npOpen) paintNp(); else if (prevK !== nowKey() || !npDrawn) (window.requestIdleCallback || setTimeout)(() => { if (!npOpen && lastState?.item) paintNp(); });   // made ready while nobody is looking
  if (lyOpen){ if (prevK !== nowKey()) openLy(lyFrom); else paintLyDock(); }
  paintAmbient();
  setIcon($('#today-pp'), todayOn() ? 'pause' : 'play');
  const qn = $('#qa-n'), qt = qaText(); if (qn && qn.textContent !== qt) qn.textContent = qt;
  if (prevK !== nowKey() && here().v === 'home' && !npOpen && lib && Date.now() - pgTouch > 1200 && !dnd){ const y = scrollY; render(); scrollTo(0, y); }
  else if (prevK !== nowKey()){ document.querySelectorAll('#view [data-play]').forEach(e => e.classList.toggle('now', e.dataset.play === nowKey())); }
  if (s.counted !== countedSeen){ countedSeen = s.counted; if (s.counted && lib){ applyOp({t: 'play', k: s.counted, day: dayKey()}); } }
  if (prevQv !== s.qv && !$('#sheet').hidden && $('#sheet .q') && !dnd) queueSheet($('#sheet').scrollTop);
};
let countedSeen = null, dgLeft = 0;
const posNow = () => { if (!lastState) return 0; const p = lastState.at + (lastState.playing ? performance.now() - stateAt : 0); return Math.min(p, lastState.dur || p) / 1000; };
// play and pause are one drawing in two halves that change shape (app.css)
const PP = '<svg class="i f pp2" viewBox="0 0 24 24"><path/><path/></svg>';
function setIcon(el, n){ if (!el || el.dataset.ic === n) return; el.dataset.ic = n; if (!el.querySelector('.pp2')) el.innerHTML = PP; }
function paintMini(){
  const s = lastState, it = s?.item;
  $('#mini').hidden = !it;
  document.documentElement.style.setProperty('--dock', it ? '119px' : '60px');
  $('#app').classList.toggle('going', !!s?.playing && !s.buffering);   // the bars of the playing song move
  if (!it) return;
  const a = albumsByKey.get(it.ak);
  const src = coverUrl(a || {k: it.ak, cv: it.cv});
  if ($('#mini-cv').dataset.src !== src){ $('#mini-cv').dataset.src = src; $('#mini-cv').innerHTML = `<img src="${src}" alt="" onerror="this.remove()">`; }
  $('#mini-t').textContent = it.t; $('#mini-s').textContent = s.err || (s.buffering ? '불러오는 중…' : [it.ar, it.al].filter(Boolean).join(' · ')); $('#mini-s').classList.toggle('bad', !!s.err); if (rm && !s.err && !s.buffering) $('#mini-s').innerHTML = ic('mon') + 'PC에서 재생 중';
  setIcon($('#mini-pp'), s.playing || s.buffering ? 'pause' : 'play');
}
// every frame only while the player or the lyrics are open; otherwise just the thin line of the mini player, a few times a second
let uiT = 0, uiR = 0;
function tickUi(){
  clearTimeout(uiT); cancelAnimationFrame(uiR);
  if (lastState?.item){
    const p = posNow(), d = (lastState.dur || 0) / 1000, ln = $('#mini .ln'), at = d ? Math.min(1, p / d).toFixed(3) : '0';
    if (ln.dataset.at !== at){ ln.dataset.at = at; ln.style.transform = `scaleX(${at})`; }
    if (npOpen) paintWave(p, d);
    if (lyOpen && !seekDrag){ const fl = $('#lyv .fl'), w = (d ? Math.min(1, p / d) * 100 : 0).toFixed(2) + '%'; if (fl && fl.dataset.w !== w){ fl.dataset.w = w; fl.style.width = fl.nextElementSibling.style.left = w; } }
    if (lyOpen) lySync();
  }
  if (npOpen || lyOpen) uiR = requestAnimationFrame(tickUi); else uiT = setTimeout(() => { uiR = requestAnimationFrame(tickUi); }, 250);
}
requestAnimationFrame(tickUi);
$('#mini-pp').onclick = e => { e.stopPropagation(); if (!lastState?.item) return; if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && cmd('toggle')); else cmd('toggle'); };
$('#mini').onclick = () => { if (!npOpen) openNp(); };

/* the player: a big cover over its own blurred colours, and the song's sound wave running under the play button */
/* One number says how far the player is open (0 the mini player … 1 the whole screen). The finger sets it, or it runs by itself; the cover grows out of the small one.
   When it runs, the steps are handed to the phone at once, so nothing else that is going on can make it stutter, and it can turn round at any point. */
let npP = 0, npRun = null, npM = null;
const npEase = u => 1 - Math.pow(1 - u, 3.6), npNow = () => npRun ? lerp(npRun.from, npRun.to, npEase(cl01((performance.now() - npRun.t0) / npRun.ms))) : npP;
const npRestEls = () => [...$('#np .fr').children].filter(x => !x.matches('.stage,.stage-o'));
function npMeasure(){   // read once at the start of a move; offsets, so that running movements do not count
  const st = $('#np .stage'), d = $('#dock'), m = $('#mini'), c = $('#mini-cv'), dy = d.offsetTop; if (!st) return null;
  if (!m.offsetWidth) return null;   // no mini player on the screen (choosing songs, keyboard)
  return {my: dy + m.offsetTop - 4, mx: m.offsetLeft + c.offsetLeft, mcy: dy + m.offsetTop + c.offsetTop, mw: c.offsetWidth, sx: st.offsetLeft, sy: st.offsetTop, sw: st.offsetWidth || 1};
}
function npLook(p){
  const M = npM, on = $('#np').classList.contains('playing'), k = lerp(M.mw / M.sw / (on ? 1 : .93), 1, p), half = on ? 0 : (1 - p) * M.mw * .0376;   // the cover rests a little smaller while the song stands still
  return {np: {transform: `translate3d(0,${(1 - p) * M.my}px,0)`}, bg: {opacity: cl01(p * 7)}, st: {transform: `translate3d(${(1 - p) * (M.mx - M.sx) - half}px,${(1 - p) * (M.mcy - M.my - M.sy) - half}px,0) scale(${k})`}, in: {opacity: cl01((p - .45) / .5)}, dock: {opacity: 1 - cl01(p * 3)}};
}
function npStop(){ npP = npNow(); npRun?.an.forEach(a => a.cancel()); npRun = null; }
function npBegin(){ miniOff(); $('#app').classList.add('np-mov'); $('#mini-cv').style.visibility = 'hidden'; npM = npMeasure(); return !!npM; }
function npRest(p){ npStop(); npP = p; npM = null; $('#app').classList.remove('np-mov'); $('#mini-cv').style.visibility = ''; for (const x of [$('#np'), $('#np .bg'), $('#dock'), ...($('#np .fr') ? [$('#np .stage'), ...npRestEls()] : [])]) if (x) x.style.transform = x.style.opacity = ''; }
function npSet(p){ if (!npM && !npBegin()) return; npP = p; const l = npLook(p); Object.assign($('#np').style, l.np); $('#np .bg').style.opacity = l.bg.opacity; Object.assign($('#np .stage').style, l.st); Object.assign($('#dock').style, l.dock); for (const x of npRestEls()) x.style.opacity = l.in.opacity; }
function npGo(to){
  npStop(); const from = npP; if (calmly.matches || document.hidden || !npM && !npBegin()) return npRest(to);
  if (Math.abs(to - from) < .002) return npRest(to);
  const ms = (to ? 420 : 340) * Math.max(.5, Math.abs(to - from)), fr = Array.from({length: 19}, (_, i) => npLook(lerp(from, to, npEase(i / 18)))), o = {duration: ms, fill: 'both'}, an = [];
  for (const [el, k] of [[$('#np'), 'np'], [$('#np .bg'), 'bg'], [$('#np .stage'), 'st'], [$('#dock'), 'dock'], ...npRestEls().map(x => [x, 'in'])]) an.push(el.animate(fr.map(x => x[k]), o));
  const run = npRun = {t0: performance.now(), ms, from, to, an}; an[0].finished.then(() => { if (npRun === run) npRest(to); }).catch(() => {});
}
function openNp(atOnce){ if (!lastState?.item) return; closeLy(true); npOpen = true; $('#app').classList.add('np-open'); paintNp(); $('#np').classList.add('open'); $('#np').setAttribute('aria-hidden', 'false'); atOnce === true ? npRest(1) : npGo(1); tickUi(); paintTabs(); setTimeout(nbLoad, 520); }
function closeNp(){ const was = npOpen; npOpen = false; slideOff(); $('#app').classList.remove('np-open'); $('#np').classList.remove('open'); $('#np').setAttribute('aria-hidden', 'true'); if (was || npP) npGo(0); paintTabs(); }
const extOf = k => ((/\.([^.]+)$/.exec(k || '') || [])[1] || '').toLowerCase();
const playAlbumOf = it => albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv};
// the small cover at once, the sharp one over it when it is there
const cvBig = a => `<span class="cv">${`<img src="${coverUrl(a)}" alt="" onerror="this.remove()">`}${lib?.ver >= 3 ? `<img class="hq" src="${coverUrl(a)}&b=1" alt="" onload="this.classList.add('in')" onerror="this.remove()">` : ''}</span>`;
// the blurred cover behind the player and the lyrics; the old one fades out under the new
function paintBack(el, a){
  const url = ambNow() !== 'off' ? coverUrl(a) : ''; if (el.dataset.u === url) return; el.dataset.u = url;
  const old = [...el.children]; if (!url){ old.forEach(x => x.remove()); return; }
  const im = new Image(); im.alt = ''; im.onload = () => { if (el.dataset.u !== url) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 72; x.filter = 'blur(7px) saturate(1.35)'; x.drawImage(im, -14, -14, 100, 100); el.append(c); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('in'))); setTimeout(() => old.forEach(x => x.remove()), 700); };
  im.onerror = () => { if (el.dataset.u === url) old.forEach(x => x.remove()); }; im.src = url;
}
let npDrawn = '';
function paintNp(){
  const s = lastState, it = s?.item; if (!it){ closeNp(); return; }
  const a = playAlbumOf(it), on = !!(s.playing || s.buffering);
  const drawn = [it.k, it.t, coverUrl(a), ambNow() !== 'off', lib?.ver, !!rm].join('|');
  if (npDrawn !== drawn){ npDrawn = drawn;   // drawn once for each song, so opening it again costs nothing
    if (!$('#np .bg')) $('#np').innerHTML = '<div class="bg"></div><div class="fr"></div>';
    paintBack($('#np .bg'), a); const old = cvGo?.k === it.k ? cvGo.stage : null, oldK = $('#np .fr').dataset.k; if (!old) slideOff();
    $('#np .fr').innerHTML = `<div class="stage" id="np-stage">${cvBig(a)}</div>
      <h2 class="one">${esc(it.t)}</h2><button class="su one" data-act="npAlbum">${esc([it.ar, it.al].filter(Boolean).join(' · '))}</button>
      <div class="ir"><div>${isEx(it.k) ? '' : starHtml(rating(it.k), 's-np', 't:' + it.k)}</div><button data-act="repeat" class="rep" aria-label="반복">${ic('repeat')}<i></i></button><button data-act="shuffle" class="sh" aria-label="셔플">${ic('shuffle')}</button></div>
      <div class="err" id="np-err"></div>
      ${rm ? `<label class="rmv">${ic('spk')}<input type="range" min="0" max="100" value="${rm.vol}" aria-label="PC 음량"><span></span></label>` : ''}
      <div class="wave"><canvas></canvas><div class="cap"><i class="cb"></i><span class="at">0:00</span><button class="pp" data-act="toggle" aria-label="재생 / 일시정지"></button><span class="du">0:00</span></div></div>
      <small class="ou one"></small>
      <div class="bt"><button data-act="queue" aria-label="큐">${ic('queue')}</button><button data-act="npList" aria-label="재생목록에 넣기">${ic('listadd')}</button><button data-act="npAlbum" aria-label="앨범 보기">${ic('album')}</button><button data-act="npMenu" aria-label="곡 메뉴">${ic('more')}</button></div>`;
    wvKey = ''; $('#np .fr').dataset.k = it.k; rmVol();
    if (cvSwipe && !cvSwipe.c.isConnected){ cvSwipe.c = $('#np-stage .cv'); cvSwipe.d = 0; cvSwipe.nb = null; }   // under a finger that is already on its way again
    if (old) slideKeep(old);   // its cover is still sliding in: that goes on over the new one
    if (npP > .5 && oldK && oldK !== it.k && !calmly.matches) for (const x of [$('#np h2'), $('#np .su')]) x.animate([{transform: 'translate3d(0,10px,0)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 300, delay: 40, easing: OUT, fill: 'backwards'});
    if (npRun) npGo(npRun.to); else if (npM) npSet(npP);   // drawn anew in the middle of opening
    if (npOpen) setTimeout(nbLoad, 520);
  }
  if (npOpen) getWave(it.k);
  $('#np').classList.toggle('playing', on);
  setIcon($('#np .pp'), on ? 'pause' : 'play');
  $('#np .sh').classList.toggle('on', !!s.shuffle);
  const rep = s.repeat || 'all', rb = $('#np .rep'); rb.classList.toggle('on', rep !== 'off'); rb.querySelector('i').textContent = rep === 'one' ? '1' : '';

  $('#np-err').textContent = s.err || '';
  paintOut();
}
// where the sound comes out and what the file is
function quality(it){
  const w = npWave?.k === it.k ? npWave : null, ext = extOf(it.k).toUpperCase();
  return [ext, w?.bits ? w.bits + 'bit' : '', w?.sr ? (w.sr / 1000).toFixed(1).replace('.0', '') + 'kHz' : '', w && !w.bits && w.kbps ? w.kbps + 'kbps' : ''].filter(Boolean).join(' ');
}
function paintOut(){
  const it = lastState?.item, el = $('#np .ou'); if (!it || !el) return; let o = {}; try{ o = JSON.parse(SA.out()); }catch{}
  const html = rm ? `<span class="rmc">${ic('mon')}${lastState.playing ? 'PC에서 재생 중' : 'PC 리모컨'}</span><button data-act="rmOff">끄기</button>` : lastState.buffering ? '불러오는 중…' : ic(o.t === 'bt' ? 'bt' : o.t === 'wire' ? 'ear' : 'phone') + `<span class="one">${esc([o.t === 'bt' || o.t === 'wire' ? o.n || '이어폰' : '폰 스피커', quality(it)].filter(Boolean).join(' · '))}</span>`;
  if (el.dataset.h !== html){ el.dataset.h = html; el.innerHTML = html; }
}

/* the sound wave: one bar for every second and a half, the middle of the screen is now; dragging it moves through the song */
const BAR = 1.5, BARPX = 5.33;
let npWave = null, wvKey = '', scrub = null, wvAsk = '';
async function getWave(k){
  if (npWave?.k === k || wvAsk === k) return; wvAsk = k; npWave = null; setTimeout(() => { if (wvAsk === k && npWave?.k !== k) wvAsk = ''; }, 60000);
  try{ const r = await fetch('/pc/wave?k=' + encodeURIComponent(k)); if (!r.ok) return; const j = await r.json(); if (nowKey() !== k || !j.p?.length) return;
    const m = Math.round(BAR / j.step), b = []; for (let i = 0; i < j.p.length; i += m) b.push(Math.max(...j.p.slice(i, i + m)) / 99);
    // most songs are loud all the way through: the quiet tenth is taken as low, so the loud and soft parts show
    const lo = [...b].sort((x, y) => x - y)[Math.floor(b.length * .1)], span = 1 - lo; if (span > .04) b.forEach((v, i) => { b[i] = v >= lo ? .3 + .7 * Math.pow((v - lo) / span, 1.15) : .3 * v / lo; });
    npWave = {...j, k, b}; wvKey = ''; paintOut(); }catch{}
}
function paintWave(p, d){
  const cv = $('#np .wave canvas'); if (!cv) return; if (scrub) p = scrub.p;
  const at = $('#np .at'), tx = fmt(p); if (at.textContent !== tx) at.textContent = tx; const du = $('#np .du'), dx = fmt(d); if (du.textContent !== dx) du.textContent = dx;
  const w = cv.clientWidth, h = cv.clientHeight, acc = document.documentElement.style.getPropertyValue('--acc') || '#9FB4FF', key = [Math.round(p * 20), d, w, h, acc, npWave?.k].join('|'); if (key === wvKey || !w) return; wvKey = key;
  const r = Math.min(3, devicePixelRatio || 1); if (cv.width !== Math.round(w * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = acc;
  const n = Math.ceil((d || 0) / BAR), base = Math.round(h * .73), up = base - 4, mid = w / 2, b = npWave?.b, i0 = Math.max(0, Math.floor((p / BAR) - mid / BARPX) - 1), i1 = Math.min(n, i0 + Math.ceil(w / BARPX) + 3);
  for (let i = i0; i < i1; i++){
    const x = mid + (i - p / BAR) * BARPX, v = b ? Math.max(.03, b[i] || 0) : .1 + .06 * Math.abs(Math.sin(i * 1.7)), H = v * up, on = x < mid;
    const edge = Math.min(1, x / 26, (w - x) / 26); if (edge <= 0) continue;
    g.globalAlpha = (on ? 1 : .5) * edge; g.fillRect(x, base - H, 2, H);
    g.globalAlpha = (on ? .24 : .13) * edge; g.fillRect(x, base + 3, 2, H * .32);
  }
  g.globalAlpha = 1;
}
$('#np').addEventListener('pointerdown', e => {
  const w = e.target.closest('.wave'); if (!w || !lastState?.dur || !e.isPrimary) return;
  const x0 = e.clientX, y0 = e.clientY, p0 = posNow(), d = lastState.dur / 1000; let on = false;
  const mv = ev => { const dx = ev.clientX - x0; if (ev.pointerId !== e.pointerId) return;
    if (!on){ if (Math.abs(ev.clientY - y0) > 12 && Math.abs(ev.clientY - y0) > Math.abs(dx)) return end(); if (Math.abs(dx) < 7) return; on = true; longFired = true; npPull = null; w.setPointerCapture(e.pointerId); w.classList.add('drag'); }
    scrub = {p: Math.max(0, Math.min(d - .5, p0 - dx / BARPX * BAR))}; };
  const end = ev => { w.removeEventListener('pointermove', mv); w.removeEventListener('pointerup', end); w.removeEventListener('pointercancel', end); w.classList.remove('drag');
    if (on && ev?.type === 'pointerup' && scrub){ const ms = Math.round(scrub.p * 1000); cmd('seek', String(ms)); lastState.at = ms; stateAt = performance.now(); } scrub = null; };
  w.addEventListener('pointermove', mv); w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
});

/* The cover: a long press opens the song menu, up is the lyrics, a sideways swipe the next / previous song, whose cover comes in beside it. */
let nbQ = null, cvGo = null;   // the covers beside this one, kept loaded; the cover that is sliding in
// the player says itself what comes next and what was before; after a few seconds 「이전」 starts the same song again
const songAt = d => d > 0 ? lastState?.nx || null : posNow() > 4 ? null : lastState?.pv || null;
function nbLoad(){ if (!npOpen || document.hidden) return; nbQ = [lastState?.nx, lastState?.pv].filter(Boolean).map(it => { const i = new Image(); i.src = coverUrl(playAlbumOf(it)); return i; }); }
function nbShow(c, d){ const it = songAt(d), st = c.parentElement; st.querySelector('.nb')?.remove(); if (!it) return null; const e = document.createElement('span'); e.className = 'cv nb'; e.innerHTML = `<img src="${coverUrl(playAlbumOf(it))}" alt="" decoding="sync" onerror="this.remove()">`; e.style.transform = 'translate3d(-200vw,0,0)'; st.append(e); return {e, k: it.k}; }
const cvAt = (x, w) => `translate3d(${x}px,0,0) scale(${1 - .1 * Math.min(1, Math.abs(x) / w)})`;
function slideOff(){ const s = cvGo; cvGo = null; if (!s) return; clearTimeout(s.t); s.an.forEach(a => a.cancel()); if (s.over) s.stage.remove(); else { s.stage.querySelector('.nb')?.remove(); s.c.style.transform = ''; } const n = $('#np-stage'); if (n) n.style.visibility = ''; }
function slideKeep(st){ const n = $('#np-stage'), s = cvGo; s.over = true; st.removeAttribute('id'); st.className = 'stage-o'; st.style.cssText = `left:${n.offsetLeft}px;top:${n.offsetTop}px;width:${n.offsetWidth}px`; n.style.visibility = 'hidden'; n.after(st); clearTimeout(s.t); slideDone(s); }
function slideDone(s){ if (!s.landed || !s.over || cvGo !== s) return; const i = $('#np-stage img'), end = () => { if (cvGo === s) slideOff(); }; if (!i || i.complete && i.naturalWidth) i ? i.decode().then(end, end) : end(); else { i.addEventListener('load', end, {once: true}); i.addEventListener('error', end, {once: true}); s.t = setTimeout(end, 1500); } }
let cvSwipe = null, cvHold = 0;
$('#np').addEventListener('pointerdown', e => { const c = e.target.closest('.stage .cv, .stage-o .cv') && $('#np-stage .cv'); if (!c || !e.isPrimary) return; if (cvGo) slideOff(); cvSwipe = {x: e.clientX, y: e.clientY, c, moved: false, up: 0, dx: 0, w: c.offsetWidth + 16, v: 0, lx: e.clientX, lt: e.timeStamp}; clearTimeout(cvHold); cvHold = setTimeout(() => { if (!cvSwipe || cvSwipe.moved) return; cvSwipe = npPull = null; longFired = true; navigator.vibrate?.(12); npMenu(); }, 450); });
$('#np').addEventListener('pointermove', e => { const s = cvSwipe; if (!s || !e.isPrimary) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (s.up || !s.moved && dy < -10 && -dy > Math.abs(dx)){ s.up = Math.max(1, -dy); s.moved = true; npPull = null; clearTimeout(cvHold); const m = s.up; s.c.style.transform = `translateY(${-m * .55}px)`; s.c.style.opacity = String(1 - Math.min(.65, m / 300)); return; }
  if (!s.side && !(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy))) return;
  s.side = s.moved = true; clearTimeout(cvHold); const dt = e.timeStamp - s.lt; if (dt > 0){ s.v = s.v * .4 + (e.clientX - s.lx) / dt * .6; s.lx = e.clientX; s.lt = e.timeStamp; }
  s.dx = dx; const d = dx < 0 ? 1 : -1; if (s.d !== d){ s.d = d; s.nb = nbShow(s.c, d); }
  const x = s.nb ? dx : dx * .6; s.c.style.transform = cvAt(x, s.w); if (s.nb) s.nb.e.style.transform = cvAt(x + d * s.w, s.w); });
['pointerup', 'pointercancel'].forEach(t => $('#np').addEventListener(t, e => {
  clearTimeout(cvHold); const s = cvSwipe; if (!s || !e.isPrimary) return; const {c, moved, up, dx, d, nb} = s; cvSwipe = null;
  if (!moved) return;
  longFired = true;   // no tap after a swipe
  if (up){ if (t === 'pointerup' && up > 60) openLy(true); c.animate([{transform: c.style.transform, opacity: c.style.opacity}, {transform: 'none', opacity: 1}], {duration: 220, easing: 'ease-out'}); c.style.transform = c.style.opacity = ''; return; }
  const v = e.timeStamp - s.lt > 90 ? 0 : s.v, going = t === 'pointerup' && (Math.abs(dx) > 80 && v * d < .3 || Math.abs(dx) > 24 && -v * d > .45), o = {duration: calmly.matches ? 0 : going ? 320 : 240, easing: OUT, fill: 'both'}, st = c.parentElement;
  const to = (el, x) => el.animate([{transform: el.style.transform}, {transform: x ? cvAt(x, s.w) : 'translate3d(0,0,0) scale(1)'}], o);
  if (!going || !nb){   // stays; or the same song from its start, or nothing known to come: the cover swings back
    const an = [to(c, 0)]; if (nb) an.push(to(nb.e, d * s.w)); const S = cvGo = {stage: st, c, an, k: null, t: 0}; an[0].finished.then(() => { if (cvGo === S) slideOff(); }).catch(() => {}); if (going) cmd(d > 0 ? 'next' : 'prev'); return; }
  const S = cvGo = {stage: st, c, k: nb.k, an: [to(c, -d * s.w), to(nb.e, 0)], t: 0, landed: false, over: false};
  S.an[1].finished.then(() => { S.landed = true; if (cvGo !== S) return; if (S.over) slideDone(S); }).catch(() => {}); S.t = setTimeout(() => { if (cvGo === S && !S.over) slideOff(); }, 2500);   // the phone did not follow: back to the song that plays
  cmd(d > 0 ? 'next' : 'prev');
}));
// pulling the player down closes it; pulling the mini player up opens it: both follow the finger
let npPull = null;
// on the way up a finger may still land beside it: that counts too
document.addEventListener('pointerdown', e => { if (npOpen && $('#sheet').hidden && e.isPrimary && !e.target.closest('.rmv,.stars.live,#sheet,#sheet-bg')) npPull = {x: e.clientX, y: e.clientY, t: performance.now(), on: false, dy: 0}; });
document.addEventListener('pointermove', e => {
  const n = npPull; if (!n || !e.isPrimary) return; const dx = e.clientX - n.x, dy = e.clientY - n.y;
  if (!n.on){ if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) || dy < -14){ npPull = null; return; } if (dy < 10 || dy < Math.abs(dx)) return; n.on = true; n.y += 10; cvSwipe = null; clearTimeout(cvHold); longFired = true; npStop(); n.p = npP; }
  n.dy = Math.max(0, e.clientY - n.y); npSet(cl01(n.p - n.dy / (innerHeight * .8))); });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { const n = npPull; npPull = null; if (!n?.on || !npOpen) return;
  const quick = n.dy > 40 && n.dy / (performance.now() - n.t) > .55;
  if (t === 'pointerup' && (n.dy > innerHeight * .2 || quick)) closeNp(); else npGo(1); }));
/* the mini player: up opens the player, sideways goes to the next / previous song, whose name comes in beside this one */
let miniY = null, miniGo = null;
const miniParts = () => [$('#mini-cv'), $('#mini > p')];
const miniCopy = (cls, src, t, sub) => { const e = document.createElement('div'); e.className = 'mnb ' + cls; e.innerHTML = `<span class="cv">${src ? `<img src="${src}" alt="" decoding="sync" onerror="this.remove()">` : ''}</span><p><b>${esc(t)}</b><span>${esc(sub)}</span></p>`; $('#mini').append(e); return e; };
const miniX = x => `translate3d(${x}px,0,0)`;
function miniOff(){ const g = miniGo; miniGo = null; if (g){ clearTimeout(g.t); g.an.forEach(a => a.cancel()); } $('#mini').classList.remove('sl'); $('#mini').querySelectorAll('.mnb').forEach(e => e.remove()); for (const e of miniParts()) e.style.transform = ''; }
function miniSide(n, dx){
  const d = dx < 0 ? 1 : -1; if (n.d !== d){ n.d = d; $('#mini').querySelectorAll('.mnb').forEach(e => e.remove()); const it = songAt(d); n.nb = it ? {k: it.k, e: miniCopy('', coverUrl(playAlbumOf(it)) + '&s=1', it.t, [it.ar, it.al].filter(Boolean).join(' · '))} : null; }
  n.dx = dx; const x = n.x = n.nb ? dx : dx * .35; for (const e of miniParts()) e.style.transform = miniX(x); if (n.nb) n.nb.e.style.transform = miniX(x + d * n.w);
}
function miniSideEnd(n, ok){
  const {d, nb, x, w} = n, going = ok && (Math.abs(n.dx) > w * .24 && n.vx * d < .3 || Math.abs(n.dx) > 20 && -n.vx * d > .4), o = {duration: calmly.matches ? 0 : going ? 280 : 220, easing: OUT, fill: 'both'}, g = miniGo = {an: [], t: 0};
  const to = (e, a, b) => { const m = e.animate([{transform: miniX(a)}, {transform: miniX(b)}], o); g.an.push(m); return m.finished; };
  if (!going || !nb){ if (nb) to(nb.e, x + d * w, d * w); Promise.all(miniParts().map(e => to(e, x, 0))).then(() => { if (miniGo === g) miniOff(); }).catch(() => {}); }   // stays, or the same song from its start
  else {   // the two names slide as copies; the real one is written meanwhile and shown when they are there
    const it = lastState.item, old = miniCopy('', $('#mini-cv').dataset.src, it.t, $('#mini-s').textContent), was = Date.now(); $('#mini').classList.add('sl'); for (const e of miniParts()) e.style.transform = '';
    to(old, x, -d * w); to(nb.e, x + d * w, 0).then(function wait(){ if (miniGo !== g) return; if (nowKey() === nb.k || Date.now() - was > 2500) miniOff(); else g.t = setTimeout(wait, 60); }).catch(() => {}); }
  if (going) cmd(d > 0 ? 'next' : 'prev');
}
$('#mini').addEventListener('pointerdown', e => { if (!e.isPrimary){ miniY = null; return; } miniOff(); miniY = {y: e.clientY, x0: e.clientX, on: false, v: 0, ly: e.clientY, lt: e.timeStamp, vx: 0, lx: e.clientX, w: $('#mini').offsetWidth}; });
$('#mini').addEventListener('pointermove', e => {
  const n = miniY; if (!n || !e.isPrimary || npOpen) return; const up = n.y - e.clientY, dx = e.clientX - n.x0, dt = e.timeStamp - n.lt;
  if (dt > 0){ n.v = n.v * .4 + (n.ly - e.clientY) / dt * .6; n.vx = n.vx * .4 + (e.clientX - n.lx) / dt * .6; n.ly = e.clientY; n.lx = e.clientX; n.lt = e.timeStamp; }
  if (n.h) return miniSide(n, dx - n.h * 10);
  if (!n.on){
    if (!lastState?.item) return;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(up)){ n.h = Math.sign(dx); longFired = true; $('#mini').setPointerCapture(e.pointerId); return miniSide(n, dx - n.h * 10); }
    if (up < 10 || up < Math.abs(dx)) return; n.on = true; n.y -= 10; longFired = true; $('#mini').setPointerCapture(e.pointerId); npStop(); paintNp(); if (!npM && !npBegin()){ miniY = null; return openNp(); } n.p = npP; }
  npSet(cl01(n.p + (n.y - e.clientY) / (npM.my * .85))); });
// opened when the finger leaves, not at the click: right after a flick the browser holds the click back
$('#mini').addEventListener('pointerup', e => { const n = miniY; miniY = null; if (!n) return; if (n.h){ if (e.timeStamp - n.lt > 90) n.vx = 0; return miniSideEnd(n, true); } if (n.on) return npP > .22 && n.v > -.3 || n.v > .35 ? openNp() : npGo(0); if (Math.hypot(e.clientX - n.x0, e.clientY - n.y) > 12 || e.target.closest('button') || e.pointerType === 'mouse') return; longFired = true; openNp(); });
$('#mini').addEventListener('pointercancel', () => { const n = miniY; miniY = null; if (n?.h) miniSideEnd(n, false); else if (n?.on) npGo(0); });
// the menu of the song that is playing
function npMenu(){
  const it = lastState?.item; if (!it) return; const k = it.k, b = (m, i, l) => `<button data-s="${m}">${ic(i)}<span>${l}</span></button>`;
  openSheet(`<div class="ch">${cvHtml(playAlbumOf(it))}<div><b class="one">${esc(it.t)}</b><span class="one">${esc([it.ar, it.al].filter(Boolean).join(' · '))}</span><small class="one">${esc([lastState.dur ? fmt(lastState.dur / 1000) : '', quality(it)].filter(Boolean).join(' · '))}</small>${lib ? `<div class="rx">${exRow(k)}</div>` : ''}</div></div>
    <div class="g">${b('list', 'plus', '재생목록에 넣기')}${local.has(k) ? b('del', 'trash', '폰에서 지우기') : b('get', 'save', '폰에 받기')}${b('info', 'info', '곡 정보')}${b('lyrics', 'mic', '가사')}${b('artist', 'man', '아티스트')}${b('album', 'album', '앨범')}${b('folder', 'folder', '폴더')}${b('find', 'search', '가사 찾기')}</div>`, 'card');
  $('#app').classList.add('card-open');
  $('#sheet').onclick = e => { if (e.target.closest('[data-nx]')){ toggleEx(k); $('#sheet .rx').innerHTML = exRow(k); return; } const x = e.target.closest('[data-s]'); if (!x) return; closeSheet(); const m = x.dataset.s; if (m === 'lyrics') openLy(); else if (m === 'find') lyrSearchSheet(); else trackDo(m, k, it); };
}
function infoSheet(k){
  const t = tracks.get(k), it = lastState?.item?.k === k ? lastState.item : t && itemOf(t);
  openSheet(`<h3>곡 정보</h3><div class="txt" style="line-height:1.9">제목 · ${esc(it?.t)}<br>아티스트 · ${esc(it?.ar || '-')}<br>앨범 · ${esc(it?.al || '-')}<br>길이 · ${fmt(t?.dur || it?.d)}<br>형식 · ${esc(extOf(k).toUpperCase())}<br>별점 · ${rating(k) || '없음'}<br>들은 횟수 · ${lib?.total[k] || 0}회<br>위치 · ${esc(k)}<br>${local.has(k) ? '폰에 있어요 (Music 폴더)' : 'PC에서 스트리밍해요'}</div>`);
}

/* lyrics: their own screen, with the song, its place and the five tabs in one card below */
let lyOpen = false, lyFrom = false;   // lyFrom: opened from the player, so closing goes back there
let lyT = 0;
// away at once, without sliding: the lyrics are over it
function hideNp(){ npOpen = false; slideOff(); const n = $('#np'); $('#app').classList.remove('np-open'); n.setAttribute('aria-hidden', 'true'); npRest(1); setTimeout(() => { if (npOpen) return; n.classList.remove('open'); npRest(0); }, 240); }
function openLy(from = npOpen){
  const it = lastState?.item; if (!it) return;
  const over = npOpen, el = $('#lyv'); if (over) hideNp(); lyOpen = true; lyFrom = from; clearTimeout(lyT); el.style.pointerEvents = ''; el.getAnimations().forEach(x => x.cancel()); $('#app').classList.add('ly-open');
  const a = playAlbumOf(it), sub = esc([it.ar, it.al].filter(Boolean).join(' · '));
  if (!$('#lyv .bg')) $('#lyv').innerHTML = '<div class="bg"></div><div class="fr"></div>';
  paintBack($('#lyv .bg'), a);
  $('#lyv .fr').innerHTML = `<div class="lh">${cvHtml(a)}<div><b class="one">${esc(it.t)}</b><span class="one">${sub}</span><small class="one"></small></div><button class="mb" data-act="lyMenu" aria-label="가사 메뉴">${ic('more')}</button></div>
    <div class="ly" id="ly"></div>
    <div class="dk"><div class="mi"><button data-act="lyNp">${cvHtml(a)}<p><b class="one">${esc(it.t)}</b><span class="one">${sub}</span></p></button><button class="pp" data-act="toggle" aria-label="재생 / 일시정지"></button></div>
      <div class="seek"><div class="tr2"><div class="fl"></div><i class="kn"><u></u></i></div></div>
      <div class="nv">${Object.entries(TAB_IC).map(([t, [i, l]]) => `<button data-act="tab:${t}">${ic(i)}<span>${l}</span></button>`).join('')}</div></div>`;
  el.hidden = false; if (over && !matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate([{transform: 'translateY(26%)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 230, easing: 'cubic-bezier(.2,.75,.25,1)'});
  paintLyDock(); tickUi(); getLyrics(it.k); getWave(it.k).then(paintLyDock);
}
function paintLyDock(){
  const s = lastState, it = s?.item, pp = $('#lyv .pp'); if (!pp || !it) return; setIcon(pp, s.playing || s.buffering ? 'pause' : 'play');
  const t = s.err || [s.dur ? fmt(s.dur / 1000) : '', quality(it)].filter(Boolean).join(' · '), m = $('#lyv .lh small'); if (m.textContent !== t) m.textContent = t;
}
function closeLy(){ if (!lyOpen) return; lyOpen = false; $('#app').classList.remove('ly-open'); $('#lyv').hidden = true; $('#lyv .fr').innerHTML = ''; }
function lyBack(){
  if (!lyFrom || !lyOpen) return closeLy();
  const el = $('#lyv'); lyOpen = false; $('#app').classList.remove('ly-open');
  openNp(true);
  el.animate([{transform: 'none', opacity: 1}, {transform: 'translateY(26%)', opacity: 0}], {duration: 210, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards'});
  el.style.pointerEvents = 'none';   // a touch now is meant for the player
  lyT = setTimeout(() => { if (lyOpen) return; el.hidden = true; $('#lyv .fr').innerHTML = ''; el.getAnimations().forEach(x => x.cancel()); }, 215);
}
// the top of the lyrics pulled down goes back to the player
let lyPull = null;
$('#lyv').addEventListener('pointerdown', e => { lyPull = e.isPrimary && e.target.closest('.lh') ? e.clientY : null; });
$('#lyv').addEventListener('pointermove', e => { if (lyPull != null && e.clientY - lyPull > 45){ lyPull = null; longFired = true; lyBack(); } });
['pointerup', 'pointercancel'].forEach(t => $('#lyv').addEventListener(t, () => { lyPull = null; }));
function lyMenu(){
  const r = npLyr, sync = r?.kind === 'synced';
  openSheet(`<h3>가사</h3>${sync ? `<div class="lytools"><span>가사 싱크</span><button data-act="lyrMinus">-0.5초</button><button class="off" data-act="lyrZero">${offText(r)}</button><button data-act="lyrPlus">+0.5초</button></div>` : ''}
    <button class="it" data-act="lyrSearch">${ic('search')}다른 가사 찾기</button><button class="it" data-act="npMenu">${ic('note')}곡 메뉴</button>`);
}
const offText = r => `${(r.off || 0) > 0 ? '+' : ''}${(r.off || 0).toFixed(1)}초`;
$('#lyv').addEventListener('click', e => {
  const p = e.target.closest('#ly p[data-n]'); if (p && npLyr?.lines){ cmd('seek', String(Math.round((npLyr.lines[+p.dataset.n].t + (npLyr.off || 0)) * 1000))); lyHold = 0; if (!lastState.playing) cmd('play'); }
});
// lyrics: synced lines follow the song; a tap on a line jumps there
async function getLyrics(k){
  if (npLyrK === k){ drawLyrics(); return; }   // here already, or on its way
  npLyrK = k; npLyr = null; drawLyrics();
  try{ const r = await fetch('/pc/lyrics?k=' + encodeURIComponent(k)); let j = await r.json();
    if (j.kind === 'raw'){ const lines = parseLrc(j.text); j = lines.length > 1 ? {kind: 'synced', lines} : {kind: 'plain', text: j.text}; }
    if (npLyrK !== k) return; npLyr = j.kind ? j : {kind: 'none'}; }
  catch{ if (npLyrK !== k) return; npLyr = {kind: 'none'}; }
  drawLyrics(); if (npLyr.kind === 'none') npLyrK = null;   // asked again the next time
}
function parseLrc(text){
  let off = 0; const out = [];
  for (const raw of String(text).split(/\r?\n/)){
    const m = raw.match(/^\s*\[offset:\s*([+-]?\d+)\s*\]/i); if (m){ off = +m[1] / 1000; continue; }
    const st = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)]; if (!st.length) continue;
    const x = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const t of st) out.push({t: Math.max(0, +t[1] * 60 + parseFloat(t[2].replace(':', '.')) - off), x});
  }
  return out.sort((p, q) => p.t - q.t);
}
// the language decides where a long line may break: Japanese between phrases, Korean and English between words
const langOf = x => /[\u3040-\u30ff]/.test(x) ? 'ja' : /[가-힣]/.test(x) ? 'ko' : /[\u4e00-\u9fff]/.test(x) ? 'ja' : 'en';
let lyIdx = -1, lyHold = 0;
function drawLyrics(){
  const box = $('#ly'); if (!box) return; const r = npLyr; lyIdx = -1;
  if (!r) box.innerHTML = '<div class="msg">가사를 찾는 중…</div>';
  else if (r.kind === 'none') box.innerHTML = `<div class="msg"><div>${r.offline ? '<b>가사가 없어요</b><span>PC에 연결되면 가사를 가져와요</span>' : '<b>가사를 찾지 못했어요</b><span>다른 제목으로 직접 찾아볼 수 있어요</span><button class="lk" data-act="lyrSearch">가사 찾기</button>'}</div></div>`;
  else if (r.kind === 'inst') box.innerHTML = '<div class="msg">연주곡이라 가사가 없어요.</div>';
  else if (r.kind === 'plain') box.innerHTML = `<div class="plain">${esc(r.text)}</div>`;
  else { box.innerHTML = '<div class="pad"></div>' + r.lines.map((l, n) => `<p data-n="${n}" lang="${langOf(l.x)}">${esc(l.x) || '♪'}</p>`).join('') + '<div class="pad"></div>'; lySync(true); }
}
function lySync(force){
  const r = npLyr, box = $('#ly'); if (!box || !r || r.kind !== 'synced') return;
  const t = posNow() + .15 - (r.off || 0); let n = -1;
  for (let i = 0; i < r.lines.length; i++){ if (r.lines[i].t <= t) n = i; else break; }
  if (n === lyIdx && !force) return; lyIdx = n;
  box.querySelectorAll('p.on').forEach(p => p.classList.remove('on'));
  const el = box.querySelector(`p[data-n="${n}"]`); if (!el) return; el.classList.add('on');
  if (Date.now() < lyHold) return;
  box.scrollTo({top: el.offsetTop - box.clientHeight * .4 + el.offsetHeight / 2, behavior: force ? 'auto' : 'smooth'});
}
document.addEventListener('touchstart', e => { if (e.target.closest('#ly')) lyHold = Date.now() + 3500; }, {passive: true});
// seeking: drag along the bar
let seekDrag = null;
$('#lyv').addEventListener('pointerdown', e => {
  const s = e.target.closest('.seek'); if (!s || !lastState?.dur) return;
  const tr = s.querySelector('.tr2'); s.setPointerCapture(e.pointerId); s.classList.add('drag'); seekDrag = {f: 0};
  const at = ev => { const r = tr.getBoundingClientRect(), f = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); seekDrag.f = f; s.querySelector('.fl').dataset.w = ''; s.querySelector('.fl').style.width = s.querySelector('.kn').style.left = f * 100 + '%'; s.querySelector('.kn u').textContent = fmt(f * lastState.dur / 1000); };
  at(e);
  const up = ev => { s.removeEventListener('pointermove', at); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up); s.classList.remove('drag');
    if (ev.type === 'pointerup'){ const ms = Math.round(seekDrag.f * lastState.dur); cmd('seek', String(ms)); lastState.at = ms; stateAt = performance.now(); } seekDrag = null; };
  s.addEventListener('pointermove', at); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});

/* ---------- sheets (menus at the bottom) ---------- */
let sheetT = 0;
function openSheet(html, kind){ document.querySelectorAll('.sheet-o,.bg-o').forEach(x => x.remove()); $('#app').classList.remove('card-open'); $('#sheet').className = kind || ''; $('#sheet').innerHTML = (kind ? '' : '<div class="grab"></div>') + html; $('#sheet').hidden = $('#sheet-bg').hidden = false; $('#sheet').onclick = null; sink(!kind && !npOpen && !lyOpen); $('#sheet').style.top = $('#sheet').style.transformOrigin = ''; document.querySelector('.hot')?.classList.remove('hot');
  // the tap that opened it must not count as a tap on it
  clearTimeout(sheetT); for (const x of ['#sheet', '#sheet-bg']) $(x).style.pointerEvents = 'none'; sheetT = setTimeout(() => { for (const x of ['#sheet', '#sheet-bg']) $(x).style.pointerEvents = ''; }, 120); }
// the screen behind steps back a little while a sheet is up
let sinkAn = null;
function sink(on){ const v = $('#view'), was = $('#app').classList.contains('sunk'); if (on && was) return; if (on) sinkAn?.cancel(); if (on && !v.querySelector('.cta,.tdb,.two,.sf,.btm')) $('#app').style.setProperty('--so', Math.round(scrollY + innerHeight * .46) + 'px'); else on = false; if (was && !on && !calmly.matches){ const O = {transformOrigin: '50% ' + $('#app').style.getPropertyValue('--so')}; sinkAn = v.animate([{transform: 'scale(.94)', ...O}, {transform: 'none', ...O}], {duration: 280, easing: OUT}); } $('#app').classList.toggle('sunk', on); }
function sheetOut(){
  const el = $('#sheet'); if (el.hidden || calmly.matches) return;
  const o = el.cloneNode(true), b = $('#sheet-bg').cloneNode(), dark = getComputedStyle($('#sheet-bg')).backgroundColor, card = el.classList.contains('card'), pop = el.classList.contains('pop'); o.removeAttribute('id'); o.classList.add('sheet-o'); b.removeAttribute('id'); b.className = 'bg-o'; b.style.background = dark;
  el.after(b, o); o.scrollTop = el.scrollTop;
  b.animate([{opacity: 1}, {opacity: 0}], {duration: 190, fill: 'forwards'});
  o.animate(pop ? [{opacity: 1}, {transform: 'scale(.9)', opacity: 0}] : card ? [{opacity: 1}, {transform: 'translateY(-50%) scale(.94)', opacity: 0}] : [{transform: 'none'}, {transform: 'translateY(100%)'}], {duration: pop ? 110 : card ? 150 : 210, easing: 'cubic-bezier(.4,0,.7,.4)', fill: 'forwards'}).finished.then(() => { o.remove(); b.remove(); }).catch(() => {});
}
function closeSheet(){ sink(false); $('#app').classList.remove('card-open'); document.querySelector('.hot')?.classList.remove('hot'); if (moving === 'queue') moving = ''; sheetOut(); $('#sheet').hidden = $('#sheet-bg').hidden = true; $('#sheet').innerHTML = ''; }
$('#sheet-bg').onclick = closeSheet;
function trackDo(m, k, it){
  const a = tracks.get(k)?.a || playAlbumOf(it);
  if (m === 'list') lib && listPick([k]);
  else if (m === 'get') download([k], it.t);
  else if (m === 'del') removeLocal([k]);
  else if (m === 'info') infoSheet(k);
  else if (m === 'artist'){ closeNp(); closeLy(); openFind(it.ar || ''); }
  else if (m === 'album'){ closeNp(); closeLy(); if (!(here().v === 'album' && here().k === a.k)) go({v: 'album', k: a.k}); }
  else if (m === 'folder' && a.path){ closeNp(); closeLy(); const p = a.l ? a.path : a.path.slice(0, -1); if (tab !== 'lib') goTab('lib'); if (p.length) go({v: 'folder', path: p}); }
}
// a song's menu (⋮): small, right beside the song; it opens upwards where there is no room below
function trackMenu(k, el){
  const t = tracks.get(k); if (!t) return; const it = itemOf(t), b = (m, i, l) => `<button class="it" data-s="${m}">${ic(i)}${l}</button>`, inList = here().v === 'list' && canEdit() && lib.lists.find(l => l.id === here().id);
  openSheet(`<div class="ps">${exRow(k)}</div>${b('next', 'queue', '다음에 재생')}${b('end', 'plus', '큐에 넣기')}${b('list', 'listadd', '재생목록에 넣기')}${inList ? b('cut', 'x', '이 재생목록에서 빼기') : ''}${local.has(k) ? b('del', 'trash', '폰에서 지우기') : b('get', 'save', '폰에 받기')}`, 'pop');
  const s = $('#sheet'), row = el.closest('.row,.tr,.today') || el, a = row.getBoundingClientRect(), h = s.offsetHeight, end = innerHeight - 12, down = a.bottom - 6 + h <= end;
  s.style.top = Math.max(12, down ? a.bottom - 6 : Math.min(a.top + 6, end) - h) + 'px'; s.style.transformOrigin = down ? '88% 0' : '88% 100%'; row.classList.add('hot');
  s.onclick = e => { if (e.target.closest('[data-nx]')){ toggleEx(k); s.querySelector('.ps').innerHTML = exRow(k); return; }
    const x = e.target.closest('[data-s]'); if (!x) return; const m = x.dataset.s; closeSheet();
    if (m === 'next' || m === 'end'){ cmd(m === 'next' ? 'addNext' : 'addEnd', JSON.stringify([it])); toast(m === 'next' ? '다음에 재생해요' : '큐에 넣었어요'); }
    else if (m === 'cut'){ op({t: 'listCut', id: inList.id, k}); const y = scrollY; render(); scrollTo(0, y); toast(`「${inList.name}」에서 뺐어요`); }
    else trackDo(m, k, it); };
}
function albumSheet(){
  const a = albumsByKey.get(here().k); if (!a) return; const n = a.tracks.filter(t => local.has(t.k)).length, ks = a.tracks.map(t => t.k), b = (m, i, l) => `<button class="it" data-s="${m}">${ic(i)}${l}</button>`;
  openSheet(`<div class="hd">${cvHtml(a)}<p><b class="one">${esc(a.t)}</b><span class="one">${esc([a.ar, a.tracks.length + '곡'].filter(Boolean).join(' · '))}</span></p></div>${b('q', 'plus', '큐에 넣기')}${b('list', 'list', '재생목록에 넣기')}${n < ks.length ? b('get', 'save', n ? `나머지 ${ks.length - n}곡 폰에 받기` : '폰에 받기') : ''}${n ? b('del', 'trash', '폰에서 지우기') : ''}`);
  $('#sheet').onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; closeSheet(); const m = x.dataset.s;
    if (m === 'q') ACTS.queueAlbum(); else if (m === 'list') listPick(ks); else if (m === 'get') download(ks, a.t); else removeLocal(ks, a.t); };
}
function listPick(keys, done){
  openSheet(`<h3>재생목록에 추가 · ${keys.length}곡</h3>${lib.lists.map(l => `<button class="it" data-l="${esc(l.id)}">${ic('list')}${esc(l.name)}<small>${l.items.length}곡</small></button>`).join('')}<button class="it" data-l="">${ic('plus')}새 재생목록…</button>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; closeSheet();
    if (!b.dataset.l) return newList(keys, done);
    const l = lib.lists.find(x => x.id === b.dataset.l); if (!l) return;
    if (l.tmp && !canEdit()){ toast('PC가 이 목록을 받은 뒤에 넣을 수 있어요'); return; }
    const fresh = keys.filter(k => !l.items.includes(k)); if (!fresh.length){ toast(`이미 「${l.name}」에 있어요`); return; }
    op({t: 'listAdd', id: l.id, keys: fresh}); done?.(); toast(`「${l.name}」에 ${fresh.length}곡을 넣었어요`); };
}
function newList(keys = [], done){
  openSheet(`<h3>새 재생목록</h3><div class="form" style="padding-top:0"><input id="nl" placeholder="이름" maxlength="80"></div><div class="acts2"><button class="btn" data-n="0">취소</button><button class="btn p" data-n="1">만들기</button></div>`);
  setTimeout(() => $('#nl')?.focus(), 80);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const name = $('#nl').value.trim(); closeSheet();
    if (b.dataset.n !== '1' || !name) return;
    op({t: 'listNew', name, keys, tmp: Date.now().toString(36)}); done?.(); toast(`「${name}」을 만들었어요`); if (here().v === 'lists') render(); };
}
function listSheet(id = here().id){
  const l = lib?.lists.find(x => x.id === id); if (!l) return; const open = here().v === 'list';
  openSheet(`<h3>${esc(l.name)}</h3><button class="it" data-s="name">${ic('list')}이름 바꾸기</button>${open && l.items.length > 1 ? `<button class="it" data-s="mv">${ic('grip')}순서 바꾸기</button>` : ''}<button class="it" data-s="q">${ic('plus')}큐에 넣기</button><button class="it" data-s="del">${ic('trash')}재생목록 삭제</button>`);
  $('#sheet').onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; closeSheet();
    if (x.dataset.s === 'del') return listDelete(l);
    if (x.dataset.s === 'name') return listRename(l);
    if (x.dataset.s === 'mv') return setMoving('page');
    const ts = l.items.map(k => tracks.get(k)).filter(Boolean); if (!ts.length) return;
    cmd('addEnd', JSON.stringify(ts.map(itemOf))); toast(`큐에 ${ts.length}곡을 넣었어요`); };
}
function listDelete(l){
  if (lib.ver < 7) return toast('PC 앱을 1.39.7로 업데이트하면 폰에서도 지울 수 있어요', 4000);
  openSheet(`<h3>「${esc(l.name)}」을 지울까요?</h3><p class="txt">PC의 재생목록에서도 지워지고 되돌릴 수 없어요. 곡 파일은 그대로 있어요.</p><div class="acts2"><button class="btn" data-n="0">취소</button><button class="btn p" data-n="1">지우기</button></div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; closeSheet(); if (b.dataset.n !== '1') return;
    op({t: 'listDel', id: l.id}); if (here().v === 'list' && here().id === l.id) back(); else render(); toast(`「${l.name}」을 지웠어요`, 1800); };
}
function listRename(l){
  openSheet(`<h3>재생목록 이름</h3><div class="form" style="padding-top:0"><input id="nl" maxlength="80" value="${esc(l.name)}"></div><div class="acts2"><button class="btn" data-n="0">취소</button><button class="btn p" data-n="1">바꾸기</button></div>`);
  setTimeout(() => { const i = $('#nl'); if (i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 80);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const name = $('#nl').value.trim(); closeSheet();
    if (b.dataset.n !== '1' || !name || name === l.name) return; op({t: 'listName', id: l.id, name}); render(); };
}
function queueHead(){ const h = $('#sheet .qh'); if (!h) return; const n = queueNow().items.length;
  h.innerHTML = `<div><h3>큐 · ${n}곡</h3><span>${n > 1 ? '꾹 눌러서 순서 바꾸기' : '듣던 음악보다 먼저 재생돼요'}</span></div>${moving === 'queue' ? '<button class="lk" data-mvdone>완료</button>' : n ? '<button class="lk qx" data-qclear>비우기</button>' : ''}`; }
function queueSheet(keep){
  const q = queueNow();
  if (!q.items.length){ openSheet(`<h3>큐</h3><p class="txt">비어 있어요. 곡이나 앨범에서 「다음에 재생」이나 「큐에 넣기」를 누르면 여기에 모이고, 듣던 음악보다 먼저 재생돼요.</p>`); return; }
  openSheet(`<div class="qh"></div><div class="q${moving === 'queue' ? ' mv' : ''}" data-dnd="queue">${q.items.map((it, n) => `<div class="tr${n === q.pos ? ' now' : it.qp ? ' qd' : ''}" data-jump="${n}" data-mv="${n}"><em>${n + 1}</em><p><b class="one">${esc(it.t)}</b><span class="one">${esc([it.ar, it.al].filter(Boolean).join(' - '))}</span></p>${n === q.pos ? '' : `<button class="x" data-rm="${n}" aria-label="빼기">${ic('x')}</button>`}${grip}</div>`).join('')}</div>`); queueHead();
  $('#sheet').onclick = e => { if (longFired || e.target.closest('.grip')) return; if (e.target.closest('[data-mvdone]')) return setMoving(''); if (moving === 'queue') return;
    const qc = e.target.closest('[data-qclear]');   // asks by its own label, as on the PC
    if (qc){ if (!qc.classList.contains('sure')){ qc.classList.add('sure'); qc.textContent = '한 번 더 눌러 비우기'; setTimeout(() => { if (qc.isConnected){ qc.classList.remove('sure'); qc.textContent = '비우기'; } }, 3000); return; }
      cmd('clear'); toast('큐를 비웠어요', 1800); return; }
    const rm = e.target.closest('[data-rm]'); if (rm){ cmd('remove', rm.dataset.rm); return; }   // the list is drawn anew when the player says it has changed
    const j = e.target.closest('[data-jump]'); if (j){ cmd('jump', j.dataset.jump); closeSheet(); } };
  if (keep != null){ $('#sheet').scrollTop = keep; return; }
  requestAnimationFrame(() => { const now = $('#sheet .tr.now'); if (now) $('#sheet').scrollTop = now.offsetTop - 120; });
}

/* ---------- 디깅: tournament and tiebreak, the same two as on the PC ----------
   The start screen is an ordinary page. A match covers the whole screen: one card shared by two covers, whose edge is pushed over by the song that plays.
   The card only shows; the two buttons below play (tap) and choose (hold). The songs are played beside what was playing, which comes back when it is over. */
let dig = null;   // the contest that is open: {kind, stage: match | win | result, ...}
const dgSet = {kind: pref('digKind', 'tour'), size: pref('digSize', 16), scope: 'all', path: null, noEx: pref('digNoEx', true), star: 0};
const dgOff = () => libFrom === 'cache', dgCan = k => tracks.has(k) && (!dgOff() || local.has(k));   // without the PC only what is on the phone can play
const dgStar = v => '★' + (Number.isInteger(v) ? v : v.toFixed(1)), roundName = n => n === 2 ? '결승' : n === 4 ? '준결승' : n + '강';
const unrated = () => { const out = []; for (const k of tracks.keys()) if (!rating(k) && !isEx(k) && !isOut(k) && dgCan(k)) out.push(k); return out; };
function digMore(){
  const pool = unrated().filter(k => k !== today?.k && k !== nowKey()); if (!pool.length) return toast('평가 안 한 곡이 더 없어요');
  const t = tracks.get(pool[Math.floor(Math.random() * pool.length)]), l = songsOf(t.a); playList(l, Math.max(0, l.indexOf(t)));
}
function dgPool(scope){
  if (!lib) return []; const n = scope === 'folder' && dgSet.path && nodeAt(dgSet.path), l = n ? allAlbums(n).flatMap(a => a.tracks) : [...tracks.values()];
  return l.filter(t => (scope !== 'phone' || local.has(t.k)) && dgCan(t.k) && !isOut(t.k) && !(dgSet.noEx && isEx(t.k))).map(t => t.k);
}
// the stars that at least two songs share, each in the order of the ranking
function tieGroups(all){ const m = new Map(); for (const k of ratedKeys(false)){ if (!all && !dgCan(k)) continue; const v = lib.rt[k]; if (!m.has(v)) m.set(v, []); m.get(v).push(k); } return m; }
const dgTies = () => [...tieGroups()].filter(([, ks]) => ks.length > 1);
const dgSize = n => [32, 16, 8].find(s => s <= dgSet.size && s <= n) || (n >= 2 ? 2 ** Math.floor(Math.log2(Math.min(n, 8))) : 0);
const pickOf = l => l[Math.floor(Math.random() * l.length)], dgOffd = 'calc(100vh - var(--st) - var(--sb) - var(--dock) - ';
// the wall of covers behind the three pages: albums with good stars first, the same ones until the app is opened again
let dgWall = [];
function wallHtml(){
  if (!dgWall.length || dgWall.some(k => !albumsByKey.has(k))){ const l = lib.albums.filter(a => !a.l), good = shuffled(l.filter(a => albumRating(a.k) >= 4 || a.tracks.some(t => rating(t.k) >= 4.5))); dgWall = [...good, ...shuffled(l.filter(a => !good.includes(a)))].slice(0, 36).map(a => a.k); }
  return dgWall.length ? `<div class="wall"><div>${Array.from({length: 36}, (_, n) => cvHtml(albumsByKey.get(dgWall[n % dgWall.length]))).join('')}</div></div>` : '';
}
const TROPHY = '<svg class="i" viewBox="0 0 24 24"><path d="M8 21h8M12 16.500V21M7 3.500h10V9a5 5 0 0 1-10 0z"/><path d="M17 5.500h2.500V7a3.500 3.500 0 0 1-3 3.400M7 5.500H4.500V7a3.500 3.500 0 0 0 3 3.400"/></svg>', SPLIT = '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M14.500 5v14"/></svg>';
const dgWins = () => (lib?.wins || []).map(w => ({...w, tr: tracks.get(w.k)}));
VIEWS.dig = () => {
  let h = backLink('홈') + headBig('디깅'); if (!lib) return h + noLib();
  const st = new Map(); let n = 0, sum = 0, all = 0; for (const k of tracks.keys()){ if (isEx(k)) continue; all++; const v = rating(k); if (!v) continue; n++; sum += v; st.set(v, (st.get(v) || 0) + 1); }
  const steps = [.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].filter(v => v > .5 || st.has(v)), top = Math.max(1, ...st.values()), pc = all ? Math.floor(n / all * 100) : 0, w = dgWins()[0];
  h = wallHtml() + h + `<div class="glass st1"><div class="t1"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="f" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${pc} 100"/><text x="60" y="68.500">${pc}%</text></svg><div><b>${n.toLocaleString()}곡</b><span>별점을 매겼어요</span><span>${all - n ? `남은 곡 ${(all - n).toLocaleString()}곡` : '모든 곡을 평가했어요'}</span></div></div>
    <div class="brs">${steps.map(v => `<div><i style="height:${Math.max(st.has(v) ? 5 : 0, (st.get(v) || 0) / top * 100)}%"></i><span>${v}</span></div>`).join('')}</div></div>
    <div class="st2"><button class="glass" data-dg="wins">${w?.tr ? cvHtml(w.tr.a) : `<span class="cv no">${TROPHY}</span>`}<p><span>지난 우승곡</span><b class="one">${w ? esc(w.tr?.t || w.title) : '아직 없어요'}</b></p></button><div class="glass"><p><span>평균 별점</span><b><em>★</em> ${n ? (sum / n).toFixed(1) : '-'}</b></p></div></div>`;
  return h + `<div class="btm b2"><button data-dg="open:digT">${ic('dig')}<b>토너먼트</b><span>8 · 16 · 32강</span></button><button data-dg="open:digB">${SPLIT}<b>타이브레이크</b><span>같은 별점끼리</span></button></div>`;
};
/* What may come up, never a fixed draw: every place shows a song that could stand there, and one after another they turn into others. */
let dgShow = null, dgSpinT = 0;   // {kind, pool | pairs, step}
VIEWS.digT = () => {
  const h = backLink('디깅') + headBig('토너먼트'); if (!lib) return h + noLib();
  if (dgSet.scope === 'folder' && !(dgSet.path && nodeAt(dgSet.path))) dgSet.scope = 'all'; dgSpin();
  const w = dgWins().filter(x => x.tr).slice(0, 5);
  return wallHtml() + h + `${w.length ? `<button class="wn" data-dg="wins"><span>지난 우승곡</span>${w.map(x => cvHtml(x.tr.a)).join('')}</button>` : ''}<div class="glass pan" id="dgp" style="height:max(200px,${dgOffd}${w.length ? 352 : 298}px))">${dgBracket()}</div><div class="btm" id="dgb">${dgBtmT()}</div>`;
};
function dgBracket(){
  const pool = dgPool(dgSet.scope), n = dgSize(pool.length); dgShow = {kind: 'tour', pool, n};
  if (!n) return '<p class="empty">이 범위에는 겨룰 곡이 부족해요.</p>';
  const side = n / 2, W = innerWidth - 32, mid = 92, pad = 15, cw = Math.min(46, 260 / side - 4), per = Math.log2(side) || .4, step = ((W - mid) / 2 - pad - cw - 8) / (per + .5), used = new Set(); let d = '', cv = '';
  for (const s of [0, 1]){ const X = x => s ? W - x : x; let ys = Array.from({length: side}, (_, i) => (i + .5) * 1000 / side), x = pad + cw + 4;
    ys.forEach((y, i) => { cv += dgSlot(`${s ? 'right' : 'left'}:${pad}px;top:${y / 10}%;--d:${(i + s * .5) * 260 / side}ms`, used); });
    while (ys.length > 1){ const nx = x + step, ny = []; for (let i = 0; i < ys.length; i += 2){ d += `M${X(x)} ${ys[i]}H${X(nx)}V${ys[i + 1]}H${X(x)}`; ny.push((ys[i] + ys[i + 1]) / 2); } ys = ny; x = nx; }
    d += `M${X(x)} 500H${X(W / 2 - mid / 2 - 4)}`; }
  return `<div class="brk" style="--cw:min(46px,calc(100cqh / ${side} - 5px))"><svg viewBox="0 0 ${W} 1000" preserveAspectRatio="none"><path d="${d}"/></svg>${cv}<span class="cup">${TROPHY}</span></div><small>시작할 때마다 새로 뽑아요</small>`;
}
function dgFresh(pool, used){ let t = null; for (let i = 0; i < 12; i++){ t = tracks.get(pickOf(pool)); if (!used.has(t.a.k)) break; } used.add(t.a.k); return t; }
const dgSlot = (css, used) => { const t = dgFresh(dgShow.pool, used); return cvHtml(t.a, 'sl').replace('<span class="cv', `<span data-a="${esc(t.a.k)}" style="${css}" class="cv`).replace('loading="lazy" ', ''); };
function dgBtmT(){
  const n = dgShow.pool.length, size = dgShow.n, scope = dgSet.scope === 'folder' ? `「${esc(dgSet.path.at(-1))}」에서` : dgOff() || dgSet.scope === 'phone' ? '폰에 있는 곡에서' : '모든 곡에서';
  return `<div class="seg">${[8, 16, 32].map(s => `<button data-dg="size:${s}" aria-pressed="${s === size}"${n < s ? ' disabled' : ''}>${s}강</button>`).join('')}</div><button class="ln1" data-dg="scope">${ic('folder')}<p><b class="one">${scope}</b><span>${n.toLocaleString()}곡${dgSet.noEx ? ' · 평점 제외 곡 빼고' : ''}</span></p>${ic('right')}</button><button class="gob" data-dg="start:tour"${size ? '' : ' disabled'}>${size ? `${icf('play')}${size - 1}판 시작` : '곡이 부족해요'}</button>`;
}
VIEWS.digB = () => {
  const h = backLink('디깅') + headBig('타이브레이크'); if (!lib) return h + noLib();
  const g = dgTies(); if (!g.length) return wallHtml() + h + `<div class="glass" style="padding:8px 0"><p class="empty">별점이 같은 곡이 두 곡 이상 있어야 해요.</p></div>`;
  if (dgSet.star && !g.some(([v]) => v === dgSet.star)) dgSet.star = 0; dgPairs(g); dgSpin();
  const card = (v, l, n) => `<button data-dg="star:${v}" aria-pressed="${v === dgSet.star}"><b>${l}</b><span>${n.toLocaleString()}곡</span></button>`;
  return wallHtml() + h + `<div class="glass pan tie" id="dgp" style="height:max(230px,${dgOffd}272px))">${dgDuo()}</div><div class="btm" id="dgb"><div class="gs">${card(0, '전부', g.reduce((n, x) => n + x[1].length, 0))}${g.map(([v, ks]) => card(v, dgStar(v), ks.length)).join('')}</div><button class="gob g" data-dg="start:tie">${icf('play')}<span>${dgSet.star ? dgStar(dgSet.star) + '끼리' : '전부'} 시작</span></button></div>`;
};
function dgPairs(g = dgTies()){ dgShow = {kind: 'tie', g: g.filter(([v]) => !dgSet.star || v === dgSet.star), step: 0}; dgShow.pair = dgPairOf(); }
function dgPairOf(){ const l = dgShow.g, all = l.reduce((n, x) => n + x[1].length, 0); let at = Math.random() * all, x = l[0]; for (const y of l){ x = y; if ((at -= y[1].length) < 0) break; } const a = pickOf(x[1]); let b = a; for (let i = 0; i < 14 && (b === a || tracks.get(b).a === tracks.get(a).a && i < 8); i++) b = pickOf(x[1]); if (b === a) b = x[1].find(k => k !== a); return [a, b].map(k => tracks.get(k)).concat(x[0]); }
const dgNames = p => `${[0, 1].map(n => `<div><b class="one">${esc(p[n].t)}</b><small class="one">${esc(p[n].ar || p[n].a.t)}</small></div>`).join('')}<em>${dgStar(p[2])}</em>`;
const dgDuo = () => { const p = dgShow.pair; return `<div class="duo"><div class="pn a"><img src="${coverUrl(p[0].a)}" alt=""></div><div class="pn b"><img src="${coverUrl(p[1].a)}" alt=""></div><i class="ln"></i><div class="kn"><em>VS</em></div></div><div class="nm2">${dgNames(p)}</div><small>고른 곡이 순위에서 바로 위로 올라가요</small>`; };
// a picture turns into another: the new one rises over the old
function dgTurn(box, a, delay = 0, s = '&s=1'){
  const old = [...box.querySelectorAll('img')], im = new Image(); im.alt = ''; im.src = coverUrl(a) + s; im.onerror = () => im.remove();
  im.decode().then(() => { if (!box.isConnected) return; box.append(im); im.animate([{opacity: 0, transform: s ? 'translate3d(0,34%,0)' : im.style.transform || 'none'}, {opacity: 1, transform: s ? 'none' : im.style.transform || 'none'}], {duration: 620, delay, easing: OUT, fill: 'backwards'}).finished.then(() => old.forEach(x => x.remove()), () => {}); }).catch(() => {}); return im;
}
function dgSpin(){ clearTimeout(dgSpinT); dgSpinT = setTimeout(dgTick, 60); }
function dgTick(){
  const v = here().v, box = $('#view #dgp'), d = dgShow; if (!box || !d || !['digT', 'digB'].includes(v)) return; const still = fx || sb?.on || dig || npOpen || lyOpen || document.hidden || !$('#sheet').hidden;
  if (d.kind === 'tie'){
    const el = box.querySelector('.duo'), G = {W: el.clientWidth, H: el.clientHeight}; if (!G.W) return; if (!d.on){ d.on = true; d.m = G.W / 2; dgDuoTo(el, G, d.m, 0); dgSpinT = setTimeout(dgTick, 900); return; }
    if (still || calmly.matches){ dgSpinT = setTimeout(dgTick, 700); return; }
    const k = d.step++ % 3; if (k < 2) dgDuoTo(el, G, G.W * (k ? .24 : .76), 1100);
    else { const p = d.pair = dgPairOf(); dgDuoTo(el, G, G.W / 2, 900); [...el.querySelectorAll('.pn')].forEach((x, n) => { const o = x.querySelector('img:last-child'), im = new Image(); im.alt = ''; im.src = coverUrl(p[n].a); im.onerror = () => im.remove(); im.decode().then(() => { if (dgShow !== d || !x.isConnected) return; im.style.transform = getComputedStyle(o).transform; const w = document.createElement('div'); w.className = 'ov'; w.append(im); x.append(w); w.animate([{opacity: 0}, {opacity: 1}], {duration: 600, easing: 'ease'}).finished.then(() => { o.src = im.src; o.decode().catch(() => {}).then(() => w.remove()); }, () => {}); dgSame(im, o); }).catch(() => {}); });
      const nm = box.querySelector('.nm2'); nm.animate([{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'forwards'}).finished.then(a => { if (dgShow !== d) return; nm.innerHTML = dgNames(p); a.cancel(); nm.animate([{opacity: 0}, {opacity: 1}], {duration: 320}); }).catch(() => {}); }
    dgSpinT = setTimeout(dgTick, 1750); return;
  }
  if (!still && !calmly.matches && d.n && d.on){ const sl = [...box.querySelectorAll('.sl')], x = sl.filter(e => e !== d.last)[Math.floor(Math.random() * (sl.length - 1))]; if (x){ d.last = x; const used = new Set(sl.map(e => e.dataset.a)), t = dgFresh(d.pool, used); if (t.a.k !== x.dataset.a){ x.dataset.a = t.a.k; dgTurn(x, t.a); } } }
  dgSpinT = setTimeout(dgTick, d.on ? {32: 260, 16: 420}[d.n] || 680 : 900); d.on = true;
}
// the copy that fades in moves along with the picture under it
function dgSame(im, o){ const go = () => { if (!im.isConnected) return; im.style.transform = getComputedStyle(o).transform; requestAnimationFrame(go); }; go(); }
function dgDuoTo(el, G, to, ms){
  const d = dgShow, from = d.m, l = m => { const x = dgLook(m, G); return [x.a, x.ai, x.b, x.bi, x.l, x.l]; }, els = ['.a', '.a img', '.b', '.b img', '.ln', '.kn'].map(s => el.querySelector(s)); d.m = to; const end = l(to); els.forEach((e, n) => { e.style.transform = end[n].transform; }); if (!ms) return;
  const ea = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, fr = Array.from({length: 21}, (_, i) => l(lerp(from, to, ea(i / 20)))); els.forEach((e, n) => e.animate(fr.map(f => f[n]), {duration: ms}));
}
// something was chosen: only what depends on it is drawn anew
function dgRedraw(){ const p = $('#view #dgp'), b = $('#view #dgb'); if (!p || here().v !== 'digT') return render(); p.innerHTML = dgBracket(); b.innerHTML = dgBtmT(); dgSpin(); }
function digTap(what, el){
  const [c, x] = what.split(':');
  if (c === 'more') return digMore();
  if (c === 'open') return go({v: x});
  if (c === 'wins') return dgWinSheet();
  if (c === 'size'){ dgSet.size = +x; setPref('digSize', +x); dgRedraw(); }
  else if (c === 'scope') dgScope();
  else if (c === 'star'){ dgSet.star = +x; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); el.scrollIntoView({behavior: 'smooth', inline: 'nearest', block: 'nearest'}); $('#dgb .gob span').textContent = (+x ? dgStar(+x) + '끼리' : '전부') + ' 시작'; const old = dgShow.m; dgPairs(); $('#dgp').innerHTML = dgDuo(); if (!calmly.matches) $('#dgp').animate([{opacity: .25}, {opacity: 1}], {duration: 340}); dgSpin(); }
  else if (c === 'start'){ dgSet.kind = x; digStart(); }
}
function dgScope(){
  const row = (s, l, c, end = '') => `<button data-s="${s}" aria-pressed="${dgSet.scope === s}"><i class="rd"></i><p class="one">${l}</p><span>${c}</span>${end}</button>`, n = s => dgPool(s).length.toLocaleString() + '곡';
  openSheet(`<h3>어떤 곡에서 뽑을까요?</h3><div class="dgr in">${dgOff() ? row('all', '폰에 있는 곡만', n('all')) : row('all', '모든 곡', n('all')) + row('phone', '폰에 있는 곡만', n('phone'))}${row('folder', dgSet.scope === 'folder' ? esc(dgSet.path.at(-1)) : '폴더 고르기', dgSet.scope === 'folder' ? n('folder') : '', `<i class="ch">${ic('right')}</i>`)}<button data-s="ex"><p>평점 제외 곡은 빼기</p><span class="tg${dgSet.noEx ? ' on' : ''}"></span></button></div>`);
  $('#sheet').onclick = e => { const s = e.target.closest('[data-s]')?.dataset.s; if (!s) return; if (s === 'folder') return dgFolder(dgSet.path?.slice(0, -1) || []); if (s === 'ex'){ dgSet.noEx = !dgSet.noEx; setPref('digNoEx', dgSet.noEx); dgScope(); return dgRedraw(); } dgSet.scope = s; closeSheet(); dgRedraw(); };
}
function dgWinSheet(){
  const l = dgWins().slice(0, 20); if (lib.ver < 8) return toast('PC 앱을 1.39.9로 업데이트하면 우승곡이 함께 기록돼요', 3500); if (!l.length) return toast('토너먼트를 마치면 우승곡이 여기 모여요');
  openSheet(`<h3>지난 우승곡</h3><div class="rows">${l.map((w, i) => { const d = new Date(w.at); return `<button class="row" data-w="${i}"${w.tr ? '' : ' disabled'}>${cvHtml(w.tr?.a)}<p><b class="one">${esc(w.tr?.t || w.title)}</b><span class="one">${esc([w.tr?.ar || w.artist, `${d.getMonth() + 1}월 ${d.getDate()}일`].filter(Boolean).join(' · '))}</span></p><em class="dgw">${w.size}강</em></button>`; }).join('')}</div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-w]'), t = b && l[+b.dataset.w].tr; if (!t) return; closeSheet(); const x = songsOf(t.a); playList(x, Math.max(0, x.indexOf(t))); };
}
// choosing a folder: a folder with others in it opens, the first row takes it as a whole
function dgFolder(path){
  const n = nodeAt(path) || tree, sum = x => allAlbums(x).reduce((s, a) => s + a.tracks.length, 0), kids = [...n.kids.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko', {numeric: true}));
  openSheet(`<h3>${path.length ? esc(n.name) : '폴더 고르기'}</h3><div class="dgr in">${path.length ? '' : `<button data-f="back">${ic('back')}<p>돌아가기</p></button>`}${path.length ? `<button data-f="up">${ic('back')}<p>위 폴더로</p></button><button data-f="this"><p><b>이 폴더 전체</b></p><span>${sum(n).toLocaleString()}곡</span></button>` : ''}${kids.map((k, i) => `<button data-f="${i}"><p class="one">${esc(k.name)}</p><span>${sum(k).toLocaleString()}곡</span>${k.kids.size ? `<i class="ch">${ic('right')}</i>` : ''}</button>`).join('')}</div>`);
  const take = p => { closeSheet(); dgSet.path = p; dgSet.scope = 'folder'; dgRedraw(); };
  $('#sheet').scrollTop = 0; $('#sheet').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f; if (f === 'up') return dgFolder(path.slice(0, -1)); if (f === 'back') return dgScope(); if (f === 'this') return take(n.path); const k = kids[+f]; k.kids.size ? dgFolder(k.path) : take(k.path); };
}

// ---- the contest ----
async function digStart(){
  if (dig || !lib) return; if (!SA) return toast('폰 앱 안에서만 재생돼요');
  rmOff('리모컨을 껐어요. 디깅은 폰에서 재생돼요');
  let d;
  if (dgSet.kind === 'tour'){
    const pool = dgPool(dgSet.scope), n = dgSize(pool.length); if (!n) return toast('곡이 부족해요');
    d = {kind: 'tour', round: shuffled(pool).slice(0, n), next: [], m: 0, first: n};
    if (!(await okToStream(d.round.map(k => tracks.get(k))))) return;
  } else {
    if (!dgTies().length) return; d = {kind: 'tie', star: dgSet.star, before: tieGroups(true), played: new Set(), touched: new Set(), seen: new Set(), n: 0};
    if (!(await okToStream(dgTies().flatMap(([, ks]) => ks).slice(0, 200).map(k => tracks.get(k))))) return;
  }
  if (dig) return; dig = Object.assign(d, {stage: 'match', busy: false, lead: null, want: null, pos: {}});
  if (d.kind === 'tie') d.ahead = tieDraw(d);
  if (lastState?.playing) cmd('pause'); dgOpen(); dgNext(true);
}
// two songs with the same stars; a pair not shown before if there is one
function tieDraw(d){
  const g = dgTies().filter(([v]) => !d.star || v === d.star); if (!g.length) return null; const all = g.flatMap(([v, ks]) => ks.map(k => [v, k, ks])); let best = null;
  for (let t = 0; t < 60; t++){ const [v, k1, ks] = all[Math.floor(Math.random() * all.length)]; let k2 = ks[Math.floor(Math.random() * (ks.length - 1))]; if (k2 === k1) k2 = ks.at(-1); const id = [k1, k2].sort().join('\n'); best = {v, pair: [k1, k2], id}; if (!d.seen.has(id)) break; }
  d.seen.add(best.id); return best;
}
const dgEl = document.createElement('section'); dgEl.id = 'dgm'; dgEl.hidden = true; $('#app').append(dgEl);
const dq = s => dgEl.querySelector(s);
function dgOpen(){
  dgEl.innerHTML = `<div class="am"><i></i><i></i></div><header><div><b class="rn"></b><span class="cn"></span></div><div class="ds"></div></header>
    <div class="cd"><div class="gw"><i></i><i></i></div><div class="bx"><div class="pn a"><img alt=""><u></u></div><div class="pn b"><img alt=""><u></u></div><i class="ln"></i><div class="kn"><em>VS</em><span class="eq"><i></i><i></i><i></i></span></div></div><div class="ok2">${ic('check')}</div></div>
    <div class="nm"><b></b><small class="one"></small><span class="sr"></span><b></b><small class="one"></small><span class="sr"></span></div>
    <div class="wv"><canvas></canvas><p><span></span><span></span></p></div>
    <div class="bs">${[0, 1].map(n => `<button data-n="${n}"><svg class="rg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="37.5"/></svg>${icf('play')}${icf('pause')}</button>`).join('')}<p>꾹 누르면 선택</p></div>
    <footer><button data-x="quit">그만두기</button><button data-x="pass">둘 다 패스</button></footer>`;
  dgEl.className = ''; dgEl.hidden = false; $('#app').classList.add('dg-open');
  const st = getComputedStyle(document.documentElement), px = v => parseFloat(st.getPropertyValue(v)) || 0, W = Math.round(Math.min(innerWidth - 32, (innerHeight - px('--st') - px('--sb') - 432) / .8));
  dig.W = W; dig.H = Math.round(W * .8); dgEl.style.setProperty('--W', W + 'px'); dgEl.style.setProperty('--H', dig.H + 'px');
  if (!calmly.matches) dgEl.animate([{opacity: 0, transform: 'translate3d(0,26px,0)'}, {opacity: 1, transform: 'none'}], {duration: 300, easing: OUT});
  dgEl.querySelectorAll('.bs button').forEach(dgHold);
}
function dgClose(){
  const d = dig; dgStopMove(); clearInterval(dgT); dig = null; $('#app').classList.remove('dg-open'); if (lastState?.trial || d?.want != null){ dgLeft = Date.now(); cmd('tryEnd'); } else if (lastState) SA_state(lastState);
  const end = () => { if (!dig){ dgEl.hidden = true; dgEl.innerHTML = ''; } }; if (calmly.matches || document.hidden) end(); else dgEl.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translate3d(0,26px,0)'}], {duration: 200, easing: 'ease-in'}).finished.then(end, end);
  if (here().v.startsWith('dig')){ const y = scrollY; render(); scrollTo(0, y); }
}
const dgPair = d => d.kind === 'tour' ? [d.round[d.m * 2], d.round[d.m * 2 + 1]] : d.ahead?.pair;
const dgPeaks = new Map();
async function dgPeak(k){ if (dgPeaks.has(k)) return; dgPeaks.set(k, null); try{ const r = await fetch('/pc/wave?k=' + encodeURIComponent(k)), j = r.ok && await r.json(); if (!j?.p?.length) return; const N = 56, o = []; for (let i = 0; i < N; i++) o.push(Math.max(...j.p.slice(Math.floor(i * j.p.length / N), Math.max(Math.floor(i * j.p.length / N) + 1, Math.floor((i + 1) * j.p.length / N)))) / 99); const lo = [...o].sort((a, b) => a - b)[4], sp = Math.max(.06, 1 - lo); dgPeaks.set(k, o.map(v => Math.max(.12, .3 + .7 * (v - lo) / sp))); dgWave(true); }catch{} }
// the covers of the pair after this one are read meanwhile, so it comes in at once
function dgReady(ks){ for (const k of ks || []){ const u = coverUrl(tracks.get(k).a); new Image().src = u; ambLook(u); if (!dgOff()) dgPeak(k); } }
function dgNext(first){
  const d = dig, p = dgPair(d); if (!p) return dgFinish();
  d.pair = p; d.pos = {}; d.lead = d.want = null; if (d.kind === 'tie'){ d.pairStar = d.ahead.v; d.ahead = tieDraw(d); }
  const half = d.kind === 'tour' ? d.round.length / 2 : 0, rn = d.kind === 'tour' ? roundName(d.round.length) : dgStar(d.pairStar), was = dq('.rn').textContent;
  dq('.rn').textContent = rn; dq('.rn').classList.toggle('st', !half); dq('.cn').textContent = half ? `${d.m + 1} / ${half}판` : `${d.n + 1}판째`; dq('.ds').innerHTML = Array.from({length: half}, (_, n) => `<i class="${n < d.m ? 'd' : n === d.m ? 'c' : ''}"></i>`).join('');
  if (was && was !== rn && half && !calmly.matches) dq('.rn').animate([{transform: 'scale(1.35)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 460, easing: OUT});
  const nm = [...dq('.nm').children];
  p.forEach((k, n) => { const t = tracks.get(k), u = coverUrl(t.a), im = dq(n ? '.b img' : '.a img'); im.src = u; im.style.visibility = ''; im.onerror = () => { im.style.visibility = 'hidden'; };
    nm[n * 3].textContent = t.t; nm[n * 3 + 1].textContent = [t.ar, t.a.l ? '' : t.a.t].filter(Boolean)[0] || ''; nm[n * 3 + 2].innerHTML = d.kind === 'tour' && rating(k) ? starHtml(rating(k), 's-dg') : ''; dgEl.querySelectorAll('.bs button')[n].setAttribute('aria-label', t.t + ' 재생. 꾹 누르면 선택');
    dgEl.style.setProperty('--c' + n, n ? '#FF9AAE' : '#9FB4FF'); ambLook(u).then(L => { if (L && dig === d && d.pair === p) { dgEl.style.setProperty('--c' + n, L.classic.acc); dgWave(true); } }); if (!dgOff()) dgPeak(k); });
  // a long name takes two lines, then smaller letters, then a third line
  for (const b of [nm[0], nm[3]]){ b.style.fontSize = ''; b.classList.remove('l3'); let f = parseFloat(getComputedStyle(b).fontSize); const min = f * .78; while (b.scrollHeight > b.clientHeight + 2 && f > min){ f -= .5; b.style.fontSize = f + 'px'; } b.classList.toggle('l3', b.scrollHeight > b.clientHeight + 2); }
  dgEl.classList.toggle('new', !pref('digHeld', 0)); dgEl.classList.remove('won', 'swap', 'k0', 'k1'); dgStopMove(); dgPut(d.W / 2); dgPaint();
  if (!calmly.matches){ const o = {duration: 440, easing: 'cubic-bezier(.2,.9,.25,1)', delay: first ? 90 : 0, fill: 'backwards'}; ['.a', '.b'].forEach((s, n) => dq(s).animate([{translate: (n ? 1 : -1) * d.W / 2 + 'px 0'}, {translate: '0 0'}], o)); dq('.ln').animate([{opacity: 0}, {opacity: 0, offset: .7}, {opacity: 1}], o); dq('.kn em').parentElement.animate([{scale: .2, opacity: 0}, {scale: 1, opacity: 1}], {duration: 300, delay: (first ? 90 : 0) + 300, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards'}); }
  d.busy = false; const nx = d.kind === 'tour' ? d.round.slice(d.m * 2 + 2, d.m * 2 + 4) : d.ahead?.pair; setTimeout(() => { if (dig === d) dgReady(nx?.length === 2 ? nx : d.next.slice(0, 2)); }, 700);
  clearInterval(dgT); dgT = setInterval(dgWave, 250);
}
let dgT = 0, dgMv = null, dgM = 0;
/* the edge lies at m (0 … W). Both sides are as wide as the card and are only shifted, never made narrower, so the phone has nothing to draw anew while it moves. */
function dgLook(m, G = dig){ const {W, H} = G, im = (x, w) => `translate3d(${x - H / 2}px,0,0) scale(${Math.max(1, w / H)})`;
  return {a: {transform: `translate3d(${m - W}px,0,0)`}, ai: {transform: im(W - m / 2, m)}, b: {transform: `translate3d(${m}px,0,0)`}, bi: {transform: im((W - m) / 2, W - m)}, l: {transform: `translate3d(${m}px,0,0)`}}; }
const dgParts = () => [['.a', 'a'], ['.a img', 'ai'], ['.b', 'b'], ['.b img', 'bi'], ['.ln', 'l'], ['.kn', 'l']].map(([s, k]) => [dq(s), k]);
function dgPut(m){ dgM = m; const l = dgLook(m); for (const [e, k] of dgParts()) if (e) e.style.transform = l[k].transform; }
function dgStopMove(){ const v = dgMv; dgMv = null; if (!v) return; const u = cl01((performance.now() - v.t0) / v.ms); if (dig && dq('.bx')) dgPut(lerp(v.from, v.to, v.ease(u))); v.an.forEach(a => a.cancel()); }
function dgMove(to, ms, ease, then){
  if (dgMv?.to === to){ if (then) dgMv.then = then; return; } dgStopMove(); const from = dgM, done = () => { if (dgMv !== v) return; dgStopMove(); dgPut(to); v.then?.(); };
  if (calmly.matches || Math.abs(from - to) < 1){ dgPut(to); return then?.(); }
  const fr = Array.from({length: 21}, (_, i) => dgLook(lerp(from, to, ease(i / 20)))), v = dgMv = {from, to, ms, ease, then, t0: performance.now(), an: dgParts().map(([e, k]) => e.animate(fr.map(f => f[k]), {duration: ms, fill: 'both'}))};
  v.an[0].finished.then(done).catch(() => {});
}
const dgOut = u => 1 - Math.pow(1 - u, 3.6), dgPush = u => u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
const dgRest = () => dig.W * (dig.lead === 0 ? .8 : dig.lead === 1 ? .2 : .5);
// which of the two sounds; for a moment after a tap the phone may still speak of the other one
function dgOn(n){ const d = dig, s = lastState, mine = s?.trial && s.item?.k === d.pair[n]; return d.want === n && !mine ? true : mine && d.want !== 1 - n && !!(s.playing || s.buffering); }
function dgPaint(){
  const d = dig; if (!d || d.stage !== 'match' || !d.pair) return; if (d.want != null && lastState?.trial && lastState.item?.k === d.pair[d.want]) d.want = null;
  const on = [dgOn(0), dgOn(1)]; dgEl.classList.toggle('p0', d.lead === 0); dgEl.classList.toggle('p1', d.lead === 1); dgEl.classList.toggle('run', on[0] || on[1]);
  dgEl.querySelectorAll('.bs button').forEach((b, n) => b.classList.toggle('on', on[n])); dgWave(true);
}
let dgKey = '';
const dgAt = k => lastState?.trial && lastState.item?.k === k ? posNow() : dig.pos[k] || 0;
function dgWave(now){
  const d = dig, cv = dq('.wv canvas'); if (!d?.pair || !cv || d.stage !== 'match') return; const k = d.pair[d.lead ?? 0], s = lastState, mine = d.lead != null && s?.trial && s.item?.k === k, dur = mine && s.dur ? s.dur / 1000 : tracks.get(k)?.dur || 0, at = d.lead == null ? 0 : d.drag ?? dgAt(k);
  const [p1, p2] = dq('.wv p').children, er = mine && s.err; dq('.wv p').classList.toggle('bad', !!er); p1.textContent = er || (d.lead == null ? '' : mine && s.buffering ? '불러오는 중…' : fmt(at)); p2.textContent = er || d.lead == null ? '' : fmt(dur);
  const w = cv.clientWidth, h = cv.clientHeight, f = dur ? at / dur : 0, pk = dgPeaks.get(k), key = [k, w, Math.round(f * w), !!pk, d.lead].join(); if (!w || !now && key === dgKey) return; dgKey = key;
  const r = Math.min(3, devicePixelRatio || 1); if (cv.width !== Math.round(w * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const g = cv.getContext('2d'), N = 56, st = w / N, bw = st * .58, acc = getComputedStyle(dgEl).getPropertyValue('--c' + (d.lead ?? 0)); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
  for (let i = 0; i < N; i++){ const H = h * (pk ? pk[i] : .22), x = i * st + (st - bw) / 2, on = (i + .5) / N <= f; g.fillStyle = on ? acc : 'rgba(255,255,255,.24)'; g.beginPath(); g.roundRect ? g.roundRect(x, (h - H) / 2, bw, H, bw / 2) : g.rect(x, (h - H) / 2, bw, H); g.fill(); }
}
function dgPlay(n){
  const d = dig, k = d.pair[n], s = lastState; if (d.busy) return;
  if (s?.trial && s.item?.k === k && d.want == null){ cmd('toggle'); d.lead = n; } else {
    const o = d.pair[1 - n]; if (s?.trial && s.item?.k === o) d.pos[o] = posNow();   // each song goes on from where it was left
    d.want = d.lead = n; cmd('try', JSON.stringify({item: itemOf(tracks.get(k)), at: Math.round((d.pos[k] || 0) * 1000), other: itemOf(tracks.get(o))})); }
  dgMove(dgRest(), 480, dgOut); dgPaint();
}
function dgPick(n, pass){
  const d = dig; if (!d || d.busy) return; d.busy = true; if (!pass) setPref('digHeld', 1); navigator.vibrate?.(14);
  if (lastState?.trial && (lastState.playing || lastState.buffering) || d.want != null) cmd('pause'); d.want = null;
  const w = d.pair[n], l = d.pair[1 - n], go = () => { dgEl.classList.add('won', 'swap'); setTimeout(() => { if (dig !== d) return;
    if (d.kind === 'tour'){ d.next.push(w); d.m++; if (d.m * 2 >= d.round.length){ if (d.next.length === 1) return dgWin(w); d.round = d.next; d.next = []; d.m = 0; } }
    dgNext(); }, calmly.matches ? 250 : 480); };
  if (d.kind === 'tie'){ const ks = ratedKeys(false), iw = ks.indexOf(w), il = ks.indexOf(l); if (iw > il && il >= 0) op({t: 'order', k: w, ref: l}); d.played.add(d.pairStar); d.touched.add(w); d.touched.add(l); d.n++; }
  dgEl.classList.remove('k0', 'k1'); dgEl.classList.add('k' + n); dgMove(n ? 0 : d.W, 420, dgPush, go);
}
function dgPass(){
  const d = dig; if (!d || d.busy) return; if (d.kind === 'tour') return dgPick(Math.random() < .5 ? 0 : 1, true);
  d.busy = true; if (lastState?.trial && lastState.playing || d.want != null) cmd('pause'); dgEl.classList.add('swap'); setTimeout(() => { if (dig === d) dgNext(); }, 180);
}
function dgQuit(){ const d = dig; if (!d) return; if (d.kind === 'tie' && d.n) dgFinish(); else dgClose(); }
let dgAsk = 0;
function dgBack(){ if (dig.stage !== 'match' || Date.now() - dgAsk < 2500){ dig.stage === 'match' ? dgQuit() : dgClose(); return true; } dgAsk = Date.now(); toast('한 번 더 누르면 그만둬요', 2300); return true; }
// tap plays; holding pushes the edge all the way, and letting go before that brings it back
function dgHold(b){
  const n = +b.dataset.n; let t1 = 0, t2 = 0, id = null, held = false; b.oncontextmenu = e => e.preventDefault();
  const end = () => { clearTimeout(t1); clearTimeout(t2); b.classList.remove('hd'); id = null; if (held && dig && !dig.busy){ dgEl.classList.remove('k0', 'k1'); dgMove(dgRest(), 320, dgOut); } };
  b.addEventListener('pointerdown', e => { if (!dig || dig.busy || id != null || dgEl.querySelector('.bs .hd')) return; id = e.pointerId; held = false; try{ b.setPointerCapture(id); }catch{}
    t1 = setTimeout(() => { if (!dig || dig.busy) return; held = true; b.classList.add('hd'); dgEl.classList.add('k' + n); dgMove(n ? 0 : dig.W, 620, dgPush); }, 170); t2 = setTimeout(() => { const ok = held; end2(); if (ok) dgPick(n); }, 800); });
  const end2 = () => { clearTimeout(t1); clearTimeout(t2); b.classList.remove('hd'); id = null; held = false; };
  b.addEventListener('pointerup', e => { if (e.pointerId !== id) return; const tap = !held; end(); if (tap && dig) dgPlay(n); });
  b.addEventListener('pointercancel', e => { if (e.pointerId === id) end(); });
}
dgEl.addEventListener('pointerdown', e => { const w = e.target.closest('.wv'), d = dig; if (!w || !d || d.lead == null || d.busy || !e.isPrimary) return; const k = d.pair[d.lead], r = w.getBoundingClientRect(), dur = tracks.get(k)?.dur || 0, at = ev => { d.drag = cl01((ev.clientX - r.left) / r.width) * dur; dgWave(true); }; if (!dur) return; w.setPointerCapture(e.pointerId); at(e);
  const up = ev => { w.removeEventListener('pointermove', at); w.removeEventListener('pointerup', up); w.removeEventListener('pointercancel', up); const p = d.drag; d.drag = null; if (ev.type === 'pointerup' && dig === d && d.pair[d.lead] === k){ if (lastState?.trial && lastState.item?.k === k){ cmd('seek', String(Math.round(p * 1000))); lastState.at = p * 1000; stateAt = performance.now(); } else d.pos[k] = p; } dgWave(true); };
  w.addEventListener('pointermove', at); w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); });
dgEl.addEventListener('click', e => { const x = e.target.closest('[data-x]')?.dataset.x, d = dig; if (!x || !d) return; e.stopPropagation();
  if (x === 'quit') dgQuit(); else if (x === 'pass') dgPass(); else if (x === 'close') dgClose();
  else if (x === 'again'){ dgClose(); digStart(); }
  else if (x === 'play'){ const t = tracks.get(d.winner), l = songsOf(t.a); dgClose(); playList(l, Math.max(0, l.indexOf(t))); }
  else if (x === 'rank'){ dgClose(); go({v: 'rank', n: 2}); } });

function dgEnd(d, stage, html){ clearInterval(dgT); dgStopMove(); d.stage = stage; if (lastState?.trial){ dgLeft = Date.now(); cmd('tryEnd'); } dgEl.className = stage; dgEl.innerHTML = html; if (!calmly.matches) [...dgEl.children].forEach((c, n) => c.animate([{opacity: 0, transform: 'translate3d(0,18px,0)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: n * 60, easing: OUT, fill: 'backwards'})); }
function dgWin(k){
  const d = dig, t = tracks.get(k); d.winner = k; op({t: 'digWin', k, size: d.first, title: t.t, artist: t.ar || ''});
  dgEnd(d, 'win', `<div class="w1"><em>우승</em>${cvBig(t.a)}<b>${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.l ? '' : t.a.t].filter(Boolean).join(' · '))}</span><small>${roundName(d.first)}에서 ${d.first - 1}판 끝에 올라왔어요</small></div><div class="w2"><button class="p" data-x="play">${icf('play')}재생</button><button data-x="again">한 번 더</button><button data-x="close">닫기</button></div>`);
}
function dgFinish(){
  const d = dig; if (d.kind !== 'tie' || !d.n) return dgClose(); const g = tieGroups(true); let moved = 0;
  const parts = [...d.played].sort((a, b) => b - a).map(v => { const now = g.get(v) || [], was = d.before.get(v) || [], rows = now.map((k, r) => { const b = was.indexOf(k), mv = b < 0 ? 0 : b - r; if (mv) moved++; return {k, r, mv}; }), show = rows.length <= 30 ? rows : rows.filter((x, r) => x.mv || d.touched.has(x.k) || r < 3).slice(0, 80);
    return `<h4>${dgStar(v)}</h4>${show.map(({k, r, mv}) => { const t = tracks.get(k); return `<div class="${mv > 0 ? 'up' : ''}"><i>${r + 1}</i>${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc(t.ar || t.a.t)}</span></p>${mv ? `<em>${mv > 0 ? '▲' : '▼'} ${Math.abs(mv)}</em>` : ''}</div>`; }).join('')}${show.length < rows.length ? `<small>나머지 ${rows.length - show.length}곡은 접어 뒀어요</small>` : ''}`; }).join('');
  dgEnd(d, 'result', `<div class="r1"><h2>${moved ? '순위가 이렇게 바뀌었어요' : '타이브레이크를 마쳤어요'}</h2><p>${d.n}판을 골랐고, 자리가 바뀐 곡은 ${moved}곡이에요.${dgOff() ? ' PC에 연결되면 곡 별점 순위에 저장돼요.' : ' 곡 별점 순위에 저장됐어요.'}</p></div><div class="r2">${parts}</div><div class="w2"><button class="p" data-x="rank">순위 보기</button><button data-x="again">한 번 더</button><button data-x="close">닫기</button></div>`);
}

/* ---------- downloads ---------- */
let dlBusy = false;
async function download(keys, name){
  if (dlBusy){ toast('다른 곡을 받는 중이에요'); return; }
  const I = info(); if (!I.storage){ toast('설정에서 「모든 파일 접근」을 먼저 허용해 주세요', 3500); run('storagePerm').catch(() => {}); return; }
  dlBusy = true; $('#dl').hidden = false; $('#dl .t').textContent = `「${name}」 받을 준비 중…`; $('#dl .bar i').style.width = '0';
  try{ const r = (await run('download', {keys, name}));
    if (!r.stopped && lib?.ver >= 3) (async () => { for (const k of keys) try{ await fetch('/pc/wave?k=' + encodeURIComponent(k)); }catch{} })();
    await loadLocal(); toast(r.stopped ? `멈췄어요 · ${r.got}곡 받음` : r.wanted ? `「${name}」 ${r.got}곡을 폰에 받았어요` : '이미 모두 폰에 있어요'); }
  catch(e){ toast(e.message, 4000); }
  dlBusy = false; $('#dl').hidden = true; render();
}
onEv('download', d => { $('#dl .t').textContent = `「${d.name}」 ${d.file}/${d.files} · ${(d.done / 1048576).toFixed(0)}/${(d.total / 1048576).toFixed(0)} MB`; $('#dl .bar i').style.width = (d.total ? d.done / d.total * 100 : 0) + '%'; });
$('#dl-stop').onclick = () => run('stopDownload').catch(() => {});
function removeLocal(keys, name, done){
  const n = keys.filter(k => local.has(k)).length; if (!n) return;
  openSheet(`<h3>폰에서 지울까요?</h3><p class="txt">${name ? `「${esc(name)}」의 ` : ''}${n}곡을 폰에서 지워요. PC에 있는 파일은 그대로예요. 지운 뒤에는 PC에서 스트리밍으로 들을 수 있어요.</p><div class="acts2"><button class="btn" data-d="0">취소</button><button class="btn p" data-d="1">지우기</button></div>`);
  $('#sheet').onclick = async e => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); if (b.dataset.d !== '1') return; done?.();
    try{ const got = await run('delete', keys.filter(k => local.has(k))); await loadLocal(); render(); toast(`${got}곡을 지웠어요`); }catch(err){ toast(err.message, 4000); } };
}

/* ---------- songs that were on the phone before: moved into the PC's folders ---------- */
let td = null, tdBusy = '', tdInfo = {n: 0};
const baseOf = s => s.slice(s.lastIndexOf('/') + 1), dirOf = s => s.includes('/') ? s.slice(0, s.lastIndexOf('/')) : '';
const rootOf = () => info().root || 'Music';
const flat = s => (s || '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
const bareName = s => baseOf(s).replace(/\.[^.]+$/, '').normalize('NFKC').replace(/^\s*(?:(?:cd|disc)?\s*\d{1,2}\s*[-_.]\s*)?\d{1,3}\s*[-_.)]+\s*(?=\S)/i, '');
/* files: what the phone has ({p, s, t, al, ar, no, d}); sizes: Map key → bytes on the PC, null when it could not be asked.
   Sorted into: move (certain), check (the user picks), dup (the song is in its place already), fmt (same song, other format), none (not on the PC). */
function tidyMatch(files, sizes){
  const byT = new Map(), byN = new Map(), byS = new Map(), low = new Map(), taken = new Map();
  const put = (m, k, t) => { if (k){ const l = m.get(k); l ? l.push(t) : m.set(k, [t]); } };
  for (const t of tracks.values()){ put(byT, flat(t.t), t); put(byN, flat(bareName(t.k)), t); low.set(t.k.toLowerCase(), t.k); const z = sizes?.get(t.k); if (z) put(byS, z + extOf(t.k), t); }
  const out = {move: [], check: [], dup: [], fmt: [], none: [], placed: 0}, rest = [];
  const root = (rootOf() + '/').toLowerCase();
  for (const k of local) taken.set(k, true);   // already in the app's folder, looked through or not
  for (const f of files){ const k = f.p.toLowerCase().startsWith(root) ? low.get(f.p.slice(root.length).toLowerCase()) : null; if (k){ taken.set(k, f); out.placed++; } else rest.push(f); }
  const found = rest.map(f => {
    const title = flat(f.t), name = flat(bareName(f.p)), x = extOf(f.p), sec = f.d / 1000;
    const cand = new Set([...(byT.get(title) || []), ...(byT.get(name) || []), ...(byN.get(name) || []), ...(byN.get(title) || []), ...(byS.get(f.s + x) || [])]);
    const l = [...cand].map(t => {
      const same = extOf(t.k) === x, S = same && sizes?.get(t.k) === f.s, T = !!title && title === flat(t.t), N = !!name && (name === flat(bareName(t.k)) || name === flat(t.t));
      const known = sec > 0 && t.dur > 0, off = known ? Math.abs(sec - t.dur) : 0, L = known && off <= 2.5, far = known && off > 6;
      const AL = !!f.al && flat(f.al) === flat(t.a.t) || flat(baseOf(dirOf(f.p))) === flat(baseOf(dirOf(t.k))) && !!flat(baseOf(dirOf(t.k))), AR = !!f.ar && (flat(f.ar) === flat(t.ar) || flat(f.ar) === flat(t.a.ar)), O = f.no > 0 && f.no === t.no;
      const sure = !far && (S && (T || N || L || AL) || L && (T || N) && AL || !known && T && AL && AR && !(f.no > 0 && t.no > 0 && f.no !== t.no));
      return {t, same, S, sure, sc: S * 8 + (T || N) * 4 + L * 3 + AL * 3 + AR * 2 + O + same * .5 - far * 5};
    }).sort((a, b) => b.sc - a.sc);
    return {f, l};
  });
  // the closest file gets the place when two phone files are the same song
  found.sort((a, b) => (b.l[0]?.sc || 0) - (a.l[0]?.sc || 0));
  for (const {f, l} of found){
    if (!l.length){ out.none.push(f); continue; }
    let sure = l.filter(c => c.sure && c.same); if (!sure.length) sure = l.filter(c => c.sure);
    const top = sure[0], one = top && !(sure[1] && top.sc - sure[1].sc < 1);
    if (one){
      if (taken.has(top.t.k)) out.dup.push({f, t: top.t, sure: true});
      else if (top.same){ taken.set(top.t.k, f); out.move.push({f, t: top.t}); }
      else out.fmt.push({f, t: top.t});
      continue;
    }
    const open = (sure.length ? sure : l).filter(c => c.same && !taken.has(c.t.k)), other = l.find(c => !c.same && !taken.has(c.t.k) && c.sc >= 7);
    if (open.length) out.check.push({f, l: open.slice(0, 40).map(c => c.t), pick: ''});
    else if (other) out.fmt.push({f, t: other.t});
    else if (l.some(c => taken.has(c.t.k) && c.sc >= 4)) out.dup.push({f, t: l.find(c => taken.has(c.t.k)).t, sure: sure.length > 0});
    else out.none.push(f);
  }
  out.move.sort((a, b) => a.t.k < b.t.k ? -1 : 1);
  return out;
}
function tidyGroups(list, keyOf){ const m = new Map(); for (const x of list){ const k = keyOf(x); m.has(k) ? m.get(k).push(x) : m.set(k, [x]); } return [...m]; }
const tdPicks = () => td ? [...td.move.filter(x => !td.off.has(x.t.a.k)).map(x => ({f: x.f.p, t: x.t.k})), ...td.check.filter(x => x.pick).map(x => ({f: x.f.p, t: x.pick}))] : [];
const ckHtml = on => `<i class="ck${on ? ' on' : ''}">${on ? ic('check') : ''}</i>`;
const tdBar = () => `<div class="tdb"><p>${esc(tdBusy)}</p><i><b></b></i></div>`;
const where = p => dirOf(p) || p;
function tdLoadInfo(){ run('tidyInfo').then(r => { if (r?.n !== tdInfo.n){ tdInfo = r || {n: 0}; if (here().v === 'tidy' || here().v === 'tidyDone') render(); } }).catch(() => {}); }

VIEWS.tidy = () => {
  const I = info(), old = !I.lastSync || Date.now() - I.lastSync > 86400000;
  let h = backLink(prevName()) + headBig('폰 음악 정리') + `<p class="note">폰에 원래 있던 곡을 PC와 같은 폴더로 옮겨요. 파일을 지우거나 다시 받지 않아요.</p>`;
  if (!lib) return h + noLib();
  const src = tidySrc(), total = src.reduce((n, p) => n + (tdCount?.[p] || 0), 0);
  h += `<div class="fl"><h4>곡을 찾을 폴더</h4>${src.map((p, i) => fdRow(p, tdCount ? `${tdCount[p] || 0}곡` : '세는 중…', `<button class="lk" data-tds="${i}">빼기</button>`)).join('') || '<p class="nof">정리할 곡이 들어 있는 폴더를 골라 주세요. 고른 폴더 안의 곡만 살펴봐요.</p>'}<button class="lk" data-act="srcView">폴더 ${src.length ? '더 고르기' : '고르기'}</button></div>
    <div class="fl"><h4>옮길 곳 (음악 폴더)</h4>${fdRow(rootOf(), '앱이 곡을 받고 재생하는 폴더', '<button class="lk" data-act="rootView">바꾸기</button>')}</div>`;
  if (I.pa) h += `<div class="syn"><div><b>Poweramp 동기화</b><span>${I.lastSync ? esc(whenText(I.lastSync)) + '에 마쳤어요' : '아직 한 적이 없어요'}${old ? '<br>곡을 옮기면 Poweramp가 새 곡으로 볼 수 있어요. 별점과 들은 횟수를 지키려면 먼저 동기화해 주세요.' : ''}</span></div>${old ? `<button class="btn" data-act="syncNow"${syncBusy ? ' disabled' : ''}>${syncBusy ? '하는 중…' : '동기화'}</button>` : have}</div>`;
  h += `<p class="note">살펴볼 때는 아무것도 옮기지 않아요. 어디로 옮길지 앨범마다 확인하고, 옮긴 뒤에도 한 번에 되돌릴 수 있어요.</p>`;
  if (tdInfo.n && !tdBusy) h += `<div class="set"><button class="r" data-act="tidyUndo"><p><b>지난번에 옮긴 곡 되돌리기</b><span>${tdInfo.n}곡을 원래 자리로 옮겨요</span></p><em>되돌리기</em></button></div>`;
  return h + (tdBusy ? tdBar() : src.length ? `<button class="cta" data-act="tidyScan">${tdCount ? total + '곡 ' : ''}살펴보기</button>` : '');
};

/* choosing folders: several to look through (src), or the one the app keeps its music in (root) */
const FOLD = '<svg class="i fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 6.5h6l2 2.5h9v9.5h-17z"/></svg>';
const fdRow = (b, sub, end) => `<div class="r">${FOLD}<p><b class="one">${esc(b)}</b><span>${sub}</span></p>${end}</div>`;
const tidySrc = () => pref('tidySrc', []);
let tdCount = null, fdSel = new Set();
const upOf = (p, set) => { for (let x = dirOf(p); x; x = dirOf(x)) if (set.has(x)) return x; return ''; };
function tdLoadCount(){ const l = tidySrc(); tdCount = null; if (!l.length || !info().storage) return; run('dirCount', l).then(r => { tdCount = r; if (here().v === 'tidy' && !tdBusy) render(); }).catch(() => {}); }
function fdLoad(v){ if (v.list || v.busy) return; v.busy = true; run('dirs', v.p).then(l => { v.list = l; }).catch(e => { v.list = []; toast(e.message, 4000); }).finally(() => { v.busy = false; if (here() === v) render(); }); }
VIEWS.dirs = v => {
  fdLoad(v); const src = v.m === 'src', box = v.m === 'box', name = v.p ? baseOf(v.p) : '', join = n => v.p ? v.p + '/' + n : n;
  let h = backLink(v.p ? dirOf(v.p) ? baseOf(dirOf(v.p)) : '내장 저장공간' : v.from || '설정') + headBig(src ? '곡을 찾을 폴더' : box ? '폰 폴더 추가' : '음악 폴더')
    + `<p class="note">${src ? '음악이 들어 있는 폴더만 보여요. 고르면 그 안의 폴더까지 모두 살펴봐요.' : box ? '음악, 동영상, 이미지가 들어 있는 폴더를 골라 주세요. 그 안의 폴더까지 보여요. 파일을 옮기거나 지우지 않아요.' : '앱이 곡을 받고, 폰에 있는 곡을 찾는 폴더예요. 이 안에 PC와 같은 폴더가 만들어져요.'}</p>`
    + `<div class="cr">내장 저장공간${v.p ? v.p.split('/').map((x, i, l) => ` <span>/</span> ${i === l.length - 1 ? `<b>${esc(x)}</b>` : esc(x)}`).join('') : ''}</div>`;
  if (!v.list) return h + '<p class="empty">폴더를 읽는 중…</p>';
  const l = src ? v.list.filter(x => x[1] > 0) : v.list;
  h += `<div class="fl t0">${l.map(([n, c, sub, withSongs]) => { const p = join(n), up = upOf(p, fdSel), inside = src ? [...fdSel].filter(x => x.startsWith(p + '/')).length : 0, on = fdSel.has(p) || !!up, deep = !src || withSongs > 0;
    return `<div class="r"><button class="fo" ${deep ? `data-fdo="${esc(p)}"` : `data-fdc="${esc(p)}"`}>${FOLD}<p><b class="one">${esc(n)}</b><span>${c ? c + '곡' : '음악 없음'}${inside ? ` · 안에서 ${inside}개 고름` : ''}</span></p></button>${src ? `<button class="ckb${up ? ' dim' : ''}" data-fdc="${esc(p)}" aria-label="고르기">${ckHtml(on)}</button>` : ''}${deep ? `<button class="chb" data-fdo="${esc(p)}" aria-label="열기">${ic('right')}</button>` : '<i class="chb"></i>'}</div>`; }).join('') || `<p class="empty">${src ? '음악이 든 폴더가 없어요.' : '안에 다른 폴더가 없어요.'}</p>`}</div>`;
  if (box) return h + (v.p ? `<button class="cta one" data-act="boxPick">「${esc(name)}」 추가</button>` : '');
  if (src) return h + `<button class="cta" data-act="srcDone">${fdSel.size ? `고른 폴더 ${fdSel.size}개 쓰기` : '고르지 않고 돌아가기'}</button>`;
  return h + `<div class="two"><button class="btn" data-act="fdNew">새 폴더</button>${v.p ? `<button class="cta one" data-act="rootPick"${v.p === rootOf() ? ' disabled' : ''}>${v.p === rootOf() ? '지금 쓰는 폴더' : `「${esc(name)}」 쓰기`}</button>` : ''}</div>`;
};
const fdLeave = () => { const st = stacks[tab]; while (st.length > 1 && here().v === 'dirs') st.pop(); render(); scrollTo(0, here().y || 0); };
const okFiles = () => { if (info().storage) return true; toast('설정에서 「모든 파일 접근」을 먼저 허용해 주세요', 3500); run('storagePerm').catch(() => {}); return false; };
const fdFrom = () => here().v === 'tidy' ? '폰 음악 정리' : here().v === 'setp' ? setName(here().p) : '설정';
function fdNew(){
  const v = here(); openSheet(`<h3>새 폴더</h3><p class="txt">「${esc(v.p || '내장 저장공간')}」 안에 만들어요.</p><div class="form" style="padding-top:0"><input id="nl" placeholder="이름" maxlength="80"></div><div class="acts2"><button class="btn" data-n="0">취소</button><button class="btn p" data-n="1">만들기</button></div>`);
  $('#nl').focus();
  $('#sheet').onclick = async e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === '0') return closeSheet(); const name = $('#nl').value.trim(); if (!name) return;
    try{ const p = await run('mkdir', {p: v.p, name}); closeSheet(); v.list = null; go({v: 'dirs', m: 'root', p}); }catch(err){ toast(err.message, 4000); } };
}
function rootPick(){
  const to = here().p, was = rootOf(), mine = [...local].filter(k => tracks.has(k)); if (to === was) return;
  if (dlBusy || tdBusy){ toast('하고 있는 일이 끝난 뒤에 바꿔 주세요'); return; }
  openSheet(`<h3>음악 폴더를 바꿀까요?</h3><p class="txt">「${esc(was)}」에서 「${esc(to)}」로 바꿔요.${mine.length ? ` 지금 폰에 있는 ${mine.length}곡은 원래 폴더에 있어요. 새 폴더로 함께 옮기면 다시 받지 않아도 돼요.` : ''}${info().pa ? '<br><br>Poweramp에서도 새 폴더를 음악 폴더로 골라 두어야 곡이 보여요. 곡을 옮기기 전에 동기화를 한 번 해 두면 별점과 재생목록을 지킬 수 있어요.' : ''}</p><div class="col">${mine.length ? `<button class="btn p" data-d="2">바꾸고 ${mine.length}곡도 옮기기</button>` : ''}<button class="btn${mine.length ? '' : ' p'}" data-d="1">폴더만 바꾸기</button><button class="btn" data-d="0">그만두기</button></div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); const d = b.dataset.d; if (d === '0') return;
    const move = d === '2'; tdWork(move ? '곡을 옮기는 중' : '폴더를 바꾸는 중', async () => {
      await run('setPlace', {p: to, move});
      if (!move){ await loadLocal(); tidyForget(); fdLeave(); toast(`음악 폴더를 「${to}」로 바꿨어요`); return; }
      let r; try{ r = await run('tidyMove', mine.map(k => ({f: was + '/' + k, t: k}))); }finally{ await loadLocal(); tidyForget(); }
      td = {move: [], check: [], dup: [], fmt: [], none: [], off: new Set(), del: new Set(), open: '', max: 60, done: r}; tdInfo = await run('tidyInfo');
      while (stacks[tab].length > 1 && here().v === 'dirs') stacks[tab].pop(); go({v: 'tidyDone'}); }); };
}
// what was looked through no longer fits once the app's folder is another one
function tidyForget(){ td = null; tdLoadCount(); }
const TDT = ['옮길 곡', '확인 필요', '겹치는 곡', 'PC에 없음'];
VIEWS.tidyList = v => {
  if (!td) return VIEWS.tidy();
  const n = [td.move.length, td.check.length + td.fmt.length, td.dup.length, td.none.length], tab = v.t || 0;
  let h = backLink('폰 음악 정리') + `<div class="tabs t4">${TDT.map((l, i) => `<button class="${i === tab ? 'on' : ''}" data-tdt="${i}">${l}<em>${n[i]}</em></button>`).join('')}</div>`;
  const none = s => `<p class="empty">${s}</p>`;
  if (tab === 0){
    if (lib.tagsLeft) h += `<p class="note">PC가 아직 앨범 ${lib.tagsLeft}장의 태그를 읽고 있어요. 다 읽은 뒤에 다시 살펴보면 더 정확해요.</p>`;
    if (td.noSize) h += `<p class="note">PC에 연결되지 않아 파일 크기는 비교하지 못했어요. 태그와 길이로만 맞췄어요.</p>`;
    h += td.move.length ? tidyGroups(td.move, x => x.t.a.k).map(([k, l]) => { const a = l[0].t.a, from = [...new Set(l.map(x => where(x.f.p)))], to = where(rootOf() + '/' + l[0].t.k), open = td.open === k;
      return `<div class="mvr"><div class="mvh" data-tdo="${esc(k)}">${cvHtml(a)}<div><b class="one">${esc(a.t)}<span class="n">${l.length}곡</span></b><div class="pt"><u>지금</u><span>${esc(from[0])}${from.length > 1 ? ` 외 ${from.length - 1}곳` : ''}</span><u>옮길 곳</u><span class="to">${esc(to)}</span></div></div></div><button class="ckb" data-tdc="${esc(k)}" aria-label="고르기">${ckHtml(!td.off.has(k))}</button></div>${open ? `<div class="mvs">${l.map(x => `<div class="pt"><u>지금</u><span>${esc(from.length > 1 ? x.f.p : baseOf(x.f.p))}</span><u>옮긴 뒤</u><span class="to">${esc(baseOf(x.t.k))}</span></div>`).join('')}</div>` : ''}`; }).join('')
      : none('옮길 곡이 없어요.' + (td.placed ? ` ${td.placed}곡은 이미 PC와 같은 자리에 있어요.` : ''));
  }
  if (tab === 1){
    if (td.check.length) h += `<p class="note">비슷한 곡이 PC에 둘 이상 있거나 태그가 달라요. 맞는 곡을 고르면 그 자리로 옮겨요.</p>${td.check.length > 1 ? `<button class="lk tda" data-act="tidyFirst">${td.check.some(x => x.pick) ? '모두 옮기지 않기' : '모두 맨 위 곡으로 고르기'}</button>` : ''}` + td.check.slice(0, td.max).map((x, i) => `<div class="q1"><b>${esc(x.f.t || baseOf(x.f.p))}</b><span>${esc(x.f.p)}${x.f.d ? ' · ' + fmt(x.f.d / 1000) : ''}</span>${(x.all ? x.l : x.l.slice(0, 4)).map(t => `<button class="op" data-tdp="${i}" data-k="${esc(t.k)}">${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc(where(t.k))}${t.dur ? ' · ' + fmt(t.dur) : ''}</span></p><i class="rd${x.pick === t.k ? ' on' : ''}"></i></button>`).join('')}${x.l.length > 4 && !x.all ? `<button class="op" data-tdm="${i}"><p><span>비슷한 곡 ${x.l.length - 4}개 더 보기</span></p></button>` : ''}<button class="op" data-tdp="${i}" data-k=""><p><b>옮기지 않기</b></p><i class="rd${x.pick ? '' : ' on'}"></i></button></div>`).join('') + (td.check.length > td.max ? `<button class="lk tda" data-act="tidyMore">더 보기</button>` : '');
    if (td.fmt.length) h += `<div class="h2t">형식이 다름</div><p class="note">같은 곡인데 파일 형식이 달라서 옮기지 않아요. PC의 파일을 새로 받을 수 있고, 폰의 파일은 그대로 있어요.</p>` + tidyGroups(td.fmt, x => x.t.a.k).map(([k, l]) => `<div class="mvr"><div class="mvh">${cvHtml(l[0].t.a)}<div><b class="one">${esc(l[0].t.a.t)}<span class="n">${l.length}곡</span></b><div class="pt"><u>폰</u><span>${[...new Set(l.map(x => extOf(x.f.p).toUpperCase()))].join(', ')} · ${esc(where(l[0].f.p))}</span><u>PC</u><span class="to">${[...new Set(l.map(x => extOf(x.t.k).toUpperCase()))].join(', ')}</span></div></div></div>${l.every(x => local.has(x.t.k)) ? have : `<button class="btn" data-tdf="${esc(k)}">받기</button>`}</div>`).join('');
    if (!n[1]) h += none('확인할 곡이 없어요.');
  }
  if (tab === 2){
    h += td.dup.length ? `<p class="note">옮길 자리에 같은 곡이 이미 있어서 그대로 둬요. 필요 없는 파일은 골라서 지울 수 있어요.</p>` + td.dup.map((x, i) => { const can = x.sure && local.has(x.t.k); return `<div class="mvr"><div class="mvh">${cvHtml(x.t.a)}<div><b class="one">${esc(x.t.t)}</b><div class="pt"><u>겹침</u><span>${esc(x.f.p)}</span><u>제자리</u><span class="to">${esc(rootOf() + '/' + x.t.k)}</span></div>${can ? '' : `<small>${x.sure ? '제자리로 옮긴 뒤에 지울 수 있어요' : '비슷하지만 같은 곡인지 확실하지 않아요'}</small>`}</div></div>${can ? `<button class="ckb" data-tdd="${i}" aria-label="고르기">${ckHtml(td.del.has(x))}</button>` : ''}</div>`; }).join('') : none('겹치는 곡이 없어요.');
  }
  if (tab === 3) h += td.none.length ? `<p class="note">PC에서 같은 곡을 찾지 못했어요. 원래 자리에 그대로 둬요.</p>` + tidyGroups(td.none, f => where(f.p)).map(([k, l]) => `<div class="q1"><b>${esc(k)}</b><span>${l.length}곡</span>${l.slice(0, td.open === k ? 999 : 5).map(f => `<div class="nf one">${esc(baseOf(f.p))}</div>`).join('')}${l.length > 5 && td.open !== k ? `<button class="lk" data-tdo="${esc(k)}">${l.length - 5}곡 더 보기</button>` : ''}</div>`).join('') : none('모든 곡이 PC에 있어요.');
  if (tdBusy) return h + tdBar();
  const c = tdPicks().length;
  if (tab === 2) return h + (td.del.size ? `<button class="cta" data-act="tidyDelete">고른 ${td.del.size}곡 지우기</button>` : '');
  return h + (tab < 2 && c ? `<button class="cta" data-act="tidyMove">고른 ${c}곡 옮기기</button>` : '');
};
VIEWS.tidyDone = () => {
  if (!td?.done) return VIEWS.tidy();
  const d = td.done, r = (act, b, s, end) => `<button class="r" data-act="${act}"><p><b>${b}</b><span>${s}</span></p>${end || `<i class="ch">${ic('right')}</i>`}</button>`;
  let h = backLink(prevName()) + `<div class="dn"><i>${ic('check')}</i><b>${d.moved}곡을 옮겼어요</b><span>이제 앱에서 폰에 있는 곡으로 보여요</span></div><div class="set"><div class="card">`;
  if (d.skipped.length) h += `<div class="r"><p><b>옮기지 못한 곡 ${d.skipped.length}곡</b><span>${esc(d.skipped.slice(0, 3).join(', '))}${d.skipped.length > 3 ? ' 외' : ''} · 원래 자리에 그대로 있어요</span></p></div>`;
  if (td.dup.length) h += r('tidyDup', `겹치는 곡 ${td.dup.length}곡`, '새 위치에 이미 있어서 그대로 두었어요');
  if (td.fmt.length) h += r('tidyChk', `형식이 다른 곡 ${td.fmt.length}곡`, 'PC의 파일을 새로 받을 수 있어요');
  if (td.none.length) h += r('tidyNone', `PC에 없는 곡 ${td.none.length}곡`, '원래 자리에 그대로 있어요');
  if (d.empty.length) h += r('tidyEmpty', `비어 있는 폴더 ${d.empty.length}개`, '곡을 옮기고 남은 빈 폴더예요');
  if (tdInfo.n) h += r('tidyUndo', '되돌리기', `${tdInfo.n}곡을 모두 원래 자리로 옮겨요`, '<em>되돌리기</em>');
  return h + '</div></div>' + (tdBusy ? tdBar() : '');
};
onEv('tidy', d => { const b = $('.tdb i b'); if (b) b.style.width = (d.total ? d.done / d.total * 100 : 0) + '%'; const p = $('.tdb p'); if (p) p.textContent = `${tdBusy} ${d.done}/${d.total}`; });
async function tdWork(text, f){
  if (tdBusy) return; tdBusy = text; render();
  try{ await f(); }catch(e){ toast(e.message, 4500); }
  tdBusy = ''; render();
}
async function tidyLook(){
  const files = await run('tidyScan', tidySrc()); let sizes = null;
  try{ sizes = new Map(await run('stat', [...tracks.keys()])); }catch{}
  td = {...tidyMatch(files, sizes), noSize: !sizes, off: new Set(), del: new Set(), open: '', max: 60};
}
const tdAsk = (title, text, yes, f) => { openSheet(`<h3>${title}</h3><p class="txt">${text}</p><div class="acts2"><button class="btn" data-d="0">그만두기</button><button class="btn p" data-d="1">${yes}</button></div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); if (b.dataset.d === '1') f(); }; };
const TIDY = {
  tidyView: () => { go({v: 'tidy'}); tdLoadInfo(); tdLoadCount(); },
  srcView: () => { if (!okFiles()) return; fdSel = new Set(tidySrc()); go({v: 'dirs', m: 'src', p: '', from: '폰 음악 정리'}); },
  boxPick: async () => { try{ const n = await run('boxAdd', here().p); fdLeave(); bxLoad(); toast(`「${n}」 폴더를 추가했어요`, 3000); }catch(e){ toast(e.message, 4500); } },
  srcDone: () => { setPref('tidySrc', [...fdSel].sort()); td = null; tdLoadCount(); fdLeave(); },
  rootView: () => { if (!okFiles()) return; fdSel = new Set(); const from = fdFrom(); here().y = scrollY; stacks[tab].push({v: 'dirs', m: 'root', p: '', from}); const l = rootOf().split('/'); l.forEach((_, i) => stacks[tab].push({v: 'dirs', m: 'root', p: l.slice(0, i + 1).join('/')})); render(); scrollTo(0, 0); },
  fdNew, rootPick,
  tidyScan: () => { if (!okFiles()) return;
    tdWork('폰의 곡을 살펴보는 중', async () => { await tidyLook(); if (here().v === 'tidy') go({v: 'tidyList', t: td.move.length || !td.check.length ? 0 : 1}); }); },
  tidyFirst: () => { const all = td.check.some(x => x.pick); td.check.forEach(x => { x.pick = all ? '' : x.l[0].k; }); tdClash(); render(); },
  tidyMore: () => { td.max += 60; render(); },
  tidyMove: () => tdWork('곡을 옮기는 중', async () => {
    const m = tdPicks(), r = await run('tidyMove', m), bad = new Set(r.skipped), gone = new Set(m.map(x => x.f).filter(f => !bad.has(f)));
    td.move = td.move.filter(x => !gone.has(x.f.p)); td.check = td.check.filter(x => !gone.has(x.f.p)); td.done = r; tdLoadCount();
    await loadLocal(); tdInfo = await run('tidyInfo'); if (here().v === 'tidyList'){ stacks[tab].splice(-1, 1, {v: 'tidyDone'}); scrollTo(0, 0); } }),
  tidyUndo: () => tdAsk('원래 자리로 되돌릴까요?', `옮긴 ${tdInfo.n}곡을 모두 원래 있던 폴더와 이름으로 옮겨요.`, '되돌리기', () => tdWork('되돌리는 중', async () => {
    const r = await run('tidyUndo'); td = null; tdInfo = {n: 0}; await loadLocal(); tdLoadCount(); if (here().v === 'tidyDone') stacks[tab].pop(); toast((r.place ? `음악 폴더도 「${r.place}」로 돌아갔어요 · ` : '') +`${r.back}곡을 되돌렸어요` + (r.left ? ` · ${r.left}곡은 자리가 차 있거나 없어져서 그대로예요` : ''), 4000); })),
  tidyEmpty: () => { const l = td.done.empty; tdAsk(`빈 폴더 ${l.length}개를 지울까요?`, `${l.slice(0, 8).map(esc).join('<br>')}${l.length > 8 ? `<br>외 ${l.length - 8}개` : ''}`, '지우기', () => tdWork('지우는 중', async () => { const n = await run('tidyEmpty', l); td.done.empty = []; toast(`빈 폴더 ${n}개를 지웠어요`); })); },
  tidyDelete: () => { const l = [...td.del]; tdAsk(`${l.length}곡을 폰에서 지울까요?`, '지운 파일은 되돌릴 수 없어요. 제자리에 있는 곡은 그대로예요.', '지우기', () => tdWork('지우는 중', async () => { const n = await run('tidyDelete', l.map(x => ({f: x.f.p, t: x.t.k}))); td.dup = td.dup.filter(x => !td.del.has(x)); td.del.clear(); toast(`${n}곡을 지웠어요`); })); },
  tidyDup: () => go({v: 'tidyList', t: 2}), tidyChk: () => go({v: 'tidyList', t: 1}), tidyNone: () => go({v: 'tidyList', t: 3}),
};
// two phone files cannot go to one place: the later choice wins
function tdClash(keep){ const seen = new Set(keep?.pick ? [keep.pick] : []); for (const x of td.check) if (x !== keep && x.pick){ if (seen.has(x.pick)) x.pick = ''; else seen.add(x.pick); } }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tdt],[data-tdo],[data-tdc],[data-tdp],[data-tdf],[data-tdd],[data-tdm],[data-tds],[data-fdo],[data-fdc]'); if (!b || tdBusy) return; const d = b.dataset;
  if (d.tds){ const l = tidySrc(); l.splice(+d.tds, 1); setPref('tidySrc', l); td = null; tdLoadCount(); return render(); }
  if (d.fdo) return go({v: 'dirs', m: here().m, p: d.fdo});
  if (d.fdc){ const up = upOf(d.fdc, fdSel); if (up) return toast(`「${up}」을 골라서 이 폴더도 함께 살펴봐요`);
    if (!fdSel.delete(d.fdc)){ for (const x of [...fdSel]) if (x.startsWith(d.fdc + '/')) fdSel.delete(x); fdSel.add(d.fdc); } return render(); }
  if (!td) return;
  if (d.tdt){ here().t = +d.tdt; td.open = ''; render(); scrollTo(0, 0); return; }
  if (d.tdo) td.open = td.open === d.tdo ? '' : d.tdo;
  else if (d.tdc) td.off.has(d.tdc) ? td.off.delete(d.tdc) : td.off.add(d.tdc);
  else if (d.tdp){ const x = td.check[+d.tdp]; x.pick = d.k; tdClash(x); }
  else if (d.tdm) td.check[+d.tdm].all = true;
  else if (d.tdd){ const x = td.dup[+d.tdd]; td.del.has(x) ? td.del.delete(x) : td.del.add(x); }
  else if (d.tdf){ const l = td.fmt.filter(x => x.t.a.k === d.tdf); download([...new Set(l.map(x => x.t.k))], l[0].t.a.t).then(() => { for (const x of l) if (local.has(x.t.k)){ td.fmt.splice(td.fmt.indexOf(x), 1); td.dup.push({f: x.f, t: x.t, sure: true}); } render(); }); return; }
  render();
});

/* ---------- taps ---------- */
let longT = 0, longFired = false, longStart = null;
document.addEventListener('pointerdown', e => {
  longFired = false;   // a long press may end without a click: the next tap must count
  if (e.target.closest('.grip,.mo,.x,.stars.live')) return;
  const el = e.target.closest('[data-dnd] [data-mv]') || e.target.closest('[data-long]'); if (!el) return; longStart = [e.clientX, e.clientY]; clearTimeout(longT);
  const box = el.closest('[data-dnd]');
  if (box && el.dataset.mv != null && box.querySelectorAll('[data-mv]').length > 1){ const m = box.dataset.dnd === 'queue' ? 'queue' : 'page'; if (!el.dataset.play) { if (moving !== m) longT = setTimeout(() => { longFired = true; navigator.vibrate?.(12); setMoving(m); }, 420); return; } }
  if (el.dataset.long === 'list'){ longT = setTimeout(() => { longFired = true; navigator.vibrate?.(12); listSheet(el.dataset.list); }, 450); return; }
  if (!el.dataset.play || sel) return;
  longT = setTimeout(() => { longFired = true; navigator.vibrate?.(12); el.matches('.row,.tr') ? startSel(el.dataset.play) : trackMenu(el.dataset.play, el); }, 450);
});
document.addEventListener('pointermove', e => { if (longStart && Math.hypot(e.clientX - longStart[0], e.clientY - longStart[1]) > 10){ clearTimeout(longT); longStart = null; } });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { clearTimeout(longT); longStart = null; }));
document.addEventListener('contextmenu', e => e.preventDefault());
// the click that comes from letting go after a long press or a drag counts for nothing, wherever it lands
addEventListener('click', e => { if (longFired){ longFired = false; e.preventDefault(); e.stopPropagation(); } }, true);

const ACTS = {
  back: () => back(),
  reload: () => { libFrom = ''; render(); loadLibrary(); },
  clearQ: () => { here().q = ''; $('#q').value = ''; $('#sres').innerHTML = ''; $('.sf button').hidden = true; $('#q').focus(); },
  rank: () => go({v: 'rank', n: homeRank}),
  phoneAlbums: () => { setPref('libMode', 'phone'); stacks.lib.length = 1; stacks.lib[0].mode = 'phone'; stacks.lib[0].y = 0; goTab('lib'); },
  albumMenu: () => albumSheet(),
  listMenu: () => listSheet(),
  getList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) download(l.items.filter(k => tracks.has(k)), l.name); },
  npList: () => { if (lib) listPick([nowKey()]); },
  shuffleAll: () => { if (!lib) return; playMixed([...tracks.values()].filter(t => !isEx(t.k))); },
  shuffleFolder: () => { const n = nodeAt(here().path); if (n) playMixed(allAlbums(n).flatMap(a => a.tracks)); },
  playFolder: () => { const n = nodeAt(here().path); if (n) playList(songsIn(n), 0, false); },
  playAlbum: () => { const a = albumsByKey.get(here().k); if (a) playList(songsOf(a), 0, false); },
  sortF: () => { if (lib) sortSheet(); },
  sortT: () => { const v = here(), a = v.v === 'folder' ? nodeAt(v.path)?.loose : albumsByKey.get(v.k); if (a) sortSheet(a); },
  shuffleAlbum: () => { const a = albumsByKey.get(here().k); if (a) playMixed(songsOf(a)); },
  queueAlbum: () => { const a = albumsByKey.get(here().k); if (!a) return; cmd('addEnd', JSON.stringify(songsOf(a).map(itemOf))); toast(`큐에 ${a.tracks.length}곡을 넣었어요`); },
  getAlbum: () => { const a = albumsByKey.get(here().k); if (a) download(a.tracks.map(t => t.k), a.t); },
  delAlbum: () => { const a = albumsByKey.get(here().k); if (a) removeLocal(a.tracks.map(t => t.k), a.t); },
  playList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playList(l.items.map(k => tracks.get(k)).filter(Boolean), 0, false); },
  shuffleList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playMixed(l.items.map(k => tracks.get(k)).filter(Boolean)); },
  newList: () => newList([]),
  queue: () => queueSheet(),
  dig: () => go({v: 'dig'}),
  closeSheet: () => closeSheet(),
  closeNp: () => closeNp(),
  npAlbum: () => { const it = lastState?.item; if (it && albumsByKey.get(it.ak)){ closeNp(); go({v: 'album', k: it.ak}); } },
  npMenu: () => npMenu(),
  toggle: () => { if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && cmd('toggle')); else cmd('toggle'); },
  prev: () => cmd('prev'), next: () => cmd('next'),
  shuffle: () => { const on = !lastState?.shuffle; cmd('shuffle', on ? '1' : '0'); toast(on ? '셔플 켬' : '셔플 끔', 1300); },
  repeat: () => { const r = lastState?.repeat || 'all', n = {all: 'one', one: 'off', off: 'all'}[r]; cmd('repeat', n); toast({all: '전체 반복', one: '한 곡 반복', off: '반복 안 함'}[n], 1300); },
  fontPick: () => fontSheet(),
  lyrSearch: () => lyrSearchSheet(),
  lyrMinus: () => nudgeLyr(-.5), lyrPlus: () => nudgeLyr(.5), lyrZero: () => nudgeLyr(null),
  lyrics: () => openLy(),
  lyMenu: () => lyMenu(),
  lyBack: () => lyBack(),
  lyNp: () => openNp(),
  titleFont: () => titleFontSheet(),
  editPc: () => { setForm = true; setMsg = ''; render(); },
  cancelPc: () => { setForm = false; render(); },
  savePc: async () => { const host = $('#f-host').value.trim(), code = $('#f-code').value.replace(/\s/g, '');
    if (!/^[\w.:-]+$/.test(host) || !/^\d{6}$/.test(code)){ setMsg = '주소와 6자리 코드를 확인해 주세요.'; render(); return; }
    setMsg = '연결하는 중…'; render();
    try{ await run('savePc', {host, code}); setForm = false; setMsg = ''; toast('PC에 연결했어요'); await loadLibrary(); }
    catch(e){ setMsg = e.message; render(); } },
  syncNow: () => syncNow(),
  syncGo: () => { closeSheet(); syncFinish(syncPick); },
  ...TIDY,
  allAlbums: () => { here().allA = true; const y = scrollY; render(); scrollTo(0, y); },
  phoneView: () => go({v: 'phone'}),
  hitches: async () => { let l = []; try{ l = await run('hitches'); }catch(e){ return toast(e.message, 4000); }
    const from = {file: '폰에 있는 파일', ahead: '미리 받아 둔 파일', pc: 'PC에서 바로 재생'}, out = {bt: '블루투스', wire: '유선 이어폰', spk: '폰 스피커'};
    openSheet(`<h3>재생 끊김 기록</h3><p class="txt">소리가 0.07초 넘게 늦어진 순간을 최근 것부터 60개까지 적어 둬요.</p>${l.length ? l.slice().reverse().map(x => `<div class="hx"><b>${esc(whenText(x.at))} · ${(x.ms / 1000).toFixed(2)}초</b><span>${esc(x.t)} · ${fmt(x.pos / 1000)}</span><span>${from[x.src] || ''} · ${out[x.out] || ''}${x.get ? ' · 다음 곡 받는 중' : ''}${x.off ? ' · 화면 꺼짐' : ''}${x.end ? ' · 곡 끝부분' : ''}</span></div>`).join('') + '<div class="acts2"><button class="btn" data-act="hitchClear">기록 지우기</button></div>' : '<p class="txt">아직 기록이 없어요.</p>'}`); },
  hitchClear: () => { closeSheet(); run('hitchClear').then(() => render()).catch(() => {}); },
  storagePerm: () => run('storagePerm'),
  notifPerm: () => run('notifPerm').then(() => setTimeout(render, 1500)),
  rmOn: () => rmOn(), rmOff: () => rmOff('리모컨을 껐어요. 이제 폰에서 재생돼요'),
  lock: () => { const on = !pref('boxKey', false), b = $('#view .lkb'); setPref('boxKey', on); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); },
  notesAll: () => { notesAll = true; const y = scrollY; render(); scrollTo(0, y); },
  update: async () => {
    if (upd){ updBusy = '받는 중…'; render();
      try{ await run('install'); updBusy = '설치 화면을 확인해 주세요'; }catch(e){ updBusy = e.message; } render(); return; }
    updBusy = '확인하는 중…'; render();
    try{ upd = (await run('update')); updBusy = upd ? `빌드 ${upd.number} · 눌러서 설치` : '최신 버전이에요'; }catch(e){ updBusy = e.message; }
    render(); },
};
onEv('install', d => { updBusy = `받는 중… ${Math.round(d.done / Math.max(1, d.total) * 100)}%`; if (tab === 'set') { const el = document.querySelector('[data-act=update] span'); if (el) el.textContent = updBusy; } });

document.addEventListener('click', e => {
  if (longFired){ longFired = false; e.preventDefault(); e.stopPropagation(); return; }
  const t = e.target;
  if (t.closest('[data-mvdone]')) return setMoving('');
  if (sel && t.closest('#view')){ const x = t.closest('.row[data-play],.tr[data-play]'); if (x && !t.closest('.grip')) tapSel(x.dataset.play); if (!t.closest('.per,.rkt')) return; }
  const mr = moving === 'page' && t.closest('.mv [data-mv]'); if (mr) return;
  const dg = t.closest('[data-dg]'); if (dg) return digTap(dg.dataset.dg, dg);
  const act = t.closest('[data-act]'); if (act){ const a = act.dataset.act; if (a.startsWith('tab:')) return goTab(a.slice(4)); ACTS[a]?.(); return; }
  const pk = t.closest('[data-pick]'); if (pk){ const [k, side] = pk.dataset.pick.split('|'); syncPick[k] = side; conflictSheet(); return; }
  const sp = t.closest('[data-setp]'); if (sp) return go({v: 'setp', p: sp.dataset.setp});
  const sg = t.closest('[data-seg]'); if (sg) return segPick(sg.dataset.seg, sg.dataset.val);
  const fl = t.closest('[data-flag]'); if (fl){ const I = info(), k = fl.dataset.flag; SA?.setFlag(k, !I[k]); infoNow = null; render(); return; }
  const md = t.closest('[data-mode]'); if (md){ setPref('libMode', md.dataset.mode); here().mode = md.dataset.mode; if (scrollY > 150) render(); else renderTop(); return; }
  const pr = t.closest('[data-per]'); if (pr) return pickPer(pr.dataset.per);
  const rk = t.closest('[data-rank]'); if (rk) return pickRank(+rk.dataset.rank);
  const dc = t.closest('[data-disc]'); if (dc){ here().disc = +dc.dataset.disc; render(); return; }
  const mo = t.closest('[data-more]'); if (mo) return trackMenu(mo.dataset.more, mo);
  const pa = t.closest('[data-playalb]'); if (pa){ const a = albumsByKey.get(pa.dataset.playalb); if (a) playList(songsOf(a), 0, false); return; }
  const dl = t.closest('[data-del]'); if (dl){ const a = albumsByKey.get(dl.dataset.del); if (a) removeLocal(a.tracks.map(x => x.k), a.t); return; }
  const al = t.closest('[data-album]'); if (al) return go({v: 'album', k: al.dataset.album}, al);
  const fo = t.closest('[data-folder]'); if (fo) return go({v: 'folder', path: fo.dataset.folder.split('/')}, fo);
  const li = t.closest('[data-list]'); if (li) return go({v: 'list', id: li.dataset.list}, li);
  const pl = t.closest('[data-play]'); if (pl && !t.closest('#np')) return playTrackIn(pl.dataset.play, pl.dataset.ctx, pl);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q') e.target.blur(); });

/* ---------- fonts ---------- */
const FONTS = [['pretendard', 'Pretendard', '"Pretendard Variable",system-ui,sans-serif'], ['suit', 'SUIT', '"SUIT Variable",system-ui,sans-serif'],
  ['noto', '본고딕 (Noto Sans)', '"Noto Sans KR Variable",system-ui,sans-serif'], ['gowun', '고운돋움', '"Gowun Dodum",system-ui,sans-serif'], ['system', '폰 기본 글꼴', 'system-ui,sans-serif']];
const fontNow = () => FONTS.some(f => f[0] === pref('font', 'pretendard')) ? pref('font', 'pretendard') : 'pretendard';
function fontCss(id){ if (!['noto', 'gowun'].includes(id) || $('#fcss-' + id)) return; const l = document.createElement('link'); l.id = 'fcss-' + id; l.rel = 'stylesheet'; l.href = `web/fonts/${id}.css`; document.head.append(l); }   // read only when used
function applyFont(){ fontCss(fontNow()); document.documentElement.style.setProperty('--font', FONTS.find(f => f[0] === fontNow())[2]); }
applyFont();
// the song title on the player and the lyrics has a face of its own
const TFONTS = [['same', '앱 글꼴과 같게', ''], ['mincho', '명조', '"T Mincho","T Mincho KR"|700|1.2'], ['kaisei', '장식 명조', '"T Kaisei","T Kaisei KR"|700|1.18'], ['maru', '둥근 글씨', '"T Maru","T Maru KR"|900|1.18'], ['poster', '포스터', '"T Dela","T Dela KR"|400|1.14']];
const tfontNow = () => TFONTS.find(f => f[0] === pref('titleFont', 'same')) || TFONTS[0];
function titleCss(){ if ($('#tcss')) return; const l = document.createElement('link'); l.id = 'tcss'; l.rel = 'stylesheet'; l.href = 'web/fonts/title.css'; document.head.append(l); }
function applyTitleFont(){
  const [fam, w, k] = tfontNow()[2].split('|'), r = document.documentElement.style; if (fam) titleCss();
  r.setProperty('--tf', fam ? fam + ',var(--font)' : 'var(--font)'); r.setProperty('--tw', w || '680'); r.setProperty('--tk', k || '1');
}
applyTitleFont();
function titleFontSheet(){
  titleCss(); const name = lastState?.item?.t || '곡 제목 Title タイトル', now = tfontNow()[0];
  openSheet(`<h3>곡 제목 글꼴</h3><div class="tfp">${TFONTS.map(([k, l, v]) => { const [fam, w, z] = v.split('|'); return `<button class="it" data-tf="${k}">${k === now ? ic('check') : '<span style="width:21px;flex:none"></span>'}<p><small>${l}</small><b class="one" style="font-family:${esc(fam ? fam + ',var(--font)' : 'var(--font)')};font-weight:${w || 680};font-size:${19 * (z || 1)}px">${esc(name)}</b></p></button>`; }).join('')}</div>`);
  $('#sheet').onclick = e => { const x = e.target.closest('[data-tf]'); if (!x) return; setPref('titleFont', x.dataset.tf); applyTitleFont(); const y = scrollY; if (here().v === 'setp'){ render(); scrollTo(0, y); } titleFontSheet(); };
}
function fontSheet(){
  fontCss('noto'); fontCss('gowun');
  openSheet(`<h3>글꼴</h3><div class="fontpick">${FONTS.map(f => `<button class="it" data-font="${f[0]}" style="font-family:${f[2]}">${f[0] === fontNow() ? ic('check') : '<span style="width:22px"></span>'}<b>${f[1]}</b><span class="sm">가나다 ABC あいう</span></button>`).join('')}</div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-font]'); if (!b) return; setPref('font', b.dataset.font); applyFont(); closeSheet(); render(); };
}

/* ---------- lyrics: sync offset, and searching like the PC's 「직접 검색」 ---------- */
function nudgeLyr(d){
  const k = nowKey(); if (!k || !npLyr || npLyr.kind !== 'synced') return;
  const v = d == null ? 0 : Math.round(((npLyr.off || 0) + d) * 10) / 10;
  npLyr.off = v; op({t: 'lyrOff', k, v}); lySync(true); const o = $('#sheet .off'); if (o) o.textContent = offText(npLyr);
}
let ls = {src: pref('lyrSrc', 'lrclib'), list: [], sel: -1, title: null, artist: null, busy: false, msg: ''};
async function lyrSearchSheet(fresh = true){
  const k = nowKey(); if (!k) return;
  if (fresh){ ls = {...ls, k, list: [], sel: -1, title: null, artist: null, msg: ''}; }
  drawLs(); if (fresh) lsRun();
}
function drawLs(){
  const prev = ls.sel >= 0 ? ls.list[ls.sel] : null;
  openSheet(`<h3>가사 찾기</h3>
    <div class="ls-src">${[['lrclib', 'LRCLIB'], ['bugs', '벅스']].map(([s2, l]) => `<button class="btn${ls.src === s2 ? ' p' : ''}" data-lsrc="${s2}">${l}</button>`).join('')}</div>
    <div class="form" style="padding-top:0"><input id="ls-t" placeholder="제목" value="${esc(ls.title ?? '')}"><input id="ls-a" placeholder="아티스트 (비워도 돼요)" value="${esc(ls.artist ?? '')}"><button class="btn" data-lsgo="1" style="justify-content:center">${ic('search')}검색</button></div>
    ${prev ? `<div class="ls-prev">${esc(prev.text ? prev.text.replace(/\[[^\]]*\]/g, '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12).join('\n') : prev.loading ? '가사를 불러오는 중…' : '(가사 없음)')}</div>
      <div class="acts2"><button class="btn p" data-lsuse="1"${prev.text ? '' : ' disabled'}>이 가사로 저장</button></div>` : ''}
    <div class="ls-res">${ls.busy ? '<div class="spin"></div>' : ls.msg ? `<p class="txt">${esc(ls.msg)}</p>` : ls.list.map((r, n) => { const dd = ls.dur && r.d ? Math.round(r.d - ls.dur) : null, sy = r.kind === '싱크', head = ls.src !== 'lrclib' ? '' : !n ? (sy ? `<h4 class="sy">싱크 가사 <small>${ls.list.filter(x => x.kind === '싱크').length}</small></h4>` : '<h4>싱크 가사는 없어요</h4>') : !sy && ls.list[n - 1].kind === '싱크' ? '<h4>그 밖의 가사</h4>' : '';
      return head + `<button class="tr${n === ls.sel ? ' sel' : ''}" data-lspick="${n}"><p><b class="one">${esc(r.t)}</b><span class="one">${esc([r.ar, r.al].filter(Boolean).join(' · '))}</span></p><span class="dd">${r.d ? fmt(r.d) : ''}${dd != null ? (dd === 0 ? ' · 같음' : ` · ${dd > 0 ? '+' : ''}${dd}초`) : ''}</span><i${sy ? ' class="sy"' : ''}>${sy ? ic('lyrsync') : ''}${esc(r.kind || '')}</i></button>`; }).join('')}</div>`);
  $('#sheet').onclick = lsClick;
}
async function lsRun(){
  ls.busy = true; ls.msg = ''; ls.sel = -1; drawLs();
  try{ const r = (await run('lyr', {do: 'search', k: ls.k, src: ls.src, title: ls.title, artist: ls.artist}));
    ls.title = r.title; ls.artist = r.artist; ls.dur = r.dur; ls.list = r.list || []; if (ls.src === 'lrclib') ls.list = [...ls.list.filter(x => x.kind === '싱크'), ...ls.list.filter(x => x.kind !== '싱크')];   // the timed ones on top, each part still with the closest length first
    if (!ls.list.length) ls.msg = ls.src === 'lrclib' ? '결과가 없어요. 아티스트를 비우거나 제목을 줄여 보세요. 한국 곡이면 벅스에서도 찾아보세요.' : '결과가 없어요. 일본 곡은 벅스에 영어 제목으로 올라와 있는 경우가 많아요.'; }
  catch(e){ ls.msg = e.message; }
  ls.busy = false; drawLs();
}
async function lsClick(e){
  const src = e.target.closest('[data-lsrc]'); if (src){ ls.src = src.dataset.lsrc; setPref('lyrSrc', ls.src); keepInputs(); return lsRun(); }
  if (e.target.closest('[data-lsgo]')){ keepInputs(); return lsRun(); }
  const pk = e.target.closest('[data-lspick]');
  if (pk){ keepInputs(); ls.sel = +pk.dataset.lspick; const r = ls.list[ls.sel];
    if (r.bugs && r.text == null){ r.loading = true; drawLs(); try{ const x = (await run('lyr', {do: 'bugs', k: ls.k, id: r.id})); r.text = x.text; r.kind = x.kind; }catch{ r.text = ''; } r.loading = false; }
    drawLs(); return; }
  if (e.target.closest('[data-lsuse]')){ const r = ls.list[ls.sel]; if (!r?.text) return;
    try{ const x = (await run('lyr', {do: 'save', k: ls.k, text: r.text, src: r.bugs ? 'bugs' : 'lrclib'}));
      closeSheet(); if (nowKey() === ls.k){ npLyr = x; npLyrK = ls.k; drawLyrics(); } toast('가사를 저장했어요'); }
    catch(err){ toast(err.message, 4000); } }
}
function keepInputs(){ const t = $('#ls-t'), a = $('#ls-a'); if (t){ ls.title = t.value; ls.artist = a.value; } }
document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'ls-t' || e.target.id === 'ls-a')){ keepInputs(); lsRun(); } });

/* ---------- ambient: the playing cover's colours glow behind everything, like the PC's ambient theme ---------- */
function rgb2hsl(r, g, b){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn){ const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l]; }
function paletteOf(img){
  try{
    const c = document.createElement('canvas'); c.width = c.height = 28; const x = c.getContext('2d', {willReadFrequently: true});
    x.drawImage(img, 0, 0, 28, 28); const d = x.getImageData(0, 0, 28, 28).data;
    const bins = Array.from({length: 18}, () => ({w: 0, r: 0, g: 0, b: 0})); let ar = 0, ag = 0, ab = 0, n = 0;
    for (let k = 0; k < d.length; k += 4){ const r = d[k], g = d[k+1], b = d[k+2]; ar += r; ag += g; ab += b; n++;
      const [h, s, l] = rgb2hsl(r, g, b); if (s < .22 || l < .12 || l > .9) continue;
      const w = s * (1 - Math.abs(l - .5)), q = bins[Math.floor(h / 20) % 18]; q.w += w; q.r += r * w; q.g += g * w; q.b += b * w; }
    const avg = rgb2hsl(ar / n, ag / n, ab / n);
    const order = bins.map((q, k) => ({...q, k})).filter(q => q.w > 0).sort((u, v) => v.w - u.w);
    const col = q => rgb2hsl(q.r / q.w, q.g / q.w, q.b / q.w), tot = order.reduce((m, q) => m + q.w, 0);
    if (!order.length || tot < 12) return {c1: avg, c2: avg, grey: true};
    const first = order[0], second = order.find(q => Math.min(Math.abs(q.k - first.k), 18 - Math.abs(q.k - first.k)) >= 3 && q.w > first.w * .15) || first;
    return {c1: col(first), c2: col(second), grey: false};
  }catch{ return null; }
}
const hsl = (h, s, l, al = 1) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${al < 1 ? ' / ' + al : ''})`;
function paletteRichOf(img){
  try{
    const N = 24, K = 8, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
    const px = []; for (let k = 0; k < d.length; k += 4){ const i = k / 4; px.push({r: d[k], g: d[k+1], b: d[k+2], cx: Math.min(2, Math.floor((i % N) / N * 3)), cy: Math.min(2, Math.floor(Math.floor(i / N) / N * 3))}); }
    let cs = Array.from({length: K}, (_, k) => ({...px[Math.floor((k + .5) / K * px.length)]}));
    let own = new Array(px.length).fill(0);
    for (let it = 0; it < 10; it++){
      const acc = cs.map(() => ({r: 0, g: 0, b: 0, n: 0}));
      px.forEach((p, pi) => { let bi = 0, bd = 1e9; cs.forEach((q, i) => { const dd = (p.r - q.r) ** 2 + (p.g - q.g) ** 2 + (p.b - q.b) ** 2; if (dd < bd){ bd = dd; bi = i; } }); own[pi] = bi; const a = acc[bi]; a.r += p.r; a.g += p.g; a.b += p.b; a.n++; });
      cs = acc.map((a, i) => a.n ? {r: a.r / a.n, g: a.g / a.n, b: a.b / a.n, n: a.n} : {...cs[i], n: 0});
    }
    const cells = cs.map(() => new Array(9).fill(0)); px.forEach((p, pi) => cells[own[pi]][p.cy * 3 + p.cx]++);
    let ar = 0, ag = 0, ab = 0; for (const p of px){ ar += p.r; ag += p.g; ab += p.b; }
    const all = cs.map((q, i) => { if (!q.n) return null; const [h, s, l] = rgb2hsl(q.r, q.g, q.b); return {h, s, l, share: q.n / px.length, cells: cells[i]}; }).filter(Boolean)
      .sort((u, v) => (v.share * (.25 + v.s) * (1 - Math.abs(v.l - .5))) - (u.share * (.25 + u.s) * (1 - Math.abs(u.l - .5))));
    const pick = [];   // different colours first: hue at least 28° apart (or a clearly different lightness for greys)
    for (const g of all){ if (pick.length >= 5 || g.share < .02) continue;
      if (pick.every(q => { const dh = Math.min(Math.abs(q.h - g.h), 360 - Math.abs(q.h - g.h)); return (q.s > .15 && g.s > .15) ? dh >= 28 || Math.abs(q.l - g.l) > .3 : Math.abs(q.l - g.l) > .25 || (q.s > .15) !== (g.s > .15); })) pick.push(g); }
    const used = new Set();
    for (const g of pick){   // the densest free cell of the cover for this colour
      const order = g.cells.map((n, k) => [n, k]).sort((a, b) => b[0] - a[0]); const best = order.find(([, k]) => !used.has(k)) || order[0]; used.add(best[1]);
      g.x = (best[1] % 3 + .5) / 3; g.y = (Math.floor(best[1] / 3) + .5) / 3; }
    return {groups: pick, avg: rgb2hsl(ar / px.length, ag / px.length, ab / px.length)};
  }catch{ return null; }
}
const ambRichAcc = p => { const v = p.groups.filter(g => g.s > .25).sort((u, w) => (w.s * (1 - Math.abs(w.l - .55))) - (u.s * (1 - Math.abs(u.l - .55))))[0]; return v ? hsl(v.h, Math.min(v.s + .1, .92), .72) : '#DDE2EC'; };
/* four backgrounds, as on the PC: off · classic (two colours in the corners) · rich (up to 5 colours where they sit in the cover) · cover (the blurred cover) */
const AMB = [['off', '끄기'], ['classic', '앰비언트'], ['rich', '앰비언트 2'], ['cover', '흐린 커버']];
const ambNow = () => pref('ambMode') || (pref('ambient', true) ? 'classic' : 'off');
const ambUrl = () => { const it = lastState?.item; return it ? coverUrl(albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv}) : ''; };
const ambLooks = new Map();   // cover: everything the backgrounds need from it
function ambLook(url){
  if (!url) return Promise.resolve(null); if (ambLooks.has(url)) return Promise.resolve(ambLooks.get(url));
  return new Promise(res => { const im = new Image(); im.onerror = () => res(null); im.onload = () => {
    const p = paletteOf(im), r = paletteRichOf(im), L = {}; if (!p || !r?.groups.length) return res(null);
    const [h1, s1] = p.c1, [h2, s2] = p.c2, k1 = p.grey ? .06 : Math.min(s1, .75), k2 = p.grey ? .06 : Math.min(s2, .75);
    L.classic = {bg: `radial-gradient(95% 60% at 6% 0%,${hsl(h1, k1, .46, .72)},transparent 72%),radial-gradient(85% 55% at 100% 100%,${hsl(h2, k2, .44, .58)},transparent 72%),radial-gradient(60% 40% at 80% 18%,${hsl(h2, k2, .5, .24)},transparent 70%)`, acc: p.grey ? '#DDE2EC' : hsl(h1, Math.min(s1 + .1, .9), .74)};
    const [ah, as, al] = r.avg, base = hsl(ah, Math.min(as * .9, .55), Math.min(Math.max(al * .28, .07), .14)), low = hsl(ah, Math.min(as * .7, .4), .075);
    const spots = r.groups.map(g => { const s = g.s < .12 ? g.s : Math.min(Math.max(g.s * 1.3, .5), .9), l = Math.min(Math.max(g.l, .34), .56), al2 = Math.min(.5 + g.share * 1.4, .9) * (g.s < .12 ? .45 : 1), size = 34 + Math.min(g.share, .4) * 70;
      return `radial-gradient(${Math.round(size * 2.1)}% ${Math.round(size * .9)}% at ${Math.round(g.x * 100)}% ${Math.round(g.y * 100)}%,${hsl(g.h, s, l, al2)},transparent 72%)`; }).join(',');
    L.rich = {bg: `linear-gradient(rgba(12,15,22,.26),rgba(12,15,22,.26) 50%,${low} 96%),${spots},${base}`, acc: ambRichAcc(r), low};
    // the cover, very small and blurred; the screen stretches it, which costs nothing while things move
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 48; c.height = 96; x.filter = 'blur(9px) saturate(1.5)'; x.drawImage(im, -44, -20, 136, 136);
    L.cover = {bg: `linear-gradient(rgba(10,12,18,.36),rgba(10,12,18,.56) 45%,${low} 97%),url("${c.toDataURL('image/jpeg', .9)}") center/100% 100%`, acc: ambRichAcc(r), low};
    if (ambLooks.size > 40) ambLooks.delete(ambLooks.keys().next().value); ambLooks.set(url, L); res(L);
  }; im.src = url; });
}
const AMB_PLAIN = 'radial-gradient(70% 55% at 12% 0%,hsl(228 40% 32% / .5),transparent 70%),radial-gradient(60% 50% at 95% 100%,hsl(250 30% 28% / .4),transparent 70%)';
let ambKey = null, ambFlip = 0;
function paintAmbient(){
  const mode = ambNow(), url = ambUrl(), root = document.documentElement.style, key = mode === 'off' ? 'off' : mode + '|' + url;
  if (key === ambKey) return; ambKey = key; const layers = [...document.querySelectorAll('#amb i')];
  if (mode === 'off'){ layers.forEach(l => l.classList.remove('on')); root.removeProperty('--acc'); root.removeProperty('--bg'); $('#amb').className = ''; return; }
  ambLook(url).then(L => {
    if (ambKey !== key) return; const next = layers[ambFlip = 1 - ambFlip], prev = layers[1 - ambFlip], l = L?.[mode];
    next.style.background = l?.bg || AMB_PLAIN; l ? root.setProperty('--acc', l.acc) : root.removeProperty('--acc'); l?.low ? root.setProperty('--bg', l.low) : root.removeProperty('--bg');
    $('#amb').className = l?.low ? 'deep' : ''; next.classList.add('on'); prev.classList.remove('on');
  });
}
// the four to choose from, each drawn with the song that is playing
function ambPick(){
  const url = ambUrl(), L = ambLooks.get(url), now = ambNow(); if (url && !L) ambLook(url).then(x => { if (x && here().v === 'setp' && here().p === 'look') render(); });
  return `<div class="card bgp" role="radiogroup" aria-label="배경">${AMB.map(([k, n]) => `<button role="radio" aria-checked="${k === now}" data-amb="${k}"><i><u${k === 'off' ? '' : ` style='background:${(L?.[k]?.bg || AMB_PLAIN).replace(/'/g, '')}'`}></u></i>${n}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-amb]'); if (!b) return; setPref('ambMode', b.dataset.amb); paintAmbient(); npDrawn = ''; render(); });

/* ---------- start ---------- */
/* is the PC still there? asked now and then while the app is on the screen, so the greying comes and goes by itself */
let beating = false;
const calm = () => !fingers && !dnd && !pz && $('#sheet').hidden && !(document.activeElement?.tagName === 'INPUT' && document.activeElement.id !== 'q');
async function beat(){
  if (beating || document.hidden || !SA || !lib || libLoading || !libFrom || !info().configured) return; beating = true;
  let ok = false; for (let k = 0; k < 2 && !ok; k++){ if (k) await new Promise(r => setTimeout(r, 3000)); try{ await run('hello'); ok = true; }catch{} }
  while (!calm()) await new Promise(r => setTimeout(r, 300));
  beating = false;
  if (ok && libFrom !== 'pc') loadLibrary(true);
  else if (!ok && libFrom === 'pc'){ libFrom = 'cache'; libWhy = 'PC에 연결할 수 없어요.'; const y = scrollY; render(); scrollTo(0, y); }
}
setInterval(beat, 25000);
window.SA_resume = async () => {
  render(); beat(); rmOld = false; if (lib && libFrom === 'pc' && Date.now() - (lib.loadedAt || 0) > 10 * 60 * 1000) loadLibrary(true);
  const was = localRaw.join('\n'); await loadLocal(); if (localRaw.join('\n') === was) return;   // nothing new on the phone: the screen stays as it is
  while (!calm() || pz || sb) await new Promise(r => setTimeout(r, 300)); render();
};

/* ---------- 서랍: the PC's folder Music\_서랍 and the folders added there or on the phone ("폰:name"), shown like a file explorer. Sliding 홈 upwards opens it while the lock in 앱 정보 is lit ----------
   Its songs play in place of everything else (Player.java): nothing is counted or kept, and leaving it stops them. */
const BXP = '_서랍/', BXS = [['f', '파일 이름'], ['n', '트랙 번호'], ['t', '제목'], ['ar', '아티스트'], ['d', '길이'], ['m', '바뀐 날짜'], ['s', '크기']];
const bx = {d: null, from: '', why: '', here: new Map(), s: null, at: 0, name: '비밀', rep: pref('boxRep', 'off'), drag: null, busy: false, own: [], mine: [], cov: {}};
var bxw = null, bxReady; let bxEnd = 0;
function bxOpen(){
  if (bxIn()) return; fxEnd(); bx.d = null; const p = pref('boxLast', false) && pref('boxLastP', ''), v = {v: 'box', path: p || '', last: !!p}, root = {v: 'box', path: ''};
  if (npOpen) closeNp(); closeLy(); if (!$('#sheet').hidden) closeSheet();
  if (tab === 'home'){ if (p) stacks.home.push(root); go(v); } else { stacks.home.length = 1; if (p) stacks.home.push(root); stacks.home.push(v); goTab('home'); } bxLoad();
}
{ const b = $('#tabs [data-tab=home]'); let g = null; const UP = 34, lift = (y, ms) => { const i = b.querySelector('svg'); i.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.8,.3,1)` : ''; i.style.transform = y ? `translateY(${y}px)` : ''; };
  const end = () => { if (!g) return; if (g.up) lift(0, 220); g = null; };
  b.addEventListener('pointerdown', e => { if (!e.isPrimary || dig || moving || bxIn() || !pref('boxKey', false)) return; g = {x: e.clientX, y: e.clientY, up: 0}; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (!g) return; const up = g.y - e.clientY; if (Math.abs(e.clientX - g.x) > 24 && Math.abs(e.clientX - g.x) > up) return end();
    if (up > UP){ end(); bxHush = performance.now() + 700; navigator.vibrate?.(10); bxOpen(); } else if (up > 4 || g.up){ g.up = Math.max(1, up); lift(-g.up * .4); } });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, end); }
const bxDir = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '', bxName = p => p.slice(p.lastIndexOf('/') + 1).replace(/^폰:/, ''), bxOwn = p => p.startsWith('폰:'), bxIn = () => ['box', 'boxset'].includes(here().v) || here().v === 'dirs' && here().m === 'box', bxMB = b => b >= 1e9 ? (b / 1e9).toFixed(1) + 'GB' : Math.max(1, Math.round(b / 1e6)) + 'MB';
const bxHas = f => bx.here.has(f.p) && (!f.s || bx.here.get(f.p) === f.s), bxKind = p => /\.(flac|mp3|m4a|aac|wav|ogg|opus|alac|aiff?|wma)$/i.test(p) ? 'a' : /\.(jpe?g|jfif|png|webp|gif|bmp|avif)$/i.test(p) ? 'i' : 'v';
let bxLT = 0;
async function bxLoad(){
  if (bx.busy) return; bx.busy = true;
  const draw = () => { if (!['box', 'boxset'].includes(here().v)) return; const y = scrollY; render(); scrollTo(0, y); };
  let left = false; try{ const l = await run('boxLocal'); bx.here = new Map(l.map(f => [f.p, f.s])); bx.own = l.filter(f => f.own).map(f => ({...f, k: bxKind(f.p)})); bx.mine = await run('boxDirs'); bx.cov = await run('boxCovers'); left = bx.own.some(f => f.k === 'a' && f.d == null); }catch{}
  if (!bx.d) try{ const k = await fetch('/boxkept'); if (k.ok){ bx.d = await k.json(); bx.from = ''; bxExtra(); draw(); } }catch{}
  try{ const r = await fetch('/pc/box'), j = await r.json(); if (!r.ok) throw new Error(/없는 주소/.test(j.error) ? 'PC 앱을 새 버전으로 업데이트해 주세요' : j.error); bx.d = j; bx.from = r.headers.get('X-From') || 'pc'; bx.why = ''; left ||= j.left && bx.from === 'pc'; }
  catch(e){ bx.from = 'cache'; bx.why = e.message; if (!bx.d) bx.d = {dirs: [], files: []}; }
  clearTimeout(bxLT); if (left) bxLT = setTimeout(() => { if (here().v === 'box') bxLoad(); }, 4000);   // lengths and titles are still being read
  bxExtra(); { const v = here(); if (v.last && v.v === 'box' && !bx.d.dirs.includes(v.path)) stacks[tab].pop(); }   // the folder of the last time is gone
  bx.busy = false; await fxIdle(); draw();
}
// what is on the phone but no longer on the PC still shows
function bxExtra(){ const pc = bx.d.pc ||= {files: bx.d.files, dirs: bx.d.dirs}, on = new Set(pc.files.map(f => f.p)), dirs = new Set([...pc.dirs, ...bx.mine.map(d => '폰:' + d.n)]); bx.d.files = [...pc.files, ...bx.own]; for (const [p, s] of bx.here) if (!on.has(p) && !bxOwn(p)) bx.d.files.push({p, s, m: 0, k: bxKind(p), only: 1}); for (const f of bx.d.files) for (let d = bxDir(f.p); d && !dirs.has(d); d = bxDir(d)) dirs.add(d); bx.d.dirs = [...dirs]; }
const bxNo = f => f.n ? (f.c || 1) * 1000 + f.n : +(/^\s*(\d{1,3})(?!\d)/.exec(bxName(f.p)) || [])[1] || 1e6, bxCmp = new Intl.Collator('ko', {numeric: true, sensitivity: 'base'});
function bxSort(l){ const by = pref('boxBy', 'f'), up = pref('boxUp', false), num = {n: bxNo, d: f => f.d || 0, m: f => f.m, s: f => f.s}[by], tx = {t: f => f.t || bxName(f.p), ar: f => f.ar || '\uffff'}[by];
  return [...l].sort((a, b) => ((num ? num(a) - num(b) : tx ? bxCmp.compare(tx(a), tx(b)) : 0) || bxCmp.compare(bxName(a.p), bxName(b.p))) * (up ? -1 : 1)); }
const bxOnly = () => pref('boxHere', false), bxAll = () => bxOnly() ? bx.d.files.filter(bxHas) : bx.d.files, bxUnder = p => bxAll().filter(f => !p || f.p.startsWith(p + '/'));
const bxSum = l => { const n = k => l.filter(f => f.k === k).length; return [n('a') && n('a') + '곡', n('v') && `동영상 ${n('v')}개`, n('i') && `이미지 ${n('i')}장`].filter(Boolean).join(' · ') || '비어 있음'; };
// a folder of the phone that was added and holds nothing but folders is passed over: they show in its place
const bxOver = p => bxOwn(p) && !bxDir(p) && !bx.own.some(f => bxDir(f.p) === p) && bx.d.dirs.some(d => bxDir(d) === p);
function bxAt(path){ const all = bxAll(), s = bxSort(all.filter(f => bxDir(f.p) === path)), over = path ? [] : bx.d.dirs.filter(bxOver); return {dirs: bx.d.dirs.filter(d => (bxDir(d) === path && !over.includes(d) || over.includes(bxDir(d))) && (!bxOnly() || bxOwn(d) || all.some(f => f.p.startsWith(d + '/')))).sort((a, b) => bxCmp.compare(bxName(a), bxName(b))), a: s.filter(f => f.k === 'a'), v: s.filter(f => f.k === 'v'), i: s.filter(f => f.k === 'i')}; }
const bxPic = f => f.cov ? `<img src="/boxcover?p=${encodeURIComponent(f.p)}&m=${f.cov}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : `<img src="/boximg?s=1&p=${encodeURIComponent(f.p)}&m=${f.m}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
const bxOut = f => bx.from === 'cache' && !bxHas(f) ? ' away' : '', bxBtn = f => bxOwn(f.p) ? '' : `<button class="mo" data-bget="${esc(f.p)}" aria-label="${bxHas(f) ? '폰에 있음, 눌러서 지우기' : '폰에 받기'}">${bxHas(f) ? have : ic('save')}</button>`;
// the picture that stands for a folder: its cover file, else the nearest picture inside, a video, or the picture within a song that is on the phone
let bxFc = null;
/* covers from DLsite by the number of a work */
const dlCode = s => (/(?:^|[^A-Za-z])((?:RJ|BJ|VJ)(?:\d{8}|\d{6}))(?!\d)/i.exec(s) || [])[1]?.toUpperCase() || '';
// a wide picture is not cut: it lies whole on a square of itself, blurred
async function dlSquare(b64){
  const im = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))])), s = Math.max(im.width, im.height), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = s;
  if (im.width !== im.height){ const k = s / Math.min(im.width, im.height) * 1.15; x.filter = `blur(${Math.round(s / 22)}px) brightness(.72)`; x.drawImage(im, (s - im.width * k) / 2, (s - im.height * k) / 2, im.width * k, im.height * k); x.filter = 'none'; }
  x.drawImage(im, (s - im.width) / 2, (s - im.height) / 2); return c.toDataURL('image/jpeg', .93);
}
const dlKeep = (p, url) => run('boxCover', {p, b: url.slice(url.indexOf(',') + 1)});
function dlSheet(path){
  const code = dlCode(path.split('/').reverse().join(' ')) || dlCode(bxUnder(path).map(f => bxName(f.p)).join(' ')); let pic = '', at = 0;
  openSheet(`<h3>커버 찾기</h3><form class="dlf"><input id="dlq" placeholder="RJ01234567 또는 작품 주소" value="${code}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn">찾기</button></form><div id="dlr"><p class="txt">DLsite 작품 번호로 찾아요.</p></div>`);
  const s = $('#sheet'), R = $('#dlr'), find = async () => { const n = ++at; $('#dlq').blur(); R.innerHTML = '<p class="txt">찾는 중…</p>'; pic = '';
    try{ const r = await run('dlFind', $('#dlq').value), sq = r.img ? await dlSquare(r.img) : ''; if (n !== at || !R.isConnected) return; pic = sq;
      R.innerHTML = `<div class="dlw">${sq ? `<img src="${sq}" alt="">` : ''}<p><b>${esc(r.title)}</b><span>${esc(r.maker)}</span><span>${esc(r.date)} · ${r.id}</span></p></div>${sq ? '<div class="acts2"><button class="btn" data-dl="0">취소</button><button class="btn p" data-dl="1">커버로 넣기</button></div>' : '<p class="txt">커버가 없는 작품이에요.</p>'}`;
    }catch(e){ if (n === at && R.isConnected) R.innerHTML = `<p class="txt">${esc(e.message)}</p>`; } };
  s.querySelector('form').onsubmit = e => { e.preventDefault(); find(); };
  s.onclick = async e => { const b = e.target.closest('[data-dl]'); if (!b) return; if (b.dataset.dl === '0') return closeSheet(); if (bxOwn(path) && !okFiles()) return; b.disabled = true; try{ await dlKeep(path, pic); closeSheet(); toast('커버를 넣었어요'); bxLoad(); }catch(err){ b.disabled = false; toast(err.message, 4000); } };
  if (code) find();
}
let dlRun = null;
async function dlAll(){
  if (dlRun){ dlRun.stop = true; return; } if (!bx.d) return;
  bxFace(''); const l = []; for (const p of [...bx.d.dirs].sort((a, b) => a.length - b.length)){ const id = dlCode(bxName(p)); if (id && !((bxFc.m.get(p)?.sc ?? 999) < 100) && !l.some(x => p.startsWith(x.p + '/'))) l.push({p, id}); }
  if (!l.length) return toast('커버가 없는 RJ 폴더가 없어요', 3000); if (l.some(x => bxOwn(x.p)) && !okFiles()) return;
  const J = dlRun = {text: '', stop: false}, no = []; let got = 0; const show = t => { J.text = t; const e = $('#view [data-bcovers] span'); if (e) e.textContent = t; };
  J.text = `0 / ${l.length}`; { const y = scrollY; render(); scrollTo(0, y); }
  for (const [n, x] of l.entries()){ if (J.stop) break; show(`${n + 1} / ${l.length} · ${x.id}`);
    try{ const r = await run('dlFind', x.id); if (!r.img) throw new Error('커버가 없는 작품이에요'); await dlKeep(x.p, await dlSquare(r.img)); got++; }catch(e){ no.push([x.id, e.message]); if (no.length >= 3 && !got && no.every(z => !/작품/.test(z[1]))) break; }   // no connection: no use asking for all of them
    await new Promise(r => setTimeout(r, 700)); }
  dlRun = null; await bxLoad(); if (!bxIn()) return; if (here().v === 'boxset'){ const y = scrollY; render(); scrollTo(0, y); }
  openSheet(`<h3>${got}개 폴더에 커버를 넣었어요</h3>${no.length ? `<p class="txt">넣지 못한 폴더 ${no.length}개</p><div class="dln">${no.map(([id, m]) => `<p><b>${id}</b><span>${esc(m)}</span></p>`).join('')}</div>` : ''}<div class="acts2"><button class="btn p" data-act="closeSheet">닫기</button></div>`);
}
function bxFace(p){
  const c = bxFc, F = bx.d.files; if (!c || c.f !== F || c.cov !== bx.cov || c.from !== bx.from){ const m = new Map(); bxFc = {f: F, from: bx.from, m, cov: bx.cov}; for (const [p, t] of Object.entries(bx.cov)) for (let d = p, n = 0; d; d = bxDir(d), n++) if (!m.has(d) || n - 1 < m.get(d).sc) m.set(d, {sc: n - 1, f: {p, cov: t}});
    for (const f of F){ const b = f.k === 'i' ? /^(cover|folder|front|jacket|album)\b/i.test(bxName(f.p)) ? 0 : 100 : f.k === 'v' ? 200 : bxHas(f) ? 300 : -1; if (b < 0 || bx.from === 'cache' && !bxHas(f)) continue;
      for (let d = bxDir(f.p), n = 0; d; d = bxDir(d), n++){ const o = m.get(d), sc = b + n; if (!o || sc < o.sc || sc === o.sc && bxCmp.compare(f.p, o.f.p) < 0) m.set(d, {sc, f}); } } }
  return bxFc.m.get(p)?.f;
}
const bxCv = p => { const f = bxFace(p); return `<span class="cv bxcv">${ic('folder')}${f ? bxPic(f) : ''}</span>`; };
function bxItem(p){
  const l = bxUnder(p), on = l.filter(bxHas).length, own = bxOwn(p), len = l.reduce((n, f) => n + (f.k === 'a' && f.d || 0), 0), gone = bx.d.added?.some(m => m.n === p && !m.ok);
  return {key: 'b:' + p, attr: `data-bdir="${esc(p)}"`, cv: bxCv(p), t: bxName(p), s: gone ? 'PC에서 폴더를 찾지 못했어요' : (own && (!bxDir(p) || bxOver(bxDir(p))) ? '폰 · ' : '') + bxSum(l) + (!own && on && on < l.length ? ` · ${on}개 폰에 있음` : ''), m: len ? fmt(len) : '', dir: true,
    cl: !own && l.length && !on && bx.from !== 'cache' ? CLOUD : '', cls: bx.from === 'cache' && l.length && !on ? ' away' : ''};
}
const CLOUD = `<i class="cl" role="img" aria-label="폰에 없음">${ic('cloud')}</i>`;
function bxSongs(l){
  const titled = pref('boxTitle', false), now = bx.s?.item?.k, ars = new Set(l.map(f => f.ar).filter(Boolean));
  return `<div class="tracks">${l.map((f, i) => { const raw = bxName(f.p), ext = (/\.([^.]+)$/.exec(raw) || [])[1] || '', nm = raw.replace(/\.[^.]+$/, ''), lead = /^\s*(\d{1,3})(?:\s*[.\-_)]\s*|\s+)(?=\S)/.exec(nm), no = f.n || (lead ? +lead[1] : i + 1), name = lead && +lead[1] === no ? nm.slice(lead[0].length) : nm;
    return `<div class="tr${now === BXP + f.p ? ' now' : ''}${bxOut(f)}" role="button" data-bplay="${esc(f.p)}"><div class="nt"><em>${no}</em><p><b class="one">${esc(titled && f.t || name)}</b><span class="one">${esc([f.d ? fmt(f.d) : '', ext.toUpperCase(), !titled && f.t && f.t !== name ? f.t : '', ars.size > 1 ? f.ar : ''].filter(Boolean).join(' · '))}</span></p></div>${!bxHas(f) && bx.from !== 'cache' ? CLOUD : ''}${bxOwn(f.p) ? '' : `<button class="mo" data-bmore="${esc(f.p)}" aria-label="메뉴">${ic('more')}</button>`}</div>`; }).join('')}</div>`;
}
function bxMenu(p, el){
  const f = bx.d.files.find(f => f.p === p); if (!f) return; const has = bxHas(f);
  openSheet(`<p class="bxi">${esc(bxName(p))}<span>${bxMB(f.s)}</span></p><button class="it" data-s>${ic(has ? 'trash' : 'save')}${has ? '폰에서 지우기' : '폰에 받기'}</button>`, 'pop');
  const s = $('#sheet'), row = el.closest('.tr') || el, a = row.getBoundingClientRect(), h = s.offsetHeight, end = innerHeight - 12, down = a.bottom - 6 + h <= end;
  s.style.top = Math.max(12, down ? a.bottom - 6 : Math.min(a.top + 6, end) - h) + 'px'; s.style.transformOrigin = down ? '88% 0' : '88% 100%'; row.classList.add('hot');
  s.onclick = e => { if (!e.target.closest('[data-s]')) return; closeSheet(); setTimeout(() => bxKeep([f], bxName(p))); };
}
VIEWS.box = v => {
  const top = bx.name, path = v.path || '', d = bx.d, titled = pref('boxTitle', false); if (pref('boxLastP', '') !== path) setPref('boxLastP', path); let h = path ? backLink(bxDir(path) && !(d && bxOver(bxDir(path))) ? bxName(bxDir(path)) : top) : '';
  if (!d) return headBig(top) + '<div class="spin"></div>';
  const x = v.shown = bxAt(path), all = bxUnder(path);
  // a folder with songs and no folders inside looks like an album
  const alb = path && x.a.length && !x.dirs.length, whole = path ? d.files.filter(f => f.p.startsWith(path + '/')) : [], got = whole.length && whole.every(bxHas), ars = [...new Set(x.a.map(f => f.ar).filter(Boolean))], len = x.a.reduce((n, f) => n + (f.d || 0), 0);
  const sortB = `<button class="ico" data-bact="sort" aria-label="정렬">${ic('sortD')}</button>`, getB = path && !bxOwn(path) && whole.length ? `<button class="ico" data-bact="get" aria-label="${got ? '폰에 있음, 눌러서 지우기' : '이 폴더를 폰에 받기'}">${got ? have : ic('save')}</button>` : '', cvB = path ? `<button class="ico" data-bact="cover" aria-label="DLsite에서 커버 찾기">${ic('pic')}</button>` : '', playB = `<button class="pc" data-bact="play" aria-label="재생">${icf('play')}</button>`;
  if (alb) h += `<div class="alb">${bxCv(path)}<div><h2>${esc(bxName(path))}</h2><p>${esc([ars.length === 1 ? ars[0] : '', x.a.length + '곡', len ? fmt(len) : ''].filter(Boolean).join(' · '))}</p></div></div><div class="acts">${getB}${sortB}${cvB}<span class="one">${!got && !bxOwn(path) && x.a.some(bxHas) ? x.a.filter(bxHas).length + '곡 폰에 있음' : ''}</span>${playB}</div>`;
  else h += headBig(path ? bxName(path) : top, sortB + (path ? getB + cvB + (x.a.length ? playB : '') : `<button class="ico" data-bact="set" aria-label="비밀 설정">${ic('gear')}</button>`));
  if (!path) h += `<div class="tabs"><button data-bhere="0" class="${bxOnly() ? '' : 'on'}">폴더</button><button data-bhere="1" class="${bxOnly() ? 'on' : ''}">폰에 있는 폴더</button></div>`;
  if (bx.from === 'cache' && !bxOnly()) h += `<p class="offline">${ic('off')}${esc(bx.why && /업데이트/.test(bx.why) ? bx.why : 'PC에 연결되지 않았어요. 폰에 받은 것만 열 수 있어요.')}</p>`;
  if (x.dirs.length) h += layHtml(x.dirs.map(bxItem), 'box');
  const sec = (t, l, body) => l.length ? `<div class="sec"><b>${t}</b><small>${l.length}개</small></div>${body}` : '';
  if (x.a.length) h += alb ? bxSongs(x.a) : sec('음악', x.a, bxSongs(x.a));
  h += sec('동영상', x.v, x.v.map(f => `<div class="bxf${bxOut(f)}" role="button" data-bvid="${esc(f.p)}"><i class="pic wide">${ic('film')}${bxPic(f)}</i><p><b class="one">${esc(bxName(f.p))}</b><span>${bxMB(f.s)}</span></p>${bxBtn(f)}</div>`).join(''));
  h += sec('이미지', x.i, `<div class="bxg">${x.i.map(f => `<button data-bimg="${esc(f.p)}" class="${bxOut(f)}" aria-label="${esc(bxName(f.p))}">${bxPic(f)}</button>`).join('')}</div>`);
  if (!x.dirs.length && !x.a.length && !x.v.length && !x.i.length) h += `<p class="empty">${bxOnly() ? '폰에 받은 파일이 아직 없어요.' : path ? '비어 있는 폴더예요.' : '아직 비어 있어요. PC 앱이나 오른쪽 위 설정에서 볼 폴더를 추가해 주세요.'}</p>`;
  return h;
};
VIEWS.boxset = () => { const I = info();
  return backLink(bx.name) + headBig(bx.name + ' 설정') + `<div class="set"><div class="h">재생</div><div class="card">${segRow('boxJoin', '곡이 넘어갈 때', JOINS, I.boxJoin || 'plain')}${I.boxJoin === 'fade' ? xfRow('bxf', I.boxXfade || 5) : ''}${segRow('boxStop', '곡이 끝나면', ENDS, I.boxStop ? 1 : 0)}${segRow('boxSkip', '앞뒤로 넘기는 간격', [5, 15, 30, 60].map(n => [n, n + '초']), pref('boxSkip', 15))}${tgRow('boxKeep', '듣던 곳에서 이어 듣기', '10분이 넘는 곡은 멈춘 곳을 기억해요', I.boxKeep !== false)}</div>
    <div class="h">보기</div><div class="card">${bxTg('boxLast', '마지막에 보던 폴더에서 열기', '끄면 항상 첫 화면이 열려요')}${bxTg('boxTitle', '파일 이름 대신 제목 보기', '제목이 없는 곡은 파일 이름으로 보여요')}</div>
    <div class="h">폰에서 추가한 폴더</div><div class="card">${bx.mine.map(m => `<div class="r">${FOLD}<p><b class="one">${esc(m.n)}</b><span class="one">${esc(m.p)}</span>${I.boxHide !== false && m.h === false ? '<span class="wn">기본 폴더라서 숨길 수 없어요. 안에 있는 폴더만 숨겨요</span>' : ''}</p><button class="lk" data-bdrop="${esc(m.n)}">빼기</button></div>`).join('')}<button class="r" data-bact="add"><p><b class="ac">폴더 추가</b></p></button></div>
    <div class="card gp"><button class="r" data-bcovers><p><b>${dlRun ? '커버 찾기 멈추기' : '커버 없는 폴더 모두 찾기'}</b><span>${dlRun ? dlRun.text : '이름에 RJ 번호가 있는 폴더의 커버를 DLsite에서 찾아 넣어요'}</span></p></button></div>
    <div class="card gp"><button class="r" data-bhide><p><b>다른 앱에서 숨기기</b><span>추가한 폴더가 갤러리나 다른 음악 앱에 보이지 않게 해요. 파일은 그대로 있어요</span></p><span class="tg${I.boxHide !== false ? ' on' : ''}"></span></button></div></div>`; };
async function bxHide(){ const on = info().boxHide === false; try{ await run('boxHide', on ? '1' : '0'); infoNow = null; bx.mine = await run('boxDirs'); }catch(e){ return toast(e.message, 4000); } const y = scrollY; render(); scrollTo(0, y); if (bx.mine.length) toast(on ? '다른 앱에서 숨겼어요. 사라지는 데 조금 걸릴 수 있어요' : '다른 앱에 다시 보여요', 3000); }
const bxTg = (k, t, sub) => `<button class="r" data-bpref="${k}"><p><b>${t}</b><span>${sub}</span></p><span class="tg${pref(k, false) ? ' on' : ''}"></span></button>`;
async function bxDrop(n){
  try{ await run('boxDrop', n); }catch(e){ return toast(e.message, 4000); }
  if (bx.s?.item?.k.startsWith(BXP + '폰:' + n + '/')){ bx.s = null; bxBar(); bxLeave(); } bx.mine = bx.mine.filter(m => m.n !== n); render(); bxLoad(); toast('목록에서 뺐어요. 파일은 그대로 있어요.', 3000);
}
const bxAsk = f => bxHas(f) ? Promise.resolve(true) : bx.from === 'cache' ? (toast('폰에 없는 파일이에요. PC에 연결되면 열 수 있어요', 3500), Promise.resolve(false)) : okToStream([{k: BXP + f.p}]);
async function bxPlay(p){
  if (bx.s?.item?.k === BXP + p) return cmd('toggle');
  const l = here().shown.a.filter(f => bx.from !== 'cache' || bxHas(f)), f = here().shown.a.find(f => f.p === p); if (!f || !(await bxAsk(f))) return;
  rmOff('리모컨을 껐어요. 여기서는 폰에서 재생돼요'); setPref('boxAt', here().path); cmd('box', JSON.stringify({items: l.map(f => ({k: BXP + f.p, t: pref('boxTitle', false) && f.t || bxName(f.p), ar: f.ar || '', al: '', ak: '', cv: '', d: f.d || 0, sub: [!pref('boxTitle', false) && f.t && !bxName(f.p).includes(f.t) ? f.t : '', f.ar].filter(Boolean).join(' · ')})), index: l.indexOf(f), repeat: bx.rep}));
}
$('#view').parentElement.addEventListener('click', async e => {
  if (longFired || !e.target.closest('#view')) return;
  if (here().v === 'boxset'){ const x = e.target.closest('[data-bpref],[data-bdrop],[data-bact],[data-bhide],[data-bcovers]')?.dataset; if (!x) return; if (x.bcovers != null) return dlAll(); if (x.bhide != null) return bxHide(); if (x.bdrop) return bxDrop(x.bdrop); if (x.bact === 'add') return okFiles() && go({v: 'dirs', m: 'box', p: '', from: bx.name + ' 설정'}); setPref(x.bpref, !pref(x.bpref, false)); const y = scrollY; render(); return scrollTo(0, y); }
  if (here().v !== 'box') return; const b = s => e.target.closest(s), g = b('[data-bget]'), d = b('[data-bdir]'), p = b('[data-bplay]'), v = b('[data-bvid]'), i = b('[data-bimg]'), t = b('[data-bhere]'), a = b('[data-bact]')?.dataset.bact;
  if (g){ const f = bx.d.files.find(f => f.p === g.dataset.bget); return f && bxKeep([f], bxName(f.p)); }
  if (d) return go({v: 'box', path: d.dataset.bdir}, d); if (b('[data-bmore]')) return bxMenu(b('[data-bmore]').dataset.bmore, b('[data-bmore]')); if (p) return bxPlay(p.dataset.bplay);
  if (v){ const f = here().shown.v.find(f => f.p === v.dataset.bvid); if (await bxAsk(f)) run('boxVideo', {p: f.p}).catch(e => toast(e.message)); return; }
  if (i){ const l = here().shown.i.filter(f => bx.from !== 'cache' || bxHas(f)), n = l.findIndex(f => f.p === i.dataset.bimg); if (n < 0) return bxAsk({p: '', s: 1}); return bxShow(l, n); }
  if (t){ setPref('boxHere', t.dataset.bhere === '1'); render(); return; }
  if (a === 'set') return go({v: 'boxset'});
  if (a === 'play'){ const l = here().shown.a.filter(f => bx.from !== 'cache' || bxHas(f)); if (!l.length) return toast('폰에 받은 곡이 없어요'); return bxPlay((l.find(f => BXP + f.p === bx.s?.item?.k) || l[0]).p); }
  if (a === 'cover') return dlSheet(here().path);
  if (a === 'sort') bxSortSheet(); if (a === 'get') bxKeep(bx.d.files.filter(f => f.p.startsWith(here().path + '/')), bxName(here().path));
});
function bxSortSheet(){
  const by = pref('boxBy', 'f'), up = pref('boxUp', false);
  openSheet(`<div class="sth"><h3>정렬</h3><div class="sdr">${[[0, 'sortD', '아래로'], [1, 'sortU', '위로 (거꾸로)']].map(([u, i, l]) => `<button data-sd="${u}" class="${!!u === up ? 'on' : ''}" aria-pressed="${!!u === up}" aria-label="${l}">${ic(i)}</button>`).join('')}</div></div>${BXS.map(([k, l]) => `<button class="so${k === by ? ' on' : ''}" data-sb="${k}"><i></i>${l}</button>`).join('')}`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-sb],[data-sd]'); if (!b) return; if (b.dataset.sb) setPref('boxBy', b.dataset.sb); else setPref('boxUp', b.dataset.sd === '1'); bxSortSheet(); const y = scrollY; render(); scrollTo(0, y); };
}
// to the phone, or off it again
function bxKeep(files, name){
  const need = files.filter(f => !bxHas(f)), del = !need.length, size = (del ? files : need).reduce((n, f) => n + f.s, 0);
  if (!del && bx.from === 'cache') return toast('PC에 연결되면 받을 수 있어요', 3000); if (!del && dlBusy) return toast('다른 것을 받는 중이에요');
  const go = async () => {
    if (del){ try{ await run('boxDelete', files.map(f => f.p)); toast('폰에서 지웠어요'); }catch(e){ toast(e.message, 4000); } return bxLoad(); }
    dlBusy = true; $('#dl').hidden = false; $('#dl .t').textContent = '받을 준비 중…'; $('#dl .bar i').style.width = '0';
    try{ const r = await run('boxGet', {files: need.map(f => ({p: f.p, s: f.s, m: f.m}))}); toast(r.stopped ? `멈췄어요 · ${r.got}개 받음` : `${r.got}개를 폰에 받았어요`); }catch(e){ toast(e.message, 4000); }
    dlBusy = false; $('#dl').hidden = true; bxLoad();
  };
  if (!del && need.length === 1 && size < 3e8) return go();
  openSheet(`<h3>${del ? '폰에서 지울까요?' : '폰에 받을까요?'}</h3><p class="txt">「${esc(name)}」 ${files.length > 1 ? `${bxSum(del ? files : need)} · ` : ''}${bxMB(size)}${del ? '를 폰에서 지워요. PC에 있는 파일은 그대로예요.' : ''}</p><div class="acts2"><button class="btn" data-r="0">취소</button><button class="btn p" data-r="1">${del ? '지우기' : '받기'}</button></div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; closeSheet(); if (b.dataset.r === '1') go(); };
}

/* what plays: a bar of its own above the tabs, with a line that can be dragged (long recordings) */
let bxBoot = true;
function bxState(s){   // true: the state belongs to 서랍 and nothing else on the page may see it
  if (!s.box){ bxBoot = false; if (bx.s){ bx.s = null; bxBar(); } return false; }
  if (!bxIn()){
    if (bxBoot && (s.playing || s.buffering)){ bxBoot = false; const p = pref('boxAt', ''); stacks.home.length = 1; stacks.home.push({v: 'box', path: ''}); if (p) stacks.home.push({v: 'box', path: p}); tab = 'home'; bx.s = s; render(); bxLoad(); }   // the page was loaded anew while it plays
    else { bxBoot = false; bxLeave(); lastState = null; paintMini(); return true; }
  }
  bxBoot = false; const was = bx.s?.item?.k; bx.s = s; $('#app').classList.toggle('going', !!s.playing && !s.buffering); bx.at = performance.now(); lastState = null; paintMini(); bxBar();
  if (was !== s.item?.k) document.querySelectorAll('#view [data-bplay]').forEach(e => e.classList.toggle('now', BXP + e.dataset.bplay === s.item?.k)); if (s.err && was === s.item?.k) toast(s.err, 3500); return true;
}
function bxLeave(){ if (Date.now() - bxEnd < 800) return; bxEnd = Date.now(); cmd('boxEnd'); }
function bxWatch(){ if (!bxReady || !bx.s || bxIn()) return; bx.s = null; bxBar(); bxLeave(); }
const bxPos = () => { const s = bx.s; return s ? Math.min(s.at + (s.playing && !s.buffering ? performance.now() - bx.at : 0), s.dur || 1e12) / 1000 : 0; };
function bxBar(){
  const s = bx.s, b = $('#bxb'), it = s?.item; b.hidden = !it; $('#app').classList.toggle('boxed', !!it); clearInterval(bx.t); if (!it){ b.innerHTML = b.dataset.k = ''; if (!lastState?.item) document.documentElement.style.setProperty('--dock', '60px'); return; }
  document.documentElement.style.setProperty('--dock', '178px');
  const sk = pref('boxSkip', 15);
  if (b.dataset.k !== it.k){ b.dataset.k = it.k; b.innerHTML = `<p><b class="one">${esc(it.t)}</b><span class="one"></span></p><div class="ln"><i></i><u></u></div><div class="tm"><span></span><span></span></div>
    <div class="ct"><button data-bc="rep" class="rp" aria-label="반복">${ic('repeat')}<i></i></button><button data-bc="-${sk}" class="s15" aria-label="${sk}초 뒤로">−${sk}</button><button data-bc="prev" aria-label="이전">${icf('prev')}</button><button data-bc="toggle" class="pc" aria-label="재생 / 일시정지"></button><button data-bc="next" aria-label="다음">${icf('next')}</button><button data-bc="${sk}" class="s15" aria-label="${sk}초 앞으로">+${sk}</button><button data-bc="out" class="rp" aria-label="멈추고 닫기">${ic('x')}</button></div>`; }
  b.querySelector('p span').textContent = s.err || (s.buffering ? '불러오는 중…' : it.sub || ''); setIcon(b.querySelector('.pc'), s.playing || s.buffering ? 'pause' : 'play'); const r = b.querySelector('.rp'); r.classList.toggle('on', bx.rep !== 'off'); r.querySelector('i').textContent = bx.rep === 'one' ? '1' : '';
  bxTick(); bx.t = setInterval(() => { if (!document.hidden) bxTick(); }, 300);
}
function bxTick(){ const s = bx.s; if (!s) return; const d = (s.dur || 0) / 1000, p = bx.drag ?? bxPos(), k = d ? Math.min(1, p / d) : 0, l = $('#bxb .ln'), t = $('#bxb').querySelectorAll('.tm span'); if (!l) return; l.querySelector('i').style.width = l.querySelector('u').style.left = k * 100 + '%'; t[0].textContent = fmt(p); t[1].textContent = d ? fmt(d) : ''; }
const bxSeek = sec => { const s = bx.s; if (!s) return; const ms = Math.round(Math.max(0, Math.min((s.dur || 1e12) - 500, sec * 1000))); s.at = ms; bx.at = performance.now(); cmd('seek', ms); bxTick(); };
$('#bxb').addEventListener('click', e => { const c = e.target.closest('[data-bc]')?.dataset.bc; if (!c) return; if (c === 'rep'){ bx.rep = {off: 'all', all: 'one', one: 'off'}[bx.rep]; setPref('boxRep', bx.rep); cmd('repeat', bx.rep); toast({off: '반복 안 함', all: '이 폴더 반복', one: '한 곡 반복'}[bx.rep], 1500); bxBar(); } else if (c === 'out'){ bx.s = null; bxBar(); bxLeave(); document.querySelectorAll('#view [data-bplay].now').forEach(x => x.classList.remove('now')); } else if (+c) bxSeek(bxPos() + +c); else cmd(c); });
$('#bxb').addEventListener('pointerdown', e => { const l = e.target.closest('.ln'); if (!l || !bx.s?.dur) return; e.stopPropagation(); l.setPointerCapture(e.pointerId); const q = l.getBoundingClientRect(), at = x => cl01((x - q.left) / q.width) * bx.s.dur / 1000; bx.drag = at(e.clientX); bxTick(); l.classList.add('on');
  l.onpointermove = m => { bx.drag = at(m.clientX); bxTick(); }; l.onpointerup = l.onpointercancel = m => { l.onpointermove = l.onpointerup = l.onpointercancel = null; l.classList.remove('on'); const p = bx.drag; bx.drag = null; if (m.type === 'pointerup' && p != null) bxSeek(p); else bxTick(); }; });

/* pictures: sideways for the next one, two fingers or two taps to look closer */
function bxShow(list, n){ bxw = {list, n, z: 1, x: 0, y: 0}; $('#bxi').hidden = false; $('#bxi').innerHTML = `<div class="tp"><button class="ico" data-bi="x" aria-label="닫기">${ic('back')}</button><b class="one"></b><span></span></div><div class="im"><img alt=""></div>`; bxImg(); }
function bxShut(){ bxw = null; $('#bxi').hidden = true; $('#bxi').innerHTML = ''; }
function bxImg(from = 0){
  const w = bxw, f = w.list[w.n], i = $('#bxi img'), s = $('#bxi .tp span'); w.z = 1; w.x = w.y = 0; $('#bxi .tp b').textContent = bxName(f.p); s.textContent = `${w.n + 1} / ${w.list.length}`;
  const src = `/boximg?p=${encodeURIComponent(f.p)}&m=${f.m}`, n = new Image(); n.alt = ''; n.src = `/boximg?s=1&p=${encodeURIComponent(f.p)}&m=${f.m}`; i.replaceWith(n); const big = new Image(); big.onload = () => { if (bxw === w && w.list[w.n] === f) n.src = src; }; big.onerror = () => { if (bxw === w && w.list[w.n] === f) toast('이미지를 열지 못했어요'); }; big.src = src;
  if (from) n.animate([{transform: `translateX(${from * 60}px)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 200, easing: 'ease-out'});
}
{ const v = $('#bxi'), P = new Map(); let g = null, tapAt = 0; const set = () => { const i = $('#bxi img'); if (i) i.style.transform = `translate(${bxw.x}px,${bxw.y}px) scale(${bxw.z})`; }, gap = () => { const [a, b] = [...P.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2 - innerWidth / 2, y: (a.y + b.y) / 2 - innerHeight / 2}; };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) v.addEventListener(t, e => { e.stopPropagation(); if (t === 'touchmove' && e.cancelable) e.preventDefault(); }, {passive: false});
  v.addEventListener('pointerdown', e => { e.stopPropagation(); if (!bxw || e.target.closest('button')) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY}); g = P.size === 2 ? {...gap(), z: bxw.z, ox: bxw.x, oy: bxw.y, two: true} : {sx: e.clientX, sy: e.clientY, ox: bxw.x, oy: bxw.y, moved: false}; });
  v.addEventListener('pointermove', e => { e.stopPropagation(); if (!bxw || !P.has(e.pointerId) || !g) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (g.two && P.size === 2){ const n = gap(), z = Math.max(1, Math.min(10, g.z * n.d / g.d)), k = z / g.z; bxw.z = z; bxw.x = z === 1 ? 0 : n.x - (g.x - g.ox) * k; bxw.y = z === 1 ? 0 : n.y - (g.y - g.oy) * k; set(); }
    else if (!g.two){ const dx = e.clientX - g.sx, dy = e.clientY - g.sy; if (Math.abs(dx) + Math.abs(dy) > 8) g.moved = true; if (bxw.z > 1){ bxw.x = g.ox + dx; bxw.y = g.oy + dy; } else bxw.x = dx; set(); } });
  for (const t of ['pointerup', 'pointercancel']) v.addEventListener(t, e => { e.stopPropagation(); if (!P.delete(e.pointerId) || !bxw || !g) return; const h = g; if (P.size){ g = null; return; } g = null; if (h.two) return;
    if (bxw.z === 1){ const dx = e.clientX - h.sx; if (t === 'pointerup' && Math.abs(dx) > 60 && bxw.list.length > 1){ const d = dx < 0 ? 1 : -1; bxw.n = (bxw.n + d + bxw.list.length) % bxw.list.length; return bxImg(d); } bxw.x = 0; set(); }
    if (!h.moved && t === 'pointerup'){ const now = performance.now(); if (now - tapAt < 300){ tapAt = 0; bxw.z = bxw.z > 1 ? 1 : 2.5; bxw.x = bxw.z > 1 ? -(e.clientX - innerWidth / 2) * 1.5 : 0; bxw.y = bxw.z > 1 ? -(e.clientY - innerHeight / 2) * 1.5 : 0; set(); } else tapAt = now; } });
  v.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-bi]')) bxShut(); }); }
bxReady = true;

(async () => {
  try{ const s = SA ? JSON.parse(SA.state()) : null; if (s) SA_state(s); }catch{}
  paintAmbient();
  if (SA){ try{ const I = JSON.parse(SA.info()); SA_insets(I.insetTop || 24, I.insetBottom || 16); if (!I.configured) tab = 'set'; }catch{} }
  // the first screen comes up softly out of the plain colour the app starts with
  try{ render(); }finally{ document.body.classList.remove('boot'); for (const e of [$('#app'), $('#amb')]) e.animate([{opacity: 0}, {opacity: 1}], {duration: 180, easing: 'cubic-bezier(.2,.7,.3,1)'}); }
  await loadLocal();
  await loadKept();
  await loadLibrary();
})();


