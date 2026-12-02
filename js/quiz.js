const Quiz = {
  state: null,
  start(questions, opts = {}) {
    this.state = {
      qs: questions, i: 0, correct: 0, answers: [],
      sid: opts.sid || null, title: opts.title || 'اختبار', timer: opts.timer || null, review: opts.review || false,
      timeLeft: opts.timeLimit || 0, iv: null, onDone: opts.onDone || null,
    };
    if (opts.timeLimit) {
      this.state.timeLeft = opts.timeLimit;
      this.state.iv = setInterval(() => {
        this.state.timeLeft--;
        const el = document.getElementById('quizTimer');
        if (el) {
          const m = Math.floor(this.state.timeLeft / 60), s = this.state.timeLeft % 60;
          el.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`;
          el.classList.toggle('warn', this.state.timeLeft < 60);
        }
        if (this.state.timeLeft <= 0) this.finish();
      }, 1000);
    }
    this.render();
  },
  render() {
    const st = this.state, app = document.getElementById('app');
    const q = st.qs[st.i];
    const pct = Math.round((st.i / st.qs.length) * 100);
    app.innerHTML = `
      <div class="quiz-head">
        <h2>${st.title}</h2>
        ${st.timer ? `<div class="timer" id="quizTimer">⏱ --</div>` : ''}
      </div>
      <div class="quiz-head" style="margin-top:0">
        <span class="muted">سؤال ${st.i + 1} من ${st.qs.length} — الصحيح: ${st.correct}</span>
        <button class="btn ghost" onclick="Quiz.finish()">إنهاء</button>
      </div>
      <div class="progress"><div class="fill" style="width:${pct}%"></div></div>
      <div class="qcard">
        <div class="qmeta">
          <span class="diff ${q.diff}">${q.diff}</span>
          <span class="muted">${q.type === 'tf' ? 'صح أم خطأ' : 'اختيار من متعدد'}</span>
        </div>
        <div class="qtext">${esc(q.q)}</div>
        <div class="opts">
          ${q.options.map((o, j) => `<button class="opt" data-j="${j}" onclick="Quiz.answer(${j})">${esc(o)}</button>`).join('')}
        </div>
        <div id="expBox"></div>
      </div>
      <div class="quiz-actions">
        <button class="btn ghost" ${st.i === 0 ? 'disabled' : ''} onclick="Quiz.prev()">السابق</button>
        <button class="btn" onclick="Quiz.next()">${st.i + 1 === st.qs.length ? 'النتيجة' : 'التالي'}</button>
      </div>`;
  },
  answer(j) {
    const st = this.state;
    if (st.answers[st.i] !== undefined) return;
    const q = st.qs[st.i];
    const isC = j === q.a;
    st.answers[st.i] = j;
    if (isC) st.correct++;
    if (st.sid) Store.record(st.sid, isC);
    if (!isC && !st.review) Store.addMistake(q);
    if (isC && st.review) Store.removeMistake(q);
    document.querySelectorAll('.opt').forEach((b, k) => {
      b.disabled = true;
      if (k === q.a) b.classList.add('correct');
      else if (k === j) b.classList.add('wrong');
    });
    document.getElementById('expBox').innerHTML =
      `<div class="exp-box">${isC ? '✅ إجابة صحيحة! ' : '❌ إجابة خاطئة. '}<br>${esc(q.exp || '')}</div>`;
  },
  next() {
    const st = this.state;
    if (st.i + 1 >= st.qs.length) return this.finish();
    st.i++;
    this.render();
  },
  prev() {
    if (this.state.i === 0) return;
    this.state.i--;
    this.render();
  },
  finish() {
    const st = this.state;
    clearInterval(st.iv);
    const pct = Math.round((st.correct / st.qs.length) * 100);
    const msg = pct >= 90 ? '🏆 ممتاز! أنت جاهز للامتحان' : pct >= 70 ? '👏 جيد جدًا — استمر' : pct >= 50 ? '💪 محتاج مراجعة أكثر' : '📚 راجع الشرح وحاول مرة أخرى';
    document.getElementById('app').innerHTML = `
      <div class="card center">
        <h2>نتيجة: ${st.title}</h2>
        <div class="score-circle" style="--p:${pct}"><span>${pct}%</span><small>${st.correct} / ${st.qs.length}</small></div>
        <p>${msg}</p>
        <div class="quiz-actions" style="justify-content:center">
          <button class="btn" onclick="Quiz.start(Quiz.state.qs, {sid:Quiz.state.sid, title:Quiz.state.title, timer:Quiz.state.timer, timeLimit:${st.timer || 0}})">إعادة المحاولة</button>
          <a class="btn ghost" href="#/">العودة للرئيسية</a>
        </div>
        <details class="mt center" style="text-align:right">
          <summary style="cursor:pointer;font-weight:700">مراجعة الأسئلة</summary>
          <div id="review"></div>
        </details>
      </div>`;
    document.getElementById('review').innerHTML = st.qs.map((q, k) => {
      const ua = st.answers[k], ok = ua === q.a;
      if (ua === undefined) return '';
      return `<div class="exp-box" style="margin-top:10px">
        <b>${ok ? '✅' : '❌'} سؤال ${k + 1}:</b> ${esc(q.q)}<br>
        <b>إجابتك:</b> ${esc(q.options[ua])} ${ok ? '' : `— <b>الصحيح:</b> ${esc(q.options[q.a])}`}
      </div>`;
    }).join('');
    if (st.onDone) st.onDone(pct);
  }
};
