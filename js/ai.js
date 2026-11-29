const DEFAULT_CHIPS = ['الامتحان الشامل 🌍', 'امتحان عربي 📖', 'امتحان إنجليزي 🔤', 'امتحان تاريخ 🏛️', 'امتحان برمجة 💻', 'سؤال اليوم ⭐', '🗓️ خطة مذاكرة', '⭐ أسئلة مختارة', '🎬 مكتبة الفيديوهات', '📄 PDF من كلامي'];
const AI = {
  open: false,
  init() {
    const fab = document.createElement('button');
    fab.id = 'aiFab';
    fab.innerHTML = '🤖';
    fab.title = 'مساعد البكالوريا الذكي';
    fab.onclick = () => AI.toggle();
    document.body.appendChild(fab);
    const panel = document.createElement('div');
    panel.id = 'aiPanel';
    panel.className = 'hidden';
    panel.innerHTML = `
      <div class="ai-head">
        <span class="ai-avatar">🤖</span>
        <div><b>مساعد بكالوريا AI</b><small>يلخّص • يعمل PDF وملزمات • يشرح • يفتح صفحات أسئلة • يجاوب برة المنهج</small></div>
        <button class="ai-close" onclick="AI.toggle()">✕</button>
      </div>
      <div class="ai-body" id="aiBody"></div>
      <div class="ai-chips" id="aiChips"></div>
      <form class="ai-input" onsubmit="return AI.submit(event)">
        <input id="aiText" type="text" placeholder="اكتب أمرًا أو سؤالًا... مثال: وديني لدرس الأسماء الخمسة وخليه ملزمة PDF" autocomplete="off">
        <button class="btn sm" type="submit">إرسال</button>
      </form>`;
    document.body.appendChild(panel);
    AI.greet();
  },
  toggle() {
    this.open = !this.open;
    document.getElementById('aiPanel').classList.toggle('hidden', !this.open);
    if (this.open) {
      AI.chips(DEFAULT_CHIPS);
      document.getElementById('aiText').focus();
    }
  },
  bubble(who, html) {
    const b = document.getElementById('aiBody');
    const el = document.createElement('div');
    el.className = 'ai-msg ' + who;
    el.innerHTML = html;
    b.appendChild(el);
    b.scrollTop = b.scrollHeight;
    return el;
  },
  async greet() {
    this.bubble('bot', `أهلاً يا بطل! 👋 أنا <b>مساعد بكالوريا AI</b> — بتاعك في كل حاجة:<br>
    🧭 <b>وديني لدرس كذا</b> — أوصلك للدرس أو الفيديو فورًا<br>
    📝 <b>لخّص + اسم الدرس</b> — ألخّصه وأصدّره <b>PDF</b><br>
    🖨️ <b>اعمل لي ملزمة + الدرس</b> — ورقة أسئلة كاملة بالإجابات<br>
    📄 <b>اعمل PDF</b> + اكتب كلامك — أحوّله مستند شيك جاهز للطباعة<br>
    🧩 <b>اعمل صفحة أسئلة + الموضوع</b> — أضيف صفحة امتحان جاهزة تذاكر منها<br>
    🗓️ <b>خطة مذاكرة</b> — أعملك جدول أسبوعي بيركز على أضعف موادك<br>
    💬 واسألني أي سؤال — في المنهج أو برّاه — وأدور على الإجابة<br>
    اكتب <b>«مساعدة»</b> في أي وقت لعرض كل الأوامر.`);
  },
  chips(list) {
    document.getElementById('aiChips').innerHTML = list.map(c =>
      `<button class="ai-chip" onclick="AI.chip('${c.replace(/'/g, "\\'")}')" style="margin:3px">${c}</button>`).join('');
  },
  chip(txt) { AI.handle(txt); },
  submit(e) {
    e.preventDefault();
    const inp = document.getElementById('aiText');
    const v = inp.value.trim();
    if (!v) return false;
    inp.value = '';
    AI.handle(v);
    return false;
  },
  async handle(text) {
    this.bubble('me', esc(text));
    this.chips(DEFAULT_CHIPS);
    const el = this.bubble('bot', '<span class="ai-typing">يكتب...</span>');
    const norm = AI.norm(text);
    await new Promise(r => setTimeout(r, 350));
    try { await AI.route(text, norm, el); }
    catch (e) { el.innerHTML = 'حصلت مشكلة صغيرة 😅 جرّب تاني أو اكتب «مساعدة».'; }
  },
  async route(text, norm, el) {
    const cur = AI.currentSid();
    if (/^(مساعده|مساعدة|ساعدني|المساعدة|help)$/.test(norm) || norm === 'مساعدة') return AI.help(el);
    if (norm.length < 25 && /(سلام|اهلا|ازيك|هاي|هلا|صباح|مساء)/.test(norm)) { el.innerHTML = 'أهلاً بيك يا نجم! 🌟 عايزني أعمل إيه؟ اكتب «مساعدة» تشوف كل حاجة أقدر عليها.'; return; }
    if (/(شكرا|تسلم|ربنا يخليك|جامد|تمت|اشطا)/.test(norm) && norm.length < 30) { el.innerHTML = 'دايمًا في خدمتك! 🤝 لو حابب نراجع أو نتجايز، أنا موجود.'; return; }
    if (/(انت مين|مين انت|اسمك ايه|بتعمل ايه)/.test(norm)) { el.innerHTML = 'أنا <b>مساعد بكالوريا AI</b> 🤖 — وكيل دراسي شغال جوا الموقع: ألخص، أعمل PDF وملزمات، أفتحلك صفحات امتحانات، وأجاوب على أسئلتك في المنهج وبرّاه.'; return; }
    if (norm.includes('خطة') || norm.includes('جدول') && norm.includes('مذاكره')) return AI.plan(el);
    if (norm.includes('مكتبه') && norm.includes('فيديو')) {
      if (!cur) { el.innerHTML = 'افتح صفحة المادة الأول 📚 (عربي/إنجليزي/تاريخ/برمجة) وأنا أفتحلك مكتبة الفيديوهات بتاعتها.'; return; }
      el.innerHTML = '🎬 فتحت لك <b>مكتبة فيديوهات المادة</b> — اختار درس وهيشغلك تحت.'; SubjectVideos(cur); return;
    }
    if (norm.includes('اسئله مختاره') || norm.includes('اسئله مراجعه')) {
      if (!cur) { el.innerHTML = 'قولّي المادة كمان: مثلاً <b>أسئلة مختارة برمجة</b> — الأسئلة دي كلها مُراجعة ومضمونة ✅.'; return; }
      el.innerHTML = '⭐ <b>شغّلتلك الأسئلة المختارة</b> — 16 سؤال مُراجع يدويًا من كتب المنهج والامتحانات.';
      setTimeout(() => Curated.start(cur), 500); return;
    }
    if (norm.includes('امتحان شامل') || norm.includes('شامل')) {
      el.innerHTML = 'تمام! 🌍 شغّلتلك <b>الامتحان الشامل</b> — 100 سؤال من كل المواد في 120 دقيقة. ربنا يوفقك!';
      setTimeout(() => Exam.launch('all'), 600); return;
    }
    const sidMap = { 'عرب': 'arabic', 'إنجليز': 'english', 'انجليز': 'english', 'تاريخ': 'history', 'برمجه': 'programming', 'ذكاء': 'programming' };
    if (norm.includes('تحدى') || (norm.includes('صعب') && norm.includes('امتحان'))) {
      const sid = cur || (norm.includes('عرب') ? 'arabic' : null) || 'all';
      el.innerHTML = '🔥 <b>تحدي الأسئلة الصعبة</b> بدأ — 25 سؤال صعب في 30 دقيقة.';
      setTimeout(() => sid === 'all' ? Exam.launchHard('all') : Exam.launchHard(sid), 600); return;
    }
    for (const k in sidMap) {
      if (norm.includes('امتحان') && norm.includes(k)) {
        const s = App.index.subjects.find(x => x.id === sidMap[k]);
        el.innerHTML = `يلا بينا! 📝 شغّلتلك <b>امتحان ${s.name}</b> — 50 سؤال في 60 دقيقة.`;
        setTimeout(() => Exam.launch(s.id), 600); return;
      }
    }
    if (norm.includes('صفحه') && (norm.includes('امتحان') || norm.includes('اسئله') || norm.includes('اختبار'))) {
      const hit = await AI.findLesson(norm.replace(/(اعمل|اضف|صفحه|امتحان|اسئله|اختبار|في|عن|من|علي|لى|لي)/g, ' '));
      if (hit) {
        el.innerHTML = `🧩 <b>اتفضل — ضفت لك صفحة أسئلة جديدة في الموقع</b> عن «${hit.l.title}»: 15 سؤال من بنك الدرس + أسئلة مُراجعة مختارة. اتبعتت تحت فورًا!`;
        setTimeout(() => AI.buildQuizPage(hit.sid, hit.l.id), 600); return;
      }
    }
    if (norm.includes('ذاكرني')) {
      const weakest = AI.weakestSubject();
      const s = App.index.subjects.find(x => x.id === weakest) || App.index.subjects[0];
      el.innerHTML = `تمام، تفاضل ذاكر معايا! 💪 جبتلك صفحة أسئلة من <b>${s.name}</b> (${Store.data.perSubject[weakest] && Store.data.perSubject[weakest].a ? 'أكتر مادة تحتاج تدرب فيها حسب إحصائياتك' : 'بداية قوية'}).`;
      setTimeout(() => AI.buildQuizPage(weakest, null), 600); return;
    }
    if (norm.includes('ملزمه') || norm.includes('ورقه') || norm.includes('ورقة')) {
      const hit = await AI.findLesson(norm.replace(/(ملزمه|ورقه|ورقة|اعمل|حول|لي|لى|اسئله|في|من|عن|علي)/g, ' '));
      if (hit) { el.innerHTML = `🖨️ <b>ملزمة «${hit.l.title}» جاهزة!</b> فتحتلك ورقة أسئلة كاملة (12 سؤال + نموذج إجابة مفصل) في نافذة الطباعة — صدّرها PDF أو اطبعها على طول.`; setTimeout(() => AI.worksheet(hit.sid, hit.l.id), 500); return; }
    }
    if (norm.includes('pdf')) {
      const m = text.toLowerCase().indexOf('pdf');
      const after = text.slice(m + 3).replace(/^[\s:،—\-ـ]+/, '').trim();
      const hit = await AI.findLesson(after || norm.replace(/pdf/g, ' '));
      if (hit && after.length < 60) {
        el.innerHTML = `📄 تمام! جهزتلك <b>PDF شيك لدرس «${hit.l.title}»</b> — فتحت نافذة الطباعة، اختار «حفظ كـ PDF».`;
        setTimeout(() => AI.pdf(hit.sid, hit.l.id), 500); return;
      }
      if (after.length >= 20) {
        el.innerHTML = '📄 <b>مستندك جاهز!</b> حولت اللي كتبته لمستند PDF منسق وشيك — نافذة الطباعة فتحت، اختار «حفظ كـ PDF» 🖨️';
        setTimeout(() => AI.pdfFromText(after.split(/\n/)[0].slice(0, 60) || 'ملزمة مذاكرة', after), 500); return;
      }
      el.innerHTML = '📄 ابعتلي المحتوى كده: اكتب <b>«اعمل pdf»</b> وبعده اللي انت عايزه (نص، نقاط، ملخص...) وأنا أعمله مستند شيك جاهز للطباعة.<br><small>مثال: اعمل pdf: أهم قواعد الأسماء الخمسة:\n- تُرفع بالواو\n- تُنصب بالياء</small>'; return;
    }
    if (/(وديني|ودينى|خدني|روح|افتح|عوز اروح|عايز اروح|من تاني)/.test(norm)) {
      const isVid = norm.includes('فيديو');
      const hit = await AI.findLesson(norm.replace(/(وديني|خدني|روح|افتح|فيديو|لصفحه|صفحه|لي|لى|الدرس|درس|من تاني)/g, ' '));
      if (hit) {
        el.innerHTML = `🧭 ماشي معاك! فتحتلك <b>درس «${hit.l.title}»</b>${isVid ? ' وشغّلتلك تاب الفيديوهات 🎬' : ''} — بتنقلهولك تحت.`;
        setTimeout(() => {
          location.hash = `#/lesson/${hit.sid}/${hit.l.id}`;
          if (isVid) setTimeout(() => { const b = document.querySelector('[data-tab="videos"]'); if (b) LessonTab(b, 'videos'); }, 900);
        }, 500);
        return;
      }
    }
    if (norm.includes('فيديو')) {
      const hit = await AI.findLesson(norm.replace('فيديو', ''));
      if (hit) {
        el.innerHTML = `🎬 <b>${hit.l.title}</b> — نقلتلك لصفحة الدرس وشغّلتلك الفيديوهات تحت.`;
        setTimeout(() => {
          location.hash = `#/lesson/${hit.sid}/${hit.l.id}`;
          setTimeout(() => { const b = document.querySelector('[data-tab="videos"]'); if (b) LessonTab(b, 'videos'); }, 900);
        }, 500);
        return;
      }
    }
    if (norm.includes('سؤال اليوم')) {
      el.innerHTML = '⭐ سؤال اليوم موجود في الصفحة الرئيسية — دوّس <a href="#/" style="color:var(--primary2);font-weight:700">هنا</a>. كل يوم سؤال جديد؛ دوبك اليومي يزيد سلسلة النار 🔥.';
      return;
    }
    if (norm.startsWith('لخص') || norm.includes('ملخص')) {
      const hit = await AI.findLesson(norm.replace(/(لخص|ملخص|لي|لى|الدرس|درس)/g, ' '));
      if (hit) return AI.summarize(hit.sid, hit.l, el);
    }
    if (norm.includes('بطاقات')) {
      const hit = await AI.findLesson(norm.replace('بطاقات', ''));
      if (hit) return AI.cards(hit.sid, hit.l, el);
    }
    const hit = await AI.findLesson(norm);
    if (hit) {
      const f = hit.l.explain;
      el.innerHTML = `💬 سؤالك على المنهج — أقرب درس: <b>${hit.l.title}</b> (${hit.l.subject})<br><br>📚 <b>الإجابة من الشرح:</b> ${esc(f.intro)}<br><br>${f.points.slice(0, 3).map(p => '✦ ' + esc(p)).join('<br>')}<br><br>
      <a href="#/lesson/${hit.sid}/${hit.l.id}" style="color:var(--primary2);font-weight:700">افتح الدرس كامل 📖</a><br><br>
      <span style="display:flex;flex-wrap:wrap;gap:6px">
      <button class="ai-chip" onclick="AI.handle('لخص ${hit.l.title}')">📝 لخّصه</button>
      <button class="ai-chip" onclick="AI.handle('اعمل pdf لدرس ${hit.l.title}')">📄 PDF</button>
      <button class="ai-chip" onclick="AI.handle('اعمل لي ملزمة ${hit.l.title}')">🖨️ ملزمة</button>
      <button class="ai-chip" onclick="AI.handle('اعمل صفحة أسئلة عن ${hit.l.title}')">🧩 صفحة أسئلة</button>
      <button class="ai-chip" onclick="AI.handle('بطاقات ${hit.l.title}')">🃏 بطاقات</button></span>`;
      return;
    }
    if (text.trim().endsWith('؟') || text.trim().endsWith('?') || /(ايه|مين|ليه|ازاي|اشرح|يعني ايه|عرفني|فايدت|امتي|فين|كام|ما هو|ما هي|اين)/.test(norm)) {
      const w = await AI.wiki(text);
      if (w) {
        el.innerHTML = `🌍 سؤالك خارج المنهج — دورت على الإجابة في <b>ويكيبيديا</b>:<br><br><b>${esc(w.title)}</b><br>${esc(w.extract)}<br><br><a href="${w.url}" target="_blank" rel="noopener" style="color:var(--primary2)">اقرأ المزيد ↗</a><br><small>ولو السؤال في المنهج، جرب تكتب كلمة من عنوان الدرس.</small>`;
        return;
      }
    }
    el.innerHTML = 'معلش مفهمتش السؤال كويس 🤔 جرّب:<br>• <b>لخص + اسم الدرس</b> • <b>اعمل pdf</b> + كلامك • <b>اعمل لي ملزمة + الدرس</b><br>• <b>اعمل صفحة أسئلة عن الموضوع</b> • <b>وديني لدرس كذا</b> • <b>خطة مذاكرة</b><br>• أو اسأل أي سؤال عام وأدوّرلك الإجابة 🌍';
  },
  norm(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064a')
      .replace(/[^\u0600-\u06FFa-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  },
  currentSid() {
    const h = location.hash.slice(2);
    const [view, a] = h.split('/');
    if (view === 'subject') return a;
    if (view === 'lesson') return a;
    return null;
  },
  weakestSubject() {
    const d = Store.data.perSubject;
    let worst = null, worstRate = 2;
    for (const s of App.index.subjects) {
      const p = d[s.id];
      const rate = p && p.a >= 10 ? p.c / p.a : 0.5;
      if (rate < worstRate) { worstRate = rate; worst = s.id; }
    }
    return worst || App.index.subjects[0].id;
  },
  help(el) {
    el.innerHTML = `🧭 <b>كل اللي أقدر أعمله لك:</b><br>
    • <b>وديني لدرس كذا</b> / <b>فيديو درس كذا</b> — أوصلك فورًا 🎬<br>
    • <b>لخص + الدرس</b> — ملخص متدرج + PDF 📄<br>
    • <b>اعمل لي ملزمة + الدرس</b> — ورقة 12 سؤال + إجابات نموذجية 🖨️<br>
    • <b>اعمل pdf</b> + اكتب المحتوى — مستند منسق من كلامك 📄<br>
    • <b>اعمل صفحة أسئلة عن + الموضوع</b> — صفحة امتحان جديدة في الموقع 🧩<br>
    • <b>ذاكرني</b> — امتحان تدريبي من أضعف مادة عندك 💪<br>
    • <b>خطة مذاكرة</b> — جدول أسبوعي ذكي + PDF 🗓️<br>
    • <b>أسئلة مختارة + المادة</b> — 16 سؤال مُراجع ومضمون ⭐<br>
    • <b>امتحان + المادة</b> / <b>الامتحان الشامل</b> / <b>تحدي الصعب</b> 📝<br>
    • أي سؤال عام — أبحثلك عنه في ويكيبيديا 🌍`;
  },
  async findLesson(query) {
    const q = AI.norm(query).split(' ').filter(w => w.length > 2);
    if (!q.length) return null;
    let best = null, bestScore = 0;
    for (const s of App.index.subjects) {
      for (const u of s.units) {
        for (const lm of u.lessons) {
          const hay = AI.norm(lm.title + ' ' + u.title);
          let sc = q.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
          if (sc > bestScore) { bestScore = sc; best = { sid: s.id, meta: lm, unit: u }; }
        }
      }
    }
    if (!best) return null;
    const d = await App.loadSubject(best.sid);
    const l = d.units.flatMap(x => x.lessons).find(x => x.id === best.meta.id);
    return l ? { sid: best.sid, l } : null;
  },
  async summarize(sid, l, el) {
    const pts = l.explain.points;
    let html = `📄 <b>ملخص ذكي — ${l.title}</b><br><small>${l.subject} • ${l.unit}</small><br><br>`;
    html += `<b>الفكرة:</b> ${esc(l.explain.intro)}<br><br><b>أهم النقاط:</b><br>`;
    for (const p of pts) { await new Promise(r => setTimeout(r, 120)); html += '✦ ' + esc(p) + '<br>'; el.innerHTML = html; el.parentElement.scrollTop = 1e9; }
    html += `<br>🎯 <b>ركز في الامتحان على:</b> ${esc(l.explain.tips[0] || '')}<br><br>`;
    html += `<span style="display:flex;flex-wrap:wrap;gap:6px"><a href="#/lesson/${sid}/${l.id}" style="color:var(--primary2);font-weight:700">الدرس كامل 📖</a>
    <button class="ai-chip" onclick="AI.pdf('${sid}','${l.id}')">📄 صدّره PDF</button>
    <button class="ai-chip" onclick="AI.worksheet('${sid}','${l.id}')">🖨️ ملزمة</button>
    <button class="ai-chip" onclick="AI.buildQuizPage('${sid}','${l.id}')">🧩 صفحة أسئلة</button></span>`;
    el.innerHTML = html;
  },
  async cards(sid, l, el) {
    const d = await App.loadSubject(sid);
    const full = d.units.flatMap(x => x.lessons).find(x => x.id === l.id);
    const qs = full.questions.filter(q => q.type === 'mcq').slice(0, 12);
    el.innerHTML = `🃏 جبتلك <b>12 بطاقة</b> من أسئلة الدرس «${l.title}» — الوجه سؤال والخلف الإجابة الصحيحة مع الشرح.<br><br><button class="ai-chip" onclick="Flashcards.openCustom(AI._cards)">ابدأ المراجعة ▶️</button>`;
    AI._cards = qs.map(q => ({ f: q.q, b: q.options[q.a] + (q.exp ? ' — ' + q.exp : '') }));
  },
  async lessonSummary(sid, lid) {
    if (!this.open) this.toggle();
    const d = await App.loadSubject(sid);
    const l = d.units.flatMap(x => x.lessons).find(x => x.id === lid);
    const el = this.bubble('bot', '<span class="ai-typing">يكتب...</span>');
    return this.summarize(sid, l, el);
  },
  async qCards(sid, lid) {
    if (!this.open) this.toggle();
    const d = await App.loadSubject(sid);
    const l = d.units.flatMap(x => x.lessons).find(x => x.id === lid);
    const el = this.bubble('bot', '<span class="ai-typing">يكتب...</span>');
    return this.cards(sid, l, el);
  },
  async buildQuizPage(sid, lid) {
    const d = await App.loadSubject(sid);
    let l;
    if (lid) l = d.units.flatMap(u => u.lessons).find(x => x.id === lid);
    if (!l) { const pool = d.units.flatMap(u => u.lessons); l = pool[Math.floor(Math.random() * pool.length)]; }
    const curated = (window._curated && window._curated[sid] || []).slice();
    for (let i = curated.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [curated[i], curated[j]] = [curated[j], curated[i]]; }
    const qs = curated.slice(0, 5).concat(PickQ(l.questions, 10));
    Quiz.start(qs, { sid, title: `🤖 صفحة أسئلة أضافها مساعد AI — ${l.title}` });
  },
  plan(el) {
    const weak = AI.weakestSubject();
    const names = id => App.index.subjects.find(s => s.id === id).name;
    const others = App.index.subjects.filter(s => s.id !== weak).map(s => s.id);
    const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    const planText = days.map((d, i) => `${d}: ${names(weak)} (45 دقيقة) + ${names(others[i % others.length])} (30 دقيقة) + 10 أسئلة سريعة`).join('\n');
    el.innerHTML = `🗓️ <b>خطة مذاكرة أسبوعية ذكية</b> — ركزت فيها على <b>${names(weak)}</b> (أكتر مادة محتاجة تدريب حسب إحصائياتك):<br><br>
    ${days.map((d, i) => `✦ <b>${d}:</b> ${esc(names(weak))} 45د + ${esc(names(others[i % others.length]))} 30د + 10 أسئلة سريعة`).join('<br>')}<br><br>
    <button class="ai-chip" onclick="AI.pdfFromText('خطة المذاكرة الأسبوعية', ${JSON.stringify(JSON.stringify(planText))})">📄 صدّرها PDF</button>
    <button class="ai-chip" onclick="Exam.launch('${weak}')">📝 ابدأ امتحان ${esc(names(weak))}</button>`;
  },
  async wiki(q) {
    try {
      const u = 'https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&format=json&origin=*&srlimit=1';
      const j = await (await fetch(u)).json();
      const t = j.query && j.query.search && j.query.search[0] && j.query.search[0].title;
      if (!t) return null;
      const j2 = await (await fetch('https://ar.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t))).json();
      if (!j2.extract) return null;
      return { title: t, extract: j2.extract.slice(0, 600), url: j2.content_urls && j2.content_urls.desktop ? j2.content_urls.desktop.page : 'https://ar.wikipedia.org/wiki/' + encodeURIComponent(t) };
    } catch (e) { return null; }
  },
  docHeader(title, sub) {
    return `<div style="background:linear-gradient(135deg,#5b3df5,#8b5cf6);color:#fff;border-radius:14px;padding:22px 26px;margin-bottom:22px">
    <div style="font-size:.85rem;opacity:.85">🎓 بكالوريا مصر — مساعد الذكاء الاصطناعي</div>
    <h1 style="color:#fff;margin:6px 0;border:none">${esc(title)}</h1>
    <div style="opacity:.85;font-size:.9rem">${esc(sub || '')}</div></div>`;
  },
  pdfFromText(title, body) {
    const lines = String(body).split(/\n+/).map(x => x.trim()).filter(Boolean);
    let html = '', inList = false;
    for (const ln of lines) {
      if (/^[-•*]\s+/.test(ln)) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${esc(ln.replace(/^[-•*]\s+/, ''))}</li>`;
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<p>${esc(ln)}</p>`;
      }
    }
    if (inList) html += '</ul>';
    const w = window.open('', '_blank');
    w.document.write(AI._doc(title, 'من إعدادك — المساعد الذكي', `<p style="line-height:2.1;font-size:1.05rem">${html}</p>`));
    w.document.close();
  },
  worksheet(sid, lid) {
    App.loadSubject(sid).then(d => {
      const l = d.units.flatMap(x => x.lessons).find(x => x.id === lid);
      const qs = PickQ(l.questions.filter(q => q.type === 'mcq'), 12);
      const letters = ['أ', 'ب', 'ج', 'د'];
      const qsHtml = qs.map((q, i) => `<div class="ws-q"><b>س${i + 1}) ${esc(q.q)}</b>
        ${q.options.map((o, j) => `<div class="ws-o">${letters[j]}) ${esc(o)}</div>`).join('')}</div>`).join('');
      const keyHtml = qs.map((q, i) => `<div class="box"><b>س${i + 1}:</b> ${esc(q.options[q.a])} <span style="color:#0a7d32">✔</span><br><small>${esc(q.exp || '')}</small></div>`).join('');
      const w = window.open('', '_blank');
      w.document.write(AI._doc(`ملزمة: ${l.title}`, `${l.subject} • ${l.unit} • 12 سؤالًا + نموذج إجابة`,
        `<h2>أجب عن الأسئلة الآتية</h2>${qsHtml}<div style="page-break-before:always"></div><h2>نموذج الإجابة والتفسير</h2>${keyHtml}`));
      w.document.close();
    });
  },
  pdf(sid, lid) {
    App.loadSubject(sid).then(d => {
      const l = d.units.flatMap(x => x.lessons).find(x => x.id === lid);
      const body = `<h2>الشرح</h2><div class="box">${esc(l.explain.intro)}</div>
      <h2>أهم النقاط</h2><ul>${l.explain.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <h2>نصائح للامتحان</h2><div class="box">${l.explain.tips.map(t => '• ' + esc(t)).join('<br>')}</div>
      <h2>عينة أسئلة</h2>
      ${l.questions.filter(q => q.type === 'mcq').slice(0, 10).map((q, i) => `<div class="box"><b>${i + 1}) ${esc(q.q)}</b><br>${q.options.map((o, j) => (j === q.a ? '✅ ' : '⬜ ') + esc(o)).join('<br>')}<br><small>${esc(q.exp || '')}</small></div>`).join('')}`;
      const w = window.open('', '_blank');
      w.document.write(AI._doc(l.title, `${l.subject} • ${l.unit}`, body));
      w.document.close();
    });
  },
  _doc(title, sub, body) {
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${esc(title)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>body{font-family:'Cairo',sans-serif;max-width:820px;margin:30px auto;padding:0 20px;color:#1a1a2e;line-height:1.9}
    h1{font-weight:800}h2{color:#5b3df5;margin-top:26px;border-bottom:2px solid #e4ddff;padding-bottom:6px}
    .box{background:#f3f0ff;border-radius:10px;padding:14px 18px;margin:10px 0}
    ul{padding-right:22px}li{margin:6px 0}
    .ws-q{border:1px solid #d8d2f0;border-radius:12px;padding:14px 18px;margin:14px 0;page-break-inside:avoid}
    .ws-o{margin:6px 24px;color:#333}
    footer{margin-top:30px;padding-top:12px;border-top:2px solid #e4ddff;color:#777;font-size:.85rem;text-align:center}
    @page{margin:1.8cm}</style></head><body>
    ${AI.docHeader(title, sub)}
    ${body}
    <footer>🎓 بكالوريا مصر — أُنشئ بواسطة مساعد الذكاء الاصطناعي • ${new Date().toLocaleDateString('ar-eg')}</footer>
    <script>window.onload=()=>window.print()<\/script></body></html>`;
  }
};
document.addEventListener('DOMContentLoaded', AI.init);
