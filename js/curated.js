const Curated = {
  data: null,
  async load() {
    if (!this.data) this.data = await fetch('data/curated.json').then(r => r.json());
    return this.data;
  },
  async start(sid) {
    const d = await this.load();
    const qs = (d[sid] || []).slice();
    for (let i = qs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [qs[i], qs[j]] = [qs[j], qs[i]]; }
    const s = App.index.subjects.find(x => x.id === sid);
    Quiz.start(qs, { sid, title: `⭐ الأسئلة المختارة والمُراجعة — ${s.name}` });
  }
};
