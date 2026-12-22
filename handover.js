/* handover.js — الموقع ده بقى صفحة تحويل: الخرايط كلها جوه Job Hunter (قرار صاحب الموقع: موقع واحد).
   1) بيتأكد إن Job Hunter موجود وفيه المسار المطلوب  2) بينقل التقدّم المحفوظ  3) بيحوّل (#devops ← job-hunter/#/learn/roadmaps/devops).
   لو Job Hunter مش واصل (مفيش نت مثلًا) أو مافيهوش المسار: بيفتح الصفحة الكاملة هنا زي ما كانت. النسخة الكاملة لوحدها في فرع full-roadmaps.
   ‎?full‎ في العنوان بيفتح الصفحة الكاملة من غير تحويل. */
(function () {
  'use strict';
  var NS = 'road-maps-career-:', JHKEY = 'job-hunter:roadmaps', HOME = '../job-hunter/', WAIT = 2000;
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  var obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  var kit = obj(rd('kit:road-maps-career-', {})), app = document.getElementById('app');
  var ar = kit.uiLang ? kit.uiLang === 'ar' : /^ar\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '');
  var T = function (a, e) { return ar ? a : e; };
  document.documentElement.lang = ar ? 'ar' : 'en'; document.documentElement.dir = ar ? 'rtl' : 'ltr';

  function full() {     // الصفحة الكاملة، في نفس العنوان ونفس الـhash
    var st = document.querySelector('style'); if (st) st.remove();
    window.KIT_CONFIG = { id: 'road-maps-career-', name: 'Career Roadmaps', accent: '#24479e', fab: { pos: 'bl' }, lang: ar ? 'ar' : 'en' };
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'roadmap-plus.css'; document.head.appendChild(css);
    ['app-kit.js', 'roadmaps-data.js', 'roadmap-plus.js'].forEach(function (f) { var s = document.createElement('script'); s.src = f; s.async = false; document.head.appendChild(s); });
  }
  // اللي Job Hunter عنده: بنقرا أرقام المسارات والبنود من ملفه نفسه. مفيش رد خلال 5 ثواني = مش واصل
  function check() {
    var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 5000);
    return fetch(HOME + 'js/learn/roadmaps.js', { cache: 'no-cache', signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (s) {
      clearTimeout(t); var ids = (s.match(/\{ id: '([a-z-]+)', t: \[/g) || []).map(function (x) { return x.split("'")[1]; }); if (!ids.length || s.indexOf(JHKEY) < 0) throw 0; return ids;
    });
  }
  // نفس الدومين فالتخزين واحد. لو Job Hunter اتفتح هنا قبل كده بندمج مرة واحدة؛ لو أول مرة، هو بينقل القديم لوحده أول ما يفتح
  function carry() {
    var s = rd(JHKEY, null);
    if (s && s.migrated && !rd(NS + 'linked', 0)) {
      var old = obj(rd(NS + 'progress', {})), pin = rd(NS + 'pin', ''); s.progress = obj(s.progress);
      Object.keys(old).forEach(function (id) { Object.keys(obj(old[id])).forEach(function (k) { if (old[id][k] && /^\d+-\d+$/.test(k)) (s.progress[id] = obj(s.progress[id]))[k] = true; }); });
      if (typeof pin === 'string' && pin && !s.pin) s.pin = pin;
      if (!wr(JHKEY, s)) return false; wr(NS + 'linked', 1);
    }
    var k = obj(rd('kit:job-hunter', {})); if (!k.uiLang && kit.uiLang) { k.uiLang = kit.uiLang; wr('kit:job-hunter', k); }
    return true;
  }
  function show(to) {
    app.innerHTML = '<main class="go"><h1>' + T('خرايط المسارات بقت جوه Job Hunter', 'Career Roadmaps is now part of Job Hunter') + '</h1><p role="status">' +
      T('نفس المسارات، وتقدّمك جاي معاك. بنفتحها لك دلوقتي.', 'Same paths, and your progress comes with you. Opening it now.') + '</p><a>' + T('افتح Job Hunter', 'Open Job Hunter') + '</a></main>';
    app.querySelector('a').href = to;
  }

  var id = location.hash.slice(1), last = rd(NS + 'last', '');
  if (!id && kit.resume && typeof last === 'string') id = last;
  if (/[?&]full\b/.test(location.search)) return full();
  check().then(function (ids) {
    if (/^[a-z-]+$/.test(id) && ids.indexOf(id) < 0 && ['devops', 'ai', 'backend', 'frontend', 'data', 'design'].indexOf(id) >= 0) return full();   // مسار عندنا ومش عندهم
    if (!carry()) return full();
    var to = HOME + '#/learn/roadmaps' + (ids.indexOf(id) >= 0 ? '/' + id : '');
    show(to); setTimeout(function () { location.replace(to); }, WAIT);
  }).catch(full);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
