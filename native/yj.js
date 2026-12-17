/* ======================================================================
   연말정산 취합 점검 — 담당자가 교직원 간소화 PDF를 한꺼번에 넣고 빠진 자료를 찾는다
   - 홈택스 「연말정산 간소화」 PDF(글자가 든 원본)를 쪽마다 읽어 귀속연도·쪽 번호·사람·항목·합계만 뽑는다
   - 주민등록번호는 이름을 찾는 표지로만 쓰고 저장하지 않는다. PDF 파일은 어디에도 보내지 않는다
   - 스캔 PDF·사진은 글자를 읽지 않고 '추가 서류'로 그 사람에게 붙인다(파일 이름에 이름이 있으면 자동)
   - 간소화에 안 나오는 공제(월세·교복·안경·취학 전 학원비·장애인·기부금 등)는 담당자가 공제신고서를 보고 체크
   저장: yj.p (이 브라우저 안, 뽑은 요약만)
   ====================================================================== */
(function(){ "use strict";
function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function lsGet(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function comma(n){ return Math.round(n||0).toLocaleString("ko-KR"); }
function today(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function saveFile(b,n){ var f=(window.TKCV||{}).saveFile; if(f) return f(b,n); var a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=n; a.click(); return Promise.resolve(); }
var LIB={};
function loadJs(urls){ return urls.reduce(function(p,u){ return p.catch(function(){ return new Promise(function(ok,no){ var s=document.createElement("script"); s.src=u; s.onload=ok; s.onerror=function(){ s.remove(); no(new Error("불러오기 실패")); }; document.head.appendChild(s); }); }); },Promise.reject()); }
function needXLSX(){ if(window.XLSX) return Promise.resolve(); return LIB.x||(LIB.x=loadJs(["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"]).catch(function(){ LIB.x=null; throw new Error("엑셀 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요."); })); }
function needPDF(){ if(window.pdfjsLib) return Promise.resolve(); return LIB.p||(LIB.p=loadJs(["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"])
  .then(function(){ return loadJs(["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js","https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"]).catch(function(){}); })
  .then(function(){ try{ pdfjsLib.GlobalWorkerOptions.workerSrc=""; }catch(e){} }).catch(function(){ LIB.p=null; throw new Error("PDF 읽기 도구를 불러오지 못했어요."); })); }

/* ---------- 간소화 PDF 읽기(화면과 떨어진 순수 함수 — 시험에서 바로 부름) ---------- */
/* 항목: [키, 이름, 쪽 머리(제목~첫 내역 줄)에서 찾을 말]. 실손이 의료비보다, 직불·현금이 신용카드보다 먼저 */
var CAT=[["hi","건강보험료",/건강보험료/],["ei","고용보험료",/고용보험료/],["np","국민연금보험료",/국민연금/],
  ["silson","실손의료보험금",/실손/],["ins","보장성보험",/보장성보험/],["med","의료비",/의료비/],["edu","교육비",/교육비/],
  ["debit","직불카드 등",/직불카드/],["cash","현금영수증",/현금영수증/],["card","신용카드",/신용카드/],
  ["rent","월세액",/월세/],["don","기부금",/기부금/],["pens","연금저축",/연금저축/],["irp","퇴직연금",/퇴직연금/],
  ["hloan","주택임차차입금",/주택임차/],["mort","장기주택저당차입금",/장기주택저당/],["hsave","주택마련저축",/주택마련/],
  ["sme","소기업·소상공인 공제",/소기업|소상공인/],["fund","장기집합투자증권저축",/집합투자/],["vent","벤처기업투자",/벤처/]];
var CATN={}; CAT.forEach(function(c){ CATN[c[0]]=c[1]; });
var ORD="hi ei np ins silson med edu card debit cash rent don pens irp hloan mort hsave sme fund vent".split(" "); /* 화면·엑셀에 보일 순서 */
function amt(s){ var n=Number(String(s).replace(/,/g,"")); return isFinite(n)?n:0; }
/* 쪽 하나(줄 배열) → {year,no,cat,name,sum} */
function readPage(lines){
  var L=lines.map(function(x){ return String(x).replace(/\s+/g," ").trim(); }).filter(Boolean), all=L.join("\n"), o={};
  var y=/(\d{4})년\s*귀속/.exec(all); if(y) o.year=+y[1];
  L.forEach(function(x){ var m=/^-\s*(\d{1,3})\s*-$/.exec(x); if(m) o.no=+m[1]; });
  var head=[]; for(var i=0;i<L.length;i++){ head.push(L[i]); if(/■/.test(L[i])&&!/인적사항/.test(L[i])) break; }
  var h=head.join(" "); CAT.some(function(c){ if(c[2].test(h)){ o.cat=c[0]; return true; } });
  if(!o.cat){ var t=/증명서류\s*:?\s*([^\n]*)/.exec(h); o.title=t?t[1].replace(/\(조회기간.*$/,"").trim().slice(0,30):""; }
  var nm=/([가-힣]{2,6})\s+\d{6}\s*-\s*[\d*]{7}/.exec(all)||/성명[^\n]*\n\s*([가-힣A-Za-z]{2,20})/.exec(all); if(nm) o.name=nm[1];
  var best=null;
  L.forEach(function(x,i){ var m;
    if((m=/^인\s*별\s*합\s*계\s*금\s*액\s+(-?[\d,]+)/.exec(x))) best=Math.max(best||0,amt(m[1]));
    else if((m=/^총\s*합\s*계\s+(-?[\d,]+)/.exec(x))) best=Math.max(best||0,amt(m[1]));
    else if(/합\s*계\s*금\s*액$/.test(x)&&L[i+1]&&/^[\d,\s-]+$/.test(L[i+1])){ var ns=L[i+1].trim().split(/\s+/); best=Math.max(best||0,amt(ns[ns.length-1])); }
    else if((m=/^합\s*계\s+(-?[\d,]+)/.exec(x))&&best==null) best=amt(m[1]); });
  if(best!=null) o.sum=best;
  return o;
}
/* 파일 하나(쪽마다 줄 배열) → 요약. 글자 없는 쪽만 있으면 kind "scan", 간소화가 아니면 "other" */
function readDoc(pages){
  var txt=pages.map(function(p){ return p.join(""); }).join("").replace(/\s/g,"");
  if(txt.length<40) return {kind:"scan"};
  var d={kind:"hts",years:{},nos:[],people:{},other:{},self:""}, cnt={};
  pages.forEach(function(p){ var o=readPage(p); if(o.year) d.years[o.year]=1; if(o.no) d.nos.push(o.no);
    if(!o.name) return;
    var who=d.people[o.name]||(d.people[o.name]={});
    if(o.cat){ if(o.sum!=null||!(o.cat in who)) who[o.cat]=Math.max(who[o.cat]||0,o.sum||0); if(/^(hi|np|ei)$/.test(o.cat)) cnt[o.name]=(cnt[o.name]||0)+10; }
    else if(o.title) (d.other[o.name]=d.other[o.name]||{})[o.title]=1;
    cnt[o.name]=(cnt[o.name]||0)+1; });
  if(!/귀속/.test(txt)||!/증명서류/.test(txt)) return {kind:"other"};
  d.self=Object.keys(cnt).sort(function(a,b){ return cnt[b]-cnt[a]; })[0]||"";
  d.years=Object.keys(d.years).map(Number);
  var mx=Math.max.apply(null,d.nos.concat([0])), gap=[]; for(var k=1;k<=mx;k++) if(d.nos.indexOf(k)<0) gap.push(k); d.gap=gap; d.maxNo=mx;
  return d;
}
/* 명단 글 → [{name, fam:[]}] ("홍길동: 김영희, 홍민수" 또는 탭으로 나눈 엑셀 붙여넣기) */
function parseRoster(t){ var seen={}, out=[];
  String(t||"").split(/\n/).forEach(function(line){ line=line.trim(); if(!line) return;
    var a=line.split(/[:：\t]/), nm=a.shift().replace(/\s+/g,""); if(!nm||seen[nm]) return; seen[nm]=1;
    var fam=a.join(" ").split(/[,，;\s]+/).map(function(x){ return x.trim(); }).filter(function(x){ return x&&x!==nm; });
    out.push({name:nm,fam:fam}); });
  return out; }

/* 간소화에 안 나와 따로 받는 서류 */
var EXTRA=[["rent","월세(간소화에 없을 때)","임대차계약서 사본, 주민등록표 등본, 월세 이체 증빙"],
  ["uni","교복 구입비","교복 구입 영수증(교육비납입증명서)"],
  ["glass","안경·콘택트렌즈(간소화에 없을 때)","안경점 구입 영수증(시력교정용 확인)"],
  ["aca","취학 전·초등 2학년 이하 예체능 학원·체육시설비","교육비납입증명서 또는 영수증(초등은 9세 미만 또는 2학년 이하 예능학원·체육시설만, 2026년부터)"],
  ["school","체험학습비·학교 납부 교육비(간소화에 없을 때)","교육비납입증명서"],
  ["dis","장애인 공제","장애인증명서(또는 장애인등록증 사본)"],
  ["don","기부금(간소화에 없을 때)","기부금 영수증(종교단체 등)"],
  ["fam","주민등록이 다른 부양가족","가족관계증명서"],
  ["medx","의료비(간소화에 없을 때)","의료비 영수증"],
  ["post","산후조리원(간소화에 없을 때)","산후조리원 영수증(출산 1회 200만원 한도)"],
  ["marry","혼인세액공제(2024~2026년 혼인신고)","혼인관계증명서 등 혼인신고일을 확인할 서류(생애 1회)"],
  ["prev","올해 중도 입사(다른 곳 근로소득 있음)","종전 근무지 근로소득 원천징수영수증"],
  ["house","주택자금·주택청약 공제","주민등록표 등본(12. 31. 세대주 확인), 주택자금상환증명서 또는 무주택확인서"]];
/* 담당자 확인: 공제신고서·서류를 볼 때 자주 틀리는 곳(세종교육청 2025년 귀속 담당자 실무 교육 '자주 발견되는 오류사례' + 소득세법 제50조·제59조의4).
   [키, 짧은 이름, 확인할 점, 간소화 항목(이 중 하나라도 있으면 보임) 또는 "fam"(부양가족이 있으면) 또는 추가 서류 키] */
var CONF=[["fam","부양가족 요건","소득금액 100만원 이하(근로소득만 있으면 총급여 500만원 이하), 나이(부모 60세 이상, 자녀 20세 이하, 형제자매 20세 이하 또는 60세 이상, 장애인은 나이 무관) — 소득세법 제50조①","fam"],
  ["dup","중복·변동 가족","다른 사람과 중복 공제(형제자매가 부모님을 같이 넣음, 맞벌이 배우자), 사망·해외이주·이혼한 가족이 아닌지","fam"],
  ["house","주택자금·청약","12. 31. 현재 세대주인지(등본), 세대원 주택을 합쳐 2주택 이상이 아닌지",["hloan","mort","hsave"],"house"],
  ["card","신용카드","형제자매가 쓴 금액, 소득 기준을 넘은 배우자가 쓴 금액을 뺐는지",["card","debit","cash"]],
  ["pens","연금계좌","본인 명의 납입액인지(가족 명의는 공제 안 됨), 중도 해지하지 않았는지",["pens","irp"]],
  ["med","의료비","실손보험금·본인부담 상한제 환급금을 뺐는지, 형제자매가 부모님 의료비를 나눠 넣지 않았는지",["med"],"medx"],
  ["edu","교육비","가족 대학원비와 초·중·고 학원비를 뺐는지(초등 2학년 이하 예체능 학원은 2026년부터 공제 — 소득세법 제59조의4③)",["edu"],"aca"],
  ["don","기부금","직접 낸 영수증은 적격 단체인지·일련번호가 있는지, 소득 요건에 안 맞는 가족의 기부금이 아닌지",["don"],"don"],
  ["rent","월세","12. 31. 현재 세대주인지, 등본 주소와 임대차계약서 주소가 같은지, 월세 공제 금액만큼 현금영수증에서 뺐는지",["rent"],"rent"]];
function confList(p,people,ex){ var any=function(ks){ return Object.keys(people).some(function(n){ return ks.some(function(k){ return people[n][k]!=null; }); }); };
  return CONF.filter(function(c){ if(c[3]==="fam") return (p.fam||[]).length>0||Object.keys(people).length>1; return any(c[3])||(c[4]&&ex[c[4]]&&ex[c[4]].need); }); }
var EXN={}; EXTRA.forEach(function(x){ EXN[x[0]]=x; });

/* 한 사람 점검 → {st:"none"|"warn"|"ok", items:[[kind,글]], ask:[요청할 것]} */
function check(p,st,year){
  var docs=(st.docs||[]).filter(function(d){ return d.kind==="hts"; }), items=[], ask=[];
  if(!docs.length){ items.push(["bad","간소화 PDF를 아직 안 냈어요"]); ask.push("홈택스 연말정산 간소화 자료 PDF(홈택스에서 내려받은 원본 파일)"); }
  var people={};
  docs.forEach(function(d){
    if(year&&d.years.length&&d.years.indexOf(year)<0){ items.push(["bad",d.file+": "+d.years.join("·")+"년 귀속 자료예요("+year+"년 귀속이 필요)"]); ask.push(year+"년 귀속 간소화 자료 PDF(지금 낸 파일은 "+d.years.join("·")+"년 귀속)"); }
    if(d.gap&&d.gap.length){ items.push(["bad",d.file+": "+d.gap.join("·")+"쪽이 빠졌어요(전체 "+d.maxNo+"쪽 중)"]); ask.push("간소화 PDF 전체 쪽(지금 파일은 "+d.gap.join("·")+"쪽이 빠짐)"); }
    if(d.self&&d.self!==p.name) items.push(["warn",d.file+": 본인 이름이 '"+d.self+"'로 읽혀요. 다른 사람 파일이 아닌지 확인"]);
    Object.keys(d.people).forEach(function(n){ var o=people[n]||(people[n]={}); Object.keys(d.people[n]).forEach(function(c){ o[c]=Math.max(o[c]||0,d.people[n][c]); }); });
  });
  if(docs.length){
    var me=people[p.name]||{};
    if(!me.hi&&!me.np) items.push(["warn","본인 건강보험료·국민연금 쪽이 없어요. 일부 항목만 골라 내려받았는지 확인"]);
    (p.fam||[]).forEach(function(f){ if(!people[f]){ items.push(["warn","부양가족 '"+f+"'의 자료가 PDF에 없어요. 자료제공 동의를 안 했거나 쓴 돈이 없는 경우예요"]); ask.push("부양가족 "+f+"의 간소화 자료(홈택스 자료제공 동의 후 다시 내려받기) — 쓴 돈이 없으면 그렇다고 알려 주세요"); } });
    Object.keys(people).forEach(function(n){ if(n!==p.name&&(p.fam||[]).indexOf(n)<0) items.push(["warn","'"+n+"'의 자료가 들어 있는데 명단의 부양가족에 없어요. 기본공제 대상인지 확인(맞벌이 배우자 자료는 빼야 해요)"]); });
    if(Object.keys(people).some(function(n){ return people[n].silson; })) items.push(["info","실손의료보험금을 받은 기록이 있어요. 받은 만큼 의료비에서 빼요"]);
    if(me.rent!=null) items.push(["info","월세액 자료가 있어요. 무주택 세대주인지, 계약서 주소와 주민등록 주소가 같은지 확인"]);
  }
  var ex=st.ex||{};
  EXTRA.forEach(function(x){ var e=ex[x[0]]; if(e&&e.need&&!e.got){ items.push(["warn",x[1]+" 서류를 아직 못 받았어요"]); ask.push(x[1]+": "+x[2]); } });
  var cf=st.cf||{}, conf=docs.length?confList(p,people,ex):[], left=conf.filter(function(c){ return !cf[c[0]]; });
  if(left.length) items.push(["chk","담당자 확인 남음: "+left.map(function(c){ return c[1]; }).join(" · ")]);
  var stt=!docs.length?"none":items.some(function(i){ return i[0]==="bad"||i[0]==="warn"||i[0]==="chk"; })?"warn":"ok";
  return {st:stt,items:items,ask:ask,people:people,conf:conf};
}
function askText(name,ask){ if(!ask.length) return ""; return name+" 선생님, 연말정산 서류 중 아래 자료를 더 내 주세요.\n"+ask.map(function(a,i){ return (i+1)+". "+a; }).join("\n")+"\n고맙습니다."; }
window.TKYJ={readPage:readPage,readDoc:readDoc,parseRoster:parseRoster,check:check,askText:askText};

/* ---------- PDF → 쪽마다 줄(pdf.js 글 조각을 높이로 묶고, 붙은 조각은 띄우지 않음) ---------- */
function pdfLines(f,say){
  return needPDF().then(function(){ return f.arrayBuffer(); }).then(function(b){ try{ pdfjsLib.PDFWorkerUtil.isWorkerDisabled=true; }catch(e){}
    var task=pdfjsLib.getDocument({data:b,isEvalSupported:false});
    task.onPassword=function(upd,why){ var p=window.prompt(f.name+(why===2?"\n암호가 틀렸어요. 다시 넣어 주세요.":"\n암호가 걸린 PDF예요. 홈택스에서 내려받을 때 정한 암호를 넣어 주세요.")); if(p==null){ task.destroy(); } else upd(p); };
    return task.promise; }).then(function(doc){ var out=[], n=Math.min(doc.numPages,80), i=0;
      function next(){ if(++i>n) return out; say&&say(f.name+" "+i+"/"+n+"쪽 읽는 중…");
        return doc.getPage(i).then(function(pg){ return pg.getTextContent(); }).then(function(tc){
          var it=tc.items.filter(function(x){ return x.str&&x.str.trim(); }).map(function(x){ return {s:x.str,x:x.transform[4],y:x.transform[5],w:x.width||0}; });
          it.sort(function(a,b){ return Math.abs(b.y-a.y)>2?b.y-a.y:a.x-b.x; });
          var lines=[], cur=null, ly=null, end=0;
          it.forEach(function(t){ if(cur==null||Math.abs(t.y-ly)>2){ if(cur!=null) lines.push(cur); cur=t.s; ly=t.y; } else cur+=(t.x-end>1.5?" ":"")+t.s; end=t.x+t.w; });
          if(cur!=null) lines.push(cur); out.push(lines); return next(); }); }
      return next(); });
}

/* ---------- 화면 ---------- */
var CSS=".yj .yjdrop{border:2px dashed var(--line);border-radius:12px;padding:18px;text-align:center;cursor:pointer;background:var(--surface)}"+
".yj .yjdrop.on{border-color:var(--accent);background:var(--accent-soft)}"+
".yj textarea{width:100%;min-height:110px;font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;box-sizing:border-box}"+
".yj table{border-collapse:collapse;width:100%;font-size:13px}.yj th,.yj td{border:1px solid var(--line);padding:5px 7px;text-align:left;vertical-align:top}"+
".yj th{background:var(--surface-3)}.yj td.n{text-align:right;white-space:nowrap}.yj tr.p{cursor:pointer}.yj tr.p:hover td{background:var(--accent-soft)}"+
".yj .pill{display:inline-block;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap}"+
".yj .pill.none{background:#fde2e2;color:#a40000}.yj .pill.warn{background:#fff1c2;color:#7a5200}.yj .pill.ok{background:#dcf5e3;color:#11632d}"+
".yj ul{margin:0;padding-left:18px}.yj li.chk{color:#7a5200}.yj .ex.cf label{display:block;line-height:1.5}.yj li.bad{color:#a40000}.yj li.info{color:var(--ink-2)}"+
".yj .yjsec{margin:14px 0}.yj .yjsec h4{margin:0 0 6px}.yj .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}"+
".yj .yjdet{background:var(--surface);padding:10px}.yj pre{white-space:pre-wrap;font:inherit;background:var(--surface-3);padding:8px;border-radius:8px;margin:6px 0}"+
".yj input[type=number]{width:90px}.yj .ex label{display:block;margin:2px 0}";
function build(root){
  if(!document.getElementById("yj-css")){ var s=document.createElement("style"); s.id="yj-css"; s.textContent=CSS; document.head.appendChild(s); }
  var P=lsGet("yj.p",null)||{}; var dy=new Date(); P.year=P.year||(dy.getMonth()>=8?dy.getFullYear():dy.getFullYear()-1); P.roster=P.roster||""; P.st=P.st||{}; P.loose=P.loose||[];
  function save(){ lsSet("yj.p",P); }
  var open=null;
  root.innerHTML=""; var w=el("div","yj"); root.appendChild(w);
  w.appendChild(el("p","note","교직원이 낸 홈택스 간소화 PDF를 한꺼번에 넣으면 안 낸 사람과 더 받아야 할 서류를 사람별로 골라 줘요. PDF는 이 컴퓨터 안에서만 읽고 어디에도 보내지 않아요. 주민등록번호는 저장하지 않고, 사람·항목·합계만 이 브라우저에 남겨요."));
  var s1=el("div","yjsec"); w.appendChild(s1); s1.appendChild(el("h4",null,"① 귀속연도와 명단"));
  var r1=el("div","row"); s1.appendChild(r1); r1.appendChild(el("span",null,"귀속연도")); var yi=el("input"); yi.type="number"; yi.value=P.year; r1.appendChild(yi); r1.appendChild(el("span","note","년 (2027년 1월에 하는 연말정산이면 2026)"));
  yi.onchange=function(){ P.year=+yi.value||P.year; save(); draw(); };
  var ta=el("textarea"); ta.placeholder="홍길동: 김영희, 홍민수\n김철수\n(엑셀에서 이름 칸을 복사해 붙여도 돼요)"; ta.value=P.roster; s1.appendChild(ta);
  s1.appendChild(el("p","note","한 줄에 한 사람. 이름 뒤에 쌍점(:)을 찍고 공제신고서의 부양가족 이름을 쓰면, 그 가족 자료가 PDF에 있는지도 봐요."));
  ta.onchange=function(){ P.roster=ta.value; save(); draw(); };

  var s2=el("div","yjsec"); w.appendChild(s2); s2.appendChild(el("h4",null,"② 서류 넣기"));
  var dz=el("div","yjdrop","간소화 PDF·추가 서류(스캔·사진)를 여기에 끌어다 놓거나 눌러서 고르세요 — 여러 개 한꺼번에"); s2.appendChild(dz);
  var fi=el("input"); fi.type="file"; fi.multiple=true; fi.accept=".pdf,image/*"; fi.hidden=true; s2.appendChild(fi);
  s2.appendChild(el("p","note","간소화 자료는 홈택스에서 내려받은 원본 PDF로 받아 주세요. 스캔한 PDF·사진은 글자를 읽지 않고 그 사람의 '추가 서류'로만 붙여요(파일 이름에 교직원 이름이 있으면 자동으로 붙어요)."));
  var m2=el("div","tkmsg"); s2.appendChild(m2);
  function msg(t,k){ m2.textContent=t||""; m2.className="tkmsg"+(t?" on "+(k||"ok"):""); }
  dz.onclick=function(){ fi.click(); };
  dz.ondragover=function(e){ e.preventDefault(); dz.classList.add("on"); }; dz.ondragleave=function(){ dz.classList.remove("on"); };
  dz.ondrop=function(e){ e.preventDefault(); dz.classList.remove("on"); take([].slice.call(e.dataTransfer.files)); };
  fi.onchange=function(){ take([].slice.call(fi.files)); fi.value=""; };
  function rosterNames(){ return parseRoster(P.roster).map(function(x){ return x.name; }); }
  function byFileName(fn){ var ns=rosterNames().filter(function(n){ return fn.indexOf(n)>=0; }); return ns.length===1?ns[0]:""; }
  function stOf(n){ return P.st[n]||(P.st[n]={docs:[],ex:{},files:[]}); }
  function take(fs){ var log=[];
    fs.reduce(function(q,f){ return q.then(function(){
      if(!/\.pdf$/i.test(f.name)){ attach(f.name,log); return; }
      return pdfLines(f,msg).then(function(pages){ var d=readDoc(pages);
        if(d.kind!=="hts"){ attach(f.name,log,d.kind); return; }
        d.file=f.name; var who=d.self||byFileName(f.name); if(!who){ log.push(f.name+": 이름을 못 읽었어요"); return; }
        var st=stOf(who); st.docs=st.docs.filter(function(x){ return x.file!==f.name; }); st.docs.push(d);
        if(rosterNames().indexOf(who)<0) log.push(f.name+": '"+who+"'은 명단에 없어 명단 밖으로 보여요");
        else log.push(f.name+" → "+who); }).catch(function(e){ log.push(f.name+": 읽지 못했어요("+(e&&e.message||e)+")"); }); }); },Promise.resolve())
    .then(function(){ save(); msg(log.join(" · "),log.some(function(x){ return /못|없어/.test(x); })?"warn":"ok"); draw(); }); }
  function attach(fn,log,kind){ var who=byFileName(fn); var note=kind==="scan"?"(글자 없는 스캔)":"";
    if(kind==="scan"&&/간소화|연말정산/.test(fn)) log.push(fn+": 글자가 없는 스캔이에요. 간소화 자료면 홈택스 원본 PDF로 다시 받아 주세요");
    if(who){ var st=stOf(who); if(st.files.indexOf(fn)<0) st.files.push(fn); log.push(fn+" → "+who+" 추가 서류"+note); }
    else { if(P.loose.indexOf(fn)<0) P.loose.push(fn); log.push(fn+": 누구 서류인지 아래에서 골라 주세요"+note); } }

  var s3=el("div","yjsec"); w.appendChild(s3);
  function draw(){ s3.innerHTML=""; s3.appendChild(el("h4",null,"③ 점검 결과"));
    var ros=parseRoster(P.roster), names=ros.map(function(x){ return x.name; });
    Object.keys(P.st).forEach(function(n){ if(names.indexOf(n)<0&&(P.st[n].docs.length||P.st[n].files.length)) ros.push({name:n,fam:[],out:1}); });
    if(!ros.length){ s3.appendChild(el("p","note","① 명단을 넣거나 ② PDF를 넣으면 여기에 사람별로 나와요.")); return; }
    var res=ros.map(function(p){ return {p:p,c:check(p,stOf(p.name),P.year)}; });
    var cnt={none:0,warn:0,ok:0}; res.forEach(function(r){ cnt[r.c.st]++; });
    s3.appendChild(el("p",null,"모두 "+res.length+"명 · 다 받음 "+cnt.ok+" · 확인 필요 "+cnt.warn+" · 간소화 미제출 "+cnt.none));
    if(P.loose.length){ var lb=el("div","tkmsg on warn"); s3.appendChild(lb); lb.appendChild(el("div",null,"누구 서류인지 모르는 파일:"));
      P.loose.slice().forEach(function(fn){ var r=el("div","row"); r.appendChild(el("span",null,fn)); var sel=el("select"); sel.appendChild(el("option",null,"사람 고르기"));
        res.forEach(function(x){ var o=el("option",null,x.p.name); o.value=x.p.name; sel.appendChild(o); });
        sel.onchange=function(){ if(!sel.value) return; var st=stOf(sel.value); if(st.files.indexOf(fn)<0) st.files.push(fn); P.loose.splice(P.loose.indexOf(fn),1); save(); draw(); };
        var x=el("button","btn ghost","빼기"); x.onclick=function(){ P.loose.splice(P.loose.indexOf(fn),1); save(); draw(); };
        r.appendChild(sel); r.appendChild(x); lb.appendChild(r); }); }
    var tb=el("table"), hr=el("tr"); ["이름","상태","간소화 PDF","확인할 것"].forEach(function(h){ hr.appendChild(el("th",null,h)); }); tb.appendChild(hr); s3.appendChild(tb);
    var LBL={none:"미제출",warn:"확인 필요",ok:"다 받음"};
    res.forEach(function(r){ var st=stOf(r.p.name), tr=el("tr","p");
      var td0=el("td",null,r.p.name+(r.p.out?" (명단 밖)":"")); tr.appendChild(td0);
      var td1=el("td"); td1.appendChild(el("span","pill "+r.c.st,LBL[r.c.st])); tr.appendChild(td1);
      tr.appendChild(el("td",null,st.docs.filter(function(d){ return d.kind==="hts"; }).map(function(d){ return d.years.join("·")+"년 귀속 "+d.maxNo+"쪽"; }).join(", ")||"—"));
      var td3=el("td"), ul=el("ul"); r.c.items.filter(function(i){ return i[0]!=="bad"||st.docs.length; }).forEach(function(i){ ul.appendChild(el("li",i[0],i[1])); }); if(ul.children.length) td3.appendChild(ul); else if(r.c.st==="ok") td3.textContent="빠진 것 없음"; tr.appendChild(td3);
      tr.onclick=function(){ open=open===r.p.name?null:r.p.name; draw(); }; tb.appendChild(tr);
      if(open===r.p.name){ var dr=el("tr"), dd=el("td","yjdet"); dd.colSpan=4; dr.appendChild(dd); tb.appendChild(dr); detail(dd,r); } });
    var bar=el("div","row"); s3.appendChild(bar);
    var b1=el("button","btn","엑셀로 저장"); b1.onclick=function(){ needXLSX().then(function(){ xlsx(res); }).catch(function(e){ msg(e.message,"bad"); }); }; bar.appendChild(b1);
    var b2=el("button","btn ghost","요청 문구 모두 복사"); b2.onclick=function(){ copy(res.map(function(x){ return askText(x.p.name,x.c.ask); }).filter(Boolean).join("\n\n")); }; bar.appendChild(b2);
    var b3=el("button","btn ghost","읽은 자료 모두 지우기"); b3.onclick=function(){ if(!confirm("넣은 PDF에서 읽은 자료와 추가 서류 체크를 모두 지울까요? (명단은 남아요)")) return; P.st={}; P.loose=[]; save(); draw(); }; bar.appendChild(b3);
  }
  function copy(t){ if(!t){ msg("요청할 것이 없어요.","ok"); return; } (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ msg("요청 문구를 복사했어요. 메신저에 붙여 넣으세요.","ok"); },function(){ msg("복사하지 못했어요. 글을 직접 골라 복사해 주세요.","warn"); }); }
  function detail(dd,r){ var st=stOf(r.p.name), ppl=Object.keys(r.c.people);
    dd.onclick=function(e){ e.stopPropagation(); };
    if(ppl.length){ var cats=ORD.filter(function(k){ return ppl.some(function(n){ return k in r.c.people[n]; }); });
      dd.appendChild(el("b",null,"간소화에서 읽은 항목별 합계(원)")); var t=el("table"), h=el("tr"); h.appendChild(el("th",null,"사람")); cats.forEach(function(k){ h.appendChild(el("th",null,CATN[k])); }); t.appendChild(h);
      ppl.forEach(function(n){ var tr=el("tr"); tr.appendChild(el("td",null,n+(n===r.p.name?" (본인)":""))); cats.forEach(function(k){ var v=r.c.people[n][k]; tr.appendChild(el("td","n",v==null?"":comma(v))); }); t.appendChild(tr); }); dd.appendChild(t); }
    if(r.c.conf&&r.c.conf.length){ st.cf=st.cf||{}; dd.appendChild(el("b",null,"담당자 확인 — 공제신고서와 서류를 보며 하나씩 체크하세요"));
      var cu=el("div","ex cf"); dd.appendChild(cu);
      r.c.conf.forEach(function(c){ var row=el("div","row"), cb=el("input"), lb=el("label"); cb.type="checkbox"; cb.checked=!!st.cf[c[0]];
        cb.onchange=function(){ st.cf[c[0]]=cb.checked; save(); draw(); }; lb.appendChild(cb); lb.appendChild(el("b",null," "+c[1]+": ")); lb.appendChild(document.createTextNode(c[2])); row.appendChild(lb); cu.appendChild(row); });
      dd.appendChild(el("p","note","간소화 PDF에 그 항목이 있거나 아래에서 추가 서류를 체크한 공제만 보여요. 오류 사례는 세종교육청 2025년 귀속 담당자 실무 교육 자료에서 가져왔어요.")); }
    dd.appendChild(el("p",null,"공제신고서에 적었는데 간소화에 안 나오는 공제를 체크하고, 서류를 받으면 '받음'을 체크하세요."));
    var ex=el("div","ex"); dd.appendChild(ex); st.ex=st.ex||{};
    EXTRA.forEach(function(x){ var e=st.ex[x[0]]||{}, row=el("div","row"); var c1=el("input"); c1.type="checkbox"; c1.checked=!!e.need; var l1=el("label"); l1.appendChild(c1); l1.appendChild(document.createTextNode(" "+x[1]+" — "+x[2]));
      var c2=el("input"); c2.type="checkbox"; c2.checked=!!e.got; c2.disabled=!e.need; var l2=el("label"); l2.appendChild(c2); l2.appendChild(document.createTextNode(" 받음"));
      c1.onchange=function(){ st.ex[x[0]]={need:c1.checked,got:c1.checked&&c2.checked}; save(); draw(); }; c2.onchange=function(){ st.ex[x[0]]={need:true,got:c2.checked}; save(); draw(); };
      row.appendChild(l1); row.appendChild(l2); ex.appendChild(row); });
    if(st.files.length){ dd.appendChild(el("b",null,"붙인 추가 서류")); var ul=el("ul"); st.files.forEach(function(fn){ var li=el("li",null,fn+" "), x=el("button","btn ghost","빼기"); x.onclick=function(){ st.files.splice(st.files.indexOf(fn),1); save(); draw(); }; li.appendChild(x); ul.appendChild(li); }); dd.appendChild(ul); }
    var a=askText(r.p.name,r.c.ask); if(a){ dd.appendChild(el("b",null,"보낼 요청 문구")); dd.appendChild(el("pre",null,a)); var cb=el("button","btn","이 문구 복사"); cb.onclick=function(){ copy(a); }; dd.appendChild(cb); }
    if(st.docs.length){ var rm=el("button","btn ghost","이 사람 PDF 자료 지우기"); rm.onclick=function(){ st.docs=[]; save(); draw(); }; dd.appendChild(rm); }
  }
  function xlsx(res){ var LBL={none:"미제출",warn:"확인 필요",ok:"다 받음"};
    var a=[["이름","상태","간소화 PDF","확인할 것","받을 서류(요청 문구)"]];
    res.forEach(function(r){ var st=stOf(r.p.name); a.push([r.p.name,LBL[r.c.st],st.docs.map(function(d){ return d.file+" ("+d.years.join("·")+"년 귀속 "+d.maxNo+"쪽)"; }).join("\n"),r.c.items.map(function(i){ return "· "+i[1]; }).join("\n"),r.c.ask.map(function(x,i){ return (i+1)+". "+x; }).join("\n")]); });
    var b=[["교직원","사람"].concat(ORD.map(function(k){ return CATN[k]; }))];
    res.forEach(function(r){ Object.keys(r.c.people).forEach(function(n){ b.push([r.p.name,n+(n===r.p.name?"(본인)":"")].concat(ORD.map(function(k){ var v=r.c.people[n][k]; return v==null?"":v; }))); }); });
    var wb=XLSX.utils.book_new(), s1=XLSX.utils.aoa_to_sheet(a), s2=XLSX.utils.aoa_to_sheet(b);
    s1["!cols"]=[{wch:10},{wch:10},{wch:36},{wch:60},{wch:60}]; s2["!cols"]=[{wch:10},{wch:12}].concat(CAT.map(function(){ return {wch:12}; }));
    XLSX.utils.book_append_sheet(wb,s1,"점검표"); XLSX.utils.book_append_sheet(wb,s2,"항목별 합계");
    var out=XLSX.write(wb,{bookType:"xlsx",type:"array"});
    saveFile(new Blob([out],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),"연말정산_취합점검_"+P.year+"귀속_"+today()+".xlsx").then(function(){ msg("엑셀로 저장했어요.","ok"); }); }
  draw();
}
/* ---------- 환급·분납 배분 (12-17) ----------
   ① 법대로: 직원 환급은 2월에 전액, 추가 납부 10만원 초과는 2~4월 분납(소득세법 제137조②④).
      학교는 2월 원천세 + 2월 징수 − 환급 합계가 음수면 다음 달 원천세에서 이월 조정하거나 환급신청(시행규칙 제93조①).
   ② 차수 배분(TaxMate 실무 방식): 1~4차 재원(1차엔 추가 징수액을 더함)을 우선 → 소액 먼저(다 못 주는 사람엔 남은 만큼) 또는 똑같이 나눔, 남으면 다음 차수로.
   금액은 모두 10원 미만 버림. 차액 부호: 음수 = 환급, 양수 = 추가 납부 */
function f10(n){ n=Math.floor(Math.abs(+n||0)/10)*10; return n; }
function num(v){ if(typeof v==="number") return isFinite(v)?v:0; var s=String(v==null?"":v).replace(/[,\s원]/g,"").replace(/[−–]/g,"-"), neg=false;
  if(/^\(.*\)$/.test(s)){ neg=true; s=s.slice(1,-1); } if(/^[△▲]/.test(s)){ neg=true; s=s.slice(1); }
  var n=Number(s); if(!isFinite(n)) return 0; return neg?-n:n; }
/* 붙여 넣은 표(2차원 배열) → 사람 목록. 머리글 낱말로 열을 찾고, 없으면 이름·소득세·지방세·우선 순서 */
function readTable(rows){
  rows=(rows||[]).filter(function(r){ return r&&r.some(function(c){ return String(c==null?"":c).trim()!==""; }); });
  if(!rows.length) return {people:[],map:null,head:false,noLt:false};
  var h=rows[0].map(function(c){ return String(c==null?"":c).replace(/\s/g,""); }), m={name:-1,it:-1,lt:-1,pri:-1};
  h.forEach(function(x,i){ if(m.lt<0&&/지방/.test(x)) m.lt=i; else if(m.it<0&&/소득세|국세/.test(x)) m.it=i; else if(m.pri<0&&/우선/.test(x)) m.pri=i; else if(m.name<0&&/성명|이름/.test(x)) m.name=i; });
  if(m.name<0) h.forEach(function(x,i){ if(m.name<0&&i!==m.it&&i!==m.lt&&i!==m.pri&&/번호|사번|직원/.test(x)) m.name=i; });
  var head=m.it>=0||m.lt>=0;
  if(!head) m={name:0,it:1,lt:rows[0].length>2?2:-1,pri:rows[0].length>3?3:-1};
  else if(m.name<0) m.name=[0,1,2,3].filter(function(i){ return i!==m.it&&i!==m.lt&&i!==m.pri; })[0];
  var out=[];
  (head?rows.slice(1):rows).forEach(function(r,i){
    var nm=String(r[m.name]==null?"":r[m.name]).trim(); if(r.some(function(c){ return /^(합계|총계|계|소계)$/.test(String(c==null?"":c).replace(/\s/g,"")); })) return;
    var it=m.it>=0?num(r[m.it]):0, lt=m.lt>=0?num(r[m.lt]):Math.trunc(it/10);
    if(!nm&&!it&&!lt) return;
    out.push({name:nm||("줄 "+(i+1)),it:it,lt:lt,pri:m.pri>=0&&/^(1|y|yes|o|○|◯|●|예|우선|true|v|✓|✔)$/i.test(String(r[m.pri]==null?"":r[m.pri]).trim())});
  });
  return {people:out,map:m,head:head,noLt:m.lt<0};
}
/* ① 법대로. o={w:{it:[2월,3월,…],lt:[…]}, split:{이름:1}, how:"carry"|"apply"} */
function lawCalc(people,o){ o=o||{}; var split=o.split||{}, res={per:[],tax:{}};
  people.forEach(function(p){ var sp=split[p.name]&&f10(p.it)>100000&&p.it>0, q={name:p.name,split:!!sp};
    ["it","lt"].forEach(function(k){ var v=p[k]; if(v<0){ q[k]=[-f10(v),0,0]; return; } var c=f10(v);
      if(!sp){ q[k]=[c,0,0]; return; } var b=f10(c/3); q[k]=[c-2*b,b,b]; });
    res.per.push(q); });
  ["it","lt"].forEach(function(k){ var W=(o.w&&o.w[k])||[], w0=f10(W[0]), R=0,nR=0,C=0,nC=0,col=[0,0,0],nS=0;
    res.per.forEach(function(q){ var a=q[k]; if(a[0]<0){ R-=a[0]; nR++; return; } var s=a[0]+a[1]+a[2]; if(s>0){ C+=s; nC++; if(q.split) nS++; } col[0]+=a[0]; col[1]+=a[1]; col[2]+=a[2]; });
    var feb={w:w0,col:col[0],ref:R,pay:w0+col[0]-R}, rem=Math.max(0,-feb.pay), rows=[];
    if(o.how!=="apply") for(var i=1;i<=10&&rem>0;i++){ var wi=W[i]==null||W[i]===""?w0:f10(W[i]), av=wi+(col[i]||0), d=Math.min(rem,av); rem-=d; rows.push({mon:2+i,w:wi,col:col[i]||0,ded:d,pay:av-d,rem:rem}); }
    res.tax[k]={R:R,nR:nR,C:C,nC:nC,nS:nS,feb:feb,rows:rows,left:o.how==="apply"?0:rem,apply:o.how==="apply"?Math.max(0,-feb.pay):0};
  });
  return res;
}
/* ② 차수 배분(한 세목). funds=[1차,2차,3차,4차], method="small"|"equal" */
function chaCalc(people,k,funds,method){
  var need=people.map(function(p){ return p[k]<0?f10(p[k]):0; }), rem=need.slice(), pay=people.map(function(){ return [0,0,0,0]; });
  var col=people.reduce(function(s,p){ return s+(p[k]>0?f10(p[k]):0); },0), carry=0, pools=[], tot=[0,0,0,0];
  function give(i,t,g){ pay[i][t]+=g; rem[i]-=g; tot[t]+=g; return g; }
  for(var t=0;t<4;t++){ var pool=carry+f10((funds||[])[t])+(t===0?col:0); pools.push(pool);
    people.forEach(function(p,i){ if(p.pri&&rem[i]>0&&pool>0) pool-=give(i,t,Math.min(rem[i],f10(pool))); });
    var act=people.map(function(p,i){ return i; }).filter(function(i){ return rem[i]>0; });
    if(method==="equal"){
      while(pool>=10){ act=act.filter(function(i){ return rem[i]>0; }); if(!act.length) break;
        var sh=f10(pool/act.length);
        if(!sh){ act.forEach(function(i){ if(pool>=10&&rem[i]>0) pool-=give(i,t,10); }); break; }
        act.forEach(function(i){ pool-=give(i,t,Math.min(sh,rem[i])); }); }
    } else {
      act.sort(function(a,b){ return rem[a]-rem[b]||a-b; });
      for(var j=0;j<act.length&&pool>=10;j++){ var i=act[j]; pool-=give(i,t,Math.min(rem[i],f10(pool))); }   /* 다 못 주는 사람에게는 남은 만큼 먼저 — 재원을 놀리지 않음 */
    }
    carry=pool; }
  return {need:need,pay:pay,unpaid:rem,col:col,pools:pools,tot:tot,left:carry,N:need.reduce(function(s,x){ return s+x; },0)};
}
window.TKYJ=Object.assign(window.TKYJ||{},{f10:f10,num:num,readTable:readTable,lawCalc:lawCalc,chaCalc:chaCalc,confList:confList});
var RCSS=".yj .yjr label.c{display:inline-flex;gap:5px;align-items:center;margin-right:14px;cursor:pointer}.yj .yjr input[type=text].m{width:110px;text-align:right}"+
".yj .yjr .grid{display:grid;grid-template-columns:minmax(0,auto) repeat(4,minmax(0,130px));gap:6px 8px;align-items:center;margin:6px 0}.yj .yjr .grid input,.yj .yjr .grid input[type=text].m{width:100%;min-width:0;box-sizing:border-box;text-align:right}"+
"@media (max-width:560px){.yj .yjr .grid{grid-template-columns:repeat(4,minmax(0,1fr))}.yj .yjr .grid>span{grid-column:1/-1;font-weight:600}.yj .yjr .grid>span:first-child{display:none}}"+
".yj .yjr .sum{background:var(--surface-3);border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.7}.yj .yjr .sum b{font-weight:800}"+
".yj .yjr .wrap{overflow-x:auto}.yj .yjr td.neg{color:#0b57d0}.yj .yjr td.pos{color:#a40000}.yj .yjr tr.tot td{font-weight:800;background:var(--surface-3)}";
function won(n){ return comma(n)+"원"; }
function sgn(n){ return n?(n<0?"−"+comma(-n):comma(n)):"-"; }
function buildRefund(w){
  var S=lsGet("yj.r",null)||{}; S.mode=S.mode||"law"; S.how=S.how||"carry"; S.method=S.method||"small"; S.rows=S.rows||[]; S.split=S.split||{}; S.w=S.w||{it:[],lt:[]}; S.funds=S.funds||{it:[],lt:[]};
  function save(){ lsSet("yj.r",S); }
  var x=el("div","yjr"); w.appendChild(x);
  x.appendChild(el("p","note","나이스 연말정산 결과의 사람별 차감징수세액(소득세·지방소득세)을 넣으면, 2월 환급을 원천세로 얼마나 메우고 남은 돈을 어떻게 처리할지, 추가 납부를 어떻게 나눠 걷을지 셈해요. 넣은 표는 이 브라우저에만 남아요."));
  /* ① 표 넣기 */
  var s1=el("div","yjsec"); x.appendChild(s1); s1.appendChild(el("h4",null,"① 사람별 차액 넣기"));
  s1.appendChild(el("p","note","엑셀에서 머리글 줄까지 복사해 붙이거나 엑셀 파일을 고르세요. 열: 이름 · 소득세 · 지방소득세 · 우선(차수 배분에서 먼저 줄 사람에 ○). 음수(−)는 돌려줄 돈(환급), 양수는 더 걷을 돈(추가 납부)이에요."));
  var ta=el("textarea"); ta.placeholder="성명\t소득세\t지방소득세\t우선\n홍길동\t-120,340\t-12,030\t\n김철수\t250,000\t25,000\t"; s1.appendChild(ta);
  var r1=el("div","row"); s1.appendChild(r1); var fb=el("button","btn ghost","엑셀 파일 고르기"); fb.type="button"; r1.appendChild(fb);
  var clr=el("button","btn ghost","표 비우기"); clr.type="button"; r1.appendChild(clr);
  var fi=el("input"); fi.type="file"; fi.accept=".xlsx,.xls,.csv"; fi.hidden=true; s1.appendChild(fi);
  var m1=el("div","tkmsg"); s1.appendChild(m1);
  function msg(t,k){ m1.textContent=t||""; m1.className="tkmsg"+(t?" on "+(k||"ok"):""); }
  ta.onchange=function(){ S.rows=ta.value.split(/\r?\n/).map(function(l){ return l.split("\t"); }); save(); draw(); };
  fb.onclick=function(){ fi.click(); };
  clr.onclick=function(){ S.rows=[]; S.split={}; ta.value=""; save(); draw(); };
  fi.onchange=function(){ var f=fi.files[0]; fi.value=""; if(!f) return; msg("엑셀을 읽는 중…","ok");
    needXLSX().then(function(){ return f.arrayBuffer(); }).then(function(b){ var wb=XLSX.read(b,{type:"array"}), sh=wb.Sheets[wb.SheetNames[0]];
      S.rows=XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:""}); ta.value=S.rows.map(function(r){ return r.join("\t"); }).join("\n"); save(); msg(f.name+"의 첫 시트를 읽었어요.","ok"); draw(); })
    .catch(function(e){ msg("엑셀을 읽지 못했어요("+(e&&e.message||e)+").","warn"); }); };
  ta.value=S.rows.map(function(r){ return r.join("\t"); }).join("\n");
  /* ② 방식 */
  var s2=el("div","yjsec"); x.appendChild(s2); s2.appendChild(el("h4",null,"② 처리 방식"));
  var r2=el("div","row"); s2.appendChild(r2);
  [["law","법대로 (2월 전액 환급 · 이월 조정 · 분납)"],["cha","차수 배분 (1~4차로 나눠 환급 · 실무 방식)"]].forEach(function(o){ var l=el("label","c"), r=el("input"); r.type="radio"; r.name="yjmode"; r.checked=S.mode===o[0];
    r.onchange=function(){ S.mode=o[0]; save(); draw(); }; l.appendChild(r); l.appendChild(document.createTextNode(o[1])); r2.appendChild(l); });
  var s3=el("div","yjsec"); x.appendChild(s3);
  function inp(v,on){ var i=el("input"); i.type="text"; i.inputMode="numeric"; i.className="m"; i.value=v?comma(v):""; i.placeholder="0"; i.onchange=function(){ on(i.value===""?"":num(i.value)); save(); draw(); }; return i; }
  function table(head,rows,cls){ var wr=el("div","wrap"), t=el("table"), h=el("tr"); head.forEach(function(c){ h.appendChild(el("th",null,c)); }); t.appendChild(h);
    rows.forEach(function(r){ var tr=el("tr",r.cls||null); r.c.forEach(function(c,i){ var td=el("td",null,c==null?"":String(c)); if(i&&typeof r.n!=="undefined"&&r.n[i]!=null){ td.className="n"+(r.n[i]<0?" neg":r.n[i]>0?" pos":""); } tr.appendChild(td); }); t.appendChild(tr); });
    wr.appendChild(t); return wr; }
  var TN={it:"소득세",lt:"지방소득세"}, last=null;
  function draw(){ s3.innerHTML=""; var T=readTable(S.rows), P=T.people; last=null;
    if(!P.length){ s3.appendChild(el("p","note","① 표를 넣으면 여기에 결과가 나와요.")); return; }
    var mp=T.map, hd=T.head?S.rows.filter(function(r){ return r&&r.some(function(c){ return String(c).trim(); }); })[0]:null;
    var nm=function(i){ return i<0?"없음":hd?String(hd[i]):(i+1)+"번째 열"; };
    s3.appendChild(el("p","note","읽은 열: 이름="+nm(mp.name)+" · 소득세="+nm(mp.it)+" · 지방소득세="+(T.noLt?"없음(소득세의 10%로 셈)":nm(mp.lt))+" · 우선="+nm(mp.pri)+" — "+P.length+"명"));
    if(S.mode==="law") law(P); else cha(P);
    var r=el("div","row"); s3.appendChild(r); var xb=el("button","btn","엑셀로 저장"); xb.type="button"; r.appendChild(xb);
    xb.onclick=function(){ needXLSX().then(function(){ out(); }).catch(function(e){ msg(e.message,"warn"); }); };
  }
  function law(P){
    s3.appendChild(el("h4",null,"③ 원천세 넣기"));
    var g=el("div","grid"); s3.appendChild(g); g.appendChild(el("span")); ["2월","3월","4월","5월"].forEach(function(m){ g.appendChild(el("b",null,m)); });
    ["it","lt"].forEach(function(k){ g.appendChild(el("span",null,TN[k]+(k==="it"?" 원천세":" 특별징수"))); [0,1,2,3].forEach(function(i){ g.appendChild(inp(S.w[k][i],function(v){ S.w[k][i]=v; })); }); });
    s3.appendChild(el("p","note","연말정산 몫을 빼고 그달 급여에서 뗀(뗄) 세액 합계예요. 3월부터 비우면 2월과 같다고 봐요."));
    var r=el("div","row"); s3.appendChild(r); r.appendChild(el("span",null,"2월 원천세로 환급을 다 못 메우면:"));
    [["carry","다음 달 원천세에서 이어서 빼기(이월 조정)"],["apply","세무서에 환급신청"]].forEach(function(o){ var l=el("label","c"), q=el("input"); q.type="radio"; q.name="yjhow"; q.checked=S.how===o[0]; q.onchange=function(){ S.how=o[0]; save(); draw(); }; l.appendChild(q); l.appendChild(document.createTextNode(o[1])); r.appendChild(l); });
    var big=P.filter(function(p){ return p.it>0&&f10(p.it)>100000; });
    if(big.length){ var sb=el("div","row"); s3.appendChild(sb); sb.appendChild(el("span",null,"추가 납부 10만원 넘는 "+big.length+"명 분납(2·3·4월):"));
      var all=el("button","btn ghost",big.every(function(p){ return S.split[p.name]; })?"모두 풀기":"모두 분납"); all.type="button"; sb.appendChild(all);
      all.onclick=function(){ var on=!big.every(function(p){ return S.split[p.name]; }); big.forEach(function(p){ if(on) S.split[p.name]=1; else delete S.split[p.name]; }); save(); draw(); };
      big.forEach(function(p){ var l=el("label","c"), c=el("input"); c.type="checkbox"; c.checked=!!S.split[p.name]; c.onchange=function(){ if(c.checked) S.split[p.name]=1; else delete S.split[p.name]; save(); draw(); }; l.appendChild(c); l.appendChild(document.createTextNode(p.name+" "+comma(f10(p.it)))); sb.appendChild(l); }); }
    var R=lawCalc(P,{w:S.w,split:S.split,how:S.how}); last={mode:"law",P:P,R:R};
    s3.appendChild(el("h4",null,"④ 결과"));
    ["it","lt"].forEach(function(k){ var t=R.tax[k], f=t.feb, sm=el("div","sum"); s3.appendChild(sm);
      sm.appendChild(el("b",null,TN[k])); sm.appendChild(el("div",null,"환급 "+t.nR+"명 "+won(t.R)+" · 추가 납부 "+t.nC+"명 "+won(t.C)+(t.nS?" (분납 "+t.nS+"명)":"")));
      sm.appendChild(el("div",null,"2월: 원천세 "+won(f.w)+" + 2월에 걷는 추가 납부 "+won(f.col)+" − 환급 "+won(f.ref)+" = "+(f.pay>=0?"낼 세액 "+won(f.pay):"모자람 "+won(-f.pay))));
      if(f.pay<0&&S.how==="apply") sm.appendChild(el("div",null,"→ 세무서에 환급신청할 금액 "+won(t.apply)+" (2월에는 낼 세액 0원)"));
      if(f.pay<0&&S.how!=="apply"){ t.rows.forEach(function(q){ sm.appendChild(el("div",null,"→ "+(q.mon>12?"다음 해 "+(q.mon-12):q.mon)+"월: 원천세 "+won(q.w)+(q.col?" + 분납 "+won(q.col):"")+"에서 "+won(q.ded)+" 빼고 낼 세액 "+won(q.pay)+(q.rem?" · 남은 환급 "+won(q.rem):" · 끝"))); });
        if(t.left) sm.appendChild(el("div","bad","12월까지 빼도 "+won(t.left)+"이 남아요. 환급신청을 고르는 게 나아요.")); }
      if(k==="lt"&&f.pay<0) sm.appendChild(el("div","note","지방소득세 이월 조정은 법에 따로 적혀 있지 않아요. 소득세처럼 처리하는지 교육청 안내로 확인하세요(지방세법 시행령 제100조의7)."));
    });
    s3.appendChild(el("p","note","직원에게는 환급액을 2월 급여에서 다 돌려줘요(소득세법 제137조②). 표의 −는 돌려줄 돈, +는 걷을 돈이에요."));
    var rows=R.per.map(function(q){ var a=q.it, b=q.lt; return {c:[q.name+(q.split?" (분납)":"")].concat(a.map(sgn),b.map(sgn)),n:[null].concat(a,b)}; });
    var tot=[0,1,2].map(function(i){ return R.per.reduce(function(s,q){ return s+q.it[i]; },0); }).concat([0,1,2].map(function(i){ return R.per.reduce(function(s,q){ return s+q.lt[i]; },0); }));
    rows.push({cls:"tot",c:["합계"].concat(tot.map(sgn)),n:[null].concat(tot)});
    s3.appendChild(table(["이름","소득세 2월","3월","4월","지방소득세 2월","3월","4월"],rows));
  }
  function cha(P){
    s3.appendChild(el("p","tkmsg on warn","차수 배분은 법 규정이 아니라 일부 학교의 실무 방식이에요. 법은 직원 환급을 2월 급여에서 다 주도록 정해요(소득세법 제137조②)."));
    s3.appendChild(el("h4",null,"③ 차수별 재원 넣기"));
    var g=el("div","grid"); s3.appendChild(g); g.appendChild(el("span")); ["1차","2차","3차","4차"].forEach(function(m){ g.appendChild(el("b",null,m)); });
    ["it","lt"].forEach(function(k){ g.appendChild(el("span",null,TN[k])); [0,1,2,3].forEach(function(i){ g.appendChild(inp(S.funds[k][i],function(v){ S.funds[k][i]=v; })); }); });
    s3.appendChild(el("p","note","차수마다 환급에 쓸 수 있는 세액이에요. 1차에는 연말정산 추가 납부액이 저절로 더해지고, 쓰고 남은 돈은 다음 차수로 넘어가요."));
    var r=el("div","row"); s3.appendChild(r); r.appendChild(el("span",null,"우선 표시한 사람 다음은:"));
    [["small","적게 받을 사람부터 다 주기(다 못 주면 남은 만큼)"],["equal","똑같이 나누기(10원 단위)"]].forEach(function(o){ var l=el("label","c"), q=el("input"); q.type="radio"; q.name="yjmeth"; q.checked=S.method===o[0]; q.onchange=function(){ S.method=o[0]; save(); draw(); }; l.appendChild(q); l.appendChild(document.createTextNode(o[1])); r.appendChild(l); });
    var C={}; s3.appendChild(el("h4",null,"④ 결과")); last={mode:"cha",P:P,C:C};
    ["it","lt"].forEach(function(k){ var c=chaCalc(P,k,S.funds[k],S.method), o=chaCalc(P,k,S.funds[k],S.method==="small"?"equal":"small"); C[k]=c;
      var sm=el("div","sum"); s3.appendChild(sm); var un=c.unpaid.reduce(function(s,v){ return s+v; },0);
      sm.appendChild(el("b",null,TN[k])); sm.appendChild(el("div",null,"환급할 돈 "+c.need.filter(Boolean).length+"명 "+won(c.N)+" · 추가 납부 "+won(c.col)+" (1차 재원에 더함)"));
      c.pools.forEach(function(p,t){ sm.appendChild(el("div",null,(t+1)+"차: 쓸 돈 "+won(p)+" → 나눔 "+won(c.tot[t])+" · 남김 "+won(p-c.tot[t]))); });
      sm.appendChild(el("div",un?"bad":null,un?"4차까지 못 준 돈 "+won(un)+" ("+c.unpaid.filter(Boolean).length+"명)":"4차까지 모두 돌려줬어요."+(c.left?" 남은 재원 "+won(c.left):"")));
      var d1=c.pay.filter(function(x){ return x[0]>0; }).length, d2=o.pay.filter(function(x){ return x[0]>0; }).length;
      sm.appendChild(el("div","note","비교: 1차에 받는 사람 "+(S.method==="small"?"적게 받을 사람부터 ":"똑같이 나누기 ")+d1+"명 · "+(S.method==="small"?"똑같이 나누기 ":"적게 받을 사람부터 ")+d2+"명"));
      var rows=[]; P.forEach(function(p,i){ if(!c.need[i]) return; var a=c.pay[i]; rows.push({c:[p.name+(p.pri?" (우선)":""),comma(c.need[i])].concat(a.map(function(v){ return v?comma(v):"-"; }),[c.unpaid[i]?comma(c.unpaid[i]):"-",comma(o.pay[i][0])])}); });
      rows.push({cls:"tot",c:["합계",comma(c.N)].concat(c.tot.map(comma),[comma(un),comma(o.tot[0])])});
      s3.appendChild(table(["이름","환급할 돈","1차","2차","3차","4차","못 준 돈",(S.method==="small"?"똑같이":"적게부터")+" 1차"],rows));
    });
  }
  function out(){ var L=last; if(!L) return; var wb=XLSX.utils.book_new();
    if(L.mode==="law"){ var R=L.R, a=[["구분","환급 인원","환급 합계","추가 납부 인원","추가 납부 합계","분납 인원","2월 원천세","2월 징수","2월 환급","2월 낼 세액(−는 모자람)",S.how==="apply"?"환급신청 금액":"이월 끝나고 남은 돈"]];
      ["it","lt"].forEach(function(k){ var t=R.tax[k]; a.push([TN[k],t.nR,t.R,t.nC,t.C,t.nS,t.feb.w,t.feb.col,t.feb.ref,t.feb.pay,S.how==="apply"?t.apply:t.left]); });
      a.push([]); a.push(["이월 조정","달","원천세","분납 징수","뺀 환급","낼 세액","남은 환급"]);
      ["it","lt"].forEach(function(k){ R.tax[k].rows.forEach(function(q){ a.push([TN[k],q.mon>12?"다음 해 "+(q.mon-12)+"월":q.mon+"월",q.w,q.col,q.ded,q.pay,q.rem]); }); });
      var b=[["이름","분납","소득세 2월","소득세 3월","소득세 4월","지방소득세 2월","지방소득세 3월","지방소득세 4월"]];
      R.per.forEach(function(q){ b.push([q.name,q.split?"분납":""].concat(q.it,q.lt)); });
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),"요약"); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b),"사람별(−환급,+징수)");
    } else { var s=[["구분","차수","쓸 돈","나눈 돈","남긴 돈"]];
      ["it","lt"].forEach(function(k){ var c=L.C[k]; c.pools.forEach(function(p,t){ s.push([TN[k],(t+1)+"차",p,c.tot[t],p-c.tot[t]]); }); s.push([TN[k],"못 준 돈","",c.unpaid.reduce(function(x,v){ return x+v; },0),""]); });
      var h=["이름","우선","소득세 환급","소득세 1차","2차","3차","4차","소득세 못 준 돈","지방소득세 환급","지방 1차","2차","3차","4차","지방 못 준 돈"], b2=[h];
      L.P.forEach(function(p,i){ var a1=L.C.it, a2=L.C.lt; if(!a1.need[i]&&!a2.need[i]) return; b2.push([p.name,p.pri?"○":"",a1.need[i]].concat(a1.pay[i],[a1.unpaid[i],a2.need[i]],a2.pay[i],[a2.unpaid[i]])); });
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(s),"차수 요약"); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b2),"사람별 차수");
    }
    var o=XLSX.write(wb,{bookType:"xlsx",type:"array"});
    saveFile(new Blob([o],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),"연말정산_환급배분_"+(L.mode==="law"?"법대로_":"차수_")+today()+".xlsx").then(function(){ msg("엑셀로 저장했어요.","ok"); }); }
  draw();
}
/* ---------- 업무 흐름대로 따라가기 (12-17) ----------
   경남 업무흐름도 보수관리(급여) 4-4 연말정산 순서를 7단계로 묶고, 단계 안에 도구를 둔다:
   2단계 = 간소화 PDF 취합 점검(build), 6단계 = 환급·분납 배분(buildRefund). 기존 두 탭 화면은 03_급여·회계도구/연말정산도구_백업_20261217 에 백업 */
var FCSS=".yjf .yjf-now{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--accent-soft)}.yjf .yjf-now b{font-weight:800}"+
".yjf .yjf-hero{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.yjf .yjf-hero input{width:90px}"+
".yjf .yjf-say{margin:8px 0;line-height:1.65;color:var(--ink-2)}.yjf .yjf-neis{font-size:12.5px;color:var(--muted);margin:2px 0 0 26px}"+
".yjf .yjf-sub{margin:14px 0 6px;font-weight:800}.yjf .yjf-tk{margin:0;padding:0;list-style:none;display:grid;gap:6px}"+
".yjf .yjf-tk label{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.5;cursor:pointer}.yjf .yjf-tk input{margin-top:3px;flex:none;width:auto}"+
".yjf .yjf-tk li.on>label>span{color:var(--muted);text-decoration:line-through}.yjf .yjf-tk i{font-style:normal;font-size:11px;font-weight:700;border-radius:6px;padding:1px 6px;flex:none;background:var(--surface-3);color:var(--ink-2)}"+
".yjf .yjf-tk i.h{background:var(--accent-soft);color:var(--accent)}.yjf .yjf-tk i.o{background:#fff1c2;color:#7a5200}"+
".yjf .yjf-law{font-size:12.5px;color:var(--muted);margin:10px 0 0}.yjf .yjf-tool{margin:14px 0 0;padding:12px;border:1px solid var(--line);border-radius:12px}"+
"@media (max-width:560px){.yjf .cv-ix .t{white-space:normal;overflow:visible;text-overflow:clip;font-size:10.5px;line-height:1.25;word-break:keep-all;text-align:center}}"+
".yjf .yjf-tool>.yj>.note:first-child{margin-top:0}.yjf .yjf-tool .yjsec:first-of-type>.row:first-of-type{display:none}";
function fstages(Y){ var N=Y+1, feb=N+". 2. "+new Date(N,2,0).getDate()+".";
  return [
  {id:"edu",s:"안내",t:"교육·안내",w:Y+". 12월 중순 ~ "+N+". 1월 초",
   say:"관할 세무서가 12월 중순에 여는 담당자 교육을 듣고, 교직원에게 안내자료와 제출 서식을 나눠 줘요. 제출 마감은 2월 급여 전에 끝나도록 잡아요.",
   tk:[["h","관할 세무서 연말정산 담당자 교육 듣기"],["h","교직원 교육, 안내자료·소득·세액공제신고서 서식 배부"],["h","제출 마감일 정해 알리기(아래 안내 문구)"]],tool:"notice"},
  {id:"col",s:"취합",t:"자료 취합",w:N+". 1. 15. ~ 제출 마감",
   say:"교직원은 NEIS에서 근로소득을 확인하고 공제자료를 등록한 뒤, 간소화 PDF와 소득·세액공제신고서를 내요. 담당자는 낸 자료를 확인하고 빠진 사람·서류를 다시 받아요.",
   tk:[["b","NEIS 공제자료 등록·간소화 PDF·신고서 제출","나의메뉴 → 연말정산 → 정산공제자료등록"],["h","제출된 소득공제신고서와 NEIS에 입력된 자료 확인","국공립급여 → 연말정산"],["h","빠진 사람·서류 다시 받기(아래 취합 점검)"],["h","사람마다 이름을 눌러 '담당자 확인' 체크 — 부양가족 요건·중복, 주택자금·카드·연금·의료비·교육비·기부금·월세에서 자주 틀리는 곳"]],tool:"check"},
  {id:"neis",s:"기초자료",t:"대상자·기초자료",w:"취합이 끝나면",
   say:"NEIS에서 연말정산 대상자를 고르고 기초자료를 만든 뒤, 올해 다른 곳에서 일한 사람의 종전 근무지 소득을 넣어요. 대상자는 전년도 12월 급여기본사항 기준으로 재직·휴직 중인 직원이에요.",
   tk:[["h","대상자 선정 — 이미 선정한 뒤 다시 하면 계산 실적이 모두 지워져요","연말정산 → 대상자관리"],["h","기초자료 생성(전 근무지·현 근무지 체크)","연말정산 → 대상자관리 → 연말정산기초자료생성"],["h","종전(현)근무지 자료: 일괄 반영 내역 확인, 빠진 것 고치기","연말정산 → 자료관리 → 종전(현)근무지자료등록"],["h","중도 입사자는 종전 근무지 원천징수영수증 받아 합산(소득세법 시행령 제197조)"]]},
  {id:"calc",s:"세금 계산",t:"공제자료·세금 계산",w:"2월 급여 계산 전",
   say:"교직원이 넣은 정산공제자료를 확인하고 고친 뒤, 모든 자료를 확인하고 세금을 계산해요. 공제신고서를 안 낸 사람은 본인 기본공제와 표준세액공제만 적용해요(소득세법 제137조③).",
   tk:[["h","정산공제자료 확인·수정(의료비·기부금·연금저축은 명세서도)","연말정산 → 자료관리 → 정산공제자료등록"],["h","기타 소득자료 등록"],["h","신고서·종전 근무지·정산공제·기타소득 자료 모두 확인 뒤 세금 계산","연말정산 → 연말정산처리"]]},
  {id:"err",s:"오류검증",t:"오류검증",w:"신고파일 만들기 전",
   say:"세무서 신고파일을 만들기 전에 사전 오류검증을 돌려 자주 틀리는 곳을 확인해요.",
   tk:[["h","기부금: 주민등록번호·사업자번호 형식('-' 입력), 명세서와 신고서 금액, 급여에서 뗀 기부금 누락"],["h","의료비: 주민등록번호 형식"],["h","신용카드 등: 형제자매 사용분을 넣지 않았는지(공제 대상 아님)"],["h","연금저축·주택마련저축: 명세서와 신고서 금액, 세대원 주택 공제"],["h","근로소득명세서: 주민등록번호, 관계코드(자녀를 부모로 체크 등)"],["h","중도정산자: 결정세액에 '-' 입력, 세대주·세대원 구분"]],neis:"연말정산 → 세무서신고파일작성 → 사전 오류검증"},
  {id:"pay",s:"2월 급여",t:"2월 급여 반영",w:N+". 2월 급여 ~ "+feb,
   say:"원천징수영수증을 뽑고, 돌려줄 세금(환급)과 더 걷을 세금(추징)을 2월 급여에 넣어요. 환급은 2월에 다 돌려주고, 그달 원천세로 다 못 메우면 다음 달 원천세에서 이어서 빼거나 세무서에 환급신청을 해요. 추가 납부가 10만원을 넘으면 2~4월로 나눠 걷을 수 있어요.",
   tk:[["h","원천징수영수증 출력","연말정산 → 연말정산처리 → 원천징수영수증"],["h","환급·추징 소득세·지방소득세를 2월 급여에 반영"],["b","추가 납부 10만원 넘는 사람 분납 여부 받기(2~4월)"],["h","교직원에게 원천징수영수증 발급("+feb+"까지, 소득세법 제143조①)"]],tool:"refund"},
  {id:"file",s:"신고·보관",t:"신고·제출·보관",w:feb+" ~ "+N+". 3. 10.",
   say:"NEIS 자료를 암호화해 홈택스에 내고, 2월분 원천징수이행상황신고에 연말정산 환급·추징을 반영해요. 서류는 5년 보관해요.",
   tk:[["h","홈택스 제출: 암호화 프로그램 → NEIS 자료 내려받아 암호화 → 홈택스 연말정산 탭에 붙여넣기 → 오류검정 → 보내기(경남 흐름도 "+feb+"까지, 법정 지급명세서 기한 3. 10., 소득세법 제164조①)"],["o","오류검정 결과·접수 확인"],["h","2월분 원천징수이행상황신고·납부("+N+". 3. 10.): 연말정산 환급 조정, 남은 환급은 이월 또는 환급신청(시행규칙 제93조)"],["h","보관 5년: 소득공제신고서와 증빙, 원천징수영수증(학교 보관용), 지급조서, 원천징수이행상황신고서"]]}
  ]; }
function buildFlow(root){
  if(!document.getElementById("cv-css")&&window.TKCV&&TKCV.CSS){ var s0=document.createElement("style"); s0.id="cv-css"; s0.textContent=TKCV.CSS; document.head.appendChild(s0); }
  [["yj-rcss",RCSS],["yj-fcss",FCSS]].forEach(function(c){ if(!document.getElementById(c[0])){ var s=document.createElement("style"); s.id=c[0]; s.textContent=c[1]; document.head.appendChild(s); } });
  var F=lsGet("yj.f",null)||{}; F.done=F.done||{}; F.tk=F.tk||{};
  function put(){ lsSet("yj.f",F); }
  function Y(){ var p=lsGet("yj.p",null)||{}, d=new Date(); return +p.year||(d.getMonth()>=8?d.getFullYear():d.getFullYear()-1); }
  function setY(v){ var p=lsGet("yj.p",null)||{}; p.year=v; lsSet("yj.p",p); }
  function btn(t,c,f){ var b=el("button",c,t); b.type="button"; if(f) b.onclick=f; return b; }
  function top(){ try{ root.scrollIntoView({block:"start"}); }catch(e){} }
  function draw(){ root.innerHTML=""; var S=fstages(Y()), w=el("div","yj yjf"); root.appendChild(w);
    var hero=el("div","yjf-hero"); w.appendChild(hero); hero.appendChild(el("span",null,"귀속연도")); var yi=el("input"); yi.type="number"; yi.value=Y(); hero.appendChild(yi);
    hero.appendChild(el("span","note","년 ("+(Y()+1)+"년 1~2월에 하는 연말정산)")); yi.onchange=function(){ if(+yi.value) setY(+yi.value); draw(); };
    var cur=S.length; for(var i=0;i<S.length;i++){ if(!F.done[S[i].id]){ cur=i; break; } }
    var sel=-1; S.forEach(function(s,i){ if(s.id===F.open) sel=i; }); if(sel<0) sel=Math.min(cur,S.length-1);
    var now=el("div","yjf-now"); w.appendChild(now);
    if(cur>=S.length) now.appendChild(el("b",null,Y()+"년 귀속 연말정산을 모두 마쳤어요."));
    else { now.appendChild(el("b",null,"지금: "+S[cur].t)); now.appendChild(el("span",null,S[cur].w)); }
    var nv=el("nav","cv-idx"); nv.style.setProperty("--n",S.length); w.appendChild(nv);
    S.forEach(function(s,i){ var st=F.done[s.id]?"done":i===cur?"cur":"todo", b=btn("","cv-ix "+st+(i===sel?" sel":""),function(){ F.open=s.id; put(); draw(); });
      if(i===sel) b.setAttribute("aria-current","step"); b.appendChild(el("span","n",st==="done"?"✓":String(i+1))); b.appendChild(el("span","t",s.s)); b.title=s.t; nv.appendChild(b); });
    var s=S[sel], pn=el("section","cv-pane"); w.appendChild(pn);
    var hd=el("div","cv-ph"); hd.appendChild(el("h4",null,s.t)); hd.appendChild(el("span",null,s.w+(F.done[s.id]?" · "+F.done[s.id]+" 마침":""))); pn.appendChild(hd);
    pn.appendChild(el("p","yjf-say",s.say));
    pn.appendChild(el("div","yjf-sub","할 일"));
    var u=el("ul","yjf-tk"); pn.appendChild(u); var WHO={h:"행정실",b:"교직원",o:"세무서"};
    s.tk.forEach(function(x,j){ var key=s.id+j, li=el("li",F.tk[key]?"on":""), lb=el("label"), cb=el("input"); cb.type="checkbox"; cb.checked=!!F.tk[key];
      cb.onchange=function(){ F.tk[key]=cb.checked; li.className=cb.checked?"on":""; put(); }; lb.appendChild(cb); lb.appendChild(el("i",x[0],WHO[x[0]])); lb.appendChild(el("span",null,x[1])); li.appendChild(lb);
      if(x[2]) li.appendChild(el("div","yjf-neis","NEIS: "+x[2])); u.appendChild(li); });
    if(s.neis) pn.appendChild(el("div","yjf-neis","NEIS: "+s.neis));
    if(s.tool){ var tw=el("div","yjf-tool"); pn.appendChild(tw);
      if(s.tool==="check"){ tw.appendChild(el("div","yjf-sub","간소화 PDF 취합 점검")); var b1=el("div"); tw.appendChild(b1); build(b1); }
      if(s.tool==="refund"){ tw.appendChild(el("div","yjf-sub","환급·분납 계산")); var b2=el("div","yj"); tw.appendChild(b2); buildRefund(b2); }
      if(s.tool==="notice") notice(tw); }
    pn.appendChild(el("p","yjf-law","순서: 경남 업무흐름도 보수관리(급여) 4-4 연말정산. 환급·분납: 소득세법 제137조, 시행규칙 제93조."));
    var nb=el("div","cv-next"); pn.appendChild(nb);
    if(F.done[s.id]) nb.appendChild(btn("이 단계 다시 열기","btn ghost",function(){ delete F.done[s.id]; put(); draw(); }));
    else nb.appendChild(btn(sel<S.length-1?"이 단계 마쳤어요 · "+S[sel+1].t+"(으)로":"모두 마쳤어요","btn",function(){ F.done[s.id]=today(); F.open=sel<S.length-1?S[sel+1].id:s.id; put(); draw(); top(); }));
    var pr=el("div","cv-pn"); pn.appendChild(pr);
    pr.appendChild(sel>0?btn("← "+S[sel-1].t,"cv-back",function(){ F.open=S[sel-1].id; put(); draw(); top(); }):el("span"));
    if(sel<S.length-1) pr.appendChild(btn(S[sel+1].t+" →","cv-back",function(){ F.open=S[sel+1].id; put(); draw(); top(); }));
  }
  function notice(tw){ tw.appendChild(el("div","yjf-sub","교직원 안내 문구"));
    var r=el("div","row"); tw.appendChild(r); r.appendChild(el("span",null,"제출 마감일")); var di=el("input"); di.type="date"; di.value=F.due||""; r.appendChild(di);
    var pre=el("pre"); tw.appendChild(pre);
    function txt(){ var y=Y(), n=y+1, d=F.due?F.due.replace(/^(\d+)-0?(\d+)-0?(\d+)$/,"$1. $2. $3."):"(마감일)";
      return "["+y+"년 귀속 연말정산 안내]\n1. 홈택스 연말정산 간소화 자료는 "+n+". 1. 15.부터 내려받을 수 있어요.\n2. NEIS 나의메뉴 → 연말정산에서 근로소득을 확인하고 정산공제자료를 등록해 주세요. 의료비·기부금·연금저축은 명세서도 함께 넣어 주세요.\n3. 간소화 PDF(홈택스에서 내려받은 원본), 소득·세액공제신고서, 간소화에 안 나오는 증빙(월세·교복·안경 등)을 "+d+"까지 행정실로 내 주세요.\n4. 부양가족을 새로 넣거나 빼는 분은 가족관계증명서 등을 함께 내 주세요.\n5. 추가로 낼 세금이 10만원을 넘으면 2~4월 급여에서 나눠 낼 수 있어요. 원하시면 말씀해 주세요."; }
    pre.textContent=txt(); di.onchange=function(){ F.due=di.value; put(); pre.textContent=txt(); };
    var m=el("div","tkmsg"), cp=btn("문구 복사","btn ghost",function(){ (navigator.clipboard?navigator.clipboard.writeText(pre.textContent):Promise.reject()).then(function(){ m.textContent="복사했어요. 메신저·공문에 붙여 넣으세요."; m.className="tkmsg on ok"; },function(){ m.textContent="복사하지 못했어요. 글을 직접 골라 복사해 주세요."; m.className="tkmsg on warn"; }); });
    var r2=el("div","row"); r2.appendChild(cp); tw.appendChild(r2); tw.appendChild(m); }
  draw();
}
window.TKNATIVE=window.TKNATIVE||{}; window.TKNATIVE.yj=buildFlow;
})();
