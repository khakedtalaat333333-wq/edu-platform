const Exam = {
  async start() {
    const idx = App.index;
    document.getElementById('app').innerHTML = `
      <h2 class="section-title">📝 مركز الامتحانات — جرّب نفسك قبل الامتحان الحقيقي</h2>
      <div class="exam-modes">
        <div class="exam-mode" onclick="Exam.launch('all')">
          <span class="em-icon">🌐</span>
          <h3>الامتحان الشامل</h3>
          <p>أسئلة من كل المواد الأربعة بنسبة موزعة — يحاكي الامتحان الشامل الحقيقي.</p>
          <div class="em-meta"><span>100 سؤال</span><span>⏱ 120 دقيقة</span><span>كل المواد</span></div>
        </div>
        <div class="exam-mode" onclick="Exam.pickSubject()">
          <span class="em-icon">📚</span>
          <h3>امتحان مادة واحدة</h3>
          <p>اختر المادة واختبر نفسك فيها بأسئلة عشوائية من كل دروسها.</p>
          <div class="em-meta"><span>50 سؤال</span><span>⏱ 60 دقيقة</span><span>40 سؤال للمادة</span></div>
        </div>
        <div class="exam-mode" onclick="Exam.launch('hard')">
          <span class="em-icon">🔥</span>
          <h3>تحدي الأسئلة الصعبة</h3>
          <p>أسئلة «صعبة» فقط من كل المواد — للمتميزين اللي عايزين يتأكدوا إنهم جاهزين.</p>
          <div class="em-meta"><span>25 سؤال</span><span>⏱ 30 دقيقة</span><span>صعب فقط</span></div>
        </div>
      </div>
      <div id="subjectPick"></div>`;
  },
  async pickSubject() {
    const el = document.getElementById('subjectPick');
    el.innerHTML = `
      <h2 class="section-title">📚 اختر المادة</h2>
      <div class="subject-pick">
        ${App.index.subjects.map(s => `<button class="btn ghost" onclick="Exam.launch('${s.id}')">${s.icon} ${s.name} <span class="muted" style="font-size:.75rem">(${s.questions.toLocaleString('ar-eg')} سؤال)</span></button>`).join('')}
      </div>`;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  async buildPool(sids) {
    let pool = [];
    for (const s of sids) {
      const d = await App.loadSubject(s);
      d.units.forEach(u => u.lessons.forEach(l => {
        l.questions.forEach(q => pool.push({ ...q, sid: s }));
      }));
    }
    return pool;
  },
  pick(pool, n) {
    const picked = [];
    const seen = new Set();
    let guard = 0;
    while (picked.length < n && guard++ < n * 50) {
      const q = pool[Math.floor(Math.random() * pool.length)];
      if (!seen.has(q.q)) { seen.add(q.q); picked.push(q); }
    }
    return picked;
  },
  async launch(mode) {
    const all = App.index.subjects.map(s => s.id);
    if (mode === 'all') {
      const pool = await this.buildPool(all);
      const per = Math.floor(100 / all.length);
      const picked = [];
      for (const s of all) {
        const sub = pool.filter(q => q.sid === s);
        picked.push(...this.pick(sub, per));
      }
      while (picked.length < 100 && picked.length < pool.length) {
        const q = pool[Math.floor(Math.random() * pool.length)];
        if (!picked.includes(q)) picked.push(q);
      }
      return Quiz.start(picked, {
        sid: 'all', title: 'الامتحان الشامل — كل المواد',
        timer: true, timeLimit: 120 * 60,
        onDone: pct => Store.markExam(pct / 100),
      });
    }
    if (mode === 'hard') {
      const pool = (await this.buildPool(all)).filter(q => q.diff === 'صعب');
      return Quiz.start(this.pick(pool, 25), {
        sid: 'hard', title: '🔥 تحدي الأسئلة الصعبة',
        timer: true, timeLimit: 30 * 60,
        onDone: pct => Store.markExam(pct / 100),
      });
    }
    const sname = App.index.subjects.find(s => s.id === mode);
    const pool = await this.buildPool([mode]);
    return Quiz.start(this.pick(pool, 50), {
      sid: mode, title: `امتحان تجريبي — ${sname.name}`,
      timer: true, timeLimit: 60 * 60,
      onDone: pct => Store.markExam(pct / 100),
    });
  },
  async pickUnit(sid) {
    const s = App.index.subjects.find(x => x.id === sid);
    const el = document.getElementById('unitPick');
    if (!el) return this.start();
    el.innerHTML = `
      <h2 class="section-title">📖 اختر الوحدة — ${s.name}</h2>
      <div class="subject-pick">
        ${s.units.map((u, i) => `<button class="btn ghost" onclick="Exam.unitExam('${sid}',${i})">${esc(u.title)}</button>`).join('')}
      </div>`;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  async unitExam(sid, ui) {
    const d = await App.loadSubject(sid);
    const u = d.units[ui];
    const pool = [];
    u.lessons.forEach(l => l.questions.forEach(q => pool.push({ ...q, sid })));
    return Quiz.start(this.pick(pool, 40), {
      sid, title: `امتحان وحدة — ${u.title}`,
      timer: true, timeLimit: 45 * 60,
      onDone: pct => Store.markExam(pct / 100),
    });
  },
  async launchHard(sid) {
    if (sid === 'all') return this.launch('hard');
    const pool = (await this.buildPool([sid])).filter(q => q.diff === 'صعب');
    return Quiz.start(this.pick(pool, 25), {
      sid, title: `🔥 تحدي الصعب — ${App.index.subjects.find(s => s.id === sid).name}`,
      timer: true, timeLimit: 30 * 60,
      onDone: pct => Store.markExam(pct / 100),
    });
  }
};
