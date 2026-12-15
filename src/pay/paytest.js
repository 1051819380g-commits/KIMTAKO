// 고친 계산 함수를 원본 표·법령 예시값과 맞춰 보는 점검(node paytest.js)
const fs=require('fs'), vm=require('vm'), assert=require('assert');
const D=__dirname+'/';
const doc={ els:{}, getElementById(id){ return this.els[id]||null; }, querySelectorAll(){ return []; }, addEventListener(){} };
const ctx={ window:{ addEventListener(){} }, document:doc, console, localStorage:{getItem(){return null},setItem(){}} };
ctx.window.ratesConfig=JSON.parse(fs.readFileSync(D+'rates-config.json','utf8'));
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(D+'ganise-2026.js','utf8'),ctx);
vm.runInContext(fs.readFileSync(D+'ihaengnyul-table.js','utf8'),ctx);
let app=fs.readFileSync(D+'app.js','utf8');
app=app.slice(0, app.indexOf('    // 앱 실행'));   // 화면 초기화 전까지만
ctx.TK_GANISE=ctx.window.TK_GANISE; ctx.IHAENGNYUL_TABLE=ctx.window.IHAENGNYUL_TABLE; ctx.lookupIhaengnyul=ctx.window.lookupIhaengnyul;
vm.runInContext('var window=this.window;'+app+';this.F={lookupGanise,computeIncomeTax,getOvertimeHourlyRate,getOvertimeFixedDefault,getSilgwaAmount,getRetireAllowanceRate,jeonggeunEntryFactor,getServiceCapYears,getLumpTaxableRatio,getIhaengnyul};',ctx);
const F=ctx.F, set=(id,o)=>doc.els[id]=o;
// 1) 간이세액표: 원표 값(공제대상가족 1명) — 점검 보고서의 원표 값
[[2500000,1,35600],[3000000,1,74350],[4000000,1,195960],[5000000,1,335470],[1060000,1,1040],[700000,1,0],[10000000,1,1507400]].forEach(([w,f,v])=>assert.strictEqual(F.lookupGanise(w,f),v,'ganise '+w));
// 1천만 초과 산식: 1,200만·가족1 = 1,507,400 + (2,000,000×0.98×0.35) + 25,000 = 2,218,400
assert.strictEqual(F.lookupGanise(12000000,1),2218400);
// 비고4(11명 초과): 12명 = 11명 − (10명−11명)
// computeIncomeTax: 식대 20만 비과세, 자녀 공제
set('chkMeal',{checked:true}); set('valMeal',{value:'160000'}); set('numTaxKids',{value:'1'});
const t=F.computeIncomeTax('staff',2660000); // 과세 2,500,000 → 35,600 − 20,830 = 14,770
assert.strictEqual(t.incomeTax,14770); assert.strictEqual(t.localTax,1470);
// 명세서 재현: 총액 2,738,490 · 정액급식비 과세 · 그 밖의 비과세 30,000 · 가족 1명 · 100% → 2,708,490 줄 → 48,250 / 4,820
set('numTaxKids',{value:'0'}); set('chkMealTaxed',{checked:true}); set('valOtherNonTax',{value:'30000'}); set('numTaxFamily',{value:'1'}); set('selTaxRate',{value:'100'});
let u=F.computeIncomeTax('staff',2738490); assert.strictEqual(u.incomeTax,48250); assert.strictEqual(u.localTax,4820);
set('selTaxRate',{value:'80'}); u=F.computeIncomeTax('staff',2738490); assert.strictEqual(u.incomeTax,38600);
// 가족 칸 비우면 가족수당(배우자)으로 2명, 식대 비과세 → 2,578,490 줄 2명 31,000
set('chkMealTaxed',{checked:false}); set('valOtherNonTax',{value:'0'}); set('numTaxFamily',{value:''}); set('selTaxRate',{value:'100'}); set('chkFamilySpouse',{checked:true});
u=F.computeIncomeTax('staff',2738490); assert.strictEqual(u.incomeTax,31000);
set('chkFamilySpouse',{checked:false}); set('chkMeal',{checked:true});
// 2~4) 시간외: 9급 단가 10,949(지침 예시), 정액분 9급 109,490 / 8급 121,130 / 7급 123,680 / 6급 136,920 / 5급 160,530
assert.strictEqual(Math.floor(F.getOvertimeHourlyRate('staff','9',9999)),10949);
[['9',109490],['8',121130],['7',123680],['6',136920],['5',160530]].forEach(([g,v])=>assert.strictEqual(F.getOvertimeFixedDefault('staff',g,1),v,'fix '+g));
// 교원 기준호봉: 18호봉 12,795 / 21호봉 14,212 / 23호봉 15,257 (55%)
const TT=ctx.window.ratesConfig.TEACHER_BASE_PAY_TABLE;
assert.strictEqual(Math.floor(F.getOvertimeHourlyRate('teacher','9',TT[10-1])),12795);
assert.strictEqual(Math.floor(F.getOvertimeHourlyRate('teacher','9',TT[25-1])),14213); // 3,600,700×55%÷209×150%=14,213.3 (지침 9급 예시 10,949와 같은 셈법)
assert.strictEqual(Math.floor(F.getOvertimeHourlyRate('teacher','9',TT[35-1])),15257);
// 5) 실과 가산금
[[1,25000],[4,25000],[5,30000],[9,35000],[13,35000],[14,40000],[21,40000],[22,45000],[30,45000],[31,50000],[40,50000]].forEach(([h,v])=>assert.strictEqual(F.getSilgwaAmount(h),v));
// 10) 퇴직수당 1년 미만 0
assert.strictEqual(F.getRetireAllowanceRate(0.9),0); assert.strictEqual(F.getRetireAllowanceRate(1),0.065);
// 11) 정근수당 신규 임용 비례
set('chkMidEntry',{checked:true});
set('midEntryDate',{value:'2026-03-15'}); assert.strictEqual(F.jeonggeunEntryFactor(7),4/6); // 3.15~6.30: 3개월+17일 → 4
set('midEntryDate',{value:'2026-03-20'}); assert.strictEqual(F.jeonggeunEntryFactor(7),3/6); // 3개월+11일 → 3
set('midEntryDate',{value:'2026-09-01'}); assert.strictEqual(F.jeonggeunEntryFactor(1),4/6); assert.strictEqual(F.jeonggeunEntryFactor(7),0);
set('midEntryDate',{value:'2026-01-05'}); assert.strictEqual(F.jeonggeunEntryFactor(1),0);
set('chkMidEntry',{checked:false}); assert.strictEqual(F.jeonggeunEntryFactor(7),1);
// 8) 재직기간 상한
[['1990-03-01',33],['1997-03-01',34],['2000-06-01',35],['2005-03-01',36],['2018-03-01',36]].forEach(([h,v])=>{ set('pHireDate',{value:h}); assert.strictEqual(F.getServiceCapYears(),v,'cap '+h); });
// 9) 일시금 과세 비율: 1992.3.1.~2026.2.28. → 2002.1.1. 이후 비율
set('pHireDate',{value:'1992-03-01'}); set('pRetireDate',{value:'2026-02-28'}); const lr=F.getLumpTaxableRatio(); assert(lr.ratio>0.7&&lr.ratio<0.72, lr.ratio);
set('pHireDate',{value:'2005-03-01'}); assert.strictEqual(F.getLumpTaxableRatio().ratio,1);
// 12) 이행률 33년 초과는 33년 비율
assert.strictEqual(F.getIhaengnyul(20,15),F.getIhaengnyul(20,13));
console.log('모두 통과');
