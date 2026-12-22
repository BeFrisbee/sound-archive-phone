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
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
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
window.SA_insets = (top, bottom, kb) => { const r = document.documentElement.style; r.setProperty('--st', Math.max(top, 8) + 'px'); r.setProperty('--sb', Math.max(bottom, 6) + 'px'); r.setProperty('--kb', (kb > 0 ? Math.max(0, kb - bottom) : 0) + 'px'); };
function info(){ try{ return SA ? JSON.parse(SA.info()) : {configured: true, host: 'test', pc: 'TEST-PC', version: 0, pa: false, storage: true, notif: true, metered: false, wifiOnly: true, warnData: true, autoSync: false, pending: 0}; }catch{ return {}; } }

/* ---------- the library ---------- */
let lib = null, libFrom = '', libWhy = '', tracks = new Map(), albumsByKey = new Map(), tree = null, local = new Set(), libLoading = false;
const coverUrl = a => a ? `/cover?k=${encodeURIComponent(a.k)}&v=${encodeURIComponent(a.cv || '')}` : '';
const cvHtml = (a, cls = '') => `<span class="cv ${cls}">${a ? `<img src="${coverUrl(a)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;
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
async function loadPending(){ try{ pendingOps = SA ? (await run('pending')) : []; }catch{ pendingOps = []; } }
async function loadLocal(){ try{ local = new Set(SA ? (await run('local')) : []); }catch{ local = new Set(); } }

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
const starRow = () => `<span class="srow">${ic('star').repeat(5)}</span>`;
const starW = v => { const full = Math.floor(v), half = v - full; return `calc(var(--sz) * ${full + half} + var(--sz) * .16 * ${full})`; };
const starHtml = (v, cls, key) => `<span class="stars ${cls || ''}${key ? ' live' : ''}"${key ? ` data-rate="${esc(key)}"` : ''}>${starRow()}<span class="fill" style="width:${starW(v)}">${starRow()}</span></span>`;
// tap a star: whole or half (left side); tapping the same value again clears it
document.addEventListener('click', e => {
  const s = e.target.closest('.stars.live'); if (!s) return;
  e.stopPropagation(); e.preventDefault();
  const [kind, k] = [s.dataset.rate[0], s.dataset.rate.slice(2)];
  const row = s.querySelector(".srow").getBoundingClientRect();
  const step = row.width / (5 + 4 * .16), x = e.clientX - row.left, n = Math.floor(x / (step * 1.16)), inStar = Math.min(1, (x - n * step * 1.16) / step);
  let v = Math.min(5, Math.max(.5, n + (inStar <= .5 ? .5 : 1)));
  const cur = kind === 'a' ? albumRating(k) : rating(k);
  if (v === cur) v = 0;
  rate(k, v, kind === 'a');
  s.querySelector('.fill').style.width = starW(v);
  if (kind === 't' && today && k === today.k) setTimeout(render, 300);
}, true);

/* ---------- navigation: four tabs, each with its own stack of screens ---------- */
const stacks = {home: [{v: 'home'}], lib: [{v: 'lib'}], lists: [{v: 'lists'}], set: [{v: 'set'}]};
let tab = 'home';
const here = () => stacks[tab][stacks[tab].length - 1];
function go(view){ here().y = scrollY; stacks[tab].push(view); render(); scrollTo(0, 0); }
function goTab(t){
  if (npOpen) closeNp();
  closeLy();
  if (t === tab){ if (stacks[t].length > 1){ stacks[t].length = 1; render(); } scrollTo({top: 0, behavior: 'smooth'}); return; }
  here().y = scrollY; tab = t; render(); scrollTo(0, here().y || 0);
}
function back(){
  if (!$('#sheet').hidden){ closeSheet(); return true; }
  if (npOpen){ closeNp(); return true; }
  if (lyOpen){ closeLy(); return true; }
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
// one list, five arrangements (pinch to change): small rows, medium rows, large rows, 4 across, 3 across
const LEVELS = 5;
const MODES = [['folders', '폴더'], ['albums', '모든 앨범'], ['phone', '폰에 있는']];
const levelOf = mode => Math.max(0, Math.min(LEVELS - 1, pref('lay.' + mode, mode === 'folders' ? 1 : 4)));
VIEWS.lib = v => {
  const mode = v.mode || pref('libMode', 'folders');
  let h = headBig('folder', '보관함') + `<div class="acts"><button data-act="shuffleAll" aria-label="전체 셔플">${ic('shuffle')}</button><button data-act="search" aria-label="검색">${ic('search')}</button></div>`;
  if (!lib) return h + noLib();
  h += offlineNote();
  h += `<div class="chips">${MODES.map(([m, l]) => `<button data-mode="${m}" class="${m === mode ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (mode === 'folders') h += layHtml(nodeItems(tree, true), mode);
  else if (mode === 'albums') h += layHtml(lib.albums.filter(a => !a.l).sort((x, y) => x.t.localeCompare(y.t, 'ko')).map(albumItem), mode);
  else { const list = lib.albums.filter(a => a.tracks.some(t => local.has(t.k)));
    h += list.length ? layHtml(list.map(albumItem), mode) : `<p class="empty">폰에 받은 곡이 아직 없어요.<br>앨범을 열고 「폰에 받기」를 누르면 받아져요.</p>`; }
  return h;
};
function folderInfo(n){ const as = allAlbums(n), nt = as.reduce((s, a) => s + a.tracks.length, 0), dur = as.reduce((s, a) => s + a.tracks.reduce((x, t) => x + (t.dur || 0), 0), 0); return {as, nt, dur}; }
const metaText = (nt, dur) => `${ic('note')}${nt}${dur ? ' | ' + fmt(dur) : ''}`;
function albumItem(a){
  const dur = a.tracks.reduce((x, t) => x + (t.dur || 0), 0);
  return {key: 'a:' + a.k, attr: `data-album="${esc(a.k)}"`, a, t: a.l ? a.t + ' 개별곡' : a.t, s: a.ar || (a.path.length > 1 ? a.path[a.path.length - 2] : ''),
    m: metaText(a.tracks.length, dur), kind: 'folder', phone: a.tracks.some(t => local.has(t.k))};
}
// a folder's contents: sub-folders and the albums right in it (a folder holding just one album opens that album)
function nodeItems(n, withOwn){
  const own = withOwn ? n.albums.map(a => ({name: a.t, path: a.path, kids: new Map(), albums: [a]})) : n.albums.map(a => ({name: a.t, path: a.path, kids: new Map(), albums: [a]}));
  const kids = [...n.kids.values(), ...own].sort((x, y) => x.name.localeCompare(y.name, 'ko'));
  return kids.map(c => { const {as, nt, dur} = folderInfo(c), single = !c.kids.size && c.albums.length === 1 && !c.loose;
    if (single) return {...albumItem(c.albums[0]), t: c.name, key: 'a:' + c.albums[0].k};
    return {key: 'f:' + c.path.join('/'), attr: `data-folder="${esc(c.path.join('/'))}"`, a: nodeCover(c), t: c.name, s: `앨범 ${as.filter(a => !a.l).length}장`,
      m: metaText(nt, dur), kind: 'folder', phone: as.some(a => a.tracks.some(t => local.has(t.k)))}; });
}
function layHtml(items, mode){
  const lv = levelOf(mode);
  return `<div class="lay l${lv}" data-lay="${mode}">${items.map(x => `<button class="it" data-key="${esc(x.key)}" ${x.attr}>${cvHtml(x.a)}<b class="t one">${esc(x.t)}</b><span class="s one">${esc(x.s)}</span><small class="m">${x.m}</small><span class="k${x.phone ? ' ph' : ''}">${ic(x.phone ? 'phone' : x.kind)}</span></button>`).join('')}</div>`;
}
VIEWS.folder = v => {
  const n = lib && nodeAt(v.path);
  if (!n) return backLink('보관함') + noLib();
  const up = v.path.length > 1 ? v.path[v.path.length - 2] : '보관함';
  let h = backLink(up) + headBig('folder', n.name) + `<div class="acts"><button data-act="shuffleFolder" aria-label="이 폴더 셔플">${ic('shuffle')}</button><button data-act="playFolder" aria-label="이 폴더 재생">${icf('play')}</button><button data-act="search" aria-label="검색">${ic('search')}</button></div>`;
  h += layHtml(nodeItems(n, false), 'folders');
  if (n.loose) h += `<div class="sec"><b>개별곡</b><small>${n.loose.tracks.length}곡</small></div>` + trackList(n.loose, false);
  return h;
};

// pinch: spread two fingers for bigger covers, pinch them together for more on the screen
let pinch = null;
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 2) return;
  const lay = document.querySelector('#view .lay'); if (!lay) return;
  const [p, q] = e.touches; pinch = {d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), y: (p.clientY + q.clientY) / 2, mode: lay.dataset.lay};
  swipe = null; clearTimeout(longT);
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!pinch || e.touches.length !== 2) return;
  e.preventDefault();
  const [p, q] = e.touches, d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), r = d / pinch.d;
  if (r > 1.35 || r < 0.74){ const lv = levelOf(pinch.mode), nx = Math.max(0, Math.min(LEVELS - 1, lv + (r > 1 ? 1 : -1)));
    pinch.d = d; if (nx !== lv) relayout(pinch.mode, nx, pinch.y); }
}, {passive: false});
document.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = pinch && e.touches.length ? pinch : null; }, {passive: true});
// the covers glide from where they were to where they are now; the item under the fingers stays in place
function relayout(mode, lv, anchorY){
  const lay = document.querySelector('#view .lay'); if (!lay) return;
  const items = [...lay.querySelectorAll('.it')];
  let anchor = items.find(x => { const r = x.getBoundingClientRect(); return r.bottom >= anchorY; }) || items[0];
  const anchorTop = anchor?.getBoundingClientRect().top;
  const before = new Map(items.map(x => [x.dataset.key, x.querySelector('.cv').getBoundingClientRect()]));
  setPref('lay.' + mode, lv);
  lay.className = 'lay l' + lv;
  if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - anchorTop);
  for (const x of items){
    const cv = x.querySelector('.cv'), o = before.get(x.dataset.key), n = cv.getBoundingClientRect();
    if (!o || !n.width) continue;
    if (o.bottom < -200 && n.bottom < -200 || o.top > innerHeight + 200 && n.top > innerHeight + 200) continue;
    cv.animate([{transformOrigin: '0 0', transform: `translate(${o.left - n.left}px, ${o.top - n.top}px) scale(${o.width / n.width})`}, {transformOrigin: '0 0', transform: 'none'}], {duration: 300, easing: 'cubic-bezier(.2,.75,.25,1)'});
    x.querySelectorAll('.t,.s,.m,.k').forEach(t => t.animate([{opacity: 0}, {opacity: 1}], {duration: 260, delay: 60, easing: 'ease-out', fill: 'backwards'}));
  }
  navigator.vibrate?.(8);
}

// swipe the library left / right: 폴더 ↔ 모든 앨범 ↔ 폰에 있는
let swipe = null;
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1 || tab !== 'lib' || here().v !== 'lib' || npOpen || !$('#sheet').hidden) { swipe = null; return; }
  if (e.target.closest('.chips,.car,#dock')) { swipe = null; return; }
  swipe = {x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now()};
}, {passive: true});
document.addEventListener('touchend', e => {
  if (!swipe || pinch) { swipe = null; return; }
  const p = e.changedTouches[0], dx = p.clientX - swipe.x, dy = p.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
  const cur = here().mode || pref('libMode', 'folders'), k = MODES.findIndex(m => m[0] === cur), nk = k + (dx < 0 ? 1 : -1);
  if (nk < 0 || nk >= MODES.length) return;
  switchMode(MODES[nk][0], dx < 0 ? 1 : -1);
}, {passive: true});
function switchMode(mode, dir){
  setPref('libMode', mode); here().mode = mode; render(); scrollTo(0, 0);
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
  h += `<div class="h">화면</div><div class="card"><button class="r" data-act="ambToggle"><p><b>앰비언트</b><span>재생 중인 앨범 커버 색이 배경에 은은하게 번져요</span></p><span class="tg${pref('ambient', true) ? ' on' : ''}"></span></button><button class="r" data-act="fontPick"><p><b>글꼴</b><span style="font-family:${FONTS.find(f => f[0] === fontNow())[2]}">${FONTS.find(f => f[0] === fontNow())[1]} · 가나다 ABC あいう</span></p><em>›</em></button></div>`;
  h += `<div class="h">앱</div><div class="card"><button class="r" data-act="update"><p><b>${upd ? `새 버전 ${upd.number} 설치` : '업데이트 확인'}</b><span>${updBusy || `지금 버전 ${I.version}`}</span></p><em>›</em></button></div>`;
  return h + '</div>';
};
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
const cmd = (c, arg) => { if (SA) SA.cmd(c, arg == null ? '' : String(arg)); };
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
  if (shuffle != null) cmd('shuffle', shuffle ? '1' : '0');
  SA.play(JSON.stringify(list.map(itemOf)), start, 0);
}
function playTrackIn(k, ctx){
  const t = tracks.get(k); if (!t) return;
  let list = t.a.tracks;
  if (ctx === 'list'){ const l = lib.lists.find(x => x.id === here().id); if (l) list = l.items.map(x => tracks.get(x)).filter(Boolean); }
  else if (ctx === 'rank'){ list = [...document.querySelectorAll('#view [data-play]')].map(e => tracks.get(e.dataset.play)).filter(Boolean); }
  if (nowKey() === k && lastState){ cmd('toggle'); return; }
  playList(list, Math.max(0, list.indexOf(t)));   // shuffle stays as it was: the song tapped comes first, the rest is mixed
}
function shuffled(list){ const a = [...list]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

window.SA_state = s => {
  const prevK = nowKey(), prevQv = lastState?.qv;
  lastState = s; stateAt = performance.now();
  paintMini(); if (npOpen) paintNp(prevK !== nowKey());
  if (lyOpen && prevK !== nowKey()) openLy();
  paintAmbient();
  if (prevK !== nowKey() && here().v === 'home' && !npOpen && lib){ const y = scrollY; render(); scrollTo(0, y); }
  else if (prevK !== nowKey()){ document.querySelectorAll('#view [data-play]').forEach(e => e.classList.toggle('now', e.dataset.play === nowKey())); }
  if (s.counted && s.counted !== countedSeen){ countedSeen = s.counted; if (lib){ applyOp({t: 'play', k: s.counted, day: dayKey()}); } }
  if (prevQv !== s.qv && !$('#sheet').hidden && $('#sheet .q')) queueSheet();
};
let countedSeen = null;
const posNow = () => { if (!lastState) return 0; const p = lastState.at + (lastState.playing ? performance.now() - stateAt : 0); return Math.min(p, lastState.dur || p) / 1000; };
function setIcon(el, n){ if (el && el.dataset.ic !== n){ el.dataset.ic = n; el.innerHTML = icf(n); } }
function paintMini(){
  const s = lastState, it = s?.item;
  $('#mini').hidden = $('#mini-ln').hidden = !it;
  document.documentElement.style.setProperty('--dock', it ? '150px' : '66px');
  if (!it) return;
  const a = albumsByKey.get(it.ak);
  const src = coverUrl(a || {k: it.ak, cv: it.cv});
  if ($('#mini-cv').dataset.src !== src){ $('#mini-cv').dataset.src = src; $('#mini-cv').innerHTML = `<img src="${src}" alt="" onerror="this.remove()">`; }
  $('#mini-t').textContent = it.t; $('#mini-s').textContent = s.err || (s.buffering ? '불러오는 중…' : [it.ar, it.al].filter(Boolean).join(' - ')); $('#mini-s').classList.toggle('bad', !!s.err);
  setIcon($('#mini-pp'), s.playing || s.buffering ? 'pause' : 'play');
}
function tickUi(){
  if (lastState?.item){
    const p = posNow(), d = (lastState.dur || 0) / 1000;
    $('#mini-ln i').style.width = d ? Math.min(100, p / d * 100) + '%' : '0';
    if (npOpen && !seekDrag){ const f = d ? Math.min(1, p / d) : 0, fl = $('#np .fl'); if (fl){ fl.style.width = f * 100 + '%'; $('#np-at').textContent = fmt(p); $('#np-dur').textContent = fmt(d); } }
    if (lyOpen) lySync();
  }
  requestAnimationFrame(tickUi);
}
requestAnimationFrame(tickUi);
$('#mini-pp').onclick = e => { e.stopPropagation(); if (!lastState?.item) return; if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && cmd('toggle')); else cmd('toggle'); };
$('#mini').onclick = () => openNp();

/* full screen (Poweramp layout): big cover, title, small icon row, the progress bar low on the screen */
function openNp(){ if (!lastState?.item) return; closeLy(true); npOpen = true; $('#app').classList.add('np-open'); paintNp(true); $('#np').classList.add('open'); $('#np').setAttribute('aria-hidden', 'false'); paintTabs(); }
function closeNp(){ npOpen = false; $('#app').classList.remove('np-open'); $('#np').classList.remove('open'); $('#np').setAttribute('aria-hidden', 'true'); paintTabs(); }
const extOf = k => ((/\.([^.]+)$/.exec(k || '') || [])[1] || '').toLowerCase();
function paintNp(full){
  const s = lastState, it = s?.item; if (!it){ closeNp(); return; }
  const a = albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv}, onPhone = local.has(it.k);
  const rep = s.repeat || 'all';
  if (full || !$('#np .stage')){
    $('#np').innerHTML = `<div class="stage" id="np-stage">${cvHtml(a)}</div>
      <h2 class="one" id="np-t"></h2><div class="sub one" id="np-s"></div>
      <div class="icons"><span><button data-act="lyrics" aria-label="가사">${ic('lyrics')}</button><button data-act="queue" aria-label="큐">${ic('queue')}</button></span>
        <span><button data-act="repeat" class="rep" aria-label="반복">${ic('repeat')}<i></i></button><button data-act="shuffle" aria-label="셔플">${ic('shuffle')}</button></span></div>
      <div class="lower"><div class="err" id="np-err"></div>
        <div class="seek" id="seek"><div class="tr2"><div class="fl"></div></div><button class="pill" data-act="toggle"><span id="np-at">0:00</span><b class="pp"></b><span id="np-dur">0:00</span></button></div>
        <div class="src" id="np-src"></div></div>`;
  }
  $('#np-t').textContent = it.t; $('#np-s').textContent = [it.ar, it.al].filter(Boolean).join(' - ');
  setIcon($('#np .pp'), s.playing || s.buffering ? 'pause' : 'play');
  $('#np [data-act=shuffle]').classList.toggle('on', !!s.shuffle);
  const rb = $('#np [data-act=repeat]'); rb.classList.toggle('on', rep !== 'off'); rb.querySelector('i').textContent = rep === 'one' ? '1' : '';
  const ext = extOf(it.k).toUpperCase();
  $('#np-src').innerHTML = s.buffering ? '불러오는 중…' : (onPhone ? ic('phone') + '폰에 있는 곡' : ic('cloud') + 'PC에서 스트리밍') + (ext ? ' · ' + ext : '');
  $('#np-err').textContent = s.err || '';
}
// the cover: a tap opens the song menu, a sideways swipe goes to the next / previous song
let cvSwipe = null;
$('#np').addEventListener('pointerdown', e => { const c = e.target.closest('#np-stage .cv'); if (!c) return; cvSwipe = {x: e.clientX, y: e.clientY, c, moved: false}; });
$('#np').addEventListener('pointermove', e => { if (!cvSwipe) return; const dx = e.clientX - cvSwipe.x;
  if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - cvSwipe.y)){ cvSwipe.moved = true; cvSwipe.c.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`; cvSwipe.c.style.opacity = String(1 - Math.min(.6, Math.abs(dx) / 400)); } });
['pointerup', 'pointercancel'].forEach(t => $('#np').addEventListener(t, e => {
  if (!cvSwipe) return; const {c, x, moved} = cvSwipe, dx = e.clientX - x; cvSwipe = null;
  if (!moved){ if (t === 'pointerup') npMenu(); return; }
  if (Math.abs(dx) > 80){ c.animate([{transform: c.style.transform, opacity: c.style.opacity}, {transform: `translateX(${dx > 0 ? 120 : -120}%)`, opacity: 0}], {duration: 180, easing: 'ease-in', fill: 'forwards'}); cmd(dx < 0 ? 'next' : 'prev');
    setTimeout(() => { if (c.isConnected){ c.getAnimations().forEach(x => x.cancel()); c.style.transform = ''; c.style.opacity = ''; } }, 600); }   // the same song starts again (first song, or the only one): the cover comes back
  else { c.animate([{transform: c.style.transform}, {transform: 'none'}], {duration: 200, easing: 'ease-out'}); c.style.transform = ''; c.style.opacity = ''; }
}));
// the song menu (Poweramp's long card): stars live here
function npMenu(k = nowKey()){
  const t = tracks.get(k), it = lastState?.item; if (!it) return;
  const a = t?.a || albumsByKey.get(it.ak), has = local.has(k), dur = t?.dur || it.d;
  openSheet(`<div class="menu"><div class="mh">${cvHtml(a)}<div><b>${esc(it.t)}</b><span class="one">${esc([it.ar, it.al].filter(Boolean).join(' - '))}</span><small>${ic('note')}${fmt(dur)} | ${esc(extOf(k))}</small>${isEx(k) ? '' : starHtml(rating(k), 's-mid', 't:' + k)}</div></div>
    <div class="mg"><button data-m="list">${ic('plus')}재생목록</button><button data-m="${has ? 'del' : 'get'}">${ic(has ? 'trash' : 'save')}${has ? '폰에서 지우기' : '폰에 받기'}</button>
    <button data-m="lyrics">${ic('lyrics')}가사</button><button data-m="queue">${ic('queue')}큐</button>
    <button data-m="info">${ic('info')}곡 정보</button><button data-m="artist">${ic('search')}아티스트</button>
    <button data-m="album">${ic('album')}앨범</button><button data-m="folder">${ic('folder')}폴더</button></div></div>`, 'card');
  $('#sheet').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m; closeSheet();
    if (m === 'list') listPick([k]); else if (m === 'get') download([k], it.t); else if (m === 'del') removeLocal([k]);
    else if (m === 'lyrics') openLy(); else if (m === 'queue') queueSheet(); else if (m === 'info') infoSheet(k);
    else if (m === 'artist'){ closeNp(); go({v: 'search', q: it.ar || ''}); }
    else if (m === 'album' && a){ closeNp(); go({v: 'album', k: a.k}); }
    else if (m === 'folder' && a){ closeNp(); const p = a.l ? a.path : a.path.slice(0, -1); if (tab !== 'lib') goTab('lib'); go(p.length ? {v: 'folder', path: p} : {v: 'lib'}); } };
}
function infoSheet(k){
  const t = tracks.get(k), it = lastState?.item?.k === k ? lastState.item : t && itemOf(t);
  openSheet(`<h3>곡 정보</h3><div class="txt" style="line-height:1.9">제목 · ${esc(it?.t)}<br>아티스트 · ${esc(it?.ar || '-')}<br>앨범 · ${esc(it?.al || '-')}<br>길이 · ${fmt(t?.dur || it?.d)}<br>형식 · ${esc(extOf(k).toUpperCase())}<br>별점 · ${rating(k) || '없음'}<br>들은 횟수 · ${lib?.total[k] || 0}회<br>위치 · ${esc(k)}<br>${local.has(k) ? '폰에 있어요 (Music 폴더)' : 'PC에서 스트리밍해요'}</div>`);
}

/* lyrics: their own screen, with the mini player below */
let lyOpen = false;
function openLy(){
  const it = lastState?.item; if (!it) return;
  closeNp(); lyOpen = true; $('#app').classList.add('ly-open');
  const a = albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv};
  $('#lyv').innerHTML = `<div class="lh">${cvHtml(a)}<div><b class="one">${esc(it.t)}</b><span class="one">${esc([it.ar, it.al].filter(Boolean).join(' - '))}</span><small>${fmt(it.d)} | ${esc(extOf(it.k))}</small></div><button class="ib" data-act="lyMenu" aria-label="메뉴">${ic('more')}</button></div>
    <div class="ly" id="ly"></div><div class="lytools" id="ly-tools"></div>`;
  $('#lyv').hidden = false; npLyrK = null; loadLyrics(it.k);
}
function closeLy(quiet){ if (!lyOpen) return; lyOpen = false; $('#app').classList.remove('ly-open'); $('#lyv').hidden = true; $('#lyv').innerHTML = ''; }
$('#lyv').addEventListener('click', e => {
  const p = e.target.closest('#ly p[data-n]'); if (p && npLyr?.lines){ cmd('seek', String(Math.round((npLyr.lines[+p.dataset.n].t + (npLyr.off || 0)) * 1000))); lyHold = 0; if (!lastState.playing) cmd('play'); }
});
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
  const tools = $('#ly-tools'); if (tools) tools.innerHTML = `${r?.kind === 'synced' ? `<button data-act="lyrMinus">-0.5초</button><button class="off" data-act="lyrZero">싱크 ${(r.off || 0) > 0 ? '+' : ''}${(r.off || 0).toFixed(1)}초</button><button data-act="lyrPlus">+0.5초</button>` : ''}<button data-act="lyrSearch">${ic('search').replace('class="i ', 'style="width:14px;height:14px;display:inline;vertical-align:-2px" class="i ')} 가사 찾기</button>`;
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
// seeking: drag along the bar
let seekDrag = null;
$('#np').addEventListener('pointerdown', e => {
  const s = e.target.closest('#seek'); if (!s || !lastState?.dur) return;
  if (e.target.closest('.pill')) return;   // the play button in the middle of the bar
  s.setPointerCapture(e.pointerId); seekDrag = {s, f: 0};
  const at = ev => { const r = s.getBoundingClientRect(), f = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); seekDrag.f = f; $('#np .fl').style.width = f * 100 + '%'; $('#np-at').textContent = fmt(f * lastState.dur / 1000); };
  at(e);
  const mv = ev => at(ev), up = () => { s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', up);
    const ms = Math.round(seekDrag.f * lastState.dur); cmd('seek', String(ms)); lastState.at = ms; stateAt = performance.now(); seekDrag = null; };
  s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});

/* ---------- sheets (menus at the bottom) ---------- */
function openSheet(html, kind){ $('#sheet').className = kind || ''; $('#sheet').innerHTML = (kind ? '' : '<div class="grab"></div>') + html; $('#sheet').hidden = $('#sheet-bg').hidden = false; $('#sheet').onclick = null; }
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
    if (a === 'next' || a === 'end'){ if (!lastState?.item){ playList([t]); return; } cmd(a === 'next' ? 'addNext' : 'addEnd', JSON.stringify([itemOf(t)])); toast(a === 'next' ? '다음에 재생해요' : '큐 끝에 넣었어요'); }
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
  $('#sheet').onclick = e => { const rm = e.target.closest('[data-rm]'); if (rm){ cmd('remove', rm.dataset.rm); setTimeout(queueSheet, 150); return; }
    const j = e.target.closest('[data-jump]'); if (j){ cmd('jump', j.dataset.jump); closeSheet(); } };
  requestAnimationFrame(() => { const now = $('#sheet .tr.now'); if (now) $('#sheet').scrollTop = now.offsetTop - 120; });
}

/* ---------- downloads ---------- */
let dlBusy = false;
async function download(keys, name){
  if (dlBusy){ toast('다른 곡을 받는 중이에요'); return; }
  const I = info(); if (!I.storage){ toast('설정에서 「모든 파일 접근」을 먼저 허용해 주세요', 3500); run('storagePerm').catch(() => {}); return; }
  dlBusy = true; $('#dl').hidden = false; $('#dl .t').textContent = `「${name}」 받을 준비 중…`; $('#dl .bar i').style.width = '0';
  try{ const r = (await run('download', {keys, name}));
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
  longFired = false;   // a long press may end without a click: the next tap must count
  const el = e.target.closest('[data-long]'); if (!el) return; longStart = [e.clientX, e.clientY]; clearTimeout(longT);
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
  queueAlbum: () => { const a = albumsByKey.get(here().k); if (!a) return; if (!lastState?.item) return playList(a.tracks, 0); cmd('addEnd', JSON.stringify(a.tracks.map(itemOf))); toast(`큐 끝에 ${a.tracks.length}곡을 넣었어요`); },
  getAlbum: () => { const a = albumsByKey.get(here().k); if (a) download(a.tracks.map(t => t.k), a.t); },
  delAlbum: () => { const a = albumsByKey.get(here().k); if (a) removeLocal(a.tracks.map(t => t.k), a.t); },
  playList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playList(l.items.map(k => tracks.get(k)).filter(Boolean), 0, false); },
  shuffleList: () => { const l = lib.lists.find(x => x.id === here().id); if (l) playList(shuffled(l.items.map(k => tracks.get(k)).filter(Boolean)), 0, false); },
  newList: () => newList([]),
  queue: () => queueSheet(),
  closeSheet: () => closeSheet(),
  closeNp: () => closeNp(),
  npAlbum: () => { const it = lastState?.item; if (it && albumsByKey.get(it.ak)){ closeNp(); go({v: 'album', k: it.ak}); } },
  npMenu: () => npMenu(),
  toggle: () => { if (!lastState.playing && !local.has(nowKey())) okToStream([{k: nowKey()}]).then(ok => ok && cmd('toggle')); else cmd('toggle'); },
  prev: () => cmd('prev'), next: () => cmd('next'),
  shuffle: () => { const on = !lastState?.shuffle; cmd('shuffle', on ? '1' : '0'); npHint(on ? '셔플 켬' : '셔플 끔'); },
  repeat: () => { const r = lastState?.repeat || 'all', n = {all: 'one', one: 'off', off: 'all'}[r]; cmd('repeat', n); npHint({all: '큐 전체 반복', one: '한 곡 반복', off: '반복 안 함'}[n]); },
  fontPick: () => fontSheet(),
  ambToggle: () => { setPref('ambient', !pref('ambient', true)); ambKey = null; paintAmbient(); render(); },
  lyrSearch: () => lyrSearchSheet(),
  lyrMinus: () => nudgeLyr(-.5), lyrPlus: () => nudgeLyr(.5), lyrZero: () => nudgeLyr(null),
  lyrics: () => openLy(),
  lyMenu: () => npMenu(),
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
    try{ upd = (await run('update')); updBusy = upd ? `빌드 ${upd.number} · 눌러서 설치` : '최신 버전이에요'; }catch(e){ updBusy = e.message; }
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

/* ---------- small hint over the player controls (never covers the buttons) ---------- */
let hintT = 0;
function npHint(text){
  let h = $('#np .hint'); if (!h){ h = document.createElement('div'); h.className = 'hint'; $('#np').appendChild(h); }
  h.textContent = text; h.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => h.hidden = true, 1300);
}

/* ---------- fonts ---------- */
const FONTS = [['pretendard', 'Pretendard', '"Pretendard Variable",system-ui,sans-serif'], ['suit', 'SUIT', '"SUIT Variable",system-ui,sans-serif'],
  ['noto', '본고딕 (Noto Sans)', '"Noto Sans KR Variable",system-ui,sans-serif'], ['gowun', '고운돋움', '"Gowun Dodum",system-ui,sans-serif'], ['system', '폰 기본 글꼴', 'system-ui,sans-serif']];
const fontNow = () => FONTS.some(f => f[0] === pref('font', 'pretendard')) ? pref('font', 'pretendard') : 'pretendard';
function applyFont(){ document.documentElement.style.setProperty('--font', FONTS.find(f => f[0] === fontNow())[2]); }
applyFont();
function fontSheet(){
  openSheet(`<h3>글꼴</h3><div class="fontpick">${FONTS.map(f => `<button class="it" data-font="${f[0]}" style="font-family:${f[2]}">${f[0] === fontNow() ? ic('check') : '<span style="width:22px"></span>'}<b>${f[1]}</b><span class="sm">가나다 ABC あいう</span></button>`).join('')}</div>`);
  $('#sheet').onclick = e => { const b = e.target.closest('[data-font]'); if (!b) return; setPref('font', b.dataset.font); applyFont(); closeSheet(); render(); };
}

/* ---------- lyrics: sync offset, and searching like the PC's 「직접 검색」 ---------- */
function nudgeLyr(d){
  const k = nowKey(); if (!k || !npLyr || npLyr.kind !== 'synced') return;
  const v = d == null ? 0 : Math.round(((npLyr.off || 0) + d) * 10) / 10;
  npLyr.off = v; op({t: 'lyrOff', k, v}); drawLyrics();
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
    <div class="ls-res">${ls.busy ? '<div class="spin"></div>' : ls.msg ? `<p class="txt">${esc(ls.msg)}</p>` : ls.list.map((r, n) => { const dd = ls.dur && r.d ? Math.round(r.d - ls.dur) : null;
      return `<button class="tr${n === ls.sel ? ' sel' : ''}" data-lspick="${n}"><p><b class="one">${esc(r.t)}</b><span class="one">${esc([r.ar, r.al].filter(Boolean).join(' · '))}</span></p><span class="dd">${r.d ? fmt(r.d) : ''}${dd != null ? (dd === 0 ? ' · 같음' : ` · ${dd > 0 ? '+' : ''}${dd}초`) : ''}</span><i>${esc(r.kind || '')}</i></button>`; }).join('')}</div>`);
  $('#sheet').onclick = lsClick;
}
async function lsRun(){
  ls.busy = true; ls.msg = ''; ls.sel = -1; drawLs();
  try{ const r = (await run('lyr', {do: 'search', k: ls.k, src: ls.src, title: ls.title, artist: ls.artist}));
    ls.title = r.title; ls.artist = r.artist; ls.dur = r.dur; ls.list = r.list || [];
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
const palCache = new Map();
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
function palette(url){
  if (palCache.has(url)) return Promise.resolve(palCache.get(url));
  return new Promise(res => { const img = new Image(); img.onload = () => { const p = paletteOf(img); palCache.set(url, p); res(p); }; img.onerror = () => { palCache.set(url, null); res(null); }; img.src = url; });
}
let ambKey = null, ambFlip = 0;
function paintAmbient(){
  const it = lastState?.item, on = pref('ambient', true), root = document.documentElement;
  const key = !on ? 'off' : it ? coverUrl(albumsByKey.get(it.ak) || {k: it.ak, cv: it.cv}) : 'none';
  if (key === ambKey) return; ambKey = key;
  const layers = [...document.querySelectorAll('#amb i')];
  if (key === 'off'){ layers.forEach(l => l.classList.remove('on')); root.style.removeProperty('--acc'); root.style.setProperty('--amb-bg', 'none'); return; }
  (key === 'none' ? Promise.resolve(null) : palette(key)).then(p => {
    if (ambKey !== key) return;
    const next = layers[ambFlip = 1 - ambFlip], prev = layers[1 - ambFlip];
    if (!p){ next.style.background = 'radial-gradient(70% 55% at 12% 0%,hsl(228 40% 32% / .5),transparent 70%),radial-gradient(60% 50% at 95% 100%,hsl(250 30% 28% / .4),transparent 70%)'; root.style.removeProperty('--acc'); }
    else { const [h1, s1] = p.c1, [h2, s2] = p.c2, k1 = p.grey ? .06 : Math.min(s1, .75), k2 = p.grey ? .06 : Math.min(s2, .75);
      next.style.background = `radial-gradient(95% 60% at 6% 0%,${hsl(h1, k1, .46, .72)},transparent 72%),radial-gradient(85% 55% at 100% 100%,${hsl(h2, k2, .44, .58)},transparent 72%),radial-gradient(60% 40% at 80% 18%,${hsl(h2, k2, .5, .24)},transparent 70%)`;
      root.style.setProperty('--acc', p.grey ? '#DDE2EC' : hsl(h1, Math.min(s1 + .1, .9), .74)); }
    root.style.setProperty('--amb-bg', next.style.background);
    next.classList.add('on'); prev.classList.remove('on');
  });
}

/* ---------- start ---------- */
window.SA_resume = () => { render(); if (lib && Date.now() - (lib.loadedAt || 0) > 10 * 60 * 1000) loadLibrary(true); loadLocal().then(() => render()); };
(async () => {
  try{ const s = SA ? JSON.parse(SA.state()) : null; if (s) SA_state(s); }catch{}
  paintAmbient();
  if (SA){ try{ const I = JSON.parse(SA.info()); SA_insets(I.insetTop || 24, I.insetBottom || 16); if (!I.configured) tab = 'set'; }catch{} }
  render();
  await loadLocal();
  await loadLibrary();
  if (lib) lib.loadedAt = Date.now();
})();


