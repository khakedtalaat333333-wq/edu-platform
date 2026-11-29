const Flashcards = {
  decks: {},
  async open() {
    const app = document.getElementById('app');
    app.innerHTML = `<h2 class="section-title">🃏 بطاقات المراجعة</h2>
      <p class="muted">اختر مادة لبدء المراجعة السريعة ببطاقات التقليب.</p>
      <div class="grid mt" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
        ${App.index.subjects.map(s => `<button class="btn ghost" onclick="Flashcards.start('${s.id}')">${s.icon} ${s.name}</button>`).join('')}
      </div>
      <div id="flashArea"></div>`;
  },
  async start(sid) {
    const d = await App.loadSubject(sid);
    const cards = [];
    d.units.forEach(u => u.lessons.forEach(l => {
      l.explain.points.forEach(p => cards.push({ f: l.title, b: p }));
    }));
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    this.decks[sid] = { cards, i: 0 };
    this.show(sid);
  },
  show(sid) {
    const deck = this.decks[sid];
    const c = deck.cards[deck.i % deck.cards.length];
    document.getElementById('flashArea').innerHTML = `
      <div class="flash-wrap mt">
        <div class="flash" id="flashCard" onclick="this.classList.toggle('flipped')">
          <div class="face front">📘 ${esc(c.f)}<br><br><small>اضغط لقلب البطاقة</small></div>
          <div class="face back">${esc(c.b)}</div>
        </div>
        <div class="flash-nav">
          <button class="btn ghost" onclick="Flashcards.move('${sid}',-1)">السابقة</button>
          <span class="muted">${(deck.i % deck.cards.length) + 1} / ${deck.cards.length}</span>
          <button class="btn" onclick="Flashcards.move('${sid}',1)">التالية</button>
        </div>
      </div>`;
  },
  move(sid, n) {
    const deck = this.decks[sid];
    deck.i = (deck.i + n + deck.cards.length) % deck.cards.length;
    this.show(sid);
  },
  openCustom(cards) {
    location.hash = '#/flashcards';
    setTimeout(() => {
      const deck = { cards, i: 0 };
      this._custom = deck;
      const area = document.getElementById('flashArea');
      if (!area) return;
      const c = deck.cards[deck.i % deck.cards.length];
      area.innerHTML = `
        <h2 class="section-title">🤖 بطاقات مولّدة بالذكاء الاصطناعي</h2>
        <div class="flash-wrap mt">
          <div class="flash" onclick="this.classList.toggle('flipped')">
            <div class="face front">❓ ${esc(c.f)}<br><br><small>اضغط لقلب البطاقة</small></div>
            <div class="face back">✅ ${esc(c.b)}</div>
          </div>
          <div class="flash-nav">
            <button class="btn ghost" onclick="Flashcards.customMove(-1)">السابقة</button>
            <span class="muted">${(deck.i % deck.cards.length) + 1} / ${deck.cards.length}</span>
            <button class="btn" onclick="Flashcards.customMove(1)">التالية</button>
          </div>
        </div>`;
    }, 60);
  },
  customMove(n) {
    const deck = this._custom;
    deck.i = (deck.i + n + deck.cards.length) % deck.cards.length;
    const c = deck.cards[deck.i % deck.cards.length];
    document.getElementById('flashArea').querySelector('.flash').innerHTML = `
      <div class="face front">❓ ${esc(c.f)}<br><br><small>اضغط لقلب البطاقة</small></div>
      <div class="face back">✅ ${esc(c.b)}</div>`;
    document.getElementById('flashArea').querySelector('.muted').textContent = `${(deck.i % deck.cards.length) + 1} / ${deck.cards.length}`;
  }
};
