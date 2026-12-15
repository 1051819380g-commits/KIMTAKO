// 오피넷 시도별 주유소 평균가격(현재) 중계 — 국내여비 계산기(tools/app.js의 yb)가 자가용 연료비 유가를 채울 때 씀
// 키는 Cloudflare Pages 설정 값(비밀) OPINET_KEY에만 둔다. 이 파일·저장소에는 넣지 않는다.
// GET /api/oil?sido=09&prod=B027  →  {sido, name, prod, price, diff, date}
const SIDO = new Set(["01","02","03","04","05","06","08","09","10","11","14","15","17","18","19","20"]);
const PROD = new Set(["B027","D047","K015","B034"]);
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), sido = u.searchParams.get("sido") || "", prod = u.searchParams.get("prod") || "";
  if (!SIDO.has(sido) || !PROD.has(prod)) return json({ error: "sido·prod 값이 맞지 않아요." }, 400);
  if (!env.OPINET_KEY) return json({ error: "오피넷 키가 설정되지 않았어요." }, 503);
  const cache = caches.default, ck = new Request("https://oil.cache/" + sido + "/" + prod);   // 같은 값은 1시간 재사용(호출 횟수 아낌)
  let hit = await cache.match(ck);
  if (hit) return json(await hit.json());
  let r;
  try {
    r = await fetch("https://www.opinet.co.kr/api/avgSidoPrice.do?out=json&sido=" + sido + "&prodcd=" + prod + "&certkey=" + encodeURIComponent(String(env.OPINET_KEY).trim()) + "&code=" + encodeURIComponent(String(env.OPINET_KEY).trim()));
  } catch (e) { return json({ error: "오피넷에 연결하지 못했어요." }, 502); }
  const raw = await r.text(), peek = "HTTP " + r.status + " " + raw.replace(/\s+/g, " ").slice(0, 200).split(String(env.OPINET_KEY).trim()).join("(키)");
  let d; try { d = JSON.parse(raw); } catch (e) { return json({ error: "오피넷 응답을 읽지 못했어요.", peek }, 502); }
  const oil = ((d && d.RESULT && d.RESULT.OIL) || []).find(o => o.SIDOCD === sido && o.PRODCD === prod) || ((d && d.RESULT && d.RESULT.OIL) || [])[0];
  if (!oil || !oil.PRICE) return json({ error: "오피넷에서 값을 받지 못했어요(키 확인).", peek }, 502);
  const kst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const out = { sido, name: oil.SIDONM || "", prod, price: Number(oil.PRICE), diff: Number(oil.DIFF || 0), date: kst };
  await cache.put(ck, new Response(JSON.stringify(out), { headers: { "cache-control": "max-age=3600" } }));
  return json(out);
}
