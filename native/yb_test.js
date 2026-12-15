// 국내여비 계산 점검(node native/yb_test.js) — 정리 노트·100문100답 사례
const assert=require('assert'); global.window={}; global.document={}; global.localStorage={getItem(){return null},setItem(){}};
require('./yb.js'); const Y=window.TKYB, c=t=>Y.calcTrip(t).total;
assert.strictEqual(c({kind:'in',long:true}),20000); assert.strictEqual(c({kind:'in',long:false}),10000);
assert.strictEqual(c({kind:'in',long:true,car:true}),10000); assert.strictEqual(c({kind:'in',long:false,car:true}),0);
assert.strictEqual(c({kind:'out',days:1}),50000);                       // 당일 관외: 일비+식비
assert.strictEqual(c({kind:'out',days:1,carDays:1}),37500);             // 공용차량: 일비 12,500
assert.strictEqual(c({kind:'out',days:1,meals:1}),41670);               // 식사 제공 1끼 −8,330
// 1박2일 서울, 숙박 12만(상한 10만), 철도 5만, 첫날 공용차량
assert.strictEqual(c({kind:'out',days:2,carDays:1,nights:1,region:'seoul',lodge:120000,fare:50000}),12500+25000+50000+50000+100000);
assert.strictEqual(c({kind:'out',days:2,nights:1,region:'seoul',lodge:120000,extra:true}),100000+120000); // 부득이 1.3배 상한 13만
assert.strictEqual(c({kind:'out',days:2,nights:1,friend:1}),100000+20000); // 친지 집
assert.strictEqual(c({kind:'out',days:2,nights:1,grade:'p',lodge:150000}),100000+150000); // 교장 실비
assert.strictEqual(c({kind:'out',days:1,own:true,km:100,fuel:'경유',price:1600,toll:5000}),50000+Math.floor(100*1600/12.52)+5000);
// 한 달: 같은 날 관내 2건(2만+2만) → 2만 한도
const ag=Y.monthAgg([{who:'가',date:'2026-12-03',kind:'in',long:true},{who:'가',date:'2026-12-03',kind:'in',long:true},{who:'가',date:'2026-12-04',kind:'in',long:false},{who:'나',date:'2026-12-03',kind:'out',days:1}]);
assert.deepStrictEqual(ag.map(p=>[p.who,p.inn,p.cut,p.out,p.total]),[['가',50000,20000,0,30000],['나',0,0,50000,50000]]);
// 엑셀 열 읽기: 시작·종료 시각으로 4시간 판정, 구분, 날짜 범위
const head=['순번','성명','출장기간','구분','차량'], rows=[[1,'홍길동','2026-12-03 09:00~2026-12-03 12:00','관내',''],[2,'김철수','2026.12.08 09:00 ~ 2026.12.09 18:00','관외','관용차량'],[3,'','2026-12-01','관내','']];
const m=Y.guessMap(head); assert.deepStrictEqual([m.who,m.start,m.kind,m.car],[1,2,3,4]);
const r=Y.readRows(rows,m,{}); assert.strictEqual(r.skip,1);
assert.deepStrictEqual([r.trips[0].kind,r.trips[0].long,r.trips[0].date],['in',false,'2026-12-03']);
assert.deepStrictEqual([r.trips[1].kind,r.trips[1].days,r.trips[1].nights,r.trips[1].carDays],['out',2,1,2]);
const r2=Y.readRows([['이영희','2026-12-10 13:00~2026-12-10 18:00','관내',''],['박','2026년 12월 11일 9시 ~ 2026년 12월 11일 12시','관내',''],['최','2026-12-12 09:00','관내','']],{who:0,start:1,end:-1,kind:2,car:-1,hours:-1},{});
assert.deepStrictEqual(r2.trips.map(t=>t.long),[true,false,true]); assert.ok(r2.trips[2].note);   // 5시간·3시간·시각 모름
console.log('여비 점검 모두 통과');
