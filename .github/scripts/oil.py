#!/usr/bin/env python3
"""오피넷 평균 유가를 받아 tools/oil/<연도>.json에 날짜별로 덧붙인다(매일 정오, .github/workflows/oil.yml).
 - 전국 평균(avgAllPrice, 오피넷 출장유류비 계산기와 같은 기준): 오피넷이 준 거래일(TRADE_DT) 날짜에 "00"으로 저장
 - 시도 평균(avgSidoPrice): 오늘(KST) 날짜에 시도코드(09 경남, 20 전남광주 …)로 저장
키: 환경변수 OPINET_KEY(GitHub 저장소 비밀 값). 오피넷은 키를 code= 로 받는다(certkey=만으로는 빈 결과).
저장 모양: {"2026-12-15": {"00": {"B027": 1839.95, "D047": 1830.17, "K015": 1178.18}, "09": {...}, ...}}
  B027 보통휘발유, D047 자동차경유, K015 자동차부탄(LPG)."""
import os, sys, json, datetime, urllib.request, urllib.parse
key = os.environ.get("OPINET_KEY", "").strip()
if not key: sys.exit("OPINET_KEY가 없어요")
P = ("B027", "D047", "K015")
def get(api):
    q = urllib.parse.urlencode({"out": "json", "code": key, "certkey": key})
    with urllib.request.urlopen("https://www.opinet.co.kr/api/" + api + "?" + q, timeout=30) as r:
        return (json.loads(r.read().decode("utf-8")).get("RESULT") or {}).get("OIL") or []
today = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).date().isoformat()
put = {}
sido = {}
for o in get("avgSidoPrice.do"):
    if o.get("PRODCD") in P and o.get("SIDOCD") and o.get("PRICE"):
        sido.setdefault(o["SIDOCD"], {})[o["PRODCD"]] = float(o["PRICE"])
if len(sido) < 10: sys.exit("오피넷 시도 값이 모자라요(%d개) — 키·응답 확인" % len(sido))
put.setdefault(today, {}).update(sido)
for o in get("avgAllPrice.do"):
    td = str(o.get("TRADE_DT") or "")
    if o.get("PRODCD") in P and o.get("PRICE"):
        day = td[:4] + "-" + td[4:6] + "-" + td[6:8] if len(td) == 8 and td.isdigit() else today
        put.setdefault(day, {}).setdefault("00", {})[o["PRODCD"]] = float(o["PRICE"])
if not any("00" in v for v in put.values()): sys.exit("오피넷 전국 값을 받지 못했어요")
base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "oil")
os.makedirs(base, exist_ok=True)
for day, v in put.items():
    path = os.path.join(base, day[:4] + ".json")
    data = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    data.setdefault(day, {}).update(v)
    data[day] = dict(sorted(data[day].items()))
    json.dump(dict(sorted(data.items())), open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(day, "저장:", ", ".join(sorted(v)))
