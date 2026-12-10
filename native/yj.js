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
  ["aca","취학 전 아동 학원·체육시설비","교육비납입증명서 또는 영수증"],
  ["school","체험학습비·학교 납부 교육비(간소화에 없을 때)","교육비납입증명서"],
  ["dis","장애인 공제","장애인증명서(또는 장애인등록증 사본)"],
  ["don","기부금(간소화에 없을 때)","기부금 영수증(종교단체 등)"],
  ["fam","주민등록이 다른 부양가족","가족관계증명서"],
  ["medx","의료비(간소화에 없을 때)","의료비 영수증"]];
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
  var stt=!docs.length?"none":items.some(function(i){ return i[0]==="bad"||i[0]==="warn"; })?"warn":"ok";
  return {st:stt,items:items,ask:ask,people:people};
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
".yj ul{margin:0;padding-left:18px}.yj li.bad{color:#a40000}.yj li.info{color:var(--ink-2)}"+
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
window.TKNATIVE=window.TKNATIVE||{}; window.TKNATIVE.yj=build;
})();
