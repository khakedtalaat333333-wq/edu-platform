const Mistakes = {
  render() {
    const app = document.getElementById('app');
    const ms = Store.data.mistakes;
    app.innerHTML = `
      <h2 class="section-title">❌ مراجعة أخطائك</h2>
      <div class="card center">
        ${ms.length ? `
          <p>عندك <b>${ms.length}</b> سؤالًا غلطت فيه قبل كده. راجعها لحد ما تجاوب عليها صح —
          وكل إجابة صحيحة بتشيل السؤال من القائمة تلقائيًا.</p>
          <div class="quiz-actions" style="justify-content:center">
            <button class="btn" onclick="Mistakes.start()">🔁 ابدأ المراجعة (${Math.min(ms.length, 25)} سؤال)</button>
            <button class="btn ghost" onclick="Mistakes.clear()">🗑️ امسح الكل</button>
          </div>
          <details class="mt" style="text-align:right;margin-top:14px">
            <summary style="cursor:pointer;font-weight:700">استعرض الأسئلة</summary>
            ${ms.map(m => `<div class="exp-box" style="margin-top:10px">
              <b>${esc(m.q)}</b><br>
              <b>الصحيح:</b> ${esc(m.options[m.a])}<br>
              <span class="muted">${esc(m.exp || '')}</span>
            </div>`).join('')}
          </details>
        ` : `<p>🎉 مفيش أخطاء محفوظة — يا سلام عليك! غلطة واحدة وتتحفظ هنا عشان تراجعها بعدين.</p>`}
      </div>`;
  },
  start() {
    const ms = Store.data.mistakes.slice(0, 25);
    if (!ms.length) return this.render();
    return Quiz.start(ms.map(m => ({ ...m })), {
      sid: null, title: '🔁 مراجعة أخطائك', review: true,
    });
  },
  clear() {
    Store.data.mistakes = [];
    Store.save();
    this.render();
  }
};
