const Dashboard = {
  async render() {
    const d = Store.data;
    const acc = d.answered ? Math.round((d.correct / d.answered) * 100) : 0;
    const week = [];
    for (let k = 6; k >= 0; k--) {
      const day = new Date(Date.now() - k * 864e5).toISOString().slice(0, 10);
      const h = d.history.find(x => x.d === day);
      week.push({ day, n: h ? h.n : 0 });
    }
    const maxN = Math.max(1, ...week.map(w => w.n));
    const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    const app = document.getElementById('app');
    const todayN = Store.todayCount();
    const goal = Store.data.goal;
    const goalPct = Math.min(100, Math.round((todayN / goal) * 100));
    const msCount = Store.data.mistakes.length;
    app.innerHTML = `
      <h2 class="section-title">📊 لوحة تقدمك</h2>
      <div class="card">
        <div class="bar-row">
          <div class="lbl">🎯 هدف اليوم</div>
          <div class="track"><div class="fillb" style="width:${goalPct}%;background:var(--grad)"></div></div>
          <span class="muted">${todayN} / ${goal} سؤال ${goalPct >= 100 ? '✅' : ''}</span>
        </div>
      </div>
      ${msCount ? `<a class="card center" href="#/mistakes" style="display:block;text-decoration:none;color:inherit">
        <b>❌ عندك ${msCount} سؤالًا غلطت فيه</b> — <span class="muted">دوس هنا وراجعهم 👈</span>
      </a>` : ''}
      <div class="dash-grid">
        <div class="stat"><b>${d.answered}</b><span>سؤال تم حله</span></div>
        <div class="stat"><b>${acc}%</b><span>نسبة الإجابات الصحيحة</span></div>
        <div class="stat"><b>🔥 ${d.streak}</b><span>أيام متتالية</span></div>
        <div class="stat"><b>${d.badges.filter(b => !b.startsWith('_')).length}</b><span>أوسمة</span></div>
      </div>
      <h3 class="section-title">حسب المادة</h3>
      <div class="card">
        ${App.index.subjects.map(s => {
          const p = d.perSubject[s.id] || { a: 0, c: 0 };
          const pct = p.a ? Math.round((p.c / p.a) * 100) : 0;
          return `<div class="bar-row">
            <div class="lbl">${s.icon} ${s.name}</div>
            <div class="track"><div class="fillb" style="width:${pct}%;background:${s.color}"></div></div>
            <span class="muted">${p.a ? pct + '% (' + p.a + ' سؤال)' : 'لم تبدأ'}</span>
          </div>`;
        }).join('')}
      </div>
      <h3 class="section-title">آخر 7 أيام</h3>
      <div class="card">
        <div class="week">
          ${week.map(w => `<div class="day">
            <div class="col" style="height:${Math.round((w.n / maxN) * 100)}%" title="${w.n} سؤال"></div>
            ${dayNames[new Date(w.day).getDay()]}</div>`).join('')}
        </div>
      </div>
      <h3 class="section-title">🏅 الأوسمة</h3>
      <div class="ach-grid">
        ${Store.badgeDefs.map(b => `<div class="ach ${d.badges.includes(b.id) ? '' : 'off'}">
          <div class="ico">${b.ico}</div><b>${b.name}</b><small>${b.desc}</small>
        </div>`).join('')}
      </div>`;
  }
};
