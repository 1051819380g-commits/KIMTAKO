// 연말정산 따라가기 점검(node native/yj_test.js): 환급·분납 배분, 취합 점검 담당자 확인 항목
const assert=require('assert'); global.window={TKNATIVE:{}}; global.document={}; global.localStorage={getItem(){return null},setItem(){}};
require(process.argv[2]||'./yj.js'); const Y=window.TKYJ;
// 표 읽기: 머리글, 부호, 쉼표·괄호·△, 합계 줄 빼기
let t=Y.readTable([['지정번호','성명','소득세','지방소득세','우선'],[1,'가','-120,345','-12,034',''],[2,'나','250,000','25,000',''],[3,'다','(5,000)','△500','○'],['','합계','124,655','','']]);
assert.deepStrictEqual(t.people.map(p=>[p.name,p.it,p.lt,p.pri]),[['가',-120345,-12034,false],['나',250000,25000,false],['다',-5000,-500,true]]);
t=Y.readTable([['가',-1000,-100],['나',2000,200]]); assert.strictEqual(t.head,false); assert.strictEqual(t.people[1].it,2000);
t=Y.readTable([['이름','소득세'],['가',-1234]]); assert.ok(t.noLt); assert.strictEqual(t.people[0].lt,-123);
// ① 법대로: 2월 원천세 100만, 환급 150만, 징수 30만(분납 → 10만씩), 이월
const P=[{name:'가',it:-1500005,lt:-150000},{name:'나',it:300005,lt:30000},{name:'다',it:90000,lt:9000}];
let r=Y.lawCalc(P,{w:{it:[1000000,800000],lt:[100000]},split:{'나':1,'다':1},how:'carry'});
assert.deepStrictEqual(r.per[1].it,[100000,100000,100000]); assert.deepStrictEqual(r.per[2].it,[90000,0,0]); // 10만 이하는 분납 안 됨
assert.deepStrictEqual(r.per[0].it,[-1500000,0,0]);
const I=r.tax.it; assert.strictEqual(I.feb.pay,1000000+190000-1500000); // −310,000
assert.deepStrictEqual(I.rows.map(x=>[x.mon,x.ded,x.rem]),[[3,310000,0]]); assert.strictEqual(I.rows[0].pay,800000+100000-310000);
assert.strictEqual(I.nS,1); assert.strictEqual(I.C,390000);
// 분납 나머지는 첫 달: 100,010 → 33,330·33,340? 첫 달에 나머지
r=Y.lawCalc([{name:'a',it:100010,lt:10000}],{split:{a:1}}); assert.deepStrictEqual(r.per[0].it,[33350,33330,33330]); assert.deepStrictEqual(r.per[0].lt,[3340,3330,3330]);
// 환급신청
r=Y.lawCalc(P,{w:{it:[1000000]},how:'apply'}); assert.strictEqual(r.tax.it.apply,1500000-1000000-390000); assert.strictEqual(r.tax.it.rows.length,0);
// 이월이 여러 달(빈 칸 = 2월과 같음)
r=Y.lawCalc([{name:'a',it:-1000000,lt:0}],{w:{it:[300000]}}); assert.deepStrictEqual(r.tax.it.rows.map(x=>x.rem),[400000,100000,0]);
// ② 차수 배분
const Q=[{name:'a',it:-50000},{name:'b',it:-10000},{name:'c',it:-30000,pri:true},{name:'d',it:20000}];
let c=Y.chaCalc(Q,'it',[30000,40000,0,0],'small'); // 1차 재원 30000+징수20000=50000: c(우선)30000 → b 10000 → a 남은 10000
assert.deepStrictEqual(c.pay.map(x=>x[0]),[10000,10000,30000,0]); assert.strictEqual(c.pools[0],50000); assert.strictEqual(c.tot[0],50000);
assert.deepStrictEqual(c.pay[0],[10000,40000,0,0]); assert.strictEqual(c.left,0); assert.strictEqual(c.unpaid[0],0);
c=Y.chaCalc(Q,'it',[10000,0,0,0],'equal'); // 재원 30000: c 우선 30000 → 끝
assert.deepStrictEqual(c.pay.map(x=>x[0]),[0,0,30000,0]);
c=Y.chaCalc([{name:'a',it:-50000},{name:'b',it:-10000},{name:'e',it:-7770}],'it',[30000],'equal'); // 3명 10000씩 → b,e 상한 → 남은 2230 a
assert.deepStrictEqual(c.pay.map(x=>x[0]),[12230,10000,7770]); assert.strictEqual(c.tot[0],30000);
c=Y.chaCalc([{name:'a',it:-50000},{name:'b',it:-50000},{name:'e',it:-50000}],'it',[100],'equal'); // 100원: 30원씩, 남은 10원 첫 사람
assert.deepStrictEqual(c.pay.map(x=>x[0]),[40,30,30]);
// 합계 = 재원(못 준 돈이 있으면 재원 전부 씀), 10원 단위
const many=Array.from({length:37},(_,i)=>({name:'p'+i,it:-(i*13577+999)})); ['small','equal'].forEach(m=>{ const z=Y.chaCalc(many,'it',[1234567,2345678,99999,5000000],m);
  z.pay.flat().forEach(v=>assert.strictEqual(v%10,0)); const paid=z.tot.reduce((a,b)=>a+b,0); assert.strictEqual(paid+z.left,[1234567,2345678,99999,5000000].reduce((a,b)=>a+Y.f10(b),0));
  z.unpaid.forEach((u,i)=>assert.strictEqual(u+z.pay[i].reduce((a,b)=>a+b,0),z.need[i])); });
// 취합 점검: 담당자 확인 항목 — 간소화에 있는 공제와 부양가족에 따라 보임, 다 체크해야 '다 받음'
const doc={kind:'hts',file:'a.pdf',years:[2026],gap:[],maxNo:5,self:'가',people:{'가':{hi:1,np:1,med:100,card:5},'나':{edu:3}}};
let k=Y.check({name:'가',fam:['나']},{docs:[doc],ex:{}},2026);
assert.deepStrictEqual(k.conf.map(c=>c[0]),['fam','dup','card','med','edu']); assert.strictEqual(k.st,'warn'); assert.ok(k.items.some(i=>i[0]==='chk'));
assert.strictEqual(k.ask.length,0); // 담당자 확인은 교직원 요청 문구에 안 들어감
k=Y.check({name:'가',fam:['나']},{docs:[doc],ex:{},cf:{fam:1,dup:1,card:1,med:1,edu:1}},2026); assert.strictEqual(k.st,'ok');
k=Y.check({name:'가',fam:[]},{docs:[{...doc,people:{'가':{hi:1}}}],ex:{rent:{need:true,got:true}}},2026); assert.deepStrictEqual(k.conf.map(c=>c[0]),['rent']);
k=Y.check({name:'가',fam:[]},{docs:[],ex:{}},2026); assert.strictEqual(k.st,'none'); assert.strictEqual(k.conf.length,0);
assert.ok(Y.readDoc&&Y.lawCalc); // 두 묶음 함수가 다 남아 있음
console.log('환급·분납 배분, 취합 점검 확인 항목 모두 통과');
