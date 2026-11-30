// 자동 배분 전후 비교: 옛 기준(거리 합) vs 새 기준(가장 긴 차량 최소 + 옮겨 맞추기)
const fs=require('fs'); const src=fs.readFileSync(process.argv[2],'utf8');
const grab=re=>src.match(re)[0];
eval(grab(/var dist=function[\s\S]*?\n/)+grab(/var routeLen=function[\s\S]*?\n/)+grab(/function orderRoute\(s\)[\s\S]*?return route; \}/)
 +grab(/function vehLens[\s\S]*?\n/)+grab(/function score[\s\S]*?\n/)+grab(/function balance[\s\S]*?return gs; \}/));
function run(stops,k,mode){ const first=stops[0], last=stops[stops.length-1], mids=stops.slice(1,-1), w=()=>1, limit=Infinity;
  function cluster(C){ let groups;
    for(let it=0;it<10;it++){ const pairs=[]; mids.forEach((m,i)=>C.forEach((c,j)=>pairs.push([dist(m,c),i,j]))); pairs.sort((a,b)=>a[0]-b[0]);
      groups=C.map(()=>[]); const used={}; pairs.forEach(([_,i,j])=>{ if(!used[i]){ groups[j].push(mids[i]); used[i]=1; } });
      C=groups.map((g,j)=>g.length?{lat:g.reduce((t,x)=>t+x.lat,0)/g.length,lng:g.reduce((t,x)=>t+x.lng,0)/g.length}:C[j]); }
    if(mode==='new') groups=balance(first,last,groups,w,limit); return {groups,cost:score(vehLens(first,last,groups))}; }
  const C0=[mids[0]]; while(C0.length<k){ let far=mids[0],bd=-1; mids.forEach(m=>{ const dd=Math.min(...C0.map(c=>dist(m,c))); if(dd>bd){bd=dd;far=m;} }); C0.push(far); }
  let seed=1; const rnd=()=>{ seed=(seed*9301+49297)%233280; return seed/233280; };
  const inits=[C0]; for(let t=0;t<8;t++) inits.push(mids.slice().sort(()=>rnd()-0.5).slice(0,k));
  let best=null; inits.forEach(C=>{ const r=cluster(C); const better=mode==='old'?(!best||r.cost.sum<best.cost.sum):(!best||r.cost.max<best.cost.max-1e-6||(Math.abs(r.cost.max-best.cost.max)<=1e-6&&r.cost.sum<best.cost.sum)); if(better) best=r; });
  return vehLens(first,last,best.groups).map((l,i)=>`${best.groups[i].length}곳 ${l.toFixed(1)}km`); }
// 학교(출발=도착) + 멀리 모인 5곳 + 학교 근처 2곳 + 중간 2곳
const P=(lat,lng)=>({lat,lng}); const sch=P(35.228,128.681);
const stops=[sch, P(35.33,128.75),P(35.335,128.755),P(35.34,128.745),P(35.328,128.76),P(35.336,128.74), P(35.235,128.69),P(35.222,128.675), P(35.27,128.60),P(35.265,128.61), sch];
for(const m of ['old','new']){ const r=run(stops,3,m); console.log(m, r.join(' / ')); }
// 정원 칸 비움 + 무작위 자료 20번: 가장 긴 차량 길이 비교
let worse=0, gain=0; for(let t=0;t<20;t++){ let s2=t*7+3; const r=()=>{ s2=(s2*9301+49297)%233280; return s2/233280; };
  const st=[sch]; for(let i=0;i<12;i++) st.push(P(35.15+r()*0.25,128.55+r()*0.3)); st.push(sch);
  const mx=m=>Math.max(...run(st,3,m).map(x=>+x.split(' ')[1].replace('km','')));
  const o=mx('old'), n=mx('new'); if(n>o+1e-6) worse++; gain+=o-n; }
console.log('무작위 20회: 새 기준이 더 나쁜 횟수', worse, '/ 가장 긴 차량 평균 단축 km', (gain/20).toFixed(1));
if(worse) process.exit(1);
