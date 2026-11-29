function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const cache = {};
const App = {
  index: null,
  async init() {
    const r = await fetch('data/index.json');
    this.index = await r.json();
    window.addEventListener('hashchange', () => this.route());
    document.getElementById('themeBtn').onclick = () => {
      const t = document.documentElement.dataset.theme === 'dark' ? '' : 'dark';
      document.documentElement.dataset.theme = t;
      document.getElementById('themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
      localStorage.setItem('theme', t);
    };
    const saved = localStorage.getItem('theme');
    if (saved) { document.documentElement.dataset.theme = saved; document.getElementById('themeBtn').textContent = saved === 'dark' ? '☀️' : '🌙'; }
    const si = document.getElementById('globalSearch');
    si.addEventListener('input', () => this.search(si.value));
    document.addEventListener('click', e => {
      if (!e.target.closest('#searchResults') && !e.target.closest('#globalSearch'))
        document.getElementById('searchResults').classList.add('hidden');
    });
    this.route();
  },
  async loadSubject(sid) {
    if (cache[sid]) return cache[sid];
    const r = await fetch(`data/lessons/${sid}.json`);
    cache[sid] = await r.json();
    return cache[sid];
  },
  route() {
    const h = location.hash.slice(2) || '';
    const [view, a, b] = h.split('/');
    document.querySelectorAll('.nav a').forEach(x => x.classList.remove('active'));
    const navKey = ['exam', 'dashboard', 'flashcards', 'playground'].includes(view) ? view : 'home';
    const nav = document.querySelector(`[data-nav="${navKey}"]`);
    if (nav) nav.classList.add('active');
    if (view === 'subject') return this.subject(a);
    if (view === 'lesson') return this.lesson(a, b);
    if (view === 'exam') return Exam.start();
    if (view === 'dashboard') return Dashboard.render();
    if (view === 'flashcards') return Flashcards.open();
    if (view === 'playground') return Playground.render();
    return this.home();
  },
  async home() {
    const idx = this.index;
    const qday = await this.questionOfDay();
    document.getElementById('app').innerHTML = `
      <div class="hero">
        <img src="assets/images/hero.jpg" alt="">
        <div class="overlay">
          <h1>🎓 منصة الثانوية العامة الشاملة</h1>
          <p>علمي علوم + علمي رياضة + البرمجة والذكاء الاصطناعي — شرح لكل درس، فيديوهات، بنك أسئلة ضخم، وامتحانات بنظام الثانوية.</p>
          <div class="stats">
            <div><b>${idx.totalQuestions.toLocaleString('ar-eg')}</b><span>سؤال وتجاوب</span></div>
            <div><b>${idx.subjects.length}</b><span>مواد دراسية</span></div>
            <div><b>${idx.subjects.reduce((n, s) => n + s.units.reduce((m, u) => m + u.lessons.length, 0), 0)}</b><span>درس بالشرح</span></div>
          </div>
        </div>
      </div>
      <h2 class="section-title">⭐ سؤال اليوم</h2>
      <div class="card">
        <div class="qtext" style="margin-bottom:12px">${esc(qday.q)}</div>
        <div class="opts" style="max-width:560px">
          ${qday.options.map((o, j) => `<button class="opt" onclick="QDay.answer(${j},${qday.a})" id="qd${j}">${esc(o)}</button>`).join('')}
        </div>
        <div id="qdayExp"></div>
      </div>
      <h2 class="section-title">📚 المواد الدراسية</h2>
      <div class="grid subjects">
        ${idx.subjects.map(s => `<a class="sub-card" href="#/subject/${s.id}">
          <img src="assets/images/${s.image}" alt="${s.name}" loading="lazy">
          <div class="body">
            <h3>${s.icon} ${s.name}</h3>
            <p>${esc(s.desc)}</p>
            <div class="meta">
              <span>${s.units.reduce((m, u) => m + u.lessons.length, 0)} درس</span>
              <span>${s.questions.toLocaleString('ar-eg')} سؤال</span>
              ${s.track.map(t => `<span class="badge-track" style="background:${s.color}">${t}</span>`).join('')}
            </div>
          </div></a>`).join('')}
      </div>
      <h2 class="section-title">✨ مميزات المنصة</h2>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${[['📝', 'امتحان تجريبي', '60 سؤال عشوائي بضغط 90 دقيقة كنظام الامتحان الحقيقي'],
           ['📊', 'لوحة تقدمك', 'إحصائيات ورسوم بيانية وتتبع نسبة إجاباتك اليومية'],
           ['🃏', 'بطاقات المراجعة', 'بطاقات تقليب تفاعلية من أهم معلومات كل درس'],
           ['🔍', 'بحث شامل', 'ابحث في كل الدروس والمواد لحظيًا'],
           ['💻', 'ساحة كود', 'جرّب كتابة وتشغيل كود جافاسكريبت مباشرة'],
           ['🏅', 'أوسمة وتحديات', 'افتح أوسمة جديدة كل ما تحل وتذاكر بانتظام']]
          .map(f => `<div class="card"><h3>${f[0]} ${f[1]}</h3><p class="muted" style="font-size:.85rem;margin-top:6px">${f[2]}</p></div>`).join('')}
      </div>`;
  },
  async questionOfDay() {
    const day = Store.today();
    const seed = [...day].reduce((a, c) => a + c.charCodeAt(0), 0);
    const si = seed % this.index.subjects.length;
    const subj = this.index.subjects[si];
    const u = subj.units[seed % subj.units.length];
    const lesson = u.lessons[seed % u.lessons.length];
    const d = await this.loadSubject(subj.id);
    const full = d.units.flatMap(x => x.lessons).find(l => l.id === lesson.id);
    return full.questions[seed % full.questions.length];
  },
  async qdayLoad() {
    const qd = this.questionOfDay();
    const d = await this.loadSubject(qd.subj.id);
    const lesson = d.units.flatMap(u => u.lessons).find(l => l.id === qd.lesson.id);
    return lesson.questions[qd.key.split('|')[2] % 200];
  },
  async subject(sid) {
    const s = this.index.subjects.find(x => x.id === sid) || await this.loadSubject(sid);
    const meta = s.image ? s : null;
    const d = await this.loadSubject(sid);
    document.getElementById('app').innerHTML = `
      <div class="hero" style="min-height:180px">
        <img src="assets/images/${d.image}" alt="">
        <div class="overlay">
          <h1>${d.icon} ${d.name}</h1>
          <p>${esc(d.desc)}</p>
        </div>
      </div>
      <div class="quiz-actions">
        <button class="btn" onclick="Exam.launch('${sid}')">📝 ابدأ امتحان تجريبي</button>
        <button class="btn ghost" onclick="Flashcards.start('${sid}')">🃏 بطاقات المراجعة</button>
      </div>
      <h2 class="section-title">الوحدات والدروس (${d.units.reduce((n, u) => n + u.lessons.length, 0)} درس)</h2>
      ${d.units.map((u, ui) => `<div class="unit">
        <h3>📘 ${u.title}</h3>
        ${u.lessons.map(l => `<a class="lesson-row" href="#/lesson/${sid}/${l.id}">
          <span class="lt">📄 ${l.title}</span>
          <span class="lm">${l.questions.length} سؤال • شرح • فيديو</span>
        </a>`).join('')}
      </div>`).join('')}`;
  },
  async lesson(sid, lid) {
    const d = await this.loadSubject(sid);
    const l = d.units.flatMap(u => u.lessons).find(x => x.id === lid);
    if (!l) return this.subject(sid);
    document.getElementById('app').innerHTML = `
      <p><a href="#/subject/${sid}" class="muted">← عودة لـ ${d.name}</a></p>
      <h1 style="margin:10px 0">${l.icon || '📄'} ${l.title}</h1>
      <p class="muted">${l.subject} • ${l.unit} • ${l.questions.length} سؤال</p>
      <div class="tabs">
        <button class="active" data-tab="explain" onclick="LessonTab(this,'explain')">📖 الشرح</button>
        <button data-tab="videos" onclick="LessonTab(this,'videos')">🎬 فيديوهات</button>
        <button data-tab="quiz" onclick="LessonQuiz('${sid}','${lid}')">✍️ اختبر نفسك (200 سؤال)</button>
        <button data-tab="cards" onclick="LessonCards('${sid}','${lid}')">🃏 بطاقات الدرس</button>
      </div>
      <div id="tab-explain">
        <div class="explain">
          <div class="intro">${esc(l.explain.intro)}</div>
          <ul>${l.explain.points.map(p => `<li>💡 ${esc(p)}</li>`).join('')}</ul>
          <div class="tips">🎯 <b>نصائح للامتحان:</b><br>${l.explain.tips.map(t => '• ' + esc(t)).join('<br>')}</div>
        </div>
      </div>
      <div id="tab-videos" class="videos hidden">
        ${l.videos.embed.map(v => `<div class="vid">
          <iframe src="https://www.youtube.com/embed/${v.v}" title="${esc(v.t)}" allowfullscreen loading="lazy"></iframe>
          <p style="font-weight:700;margin-top:6px">${esc(v.t)}</p>
        </div>`).join('')}
        <a class="yt-search" target="_blank" rel="noopener" href="${l.videos.search[0].url}">🔍 ابحث على يوتيوب عن شرح هذا الدرس</a>
      </div>
      <div id="tab-quiz"></div>
      <div id="tab-cards"></div>`;
  }
};
function LessonTab(btn, name) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  ['explain', 'videos', 'quiz', 'cards'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    if (el) el.classList.toggle('hidden', t !== name);
  });
}
const lessonCache = {};
async function LessonQuiz(sid, lid) {
  LessonTab(document.querySelector('[data-tab="quiz"]'), 'quiz');
  const d = await App.loadSubject(sid);
  const l = d.units.flatMap(u => u.lessons).find(x => x.id === lid);
  const area = document.getElementById('tab-quiz');
  if (!area.innerHTML.trim()) {
    area.innerHTML = `<div class="card mt">
      <h3>✍️ اختبار تفاعلي على درس: ${l.title}</h3>
      <p class="muted mt">اختر عدد الأسئلة ودرجة الصعوبة:</p>
      <div class="grid mt" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
        <button class="btn" onclick="Quiz.start(PickQ(lessonCache['${lid}'],20),{sid:'${sid}',title:'اختبار سريع — ${esc(l.title)}'})">20 سؤال</button>
        <button class="btn" onclick="Quiz.start(PickQ(lessonCache['${lid}'],50),{sid:'${sid}',title:'اختبار متوسط — ${esc(l.title)}'})">50 سؤال</button>
        <button class="btn" onclick="Quiz.start(PickQ(lessonCache['${lid}'],100),{sid:'${sid}',title:'اختبار كبير — ${esc(l.title)}'})">100 سؤال</button>
        <button class="btn ghost" onclick="Quiz.start(lessonCache['${lid}'],{sid:'${sid}',title:'البنك الكامل — ${esc(l.title)}'})">الكل (200)</button>
      </div>
      <div class="grid mt" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
        <button class="btn ghost" onclick="Quiz.start(PickDiff(lessonCache['${lid}'],'سهل'),{sid:'${sid}',title:'أسئلة سهلة'})">🟢 سهل فقط</button>
        <button class="btn ghost" onclick="Quiz.start(PickDiff(lessonCache['${lid}'],'متوسط'),{sid:'${sid}',title:'أسئلة متوسطة'})">🟡 متوسط فقط</button>
        <button class="btn ghost" onclick="Quiz.start(PickDiff(lessonCache['${lid}'],'صعب'),{sid:'${sid}',title:'أسئلة صعبة — التحدي'})">🔴 الصعب فقط</button>
      </div>
    </div>`;
  }
  lessonCache[lid] = lessonCache[lid] || l.questions.slice();
}
function PickQ(arr, n) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
function PickDiff(arr, diff) {
  const f = arr.filter(q => q.diff === diff);
  return f.length ? f : arr;
}
async function LessonCards(sid, lid) {
  LessonTab(document.querySelector('[data-tab="cards"]'), 'cards');
  const d = await App.loadSubject(sid);
  const l = d.units.flatMap(u => u.lessons).find(x => x.id === lid);
  const cards = l.explain.points.map(p => ({ f: l.title, b: p }));
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
  window._lc = { cards, i: 0 };
  const draw = () => {
    const c = window._lc.cards[window._lc.i % cards.length];
    document.getElementById('tab-cards').innerHTML = `
      <div class="flash-wrap mt">
        <div class="flash" onclick="this.classList.toggle('flipped')">
          <div class="face front">📘 ${esc(c.f)}<br><small>اضغط لقلب البطاقة</small></div>
          <div class="face back">${esc(c.b)}</div>
        </div>
        <div class="flash-nav">
          <button class="btn ghost" onclick="_lcMove(-1)">السابقة</button>
          <span class="muted">${(window._lc.i % cards.length) + 1} / ${cards.length}</span>
          <button class="btn" onclick="_lcMove(1)">التالية</button>
        </div>
      </div>`;
  };
  window._lcMove = n => { window._lc.i += n; draw(); };
  draw();
}
const QDay = {
  answered: false,
  answer(j, a) {
    if (this.answered) return;
    this.answered = true;
    document.querySelectorAll('[id^="qd"]').forEach((b, k) => {
      b.disabled = true;
      if (k === a) b.classList.add('correct');
      else if (k === j) b.classList.add('wrong');
    });
  }
};
App.init();
