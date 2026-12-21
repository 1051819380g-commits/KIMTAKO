// 시험판 조회수 중계: 페이지가 맥미니로 바로 부르면 일부 브라우저(앱 미리보기 창, 사설망 막기)가 막는다 → 같은 주소에서 받아 준다
// GET /api/hit?p=ck → 맥미니 /hit?p=ck 의 {total, today}
export async function onRequestGet({ request }) {
  const p = new URL(request.url).searchParams.get("p");
  const h = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  if (p !== "ck") return new Response('{"error":"p"}', { status: 400, headers: h });
  try { const r = await fetch("https://macmini.tail2940ce.ts.net/hit?p=ck"); return new Response(await r.text(), { status: r.status, headers: h }); }
  catch (e) { return new Response('{"error":"연결 안 됨"}', { status: 502, headers: h }); }
}
