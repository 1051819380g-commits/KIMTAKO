/* ======================================================================
   국내여비 계산기 — 출장 한 건 계산 + 한 달 정산(사람별 합계·관내 하루 2만원 한도)
   기준: 공무원 여비 규정 제7·15·16·18·28조·별표2, 2026 공무원여비업무 처리기준, 경남업무흐름도 지출관리 「국내여비」
   한 달 목록은 직접 담기·엑셀 붙여넣기·엑셀 파일 올리기 중 골라 넣고, 엑셀은 열을 직접 골라 읽는다(NEIS 출장 목록 등)
   저장: yb.trips (이 브라우저 안)
   ====================================================================== */
(function(){ "use strict";
function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function lsGet(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function comma(n){ return Math.round(n||0).toLocaleString("ko-KR"); }
function num(v){ var n=Number(String(v==null?"":v).replace(/[,원\s]/g,"")); return isFinite(n)?n:0; }
function saveFile(b,n){ var f=(window.TKCV||{}).saveFile; if(f) return f(b,n); var a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=n; a.click(); return Promise.resolve(); }
var LIB={};
function loadJs(urls){ return urls.reduce(function(p,u){ return p.catch(function(){ return new Promise(function(ok,no){ var s=document.createElement("script"); s.src=u; s.onload=ok; s.onerror=function(){ s.remove(); no(new Error("불러오기 실패")); }; document.head.appendChild(s); }); }); },Promise.reject()); }
function needXLSX(){ if(window.XLSX) return Promise.resolve(); return LIB.x||(LIB.x=loadJs(["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"]).catch(function(){ LIB.x=null; throw new Error("엑셀 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요."); })); }

/* ---------- 기준값 ---------- */
var R={ inLong:20000, inShort:10000, inCar:10000, inDayCap:20000,      /* 관내: 영 제18조, 하루 합산 2만원 한도 */
  day:25000, meal:25000, mealCut:8330, friend:20000,                    /* 관외 일비·식비(별표2), 제공 끼니 1/3, 친지집 1박 */
  lodge:{seoul:100000,metro:80000,other:70000}, extra:0.3,              /* 숙박비 상한(제2호), 부득이 3/10 추가 */
  eff:{"휘발유":11.97,"경유":12.52,"LPG":8.83,"하이브리드":15.37} };     /* 자가용 연료비 = 거리×유가÷연비 */
var REG={seoul:"서울",metro:"광역시",other:"그 밖의 지역"};

/* ---------- 계산(화면과 떨어진 순수 함수) ---------- */
function calcTrip(t){
  var L=[], tot=0; function add(k,v,why){ v=Math.max(Math.round(v),0); L.push([k,v,why]); tot+=v; }
  if(t.kind!=="out"){
    var b=t.long?R.inLong:R.inShort, why=(t.long?"4시간 이상 ":"4시간 미만 ")+comma(b)+"원";
    if(t.car){ b-=R.inCar; why+=" − 공용차량 "+comma(R.inCar)+"원"; }
    add("관내 정액",b,why);
    return {lines:L,total:tot};
  }
  var d=Math.max(num(t.days)||1,1), cd=Math.min(Math.max(num(t.carDays),0),d), ml=Math.max(num(t.meals),0);
  add("일비",R.day*(d-cd)+R.day/2*cd, comma(R.day)+"원×"+(d-cd)+"일"+(cd?" + 공용차량 이용일 "+comma(R.day/2)+"원×"+cd+"일":""));
  add("식비",R.meal*d-R.mealCut*ml, comma(R.meal)+"원×"+d+"일"+(ml?" − 제공 "+ml+"끼×"+comma(R.mealCut)+"원":""));
  var fare=num(t.fare), fw=fare?"대중교통 실비 "+comma(fare)+"원":"";
  if(t.own&&num(t.km)){ var ef=R.eff[t.fuel]||R.eff["휘발유"], f=Math.floor(num(t.km)*num(t.price)/ef);
    fare+=f; fw=(fw?fw+" + ":"")+"자가용 연료비 "+num(t.km)+"km×"+num(t.price).toLocaleString("ko-KR")+"원÷"+ef+" = "+comma(f)+"원"; }
  var toll=num(t.toll); if(toll){ fare+=toll; fw=(fw?fw+" + ":"")+"통행료·주차료 "+comma(toll)+"원"; }
  if(fare) add("운임",fare,fw);
  var n=Math.max(num(t.nights),0), fn=Math.min(Math.max(num(t.friend),0),n), pn=n-fn;
  if(pn){ var cost=num(t.lodge), cap;
    if(t.grade==="p"){ add("숙박비",cost,"교장(제1호) 실비 "+comma(cost)+"원"); }
    else { var per=R.lodge[t.region]||R.lodge.other; cap=per*pn; if(t.extra) cap=Math.floor(cap*(1+R.extra));
      add("숙박비",Math.min(cost,cap),"실비 "+comma(cost)+"원, 상한 "+REG[t.region||"other"]+" "+comma(per)+"원×"+pn+"박"+(t.extra?"×1.3(부득이)":"")+" = "+comma(cap)+"원"+(cost>cap?" → 상한까지":"")); } }
  if(fn) add("숙박비(친지 집 등)",R.friend*fn,comma(R.friend)+"원×"+fn+"박");
  return {lines:L,total:tot};
}
/* 한 달 정산: 사람별 합계. 관내는 같은 사람·같은 날 합쳐 2만원 한도 */
function monthAgg(trips){
  var P={}, day={};
  trips.forEach(function(t){ var c=calcTrip(t), p=P[t.who]||(P[t.who]={who:t.who,n:0,inn:0,out:0,cut:0,total:0});
    p.n++; if(t.kind==="out") p.out+=c.total; else { p.inn+=c.total; var k=t.who+"|"+t.date; day[k]=(day[k]||0)+c.total; } });
  Object.keys(day).forEach(function(k){ var over=day[k]-R.inDayCap; if(over>0) P[k.split("|")[0]].cut+=over; });
  return Object.keys(P).sort().map(function(k){ var p=P[k]; p.total=p.inn-p.cut+p.out; return p; });
}
/* 엑셀 표(행 배열) → 출장 목록. map: {who,start,end,kind,car,hours} 열 번호(-1이면 없음) */
function parseDT(v){
  if(v instanceof Date) return v;
  var s=String(v==null?"":v).trim(); if(!s) return null;
  if(/^\d{5}(\.\d+)?$/.test(s)){ var n=+s; return new Date(Math.round((n-25569)*864e5)+new Date().getTimezoneOffset()*6e4); }
  var m=/(\d{4})\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})\s*일?(?:\D*?(\d{1,2})\s*[:시]\s*(\d{1,2})?)?/.exec(s);
  if(!m) return null; return new Date(+m[1],+m[2]-1,+m[3],m[4]?+m[4]:0,m[5]?+m[5]:0);
}
function ymd(d){ return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function hasTime(s){ return s instanceof Date?(s.getHours()||s.getMinutes()):/\d{1,2}\s*[:시]/.test(String(s)); }
function readRows(rows,map,opt){
  var out=[], skip=0; opt=opt||{};
  rows.forEach(function(r){ function g(k){ return map[k]>=0?r[map[k]]:""; }
    var who=String(g("who")||"").trim(), sv=g("start"), ev=g("end");
    if(map.end<0&&/~/.test(String(sv))){ var sp=String(sv).split("~"); sv=sp[0]; ev=sp[1]; if(!/\d{4}/.test(ev)) ev=String(sp[0]).replace(/\d{1,2}\s*:\s*\d{1,2}.*$/,"")+ev; }
    var s=parseDT(sv), e=parseDT(ev)||s;
    if(!who||!s){ skip++; return; }
    var kv=String(g("kind")||""), kind=map.kind>=0?(new RegExp(opt.inWords||"관내|근무지\\s*내").test(kv)?"in":"out"):(opt.defKind||"in");
    var t={who:who,date:ymd(s),kind:kind,src:"엑셀"};
    var cv=String(g("car")||""); t.car=map.car>=0&&/공용|관용|유|예|Y|O|○|사용/i.test(cv)&&!/미사용|없음|무|아니|N/i.test(cv);
    var hrs=map.hours>=0?num(String(g("hours")).replace(/시간.*/,"")):(hasTime(sv)&&hasTime(ev)?(e-s)/36e5:NaN);
    if(kind==="in"){ t.long=isNaN(hrs)?true:hrs>=4; if(isNaN(hrs)) t.note="출장 시간을 몰라 4시간 이상으로 봤어요"; }
    else { var dd=Math.round((new Date(e.getFullYear(),e.getMonth(),e.getDate())-new Date(s.getFullYear(),s.getMonth(),s.getDate()))/864e5)+1;
      t.days=Math.max(dd,1); t.nights=t.days-1; t.carDays=t.car?t.days:0; t.car=false; t.region="other"; t.grade="o";
      if(t.nights) t.note="숙박비 실비를 넣어 주세요"; }
    out.push(t); });
  return {trips:out,skip:skip};
}
function guessMap(head){
  function f(re){ for(var i=0;i<head.length;i++) if(re.test(String(head[i]||""))) return i; return -1; }
  var m={who:f(/성명|이름|출장자/),start:f(/시작|출발|출장\s*일|출장기간|기간|일시/),end:f(/종료|귀임|도착|복귀|끝/),kind:f(/구분|관내|관외|근무지/),car:f(/차량|공용|관용/),hours:f(/시간/)};
  if(m.end===m.start) m.end=-1; if(m.hours===m.start||m.hours===m.end) m.hours=-1;
  return m;
}
window.TKYB={calcTrip:calcTrip,monthAgg:monthAgg,readRows:readRows,guessMap:guessMap,parseDT:parseDT,R:R};

/* ---------- 출발지·도착지 거리(Tmap — 통학차량 노선도와 같은 키) ---------- */
function tm(){ var t=window.TKTMAP; if(!t) throw new Error("지도 키를 찾지 못했어요."); return t; }
function poi(q){ var t=tm(); return fetch(t.api+"pois?version=1&format=json&searchKeyword="+encodeURIComponent(q)+"&resCoordType=WGS84GEO&reqCoordType=WGS84GEO&count=7&centerLat=35.2280&centerLon=128.6811&appKey="+t.key)
  .then(function(r){ return r.ok&&r.status!==204?r.json():null; }).then(function(d){ return ((d&&d.searchPoiInfo&&d.searchPoiInfo.pois.poi)||[]).map(function(p){ var na=p.newAddressList&&p.newAddressList.newAddress&&p.newAddressList.newAddress[0];
    return {name:p.name,up:p.upperAddrName||"",lat:parseFloat(p.noorLat),lng:parseFloat(p.noorLon),addr:na&&na.fullAddressRoad||[p.upperAddrName,p.middleAddrName,p.lowerAddrName,p.detailAddrName].filter(Boolean).join(" ")}; }); }); }
function route(a,b){ var t=tm(); return fetch(t.api+"routes?version=1&format=json&appKey="+t.key,{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({startX:String(a.lng),startY:String(a.lat),endX:String(b.lng),endY:String(b.lat),reqCoordType:"WGS84GEO",resCoordType:"WGS84GEO",searchOption:0,trafficInfo:"N"})})
  .then(function(r){ if(!r.ok) throw new Error("길찾기에 실패했어요."); return r.json(); }).then(function(d){ if(!d.features||!d.features.length) throw new Error("길을 찾지 못했어요."); return (d.features[0].properties.totalDistance||0)/1000; }); }

/* 오피넷 시도별 평균 유가(현재) — 체크리스트 사이트의 /api/oil 중계(키는 Cloudflare 설정 값) */
var SIDO=[["서울","01"],["경기","02"],["강원","03"],["충북","04"],["충남","05"],["전북","06"],["전남","20"],["광주","20"],["경북","08"],["경남","09"],["부산","10"],["제주","11"],["대구","14"],["인천","15"],["대전","17"],["울산","18"],["세종","19"]];
function sidoOf(up){ up=String(up||""); for(var i=0;i<SIDO.length;i++) if(up.indexOf(SIDO[i][0])===0) return SIDO[i]; return null; }
var PROD={"휘발유":"B027","하이브리드":"B027","경유":"D047","LPG":"K015"};
/* 매일 정오 저장해 둔 값(tools/oil/<연도>.json, 저장소 .github/workflows/oil.yml) — 출장 시작일 값이 있으면 이것을 먼저 쓴다 */
var HIST={};
function oilDay(date,sido,fuel){ var y=String(date||"").slice(0,4); if(!/^\d{4}$/.test(y)) return Promise.resolve(null);
  return (HIST[y]||(HIST[y]=fetch("tools/oil/"+y+".json",{cache:"no-cache"}).then(function(r){ return r.ok?r.json():{}; }).catch(function(){ return {}; })))
    .then(function(d){ var v=d[date]&&d[date][sido]&&d[date][sido][PROD[fuel]||"B027"]; return v?{price:v,date:date,saved:1}:null; }); }
function oil(sido,fuel){ return fetch("/api/oil?sido="+sido+"&prod="+(PROD[fuel]||"B027")).then(function(r){ return r.json().catch(function(){ return {error:"유가 중계에 연결하지 못했어요."}; }); })
  .then(function(d){ if(d.error) throw new Error(d.error); return d; }); }

/* ---------- 화면 ---------- */
var CSS=".yb .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}"+
".yb .tabs{display:flex;gap:4px;background:var(--surface-3);border-radius:10px;padding:4px;width:max-content;max-width:100%;margin:10px 0 14px}"+
".yb .tabs button{font:inherit;font-size:14px;font-weight:600;border:0;background:none;color:var(--ink-2);padding:7px 14px;border-radius:7px;cursor:pointer}"+
".yb .tabs button.on{background:var(--surface);color:var(--accent-ink);box-shadow:0 1px 3px rgba(20,30,50,.12)}"+
".yb .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px 12px;margin:6px 0}"+
".yb label.f{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:var(--ink-2)}"+
".yb label.c{display:flex;gap:6px;align-items:center;font-size:13.5px;color:var(--ink);cursor:pointer}"+
".yb input,.yb select,.yb textarea{font:inherit;font-size:14px;padding:7px 9px;border:1px solid var(--line-strong,var(--line));border-radius:8px;background:var(--surface);color:var(--ink);box-sizing:border-box}"+
".yb input[type=checkbox],.yb input[type=radio]{padding:0}.yb textarea{width:100%;min-height:110px}"+
".yb .box{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:10px 0;background:var(--surface)}"+
".yb .box h4{margin:0 0 8px;font-size:15px}.yb .sum{font-size:22px;font-weight:800;color:var(--accent-ink)}"+
".yb table{border-collapse:collapse;width:100%;font-size:13px}.yb th,.yb td{border:1px solid var(--line);padding:5px 7px;text-align:left;vertical-align:top}"+
".yb th{background:var(--surface-3)}.yb td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.yb tr.tot td{font-weight:800;background:var(--surface-2)}"+
".yb .why{color:var(--muted);font-size:12.5px}.yb .wrap{overflow-x:auto}"+
".yb .pl{position:relative}.yb .sug{position:absolute;left:0;right:0;top:100%;z-index:9;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 24px rgba(15,23,42,.16);padding:4px;max-height:260px;overflow:auto}.yb .sug:empty{display:none}"+
".yb .sug button{display:block;width:100%;text-align:left;border:0;background:none;border-radius:7px;padding:6px 8px;font:inherit;font-size:13px;cursor:pointer;color:var(--ink)}.yb .sug button:hover{background:var(--accent-soft)}.yb .sug small{display:block;color:var(--muted);font-size:11.5px}";
function build(root){
  if(!document.getElementById("yb-css")){ var s=document.createElement("style"); s.id="yb-css"; s.textContent=CSS; document.head.appendChild(s); }
  var trips=lsGet("yb.trips",[]); function save(){ lsSet("yb.trips",trips); }
  var now=new Date(), month=now.getFullYear()+"-"+("0"+(now.getMonth()+1)).slice(-2), tab="one", edit=-1;
  var T={kind:"out",grade:"o",region:"other",days:1,carDays:0,meals:0,nights:0,friend:0,fuel:"휘발유",date:ymd(now),long:true};
  root.innerHTML=""; var w=el("div","yb"); root.appendChild(w);
  w.appendChild(el("p","note","출장 한 건의 여비를 계산하고, 한 달치 출장을 모아 사람별 지급액을 정산해요. 관내는 같은 날 합쳐 2만 원 한도를 자동으로 맞춰요. 입력한 내용은 이 PC 브라우저에만 저장돼요."));
  var tb=el("div","tabs"); w.appendChild(tb); var body=el("div"); w.appendChild(body);
  var m0=el("div","tkmsg"); w.appendChild(m0);
  function msg(t,k){ m0.textContent=t||""; m0.className="tkmsg"+(t?" on "+(k||"ok"):""); }
  function tabs(){ tb.innerHTML=""; [["one","한 건 계산"],["month","한 달 정산 ("+trips.filter(function(t){ return t.date.slice(0,7)===month; }).length+"건)"]].forEach(function(x){
    var b=el("button",tab===x[0]?"on":"",x[1]); b.type="button"; b.onclick=function(){ tab=x[0]; draw(); }; tb.appendChild(b); }); }
  function draw(){ tabs(); body.innerHTML=""; msg(""); if(tab==="one") one(); else mon(); }

  function inp(label,key,type,attrs){ var l=el("label","f",label), i=el("input"); i.type=type||"text"; i.value=T[key]==null?"":T[key];
    if(attrs) for(var a in attrs) i.setAttribute(a,attrs[a]);
    i.oninput=function(){ T[key]=type==="number"?num(i.value):i.value; if(key==="price") T.priceNote=""; res(); }; l.appendChild(i); return l; }
  function sel(label,key,opts,redraw){ var l=el("label","f",label), s=el("select");
    opts.forEach(function(o){ var op=el("option",null,o[1]); op.value=o[0]; if(String(T[key])===String(o[0])) op.selected=true; s.appendChild(op); });
    s.onchange=function(){ T[key]=s.value; redraw?one():res(); }; l.appendChild(s); return l; }
  function chk(label,key,redraw){ var l=el("label","c"), c=el("input"); c.type="checkbox"; c.checked=!!T[key];
    c.onchange=function(){ T[key]=c.checked; redraw?one():res(); }; l.appendChild(c); l.appendChild(document.createTextNode(label)); return l; }
  var rbox;
  function place(label,key){ var l=el("label","f pl",label), i=el("input"), sg=el("div","sug"), tmr; i.placeholder="학교·기관 이름이나 주소"; i.value=T[key]?T[key].name:""; l.appendChild(i); l.appendChild(sg);
    i.oninput=function(){ T[key]=null; T.oneway=null; clearTimeout(tmr); var q=i.value.trim(); if(q.length<2){ sg.innerHTML=""; return; }
      tmr=setTimeout(function(){ try{ poi(q).then(function(ps){ sg.innerHTML=""; if(i.value.trim()!==q) return;
        if(!ps.length){ sg.appendChild(el("div","why","찾은 곳이 없어요.")); return; }
        ps.forEach(function(p){ var b=el("button"); b.type="button"; b.appendChild(el("b",null,p.name)); b.appendChild(el("small",null,p.addr));
          b.onclick=function(){ T[key]=p; i.value=p.name; sg.innerHTML=""; if(key==="from") lsSet("yb.from",p); }; sg.appendChild(b); }); }).catch(function(){ sg.innerHTML=""; }); }catch(e){ msg(e.message,"bad"); } },300); };
    i.onblur=function(){ setTimeout(function(){ sg.innerHTML=""; },200); };
    return l; }
  function places(){ if(!T.from) T.from=lsGet("yb.from",null);
    var bx=el("div","box"); body.appendChild(bx); bx.appendChild(el("h4",null,"출발지·도착지 (선택 — 거리를 자동으로 셈해요)"));
    var g=el("div","grid"); bx.appendChild(g); g.appendChild(place("출발지","from")); g.appendChild(place("도착지","to"));
    var row=el("div","row"); bx.appendChild(row); var b=el("button","btn ghost","거리 계산"); b.type="button"; row.appendChild(b); var out=el("span"); row.appendChild(out);
    function show(){ out.innerHTML=""; if(T.oneway==null) return; var rt=Math.round(T.oneway*2*10)/10;
      out.appendChild(el("b",null,"왕복 "+rt+"km")); out.appendChild(el("span","why"," (Tmap 자동차 추천 경로, 편도 "+(Math.round(T.oneway*10)/10)+"km)"));
      if(rt<12&&T.kind==="out") out.appendChild(el("div","why","왕복 12km 미만이에요. 같은 시·군이면 근무지내(관내) 출장이에요."));
      if(rt>=12&&T.kind!=="out") out.appendChild(el("div","why","왕복 12km 이상이에요. 다른 시·군이면 근무지외(관외) 출장이에요. 같은 시·군 안이면 관내로 둬요.")); }
    b.onclick=function(){ if(!T.from||!T.to){ msg("출발지와 도착지를 검색해서 목록에서 골라 주세요.","warn"); return; }
      out.textContent="길을 찾는 중이에요…"; try{ route(T.from,T.to).then(function(km){ T.oneway=km; if(T.own||T.kind==="out") T.km=Math.round(km*2*10)/10; one(); msg("거리를 채웠어요."+(T.kind==="out"&&!T.own?" 자가용을 썼으면 아래 '자가용' 칸을 체크하세요.":""),"ok"); })
        .catch(function(e){ out.textContent=""; msg(e.message||"길찾기에 실패했어요.","bad"); }); }catch(e){ out.textContent=""; msg(e.message,"bad"); } };
    show(); }
  function one(){ body.innerHTML="";
    var g=el("div","grid"); body.appendChild(g);
    g.appendChild(inp("출장자","who","text",{placeholder:"이름"}));
    g.appendChild(inp("출장 날짜(시작일)","date","date"));
    g.appendChild(sel("구분","kind",[["in","근무지내(관내) — 같은 시·군 또는 왕복 12km 미만"],["out","근무지외(관외)"]],true));
    places();
    if(T.kind!=="out"){
      g.appendChild(sel("출장 시간","long",[["true","4시간 이상"],["false","4시간 미만"]]));
      var c=el("div","row"); body.appendChild(c); c.appendChild(chk("공용차량(학교 차량·임차 차량)을 탔어요 — 1만 원 빼요","car"));
      T.long=String(T.long)!=="false";
    } else {
      g.appendChild(sel("대상자","grade",[["o","그 밖의 교직원(제2호)"],["p","교장(제1호)"]]));
      g.appendChild(inp("출장 일수","days","number",{min:1}));
      g.appendChild(inp("공용차량 이용 일수 (그날 일비 1/2)","carDays","number",{min:0}));
      g.appendChild(inp("식사를 제공받은 끼니 수","meals","number",{min:0}));
      body.appendChild(el("h4",null,"운임"));
      var g2=el("div","grid"); body.appendChild(g2);
      g2.appendChild(inp("철도·버스·항공 실비(원)","fare","number",{min:0}));
      g2.appendChild(inp("통행료·주차료(원)","toll","number",{min:0}));
      var c2=el("div","row"); body.appendChild(c2); c2.appendChild(chk("공무상 부득이하게 자가용을 썼어요 — 연료비로 셈해요","own",true));
      if(T.own){ var g3=el("div","grid"); body.appendChild(g3);
        g3.appendChild(inp("왕복 거리(km)","km","number",{min:0}));
        g3.appendChild(sel("유종","fuel",Object.keys(R.eff).map(function(k){ return [k,k+" (연비 "+R.eff[k]+")"]; })));
        g3.appendChild(inp("출장 시작일 유가(원/ℓ, 오피넷)","price","number",{min:0}));
        var bl=el("label","f","유가 기준 (학교 기준에 맞게 — 다음에도 기억해요)"), bs=el("select"), basis=lsGet("yb.oilBasis","all");
        [["all","전국 평균 (오피넷 출장유류비 계산기와 같은 기준)"],["sido","출발지 시·도 평균"]].forEach(function(o){ var op=el("option",null,o[1]); op.value=o[0]; if(basis===o[0]) op.selected=true; bs.appendChild(op); });
        bs.onchange=function(){ lsSet("yb.oilBasis",bs.value); }; bl.appendChild(bs); g3.appendChild(bl);
        var or=el("div","row"); body.appendChild(or); var ob=el("button","btn ghost","오피넷 유가 가져오기"); ob.type="button"; or.appendChild(ob); var on=el("span","why",T.priceNote||""); or.appendChild(on);
        ob.onclick=function(){ var all=lsGet("yb.oilBasis","all")!=="sido", sd=all?["전국","00"]:(sidoOf(T.from&&T.from.up)||["경남","09"]); on.textContent="가져오는 중이에요…";
          oilDay(T.date,sd[1],T.fuel||"휘발유").then(function(h){ return h||oil(sd[1],T.fuel||"휘발유"); }).then(function(d){ T.price=d.price; var td=d.date;
            T.priceNote="오피넷 "+sd[0]+" 평균 "+(T.fuel||"휘발유")+(T.fuel==="하이브리드"?"(휘발유 값)":"")+" "+Number(d.price).toLocaleString("ko-KR")+"원 ("+td+(d.saved?" 정오 저장값":" 현재값")+(all?"":T.from&&T.from.up?", 출발지 시·도":", 출발지를 안 골라 경남")+")"
              +(T.date&&T.date!==td?" — 출장 시작일("+T.date+") 값이 저장돼 있지 않아 오늘 값을 넣었어요. 그날 유가로 고쳐 쓰세요.":"");
            one(); }).catch(function(e){ on.textContent=""; msg(e.message,"bad"); }); }; }
      body.appendChild(el("h4",null,"숙박"));
      var g4=el("div","grid"); body.appendChild(g4);
      g4.appendChild(inp("숙박 박수","nights","number",{min:0}));
      g4.appendChild(inp("그중 친지 집 등(1박 2만 원)","friend","number",{min:0}));
      if(T.grade!=="p") g4.appendChild(sel("숙박 지역","region",[["seoul","서울 (상한 10만)"],["metro","광역시 (상한 8만)"],["other","그 밖의 지역 (상한 7만)"]]));
      g4.appendChild(inp("숙박비 실제 쓴 돈(원, 합계)","lodge","number",{min:0}));
      if(T.grade!=="p"){ var c3=el("div","row"); body.appendChild(c3); c3.appendChild(chk("형편상 부득이해 상한을 넘었어요 — 상한의 3/10까지 더 줘요","extra")); }
    }
    rbox=el("div","box"); body.appendChild(rbox); res();
    var bar=el("div","row"); body.appendChild(bar);
    var b=el("button","btn",edit>=0?"고친 내용 저장":"한 달 정산에 담기"); b.type="button"; bar.appendChild(b);
    b.onclick=function(){ if(!String(T.who||"").trim()){ msg("출장자 이름을 넣어 주세요.","warn"); return; } if(!T.date){ msg("출장 날짜를 넣어 주세요.","warn"); return; }
      var t=JSON.parse(JSON.stringify(T)); t.long=String(t.long)!=="false"; delete t.note;
      if(edit>=0){ trips[edit]=t; edit=-1; } else trips.push(t);
      save(); month=t.date.slice(0,7); tabs(); one(); msg(t.who+" "+t.date+" 출장을 한 달 정산에 담았어요.","ok"); };
    if(edit>=0){ var x=el("button","btn ghost","고치기 그만두기"); x.type="button"; x.onclick=function(){ edit=-1; tab="month"; draw(); }; bar.appendChild(x); }
    var r=el("button","btn ghost","새로 입력"); r.type="button"; r.onclick=function(){ edit=-1; T={kind:T.kind,grade:"o",region:"other",days:1,carDays:0,meals:0,nights:0,friend:0,fuel:"휘발유",date:T.date,long:true,from:T.from}; one(); }; bar.appendChild(r);
  }
  function res(){ if(!rbox) return; var t=JSON.parse(JSON.stringify(T)); t.long=String(t.long)!=="false"; var c=calcTrip(t);
    rbox.innerHTML=""; rbox.appendChild(el("h4",null,"이 출장의 여비"));
    rbox.appendChild(el("div","sum",comma(c.total)+" 원"));
    var tbl=el("table"); c.lines.forEach(function(l){ var tr=el("tr"); tr.appendChild(el("td",null,l[0])); tr.appendChild(el("td","n",comma(l[1]))); tr.appendChild(el("td","why",l[2])); tbl.appendChild(tr); });
    rbox.appendChild(tbl);
    if(t.kind!=="out") rbox.appendChild(el("p","why","같은 날 관내 출장을 여러 번 가면 합쳐서 2만 원까지예요. 한 달 정산에서 자동으로 맞춰요."));
    else rbox.appendChild(el("p","why","운임·숙박비는 영수증으로 사후 정산(여행 마친 다음 날부터 2주일 안)하고, 일비·식비는 정액이에요."));
  }

  function mon(){
    var top=el("div","row"); body.appendChild(top); top.appendChild(el("span",null,"정산할 달"));
    var mi=el("input"); mi.type="month"; mi.value=month; mi.onchange=function(){ month=mi.value||month; draw(); }; top.appendChild(mi);
    var add=el("div","box"); body.appendChild(add); add.appendChild(el("h4",null,"출장 넣기"));
    var how=lsGet("yb.how","one"), hr=el("div","row"); add.appendChild(hr);
    [["one","한 건 계산에서 담기"],["paste","엑셀에서 복사해 붙여넣기"],["file","엑셀 파일 올리기 (NEIS 출장 목록 등)"]].forEach(function(o){
      var l=el("label","c"), r=el("input"); r.type="radio"; r.name="ybhow"; r.checked=how===o[0]; r.onchange=function(){ lsSet("yb.how",o[0]); draw(); };
      l.appendChild(r); l.appendChild(document.createTextNode(o[1])); hr.appendChild(l); });
    var area=el("div"); add.appendChild(area);
    if(how==="one"){ area.appendChild(el("p","note","‘한 건 계산’ 탭에서 계산한 뒤 ‘한 달 정산에 담기’를 누르면 여기에 쌓여요."));
      var go=el("button","btn","한 건 계산으로 가기"); go.type="button"; go.onclick=function(){ tab="one"; draw(); }; area.appendChild(go); }
    else if(how==="paste"){ area.appendChild(el("p","note","엑셀에서 제목 줄까지 함께 골라 복사(Ctrl+C)한 뒤 아래에 붙여 넣으세요."));
      var ta=el("textarea"); ta.placeholder="성명\t출장 시작\t출장 종료\t구분\n홍길동\t2026-12-03 09:00\t2026-12-03 15:00\t관내"; area.appendChild(ta);
      var rd=el("button","btn","읽기"); rd.type="button"; area.appendChild(rd); var mp=el("div"); area.appendChild(mp);
      rd.onclick=function(){ var rows=ta.value.split(/\r?\n/).filter(function(x){ return x.trim(); }).map(function(x){ return x.split("\t"); }); mapper(mp,rows); }; }
    else { var fi=el("input"); fi.type="file"; fi.accept=".xlsx,.xls,.csv"; area.appendChild(fi); var mp2=el("div"); area.appendChild(mp2);
      area.appendChild(el("p","note","파일은 이 PC 안에서만 읽어요. 어디에도 보내지 않아요."));
      fi.onchange=function(){ var f=fi.files[0]; if(!f) return; needXLSX().then(function(){ return f.arrayBuffer(); }).then(function(b){
        var wb=XLSX.read(b,{type:"array",cellDates:true}), ws=wb.Sheets[wb.SheetNames[0]];
        mapper(mp2,XLSX.utils.sheet_to_json(ws,{header:1,raw:false,dateNF:"yyyy-mm-dd hh:mm",defval:""})); }).catch(function(e){ msg(e.message||String(e),"bad"); }); }; }
    list();
  }
  /* 열 고르기 */
  function mapper(box,rows){ box.innerHTML="";
    rows=rows.filter(function(r){ return r.some(function(c){ return String(c).trim(); }); });
    if(rows.length<2){ box.appendChild(el("p","tkmsg on warn","제목 줄과 출장 줄이 함께 있어야 해요.")); return; }
    var hi=0; for(var i=0;i<Math.min(rows.length,10);i++) if(rows[i].some(function(c){ return /성명|이름|출장자/.test(String(c)); })){ hi=i; break; }
    var head=rows[hi], data=rows.slice(hi+1), map=guessMap(head);
    box.appendChild(el("p",null,"제목 줄: "+head.filter(Boolean).join(" · ")+" — 아래에서 어느 열이 무엇인지 골라 주세요."));
    var g=el("div","grid"); box.appendChild(g);
    function pick(lbl,k,need){ var l=el("label","f",lbl), s=el("select"); var o0=el("option",null,need?"고르세요":"없음"); o0.value="-1"; s.appendChild(o0);
      head.forEach(function(h,i){ var o=el("option",null,(h||"("+(i+1)+"번째 열)")); o.value=i; if(map[k]===i) o.selected=true; s.appendChild(o); });
      s.onchange=function(){ map[k]=+s.value; prev(); }; l.appendChild(s); g.appendChild(l); }
    pick("이름","who",1); pick("출장 시작(날짜·시각)","start",1); pick("출장 종료(날짜·시각)","end"); pick("출장 시간(시간 수)","hours"); pick("관내·관외 구분","kind"); pick("공용차량","car");
    var opt={defKind:"in",inWords:"관내|근무지\\s*내"};
    var r2=el("div","row"); box.appendChild(r2); r2.appendChild(el("span","note","구분 열이 없으면 모두"));
    var dk=el("select"); [["in","관내"],["out","관외"]].forEach(function(o){ var op=el("option",null,o[1]); op.value=o[0]; dk.appendChild(op); }); dk.onchange=function(){ opt.defKind=dk.value; prev(); }; r2.appendChild(dk);
    r2.appendChild(el("span","note","로 봐요. 구분 열이 있으면 ‘관내’·‘근무지내’가 든 줄을 관내로 봐요."));
    var pv=el("div","wrap"); box.appendChild(pv);
    var ok=el("button","btn","목록에 넣기"); ok.type="button"; box.appendChild(ok);
    var got;
    function prev(){ pv.innerHTML=""; if(map.who<0||map.start<0){ pv.appendChild(el("p","note","이름과 출장 시작 열을 골라 주세요.")); got=null; return; }
      got=readRows(data,map,opt); var t=el("table"), h=el("tr"); ["이름","날짜","구분","내용","여비"].forEach(function(x){ h.appendChild(el("th",null,x)); }); t.appendChild(h);
      got.trips.slice(0,8).forEach(function(x){ var tr=el("tr"); tr.appendChild(el("td",null,x.who)); tr.appendChild(el("td",null,x.date)); tr.appendChild(el("td",null,x.kind==="out"?"관외":"관내"));
        tr.appendChild(el("td",null,desc(x))); tr.appendChild(el("td","n",comma(calcTrip(x).total))); t.appendChild(tr); });
      pv.appendChild(el("p",null,"읽은 출장 "+got.trips.length+"건"+(got.skip?" · 이름이나 날짜를 못 읽어 뺀 줄 "+got.skip+"줄":"")+(got.trips.length>8?" (앞 8건만 미리 보여요)":"")));
      pv.appendChild(t); }
    ok.onclick=function(){ if(!got||!got.trips.length){ msg("넣을 출장이 없어요.","warn"); return; }
      got.trips.forEach(function(x){ trips.push(x); }); save(); var ms=got.trips.map(function(x){ return x.date.slice(0,7); }).sort();
      month=ms[ms.length-1]; msg("출장 "+got.trips.length+"건을 넣었어요. 관외 출장은 운임·숙박비를 ‘고치기’로 채워 주세요.","ok"); draw(); };
    prev();
  }
  function desc(t){ var pl=t.from&&t.to?" · "+t.from.name+"→"+t.to.name+(t.oneway!=null?" 왕복 "+(Math.round(t.oneway*20)/10)+"km":""):"";
    if(t.kind!=="out") return (t.long?"4시간 이상":"4시간 미만")+(t.car?" · 공용차량":"")+pl;
    return t.days+"일"+(t.nights?" "+t.nights+"박":"")+(num(t.carDays)?" · 공용차량 "+t.carDays+"일":"")+(num(t.meals)?" · 식사 제공 "+t.meals+"끼":"")+(t.own?" · 자가용":"")+pl; }
  function list(){
    var idx=[]; trips.forEach(function(t,i){ if(t.date.slice(0,7)===month) idx.push(i); });
    idx.sort(function(a,b){ return (trips[a].who+trips[a].date).localeCompare(trips[b].who+trips[b].date); });
    var bx=el("div","box"); body.appendChild(bx); bx.appendChild(el("h4",null,month.replace("-","년 ")+"월 출장 "+idx.length+"건"));
    if(!idx.length){ bx.appendChild(el("p","note","이 달에 넣은 출장이 없어요.")); return; }
    var wr=el("div","wrap"); bx.appendChild(wr); var t=el("table"), h=el("tr"); ["이름","날짜","구분","내용","여비",""].forEach(function(x){ h.appendChild(el("th",null,x)); }); t.appendChild(h); wr.appendChild(t);
    idx.forEach(function(i){ var x=trips[i], tr=el("tr"); tr.appendChild(el("td",null,x.who)); tr.appendChild(el("td",null,x.date)); tr.appendChild(el("td",null,x.kind==="out"?"관외":"관내"));
      var d=el("td",null,desc(x)); if(x.note) d.appendChild(el("div","why",x.note)); tr.appendChild(d); tr.appendChild(el("td","n",comma(calcTrip(x).total)));
      var a=el("td"); var e=el("button","btn ghost","고치기"); e.type="button"; e.onclick=function(){ T=JSON.parse(JSON.stringify(x)); delete T.note; edit=i; tab="one"; draw(); };
      var r=el("button","btn ghost","빼기"); r.type="button"; r.onclick=function(){ trips.splice(i,1); save(); draw(); }; a.appendChild(e); a.appendChild(r); tr.appendChild(a); t.appendChild(tr); });
    var ag=monthAgg(idx.map(function(i){ return trips[i]; }));
    var sx=el("div","box"); body.appendChild(sx); sx.appendChild(el("h4",null,"사람별 지급액"));
    var wr2=el("div","wrap"); sx.appendChild(wr2); var t2=el("table"), h2=el("tr"); ["이름","건수","관내","관내 하루 2만 원 넘어 뺀 돈","관외","지급액"].forEach(function(x){ h2.appendChild(el("th",null,x)); }); t2.appendChild(h2); wr2.appendChild(t2);
    var S={n:0,inn:0,cut:0,out:0,total:0};
    ag.forEach(function(p){ var tr=el("tr"); tr.appendChild(el("td",null,p.who)); ["n","inn","cut","out","total"].forEach(function(k){ S[k]+=p[k]; tr.appendChild(el("td","n",k==="cut"&&p[k]?"−"+comma(p[k]):comma(p[k]))); }); t2.appendChild(tr); });
    var tt=el("tr","tot"); tt.appendChild(el("td",null,"합계")); ["n","inn","cut","out","total"].forEach(function(k){ tt.appendChild(el("td","n",k==="cut"&&S[k]?"−"+comma(S[k]):comma(S[k]))); }); t2.appendChild(tt);
    var bar=el("div","row"); body.appendChild(bar);
    var b1=el("button","btn","엑셀로 저장"); b1.type="button"; b1.onclick=function(){ needXLSX().then(function(){ xlsx(idx,ag); }).catch(function(e){ msg(e.message,"bad"); }); }; bar.appendChild(b1);
    var b2=el("button","btn ghost","이 달 목록 지우기"); b2.type="button"; b2.onclick=function(){ if(!confirm(month+" 출장 "+idx.length+"건을 모두 지울까요?")) return; trips=trips.filter(function(t){ return t.date.slice(0,7)!==month; }); save(); draw(); }; bar.appendChild(b2);
  }
  function xlsx(idx,ag){
    var a=[["이름","날짜","구분","내용","일비·관내 정액","식비","운임","숙박비","여비","계산 근거"]];
    idx.forEach(function(i){ var x=trips[i], c=calcTrip(x), v={}; c.lines.forEach(function(l){ var k=/숙박/.test(l[0])?"숙박비":l[0]==="관내 정액"?"일비":l[0]; v[k]=(v[k]||0)+l[1]; });
      a.push([x.who,x.date,x.kind==="out"?"관외":"관내",desc(x),v["일비"]||0,v["식비"]||0,v["운임"]||0,v["숙박비"]||0,c.total,c.lines.map(function(l){ return l[0]+": "+l[2]; }).join(" / ")]); });
    var b=[["이름","건수","관내","관내 한도 초과 감액","관외","지급액"]]; ag.forEach(function(p){ b.push([p.who,p.n,p.inn,-p.cut,p.out,p.total]); });
    var wb=XLSX.utils.book_new(), s1=XLSX.utils.aoa_to_sheet(b), s2=XLSX.utils.aoa_to_sheet(a);
    s1["!cols"]=[{wch:10},{wch:6},{wch:10},{wch:14},{wch:10},{wch:10}]; s2["!cols"]=[{wch:10},{wch:11},{wch:6},{wch:30},{wch:12},{wch:10},{wch:10},{wch:10},{wch:10},{wch:80}];
    XLSX.utils.book_append_sheet(wb,s1,"사람별 지급액"); XLSX.utils.book_append_sheet(wb,s2,"출장 목록");
    saveFile(new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),"국내여비_"+month+".xlsx").then(function(){ msg("엑셀로 저장했어요.","ok"); });
  }
  draw();
}
window.TKNATIVE=window.TKNATIVE||{}; window.TKNATIVE.yb=build;
})();
