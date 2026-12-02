# -*- coding: utf-8 -*-
"""تنظيف بنك الأسئلة: إزالة التكرار داخل الدرس والمادة، واستبعاد
الأسئلة الملوّثة (خيارات لا تنتمي لغة المادة) من المواد العربية.
الاستخدام: python3 scripts/clean_data.py"""
import json
import os
import re

BASE = os.path.join(os.path.dirname(__file__), '..', 'data', 'lessons')
LATIN_SENTENCE = re.compile(r'(?:[A-Za-z]+[ ,\u2019\'-]+){2,}[A-Za-z]+')

def is_contaminated(q):
    return any(LATIN_SENTENCE.search(o) for o in q.get('options', []))

def clean(sid, keep_english):
    path = os.path.join(BASE, f'{sid}.json')
    with open(path, encoding='utf-8') as f:
        d = json.load(f)
    seen_subj = set()
    before = after = 0
    for u in d['units']:
        kept_lessons = []
        for l in u['lessons']:
            seen = set()
            kept = []
            for q in l['questions']:
                before += 1
                if not keep_english and is_contaminated(q):
                    continue
                correct = q['options'][q['a']].strip()
                key = (q['q'].strip(), correct)
                if key in seen or key in seen_subj:
                    continue
                seen.add(key)
                seen_subj.add(key)
                kept.append(q)
            after += len(kept)
            if kept:
                l['questions'] = kept
                kept_lessons.append(l)
        u['lessons'] = kept_lessons
    d['units'] = [u for u in d['units'] if u['lessons']]
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False)
    total = sum(len(l['questions']) for u in d['units'] for l in u['lessons'])
    print(f"{sid}: {before} -> {after} unique ({total} kept in lessons)")
    return total

if __name__ == '__main__':
    for sid in ['arabic', 'history', 'programming']:
        clean(sid, keep_english=False)
    clean('english', keep_english=True)
