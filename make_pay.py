#!/usr/bin/env python3
"""급여 시뮬레이터(pay) 도구 조립 — 학교급여시뮬레이터 앱의 계산 3탭(한 달 급여명세·1년 급여대장·퇴직급여).
 - src/pay/app.js            : 원본(app.orig.js)에 fix_pay.py로 현행화 수정(2026-12-15)을 한 계산·화면 코드. 급여길잡이(AI·지침 원문) 부분만 잘라 냄
 - src/pay/ganise-2026.js    : 근로소득 간이세액표
 - src/pay/ihaengnyul-table.js: 공무원연금 이행률표
 - src/pay/rates-config.json : 매년 고치는 요율·봉급표(원본 앱의 config와 같은 형식)
 - parts/pay_markup.html, parts/pay.css : 새 화면(도구 모음 방식). 원본 입력 칸 id·이벤트는 그대로
화면에서 부르는 함수는 전역 대신 window.TKPAYF 아래로만 내보낸다(체크리스트 화면과 이름이 섞이지 않게).
사용: python3 -I make_pay.py  → native/pay.js
"""
import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
def rd(*p): return open(os.path.join(HERE, *p), encoding="utf-8").read()

app = rd("src", "pay", "app.js")
ihn = rd("src", "pay", "ihaengnyul-table.js")
ganise = rd("src", "pay", "ganise-2026.js")   # 근로소득 간이세액표(소득세법 시행령 별표2)
rates = json.loads(rd("src", "pay", "rates-config.json").lstrip("﻿"))
html = rd("parts", "pay_markup.html")
css = rd("parts", "pay.css")

def cut(s, a, b):
    i = s.index(a); j = s.index(b, i) + len(b)
    return s[:i] + s[j:]
# 1) 급여길잡이(지침 원문·AI 질문) 코드 빼기 — 원본 주석 머리부터 DOMContentLoaded 등록 끝까지
app = cut(app, "    // ===== 지침·법령 탭 =====", "initGuideDropZone();\n    });\n")
assert "initGuideTabOnce();\n      }" in app
# 2) 탭 전환은 이 도구 안에서만(체크리스트의 다른 요소를 건드리지 않게), 길잡이 탭 분기 제거
def rep(a, b):
    global app
    assert app.count(a) == 1, a[:50]
    app = app.replace(a, b)
rep("document.querySelectorAll('.tab-button')", "document.querySelectorAll('.tkpay .tab-button')")
rep("document.querySelectorAll('.tab-content')", "document.querySelectorAll('.tkpay .tab-content')")
rep("""      // 지침·법령 탭은 데이터가 커서(1.6MB) 실제로 들어갈 때 한 번만 목록을 그린다
      if (tabId === 'guideTab') {
        initGuideTabOnce();
      }
""", "")
assert "initGuide" not in app and "GUIDELINE_DATA" not in app and "askGuideAi" not in app

# 3) 화면 단추(on*="...")가 부르는 함수 → TKPAYF.함수
ATTR = re.compile(r'(\son[a-z]+=")([^"]*)(")')
names = set()
for src in (html, app):
    for m in ATTR.finditer(src):
        names |= set(re.findall(r'(?<![\w.$])([A-Za-z_]\w*)\(', m.group(2)))
names -= {"this", "parseInt", "parseFloat", "Number", "String"}
defined = set(re.findall(r'\bfunction ([A-Za-z_]\w*)\(', app))
missing = names - defined
assert not missing, missing
def pref(s):
    return ATTR.sub(lambda m: m.group(1) + re.sub(r'(?<![\w.$])(' + "|".join(sorted(names)) + r')\(', r'TKPAYF.\1(', m.group(2)) + m.group(3), s)
html2, app2 = pref(html), pref(app)
assert "onclick=\"switchTab" not in html2
exports = sorted(names | {"switchTab", "loadCurrentIncomeToPension"})

out = ("/* ======================================================================\n"
       "   급여 시뮬레이터 — 학교급여시뮬레이터(payroll-simulator-app) 계산 3탭을 도구로\n"
       "   계산 코드는 원본 그대로(src/pay/app.js), 화면만 새로(parts/pay_markup.html·pay.css). make_pay.py로 만듦\n"
       "   ====================================================================== */\n"
       "(function(){\n"
       "var CSS=" + json.dumps(css, ensure_ascii=False) + ";\n"
       "var HTML=" + json.dumps(html2, ensure_ascii=False) + ";\n"
       "function engine(){\n"
       "window.ratesConfig=" + json.dumps(rates, ensure_ascii=False) + ";\n"
       "window.ratesConfigUsedFallback=false; window.ratesConfigFallbackReason='';\n"
       + ihn + "\n" + ganise + "\n"
       + app2 + "\n"
       "window.TKPAYF={" + ",".join("%s:%s" % (n, n) for n in exports) + "};\n"
       "}\n"
       "function build(root){\n"
       "  if(!document.getElementById('cv-css')&&window.TKCV&&window.TKCV.CSS){ var cs=document.createElement('style'); cs.id='cv-css'; cs.textContent=window.TKCV.CSS; document.head.appendChild(cs); }   /* 도구 공통 꾸밈(수의·입찰 도구가 들고 있음) */\n"
       "  if(!document.getElementById('tkpaycss')){ var st=document.createElement('style'); st.id='tkpaycss'; st.textContent=CSS; document.head.appendChild(st); }\n"
       "  root.textContent=''; var app=document.createElement('div'); app.className='cv tkpay'; app.innerHTML=HTML; root.appendChild(app);\n"
       "  engine();\n"
       "  app.querySelectorAll('.tkp-tabs .tab-button').forEach(function(b){ b.onclick=function(){ window.TKPAYF.switchTab(b.dataset.tab,b); }; });\n"
       "}\n"
       "window.TKNATIVE=window.TKNATIVE||{}; window.TKNATIVE.pay=build;\n"
       "})();\n")
assert "</script" not in out.lower()
open(os.path.join(HERE, "native", "pay.js"), "w", encoding="utf-8").write(out)
print("native/pay.js", len(out), "함수", len(exports))
