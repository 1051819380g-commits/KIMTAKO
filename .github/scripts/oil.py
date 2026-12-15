#!/usr/bin/env python3
"""오피넷 시도별 주유소 평균가격(현재)을 받아 tools/oil/<연도>.json에 날짜별로 덧붙인다(매일 정오, .github/workflows/oil.yml).
키: 환경변수 OPINET_KEY(GitHub 저장소 비밀 값). 오피넷은 키를 code= 로 받는다(certkey=만으로는 빈 결과).
저장 모양: {"2026-12-15": {"09": {"B027": 1832.92, "D047": 1824.55, "K015": 1080.1}, ...}}
  B027 보통휘발유, D047 자동차경유, K015 자동차부탄(LPG). 시도코드는 오피넷 지역코드(09 경남, 20 전남광주 …)."""
import os, sys, json, datetime, urllib.request, urllib.parse
key = os.environ.get("OPINET_KEY", "").strip()
if not key: sys.exit("OPINET_KEY가 없어요")
q = urllib.parse.urlencode({"out": "json", "code": key, "certkey": key})
with urllib.request.urlopen("https://www.opinet.co.kr/api/avgSidoPrice.do?" + q, timeout=30) as r:
    d = json.loads(r.read().decode("utf-8"))
day = {}
for o in (d.get("RESULT") or {}).get("OIL") or []:
    if o.get("PRODCD") in ("B027", "D047", "K015") and o.get("SIDOCD") and o.get("PRICE"):
        day.setdefault(o["SIDOCD"], {})[o["PRODCD"]] = float(o["PRICE"])
if len(day) < 10: sys.exit("오피넷 값이 모자라요(%d개 시도) — 키·응답 확인" % len(day))
today = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).date().isoformat()
path = os.path.join(os.path.dirname(__file__), "..", "..", "tools", "oil", today[:4] + ".json")
data = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
data[today] = dict(sorted(day.items()))
os.makedirs(os.path.dirname(path), exist_ok=True)
json.dump(dict(sorted(data.items())), open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(today, len(day), "개 시도 저장")
