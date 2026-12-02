'use strict';
/* SOUND ARCHIVE — phone player screen. Talks to the phone through window.SA (see Web.java), and to the PC through /pc/… */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const SA = window.SA;

/* ---------- icons ---------- */
const P = {
  home: '<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  folder: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.5l2 2H19a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
  list: '<path d="M4 6.5h11M4 11.5h11M4 16.5h7"/><circle cx="18" cy="16.5" r="2.2"/><path d="M20.2 16.5V7"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  rank: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0z"/>',
  dig: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  shuffle: '<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h2a4 4 0 0 0 3.3-1.7l5.4-7.6A4 4 0 0 1 16 7h6M2 6h2a4 4 0 0 1 3.3 1.7l.4.5M22 18h-6a4 4 0 0 1-3.3-1.8l-.4-.4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z"/>',
  next: '<path d="M5 5v14l10-7zM18 5v14"/>',
  prev: '<path d="M19 5v14L9 12zM6 5v14"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  note: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  cloud: '<path d="M17.5 19H8a5 5 0 1 1 1.2-9.86A6 6 0 0 1 20.5 11a4 4 0 0 1-3 8z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  queue: '<path d="M4 6h16M4 12h10M4 18h10"/><path d="m17 14 4 3-4 3z"/>',
  lyrics: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  album: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  star: '<path d="M11.5 2.9a.55.55 0 0 1 1 0l2.3 4.6a2 2 0 0 0 1.5 1.1l5.1.8a.55.55 0 0 1 .3.95l-3.7 3.6a2 2 0 0 0-.6 1.8l.9 5.1a.55.55 0 0 1-.8.6l-4.6-2.4a2 2 0 0 0-1.8 0l-4.6 2.4a.55.55 0 0 1-.8-.6l.9-5.1a2 2 0 0 0-.6-1.8L1.8 10.4a.55.55 0 0 1 .3-.95l5.1-.8a2 2 0 0 0 1.5-1.1z"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${P[n]}</svg>`;
const FILL = new Set(['play', 'pause', 'next', 'prev']);
const icf = n => ic(n, FILL.has(n) ? 'f' : '');

/* ---------- small helpers ---------- */
const pref = (k, d) => { try{ const v = SA ? SA.get(k) : localStorage.getItem('sa.' + k); return v == null ? d : JSON.parse(v); }catch{ return d; } };
const setPref = (k, v) => { try{ const s = JSON.stringify(v); SA ? SA.set(k, s) : localStorage.setItem('sa.' + k, s); }catch{} };
const dayKey = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const fmt = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const norm = s => String(s || '').toLowerCase().normalize('NFKC').replace(/[\s\-_.·,'"!?()\[\]【】「」『』~〜]/g, '');
let toastT = 0;
function toast(msg, ms = 2600){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }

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
window.SA_insets = (top, bottom) => { const r = document.documentElement.style; r.setProperty('--st', Math.max(top, 8) + 'px'); r.setProperty('--sb', Math.max(bottom, 6) + 'px'); };
function info(){ try{ return SA ? JSON.parse(SA.info()) : {configured: true, host: 'test', pc: 'TEST-PC', version: 0, pa: false, storage: true, notif: true, metered: false, wifiOnly: true, warnData: true, autoSync: false, pending: 0}; }catch{ return {}; } }

/* ---------- the library ---------- */
let lib = null, libFrom = '', libWhy = '', tracks = new Map(), albumsByKey = new Map(), tree = null, local = new Set(), libLoading = false;
const coverUrl = a => a ? `/cover?k=${encodeURIComponent(a.k)}&v=${encodeURIComponent(a.cv || '')}` : '';
const cvHtml = (a, cls = '') => `<span class="cv ${cls}">${a ? `<img src="${coverUrl(a)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<span class="ph">${ic('album')}</span></span>`;
const fileTitle = k => k.slice(k.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '').replace(/^\s*(\d{1,2}[-.]\s*)?\d{1,3}\s*[.\-_)]?\s+/, '');

function buildLib(j){
  lib = j; tracks = new Map(); albumsByKey = new Map();
  for (const a of lib.albums){
    a.path = a.k ? a.k.split('/') : [];
    a.tracks = a.f.map(([k, t, ar, no, disc, dur]) => ({k, t: t || fileTitle(k), ar: ar || a.ar, no, disc, dur, a}));
    a.tracks.forEach(t => tracks.set(t.k, t));
    albumsByKey.set(a.k, a);
  }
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
let exSet = new Set();

let pendingOps = [];
function applyOp(o){
  if (o.t === 'rate'){ const bag = o.a ? lib.ra : lib.rt; if (o.v) bag[o.k] = o.v; else delete bag[o.k]; }
  else if (o.t === 'play'){ const d = lib.days[o.day] ||= {}; d[o.k] = (d[o.k] || 0) + (o.n || 1); lib.total[o.k] = (lib.total[o.k] || 0) + (o.n || 1); }
  else if (o.t === 'listAdd'){ const l = lib.lists.find(x => x.id === o.id); if (l) for (const k of o.keys) if (!l.items.includes(k)) l.items.push(k); }
  else if (o.t === 'listNew'){ if (!lib.lists.some(x => x.tmp === o.tmp)) lib.lists.push({id: 'tmp:' + o.tmp, tmp: o.tmp, name: o.name, items: [...o.keys]}); }
}
function applyPending(){ exSet = new Set(lib.ex || []); for (const o of pendingOps) applyOp(o); }
async function loadPending(){ try{ pendingOps = SA ? JSON.parse(await run('pending')) : []; }catch{ pendingOps = []; } }
async function loadLocal(){ try{ local = new Set(SA ? JSON.parse(await run('local')) : []); }catch{ local = new Set(); } }

async function loadLibrary(quiet){
  if (libLoading) return; libLoading = true;
  try{
    const r = await fetch('/pc/library');
    const j = await r.json();
    if (!r.ok){ libFrom = 'none'; libWhy = j.error || '보관함을 불러오지 못했어요'; }
    else {
      libFrom = r.headers.get('X-From') || 'pc'; libWhy = decodeURIComponent(r.headers.get('X-Why') || '');
      await loadPending(); buildLib(j);
      if (libFrom === 'pc' && j.tagsLeft > 0) setTimeout(() => loadLibrary(true), 6000);   // the PC is still reading tags: ask again soon
    }
  }catch(e){ libFrom = 'none'; libWhy = e.message; }
  libLoading = false;
  if (!quiet || lib) render();
}

// a change on the phone: shown at once, sent to the PC (kept until it arrives)
function op(o){
  o.at = Date.now(); pendingOps.push(o); if (lib) applyOp(o);
  if (SA) run('ops', [o]).catch(() => {});
}
function rate(k, v, album){ op({t: 'rate', k, v, a: album ? 1 : 0}); }

/* ---------- stars ---------- */
const starRow = () => `<span class="row">${ic('star').repeat(5)}</span>`;
const starHtml = (v, cls, key) => `<span class="stars ${cls || ''}${key ? ' live' : ''}"${key ? ` data-rate="${esc(key)}"` : ''}>${starRow()}<span class="fill" style="width:${v / 5 * 100}%">${starRow()}</span></span>`;
// tap a star: whole or half (left side); tapping the same value again clears it
document.addEventListener('click', e => {
  const s = e.target.closest('.stars.live'); if (!s) return;
  e.stopPropagation(); e.preventDefault();
  const [kind, k] = [s.dataset.rate[0], s.dataset.rate.slice(2)];
  const row = s.querySelector('.row').getBoundingClientRect();
  let v = Math.min(5, Math.max(.5, Math.ceil((e.clientX - row.left) / row.width * 10) / 2));
  const cur = kind === 'a' ? albumRating(k) : rating(k);
  if (v === cur) v = 0;
  rate(k, v, kind === 'a');
  s.querySelector('.fill').style.width = v / 5 * 100 + '%';
  if (kind === 't' && today && k === today.k) setTimeout(render, 300);
}, true);

/* ---------- navigation: four tabs, each with its own stack of screens ---------- */
const stacks = {home: [{v: 'home'}], lib: [{v: 'lib'}], lists: [{v: 'lists'}], set: [{v: 'set'}]};
let tab = 'home';
const here = () => stacks[tab][stacks[tab].length - 1];
function go(view){ here().y = scrollY; stacks[tab].push(view); render(); scrollTo(0, 0); }
function goTab(t){
  if (npOpen) closeNp();
  if (t === tab){ if (stacks[t].length > 1){ stacks[t].length = 1; render(); } scrollTo({top: 0, behavior: 'smooth'}); return; }
  here().y = scrollY; tab = t; render(); scrollTo(0, here().y || 0);
}
function back(){
  if (!$('#sheet').hidden){ closeSheet(); return true; }
  if (npOpen){ closeNp(); return true; }
  if (stacks[tab].length > 1){ stacks[tab].pop(); render(); scrollTo(0, here().y || 0); return true; }
  if (tab !== 'home'){ goTab('home'); return true; }
  return false;
}
window.SA_back = back;
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
const TAB_IC = {home: 'home', lib: 'folder', lists: 'list', set: 'gear'};
document.querySelectorAll('#tabs [data-tab]').forEach(b => b.innerHTML = ic(TAB_IC[b.dataset.tab]));
function paintTabs(){ document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab && !npOpen)); }

function render(){
  paintTabs();
  const v = here(), el = $('#view');
  const fn = VIEWS[v.v] || VIEWS.home;
  el.innerHTML = fn(v);
  el.querySelectorAll('[data-autofocus]').forEach(x => setTimeout(() => x.focus(), 50));
  if (v.v === 'album') needTags(v.k);
}
const headBig = (icon, title, sub) => `<div class="big"><span class="tile">${ic(icon)}</span><h1 class="one">${esc(title)}</h1></div>`;
const backLink = label => `<button class="back" data-act="back">${ic('back')}<span class="one">${esc(label)}</span></button>`;
const noLib = () => {
  if ((libLoading || !libFrom) && !lib) return '<div class="spin"></div>';
  if (!info().configured) return `<p class="empty">PC와 아직 연결되지 않았어요.<br>설정에서 PC 주소와 연결 코드를 넣어 주세요.<br><br><button class="btn p" data-act="tab:set">설정 열기</button></p>`;
  return `<p class="empty">${esc(libWhy || 'PC에 연결할 수 없어요.')}<br><br><button class="btn" data-act="reload">다시 시도</button></p>`;
};
const offlineNote = () => libFrom === 'cache' ? `<div class="offline">PC에 연결되지 않아 마지막으로 받은 목록을 보여 줘요. 폰에 받은 곡만 들을 수 있어요.</div>` : '';

/* ---------- home ---------- */
let today = null;
function weekCounts(days){
  const out = new Map(), from = dayKey(new Date(Date.now() - (days - 1) * 86400000));
  for (const [d, m] of Object.entries(lib.days || {})){ if (d < from) continue; for (const [k, n] of Object.entries(m)) if (tracks.has(k)) out.set(k, (out.get(k) || 0) + n); }
  return out;
}
function recentAlbums(){
  const seen = new Map();
  for (const d of Object.keys(lib.days || {}).sort().reverse()){
    for (const [k] of Object.entries(lib.days[d]).sort((x, y) => y[1] - x[1])){ const t = tracks.get(k); if (t && !seen.has(t.a)) seen.set(t.a, d); }
    if (seen.size >= 14) break;
  }
  const st = lastState?.item; if (st && albumsByKey.get(st.ak) && !seen.has(albumsByKey.get(st.ak))) return [[albumsByKey.get(st.ak), dayKey()], ...seen].slice(0, 14);
  return [...seen];
}
function agoText(day){
  const d = Math.round((new Date(dayKey() + 'T00:00') - new Date(day + 'T00:00')) / 86400000);
  return d <= 0 ? '오늘' : d === 1 ? '어제' : d < 7 ? d + '일 전' : d < 14 ? '지난주' : Math.floor(d / 7) + '주 전';
}
const VIEWS = {};
VIEWS.home = () => {
  let h = headBig('home', '홈') + `<div class="acts"><button data-act="rank" aria-label="순위">${ic('rank')}</button><button data-act="dig" aria-label="디깅">${ic('dig')}</button><button data-act="search" aria-label="검색">${ic('search')}</button></div>`;
  if (!lib) return h + noLib();
  h += offlineNote();
  today = lib.today && tracks.get(lib.today) || null;
  if (today){ const v = rating(today.k), done = v > 0;
    h += `<div class="today${done ? ' done' : ''}" data-play="${esc(today.k)}" data-ctx="album">${cvHtml(today.a)}<div class="tx"><div class="k">${done ? '오늘의 곡 · 평가 완료' : '오늘의 곡'}</div><b class="one">${esc(today.t)}</b><span class="s one">${esc(today.ar || today.a.t)}</span></div>${starHtml(v, 's-mid', 't:' + today.k)}</div>`; }
  const rec = recentAlbums();
  if (rec.length) h += `<div class="sec"><b>최근 들은 앨범</b><button class="lk" data-act="tab:lib">전체</button></div><div class="car">${rec.map(([a, d]) => `<button class="card" data-album="${esc(a.k)}">${cvHtml(a)}<b class="one">${esc(a.t)}</b><span class="one">${esc(a.ar || agoText(d))}</span></button>`).join('')}</div>`;
  const wk = [...weekCounts(7)].sort((x, y) => y[1] - x[1]).slice(0, 5);
  h += `<div class="sec"><b>이번 주 많이 들은 곡</b><button class="lk" data-act="rank">순위</button></div>`;
  h += wk.length ? `<div class="rows">${wk.map(([k, n]) => { const t = tracks.get(k); return `<button class="row${nowKey() === k ? ' now' : ''}" data-play="${esc(k)}" data-ctx="album">${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.t].filter(Boolean).join(' - '))}</span></p><span class="end">${n}회</span></button>`; }).join('')}</div>`
    : `<p class="empty" style="padding:16px">이번 주에 들은 곡이 아직 없어요.</p>`;
  return h;
};

/* ---------- library ---------- */
VIEWS.lib = v => {
  const mode = v.mode || pref('libMode', 'folders');
  let h = headBig('folder', '보관함') + `<div class="acts"><button data-act="shuffleAll" aria-label="전체 셔플">${ic('shuffle')}</button><button data-act="search" aria-label="검색">${ic('search')}</button></div>`;
  if (!lib) return h + noLib();
  h += offlineNote();
  h += `<div class="chips">${[['folders', '폴더'], ['albums', '모든 앨범'], ['phone', '폰에 있는']].map(([m, l]) => `<button data-mode="${m}" class="${m === mode ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (mode === 'folders') h += folderRows(tree, true);
  else if (mode === 'albums') h += albumGrid(lib.albums.filter(a => !a.l).sort((x, y) => x.t.localeCompare(y.t, 'ko')));
  else { const list = lib.albums.filter(a => a.tracks.some(t => local.has(t.k)));
    h += list.length ? albumGrid(list) : `<p class="empty">폰에 받은 곡이 아직 없어요.<br>앨범을 열고 「폰에 받기」를 누르면 받아져요.</p>`; }
  return h;
};
function folderInfo(n){ const as = allAlbums(n), nt = as.reduce((s, a) => s + a.tracks.length, 0), dur = as.reduce((s, a) => s + a.tracks.reduce((x, t) => x + (t.dur || 0), 0), 0); return {as, nt, dur}; }
function folderRows(n, withAlbums){
  // albums sitting right in this folder show as rows too (a folder per album, as on the PC's left side)
  const own = withAlbums ? n.albums.map(a => ({name: a.t, path: a.path, kids: new Map(), albums: [a]})) : [];
  const kids = [...n.kids.values(), ...own].sort((x, y) => x.name.localeCompare(y.name, 'ko'));
  const rows = kids.map(c => { const {as, nt, dur} = folderInfo(c), single = !c.kids.size && c.albums.length === 1 && !c.loose;
    const onPhone = as.some(a => a.tracks.some(t => local.has(t.k)));
    return `<button class="row" ${single ? `data-album="${esc(c.albums[0].k)}"` : `data-folder="${esc(c.path.join('/'))}"`}>${cvHtml(nodeCover(c), 'lg')}<p><b class="one">${esc(c.name)}</b><span class="one">${single ? esc(c.albums[0].ar || '앨범') : `앨범 ${as.filter(a => !a.l).length}장`}</span><small>${ic('note')}${nt}${dur ? ' | ' + fmt(dur) : ''}</small></p><span class="end">${onPhone ? `<span class="dl">${ic('phone')}</span>` : ic(single ? 'album' : 'folder')}</span></button>`; });
  return `<div class="rows">${rows.join('')}</div>`;
}
function albumGrid(list){
  return `<div class="grid">${list.map(a => { const have = a.tracks.filter(t => local.has(t.k)).length;
    return `<button class="card" data-album="${esc(a.k)}">${cvHtml(a).replace('</span></span>', `</span>${have ? `<span class="badge">${ic('phone')}</span>` : ''}</span>`)}<b class="one">${esc(a.l ? a.t + ' 개별곡' : a.t)}</b><span class="one">${esc(a.ar || (a.path.length > 1 ? a.path[a.path.length - 2] : ''))}</span></button>`; }).join('')}</div>`;
}
VIEWS.folder = v => {
  const n = lib && nodeAt(v.path);
  if (!n) return backLink('보관함') + noLib();
  const up = v.path.length > 1 ? v.path[v.path.length - 2] : '보관함';
  let h = backLink(up) + headBig('folder', n.name) + `<div class="acts"><button data-act="shuffleFolder" aria-label="이 폴더 셔플">${ic('shuffle')}</button><button data-act="playFolder" aria-label="이 폴더 재생">${icf('play')}</button><button data-act="search" aria-label="검색">${ic('search')}</button></div>`;
  const sub = [...n.kids.values()].filter(c => c.kids.size || c.albums.length !== 1 || c.loose);
  const direct = [...n.albums, ...[...n.kids.values()].filter(c => !c.kids.size && c.albums.length === 1 && !c.loose).map(c => c.albums[0])].sort((x, y) => x.t.localeCompare(y.t, 'ko'));
  if (sub.length){ const fake = {kids: new Map(sub.map(c => [c.name, c]))}; h += folderRows(fake); }
  if (direct.length) h += (sub.length ? `<div class="sec"><b>앨범</b><small>${direct.length}장</small></div>` : '') + albumGrid(direct);
  if (n.loose) h += `<div class="sec"><b>개별곡</b><small>${n.loose.tracks.length}곡</small></div>` + trackList(n.loose, false);
  return h;
};

/* ---------- album ---------- */
const tagWait = new Set();
async function needTags(k){
  const a = albumsByKey.get(k); if (!a || a.tg || tagWait.has(k) || libFrom !== 'pc') return;
  tagWait.add(k);
  try{ const r = await fetch('/pc/album?k=' + encodeURIComponent(k)); if (r.ok){ const j = await r.json();
    a.ar = j.ar; a.y = j.y; a.tg = 1; a.f = j.f;
    a.tracks.forEach(t => tracks.delete(t.k));
    a.tracks = a.f.map(([tk, t, ar, no, disc, dur]) => ({k: tk, t: t || fileTitle(tk), ar: ar || a.ar, no, disc, dur, a})); a.tracks.forEach(t => tracks.set(t.k, t));
    if (here().v === 'album' && here().k === k){ const y = scrollY; render(); scrollTo(0, y); } } }catch{}
  tagWait.delete(k);
}
function trackList(a, withDisc = true){
  const discs = new Set(a.tracks.map(t => t.disc || 1)).size > 1;
  let lastDisc = null;
  return `<div class="tracks">${a.tracks.map((t, i) => { let pre = '';
    if (withDisc && discs && t.disc !== lastDisc){ lastDisc = t.disc; pre = `<div class="disc">DISC ${t.disc}</div>`; }
    const ex = isEx(t.k);
    return pre + `<button class="tr${nowKey() === t.k ? ' now' : ''}" data-play="${esc(t.k)}" data-ctx="album" data-long="track">
      <em>${t.no ? String(t.no).padStart(2, '0') : String(i + 1).padStart(2, '0')}</em><p><b class="one">${esc(t.t)}</b>${t.ar && t.ar !== a.ar ? `<span class="one">${esc(t.ar)}</span>` : ''}</p>
      ${local.has(t.k) ? `<span class="d">${ic('phone')}</span>` : ''}${ex ? '' : starHtml(rating(t.k), 's-sm', 't:' + t.k)}<span class="du">${fmt(t.dur) === '0:00' ? '' : fmt(t.dur)}</span></button>`; }).join('')}</div>`;
}
VIEWS.album = v => {
  const a = lib && albumsByKey.get(v.k);
  if (!a) return backLink('뒤로') + noLib();
  const dur = a.tracks.reduce((s, t) => s + (t.dur || 0), 0), have = a.tracks.filter(t => local.has(t.k)).length, ext = (/\.([^.]+)$/.exec(a.tracks[0]?.k || '') || [])[1];
  const rated = a.tracks.map(t => rating(t.k)).filter(Boolean), avg = rated.length ? rated.reduce((s, x) => s + x, 0) / rated.length : 0;
  const upName = a.path.length > 1 ? a.path[a.path.length - 2] : '보관함';
  return backLink(stacks[tab].length > 1 ? upName : '뒤로') + `<div class="alb"><div class="glow" style="background-image:url('${coverUrl(a)}')"></div>${cvHtml(a)}
    <h2>${esc(a.l ? a.t + ' 개별곡' : a.t)}</h2><div class="meta">${esc([a.ar, a.y, a.tracks.length + '곡', dur >= 60 ? Math.round(dur / 60) + '분' : '', ext ? ext.toUpperCase() : ''].filter(Boolean).join(' · '))}</div>
    ${a.l ? '' : `<div>${starHtml(albumRating(a.k), 's-mid', 'a:' + a.k)}${avg ? `<div class="meta" style="margin-top:2px">곡 평균 ${avg.toFixed(1)}</div>` : ''}</div>`}
    <div class="btns"><button class="btn p" data-act="playAlbum">${icf('play')}재생</button><button class="btn" data-act="shuffleAlbum">${ic('shuffle')}셔플</button><button class="btn" data-act="queueAlbum">${ic('queue')}큐</button>
    ${have === a.tracks.length ? `<button class="btn" data-act="delAlbum">${ic('phone')}폰에 있음</button>` : `<button class="btn" data-act="getAlbum">${ic('save')}${have ? `나머지 ${a.tracks.length - have}곡 받기` : '폰에 받기'}</button>`}</div></div>`
    + trackList(a);
};

/* ---------- search ---------- */
VIEWS.search = v => {
  let h = backLink('뒤로') + `<div class="sbox">${ic('search')}<input id="q" type="search" placeholder="앨범, 곡, 아티스트" value="${esc(v.q || '')}" data-autofocus enterkeyhint="search"></div><div id="sres">${searchHtml(v.q || '')}</div>`;
  return h;
};
function searchHtml(q){
  if (!lib) return noLib();
  const n = norm(q); if (!n) return `<p class="empty">찾을 말을 넣어 주세요.</p>`;
  const as = lib.albums.filter(a => norm(a.k).includes(n) || norm(a.t).includes(n) || norm(a.ar).includes(n)).slice(0, 30);
  const ts = []; for (const t of tracks.values()){ if (norm(t.t).includes(n) || norm(t.ar).includes(n)) ts.push(t); if (ts.length >= 60) break; }
  if (!as.length && !ts.length) return `<p class="empty">「${esc(q)}」에 맞는 게 없어요.</p>`;
  return (as.length ? `<div class="sec"><b>앨범</b><small>${as.length}</small></div><div class="rows">${as.map(a => `<button class="row" data-album="${esc(a.k)}">${cvHtml(a)}<p><b class="one">${esc(a.t)}</b><span class="one">${esc(a.ar || a.path.slice(0, -1).join(' / '))}</span></p></button>`).join('')}</div>` : '')
    + (ts.length ? `<div class="sec"><b>곡</b><small>${ts.length}${ts.length >= 60 ? '+' : ''}</small></div><div class="rows">${ts.map(t => `<button class="row${nowKey() === t.k ? ' now' : ''}" data-play="${esc(t.k)}" data-ctx="album" data-long="track">${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.t].filter(Boolean).join(' - '))}</span></p></button>`).join('')}</div>` : '');
}
document.addEventListener('input', e => { if (e.target.id === 'q'){ here().q = e.target.value; $('#sres').innerHTML = searchHtml(e.target.value); } });

/* ---------- ranking ---------- */
VIEWS.rank = v => {
  const per = v.per || 'week';
  let h = backLink('홈') + headBig('rank', '순위') + `<div class="chips">${[['week', '이번 주'], ['month', '이번 달'], ['all', '전체'], ['stars', '별점']].map(([p, l]) => `<button data-per="${p}" class="${p === per ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (!lib) return h + noLib();
  let list;
  if (per === 'stars') list = Object.entries(lib.rt).filter(([k]) => tracks.has(k)).sort((x, y) => y[1] - x[1] || (lib.total[y[0]] || 0) - (lib.total[x[0]] || 0)).slice(0, 100);
  else list = [...(per === 'all' ? new Map(Object.entries(lib.total).filter(([k]) => tracks.has(k))) : weekCounts(per === 'week' ? 7 : 30))].sort((x, y) => y[1] - x[1]).slice(0, 100);
  if (!list.length) return h + `<p class="empty">${per === 'stars' ? '별점을 매긴 곡이 아직 없어요.' : '이 기간에 들은 곡이 없어요.'}</p>`;
  return h + `<div class="rows">${list.map(([k, n], x) => { const t = tracks.get(k);
    return `<button class="row${nowKey() === k ? ' now' : ''}" data-play="${esc(k)}" data-ctx="rank" data-long="track"><span class="rk">${x + 1}</span>${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.t].filter(Boolean).join(' - '))}</span></p><span class="end">${per === 'stars' ? starHtml(n, 's-sm') : n + '회'}</span></button>`; }).join('')}</div>`;
};

/* ---------- playlists ---------- */
VIEWS.lists = () => {
  let h = headBig('list', '재생목록') + `<div class="acts"><button data-act="newList" aria-label="새 재생목록">${ic('plus')}</button></div>`;
  const q = queueNow();
  h += `<div class="rows"><button class="row" data-act="queue"><span class="cv lg" style="display:grid;place-items:center;color:var(--acc)">${ic('queue')}</span><p><b>지금 재생 큐</b><span>${q.items.length}곡</span></p></button>`;
  if (!lib) return h + '</div>' + noLib();
  h += lib.lists.map(l => { const first = l.items.map(k => tracks.get(k)).find(Boolean); const dur = l.items.reduce((s, k) => s + (tracks.get(k)?.dur || 0), 0);
    return `<button class="row" data-list="${esc(l.id)}">${cvHtml(first?.a, 'lg')}<p><b class="one">${esc(l.name)}</b><span>${l.items.length}곡</span>${dur ? `<small>${ic('note')}${fmt(dur)}</small>` : ''}</p></button>`; }).join('') + '</div>';
  if (!lib.lists.length) h += `<p class="empty">PC에서 만든 재생목록이 여기 나와요.</p>`;
  return h;
};
VIEWS.list = v => {
  const l = lib?.lists.find(x => x.id === v.id);
  if (!l) return backLink('재생목록') + noLib();
  const ts = l.items.map(k => tracks.get(k)).filter(Boolean);
  return backLink('재생목록') + headBig('list', l.name) + `<div class="acts"><button data-act="playList" aria-label="재생">${icf('play')}</button><button data-act="shuffleList" aria-label="셔플">${ic('shuffle')}</button><span class="tx" style="color:var(--muted);font-size:13px">${ts.length}곡</span></div>`
    + `<div class="rows">${ts.map(t => `<button class="row${nowKey() === t.k ? ' now' : ''}" data-play="${esc(t.k)}" data-ctx="list" data-long="track">${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.t].filter(Boolean).join(' - '))}</span></p>${local.has(t.k) ? `<span class="end dl">${ic('phone')}</span>` : ''}</button>`).join('')}</div>`;
};

/* ---------- songs on the phone ---------- */
VIEWS.phone = () => {
  let h = backLink('설정') + headBig('phone', '폰에 받은 음악');
  if (!lib) return h + noLib();
  const list = lib.albums.filter(a => a.tracks.some(t => local.has(t.k)));
  const n = list.reduce((s, a) => s + a.tracks.filter(t => local.has(t.k)).length, 0);
  h += `<p class="empty" style="padding:4px 18px 12px;text-align:left">${n}곡 · 앨범 ${list.length}개 · 폰의 Music 폴더에 PC와 같은 폴더로 들어 있어요.</p>`;
  return h + (list.length ? `<div class="rows">${list.map(a => { const have = a.tracks.filter(t => local.has(t.k)).length;
    return `<div class="row">${cvHtml(a)}<p data-album="${esc(a.k)}"><b class="one">${esc(a.t)}</b><span class="one">${have}/${a.tracks.length}곡${a.ar ? ' · ' + esc(a.ar) : ''}</span></p><button class="ib" style="color:var(--muted)" data-del="${esc(a.k)}" aria-label="폰에서 지우기">${ic('trash')}</button></div>`; }).join('')}</div>` : '');
};

/* ---------- settings ---------- */
let setForm = false, setMsg = '', upd = null, updBusy = '';
VIEWS.set = () => {
  const I = info();
  let h = headBig('gear', '설정') + '<div class="set">';
  if (I.syncWaiting || syncPlan?.conflicts?.length) h += `<div class="alert"><b>고를 것이 있어요</b><span>폰과 PC에서 다르게 바꾼 별점이 있어요. 어느 쪽을 남길지 골라야 자동 동기화가 이어져요.</span><button class="btn p" data-act="syncNow">지금 고르기</button></div>`;
  h += `<div class="h">PC 연결</div><div class="card">`;
  if (setForm || !I.configured) h += `<div class="form"><label>PC 주소 (PC의 「폰 연결」에 나오는 100.으로 시작하는 주소)</label><input id="f-host" inputmode="decimal" placeholder="100.x.x.x" value="${esc(I.host || '')}">
      <label>연결 코드 (6자리)</label><input id="f-code" inputmode="numeric" maxlength="7" placeholder="123 456" value="${esc(I.code || '')}">
      ${setMsg ? `<div class="msg">${esc(setMsg)}</div>` : ''}<div style="display:flex;gap:8px"><button class="btn p" data-act="savePc" style="flex:1;justify-content:center">연결</button>${I.configured ? '<button class="btn" data-act="cancelPc">취소</button>' : ''}</div></div>`;
  else h += `<div class="r"><span class="dot ${libFrom === 'pc' ? 'ok' : 'bad'}"></span><p><b>${esc(I.pc || 'PC')}</b><span>${esc(I.host)}${libFrom === 'pc' ? ' · 연결됨' : ' · 연결 안 됨'}${I.pending ? ` · 보낼 변경 ${I.pending}개` : ''}</span></p><button class="lk" data-act="editPc">바꾸기</button></div>
      <button class="r" data-act="reload"><p><b>보관함 새로 받기</b><span>${lib ? `앨범 ${lib.albums.length}장 · ${tracks.size}곡` : '아직 없음'}</span></p><em>›</em></button>`;
  h += `</div><div class="h">Poweramp 동기화</div><div class="card">`;
  if (!I.pa) h += `<div class="r"><p><b>Poweramp가 없어요</b><span>Poweramp를 설치하면 별점·들은 횟수·재생목록을 맞춰요.</span></p></div>`;
  else h += `<button class="r" data-flag="autoSync"><p><b>자동으로 동기화하기</b><span>앱을 열 때 · 와이파이에서 3시간마다</span></p><span class="tg${I.autoSync ? ' on' : ''}"></span></button>
      <div class="r"><p><b>마지막 동기화</b><span>${I.lastSync ? esc(whenText(I.lastSync) + ' · ' + (I.lastSyncText || '')) : '아직 없음'}</span></p></div>
      <div class="r"><button class="btn p w" data-act="syncNow"${syncBusy ? ' disabled' : ''}>${syncBusy ? '동기화하는 중…' : '지금 동기화'}</button></div>`;
  h += `</div><div class="h">재생 · 받기</div><div class="card">
      <button class="r" data-flag="warnData"><p><b>데이터로 스트리밍할 때 알려 주기</b><span>FLAC은 한 곡에 30~40MB예요</span></p><span class="tg${I.warnData ? ' on' : ''}"></span></button>
      <button class="r" data-flag="wifiOnly"><p><b>와이파이에서만 받기</b></p><span class="tg${I.wifiOnly ? ' on' : ''}"></span></button>
      <button class="r" data-act="phoneView"><p><b>폰에 받은 음악</b><span>${local.size}곡 · Music 폴더</span></p><em>›</em></button></div>`;
  if (!I.storage || !I.notif){
    h += `<div class="h">권한</div><div class="card">`;
    if (!I.storage) h += `<button class="r" data-act="storagePerm"><p><b>모든 파일 접근 허용</b><span>폰에 받은 곡을 Music 폴더에 넣고 재생하려면 필요해요</span></p><em>허용</em></button>`;
    if (!I.notif) h += `<button class="r" data-act="notifPerm"><p><b>알림 허용</b><span>화면이 꺼져도 재생을 조절하는 알림에 필요해요</span></p><em>허용</em></button>`;
    h += `</div>`;
  }
  h += `<div class="h">앱</div><div class="card"><button class="r" data-act="update"><p><b>${upd ? `새 버전 ${upd.number} 설치` : '업데이트 확인'}</b><span>${updBusy || `지금 버전 ${I.version}`}</span></p><em>›</em></button></div>`;
  return h + '</div>';
};
function whenText(t){ const d = new Date(t), now = new Date(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; return dayKey(d) === dayKey(now) ? '오늘 ' + hm : `${d.getMonth() + 1}월 ${d.getDate()}일 ${hm}`; }

/* ---------- Poweramp sync ---------- */
let syncPlan = null, syncBusy = false, syncPick = {};
async function syncNow(){
  if (syncBusy) return; syncBusy = true; render();
  try{
    syncPlan = JSON.parse(await run('sync'));
    if (syncPlan.conflicts?.length){ syncBusy = false; syncPick = {}; render(); return conflictSheet(); }
    await syncFinish({});
  }catch(e){ toast(e.message, 4000); }
  syncBusy = false; render();
}
async function syncFinish(choices){
  syncBusy = true;
  try{ const r = JSON.parse(await run('syncFinish', choices)); syncPlan = null; const sm = r.summary || {};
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
let lastState = null, stateAt = 0, npOpen = false, npLyr = null, npLyrK = null, lyMode = pref('lyMode', false), dataOk = false;
const nowKey = () => lastState?.item?.k || null;
const itemOf = t => ({k: t.k, t: t.t, ar: t.ar || '', al: t.a.l ? '' : t.a.t, ak: t.a.k, cv: t.a.cv || '', d: t.dur || 0});
function queueNow(){ try{ return SA ? JSON.parse(SA.queue()) : {items: [], pos: -1}; }catch{ return {items: [], pos: -1}; } }

async function okToStream(list){
  if (!SA || dataOk) return true;
  const I = info(); if (!I.metered || !I.warnData) return true;
  if (list.every(t => local.has(t.k))) return true;
  return new Promise(res => {
    openSheet(`<h3>데이터로 스트리밍할까요?</h3><p class="txt">지금 와이파이가 아니에요. 폰에 없는 곡은 PC에서 받아 오며 재생해요. FLAC은 한 곡에 30~40MB예요.</p>
      <div class="acts2"><button class="btn" data-r="0">취소</button><button class="btn p" data-r="1">계속 듣기</button></div>`);
    $('#sheet').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; closeSheet(); if (b.dataset.r === '1') dataOk = true; res(b.dataset.r === '1'); };
  });
}
async function playList(list, start = 0, shuffle){
  if (!list.length) return;
  if (!(await okToStream(list.slice(start, start + 3)))) return;
  if (!SA){ toast('폰 앱 안에서만 재생돼요'); return; }
  if (shuffle != null) SA.cmd('shuffle', shuffle ? '1' : '0');
  SA.play(JSON.stringify(list.map(itemOf)), start, 0);
}
function playTrackIn(k, ctx){
  const t = tracks.get(k); if (!t) return;
  let list = t.a.tracks;
  if (ctx === 'list'){ const l = lib.lists.find(x => x.id === here().id); if (l) list = l.items.map(x => tracks.get(x)).filter(Boolean); }
  else if (ctx === 'rank'){ list = [...document.querySelectorAll('#view [data-play]')].map(e => tracks.get(e.dataset.play)).filter(Boolean); }
  if (nowKey() === k && lastState){ SA?.cmd('toggle'); return; }
  const shuf = lastState?.shuffle;
  playList(list, Math.max(0, list.indexOf(t)), shuf ? false : undefined);
}
function shuffled(list){ const a = [...list]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

window.SA_state = s => {
  const prevK = nowKey(), prevQv = lastState?.qv;
  lastState = s; stateAt = performance.now();
  paintMini(); if (npOpen) paintNp(prevK !== nowKey());
  if (prevK !== nowKey() && here().v === 'home' && !npOpen && lib){ const y = scrollY; render(); scrollTo(0, y); }
  else if (prevK !== nowKey()){ document.querySelectorAll('#view [data-play]').forEach(e => e.classList.toggle('now', e.dataset.play === nowKey())); }
  if (s.counted && s.counted !== countedSeen){ countedSeen = s.counted; if (lib){ applyOp({t: 'play', k: s.counted, day: dayKey()}); } }
  if (prevQv !== s.qv && !$('#sheet').hidden && $('#sheet .q')) queueSheet();
};
let countedSeen = null;
const posNow = () => { if (!lastState) return 0; const p = lastState.at + (lastState.playing ? performance.now() - stateAt : 0); return Math.min(p, lastState.dur || p) / 1000; };
function paintMini(){
  const s = lastState, it = s?.item;
  $('#mini').hidden = $('#mini-ln').hidden = !it;
  document.documentElement.style.setProperty('--dock', it ? '150px' : '66px');
  if (!it) return;
  const a = albumsByKey.get(it.ak);
  $('#mini-cv').innerHTML = `<img src="${coverUrl(a || {k: it.ak, cv: it.cv})}" alt="" onerror="this.remove()">`;
  $('#mini-t').textContent = it.t; $('#mini-s').textContent = [it.ar, it.al].filter(Boolean).join(' - ');
  $('#mini-pp').innerHTML = icf(s.playing || s.buffering ? 'pause' : 'play');
}
function tickUi(){
  if (lastState?.item){
    const p = posNow(), d = (lastState.dur || 0) / 1000;
    $('#mini-ln i').style.width = d ? Math.min(100, p / d * 100) + '%' : '0';
    if (npOpen && !seekDrag){ const f = d ? Math.min(1, p / d) : 0; const fl = $('#np .fl'), kn = $('#np .kn'); if (fl){ fl.style.width = f * 100 + '%'; kn.style.left = f * 100 + '%'; $('#np .tm').innerHTML = `<span>${fmt(p)}</span><span>${fmt(d)}</span>`; } lySync(); }
  }
  requestAnimationFrame(tickUi);
}
requestAnimationFrame(tickUi);
$('#mini-pp').onclick = e => { e.stopPropagation(); if (!lastState?.item) return; if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && SA?.cmd('toggle')); else SA?.cmd('toggle'); };
$('#mini').onclick = () => openNp();

/* full screen */
function openNp(){ if (!lastState?.item) return; npOpen = true; $('#app').classList.add('np-open'); paintNp(true); $('#np').classList.add('open'); $('#np').setAttribute('aria-hidden', 'false'); paintTabs(); }
function closeNp(){ npOpen = false; $('#app').classList.remove('np-open'); $('#np').classList.remove('open'); $('#np').setAttribute('aria-hidden', 'true'); paintTabs(); }
function paintNp(full){
  const s = lastState, it = s?.item; if (!it){ closeNp(); return; }
  const a = albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv}, onPhone = local.has(it.k);
  const rep = s.repeat || 'all';
  if (full || !$('#np .bar')){
    $('#np').innerHTML = `<div class="amb" style="background-image:url('${coverUrl(a)}')"></div>
      <div class="bar"><button class="ib" data-act="closeNp" aria-label="닫기">${ic('down')}</button><button class="t one" data-act="npAlbum">${esc(it.al || '')}</button><button class="ib" data-act="npMenu" aria-label="메뉴">${ic('more')}</button></div>
      <div class="stage" id="np-stage">${lyMode ? '<div class="ly" id="ly"></div>' : cvHtml(a)}</div>
      <h2 class="one" id="np-t"></h2><div class="sub one" id="np-s"></div>
      <div class="rate" id="np-rate"></div>
      <div class="seek" id="seek"><div class="tr2"></div><div class="fl"></div><div class="kn"></div></div><div class="tm"></div>
      <div class="ctl"><button class="side" data-act="shuffle" aria-label="셔플">${ic('shuffle')}</button><button data-act="prev" aria-label="이전 곡">${icf('prev')}</button><button class="pp" data-act="toggle" aria-label="재생"></button><button data-act="next" aria-label="다음 곡">${icf('next')}</button><button class="side rep" data-act="repeat" aria-label="반복">${ic('repeat')}<i></i></button></div>
      <div class="err" id="np-err"></div>
      <div class="foot"><button class="ib${lyMode ? ' on' : ''}" data-act="lyrics" aria-label="가사">${ic('lyrics')}</button><span class="src" id="np-src"></span><button class="ib" data-act="queue" aria-label="큐">${ic('queue')}</button></div>`;
    if (lyMode) loadLyrics(it.k);
  }
  $('#np-t').textContent = it.t; $('#np-s').textContent = [it.ar, it.al].filter(Boolean).join(' - ');
  $('#np-rate').innerHTML = isEx(it.k) ? '' : starHtml(rating(it.k), 's-big', 't:' + it.k);
  $('#np .pp').innerHTML = icf(s.playing || s.buffering ? 'pause' : 'play');
  $('#np [data-act=shuffle]').classList.toggle('on', !!s.shuffle);
  const rb = $('#np [data-act=repeat]'); rb.classList.toggle('on', rep !== 'off'); rb.querySelector('i').textContent = rep === 'one' ? '1' : '';
  $('#np-src').innerHTML = s.buffering ? '불러오는 중…' : onPhone ? ic('phone') + '폰에 있는 곡' : ic('cloud') + 'PC에서 스트리밍';
  $('#np-err').textContent = s.err || '';
}
// lyrics: synced lines follow the song; a tap on a line jumps there
async function loadLyrics(k){
  const box = $('#ly'); if (!box) return;
  if (npLyrK === k && npLyr){ drawLyrics(); return; }
  npLyrK = k; npLyr = null; box.innerHTML = '<div class="msg">가사를 찾는 중…</div>';
  try{ const r = await fetch('/pc/lyrics?k=' + encodeURIComponent(k)); let j = await r.json();
    if (j.kind === 'raw'){ const lines = parseLrc(j.text); j = lines.length > 1 ? {kind: 'synced', lines} : {kind: 'plain', text: j.text}; }
    if (npLyrK !== k) return; npLyr = j; drawLyrics(); }
  catch{ if (npLyrK === k){ npLyr = {kind: 'none'}; drawLyrics(); } }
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
let lyIdx = -1, lyHold = 0;
function drawLyrics(){
  const box = $('#ly'); if (!box) return; const r = npLyr; lyIdx = -1;
  if (!r || r.kind === 'none') box.innerHTML = `<div class="msg">${r?.offline ? 'PC에 연결되면 가사를 가져와요.' : '가사를 찾지 못했어요.'}</div>`;
  else if (r.kind === 'inst') box.innerHTML = '<div class="msg">연주곡이라 가사가 없어요.</div>';
  else if (r.kind === 'plain') box.innerHTML = `<div class="plain">${esc(r.text)}</div>`;
  else { box.innerHTML = '<div class="pad"></div>' + r.lines.map((l, n) => `<p data-n="${n}">${esc(l.x) || '♪'}</p>`).join('') + '<div class="pad"></div>'; lySync(true); }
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
$('#np').addEventListener('click', e => {
  const p = e.target.closest('#ly p[data-n]'); if (p && npLyr?.lines){ SA?.cmd('seek', String(Math.round((npLyr.lines[+p.dataset.n].t + (npLyr.off || 0)) * 1000))); lyHold = 0; if (!lastState.playing) SA?.cmd('play'); return; }
  if (e.target.closest('#np-stage .cv')){ lyMode = true; setPref('lyMode', true); paintNp(true); }
});
// seeking: drag along the bar
let seekDrag = null;
$('#np').addEventListener('pointerdown', e => {
  const s = e.target.closest('#seek'); if (!s || !lastState?.dur) return;
  s.setPointerCapture(e.pointerId); seekDrag = {s, f: 0};
  const at = ev => { const r = s.getBoundingClientRect(), f = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); seekDrag.f = f; $('#np .fl').style.width = f * 100 + '%'; $('#np .kn').style.left = f * 100 + '%'; $('#np .tm').firstElementChild.textContent = fmt(f * lastState.dur / 1000); };
  at(e);
  const mv = ev => at(ev), up = () => { s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up);
    const ms = Math.round(seekDrag.f * lastState.dur); SA?.cmd('seek', String(ms)); lastState.at = ms; stateAt = performance.now(); seekDrag = null; };
  s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});

/* ---------- sheets (menus at the bottom) ---------- */
function openSheet(html){ $('#sheet').innerHTML = '<div class="grab"></div>' + html; $('#sheet').hidden = $('#sheet-bg').hidden = false; $('#sheet').onclick = null; }
function closeSheet(){ $('#sheet').hidden = $('#sheet-bg').hidden = true; $('#sheet').innerHTML = ''; }
$('#sheet-bg').onclick = closeSheet;
function trackSheet(k){
  const t = tracks.get(k); if (!t) return;
  const has = local.has(k);
  openSheet(`<div class="hd">${cvHtml(t.a)}<p><b class="one">${esc(t.t)}</b><span class="one">${esc([t.ar, t.a.t].filter(Boolean).join(' - '))}</span></p></div>
    <button class="it" data-s="next">${ic('queue')}다음에 재생</button>
    <button class="it" data-s="end">${ic('plus')}큐 끝에 추가</button>
    <button class="it" data-s="list">${ic('list')}재생목록에 추가…</button>
    <button class="it" data-s="album">${ic('album')}앨범으로 가기</button>
    ${has ? `<button class="it" data-s="del">${ic('trash')}폰에서 지우기</button>` : `<button class="it" data-s="get">${ic('save')}폰에 받기</button>`}`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s; closeSheet();
    if (a === 'next' || a === 'end'){ if (!lastState?.item){ playList([t]); return; } SA?.cmd(a === 'next' ? 'addNext' : 'addEnd', JSON.stringify([itemOf(t)])); toast(a === 'next' ? '다음에 재생해요' : '큐 끝에 넣었어요'); }
    else if (a === 'list') listPick([k]);
    else if (a === 'album'){ if (npOpen) closeNp(); go({v: 'album', k: t.a.k}); }
    else if (a === 'get') download([k], t.t);
    else if (a === 'del') removeLocal([k]); };
}
function listPick(keys){
  openSheet(`<h3>재생목록에 추가 · ${keys.length}곡</h3>${lib.lists.map(l => `<button class="it" data-l="${esc(l.id)}">${ic('list')}${esc(l.name)}<small>${l.items.length}곡</small></button>`).join('')}<button class="it" data-l="">${ic('plus')}새 재생목록…</button>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; closeSheet();
    if (!b.dataset.l) return newList(keys);
    const l = lib.lists.find(x => x.id === b.dataset.l); if (!l) return;
    if (l.tmp){ toast('PC가 이 목록을 받은 뒤에 넣을 수 있어요'); return; }
    const fresh = keys.filter(k => !l.items.includes(k)); if (!fresh.length){ toast(`이미 「${l.name}」에 있어요`); return; }
    op({t: 'listAdd', id: l.id, keys: fresh}); toast(`「${l.name}」에 ${fresh.length}곡을 넣었어요`); };
}
function newList(keys = []){
  openSheet(`<h3>새 재생목록</h3><div class="form" style="padding-top:0"><input id="nl" placeholder="이름" maxlength="80"></div><div class="acts2"><button class="btn" data-n="0">취소</button><button class="btn p" data-n="1">만들기</button></div>`);
  setTimeout(() => $('#nl')?.focus(), 80);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const name = $('#nl').value.trim(); closeSheet();
    if (b.dataset.n !== '1' || !name) return;
    op({t: 'listNew', name, keys, tmp: Date.now().toString(36)}); toast(`「${name}」을 만들었어요`); if (here().v === 'lists') render(); };
}
function queueSheet(){
  const q = queueNow();
  if (!q.items.length){ openSheet(`<h3>지금 재생 큐</h3><p class="txt">비어 있어요. 앨범이나 곡을 누르면 채워져요.</p>`); return; }
  openSheet(`<h3>지금 재생 큐 · ${q.items.length}곡</h3><div class="q">${q.items.map((it, n) => `<div class="tr${n === q.pos ? ' now' : ''}" data-jump="${n}"><em>${n + 1}</em><p><b class="one">${esc(it.t)}</b><span class="one">${esc([it.ar, it.al].filter(Boolean).join(' - '))}</span></p>${n === q.pos ? '' : `<button class="x" data-rm="${n}" aria-label="빼기">${ic('x')}</button>`}</div>`).join('')}</div>`);
  $('#sheet').onclick = e => { const rm = e.target.closest('[data-rm]'); if (rm){ SA?.cmd('remove', rm.dataset.rm); setTimeout(queueSheet, 150); return; }
    const j = e.target.closest('[data-jump]'); if (j){ SA?.cmd('jump', j.dataset.jump); closeSheet(); } };
  requestAnimationFrame(() => { const now = $('#sheet .tr.now'); if (now) $('#sheet').scrollTop = now.offsetTop - 120; });
}

/* ---------- downloads ---------- */
let dlBusy = false;
async function download(keys, name){
  if (dlBusy){ toast('다른 곡을 받는 중이에요'); return; }
  const I = info(); if (!I.storage){ toast('설정에서 「모든 파일 접근」을 먼저 허용해 주세요', 3500); run('storagePerm').catch(() => {}); return; }
  dlBusy = true; $('#dl').hidden = false; $('#dl .t').textContent = `「${name}」 받을 준비 중…`; $('#dl .bar i').style.width = '0';
  try{ const r = JSON.parse(await run('download', {keys, name}));
    await loadLocal(); toast(r.stopped ? `멈췄어요 · ${r.got}곡 받음` : r.wanted ? `「${name}」 ${r.got}곡을 폰에 받았어요` : '이미 모두 폰에 있어요'); }
  catch(e){ toast(e.message, 4000); }
  dlBusy = false; $('#dl').hidden = true; render();
}
onEv('download', d => { $('#dl .t').textContent = `「${d.name}」 ${d.file}/${d.files} · ${(d.done / 1048576).toFixed(0)}/${(d.total / 1048576).toFixed(0)} MB`; $('#dl .bar i').style.width = (d.total ? d.done / d.total * 100 : 0) + '%'; });
$('#dl-stop').onclick = () => run('stopDownload').catch(() => {});
function removeLocal(keys, name){
  const n = keys.filter(k => local.has(k)).length; if (!n) return;
  openSheet(`<h3>폰에서 지울까요?</h3><p class="txt">${name ? `「${esc(name)}」의 ` : ''}${n}곡을 폰의 Music 폴더에서 지워요. PC에 있는 파일은 그대로예요. 지운 뒤에는 PC에서 스트리밍으로 들을 수 있어요.</p><div class="acts2"><button class="btn" data-d="0">취소</button><button class="btn p" data-d="1">지우기</button></div>`);
  $('#sheet').onclick = async e => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); if (b.dataset.d !== '1') return;
    try{ const got = await run('delete', keys.filter(k => local.has(k))); await loadLocal(); render(); toast(`${got}곡을 지웠어요`); }catch(err){ toast(err.message, 4000); } };
}

/* ---------- taps ---------- */
let longT = 0, longFired = false, longStart = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-long]'); if (!el) return;
  longFired = false; longStart = [e.clientX, e.clientY]; clearTimeout(longT);
  longT = setTimeout(() => { longFired = true; navigator.vibrate?.(12); trackSheet(el.dataset.play); }, 480);
});
document.addEventListener('pointermove', e => { if (longStart && Math.hypot(e.clientX - longStart[0], e.clientY - longStart[1]) > 10){ clearTimeout(longT); longStart = null; } });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { clearTimeout(longT); longStart = null; }));
document.addEventListener('contextmenu', e => e.preventDefault());

const ACTS = {
  back: () => back(),
  reload: () => { libFrom = ''; render(); loadLibrary(); },
  search: () => go({v: 'search', q: ''}),
  rank: () => { if (tab !== 'home') goTab('home'); go({v: 'rank'}); },
  dig: () => toast('디깅은 다음 업데이트에서 들어와요'),
  shuffleAll: () => { if (!lib) return; playList(shuffled([...tracks.values()].filter(t => !isEx(t.k))).slice(0, 400), 0, false); },
  shuffleFolder: () => { const n = nodeAt(here().path); if (n) playList(shuffled(allAlbums(n).flatMap(a => a.tracks)).slice(0, 400), 0, false); },
  playFolder: () => { const n = nodeAt(here().path); if (n) playList(allAlbums(n).sort((x, y) => x.k.localeCompare(y.k, 'ko')).flatMap(a => a.tracks), 0, false); },
  playAlbum: () => { const a = albumsByKey.get(here().k); if (a) playList(a.tracks, 0, false); },
  shuffleAlbum: () => { const a = albumsByKey.get(here().k); if (a) playList(shuffled(a.tracks), 0, false); },
  queueAlbum: () => { const a = albumsByKey.get(here().k); if (!a) return; if (!lastState?.item) return playList(a.tracks, 0); SA?.cmd('addEnd', JSON.stringify(a.tracks.map(itemOf))); toast(`큐 끝에 ${a.tracks.length}곡을 넣었어요`); },
  getAlbum: () => { const a = albumsByKey.get(here().k); if (a) download(a.tracks.map(t => t.k), a.t); },
  delAlbum: () => { const a = albumsByKey.get(here().k); if (a) removeLocal(a.tracks.map(t => t.k), a.t); },
  playList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playList(l.items.map(k => tracks.get(k)).filter(Boolean), 0, false); },
  shuffleList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playList(shuffled(l.items.map(k => tracks.get(k)).filter(Boolean)), 0, false); },
  newList: () => newList([]),
  queue: () => queueSheet(),
  closeSheet: () => closeSheet(),
  closeNp: () => closeNp(),
  npAlbum: () => { const it = lastState?.item; if (it && albumsByKey.get(it.ak)){ closeNp(); go({v: 'album', k: it.ak}); } },
  npMenu: () => { const k = nowKey(); if (k && tracks.get(k)) trackSheet(k); },
  toggle: () => { if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && SA?.cmd('toggle')); else SA?.cmd('toggle'); },
  prev: () => SA?.cmd('prev'), next: () => SA?.cmd('next'),
  shuffle: () => SA?.cmd('shuffle', lastState?.shuffle ? '0' : '1'),
  repeat: () => { const r = lastState?.repeat || 'all', n = {all: 'one', one: 'off', off: 'all'}[r]; SA?.cmd('repeat', n); toast({all: '큐 전체 반복', one: '한 곡 반복', off: '반복 안 함'}[n], 1400); },
  lyrics: () => { lyMode = !lyMode; setPref('lyMode', lyMode); paintNp(true); },
  editPc: () => { setForm = true; setMsg = ''; render(); },
  cancelPc: () => { setForm = false; render(); },
  savePc: async () => { const host = $('#f-host').value.trim(), code = $('#f-code').value.replace(/\s/g, '');
    if (!/^[\w.:-]+$/.test(host) || !/^\d{6}$/.test(code)){ setMsg = '주소와 6자리 코드를 확인해 주세요.'; render(); return; }
    setMsg = '연결하는 중…'; render();
    try{ await run('savePc', {host, code}); setForm = false; setMsg = ''; toast('PC에 연결했어요'); await loadLibrary(); }
    catch(e){ setMsg = e.message; render(); } },
  syncNow: () => syncNow(),
  syncGo: () => { closeSheet(); syncFinish(syncPick); },
  phoneView: () => go({v: 'phone'}),
  storagePerm: () => run('storagePerm'),
  notifPerm: () => run('notifPerm').then(() => setTimeout(render, 1500)),
  update: async () => {
    if (upd){ updBusy = '받는 중…'; render();
      try{ await run('install'); updBusy = '설치 화면을 확인해 주세요'; }catch(e){ updBusy = e.message; } render(); return; }
    updBusy = '확인하는 중…'; render();
    try{ upd = JSON.parse(await run('update')); updBusy = upd ? `빌드 ${upd.number} · 눌러서 설치` : '최신 버전이에요'; }catch(e){ updBusy = e.message; }
    render(); },
};
onEv('install', d => { updBusy = `받는 중… ${Math.round(d.done / Math.max(1, d.total) * 100)}%`; if (tab === 'set') { const el = document.querySelector('[data-act=update] span'); if (el) el.textContent = updBusy; } });

document.addEventListener('click', e => {
  if (longFired){ longFired = false; e.preventDefault(); e.stopPropagation(); return; }
  const t = e.target;
  const act = t.closest('[data-act]'); if (act){ const a = act.dataset.act; if (a.startsWith('tab:')) return goTab(a.slice(4)); ACTS[a]?.(); return; }
  const pk = t.closest('[data-pick]'); if (pk){ const [k, side] = pk.dataset.pick.split('|'); syncPick[k] = side; conflictSheet(); return; }
  const fl = t.closest('[data-flag]'); if (fl){ const I = info(), k = fl.dataset.flag; SA?.setFlag(k, !I[k]); render(); return; }
  const md = t.closest('[data-mode]'); if (md){ setPref('libMode', md.dataset.mode); here().mode = md.dataset.mode; render(); return; }
  const pr = t.closest('[data-per]'); if (pr){ here().per = pr.dataset.per; render(); return; }
  const dl = t.closest('[data-del]'); if (dl){ const a = albumsByKey.get(dl.dataset.del); if (a) removeLocal(a.tracks.map(x => x.k), a.t); return; }
  const al = t.closest('[data-album]'); if (al) return go({v: 'album', k: al.dataset.album});
  const fo = t.closest('[data-folder]'); if (fo) return go({v: 'folder', path: fo.dataset.folder.split('/')});
  const li = t.closest('[data-list]'); if (li) return go({v: 'list', id: li.dataset.list});
  const pl = t.closest('[data-play]'); if (pl && !t.closest('#np')) return playTrackIn(pl.dataset.play, pl.dataset.ctx);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q') e.target.blur(); });

/* ---------- start ---------- */
window.SA_resume = () => { render(); if (lib && Date.now() - (lib.loadedAt || 0) > 10 * 60 * 1000) loadLibrary(true); loadLocal().then(() => render()); };
(async () => {
  try{ const s = SA ? JSON.parse(SA.state()) : null; if (s) SA_state(s); }catch{}
  if (SA){ try{ const I = JSON.parse(SA.info()); SA_insets(I.insetTop || 24, I.insetBottom || 16); if (!I.configured) tab = 'set'; }catch{} }
  render();
  await loadLocal();
  await loadLibrary();
  if (lib) lib.loadedAt = Date.now();
})();
