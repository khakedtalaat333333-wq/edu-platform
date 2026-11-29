const Playground = {
  render() {
    document.getElementById('app').innerHTML = `
      <h2 class="section-title">💻 ساحة الكود — جرّب جافاسكريبت مباشرة</h2>
      <div class="card playground">
        <textarea id="codeArea" spellcheck="false">
// اكتب كود جافاسكريبت هنا واضغط تشغيل
// مثال: بسيط على المضاعف المشترك والقوائم

function factorial(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

console.log("مضروب 5 =", factorial(5));
console.log("جدول الضرب:");
for (let i = 1; i <= 3; i++) {
  console.log("3 x", i, "=", 3 * i);
}
</textarea>
        <div class="quiz-actions" style="margin-top:12px">
          <button class="btn" onclick="Playground.run()">▶ تشغيل</button>
          <button class="btn ghost" onclick="document.getElementById('codeArea').value=''">مسح</button>
        </div>
        <pre id="codeOut">النتيجة ستظهر هنا...</pre>
      </div>`;
  },
  run() {
    const code = document.getElementById('codeArea').value;
    const out = document.getElementById('codeOut');
    const lines = [];
    const fakeConsole = { log: (...a) => lines.push(a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ')),
                          error: (...a) => lines.push('⚠ ' + a.join(' ')), warn: (...a) => lines.push('! ' + a.join(' ')) };
    try {
      const fn = new Function('console', code);
      fn(fakeConsole);
      out.textContent = lines.length ? lines.join('\n') : '(لا يوجد مخرجات — استخدم console.log)';
    } catch (e) {
      out.textContent = '❌ خطأ: ' + e.message;
    }
  }
};
