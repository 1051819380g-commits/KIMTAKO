# -*- coding: utf-8 -*-
"""급여 시뮬레이터 엔진(src/pay/app.js·rates-config.json) 현행화 수정 — 2026-12-15 점검 결과 반영.
원본은 app.orig.js / rates-config.orig.json. 다시 돌리면 원본에서 새로 만든다."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'app.orig.js'), encoding='utf-8').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# 1) 근로소득세: 간이세액표(소득세법 시행령 별표2, 2026.2.27. 개정) 그대로 찾기
i = s.index('    function computeIncomeTax(type, totalPay) {')
j = s.index('    // ===== 월별 급여 계산 (직종별 분기) =====')
s = s[:i] + r'''    // 근로소득세: 근로소득 간이세액표(소득세법 시행령 별표2, 2026.2.27. 개정) 원표를 그대로 찾는다(ganise-2026.js).
    //   월급여 = 그달 급여 총액 − 비과세 식대(월 20만원 한도), 공제대상가족 = 본인+배우자+자녀+기타부양가족(가족수당 입력값).
    //   8~20세 자녀 공제(비고3), 11명 초과(비고4), 월 1,000만원 초과 산식(제6호 표 끝)도 표대로.
    function ganiseAt(vals, fam) {
      if (fam <= 11) return vals[fam - 1];
      return Math.max(vals[10] - (vals[9] - vals[10]) * (fam - 11), 0);
    }
    function lookupGanise(monthly, fam) {
      const T = window.TK_GANISE; if (!T) return 0;
      const k = monthly / 1000;
      if (k < T.rows[0][0]) return 0;
      if (monthly <= 10000000) {
        if (k >= T.lastHi) return ganiseAt(T.top, fam);
        let lo = 0, hi = T.rows.length - 1;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (T.rows[mid][0] <= k) lo = mid; else hi = mid - 1; }
        return ganiseAt(T.rows[lo].slice(1), fam);
      }
      const base = ganiseAt(T.top, fam), w = monthly;
      let add;
      if (w <= 14000000) add = (w - 10000000) * 0.98 * 0.35 + 25000;
      else if (w <= 28000000) add = 1397000 + (w - 14000000) * 0.98 * 0.38;
      else if (w <= 30000000) add = 6610600 + (w - 28000000) * 0.98 * 0.40;
      else if (w <= 45000000) add = 7394600 + (w - 30000000) * 0.40;
      else if (w <= 87000000) add = 13394600 + (w - 45000000) * 0.42;
      else add = 31034600 + (w - 87000000) * 0.45;
      return Math.floor((base + add) / 10) * 10;
    }
    function computeIncomeTax(type, totalPay) {
      const mealChk = document.getElementById('chkMeal');
      const mealVal = parseInt(document.getElementById('valMeal')?.value) || 0;
      const mealTaxed = document.getElementById('chkMealTaxed')?.checked ?? false; // 식사를 제공받으면 식대도 과세(시행령 제17조의2)
      const nonTaxableMeal = mealChk?.checked && !mealTaxed ? Math.min(mealVal, 200000) : 0;
      const otherNonTax = Math.max(parseInt(document.getElementById('valOtherNonTax')?.value) || 0, 0);
      const monthlyTaxable = Math.max(totalPay - nonTaxableMeal - otherNonTax, 0);
      const spouseChecked = document.getElementById('chkFamilySpouse')?.checked ?? false;
      const children = parseInt(document.getElementById('numFamilyChildren')?.value) || 0;
      const others = parseInt(document.getElementById('numFamilyOthers')?.value) || 0;
      const famInput = parseInt(document.getElementById('numTaxFamily')?.value);   // 비우면 가족수당 입력으로 셈
      const dependents = famInput >= 1 ? famInput : 1 + (spouseChecked ? 1 : 0) + children + others;
      const kids = Math.max(parseInt(document.getElementById('numTaxKids')?.value) || 0, 0); // 8세 이상 20세 이하 자녀
      let tax = lookupGanise(monthlyTaxable, dependents);
      if (kids > 0) tax -= kids === 1 ? 20830 : kids === 2 ? 45830 : 45830 + (kids - 2) * 33330;
      const rate = parseInt(document.getElementById('selTaxRate')?.value) || 100; // 원천징수 비율 80·100·120%(시행령 제194조①)
      const monthlyIncomeTax = Math.floor(Math.max(tax, 0) * rate / 100 / 10) * 10;
      const localTax = Math.floor(monthlyIncomeTax * 0.1 / 10) * 10; // 지방소득세 = 소득세의 10%, 10원 미만 버림
      return { incomeTax: monthlyIncomeTax, localTax };
    }

''' + s[j:]

# 2~4) 시간외근무수당: 기준호봉 봉급액(별표12) × 55%(8급 이하 60%) ÷ 209 × 150%, 정액분 = 10시간 × 단가(원 미만 버림)
r('''    function getOvertimeHourlyRate(type, grade, basePay) {
      const c = OVERTIME_RATE_CONFIG;
      const ratio = (type === 'staff' && grade === '9') ? c.staffGrade9Ratio : c.defaultRatio;
      return basePay * ratio / c.divisor * c.multiplier;
    }''', '''    // 시간외근무수당 단가(공무원수당 등에 관한 규정 제15조②·③, 별표12 — 2026.1.2. 개정):
    //   단가 = 기준호봉 봉급액 × 55%(별표3 적용 8급 이하는 60%) ÷ 209 × 150%
    //   기준호봉 = 일반직 해당 계급 10호봉 / 교원 19호봉 이하 18호봉, 20~29호봉 21호봉, 30호봉 이상 23호봉
    //   (OVERTIME_RATE_CONFIG.staffGrade9Ratio는 이름과 달리 8·9급 모두에 쓴다)
    function getOvertimeBaseSalary(type, grade, basePay) {
      if (type === 'teacher') {
        let h = TEACHER_BASE_PAY_TABLE.indexOf(basePay) + 1;
        if (!h) h = parseInt(document.getElementById('userHobong')?.value) || 10;
        const ref = h >= 30 ? 23 : (h >= 20 ? 21 : 18);
        return TEACHER_BASE_PAY_TABLE[ref - 1];
      }
      const row = BASE_PAY_TABLE[String(grade)];
      return row ? row[9] : basePay;
    }
    function getOvertimeHourlyRate(type, grade, basePay) {
      const c = OVERTIME_RATE_CONFIG;
      const ratio = (type === 'staff' && (String(grade) === '9' || String(grade) === '8')) ? c.staffGrade9Ratio : c.defaultRatio;
      return getOvertimeBaseSalary(type, grade, basePay) * ratio / c.divisor * c.multiplier;
    }
    // 시간외 정액분(10시간): 단가의 원 미만을 버린 뒤 10시간(지방공무원보수업무처리지침 제5장 예시: 6급 136,920원, 9급 10,949원)
    function getOvertimeFixedDefault(type, grade, basePay) {
      return Math.floor(getOvertimeHourlyRate(type, grade, basePay)) * 10;
    }''')
r('value="${allowanceDefaults.overtimeFixed}" oninput="calculate()">', 'value="${getOvertimeFixedDefault(type, grade, basePay)}" oninput="calculate()">', 2)
r('시간외근무수당(정액분 10시간, 수동입력)', '시간외근무수당 정액분 (10시간, 기준호봉 단가로 자동 — 고쳐 쓸 수 있음)', 2)

# 5) 실과담당교원 가산금(별표11 제2호다목5): 호봉별 25,000~50,000원, 기계·전자공고 해당자 +10,000원
r('''    function getOvertimeFixedDefault(''', '''    // 실과담당교원 가산금(공무원수당 등에 관한 규정 별표11 제2호다목5, 2026.9.29. 개정) — 호봉별 월 지급액
    function getSilgwaAmount(h) {
      return h >= 31 ? 50000 : h >= 22 ? 45000 : h >= 14 ? 40000 : h >= 9 ? 35000 : h >= 5 ? 30000 : 25000;
    }
    function getOvertimeFixedDefault(''')
r('> 실과담당교원수당 (교직수당가산금5, 기계·전자공업고 자격증 담당)</label>', '> 실과담당교원수당 (교직수당 가산금5, 호봉별 25,000~50,000원 — 기계·전자공고 해당자는 10,000원 더 넣으세요)</label>')
r('id="valSilgwa" class="allowance-input" value="${allowanceDefaults.silgwa}"', 'id="valSilgwa" class="allowance-input" value="${getSilgwaAmount(hobong)}"')

# 10) 퇴직수당: 재직 1년 미만은 지급 안 함(공무원연금법 제62조①)
r('''function getRetireAllowanceRate(years) {
  return''', '''function getRetireAllowanceRate(years) {
  if (years < 1) return 0; // 재직 1년 미만은 퇴직수당 없음(공무원연금법 제62조①, 사학연금법 준용)
  return''')

# 11) 정근수당 신규 임용 비례(공무원수당 등에 관한 규정 제7조②): 정근수당 × 실제 근무 개월 ÷ 6, 15일 이상은 1개월
r('''    function entryRatio(m, entryDay) {''', '''    // 정근수당 신규 임용 비례(공무원수당 등에 관한 규정 제7조②): 지급대상기간(1월분=전년 7.1.~12.31., 7월분=1.1.~6.30.) 중
    // 실제 근무한 개월 ÷ 6, 15일 이상은 1개월·15일 미만은 버림. 중도입사를 켰을 때만 줄인다(1개월 미만이면 0).
    function jeonggeunEntryFactor(m) {
      const el = document.getElementById('midEntryDate');
      if (!document.getElementById('chkMidEntry')?.checked || !el?.value) return 1;
      const E = new Date(el.value + 'T00:00:00'); if (isNaN(E)) return 1;
      const Y = E.getFullYear();
      let ps, pe;
      if (m === 7) { ps = new Date(Y, 0, 1); pe = new Date(Y, 5, 30); }
      else if (m === 1) { if (E.getMonth() === 0) return 0; ps = new Date(Y, 6, 1); pe = new Date(Y, 11, 31); }
      else return 1;
      let cur = E > ps ? E : ps;
      if (cur > pe) return 0;
      let months = 0;
      for (;;) { const nx = new Date(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()); if (nx - 86400000 > pe) break; months++; cur = nx; }
      const rest = Math.round((pe - cur) / 86400000) + 1;
      if (rest >= 15) months++;
      return Math.min(months, 6) / 6;
    }

    function entryRatio(m, entryDay) {''')
r('''        let jeonggeun = (m === 1 || m === 7) ? Math.floor(basePay * getJeonggeunRate(getAdjustedWorkYears())) : 0;''',
  '''        let jeonggeun = (m === 1 || m === 7) ? Math.floor(Math.floor(basePay * getJeonggeunRate(getAdjustedWorkYears())) * jeonggeunEntryFactor(m)) : 0;''')

# 교육공무직 연간표: 상여금·명절휴가비를 설정값에서(하드코딩 제거)
r('let bonus = (m === 1 || m === 8) ? 550000 : 0;', 'let bonus = (m === 1 || m === 8) ? Math.floor(BONUS_ANNUAL / 2) : 0;')
r('let holiday = (m === 2 || m === 9) ? 1072250 : 0;', 'let holiday = (m === 2 || m === 9) ? Math.floor(HOLIDAY_ANNUAL / 2) : 0;')

# 8) 연금 재직기간 상한: 2016.1.1. 전 재직기간에 따라 33·34·35·36년(공무원연금법 부칙<15523> 제24조, 사학연금 준용)
r('''    function getIhaengnyul(beforeYears, afterYears) {
      if (typeof window.lookupIhaengnyul !== 'function') return 100;''', '''    function getServiceCapYears() {
      const hire = document.getElementById('pHireDate')?.value;
      const pre = hire ? (calcYearsBetween(hire, '2016-01-01') || 0) : 0;
      return pre >= 21 ? 33 : pre >= 17 ? 34 : pre >= 15 ? 35 : 36;
    }
    // 과세 대상 퇴직연금일시금 비율(소득세법 시행령 제42조의2①2): 과세기준일(2002.1.1.) 이후 기여금 납입월수 ÷ 총 납입월수
    function getLumpTaxableRatio() {
      const hire = document.getElementById('pHireDate')?.value, ret = document.getElementById('pRetireDate')?.value;
      const tot = hire && ret ? monthsBetweenDates(hire, ret) : 0;
      if (!tot || tot <= 0) return { ratio: 1, after: 0, total: 0 };
      const after = hire >= '2002-01-01' ? tot : Math.max(monthsBetweenDates('2002-01-01', ret) || 0, 0);
      return { ratio: Math.min(after / tot, 1), after, total: tot };
    }

    function getIhaengnyul(beforeYears, afterYears) {
      if (typeof window.lookupIhaengnyul !== 'function') return 100;
      if (beforeYears + afterYears > 33) afterYears = Math.max(33 - beforeYears, 0); // 33년 초과 재직자는 33년 비율(시행령 부칙<29181> 제10조⑩ 단서)''')
r('      const cappedYears = Math.min(years, 36);', '      const cappedYears = Math.min(years, getServiceCapYears());')

# 9) 퇴직연금일시금 과세: 2002년 이후 기여월수 비율만
r('''        const taxBaseAmount = useLump ? retireAllowance + lump.lumpSum : retireAllowance;''',
  '''        const lr = getLumpTaxableRatio();
        const lumpTaxable = useLump ? Math.floor(lump.lumpSum * lr.ratio) : 0;
        const taxBaseAmount = useLump ? retireAllowance + lumpTaxable : retireAllowance;''')
r('''            ? `과세대상 퇴직급여 = 퇴직수당(${retireAllowance.toLocaleString()}원) + 퇴직연금일시금(${lump.lumpSum.toLocaleString()}원) = ${taxBaseAmount.toLocaleString()}원<br>`''',
  '''            ? `과세대상 퇴직급여 = 퇴직수당(${retireAllowance.toLocaleString()}원) + 퇴직연금일시금 중 과세분(${lump.lumpSum.toLocaleString()}원${lr.ratio < 1 ? ` × 2002년 이후 ${Math.round(lr.after)}개월 ÷ 전체 ${Math.round(lr.total)}개월` : ''} = ${lumpTaxable.toLocaleString()}원) = ${taxBaseAmount.toLocaleString()}원<br>`''')

r("{ name: '소득세 (근로소득세 근사 산정)', amount: taxResult.incomeTax }", "{ name: '소득세 (간이세액표)', amount: taxResult.incomeTax }")
open(os.path.join(D, 'app.js'), 'w', encoding='utf-8').write(s)

# 6·7) 설정: 적정임금 2027(최저임금 10,700원 × 118% × 209시간), 조리실무사 자격가산수당 제외
c = json.loads(open(os.path.join(D, 'rates-config.orig.json'), encoding='utf-8-sig').read())
c['ADEQUATE_WAGE_MONTHLY'] = 2638834
assert c['PUBLIC_JOBS']['조리실무사'].get('jagyeok') is True
c['PUBLIC_JOBS']['조리실무사']['jagyeok'] = False
json.dump(c, open(os.path.join(D, 'rates-config.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok', len(s))
