const Store = {
  KEY: 'edu_v1',
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.KEY)) || {}; }
    catch (e) { this.data = {}; }
    const d = this.data;
    d.answered = d.answered || 0;
    d.correct = d.correct || 0;
    d.perSubject = d.perSubject || {};
    d.history = d.history || [];
    d.badges = d.badges || [];
    d.streak = d.streak || 0;
    d.lastDay = d.lastDay || null;
    d.bookmarks = d.bookmarks || {};
    d.mistakes = d.mistakes || [];
    d.goal = d.goal || 20;
    return this.data;
  },
  save() { localStorage.setItem(this.KEY, JSON.stringify(this.data)); },
  today() { return new Date().toISOString().slice(0, 10); },
  todayCount() {
    const h = this.data.history.find(x => x.d === this.today());
    return h ? h.n : 0;
  },
  mistakeKey(q) { return q.q + '\u0000' + q.options[q.a]; },
  addMistake(q) {
    const key = this.mistakeKey(q);
    if (!this.data.mistakes.some(m => this.mistakeKey(m) === key)) {
      this.data.mistakes.unshift({ ...q, t: Date.now() });
      if (this.data.mistakes.length > 300) this.data.mistakes.pop();
      this.save();
    }
  },
  removeMistake(q) {
    const key = this.mistakeKey(q);
    this.data.mistakes = this.data.mistakes.filter(m => this.mistakeKey(m) !== key);
    this.save();
  },
  touchStreak() {
    const t = this.today();
    if (this.data.lastDay === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    this.data.streak = this.data.lastDay === y ? this.data.streak + 1 : 1;
    this.data.lastDay = t;
    this.save();
  },
  record(sid, isCorrect) {
    this.data.answered++;
    if (isCorrect) this.data.correct++;
    const p = this.data.perSubject[sid] = this.data.perSubject[sid] || { a: 0, c: 0 };
    p.a++; if (isCorrect) p.c++;
    const t = this.today();
    const h = this.data.history.find(x => x.d === t);
    if (h) { h.n++; if (isCorrect) h.c++; }
    else this.data.history.push({ d: t, n: 1, c: isCorrect ? 1 : 0 });
    if (this.data.history.length > 30) this.data.history.shift();
    this.touchStreak();
    this.checkBadges();
    this.save();
  },
  badgeDefs: [
    { id: 'start', ico: '🌱', name: 'أول خطوة', desc: 'أجب على 10 أسئلة', test: d => d.answered >= 10 },
    { id: 'hundred', ico: '💯', name: 'مئة سؤال', desc: 'أجب على 100 سؤال', test: d => d.answered >= 100 },
    { id: 'kilo', ico: '🏆', name: 'ألف سؤال', desc: 'أجب على 1000 سؤال', test: d => d.answered >= 1000 },
    { id: 'streak3', ico: '🔥', name: 'سلسلة 3 أيام', desc: 'ذاكر 3 أيام متتالية', test: d => d.streak >= 3 },
    { id: 'streak7', ico: '⚡', name: 'سلسلة أسبوع', desc: 'ذاكر 7 أيام متتالية', test: d => d.streak >= 7 },
    { id: 'sharp', ico: '🎯', name: 'دقة عالية', desc: '75% إجابات صحيحة أو أكثر', test: d => d.answered >= 50 && d.correct / d.answered >= 0.75 },
    { id: 'exam', ico: '📝', name: 'متجرب', desc: 'أكمل امتحانًا تجريبيًا', test: d => d.badges.includes('_exam_done') },
    { id: 'master', ico: '👑', name: 'أستاذ', desc: '90% في امتحان تجريبي', test: d => d.badges.includes('_exam_90') },
  ],
  checkBadges() {
    this.badgeDefs.forEach(b => {
      if (!this.data.badges.includes(b.id) && b.test(this.data)) {
        this.data.badges.push(b.id);
      }
    });
  },
  markExam(score) {
    this.data.badges.push('_exam_done');
    if (score >= 0.9) this.data.badges.push('_exam_90');
    this.checkBadges();
    this.save();
  },
  bookmark(id) {
    if (this.data.bookmarks[id]) delete this.data.bookmarks[id];
    else this.data.bookmarks[id] = 1;
    this.save();
  }
};
Store.load();
