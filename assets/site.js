/* 希望之門網站共用程式：每一頁都載入這個檔案，頁面上有哪些區塊就啟用哪些功能。 */
(function(){
'use strict';
const CFG = window.HOPEGATE_CONFIG || {};
const PREVIEW = /claude|anthropic/i.test(location.hostname);
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const safeUrl = u => { if (!u) return ''; try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch(e) { return ''; } };
const PAGE_PROGRAM = document.body.dataset.program || '';   // 這一頁只顯示哪個計畫的課程（空白＝全部）

/* 課程分類：women 是「勞動部婦女AI課程」，growth 是「婦女賦能成長計畫」 */
const PROGRAM = {
  women:  { label:'勞動部婦女AI課程', c:'#1f5fa8' },
  growth: { label:'婦女賦能成長', c:'var(--women)' },
  family: { label:'親子友愛', c:'var(--family)' },
  kids:   { label:'兒童潛能', c:'var(--kids)' },
  other:  { label:'協會活動', c:'#5d6f85' }
};

/* Google 表單（舊版說明會報名表）：每一題的 entry 編號 */
const GFORM = {
  id: '1FAIpQLSf5vfTRNPgOI3nCu8x3OEYOaTqg-voQ3szXy6A0cqujBO0Vog',
  entry: { name:'1852405985', phone:'1650674324', line:'686319063', email:'1400285463', city:'829354034', age:'2119835291', status:'1961285528', level:'164763673', topics:'425642859', hope:'84120052', referrer:'990365071' }
};

document.documentElement.classList.add('js');
/* 網址帶 ?embed=1：這一頁是放在首頁的小視窗裡顯示 */
const EMBED = new URLSearchParams(location.search).get('embed') === '1' && window.parent !== window;
if (EMBED) {
  document.documentElement.classList.add('embed');
  // 小視窗裡的連結（報名、看別的頁面）要在整個視窗打開，不要擠在小視窗裡
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    if (a.getAttribute('href').charAt(0) === '#') return;
    a.target = '_top';
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !(document.getElementById('cmBack') && !document.getElementById('cmBack').hidden)) parent.postMessage('hg-close-program', location.origin);
  });
}

/* ===== 首頁希望之門：光芒與光點跟著門的位置 ===== */
(function(){
  const hero = $('top'), fx = $('heroFx');
  if (!hero || !fx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place(){
    const W = hero.clientWidth, mob = innerWidth <= 860;
    let dx, dy, gs;
    if (mob) { const H = Math.min(innerWidth, 520), sc = Math.max(W/720, H/768); dx = (W - 720*sc)/2 + 288*sc; dy = 330*sc; gs = 300*sc; }
    else { const H = hero.clientHeight, sc = Math.max(W/1376, H/480); dx = 232*sc; dy = (H - 480*sc)/2 + 228*sc; gs = 260*sc; }
    hero.style.setProperty('--dx', dx + 'px'); hero.style.setProperty('--dy', dy + 'px'); hero.style.setProperty('--gs', Math.round(gs) + 'px');
  }
  place(); addEventListener('resize', place, {passive:true});
  if (reduce) return;
  for (let i = 0; i < 18; i++) {
    const sp = document.createElement('span'); sp.className = 'spark';
    const ang = Math.random() * Math.PI * 2, r0 = 10 + Math.random()*40, r1 = 90 + Math.random()*180;
    sp.style.cssText = `--x0:${Math.cos(ang)*r0}px;--y0:${Math.sin(ang)*r0}px;--x1:${Math.cos(ang)*r1}px;--y1:${Math.sin(ang)*r1 - 60}px;--sz:${3 + Math.random()*5}px;--t:${4 + Math.random()*4}s;--d:${-Math.random()*8}s`;
    fx.appendChild(sp);
  }
})();

/* ===== 上方選單 ===== */
const nav = $('nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  // 手機版選單：把上方選單的連結複製一份到下拉面板
  const btn = $('menuBtn'), panel = $('menuPanel'), ul = nav.querySelector('ul');
  if (btn && panel && ul) {
    ul.querySelectorAll('a').forEach(a => { const b = a.cloneNode(true); panel.appendChild(b); });
    btn.addEventListener('click', () => { const open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', open); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
  }
}

/* ===== 捲動到畫面時淡入 ===== */
let io = null;
function observe(els){
  if (!io) { els.forEach(n => n.classList.add('in')); return; }
  els.forEach(n => io.observe(n));
}
if ('IntersectionObserver' in window) {
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.1});
}
observe(document.querySelectorAll('.fade,.reveal'));

/* ===== 背景音樂（YouTube，可在後台「網站設定」更換） ===== */
const DEFAULT_MUSIC = 'https://youtu.be/KIunwCFWDUE';
let musicSet = false;
function ytId(u){ const m = String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
function setupMusic(url){
  musicSet = true;
  const id = ytId(url), btn = $('musicBtn'), box = $('musicBox'), label = $('musicLabel');
  if (!btn || !box) return;
  if (!id || PREVIEW) { btn.hidden = true; return; }
  btn.hidden = false;
  btn.onclick = () => {
    const on = btn.getAttribute('aria-pressed') === 'true';
    if (on) { box.textContent = ''; box.hidden = true; btn.setAttribute('aria-pressed','false'); label.textContent = '播放音樂'; return; }
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&loop=1&playlist=' + id + '&playsinline=1&rel=0';
    f.title = '背景音樂'; f.allow = 'autoplay; encrypted-media'; f.loading = 'eager';
    box.textContent = ''; box.appendChild(f); box.hidden = false;
    btn.setAttribute('aria-pressed','true'); label.textContent = '關閉音樂';
  };
}

/* ===== 後台資料（Supabase） ===== */
async function sb(table, query){
  const r = await fetch(CFG.supabaseUrl.replace(/\/$/,'') + '/rest/v1/' + table + '?' + query, { headers: /^eyJ/.test(CFG.supabaseAnonKey) ? { apikey:CFG.supabaseAnonKey, Authorization:'Bearer ' + CFG.supabaseAnonKey } : { apikey:CFG.supabaseAnonKey } });
  if (!r.ok) throw new Error(table + ' ' + r.status);
  return r.json();
}
const isClosed = c => /額滿|結束/.test(c.status || '');
/* 「我要報名」要去哪裡：課程有自己的報名連結就用它，否則到本站報名頁 */
function signupHref(c){ return safeUrl(c.signup_url || '') || ('signup.html?course=' + encodeURIComponent(c.id)); }
function signupLink(c, text){
  const a = el('a', 'btn btn-gold', text || '我要報名 →');
  a.href = signupHref(c);
  if (safeUrl(c.signup_url || '')) { a.target = '_blank'; a.rel = 'noopener'; }
  return a;
}

/* ===== 課程彈出視窗 ===== */
function closeCourse(){ $('cmBack').hidden = true; document.body.style.overflow = ''; }
function openCourse(c){
  if (!$('cmBack')) { location.href = 'course.html?id=' + encodeURIComponent(c.id); return; }
  const p = PROGRAM[c.program] || PROGRAM.other;
  const body = $('cmBody'); body.textContent = '';
  const card = el('div', 'cd-card');
  const im = el('div', 'cd-img');
  const src = safeUrl(c.image_url || '');
  if (src) { const img = el('img'); img.src = src; img.alt = c.title || ''; im.appendChild(img); }
  const tags = el('div', 'cd-tags');
  tags.appendChild(el('span', 'cd-tag', p.label));
  if (c.status) tags.appendChild(el('span', 'cd-tag ' + (isClosed(c) ? 'off' : 'gold'), c.status));
  im.appendChild(tags); card.appendChild(im);
  const b = el('div', 'cd-body');
  const h = el('h2', 'cd-title', c.title || ''); h.id = 'cmTitle'; b.appendChild(h);
  const meta = el('div', 'cd-meta');
  if (c.date_text) meta.appendChild(el('div', '', '日期｜' + c.date_text));
  if (c.location) meta.appendChild(el('div', '', '地點｜' + c.location));
  if (meta.childNodes.length) b.appendChild(meta);
  if (c.summary) b.appendChild(el('p', 'cd-sum', c.summary));
  const f = el('div', 'cd-foot');
  if (!isClosed(c)) f.appendChild(signupLink(c));
  b.appendChild(f); card.appendChild(b); body.appendChild(card);
  $('cmBack').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('#cmBack .cm-x').focus();
}
/* 活動說明小視窗（內容來自後台「網站設定 → 活動說明」，跟勞動部婦女AI課程頁海報旁的文字一樣） */
function openEvent(s){
  if (!$('cmBack')) { location.href = 'ai.html'; return; }
  const body = $('cmBody'); body.textContent = '';
  const card = el('div', 'cd-card');
  const im = el('div', 'cd-img');
  const src = safeUrl(s.poster_url || '');
  if (src) { const img = el('img'); img.src = src; img.alt = s.event_title || '活動海報'; im.appendChild(img); }
  const tags = el('div', 'cd-tags'); tags.appendChild(el('span', 'cd-tag', '勞動部婦女AI課程'));
  if (s.event_tag) tags.appendChild(el('span', 'cd-tag gold', s.event_tag));
  im.appendChild(tags); card.appendChild(im);
  const b = el('div', 'cd-body');
  const h = el('h2', 'cd-title', s.event_title || ''); h.id = 'cmTitle'; b.appendChild(h);
  if (s.event_slogan) b.appendChild(el('p', 'cd-sum', s.event_slogan));
  const meta = el('div', 'cd-meta'); meta.style.marginTop = '14px';
  [['日期', s.event_date], ['地點', s.event_place], ['對象', s.event_target], ['開課', s.event_start]].forEach(([k, v]) => {
    if (v) { const d = el('div', '', k + '｜' + v.replace(/\s*\n\s*/g, ' ')); meta.appendChild(d); }
  });
  if (meta.childNodes.length) b.appendChild(meta);
  if (s.event_content) b.appendChild(el('p', 'cd-sum', s.event_content));
  if (s.event_note) { const n = el('p', 'cd-sum', s.event_note); n.style.cssText = 'margin-top:14px;font-size:15px;color:#5d6f85'; b.appendChild(n); }
  const f = el('div', 'cd-foot');
  const sig = safeUrl(s.event_signup_url || '');
  const a = el('a', 'btn btn-gold', '立即報名 →'); a.href = sig || 'signup.html?course=event';
  if (sig) { a.target = '_blank'; a.rel = 'noopener'; }
  const more = el('a', 'btn btn-ghost', '看專區完整介紹'); more.href = 'ai.html'; more.style.marginLeft = '10px';
  f.append(a, more);
  b.appendChild(f); card.appendChild(b); body.appendChild(card);
  $('cmBack').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('#cmBack .cm-x').focus();
}
if ($('cmBack')) {
  $('cmBack').addEventListener('click', e => { if (e.target.id === 'cmBack' || e.target.classList.contains('cm-x')) closeCourse(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('cmBack').hidden) closeCourse(); });
}

/* ===== 課程卡片 ===== */
let courseList = [];
function renderCourses(list){
  courseList = list || [];
  const box = $('courseList'); if (!box) return;
  const empty = $('courseEmpty'), filters = $('filters');
  const want = PAGE_PROGRAM ? PAGE_PROGRAM.split(',') : null;
  let shown = want ? courseList.filter(c => want.includes(c.program || 'other')) : courseList;
  // 勞動部婦女AI課程頁：上方已經有活動海報與說明，下方課程清單就不再重複放同一門課
  if ('hideMain' in document.body.dataset && evTitleSet) shown = shown.filter(c => !isMainEvent(c));
  box.textContent = '';
  if (!shown.length) { if (empty) empty.hidden = false; if (filters) filters.hidden = true; return; }
  if (empty) empty.hidden = true;
  if (filters) {
    // 只顯示有課程的分類按鈕
    const has = new Set(shown.map(c => c.program || 'other'));
    filters.querySelectorAll('button[data-f]').forEach(b => { b.hidden = b.dataset.f !== 'all' && !has.has(b.dataset.f); });
    filters.hidden = has.size < 2;
  }
  shown.forEach(c => {
    const p = PROGRAM[c.program] || PROGRAM.other;
    const card = el('article', 'course glass fade'); card.dataset.p = c.program || 'other'; card.style.setProperty('--c', p.c);
    const im = el('div', 'cimg');
    const src = safeUrl(c.image_url || '');
    if (src) { const img = el('img'); img.src = src; img.alt = c.title || ''; img.loading = 'lazy'; im.appendChild(img); }
    im.appendChild(el('span', 'badge', p.label));
    if (c.status) im.appendChild(el('span', 'status' + (isClosed(c) ? ' off' : ''), c.status));
    card.appendChild(im);
    const b = el('div', 'cbody');
    b.appendChild(el('h3', '', c.title || ''));
    const meta = el('div', 'meta');
    if (c.date_text) meta.appendChild(el('span', '', '日期｜' + c.date_text));
    if (c.location) meta.appendChild(el('span', '', '地點｜' + c.location));
    if (meta.childNodes.length) b.appendChild(meta);
    if (c.summary) b.appendChild(el('p', 'sum', c.summary));
    card.appendChild(b);
    const f = el('div', 'cfoot');
    const det = el('a', 'btn btn-ghost', '看詳情');
    det.href = 'course.html?id=' + encodeURIComponent(c.id);
    det.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openCourse(c); });
    f.appendChild(det);
    if (!isClosed(c)) f.appendChild(signupLink(c));
    card.appendChild(f);
    card.style.cursor = 'pointer';
    card.addEventListener('click', e => { if (e.target.closest('a,button')) return; openCourse(c); });
    box.appendChild(card);
  });
  observe(box.querySelectorAll('.fade'));
}
if ($('filters')) $('filters').addEventListener('click', e => {
  const btn = e.target.closest('button'); if (!btn) return;
  document.querySelectorAll('#filters button').forEach(b => b.setAttribute('aria-pressed', b === btn));
  const f = btn.dataset.f;
  document.querySelectorAll('#courseList .course').forEach(c => c.hidden = f !== 'all' && c.dataset.p !== f);
});

/* ===== 活動花絮 ===== */
function renderGallery(list){
  const sec = $('gallery'), box = $('galleryList'); if (!sec || !box) return;
  box.textContent = '';
  const items = list.filter(p => safeUrl(p.image_url || ''));
  sec.hidden = !items.length;
  items.forEach(p => {
    const f = el('figure', 'fade'); const d = el('div', 'gi'); const img = el('img');
    img.src = safeUrl(p.image_url); img.alt = p.caption || '協會活動照片'; img.loading = 'lazy';
    d.appendChild(img); f.appendChild(d);
    if (p.caption) f.appendChild(el('figcaption', '', p.caption));
    box.appendChild(f);
  });
  observe(box.querySelectorAll('.fade'));
}

/* ===== 報名頁：選了哪一門課 ===== */
let chosenCourse = null, evTitleSet = '', S = {};
const normT = t => (t || '').replace(/[^0-9A-Za-z㐀-鿿]/g, '').toLowerCase();
// 選的課程就是後台「活動說明」那個活動時，沿用原本的活動資訊與報名名稱
const isMainEvent = c => { const a = normT(c && c.title), b = normT(evTitleSet); return !!a && !!b && (a.includes(b) || b.includes(a)); };
function fillCourseQ(){
  if (!chosenCourse) return;
  document.querySelectorAll('#dynForm .dq-q').forEach(box => {
    const lab = (box.querySelector('label') || {}).textContent || '';
    if (!/課程/.test(lab)) return;
    const t = chosenCourse.title || '', nt = normT(t);
    const opts = [...box.querySelectorAll('input[type=radio],input[type=checkbox],option')].filter(o => o.value);
    const hit = opts.find(o => normT(o.value) && (normT(o.value).includes(nt) || nt.includes(normT(o.value))));
    if (hit) { if (hit.tagName === 'OPTION') hit.selected = true; else hit.checked = true; return; }
    const f = box.querySelector('input[type=text],textarea');
    if (f && !f.value) f.value = t;
  });
}
function showChosen(title, meta){
  const box = $('chosen'); if (!box) return;
  $('chosenTitle').textContent = title || '';
  $('chosenMeta').textContent = meta || '';
  $('chosenMeta').hidden = !meta;
  box.hidden = !title;
}
let picking = false;          // 報名頁是否顯示「選擇課程」
let formMode = '';            // 本站報名表用哪一種：'dyn' 或 'legacy'
function selectCourse(c){
  chosenCourse = c;
  if (!$('signup')) return;
  const main = isMainEvent(c);
  if (picking) {
    document.querySelectorAll('#pickList .pick-opt').forEach(b => b.setAttribute('aria-checked', b.dataset.id === String(c.id)));
    $('pickMsg').textContent = '';
  } else {
    showChosen(c.title, [c.date_text && '日期｜' + c.date_text, c.location && '地點｜' + c.location].filter(Boolean).join('\n'));
    const st = $('signup-title');
    if (!main) { st.textContent = (c.title || '') + '｜報名'; $('signup-lead').textContent = ''; }
  }
  // 勞動部婦女AI課程才顯示補助資格注意事項
  const notice = $('notice'); if (notice) notice.hidden = !(main || (c.program || '') === 'women');
  const back = $('backLink');
  if (back && c.program) { const pg = { women:'ai.html', growth:'women.html', family:'family.html', kids:'kids.html' }[c.program]; if (pg) back.href = pg; }
  showFee(c);
  // 這門課有自己的外部報名表：顯示前往按鈕，隱藏本站報名表
  const ext = safeUrl(c.signup_url || '');
  showFormFor(ext);
  fillCourseQ();
}
/* 課程費用只在報名頁、選了課程之後才顯示（後台「課程與活動」或「網站設定」填寫） */
function feeOf(c){
  if (!c) return '';
  let fees = {}; try { fees = S.course_fees ? JSON.parse(S.course_fees) : {}; } catch (e) { fees = {}; }
  return (fees[c.id] || (isMainEvent(c) ? S.event_fee : '') || '').trim();
}
function showFee(c){
  const box = $('feeBox'); if (!box) return;
  const fee = feeOf(c);
  box.hidden = !fee;
  $('feeAmt').textContent = fee;
  const note = 'fee_note' in S ? S.fee_note : '此費用由學員先行繳納。符合資格者完成課程，並依規定向勞動部提出申請後，可獲退還。';
  $('feeNote').textContent = note;
  $('feeNote').hidden = !note;
}
function showFormFor(ext){
  const x = $('extSignup'); if (!x) return;
  x.hidden = !ext; if (ext) $('extSignupBtn').href = ext;
  const dw = $('dynWrap'), lf = $('form');
  if (dw) dw.hidden = !!ext || formMode !== 'dyn';
  if (lf) lf.hidden = !!ext || formMode !== 'legacy';
}
/* 報名頁：列出同一個計畫、還在招生的課程讓報名者選 */
function setupPicker(program){
  const box = $('coursePick'); if (!box) return;
  const opts = courseList.filter(c => (c.program || 'other') === program && !isClosed(c));
  // 後台「活動說明」的活動如果沒有建成課程，也放進選項（勞動部婦女AI課程）
  if (program === 'women' && evTitleSet && !opts.some(isMainEvent)) opts.unshift(eventCourse());
  if (opts.length < 2) return false;
  picking = true;
  const list = $('pickList'); list.textContent = '';
  opts.forEach(c => {
    const b = el('button', 'pick-opt'); b.type = 'button'; b.dataset.id = c.id;
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
    b.appendChild(el('span', 'pick-dot'));
    const t = el('span', 'pick-txt'); t.appendChild(el('b', '', c.title || ''));
    const m = [c.date_text && '日期｜' + c.date_text, c.location && '地點｜' + c.location].filter(Boolean).join('　');
    if (m) t.appendChild(el('small', '', m));
    if (safeUrl(c.signup_url || '')) t.appendChild(el('small', 'pick-ext', '使用外部報名表'));
    b.appendChild(t);
    b.addEventListener('click', () => { selectCourse(c); history.replaceState(null, '', 'signup.html?course=' + encodeURIComponent(c.id)); });
    list.appendChild(b);
  });
  $('chosen').hidden = true;
  $('signup-title').textContent = ((PROGRAM[program] || PROGRAM.other).label) + '｜報名表';
  $('signup-lead').textContent = '請先選擇要報名的課程，再填寫下方資料。';
  box.hidden = false;
  return true;
}
function eventCourse(){
  return { id:'event', title:S.event_title || evTitleSet, program:'women', date_text:S.event_date || '', location:(S.event_place || '').replace(/\s*\n\s*/g, ' '), signup_url:S.event_signup_url || '' };
}
function needPick(){
  if (picking && !chosenCourse) {
    $('pickMsg').textContent = '請先選擇要報名的課程';
    $('coursePick').scrollIntoView({ behavior:'smooth', block:'center' });
    return true;
  }
  return false;
}

/* ===== 說明會動態報名表（依後台題目產生，送到報名表程式） ===== */
let dynState = null;
function renderDyn(qs, api, confirmText, lineUrl){
  dynState = { qs, api, confirmText, lineUrl };
  const wrap = $('dynWrap'), form = $('dynForm'), ok = $('dynOk');
  form.textContent = ''; ok.hidden = true; ok.textContent = '';
  qs.forEach(q => {
    const box = el('div', 'dq-q'); box.dataset.qid = q.id;
    const lab = el('label', '', q.label || ''); if (q.required) lab.appendChild(el('i', '', '*'));
    box.appendChild(lab);
    const gid = 'dq-' + q.id;
    if (q.type === 'paragraph') { const t = el('textarea'); t.id = gid; box.appendChild(t); }
    else if (q.type === 'radio' || q.type === 'checkbox') {
      const g = el('div', 'dq-opts');
      (q.options || []).forEach(o => {
        const l = el('label', 'dq-opt'); const inp = el('input');
        inp.type = q.type === 'radio' ? 'radio' : 'checkbox'; inp.name = gid; inp.value = o;
        l.append(inp, document.createTextNode(o)); g.appendChild(l);
      });
      box.appendChild(g);
    }
    else if (q.type === 'dropdown') {
      const sel = el('select'); sel.id = gid;
      const first = el('option', '', '請選擇'); first.value = ''; sel.appendChild(first);
      (q.options || []).forEach(o => { const op = el('option', '', o); op.value = o; sel.appendChild(op); });
      box.appendChild(sel);
    }
    else { const t = el('input'); t.type = q.type === 'email' ? 'email' : 'text'; t.id = gid; if (q.type === 'email') t.autocomplete = 'email'; box.appendChild(t); }
    form.appendChild(box);
  });
  const hp = el('input'); hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off';
  hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0'; form.appendChild(hp);
  form.appendChild(el('p', 'dq-msg')); form.lastChild.id = 'dqMsg';
  const btn = el('button', 'btn btn-gold', '送出報名'); btn.type = 'submit'; btn.id = 'dqBtn'; form.appendChild(btn);
  form.onsubmit = submitDyn;
  form.hidden = false; wrap.hidden = false;
  fillCourseQ();
}
function readDyn(qs){
  const answers = {};
  qs.forEach(q => {
    const box = document.querySelector('#dynForm .dq-q[data-qid="' + q.id + '"]');
    let v = '';
    if (q.type === 'radio') { const c = box.querySelector('input:checked'); v = c ? c.value : ''; }
    else if (q.type === 'checkbox') v = [...box.querySelectorAll('input:checked')].map(i => i.value);
    else { const f = box.querySelector('textarea,input,select'); v = f ? f.value.trim() : ''; }
    answers[q.id] = v;
  });
  return answers;
}
async function submitDyn(e){
  e.preventDefault();
  const { qs, api, confirmText, lineUrl } = dynState;
  const msg = $('dqMsg'); msg.textContent = '';
  const hp = document.querySelector('#dynForm input[name=website]');
  if (hp && hp.value) { showDynOk(confirmText, lineUrl); return; } // 機器人填寫：假裝成功
  if (needPick()) return;
  const answers = readDyn(qs);
  for (const q of qs) {
    const v = answers[q.id]; const empty = !v || (Array.isArray(v) && !v.length);
    if (q.required && empty) { msg.textContent = '請填寫：' + q.label; document.querySelector('#dynForm .dq-q[data-qid="' + q.id + '"]').scrollIntoView({ behavior:'smooth', block:'center' }); return; }
    if (q.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { msg.textContent = 'Email 格式不正確'; return; }
  }
  const emailQ = qs.find(q => q.type === 'email');
  const email = emailQ ? answers[emailQ.id] : '';
  const btn = $('dqBtn'); btn.disabled = true; btn.textContent = '送出中…';
  try {
    const res = await fetch(api, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify({ action:'submit', answers, email }) });
    const out = await res.json();
    if (!out.ok) throw new Error(out.error || '送出失敗');
    saveDynSignup(qs, answers, email);
    showDynOk(confirmText, lineUrl);
  } catch (err) {
    msg.textContent = (err && /請填寫|不正確|尚未/.test(err.message || '')) ? err.message : '送出失敗，請稍後再試，或直接聯絡協會。';
    btn.disabled = false; btn.textContent = '送出報名';
  }
}
/* 同時把新報名存進後台「報名名單」 */
function saveDynSignup(qs, answers, email){
  try {
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return;
    const labeled = {};
    qs.forEach(q => { labeled[q.label] = answers[q.id]; });
    const fee = feeOf(chosenCourse); if (fee) labeled['課程費用'] = fee;
    const evName = chosenCourse ? chosenCourse.title : $('signup-title').textContent;
    const row = { event: (evName || '').slice(0, 200), answers: labeled, email: email || null };
    const h = { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (/^eyJ/.test(CFG.supabaseAnonKey)) h.Authorization = 'Bearer ' + CFG.supabaseAnonKey;
    fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/hg_signups', { method: 'POST', headers: h, body: JSON.stringify(row), keepalive: true }).catch(() => {});
  } catch (e) { /* 後台存檔失敗不影響報名結果 */ }
}
function showDynOk(confirmText, lineUrl){
  const ok = $('dynOk'); ok.textContent = '';
  ok.appendChild(el('h3', '', '報名成功，謝謝您！'));
  ok.appendChild(el('p', '', confirmText || '我們已收到您的報名。'));
  if (lineUrl) { const a = el('a', 'btn btn-gold', '加入協會 LINE 官方帳號 →'); a.href = lineUrl; a.target = '_blank'; a.rel = 'noopener'; ok.appendChild(a); }
  $('dynForm').hidden = true;
  ok.hidden = false; ok.scrollIntoView({ behavior:'smooth', block:'center' });
}

/* ===== 套用後台「網站設定」 ===== */
function applySettings(rows){
  const s = {}; rows.forEach(r => s[r.key] = r.value || ''); S = s;
  evTitleSet = s.event_form_title || s.event_title || '';
  if (s.announcement && $('announce')) {
    const a = $('announce'); a.textContent = '';
    a.appendChild(el('span', 'ann-tag', '最新消息'));
    a.appendChild(document.createTextNode(s.announcement));
    // 舊網址（athenalee768.github.io）自動換成目前網站的網址
    const link = safeUrl((s.announcement_link || '').replace(/^https?:\/\/athenalee768\.github\.io\/hopegate\//i, new URL('.', location.href).href));
    if (link) {
      a.appendChild(document.createTextNode(' '));
      const x = el('a', 'ann-btn', '了解更多 →'); x.href = link;
      const cid = (link.match(/course\.html\?id=([0-9a-f-]{36})/i) || [])[1];
      if (cid) {
        // 公告連到某一門課：在目前頁面跳出課程小視窗，不另開視窗。
        // 先找「課程名稱和公告文字相同」的課，找不到才用連結裡的課程編號（避免連結貼錯課）
        x.href = 'course.html?id=' + cid;
        const annT = normT(s.announcement);
        const evT = normT(s.event_title);
        x.addEventListener('click', e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          const same = t => t && annT && (annT.includes(t) || t.includes(annT));
          const c = courseList.find(k => same(normT(k.title)));
          if (c) { e.preventDefault(); openCourse(c); return; }
          // 公告就是後台「活動說明」的活動：跳出活動說明小視窗
          if (same(evT)) { e.preventDefault(); openEvent(s); return; }
          const byId = courseList.find(k => String(k.id) === cid);
          if (byId) { e.preventDefault(); openCourse(byId); }
        });
      } else if (new URL(link).origin !== location.origin) { x.target = '_blank'; x.rel = 'noopener'; }
      a.appendChild(x);
    }
    a.hidden = false;
  }
  if (s.contact_email) document.querySelectorAll('[data-set="contact_email"]').forEach(n => n.textContent = s.contact_email);
  // 活動說明（勞動部婦女AI課程頁的海報旁文字）
  const EVT = { event_tag:'ev-tag', event_title:'ev-title', event_slogan:'ev-slogan', event_date:'ev-date', event_place:'ev-place', event_target:'ev-target', event_content:'ev-content', event_start:'ev-start', event_note:'ev-note' };
  Object.keys(EVT).forEach(k => {
    if (!(k in s)) return;
    const n = $(EVT[k]); if (!n) return;
    n.textContent = s[k]; n.style.whiteSpace = 'pre-line';
    const box = n.tagName === 'DD' ? n.parentElement : n;
    box.style.display = s[k] ? '' : 'none';
  });
  const pu = safeUrl(s.poster_url || '');
  if (pu && $('posterImg')) { $('posterImg').src = pu; $('posterLink').href = pu; $('posterLink').hidden = false; }
  // 有設定「活動報名連結」：報名按鈕直接連到外部報名表
  const sig = safeUrl(s.event_signup_url || '');
  if (sig) document.querySelectorAll('[data-event-signup]').forEach(a => { a.href = sig; a.target = '_blank'; a.rel = 'noopener'; });
  if ('music_url' in s) setupMusic(s.music_url);
  const line = safeUrl(s.line_url || '');
  if (line && $('lineBtn')) { const b = $('lineBtn'); b.href = line; b.hidden = false; }

  // 報名頁
  if ($('signup')) {
    formMode = $('form') && !PREVIEW ? 'legacy' : '';
    $('signup-title').textContent = s.event_form_title || ((s.event_title || '說明會') + '｜報名');
    $('signup-lead').textContent = s.event_form_lead || '';
    showChosen(s.event_title || '', [s.event_date && '日期｜' + s.event_date, s.event_place && '地點｜' + s.event_place.replace(/\s*\n\s*/g, ' ')].filter(Boolean).join('\n'));
    if (sig) {
      // 活動改用外部報名表：隱藏本站表單，顯示前往按鈕
      ['form', 'gform', 'dynWrap'].forEach(id => { const n = $(id); if (n) n.hidden = true; });
      formMode = '';
      const x = $('extSignup'); x.hidden = false; $('extSignupBtn').href = sig;
      return;
    }
    let efQs = [];
    try { efQs = s.event_form ? JSON.parse(s.event_form) : []; } catch (e) { efQs = []; }
    const api = safeUrl(s.form_api_url || '');
    if (efQs.length && api) {
      ['form', 'gform'].forEach(id => { const n = $(id); if (n) n.hidden = true; });
      renderDyn(efQs, api, s.event_form_confirm || '', line);
      formMode = 'dyn';
    }
  }
}

/* ===== 讀取後台資料 ===== */
function done(){ if (!musicSet) setupMusic(DEFAULT_MUSIC); document.body.classList.add('loaded'); }
if (!PREVIEW && CFG.supabaseUrl && CFG.supabaseAnonKey) {
  const pC = sb('hg_courses', 'select=*&published=eq.true&order=sort.asc,created_at.desc').then(renderCourses).catch(() => {});
  if ($('gallery')) sb('hg_photos', 'select=*&published=eq.true&order=sort.asc,created_at.desc').then(renderGallery).catch(() => {});
  const pS = sb('hg_settings', 'select=key,value').then(applySettings).catch(() => {});
  Promise.all([pC, pS]).then(() => {
    if ('hideMain' in document.body.dataset) renderCourses(courseList);
    // 報名頁網址帶 ?course=課程編號 時，換成那門課
    const wantId = new URLSearchParams(location.search).get('course');
    if ($('signup')) {
      const c = wantId === 'event' ? eventCourse() : wantId ? courseList.find(x => String(x.id) === wantId) : null;
      setupPicker(c ? (c.program || 'other') : 'women');
      if (c) selectCourse(c);
    }
  }).finally(done);
} else done();

/* ===== 首頁的「了解計畫」、各頁「協會的其他計畫」的「看計畫」：在小視窗打開計畫頁，不換頁 ===== */
(function(){
  const PAGES = { 'women.html':'women', 'family.html':'family', 'kids.html':'kids' };
  if (EMBED) return;
  const HOME = !!$('entryGrid');   // 首頁：所有計畫連結都用小視窗；其他頁：只有「協會的其他計畫」
  let modal = null, pushed = false;
  function build(){
    modal = el('div', 'pg-modal'); modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', '計畫介紹');
    const box = el('div', 'pg-box');
    const x = el('button', 'pg-x'); x.type = 'button'; x.setAttribute('aria-label', '關閉'); x.append(el('b', '', '×'), document.createTextNode('關閉'));
    const ld = el('div', 'pg-loading', '載入中…');
    box.append(ld, x); modal.appendChild(box); document.body.appendChild(modal);
    x.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
    addEventListener('message', e => { if (e.origin === location.origin && e.data === 'hg-close-program' && !modal.hidden) close(); });
    addEventListener('popstate', () => { if (!modal.hidden && !(history.state && history.state.hgProgram)) { pushed = false; hide(); } });
  }
  function open(page, push){
    if (!modal) build();
    const box = modal.querySelector('.pg-box');
    const old = box.querySelector('iframe'); if (old) old.remove();
    box.querySelector('.pg-loading').hidden = false;
    const f = document.createElement('iframe');
    f.title = '計畫介紹'; f.src = page + '?embed=1';
    f.addEventListener('load', () => { box.querySelector('.pg-loading').hidden = true; try { f.contentWindow.focus(); } catch (e) {} });
    box.insertBefore(f, box.querySelector('.pg-x'));
    modal.hidden = false; document.body.style.overflow = 'hidden';
    if (push !== false) { history.pushState({ hgProgram: page }, '', '#' + PAGES[page]); pushed = true; }
    modal.querySelector('.pg-x').focus();
  }
  function hide(){
    if (!modal) return;
    modal.hidden = true; document.body.style.overflow = '';
    const f = modal.querySelector('iframe'); if (f) f.remove();
  }
  function close(){
    if (pushed && history.state && history.state.hgProgram) { pushed = false; history.back(); hide(); }
    else { hide(); if (/^#(women|family|kids)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const page = PAGES[a.getAttribute('href')]; if (!page) return;
    if (!HOME && !a.closest('.others-sec')) return;
    e.preventDefault(); open(a.getAttribute('href'));
  });
  // 分享的網址帶 #women、#family、#kids 時，直接打開那個計畫
  function fromHash(){
    const h = location.hash.slice(1).replace(/^prog-/, '');
    const hit = Object.keys(PAGES).find(k => PAGES[k] === h);
    if (hit && (!modal || modal.hidden)) open(hit, false);
  }
  if (HOME) { fromHash(); addEventListener('hashchange', fromHash); }
})();

/* ===== 舊版說明會報名表 → Google 表單（後台沒有設定題目時才會用到） ===== */
(function(){
  const form = $('form'), ok = $('success'), gform = $('gform');
  if (!form) return;
  const E = GFORM.entry;
  if (!PREVIEW) { form.hidden = false; if (gform) gform.hidden = true; }
  const box = q => form.querySelector('[data-q="'+q+'"]');
  const setErr = (q, msg) => { const b = box(q); if (!b) return; b.classList.toggle('err', !!msg); b.querySelector('.errmsg').textContent = msg || ''; };
  const v = n => (form.elements[n] && form.elements[n].value || '').trim();
  const picked = n => { const i = form.querySelector('input[name="'+n+'"]:checked'); return i ? i.value : ''; };
  form.addEventListener('input', e => { const b = e.target.closest('[data-q]'); if (b) setErr(b.dataset.q, ''); });
  form.addEventListener('change', e => { const b = e.target.closest('[data-q]'); if (b) setErr(b.dataset.q, ''); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (needPick()) return;
    const checks = [
      ['name', v('name'), '請填寫姓名'],
      ['phone', /^\+?\d{8,12}$/.test(v('phone').replace(/[\s()-]/g,'')), '請填寫可聯絡的電話號碼，例如 0912345678'],
      ['email', !v('email') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')), 'Email 格式不正確，也可以留空'],
      ['city', v('city'), '請選擇居住縣市'],
      ['age', picked('age'), '請選擇年齡區間'],
      ['status', picked('status'), '請選擇目前狀態'],
      ['level', picked('level'), '請選擇 AI 熟悉程度']
    ];
    let first = null;
    checks.forEach(([q, good, msg]) => { setErr(q, good ? '' : msg); if (!good && !first) first = q; });
    if (first) { const x = box(first).querySelector('input,select'); x && x.focus(); box(first).scrollIntoView({block:'center', behavior:'smooth'}); return; }
    const data = { name:v('name'), phone:v('phone'), line:v('line'), email:v('email'), city:v('city'), age:picked('age'), status:picked('status'), level:picked('level'), hope:v('hope'), referrer:v('referrer'), topics:[...form.querySelectorAll('input[name="topics"]:checked')].map(i => i.value) };
    const params = new URLSearchParams();
    const add = (k, val) => { if (!E[k] || val === '') return; params.append('entry.' + E[k], val); };
    Object.keys(data).forEach(k => Array.isArray(data[k]) ? data[k].forEach(t => add(k, t)) : add(k, data[k]));
    const btn = $('submitBtn');
    btn.disabled = true; btn.textContent = '送出中…';
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      btn.disabled = false; btn.textContent = '送出報名';
      $('success-title').textContent = data.name + '，報名成功！';
      form.hidden = true; ok.hidden = false;
      $('signup').scrollIntoView({behavior:'smooth'});
    };
    const gfUrl = 'https://docs.google.com/forms/d/e/' + GFORM.id + '/formResponse';
    const sendGF = fetch(gfUrl, { method:'POST', mode:'no-cors', body:params, keepalive:true })
      .catch(() => { try { navigator.sendBeacon && navigator.sendBeacon(gfUrl, params); } catch(e) {} });
    let sendDB = Promise.resolve();
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
      const row = { name:data.name, phone:data.phone, line:data.line, email:data.email, city:data.city, age:data.age, status:data.status, level:data.level, topics:data.topics.join('、'), hope:data.hope, referrer:data.referrer };
      const h = { apikey:CFG.supabaseAnonKey, 'Content-Type':'application/json', Prefer:'return=minimal' };
      if (/^eyJ/.test(CFG.supabaseAnonKey)) h.Authorization = 'Bearer ' + CFG.supabaseAnonKey;
      sendDB = fetch(CFG.supabaseUrl.replace(/\/$/,'') + '/rest/v1/hg_signups', { method:'POST', headers:h, body:JSON.stringify(row), keepalive:true }).catch(() => {});
    }
    Promise.all([sendGF, sendDB]).finally(finish);
    setTimeout(finish, 8000);
  });
  $('again').onclick = () => { form.reset(); ok.hidden = true; form.hidden = false; };
})();
})();
