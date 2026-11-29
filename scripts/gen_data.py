# -*- coding: utf-8 -*-
"""مولد بنك الأسئلة الضخم: 200 سؤال لكل درس من محتوى المنهج."""
import json, math, os, random, sys

sys.path.insert(0, os.path.dirname(__file__))
from curriculum import CURRICULUM

Q_PER_LESSON = 320
G = 9.8
AR_NUMS = ["أولًا", "ثانيًا", "ثالثًا", "رابعًا"]

def fmt(x, nd=2):
    if abs(x - round(x)) < 1e-9:
        return str(int(round(x)))
    return f"{x:.{nd}f}".rstrip("0").rstrip(".")

def mcq(text, correct, wrongs, exp, diff):
    return {"q": text, "options": [correct] + wrongs, "a": 0, "exp": exp, "diff": diff, "type": "mcq"}

def shuffle_options(q, rng):
    opts = q["options"][:]
    rng.shuffle(opts)
    q["options"] = opts
    q["a"] = opts.index(q["options"][0]) if False else opts.index(q["_c"])
    del q["_c"]
    return q

def wrap(text, correct, wrongs, exp, diff, rng):
    opts = [correct] + wrongs[:3]
    rng.shuffle(opts)
    return {"q": text, "options": opts, "a": opts.index(correct), "exp": exp, "diff": diff, "type": "mcq"}

def tfq(text, is_true, exp, rng):
    return {"q": text, "options": ["صح", "خطأ"], "a": 0 if is_true else 1, "exp": exp, "diff": "سهل", "type": "tf"}

def numeric_w(ans, rng, spread=0.3, nd=2, suffix=""):
    if isinstance(spread, str):
        suffix, spread = spread, 0.3
    vals, seen = [], {fmt(ans, nd)}
    tries = 0
    while len(vals) < 3 and tries < 60:
        tries += 1
        f = rng.choice([0.5, 0.75, 1.25, 1.5, 2.0, 0.1 + rng.random() * 1.8, 1 + (rng.random() - 0.5) * 2 * spread * 2])
        v = ans * f
        if abs(v - ans) < max(abs(ans) * 0.02, 0.01):
            continue
        s = fmt(v, nd)
        if s not in seen:
            seen.add(s)
            vals.append(s + suffix)
    while len(vals) < 3:
        s = fmt(ans + len(vals) + 1 + rng.random(), nd)
        if s not in seen:
            seen.add(s)
            vals.append(s + suffix)
    return vals

# ============ المولدات الحسابية (أسئلة حسابية بأرقام عشوائية) ============
def g_shm_spring(rng):
    m = rng.choice([0.1, 0.2, 0.25, 0.4, 0.5, 2.0])
    k = rng.choice([10, 20, 32, 40, 50, 80, 100])
    T = 2 * math.pi * math.sqrt(m / k)
    return (f"كتلة مقدارها {m} كجم متصلة بزنبرك ثابته {k} نيوتن/م. احسب الدور الزمني للاهتزاز.",
            f"{fmt(T)} ث", numeric_w(T, rng), f"ت = 2π√(م/ك) = 2π√({m}/{k}) ≈ {fmt(T)} ث", "متوسط")

def g_shm_pendulum(rng):
    L = rng.choice([0.25, 0.5, 1.0, 1.5, 2.0, 2.5])
    T = 2 * math.pi * math.sqrt(L / G)
    return (f"بندول بسيط طوله {L} متر. احسب دوره الزمني (ج = 9.8 م/ث²).",
            f"{fmt(T)} ث", numeric_w(T, rng), f"ت = 2π√(ل/ج) = 2π√({L}/9.8) ≈ {fmt(T)} ث", "متوسط")

def g_shm_freq(rng):
    T = rng.choice([0.25, 0.4, 0.5, 0.8, 1.0, 2.0, 2.5])
    f = 1 / T
    return (f"إذا كان الدور الزمني لجسم مهتز {T} ثانية، فما تردده؟",
            f"{fmt(f)} هرتز", numeric_w(f, rng), f"ع = 1/ت = 1/{T} = {fmt(f)} هرتز", "سهل")

def g_wave_vfl(rng):
    f = rng.choice([50, 100, 120, 200, 250, 300, 500])
    wl = rng.choice([0.5, 1.2, 2.0, 2.5, 4.0])
    v = f * wl
    return (f"موجة ترددها {f} هرتز وطولها الموجي {wl} متر. ما سرعتها؟",
            f"{fmt(v)} م/ث", numeric_w(v, rng), f"ع = عط × ل = {f} × {wl} = {fmt(v)} م/ث", "سهل")

def g_doppler(rng):
    f = rng.choice([200, 300, 400, 500, 600, 800])
    vs = rng.choice([10, 20, 30, 34, 40, 50])
    fapp = f * 343 / (343 - vs)
    return (f"مصدر صوتي تردده الحقيقي {f} هرتز يقترب من مستقبل ثابت بسرعة {vs} م/ث (سرعة الصوت 343 م/ث). ما التردد الظاهري؟",
            f"{fmt(fapp)} هرتز", numeric_w(fapp, rng), f"عالم = ع × عا/(عا − عص) = {f}×343/(343−{vs}) ≈ {fmt(fapp)} هرتز", "صعب")

def g_sound_speed(rng):
    d = rng.choice([340, 510, 686, 1029, 1715])
    t = d / 343
    return (f"سرعة الصوت في الهواء 343 م/ث. كم يستغرق الصوت ليقطع مسافة {d} متر؟",
            f"{fmt(t)} ث", numeric_w(t, rng), f"ز = ف/ع = {d}/343 ≈ {fmt(t)} ث", "سهل")

def g_pipe_freq(rng):
    L = rng.choice([0.25, 0.5, 0.68, 1.0])
    v = 343
    f1_open = v / (2 * L)
    f1_closed = v / (4 * L)
    r = rng.random()
    if r < 0.5:
        return (f"أنبوب عضوي مفتوح الطرفين طوله {L} متر. ما تردد النغمة الأساسية (سرعة الصوت 343 م/ث)؟",
                f"{fmt(f1_open)} هرتز", numeric_w(f1_open, rng), f"ع₁ = عا/(2ل) = 343/(2×{L}) ≈ {fmt(f1_open)} هرتز", "صعب")
    return (f"أنبوب مغلق من طرف واحد طوله {L} متر. ما تردد النغمة الأساسية؟",
            f"{fmt(f1_closed)} هرتز", numeric_w(f1_closed, rng), f"ع₁ = عا/(4ل) = 343/(4×{L}) ≈ {fmt(f1_closed)} هرتز", "صعب")

def g_ohm_law(rng):
    V = rng.choice([6, 9, 12, 24, 36, 110, 220])
    R = rng.choice([4, 6, 10, 12, 20, 22, 44])
    I = V / R
    return (f"فرق جهد بين طرفي مقاومة {R} أوم يساوي {V} فولت. احسب شدة التيار.",
            f"{fmt(I)} أمبير", numeric_w(I, rng), f"ع = ف/مقا = {V}/{R} ≈ {fmt(I)} أمبير", "سهل")

def g_resistance_wire(rng):
    rho = rng.choice([1.7e-8, 2.8e-8])
    L = rng.choice([10, 20, 50, 100])
    A = rng.choice([1e-6, 2e-6, 0.5e-6])
    R = rho * L / A
    return (f"سلك طوله {L} متر ومساحة مقطعه {fmt(A*1e6)} مم² ومقاومته النوعية {fmt(rho*1e8,1)}×10⁻⁸ أوم·م. احسب مقاومته.",
            f"{fmt(R)} أوم", numeric_w(R, rng), f"مقا = ر نو × ل/م = ({fmt(rho*1e8,1)}×10⁻⁸ × {L})/{fmt(A*1e6)} ×10⁻⁶ ≈ {fmt(R)} أوم", "صعب")

def g_parallel_res(rng):
    r1 = rng.choice([2, 3, 4, 6, 12])
    r2 = rng.choice([x for x in [2, 3, 4, 6, 8, 12] if x != r1])
    Rp = r1 * r2 / (r1 + r2)
    return (f"مقاومتان {r1} أوم و {r2} أوم توصلان على التوازي. ما المقاومة المكافئة؟",
            f"{fmt(Rp)} أوم", numeric_w(Rp, rng), f"1/م = 1/{r1} + 1/{r2} ⟹ م = {r1}×{r2}/({r1}+{r2}) ≈ {fmt(Rp)} أوم", "متوسط")

def g_emf_internal(rng):
    E = rng.choice([6, 9, 12, 24])
    r = rng.choice([0.5, 1.0, 2.0])
    R = rng.choice([5, 10, 11, 22, 23])
    I = E / (R + r)
    V = E - I * r
    return (f"بطارية قوتها الدافعة {E} فولت ومقاومتها الداخلية {r} أوم موصولة بمقاومة {R} أوم. ما فرق الجهد بين قطبيها؟",
            f"{fmt(V)} فولت", numeric_w(V, rng), f"الع = هـ/(مقا+د) = {E}/{R+r}، ثم ف = هـ − الع×د ≈ {fmt(V)} فولت", "صعب")

def g_mag_force(rng):
    B = rng.choice([0.2, 0.5, 0.8, 1.0])
    I = rng.choice([2, 5, 10])
    L = rng.choice([0.1, 0.2, 0.5])
    F = B * I * L
    return (f"موصل طوله {L} م يمر به تيار {I} أمبير عموديًا على مجال مغناطيسي كثافته {B} تسلا. ما القوة المؤثرة عليه؟",
            f"{fmt(F)} نيوتن", numeric_w(F, rng), f"ق = ب ع ل = {B}×{I}×{L} = {fmt(F)} نيوتن", "متوسط")

def g_solenoid_B(rng):
    n = rng.choice([100, 200, 500])
    I = rng.choice([0.5, 1, 2, 4])
    B = 4 * math.pi * 1e-7 * n * I
    return (f"ملف لولبي عدد لفاته في المتر {n} يمر به تيار {I} أمبير. احسب كثافة الفيض داخل الملف (μ₀=4π×10⁻⁷).",
            f"{fmt(B*1e6)} × 10⁻⁶ تسلا", numeric_w(B * 1e6, rng), f"ب = μ₀ ن ع = 4π×10⁻⁷ × {n} × {I} ≈ {fmt(B*1e6)} ميكروتسلا", "صعب")

def g_transformer(rng):
    N1 = rng.choice([100, 200, 400, 500])
    V1 = rng.choice([110, 220])
    N2 = rng.choice([25, 50, 100, 200, 800])
    V2 = V1 * N2 / N1
    return (f"محول ابتدائي {N1} لفة وجهد الدخل {V1} فولت وثانوي {N2} لفة. احسب جهد الخرج المثالي.",
            f"{fmt(V2)} فولت", numeric_w(V2, rng), f"ف₂/ف₁ = ن₂/ن₁ ⟹ ف₂ = {V1}×{N2}/{N1} = {fmt(V2)} فولت", "متوسط")

def g_induced_emf(rng):
    dB = rng.choice([0.2, 0.4, 0.5, 1.0])
    A = rng.choice([0.01, 0.02, 0.05])
    dt = rng.choice([0.1, 0.2, 0.5])
    E = dB * A / dt
    return (f"تغير كثافة الفيض بمعدل {dB} تسلا/ث عبر ملف مساحته {A} م² بلفة واحدة. احسب القوة الدافعة المستحثة.",
            f"{fmt(E)} فولت", numeric_w(E, rng), f"هـ = د(ب×م)/دز = {dB}×{A}/{dt} = {fmt(E)} فولت", "متوسط")

def g_photon_energy(rng):
    nm = rng.choice([200, 300, 400, 500, 600, 700])
    f = 3e8 / (nm * 1e-9)
    E = 6.63e-34 * f / 1.6e-19
    return (f"فوتون طول موجته {nm} نانومتر. احسب طاقته بالإلكترون فولت (هـ = 6.63×10⁻³⁴، عا = 3×10⁸).",
            f"{fmt(E)} إلكترون فولت", numeric_w(E, rng), f"هـ = ح ع = 6.63×10⁻³⁴ × 3×10⁸/({nm}×10⁻⁹) ÷ 1.6×10⁻¹⁹ ≈ {fmt(E)} إ.ف", "صعب")

def g_photoelectric(rng):
    phi = rng.choice([1.5, 2.0, 2.5, 3.0])
    E = rng.choice([2.5, 3.0, 3.5, 4.0, 4.5, 5.0])
    if E <= phi:
        E, phi = phi + 1.5, phi
    K = E - phi
    return (f"سقط ضوء طاقة فوتونه {E} إلكترون فولت على معدن دالة شغله {phi} إلكترون فولت. ما أقصى طاقة حركية للإلكترونات؟",
            f"{fmt(K)} إلكترون فولت", numeric_w(K, rng), f"أقصى طاقة = طاقة الفوتون − دالة الشغل = {E} − {phi} = {fmt(K)} إ.ف", "متوسط")

def g_bohr_energy(rng):
    eV = rng.choice([1.89, 2.55, 3.4, 10.2, 12.09])
    wl = 1240 / eV
    return (f"انتقل إلكترون بين مستويين فنبعث فوتون طاقته {eV} إلكترون فولت. ما طوله الموجي؟ (استخدم هـ×عا = 1240 إ.ف.نم)",
            f"{fmt(wl)} نانومتر", numeric_w(wl, rng), f"λ = 1240/هـ(إ.ف) = 1240/{eV} ≈ {fmt(wl)} نم", "صعب")

def g_mass_energy(rng):
    dm = rng.choice([0.001, 0.002, 0.005, 0.01, 0.1])
    E = dm * (3e8) ** 2 / 1e12
    return (f"نقص كتلي مقداره {dm} وحدة كتلية (1 وحدة = 1.66×10⁻²⁷ كجم). احسب الطاقة المنطلقة بالتيراجول (هـ=ن س²).",
            f"{fmt(dm*1.66e-27*9e16/1e12)} تيراجول", numeric_w(dm * 1.66e-27 * 9e16 / 1e12, rng),
            f"ن بالكجم = {dm}×1.66×10⁻²⁷، ثم هـ = ن س² ÷ 10¹² ≈ {fmt(dm*1.66e-27*9e16/1e12)} تيراجول", "صعب")

def g_half_life(rng):
    t_half = rng.choice([2, 5, 8, 10, 20])
    n = rng.choice([2, 3, 4])
    t = t_half * n
    rem = 100 / (2 ** n)
    return (f"عنصر مشع عمر نصفه {t_half} يوم. ما النسبة المتبقية منه بعد {t} يوم؟",
            f"{fmt(rem)}%", numeric_w(rem, rng), f"مرت {t/t_half:.0f} أنصاف أعمار ⟹ 100/2^{t/t_half:.0f} = {fmt(rem)}%", "متوسط")

def g_transistor_gain(rng):
    Ib = rng.choice([10, 20, 25, 40, 50])
    beta = rng.choice([50, 80, 100, 120, 200])
    Ic = beta * Ib / 1000
    return (f"ترانزستور معامل تضخيمه {beta} وتيار قاعدته {Ib} مللي أمبير. ما تيار المجمع؟",
            f"{fmt(Ic)} مللي أمبير", numeric_w(Ic, rng), f"عج = β × عق = {beta} × {Ib}/1000 = {fmt(Ic)} مللي أمبير", "متوسط")

def g_organic_formula(rng):
    n = rng.choice([2, 3, 4, 5, 6])
    kind = rng.choice(["alkane", "alkene", "alkyne"])
    if kind == "alkane":
        H, name = 2 * n + 2, "ألكان"
    elif kind == "alkene":
        H, name = 2 * n, "ألكين"
    else:
        H, name = 2 * n - 2, "ألكاين"
    return (f"ما عدد ذرات الهيدروجين في {name} عدد ذرات كربونه {n}؟",
            f"{H} ذرة", numeric_w(H, rng, nd=0), f"تطبيق الصيغة العامة على {n} ذرة كربون يعطي {H} ذرة هيدروجين", "سهل")

def g_isomer_count(rng):
    return (f"ما الصيغة العامة للألكانات؟",
            "CnH2n+2", ["CnH2n", "CnH2n−2", "CnH2n+1"], "الألكانات مركبات مشبعة صيغتها CnH2n+2", "سهل")

def g_molarity(rng):
    n = rng.choice([0.25, 0.5, 1, 2, 2.5])
    V = rng.choice([0.25, 0.5, 1, 2])
    M = n / V
    return (f"ذُاب {n} مول من مذاب في حجم {V} لتر محلول. احسب المولارية.",
            f"{fmt(M)} مولاري", numeric_w(M, rng), f"م = عدد المولات ÷ الحجم باللتر = {n}/{V} = {fmt(M)} مولاري", "سهل")

def g_dilution(rng):
    M1 = rng.choice([2, 4, 6])
    V1 = rng.choice([0.25, 0.5, 1])
    V2 = rng.choice([2, 4, 5])
    M2 = M1 * V1 / V2
    return (f"خُفف محلول مولاريته {M1} وحجمه {V1} لتر إلى حجم {V2} لتر. ما المولارية الجديدة؟",
            f"{fmt(M2)} مولاري", numeric_w(M2, rng), f"م₁ع₁ = م₂ع₂ ⟹ م₂ = {M1}×{V1}/{V2} = {fmt(M2)} مولاري", "متوسط")

def g_ph_calc(rng):
    c = rng.choice([0.001, 0.01, 0.1, 1e-4, 1e-5])
    pH = -math.log10(c)
    return (f"محلول تركيز أيون الهيدروجين فيه {fmt(c*1e0)} مول/ل. احسب درجة حموضته.",
            f"{fmt(pH)}", numeric_w(pH, rng), f"pH = −log({fmt(c*1e0)}) = {fmt(pH)}", "متوسط")

def g_equilibrium(rng):
    A = rng.choice([0.2, 0.4, 0.5])
    B = rng.choice([0.1, 0.2, 0.3])
    C = rng.choice([0.4, 0.6, 0.8])
    K = C / (A * B)
    return (f"للتفاعل أ + ب ⇌ ج عند الاتزان: [أ]={A}، [ب]={B}، [ج]={C} مول/ل. احسب ثابت الاتزان.",
            f"{fmt(K)}", numeric_w(K, rng), f"ك = [ج]/([أ][ب]) = {C}/({A}×{B}) = {fmt(K)}", "متوسط")

def g_oxidation_number(rng):
    kind = rng.choice(["kmno4", "cr2o7"])
    if kind == "kmno4":
        ans = "+6"
        return ("ما عدد تأكسد الكبريت في أيون الكبريتات SO₄²⁻؟", ans, ["+4", "+2", "−2"],
                "ن + 4×(−2) = −2 ⟹ ن = +6", "متوسط")
    return ("ما عدد تأكسد المنجنيز في KMnO₄؟", "+7", ["+6", "+4", "+2"],
            "ن(+1) + ن + 4(−2) = 0 ⟹ ن = +7", "متوسط")

def g_faraday_cell(rng):
    I = rng.choice([0.5, 1, 2, 5])
    t = rng.choice([600, 1200, 1800, 3600])
    Q = I * t
    return (f"مرر تيار شدته {I} أمبير لمدة {t/60:.0f} دقيقة. احسب كمية الشحنة بالكولوم.",
            f"{fmt(Q)} كولوم", numeric_w(Q, rng), f"ش = ع × ز = {I}×{t} = {fmt(Q)} كولوم", "سهل")

def g_cell_emf(rng):
    E1 = rng.choice([0.34, 0.76, 1.5, 2.71])
    E2 = rng.choice([-0.44, -0.76, 0.0, 0.34])
    emf = E1 - E2
    return (f"خلايا جلفانية قوة الدفع الكهربي للقطب الموجب {fmt(E1)} فولت والسالب {fmt(E2)} فولت. احسب القوة الدافعة الكهربية للخلية.",
            f"{fmt(emf)} فولت", numeric_w(emf, rng),
            f"EMF = E(+) - E(-) = {fmt(E1)} - ({fmt(E2)}) = {fmt(emf)} فولت", "متوسط")

def g_complex_modulus(rng):
    a, b = rng.randint(2, 9), rng.randint(2, 9)
    m = (a*a + b*b) ** 0.5
    if m == int(m): m = int(m)
    else: m = round(m, 3)
    return (f"أوجد معقد العدد المركب {a} + {b}i", str(fmt(m)), numeric_w(m, rng),
            f"|{a}+{b}i| = √({a}²+{b}²) = √{a*a+b*b} ≈ {fmt(m)}", "سهل")

def g_complex_form(rng):
    r = rng.randint(2, 9); th = rng.choice([30, 45, 60, 90, 120, 180])
    a = round(r * math.cos(math.radians(th)), 3); b = round(r * math.sin(math.radians(th)), 3)
    return (f"اكتب العدد المركب الذي معقده {r} وزاويته {th}° في الصورة الجبرية (أقرب 3 منازل).",
            f"{fmt(a)} + {fmt(b)}i", [f"{fmt(b)} + {fmt(a)}i", f"{fmt(a)} - {fmt(b)}i", f"{fmt(-a)} + {fmt(b)}i"],
            f"ز = {r}(كوز{th}° + i جا{th}°) = {fmt(a)} + {fmt(b)}i", "متوسط")

def g_det2x2(rng):
    a, b, c, d = (rng.randint(-9, 9) for _ in range(4))
    det = a*d - b*c
    return (f"أوجد قيمة المحدد |{a} {b} ; {c} {d}|", str(det), numeric_w(det, rng),
            f"المحدد = {a}×{d} - {b}×{c} = {det}", "سهل")

def g_matrix_mult(rng):
    a1, a2, b1, b2 = (rng.randint(1, 6) for _ in range(4))
    c1, c2, d1, d2 = (rng.randint(1, 6) for _ in range(4))
    e11, e12, e21, e22 = a1*c1+a2*d1, a1*c2+a2*d2, b1*c1+b2*d1, b1*c2+b2*d2
    wrong = [f"{e11} {e21} ; {e12} {e22}", f"{e11} {c1} ; {e12} {d1}", f"{a1*e11} {a2*e12} ; {b1*e21} {b2*e22}"]
    return (f"احسب حاصل ضرب المصفوفتين [ {a1} {a2} ; {b1} {b2} ] × [ {c1} {c2} ; {d1} {d2} ]",
            f"{e11} {e12} ; {e21} {e22}", wrong, "اضرب الصف في العمود", "صعب")

def g_quadratic_roots(rng):
    r1, r2 = rng.randint(-9, 9), rng.randint(-9, 9)
    b = -(r1 + r2); c = r1 * r2
    return (f"أوجد حاصل جمع جذري المعادلة س² + ({b})س + {c} = 0", str(b), numeric_w(b, rng),
            f"الجذران {r1} و {r2} وجمعهما = -ب/أ = {b}", "متوسط")

def g_function_eval(rng):
    a, x = rng.randint(2, 6), rng.randint(2, 6)
    v = a * x**2 + 3*x - 1
    return (f"إذا د(س) = {a}س² + 3س - 1 فأوجد د({x})", str(v), numeric_w(v, rng),
            f"د({x}) = {a}×{x**2} + 3×{x} - 1 = {v}", "سهل")

def g_limit_eval(rng):
    a = rng.randint(2, 6)
    v = 2*a + 3
    return (f"أوجد قيمة نها د(س) عندما س → {a} إذا كانت د(س) = 2س + 3", str(v), numeric_w(v, rng),
            f"النهاية بالتعويض المباشر: 2×{a} + 3 = {v}", "سهل")

def g_derivative_poly(rng):
    a, b = rng.randint(2, 9), rng.randint(2, 9)
    return (f"أوجد مشتقة الدالة د(س) = {a}س³ + {b}س²", f"{3*a}س² + {2*b}س",
            [f"{a}س² + {b}س", f"{3*a}س² + {b}س", f"{2*a}س² + {3*b}س"],
            f"د′(س) = {3*a}س² + {2*b}س", "سهل")

def g_tangent_slope(rng):
    a, x = rng.randint(2, 6), rng.randint(1, 5)
    m = 3*a*x**2 + 2
    return (f"أوجد ميل المماس لمنحنى د(س) = {a}س³ + 2س عند النقطة س = {x}", str(m), numeric_w(m, rng),
            f"د′(س) = {3*a}س² + 2 ثم د′({x}) = {m}", "متوسط")

def g_integral_poly(rng):
    a, b = rng.randint(2, 6), rng.randint(1, 9)
    return (f"أوجد التكامل ∫ ({a}س² + {b}) تكـ س", f"{a}/3 س³ + {b}س + ث",
            [f"{a}س³ + {b}س + ث", f"{2*a}س + {b} + ث", f"{a}س² + ث"], f"∫{a}س² = {a}/3 س³ و ∫{b} = {b}س", "متوسط")

def g_area_under(rng):
    a, x1, x2 = rng.randint(2, 5), 0, rng.randint(2, 5)
    area = a * x2**3 / 3
    area = round(area, 2) if area != int(area) else int(area)
    return (f"أوجد مساحة الجزء المحصور بين منحنى د(س) = {a}س² ومحور س من س = {x1} إلى س = {x2}",
            str(fmt(area)), numeric_w(area, rng), f"المساحة = ∫ من {x1} إلى {x2} {a}س² = {a}×{x2}³/3 = {fmt(area)}", "صعب")

def g_distance_3d(rng):
    x, y, z = (rng.randint(1, 9) for _ in range(3))
    d = math.sqrt(x*x + y*y + z*z)
    d = int(d) if d == int(d) else round(d, 3)
    return (f"أوجد المسافة بين نقطتي الأصل والنقطة ({x}، {y}، {z}) في الفضاء", str(fmt(d)), numeric_w(d, rng),
            f"المسافة = √({x}²+{y}²+{z}²) = √{x*x+y*y+z*z} ≈ {fmt(d)}", "متوسط")

def g_sphere_volume(rng):
    r = rng.randint(2, 9)
    v = round(4/3 * math.pi * r**3, 2)
    return (f"أوجد حجم الكرة التي نصف قطرها {r} سم (ط = 3.14)", f"{fmt(v)} سم³", numeric_w(v, rng, " سم³"),
            f"حجم الكرة = 4/3 ط نق³ = 4/3 × 3.14 × {r}³ ≈ {fmt(v)} سم³", "سهل")

def gcd(a, b):
    while b: a, b = b, a % b
    return a

def g_mean_calc(rng):
    n = 5; vals = [rng.randint(10, 99) for _ in range(n)]
    m = sum(vals)/n
    return (f"أوجد الوسط الحسابي للبيانات: {vals[0]}، {vals[1]}، {vals[2]}، {vals[3]}، {vals[4]}",
            str(fmt(m)), numeric_w(m, rng), f"المجموع = {sum(vals)} والوسط = {sum(vals)}/{n} = {fmt(m)}", "سهل")

def g_std_dev(rng):
    vals = [rng.randint(2, 9) for _ in range(4)]
    m = sum(vals)/4
    var = sum((x-m)**2 for x in vals)/4
    sd = round(math.sqrt(var), 3)
    return (f"أوجد الانحراف المعياري للبيانات: {vals[0]}، {vals[1]}، {vals[2]}، {vals[3]} (أقرب 3 منازل)",
            str(fmt(sd)), numeric_w(sd, rng), f"الوسط = {fmt(m)} ثم التباين = {fmt(var)} والانحراف = √{fmt(var)} ≈ {fmt(sd)}", "صعب")

def g_probability_basic(rng):
    red, blue = rng.randint(2, 9), rng.randint(2, 9)
    tot = red + blue
    import fractions
    f = fractions.Fraction(red, tot)
    return (f"كيس به {red} كرة حمراء و {blue} زرقاء. ما احتمال سحب كرة حمراء؟", str(f),
            [str(fractions.Fraction(blue, tot)), f"{red}/{red*blue}", str(fractions.Fraction(red+1, tot))],
            f"الاحتمال = عدد الحمراء/الكل = {red}/{tot} = {f}", "سهل")

def g_conditional_prob(rng):
    a, b = rng.randint(2, 6), rng.randint(2, 6)
    import fractions
    f = fractions.Fraction(a, a+b)
    return (f"في صف  {a+b} طالبًا منهم {a} يدرس فيزياء. إذا اختير طالب عشوائيًا فما احتمال أنه يدرس فيزياء؟",
            str(f), [str(fractions.Fraction(b, a+b)), f"{a}/{a*b}", str(fractions.Fraction(a-1, a+b))],
            f"الاحتمال = {a}/{a+b} = {f}", "سهل")

def g_expected_value(rng):
    import fractions
    p = fractions.Fraction(rng.choice([1, 2, 3]), rng.choice([4, 5, 6]))
    win = rng.choice([100, 200, 500])
    ev = float(p) * win
    ev = int(ev) if ev == int(ev) else round(ev, 2)
    return (f"احتمال الربح في لعبة {fmt(p.numerator)}/{p.denominator} وجائزتها {win} جنيه. أوجد القيمة المتوقعة للربح.",
            f"{fmt(ev)} جنيه", numeric_w(ev, rng, " جنيه"), f"القيمة المتوقعة = الاحتمال × الجائزة = {fmt(ev)}", "متوسط")

def g_moment_calc(rng):
    f = rng.choice([10, 20, 50, 100]); d = rng.choice([0.2, 0.5, 1, 2])
    m = f * d
    return (f"قوة مقدارها {f} نيوتن مؤثر عموديًا على ذراع طوله {d} متر. أوجد عزم القوة.",
            f"{fmt(m)} نيوتن.متر", numeric_w(m, rng, " نيوتن.متر"), f"العزم = القوة × الذراع = {f}×{d} = {fmt(m)}", "سهل")

def g_friction_force(rng):
    m = rng.choice([2, 5, 10, 20]); mu = rng.choice([0.1, 0.2, 0.3, 0.5])
    f = round(mu * m * 9.8, 2)
    return (f"جسم كتلته {m} كجم على سطح معامل احتكاكه {mu}. أوجد قوة الاحتكاك (ج = 9.8).",
            f"{fmt(f)} نيوتن", numeric_w(f, rng, " نيوتن"), f"قوة الاحتكاك = معامل الاحتكاك × رد الفعل = {mu}×{m}×9.8 = {fmt(f)} نيوتن", "متوسط")

def g_kinematics_1d(rng):
    u = rng.choice([5, 10, 15, 20]); a = rng.choice([2, 3, 4, 5]); t = rng.choice([2, 3, 4, 5])
    v = u + a*t
    return (f"جسم يتحرك بسرعة ابتدائية {u} م/ث وتسارع {a} م/ث². أوجد سرعته بعد {t} ثانية.",
            f"{v} م/ث", numeric_w(v, rng, " م/ث"), f"ع = ق + أ ز = {u} + {a}×{t} = {v} م/ث", "سهل")

def g_free_fall(rng):
    t = rng.choice([2, 3, 4, 5])
    h = round(0.5 * 9.8 * t*t, 2)
    return (f"جسم سقط سقوطًا حرًا لمدة {t} ثانية. أوجد المسافة التي قطعها (ج = 9.8).",
            f"{fmt(h)} متر", numeric_w(h, rng, " متر"), f"الس = ½ ج ز² = ½ × 9.8 × {t}² = {fmt(h)} متر", "سهل")

def g_newton_fma(rng):
    m = rng.choice([2, 4, 5, 10]); a = rng.choice([3, 4, 5, 6])
    f = m * a
    return (f"جسم كتلته {m} كجم يتحرك بتسارع {a} م/ث². أوجد القوة المؤثرة عليه.",
            f"{f} نيوتن", numeric_w(f, rng, " نيوتن"), f"ق = ك × أ = {m} × {a} = {f} نيوتن", "سهل")

def g_momentum_collision(rng):
    m1, m2 = rng.choice([1, 2, 3]), rng.choice([1, 2, 3])
    v1 = rng.choice([4, 6, 8, 10])
    v = round(m1*v1/(m1+m2), 3)
    return (f"جسم كتلته {m1} كجم يتحرك بسرعة {v1} م/ث واصطدم بجسم ساكن كتلته {m2} كجم والتما اصطدامًا كليًا. أوجد سرعة الالتظام.",
            f"{fmt(v)} م/ث", numeric_w(v, rng, " م/ث"), f"ز = (ك₁×ق₁)/(ك₁+ك₂) = {m1}×{v1}/{m1+m2} = {fmt(v)} م/ث", "صعب")

def g_work_energy(rng):
    f = rng.choice([10, 20, 50]); d = rng.choice([2, 5, 10])
    w = f * d
    return (f"قوة مقدارها {f} نيوتن أزاحت جسمًا مسافة {d} متر في اتجاهها. أوجد الشغل المبذول.",
            f"{w} جول", numeric_w(w, rng, " جول"), f"الشغل = القوة × الإزاحة = {f}×{d} = {w} جول", "سهل")

def g_power_calc(rng):
    w = rng.choice([100, 200, 500, 1000]); t = rng.choice([5, 10, 20])
    p = w/t
    return (f"آلة بذلت شغلًا {w} جول في زمن {t} ثانية. أوجد قدرتها.",
            f"{fmt(p)} وات", numeric_w(p, rng, " وات"), f"القدرة = الشغل/الزمن = {w}/{t} = {fmt(p)} وات", "سهل")

def g_mohs_hardness(rng):
    data = [("التلك", 1), ("الجبس", 2), ("الكالسيت", 3), ("الفلورايت", 4), ("الأباتيت", 5), ("الفيلدسبار", 6), ("الكوارتز", 7), ("التوباز", 8), ("الكورند", 9), ("الألماس", 10)]
    m = rng.choice(data)
    others = [x[0] for x in data if x[0] != m[0]]
    rng.shuffle(others)
    return (f"أي المعادن التالية تملك صلابة موس = {m[1]}؟", m[0], others[:3],
            f"مقياس موس: {m[0]} = {m[1]}", "سهل")

def g_earthquake_distance(rng):
    lag = rng.choice([2, 5, 8, 10, 12])
    d = round(lag * 8.4, 1)
    return (f"إذا كان الفارق الزمني بين وصول موجات P و S لمحطتي رصد {lag} ثانية، فما المسافة (بفرض سرعة التقريب 8.4 كم/ث)؟",
            f"{fmt(d)} كم", numeric_w(d, rng, " كم"), f"المسافة = الفارق الزمني × السرعة = {lag} × 8.4 = {fmt(d)} كم", "متوسط")

def g_rf_chromatography(rng):
    a = rng.choice([2, 3, 4, 5]); b = rng.choice([4, 5, 6, 8])
    rf = round(a/b, 3)
    return (f"في كروماتوجرافيا الورق: مركز بقعة يبعد {a} سم وخط أمام المذيب يبعد {b} سم. أوجد ثابت الرشح Rf.",
            str(fmt(rf)), numeric_w(rf, rng), f"Rf = مسافة البقعة / مسافة المذيب = {a}/{b} = {fmt(rf)}", "سهل")

def g_chromosome_count(rng):
    data = [("الإنسان", 46), ("ذبابة الفاكهة", 8), ("البازلاء", 14), ("القمح", 42), ("الكلب", 78), ("الأرز", 24)]
    m = rng.choice(data)
    others = [str(x[1]) for x in data if x[1] != m[1]]
    rng.shuffle(others)
    return (f"ما عدد الكروموسومات في خلايا الجسم الطبيعية لـ {m[0]}؟", str(m[1]), others[:3],
            f"خلايا الجسم ثنائية العدد الكروموسومي 2ن = {m[1]}", "متوسط")

def g_mendel_ratio(rng):
    return ("ما النسبة الظاهرية الناتجة من تهجين هجين أول F1 (Tt × Tt) في صفة واحدة؟", "3 : 1",
            ["1 : 1", "9 : 3 : 3 : 1", "1 : 2 : 1"], "تهجين أحادي الهجين يعطي نسبة ظاهرية 3 : 1", "سهل")

def g_punnett_square(rng):
    return ("ما النسبة الوراثية (الجينية) الناتجة من التهجين Tt × Tt؟", "1 : 2 : 1",
            ["3 : 1", "1 : 1", "9 : 3 : 3 : 1"], "الأنماط الوراثية TT : Tt : tt بنسبة 1 : 2 : 1", "متوسط")

def g_codon_calc(rng):
    n = rng.choice([6, 9, 12, 15])
    return (f"سلسلة مRNA تحتوي على {n} نيوكليوتيدة. كم كودون (ثلاثية) تتكون منها؟", str(n//3),
            [str(n//3 + 1), str(n*3), str(n//2)], "عدد الكودونات = عدد النيوكليوتيدات ÷ 3", "سهل")

def g_python_arith(rng):
    a, b = rng.randint(5, 20), rng.randint(2, 6)
    v = a % b
    return (f"ما ناتج تنفيذ الكود بايثون: print({a} % {b})؟", str(v), numeric_w(v, rng),
            f"عملية % تعيد باقي القسمة: {a} ÷ {b} يبقى {v}", "سهل")

def g_if_logic(rng):
    x = rng.randint(1, 20)
    out = "كبير" if x > 10 else "صغير"
    wrong = ["صغير" if out == "كبير" else "كبير", "خطأ", "True"]
    return (f"ما ناتج هذا الكود بايثون؟\nx = {x}\nif x > 10:\n    print('كبير')\nelse:\n    print('صغير')",
            out, wrong, f"لأن {x} {'>' if x>10 else '≤'} 10 فالناتج '{out}'", "سهل")

def g_loop_sum(rng):
    n = rng.randint(5, 20)
    s = sum(range(1, n+1))
    return (f"ما ناتج هذا الكود بايثون؟\ntotal = 0\nfor i in range(1, {n+1}):\n    total += i\nprint(total)",
            str(s), numeric_w(s, rng), f"مجموع الأعداد من 1 إلى {n} = {n}×{n+1}/2 = {s}", "متوسط")

def g_list_ops(rng):
    lst = [rng.randint(2, 50) for _ in range(4)]
    return (f"ما ناتج هذا الكود بايثون؟\nnums = {lst}\nnums.append(100)\nprint(len(nums))", "5",
            ["4", "100", "6"], "append تضيف عنصرًا فيصبح الطول 5", "سهل")

def g_binary_search_steps(rng):
    n = rng.choice([16, 32, 64, 128, 256])
    steps = (n).bit_length() - 1
    return (f"البحث الثنائي في قائمة مرتبة تحتوي {n} عنصرًا: ما أقصى عدد خطوات (تكرارات) في أسوأ حالة؟",
            str(steps), [str(steps+1), str(n//2), str(n)], f"أسوأ حالة = log₂({n}) = {steps} خطوة", "صعب")

# ============ القوالب المعتمدة على معلومات الدرس ============
def keyword_of(fact):
    words = [w.strip('،.؟!:"()') for w in fact.split()]
    words = [w for w in words if len(w) >= 5]
    return words[0] if words else None

def foreign_facts(sid, lid, curriculum):
    pool = []
    for osid, s in curriculum.items():
        if osid == sid: continue
        for u in s['units']:
            for l in u['lessons']:
                if l['title'] != lid:
                    pool.append(l['facts'][0])
    return pool

def same_subject_facts(sid, curriculum, exclude_title):
    pool = []
    for u in curriculum[sid]['units']:
        for l in u['lessons']:
            if l['title'] != exclude_title:
                pool.extend(l['facts'])
    return pool

def fact_questions(lesson, rng, sid, curriculum, n):
    facts = lesson['facts']
    others_sub = same_subject_facts(sid, curriculum, lesson['title'])
    others_all = foreign_facts(sid, lesson['title'], curriculum)
    qs, styles = [], 6
    i = 0
    while len(qs) < n:
        style = i % styles
        i += 1
        f = facts[i % len(facts)]
        if style == 0:
            w = rng.sample([x for x in others_sub + others_all if x != f], 3)
            qs.append(wrap(f"أي العبارات التالية صحيحة بخصوص درس «{lesson['title']}»؟", f,
                           w, f"المعلومة الصحيحة من الدرس: {f}", "متوسط", rng))
        elif style == 1:
            ff = rng.choice(others_all)
            w = rng.sample(facts, 3)
            qs.append(wrap(f"أي العبارات التالية «ليست» من محتوى درس «{lesson['title']}»؟", ff,
                           w, f"العبارة الأجنبية لا علاقة لها بالدرس. من محتوى الدرس: {facts[0]}", "صعب", rng))
        elif style == 2:
            qs.append(tfq(f"صح أم خطأ: {f}", True, f"عبارة صحيحة من درس {lesson['title']}.", rng))
        elif style == 3:
            ff = rng.choice(others_sub + others_all)
            qs.append(tfq(f"صح أم خطأ: {ff}", False,
                          f"عبارة خاطئة في سياق درس {lesson['title']}. الصحيح: {f}", rng))
        elif style == 4:
            kw = keyword_of(f)
            if not kw:
                continue
            blanks = []
            seen_b = {kw}
            for x in others_sub + others_all:
                k2 = keyword_of(x)
                if k2 and k2 not in seen_b:
                    seen_b.add(k2)
                    blanks.append(k2)
            if len(blanks) < 3:
                continue
            w = rng.sample(blanks, 3)
            qs.append(wrap(f"أكمل: {f.replace(kw, '……', 1)}", kw, w,
                           f"الإجابة: {kw}. المعلومة كاملة: {f}", "متوسط", rng))
        else:
            ff = rng.choice(others_all)
            w = rng.sample(facts, 3)
            qs.append(wrap(f"سؤال متقدم: أي العبارات التالية «خاطئة» عند دراسة «{lesson['title']}»؟", ff,
                           w, f"العبارة الخاطئة لا تنتمي لهذا الدرس. معلومة صحيحة من الدرس: {f}", "صعب", rng))
    return qs[:n]

def build_explain(lesson, subject_name):
    facts = lesson['facts']
    intro = facts[0] if facts else "راجع ملخص الدرس جيدًا."
    tips = [
        f"ركز على تعريفات درس {lesson['title']} فهي الأكثر تكرارًا في الامتحانات.",
        "حل الأسئلة الصعبة أولاً ثم راجع سهولة التصحيح.",
        "ارسم ملاحظاتك الخاصة بعد كل جلسة مراجعة.",
    ]
    return {"intro": intro,
            "points": facts,
            "tips": tips,
            "summary": f"درس {lesson['title']} من منهج {subject_name} — شرح مبسط + {len(facts)} نقطة أساسية."}

def lesson_videos(sid, subject_name, lesson_title, extra):
    import urllib.parse
    q = f"شرح {lesson_title} ثانوية عامة {subject_name}"
    enc = urllib.parse.quote(q)
    return {"embed": extra.get(sid, []),
            "search": [{"title": f"ابحث في يوتيوب: {q}", "url": f"https://www.youtube.com/results?search_query={enc}"}]}

def main():
    try:
        from videos import VIDEOS as extra
    except ImportError:
        extra = {}
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    os.makedirs(os.path.join(out_dir, 'lessons'), exist_ok=True)
    index = []
    total_q = 0
    for sid, s in CURRICULUM.items():
        subj_units = []
        s_count = 0
        for ui, u in enumerate(s['units']):
            lessons_out = []
            for li, l in enumerate(u['lessons']):
                rng = random.Random(hash((sid, l['title'])) & 0xffffffff)
                lq = []
                seen_texts = set()
                nums = l.get('nums', [])
                n_num = 120 if nums else 0
                per_num = max(1, n_num // max(1, len(nums)))
                for nid in nums:
                    gen = getattr(__import__(__name__), f"g_{nid}")
                    made = 0
                    tries = 0
                    while made < per_num and tries < per_num * 30:
                        tries += 1
                        try:
                            text, correct, wrongs, exp, diff = gen(rng)
                        except Exception:
                            continue
                        if text in seen_texts or correct in wrongs or len(set(wrongs)) < 3:
                            continue
                        seen_texts.add(text)
                        lq.append(wrap(text, correct, wrongs, exp, diff, rng))
                        made += 1
                n_fact = Q_PER_LESSON - len(lq)
                lq.extend(fact_questions(l, rng, sid, CURRICULUM, n_fact))
                lesson = {
                    "id": f"{sid}-{ui}-{li}",
                    "sid": sid, "subject": s['name'], "icon": s['icon'],
                    "color": s['color'], "image": s['image'],
                    "unit": u['title'], "title": l['title'],
                    "explain": build_explain(l, s['name']),
                    "videos": lesson_videos(sid, s['name'], l['title'], extra),
                    "questions": lq,
                }
                total_q += len(lq); s_count += len(lq)
                lessons_out.append(lesson)
            subj_units.append({"title": u['title'], "lessons": lessons_out})
        with open(os.path.join(out_dir, 'lessons', f"{sid}.json"), 'w', encoding='utf-8') as fh:
            json.dump({"id": sid, "name": s['name'], "icon": s['icon'], "image": s['image'],
                       "color": s['color'], "track": s['track'], "cat": s.get('cat', ''), "desc": s['desc'],
                       "units": subj_units}, fh, ensure_ascii=False)
        index.append({"id": sid, "name": s['name'], "icon": s['icon'], "image": s['image'],
                      "color": s['color'], "track": s['track'], "cat": s.get('cat', ''), "desc": s['desc'],
                      "questions": s_count,
                      "units": [{"title": ou['title'],
                                 "lessons": [{"id": le['id'], "title": le['title'],
                                              "n": len(le['questions'])} for le in ou['lessons']]}
                                for ou in subj_units]})
        print(f"{sid}: {s_count} سؤال")
    with open(os.path.join(out_dir, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump({"subjects": index, "totalQuestions": total_q}, fh, ensure_ascii=False)
    print(f"المجموع: {total_q} سؤال في {sum(len(i['units']) for i in index)} وحدة")

if __name__ == '__main__':
    main()
