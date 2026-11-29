const AI = {
  open: false,
  log: [],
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
        <div><b>مساعد بكالوريا AI</b><small>يسأل • يلخّص • يعمل امتحانات وبطاقات</small></div>
        <button class="ai-close" onclick="AI.toggle()">✕</button>
      </div>
      <div class="ai-body" id="aiBody"></div>
      <div class="ai-chips" id="aiChips"></div>
      <form class="ai-input" onsubmit="return AI.submit(event)">
        <input id="aiText" type="text" placeholder="اكتب سؤالك... مثال: لخص درس الأسماء الخمسة" autocomplete="off">
        <button class="btn sm" type="submit">إرسال</button>
      </form>`;
    document.body.appendChild(panel);
    AI.greet();
  },
  toggle() {
    this.open = !this.open;
    document.getElementById('aiPanel').classList.toggle('hidden', !this.open);
    if (this.open) {
      AI.chips(['الامتحان الشامل 🌐', 'امتحان عربي 📖', 'امتحان إنجليزي 🔤', 'امتحان تاريخ 🏛️', 'امتحان برمجة 💻', 'سؤال اليوم ⭐']);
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
    this.bubble('bot', 'أهلاً يا بطل! 👋 أنا <b>مساعد بكالوريا AI</b>، معاك في كل حاجة:<br>• اكتب <b>«لخص»</b> + اسم الدرس وألخصهولك<br>• اكتب <b>«امتحان»</b> + اسم المادة وأشغّلهولك فورًا<br>• اكتب <b>«بطاقات»</b> + اسم الدرس وأعملك بطاقات مراجعة<br>• اسألني أي سؤال في المنهج وأدورلك على الإجابة');
  },
  chips(list) {
    document.getElementById('aiChips').innerHTML = list.map(c =>
      `<button class="ai-chip" onclick="AI.chip('${c.replace(/'/g, "\\'")}')">${c}</button>`).join('');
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
    this.chips(['الامتحان الشامل 🌐', 'امتحان عربي 📖', 'امتحان إنجليزي 🔤', 'امتحان تاريخ 🏛️', 'امتحان برمجة 💻', 'سؤال اليوم ⭐']);
    const el = this.bubble('bot', '<span class="ai-typing">يكتب...</span>');
    const norm = AI.norm(text);
    await new Promise(r => setTimeout(r, 450));

    if (norm.includes('امتحان شامل') || norm.includes('شامل')) {
      el.innerHTML = 'تمام! 🌐 شغّلتلك <b>الامتحان الشامل</b> — 100 سؤال من كل المواد في 120 دقيقة. بالتوفيق!';
      setTimeout(() => Exam.launch('all'), 600);
      return;
    }
    const sidMap = { 'عرب': 'arabic', 'إنجليز': 'english', 'انجليز': 'english', 'تاريخ': 'history', 'برمجة': 'programming', 'ذكاء': 'programming' };
    for (const k in sidMap) {
      if (norm.includes('امتحان') && norm.includes(k)) {
        const s = App.index.subjects.find(x => x.id === sidMap[k]);
        el.innerHTML = `يلا بينا! 📝 شغّلتلك <b>امتحان ${s.name}</b> — 50 سؤال في 60 دقيقة.`;
        setTimeout(() => Exam.launch(s.id), 600);
        return;
      }
    }
    if (norm.includes('سؤال اليوم') || norm.includes('سؤال اليوم')) {
      el.innerHTML = 'سؤال اليوم موجود في الصفحة الرئيسية 🏠 تحت العنوان «⭐ سؤال اليوم» — كل يوم سؤال جديد. دوس <a href="#/" style="color:var(--primary2);font-weight:700">هنا</a>.';
      return;
    }
    if (norm.startsWith('لخص') || norm.includes('ملخص')) {
      const hit = await AI.findLesson(norm.replace('لخص', '').replace('ملخص', ''));
      if (hit) return AI.summarize(hit.sid, hit.l, el);
    }
    if (norm.includes('بطاقات')) {
      const hit = await AI.findLesson(norm.replace('بطاقات', ''));
      if (hit) return AI.cards(hit.sid, hit.l, el);
    }
    if (norm.includes('فيديو')) {
      const hit = await AI.findLesson(norm.replace('فيديو', ''));
      if (hit) {
        el.innerHTML = `🎬 <b>${hit.l.title}</b><br>لش درس فيديوهات وزر بحث يوتيوب — افتحه من هنا:<br><a href="#/lesson/${hit.sid}/${hit.l.id}" style="color:var(--primary2);font-weight:700">افتح الدرس ▶️</a>`;
        return;
      }
    }
    const hit = await AI.findLesson(norm);
    if (hit) {
      const f = hit.l.explain;
      el.innerHTML = `💬 أقرب درس لسؤالك: <b>${hit.l.title}</b> (${hit.l.subject})<br><br>📚 <b>خلاصة الشرح:</b> ${esc(f.intro)}<br><br>${f.points.slice(0, 3).map(p => '• ' + esc(p)).join('<br>')}<br><br><a href="#/lesson/${hit.sid}/${hit.l.id}" style="color:var(--primary2);font-weight:700">افتح الدرس كامل 📖</a><br><br>تحب أعملهولك <b>امتحان</b>؟ اكتب: امتحان + اسم المادة`;
      return;
    }
    el.innerHTML = 'معلش ماحصلتش على سؤال محدد 🤔 جرّب:<br>• <b>لخص</b> + اسم الدرس<br>• <b>امتحان</b> + اسم المادة (عربي/إنجليزي/تاريخ/برمجة)<br>• <b>بطاقات</b> + اسم الدرس<br>• أو اكتب كلمة من الدرس اللي بتدور عليه';
  },
  norm(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[^\u0600-\u06FFa-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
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
    html += `<a href="#/lesson/${sid}/${l.id}" style="color:var(--primary2);font-weight:700">الدرس كامل 📖</a> • <button class="ai-chip" onclick="AI.pdf('${sid}','${l.id}')">📄 صدّره PDF</button>`;
    el.innerHTML = html;
  },
  async cards(sid, l, el) {
    const d = await App.loadSubject(sid);
    const full = d.units.flatMap(x => x.lessons).find(x => x.id === l.id);
    const qs = full.questions.filter(q => q.type === 'mcq').slice(0, 12);
    el.innerHTML = `🃏 جبتلك <b>12 بطاقة</b> من أسئلة الدرس «${l.title}» — الوجه سؤال والخلف الإجابة الصحيحة مع الشرح.<br><br><button class="ai-chip" onclick="Flashcards.openCustom(AI._cards)">ابدأ المراجعة ▶️</button><br><small>الروح لتاب «بطاقات الدرس» في صفحة الدرس كمان.</small>`;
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
  pdf(sid, lid) {
    App.loadSubject(sid).then(d => {
      const l = d.units.flatMap(x => x.lessons).find(x => x.id === lid);
      const w = window.open('', '_blank');
      w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${l.title}</title>
      <style>body{font-family:'Cairo',sans-serif;max-width:800px;margin:30px auto;padding:0 20px;color:#1a1a2e;line-height:1.9}
      h1{color:#5b3df5;border-bottom:3px solid #5b3df5;padding-bottom:8px}h2{color:#5b3df5;margin-top:22px}
      .meta{color:#666;font-size:.9rem}.box{background:#f3f0ff;border-radius:10px;padding:14px 18px;margin:10px 0}
      li{margin:6px 0}@page{margin:2cm}</style></head><body>
      <h1>${l.title}</h1>
      <p class="meta">${l.subject} • ${l.unit} • بكالوريا مصر</p>
      <h2>الشرح</h2><div class="box">${esc(l.explain.intro)}</div>
      <h2>أهم النقاط</h2><ul>${l.explain.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <h2>نصائح للامتحان</h2><div class="box">${l.explain.tips.map(t => '• ' + esc(t)).join('<br>')}</div>
      <h2>عينة أسئلة</h2>
      ${l.questions.filter(q => q.type === 'mcq').slice(0, 10).map((q, i) => `<div class="box"><b>${i + 1}) ${esc(q.q)}</b><br>${q.options.map((o, j) => (j === q.a ? '✅ ' : '⬜ ') + esc(o)).join('<br>')}<br><small>${esc(q.exp || '')}</small></div>`).join('')}
      <script>window.onload=()=>window.print()<\/script></body></html>`);
      w.document.close();
    });
  }
};
document.addEventListener('DOMContentLoaded', AI.init);
