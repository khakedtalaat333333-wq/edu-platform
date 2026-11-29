const Exam = {
  async start() {
    const idx = App.index;
    const app = document.getElementById('app');
    app.innerHTML = `
      <h2 class="section-title">📝 المحاكي — امتحان تجريبي بنظام الثانوية العامة</h2>
      <div class="card">
        <p class="muted">60 سؤالًا عشوائيًا من المادة المختارة • 90 دقيقة • تصحيح فوري في النهاية</p>
        <div class="grid mt" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
          <button class="btn" onclick="Exam.launch('all')">🎯 امتحان شامل (كل المواد)</button>
          ${idx.subjects.map(s => `<button class="btn ghost" onclick="Exam.launch('${s.id}')">${s.icon} ${s.name}</button>`).join('')}
        </div>
      </div>`;
  },
  async launch(sid) {
    let pool = [];
    const sids = sid === 'all' ? App.index.subjects.map(s => s.id) : [sid];
    for (const s of sids) {
      const d = await App.loadSubject(s);
      d.units.forEach(u => u.lessons.forEach(l => {
        l.questions.forEach(q => pool.push({ ...q, sid: s }));
      }));
    }
    const picked = [];
    const seen = new Set();
    let guard = 0;
    while (picked.length < 60 && guard++ < 3000) {
      const q = pool[Math.floor(Math.random() * pool.length)];
      if (!seen.has(q.q)) { seen.add(q.q); picked.push(q); }
    }
    Quiz.start(picked, {
      sid, title: sid === 'all' ? 'امتحان شامل' : `امتحان تجريبي — ${App.index.subjects.find(s => s.id === sid).name}`,
      timer: true, timeLimit: 90 * 60,
      onDone: pct => Store.markExam(pct / 100),
    });
  }
};
