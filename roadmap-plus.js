/* roadmap-plus.js — صفحة Career Roadmaps: قايمة المسارات كخطوط مترو، والمسار المفتوح (#devops) بمحطاته وعلامات «خلصته».
   التقدّم واحد مع Job Hunter (نفس الدومين): لو المستخدم فتح Job Hunter قبل كده بنقرا ونكتب في سجله هو كمان. */
(function () {
  'use strict';
  if (!window.Kit || !window.ROADMAPS || window.RoadmapPlus) return;
  var T = Kit.T, G = Kit.get, esc = Kit.esc, NS = Kit.id + ':', AR = T('1', '0') === '1', MAPS = window.ROADMAPS, JH = '../job-hunter/#/learn/roadmaps', JHKEY = 'job-hunter:roadmaps';
  var app = document.getElementById('app'), q = '';
  var tr = function (p) { return AR ? p[1] || p[0] : p[0]; };
  var nf = new Intl.NumberFormat(AR ? 'ar-EG' : 'en-US'), n = function (x) { return nf.format(x); }, pc = function (x) { return n(x) + (AR ? '٪' : '%'); };
  function rd(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { Kit.toast(T('المساحة خلصت، العلامة ماتحفظتش', 'Storage is full, so that tick was not saved'), 'err'); return false; } }
  var obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  var byId = function (id) { return MAPS.filter(function (m) { return m.id === id; })[0]; };
  var keysOf = function (m) { var o = []; m.steps.forEach(function (s, si) { s.items.forEach(function (_, ii) { o.push(si + '-' + ii); }); }); return o; };

  /* ---------- التقدّم ---------- */
  var P = {}, pin = '';
  var jhState = function () { var s = rd(JHKEY, null); return s && s.migrated ? s : null; };   // Job Hunter اتفتح هنا قبل كده
  function load() {
    P = obj(rd(NS + 'progress', {})); pin = String(rd(NS + 'pin', '') || '');
    var s = jhState(); if (!s) return;
    s.progress = obj(s.progress);
    if (!rd(NS + 'linked', 0)) {     // أول ربط: اتحاد الاتنين، ومن بعدها سجل Job Hunter هو المرجع
      MAPS.forEach(function (m) { keysOf(m).forEach(function (k) { if (obj(P[m.id])[k]) (s.progress[m.id] = obj(s.progress[m.id]))[k] = true; }); });
      if (pin && !s.pin) s.pin = pin;
      if (wr(JHKEY, s)) wr(NS + 'linked', 1);
    }
    P = {}; MAPS.forEach(function (m) { P[m.id] = Object.assign({}, obj(s.progress[m.id])); }); pin = s.pin || '';
    var L = obj(obj(rd('job-hunter:learn', {})).done);                                        // درس خلص في خطة المذاكرة = بند خلص هنا
    MAPS.forEach(function (m) { keysOf(m).forEach(function (k) { if (L['rm-' + m.id + '-' + k]) P[m.id][k] = 1; }); });
  }
  function save(m, k, on) {
    wr(NS + 'progress', P); var s = jhState(); if (!s) return;
    s.progress = obj(s.progress); var p = s.progress[m.id] = obj(s.progress[m.id]);
    (k ? [k] : keysOf(m)).forEach(function (x) { if (on) p[x] = true; else delete p[x]; }); wr(JHKEY, s);
    if (!on) { var L = rd('job-hunter:learn', null), hit = 0; if (L && L.done) { (k ? [k] : keysOf(m)).forEach(function (x) { var id = 'rm-' + m.id + '-' + x; if (L.done[id]) { delete L.done[id]; hit = 1; } }); if (hit) wr('job-hunter:learn', L); } }
  }
  function setPin(id) { pin = id; wr(NS + 'pin', pin); var s = jhState(); if (s) { s.pin = pin; wr(JHKEY, s); } }
  var isDone = function (m, k) { return !!obj(P[m.id])[k]; };
  function count(m, si) { var ks = keysOf(m).filter(function (k) { return si == null || k.indexOf(si + '-') === 0; }), d = ks.filter(function (k) { return isDone(m, k); }).length; return { d: d, all: ks.length, pct: ks.length ? Math.round(d / ks.length * 100) : 0 }; }
  var state = function (m, si) { var c = count(m, si); return !G('track') || !c.d ? '' : c.d === c.all ? 'full' : 'part'; };
  var STATE = { full: T('خلصت', 'done'), part: T('بدأتها', 'started'), '': '' };

  /* ---------- الرسم ---------- */
  var LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 25V13a6 6 0 0 1 6-6h13" fill="none" stroke="var(--primary)" stroke-width="4"/><circle cx="6" cy="25" r="4" fill="var(--paper)" stroke="var(--primary)" stroke-width="3"/><circle cx="25" cy="7" r="4" fill="var(--primary)" stroke="var(--primary)" stroke-width="3"/></svg>';
  function shell(inner) {
    return '<div class="wrap"><div class="top"><a class="brand" href="#" data-home>' + LOGO + '<span>Career Roadmaps</span></a><button type="button" class="lang" data-a="lang" lang="' + (AR ? 'en' : 'ar') + '" aria-label="' + (AR ? 'Switch to English' : 'التبديل للعربي') + '">' + (AR ? 'EN' : 'ع') + '</button></div><main>' + inner + '</main>' +
      '<footer>' + T('تقدّمك محفوظ على الجهاز ده. الموقع بيشتغل من غير نت بعد أول زيارة.', 'Your progress is saved on this device. The site works offline after the first visit.') + '</footer></div>';
  }
  function jhBox(m) {
    return '<aside class="jh"><div><h2>' + (m ? T('خد المسار ده كخطة يومية', 'Turn this path into a daily plan') : T('المسارات دي جوه Job Hunter كمان', 'These paths are inside Job Hunter too')) + '</h2><p>' +
      T('هناك كل بند بيبقى درس بميعاد على قد وقتك، والعلامات اللي هنا بتبان هناك.', 'There, each item becomes a lesson scheduled around your time, and the ticks you make here show up there.') + '</p></div><a class="btn main" href="' + JH + (m ? '/' + m.id : '') + '">' + T('افتح في Job Hunter', 'Open in Job Hunter') + '</a></aside>';
  }
  function hits(m) {
    if (!q) return true; var f = function (x) { return String(x).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); };
    return f([m.t, m.desc, m.card, m.skills, m.steps.map(function (s) { return [s.t, s.desc, s.items, s.tools]; })].join(' ')).indexOf(f(q)) >= 0;
  }
  function sorted() {
    var rank = function (m) { var x = count(m).pct; return x > 0 && x < 100 ? 2 : x === 0 ? 1 : 0; };
    return MAPS.slice().sort(function (a, b) {
      if ((a.id === pin) !== (b.id === pin)) return a.id === pin ? -1 : 1;
      if (G('sort') === 'progress') { if (rank(a) !== rank(b)) return rank(b) - rank(a); if (count(a).pct !== count(b).pct) return count(b).pct - count(a).pct; }
      return MAPS.indexOf(a) - MAPS.indexOf(b);
    });
  }
  function rows() {
    var on = G('track') && G('onCards'), list = sorted().filter(hits);
    return list.length ? list.map(function (m) {
      var c = count(m);
      return '<li class="map" style="--c:var(--l-' + m.id + ')"><a href="#' + m.id + '"><div><h2>' + esc(tr(m.t)) + '</h2><p class="d">' + esc(tr(m.card)) + '</p>' + (pin === m.id ? '<span class="mine">' + T('مساري', 'My path') + '</span>' : '') + '</div>' +
        '<ol class="stops">' + m.steps.map(function (s, si) { var st = state(m, si); return '<li class="' + st + '">' + esc(tr(s.t)) + (st ? '<span class="sr"> (' + STATE[st] + ')</span>' : '') + '</li>'; }).join('') + '</ol>' +
        (on && c.d ? '<span class="pct num">' + pc(c.pct) + '<small>' + n(c.d) + T(' من ', ' of ') + n(c.all) + '</small></span>' : '<span class="pct"><small>' + n(c.all) + T(' بند', ' items') + '</small></span>') + '</a></li>';
    }).join('') : '';
  }
  function home() {
    document.title = 'Career Roadmaps';
    app.innerHTML = shell('<div class="intro"><h1>' + T('اختار خط، وامشي محطة محطة', 'Pick a line. Go stop by stop.') + '</h1><p>' + T('ست مسارات لشغل التقنية. كل مسار أربع محطات، وعلّم كل حاجة خلصتها.', 'Six paths into tech work. Each has four stops; tick things off as you finish them.') + '</p></div>' +
      '<div class="find"><input type="search" id="rp-q" value="' + esc(q) + '" placeholder="' + T('دوّر على مهارة أو أداة، زي Docker', 'Search a skill or tool, like Docker') + '" aria-label="' + T('بحث', 'Search') + '"' + (G('search') ? '' : ' hidden') + '></div>' +
      '<ul class="maps">' + rows() + '</ul><p class="none" role="status"' + (rows() ? ' hidden' : '') + '>' + T('مفيش مسار فيه الكلمة دي. جرّب كلمة أقصر.', 'No path mentions that. Try a shorter word.') + '</p>' + jhBox());
  }
  function toolUrl(name) { var g = G('toolLinks'), e = encodeURIComponent(name + ' tutorial'); return g === 'off' ? '' : g === 'google' ? 'https://www.google.com/search?q=' + e : 'https://www.youtube.com/results?search_query=' + e; }
  function one(m) {
    var on = G('track'), c = count(m); document.title = tr(m.t) + ' · Career Roadmaps';
    app.innerHTML = shell('<a class="back" href="#" data-home>' + T('→ كل المسارات', '← All paths') + '</a><article class="one" style="--c:var(--l-' + m.id + ')"><header><h1 tabindex="-1">' + esc(tr(m.t)) + '</h1><p>' + esc(tr(m.desc)) + '</p>' +
      (on ? '<div class="prog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + c.pct + '" aria-label="' + T('تقدّمك', 'Your progress') + '"><i style="width:' + c.pct + '%"></i></div><b class="num">' + n(c.d) + T(' من ', ' of ') + n(c.all) + '</b></div>' : '') +
      '<div class="acts"><button type="button" class="btn' + (pin === m.id ? ' on' : '') + '" data-a="pin" aria-pressed="' + (pin === m.id) + '">' + (pin === m.id ? T('ده مساري', 'This is my path') : T('خليه مساري', 'Make it my path')) + '</button><button type="button" class="btn" data-a="share">' + T('شارك', 'Share') + '</button><button type="button" class="btn" data-a="print">' + T('اطبع', 'Print') + '</button>' + (on && c.d ? '<button type="button" class="btn" data-a="reset">' + T('ابدأ من الأول', 'Start over') + '</button>' : '') + '</div></header>' +
      (on && c.d === c.all && G('celebrate') ? '<p class="fin" role="status">' + T('خلصت الخط كله: ' + n(c.all) + ' بند.', 'You finished the whole line: ' + n(c.all) + ' items.') + '</p>' : '') +
      '<ol class="steps">' + m.steps.map(function (s, si) {
        var k = count(m, si), full = on && k.d === k.all;
        return '<li class="step' + (full ? ' full' : '') + '"' + (full && G('hideDone') ? ' hidden' : '') + '><span class="stop num" aria-hidden="true">' + n(si + 1) + '</span><section><h2>' + esc(tr(s.t)) + (on ? '<small class="num">' + n(k.d) + T(' من ', ' of ') + n(k.all) + '</small>' : '') + '</h2><p class="d">' + esc(tr(s.desc)) + '</p>' +
          '<ul class="items' + (on ? '' : ' plain') + '">' + s.items.map(function (it, ii) { var key = si + '-' + ii; return '<li>' + (on ? '<label><input type="checkbox" data-k="' + key + '"' + (isDone(m, key) ? ' checked' : '') + '><span>' + esc(tr(it)) + '</span></label>' : esc(tr(it))) + '</li>'; }).join('') + '</ul>' +
          (s.tools.length ? '<p class="tools"><span class="l">' + T('أدوات:', 'Tools:') + '</span>' + s.tools.map(function (t) { var u = toolUrl(t); return u ? '<a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : '<span>' + esc(t) + '</span>'; }).join('') + '</p>' : '') + '</section></li>';
      }).join('') + '</ol></article>' + jhBox(m));
  }
  var cur = function () { return byId((location.hash || '').slice(1)); };
  function paint() { var m = cur(); if (m) one(m); else home(); }
  function route() { var m = cur(); paint(); if (m) wr(NS + 'last', m.id); scrollTo(0, 0); var h = m && app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  /* ---------- الأحداث ---------- */
  app.addEventListener('click', function (e) {
    if (e.target.closest('[data-home]')) { e.preventDefault(); var id = (cur() || {}).id; history.pushState(null, '', location.pathname + location.search); route(); var a = id && app.querySelector('.map a[href="#' + id + '"]'); if (a) a.focus(); return; }
    var b = e.target.closest('[data-a]'), m = cur(); if (!b) return; var a2 = b.dataset.a;
    if (a2 === 'lang') { Kit.set('uiLang', AR ? 'en' : 'ar'); location.reload(); }
    else if (a2 === 'pin') { setPin(pin === m.id ? '' : m.id); paint(); app.querySelector('[data-a=pin]').focus(); }
    else if (a2 === 'print') window.print();
    else if (a2 === 'reset') { if (window.confirm(T('تشيل كل العلامات من المسار ده؟', 'Clear every tick in this path?'))) { P[m.id] = {}; save(m, null, false); paint(); } }
    else if (a2 === 'share') {
      var url = location.href.split('#')[0] + '#' + m.id;
      if (navigator.share) navigator.share({ title: tr(m.t), url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { Kit.toast(T('اللينك اتنسخ', 'Link copied'), 'ok'); }, function () { window.prompt(T('انسخ اللينك', 'Copy the link'), url); });
      else window.prompt(T('انسخ اللينك', 'Copy the link'), url);
    }
  });
  app.addEventListener('change', function (e) {
    var k = e.target.dataset.k, m = cur(); if (!k || !m) return;
    (P[m.id] = obj(P[m.id])); if (e.target.checked) P[m.id][k] = 1; else delete P[m.id][k];
    save(m, k, e.target.checked); paint(); var i = app.querySelector('[data-k="' + k + '"]'); if (i) i.focus({ preventScroll: true });
  });
  app.addEventListener('input', function (e) { if (e.target.id !== 'rp-q') return; q = e.target.value.trim(); var r = rows(); app.querySelector('.maps').innerHTML = r; app.querySelector('.none').hidden = !!r; });
  addEventListener('hashchange', route); addEventListener('popstate', function () { if (!location.hash) route(); });
  addEventListener('storage', function (e) { if (e.key === JHKEY || e.key === NS + 'progress') { load(); paint(); } });
  document.addEventListener('keydown', function (e) { var h = document.getElementById('kit-host'); if (e.key === 'Escape' && cur() && !(h && h.shadowRoot && h.shadowRoot.querySelector('.ov'))) { history.pushState(null, '', location.pathname + location.search); route(); } });

  /* ---------- الإعدادات (نفس المفاتيح القديمة) ---------- */
  Kit.define({
    title: T('إعدادات المسارات', 'Roadmap settings'),
    look: { theme: { default: 'auto', metaDark: '#10152a' }, accent: { vars: ['--primary'], default: '#24479e', derive: { '--on': 'text' } }, scale: {}, motion: true },
    groups: [
      { id: 'track', title: T('متابعة التقدّم', 'Progress tracking'), items: [
        { key: 'track', type: 'toggle', default: true, label: T('علّم اللي خلصته', 'Track what I’ve finished'), onChange: paint },
        { key: 'onCards', type: 'toggle', default: true, label: T('النسبة في القايمة', 'Show progress in the list'), showIf: function (g) { return g('track'); }, onChange: paint },
        { key: 'hideDone', type: 'toggle', default: false, label: T('اخفي المحطات اللي خلصت كلها', 'Hide fully finished stops'), showIf: function (g) { return g('track'); }, onChange: paint },
        { key: 'celebrate', type: 'toggle', default: true, label: T('رسالة لما أخلص مسار', 'Message when I finish a path'), showIf: function (g) { return g('track'); }, onChange: paint },
        { key: 'sort', type: 'select', default: 'default', label: T('ترتيب المسارات', 'Path order'), options: [['default', T('الأصلي', 'Original')], ['progress', T('اللي بدأته الأول', 'In progress first')]], onChange: paint }
      ] },
      { id: 'tools', title: T('أدوات', 'Tools'), items: [
        { key: 'search', type: 'toggle', default: true, label: T('خانة البحث', 'Search box'), onChange: function () { q = ''; paint(); } },
        { key: 'toolLinks', type: 'select', default: 'youtube', label: T('الدوس على اسم أداة يفتح', 'Tapping a tool opens'), options: [['youtube', 'YouTube'], ['google', 'Google'], ['off', T('ولا حاجة', 'Nothing')]], onChange: paint },
        { key: 'resume', type: 'toggle', default: false, label: T('افتح آخر مسار كنت فيه', 'Reopen my last path'), hint: T('أول ما الصفحة تفتح', 'When the page loads') },
        { key: 'uiLang', type: 'select', default: AR ? 'ar' : 'en', label: T('اللغة', 'Language'), options: [['en', 'English'], ['ar', 'العربية']], noReset: true, onChange: function () { setTimeout(function () { location.reload(); }, 150); } }
      ] }
    ],
    install: true,
    data: { keys: [NS + 'progress', NS + 'pin', NS + 'last'] }
  });

  load();
  if (!location.hash && G('resume')) { var last = byId(rd(NS + 'last', '')); if (last) history.replaceState(null, '', '#' + last.id); }
  paint();
  Kit.pwa('sw.js');
  window.RoadmapPlus = { maps: MAPS, pct: function (id) { var m = byId(id); return m ? count(m).pct : 0; }, progress: function () { return P; } };
})();
