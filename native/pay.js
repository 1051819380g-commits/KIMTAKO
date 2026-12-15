/* ======================================================================
   급여 시뮬레이터 — 학교급여시뮬레이터(payroll-simulator-app) 계산 3탭을 도구로
   계산 코드는 원본 그대로(src/pay/app.js), 화면만 새로(parts/pay_markup.html·pay.css). make_pay.py로 만듦
   ====================================================================== */
(function(){
var CSS="/* 급여 시뮬레이터 꾸밈 — 모두 .tkpay 안에서만(체크리스트 화면의 같은 이름 클래스에 번지지 않게) */\n.tkpay{--primary:var(--accent);--primary-soft:var(--accent-soft);--tkp-r:12px}\n.tkpay .tkp-tabs{display:flex;gap:4px;background:var(--surface-3);border-radius:10px;padding:4px;margin:12px 0 16px;width:max-content;max-width:100%;overflow-x:auto}\n.tkpay .tab-button{font:inherit;font-size:14px;font-weight:600;border:0;background:none;color:var(--ink-2);padding:8px 16px;border-radius:7px;cursor:pointer;white-space:nowrap}\n.tkpay .tab-button:hover{color:var(--ink)}\n.tkpay .tab-button.active{background:var(--surface);color:var(--accent-ink);box-shadow:0 1px 3px rgba(20,30,50,.12)}\n.tkpay .tab-content{display:none}\n.tkpay .tab-content.active{display:block;animation:tkpin .22s ease}\n@keyframes tkpin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@media (prefers-reduced-motion:reduce){.tkpay .tab-content.active{animation:none}}\n\n.tkpay .tkp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(340px,440px);gap:18px;align-items:start}\n.tkpay .tkp-out{position:sticky;top:calc(var(--hdr,0px) + 14px)}\n.tkpay .tkp-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:0 14px;align-items:start}\n.tkpay .cv-q{margin:0 0 12px}\n.tkpay .cv-q h4{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.tkpay .cv-q h4 small{font-size:12.5px;font-weight:400;color:var(--muted)}\n.tkpay .status-badge{font-size:12px;font-weight:700;background:var(--accent-soft);color:var(--accent-ink);padding:2px 10px;border-radius:999px}\n.tkpay .tkp-add{margin-left:auto;font-size:12.5px;padding:4px 10px}\n.tkpay .tkp-hint{font-size:12.5px;color:var(--muted);line-height:1.55;margin:6px 0 0}\n.tkpay .tkp-lead{font-size:13.5px;color:var(--ink-2);margin:0 0 12px}\n.tkpay .tkp-h{font-size:15px;font-weight:700;margin:20px 0 8px}\n\n.tkpay .job-type-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:4px 0 6px}\n.tkpay .job-type-btn{font:inherit;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:var(--surface-2);padding:10px 13px;cursor:pointer;color:var(--ink)}\n.tkpay .job-type-btn b{display:block;font-size:15px}\n.tkpay .job-type-btn small{display:block;color:var(--muted);font-size:12px;line-height:1.4;margin-top:2px}\n.tkpay .job-type-btn:hover{border-color:var(--accent-line)}\n.tkpay .job-type-btn.active{border-color:var(--accent);background:var(--accent-soft)}\n\n.tkpay .form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}\n.tkpay .form-group{margin:10px 0 0;min-width:0}\n.tkpay .form-group>label,.tkpay .form-group label[for]{display:block;font-size:13px;font-weight:600;color:var(--ink-2);margin:0 0 5px}\n.tkpay .form-control{font:inherit;font-size:14px;width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--line-strong);border-radius:9px;background:var(--surface);color:var(--ink)}\n.tkpay .form-control:focus,.tkpay .allowance-input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}\n.tkpay .form-control:disabled{opacity:.6}\n.tkpay .tkp-ro,.tkpay .form-control[readonly]{background:var(--surface-3);color:var(--ink-2)}\n.tkpay .tkp-narrow{width:110px}\n.tkpay .tkp-dates{display:flex;gap:6px;align-items:center}\n.tkpay .tkp-dates .form-control{flex:1;min-width:0}\n.tkpay .tkp-dates span{color:var(--muted)}\n.tkpay .tkp-inl{display:flex;gap:8px;flex-wrap:wrap}\n.tkpay .tkp-inl .form-control{flex:1;min-width:140px}\n.tkpay .tkp-chk{display:flex!important;gap:7px;align-items:flex-start;font-size:13px!important;font-weight:400!important;color:var(--ink-2);margin:8px 0 0!important;line-height:1.45;cursor:pointer}\n.tkpay .tkp-chk input{margin-top:2px;flex:none}\n.tkpay .tkp-primary{background:var(--accent);color:#fff;border-color:var(--accent);margin-top:10px}\n.tkpay .tkp-sum{font-size:12.5px;color:var(--accent-ink);font-weight:600;margin-top:8px}\n.tkpay .tkp-warn{background:var(--warn-bg);color:var(--warn);border-radius:var(--tkp-r);padding:12px 14px;font-size:13.5px;margin:0 0 12px}\n\n.tkpay .allowance-group{display:grid;gap:2px}\n.tkpay .allowance-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:7px 2px;border-bottom:1px solid var(--line)}\n.tkpay .allowance-group>.allowance-row:last-child{border-bottom:0}\n.tkpay .allowance-label{flex:1 1 200px;min-width:0;display:flex;gap:7px;align-items:flex-start;font-size:13.5px;color:var(--ink);line-height:1.45;cursor:pointer}\n.tkpay .allowance-label input{margin-top:3px;flex:none}\n.tkpay .allowance-input-wrap{display:flex;align-items:center;gap:4px;font-size:13px;color:var(--muted);flex:none}\n.tkpay .allowance-input{font:inherit;font-size:14px;width:120px;text-align:right;padding:6px 8px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--ink)}\n.tkpay .allowance-input[readonly]{background:var(--surface-3)}\n.tkpay .family-box{margin:4px 0 0 22px;padding:9px 11px;background:var(--accent-soft);border-radius:9px;font-size:12.5px;display:flex;flex-direction:column;gap:6px;flex-basis:100%}\n.tkpay .custom-deduct-row{display:flex;gap:6px;align-items:center;padding:6px 0}\n.tkpay .custom-deduct-row input{font:inherit;font-size:13.5px;padding:6px 8px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--ink)}\n\n.tkpay .stub-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;border-top:4px solid var(--accent)}\n.tkpay .stub-title{font-size:17px;font-weight:800;letter-spacing:.02em}\n.tkpay .stub-info-grid{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:var(--muted);margin:6px 0 0}\n.tkpay .stub-info-grid span{color:var(--ink);font-weight:600;margin-left:4px}\n.tkpay .net-pay-card{display:flex;align-items:baseline;justify-content:space-between;gap:10px;background:var(--accent-soft);border-radius:12px;padding:12px 14px;margin:12px 0}\n.tkpay .net-pay-card span{font-size:13px;font-weight:700;color:var(--accent-ink)}\n.tkpay .net-pay-card .value{font-size:24px;font-weight:800;color:var(--accent-ink)}\n.tkpay .tables-container{display:grid;gap:10px}\n.tkpay .stub-table{border:1px solid var(--line);border-radius:10px;overflow:hidden}\n.tkpay .stub-table table{width:100%;border-collapse:collapse;font-size:13px}\n.tkpay .stub-table th{background:var(--surface-3);color:var(--ink-2);font-weight:700;text-align:left;padding:7px 10px}\n.tkpay .stub-table td{padding:6px 10px;border-top:1px solid var(--line)}\n.tkpay .stub-table td.amount{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}\n.tkpay .stub-table tr.total-row{background:var(--surface-2);font-weight:700}\n\n.tkpay .tkp-result{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin:4px 0 12px}\n.tkpay .tkp-rh{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}\n.tkpay .tkp-rh h4{font-size:16px;font-weight:700;margin:0}\n.tkpay .tkp-rh h4 small{font-size:12.5px;font-weight:400;color:var(--muted)}\n.tkpay .severance-card{background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px}\n.tkpay .severance-card .label{font-size:12.5px;color:var(--muted);font-weight:600}\n.tkpay .severance-card .value{font-size:19px;font-weight:800;color:var(--ink);line-height:1.4;margin-top:2px;font-variant-numeric:tabular-nums}\n.tkpay .tkp-sev{margin:12px 0}\n.tkpay .tkp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0}\n.tkpay .horizontal-payroll-wrapper{overflow-x:auto;border:1px solid var(--line);border-radius:10px}\n.tkpay .horizontal-payroll-table{width:100%;border-collapse:collapse;font-size:12.5px;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}\n.tkpay .horizontal-payroll-table th,.tkpay .horizontal-payroll-table td{padding:7px 10px;border:1px solid var(--line)}\n.tkpay .horizontal-payroll-table th{background:var(--surface-3);color:var(--ink-2);font-weight:700;text-align:center;position:sticky;top:0}\n.tkpay .horizontal-payroll-table td.item-header{text-align:left;font-weight:700;background:var(--surface-2);position:sticky;left:0}\n.tkpay .horizontal-payroll-table tr.highlight-row{background:var(--accent-soft);font-weight:700}\n.tkpay .horizontal-payroll-table tr.total-row{background:var(--surface-3);font-weight:800}\n.tkpay .tkp-lim{margin-top:16px;border-top:1px solid var(--line);padding-top:10px;font-size:13px;color:var(--ink-2);line-height:1.6}\n.tkpay .tkp-lim summary{cursor:pointer;font-weight:700;color:var(--warn)}\n.tkpay .tkp-lim p{margin:8px 0 0}\n\n@media (max-width:1100px){ .tkpay .tkp-grid{grid-template-columns:1fr} .tkpay .tkp-out{position:static;order:-1} }\n@media (max-width:560px){ .tkpay .tkp-tabs{width:100%;box-sizing:border-box} .tkpay .tab-button{flex:1;padding:8px 4px;font-size:13.5px} .tkpay .tkp-dates{flex-wrap:wrap} .tkpay .allowance-input{width:100px} .tkpay .net-pay-card .value{font-size:20px} }\n";
var HTML="<!-- 급여 시뮬레이터 화면(도구 모음 방식). 원본 입력 칸의 id·name·value·이벤트는 그대로 두고 짜임과 문구만 바꿈.\n     on*=\"함수(\" 는 make_pay.py가 on*=\"TKPAYF.함수(\" 로 바꾼다. -->\n<div class=\"cv-hero\">\n  <div>\n    <p>사무직원·교원·교육공무직의 한 달 급여명세, 1년 급여대장, 퇴직급여를 미리 계산해요. 세 화면은 입력값을 서로 이어 받아요.</p>\n  </div>\n</div>\n<div class=\"tkp-tabs\" role=\"tablist\">\n  <button type=\"button\" class=\"tab-button active\" data-tab=\"monthlyTab\" role=\"tab\">한 달 급여명세</button>\n  <button type=\"button\" class=\"tab-button\" data-tab=\"yearlyTab\" role=\"tab\">1년 급여대장</button>\n  <button type=\"button\" class=\"tab-button\" data-tab=\"pensionTab\" role=\"tab\">퇴직급여</button>\n</div>\n\n<!-- 한 달 급여명세 -->\n<div id=\"monthlyTab\" class=\"tab-content active\">\n  <div class=\"tkp-grid\">\n    <div class=\"tkp-in\">\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">1</span>누구의 급여인가요? <span class=\"status-badge\" id=\"badgeDisplay\">사무직원</span></h4>\n        <input type=\"hidden\" id=\"empType\" value=\"staff\">\n        <div class=\"job-type-tabs\">\n          <button type=\"button\" class=\"job-type-btn active\" data-type=\"staff\" onclick=\"TKPAYF.selectEmpType('staff')\"><b>사무직원</b><small>일반직 봉급표 9~5급 · 사학연금</small></button>\n          <button type=\"button\" class=\"job-type-btn\" data-type=\"teacher\" onclick=\"TKPAYF.selectEmpType('teacher')\"><b>교원</b><small>교원 봉급표 1~40호봉 · 사학연금</small></button>\n          <button type=\"button\" class=\"job-type-btn\" data-type=\"public\" onclick=\"TKPAYF.selectEmpType('public')\"><b>교육공무직</b><small>직종별 기본급 · 국민연금</small></button>\n        </div>\n        <div id=\"jobTitleSection\" class=\"form-group\" style=\"display:none;\">\n          <label for=\"jobTitle\">세부 직종</label>\n          <select id=\"jobTitle\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\"></select>\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">2</span>직급·호봉과 근속</h4>\n        <div id=\"hobongSection\" class=\"form-row\">\n          <div class=\"form-group\" id=\"gradeGroup\">\n            <label for=\"userGrade\">직급</label>\n            <select id=\"userGrade\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\">\n              <option value=\"9\" selected>9급 (서기보)</option>\n              <option value=\"8\">8급 (서기)</option>\n              <option value=\"7\">7급 (주무관)</option>\n              <option value=\"6\">6급 (주사보)</option>\n              <option value=\"5\">5급 (주사)</option>\n            </select>\n          </div>\n          <div class=\"form-group\" id=\"hobongGroup\">\n            <label for=\"userHobong\">호봉</label>\n            <select id=\"userHobong\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\"></select>\n          </div>\n        </div>\n        <div class=\"form-group\">\n          <label>입사일 ~ 근속연수 기준일</label>\n          <div class=\"tkp-dates\">\n            <input type=\"date\" id=\"hireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onWorkYearsDateChange()\">\n            <span>~</span>\n            <input type=\"date\" id=\"tenureAsOfDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onWorkYearsDateChange()\" disabled>\n          </div>\n          <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkRetireScheduled\" onchange=\"TKPAYF.toggleRetireScheduled('tab1')\"> 퇴사 예정이거나 계약 종료일이 정해졌어요 (체크하면 기준일을 직접 넣어요. 안 하면 오늘 기준)</label>\n        </div>\n        <div class=\"allowance-row\">\n          <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkMilitary\" onchange=\"TKPAYF.toggleMilitary('tab1')\"> 군 복무 경력 가산</label>\n          <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"militaryMonths\" class=\"allowance-input\" value=\"24\" min=\"0\" step=\"1\" oninput=\"TKPAYF.onMilitaryMonthsChange('tab1')\" disabled> 개월</div>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"workYears\">근속연수 (년, 자동 계산)</label>\n          <input type=\"number\" id=\"workYears\" class=\"form-control tkp-ro\" value=\"3\" readonly>\n          <p class=\"tkp-hint\">호봉·정근수당 등에 써요. 군 경력 가산을 켜면 함께 더해요. 퇴직금·퇴직급여에는 군 경력 가산을 넣지 않아요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkBosuWolaek\" onchange=\"TKPAYF.toggleBosuWolaek()\"> 4대보험 보수월액을 직접 넣어요 (안 하면 그달 급여 총액으로 계산)</label>\n          <input type=\"number\" id=\"valBosuWolaek\" class=\"form-control\" value=\"0\" min=\"0\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\" disabled placeholder=\"보수월액(원)\">\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">3</span>받는 수당</h4>\n        <p class=\"tkp-hint\">체크한 수당만 급여명세에 들어가요. 금액은 직접 고쳐 쓸 수 있어요.</p>\n        <div class=\"allowance-group\" id=\"allowanceContainer\"></div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">4</span>세금·공제 <button type=\"button\" class=\"btn tkp-add\" onclick=\"TKPAYF.addCustomDeduct()\">+ 공제 항목 추가</button></h4>\n        <div class=\"allowance-group\">\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\" for=\"numTaxFamily\">소득세: 공제대상가족 수 (본인 포함, NEIS 원천징수 신고 기준 — 비우면 가족수당 입력으로 셈)</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"numTaxFamily\" class=\"allowance-input\" placeholder=\"자동\" min=\"1\" step=\"1\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 명</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkMealTaxed\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 소득세: 정액급식비를 과세로 셈 (학교에서 식사를 제공받아 식대 비과세가 안 되는 경우)</label>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\" for=\"valOtherNonTax\">소득세: 그 밖의 비과세 금액 (명세서에서 과세에서 빠지는 다른 수당)</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valOtherNonTax\" class=\"allowance-input\" value=\"0\" min=\"0\" step=\"1000\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 원</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\" for=\"selTaxRate\">소득세: 원천징수 비율 (본인이 NEIS에서 고른 값)</label>\n            <div class=\"allowance-input-wrap\"><select id=\"selTaxRate\" class=\"allowance-input\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"><option value=\"80\">80%</option><option value=\"100\" selected>100%</option><option value=\"120\">120%</option></select></div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\" for=\"numTaxKids\">소득세: 8세 이상 20세 이하 자녀 수 (간이세액표 자녀 공제)</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"numTaxKids\" class=\"allowance-input\" value=\"0\" min=\"0\" step=\"1\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 명</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkGongjehoe\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 교직원공제회비</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valGongjehoe\" class=\"allowance-input\" value=\"0\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 원</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkSikdae\" checked onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 식대 공제</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valSikdae\" class=\"allowance-input\" value=\"78600\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 원</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkMilitaryRetroPension\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 사학연금 군 복무기간 소급 (2번의 군 경력 개월 수를 씀)</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valMilitaryRetroPension\" class=\"allowance-input\" value=\"0\" readonly> 원</div>\n          </div>\n          <div id=\"customDeductContainer\"></div>\n        </div>\n        <p class=\"tkp-hint\">소득세는 근로소득 간이세액표(2026.2.27. 개정)를 그대로 찾아요. 공제대상가족 수는 본인에 3번 가족수당의 배우자·자녀·기타 부양가족을 더해 셈해요.</p>\n      </section>\n    </div>\n\n    <aside class=\"tkp-out\">\n      <div class=\"stub-card\">\n        <div class=\"stub-header\">\n          <div class=\"stub-title\">급여 지급 내역서</div>\n          <div class=\"stub-info-grid\">\n            <div>신분 <span id=\"stubEmpTypeText\">사무직원 (사학연금)</span></div>\n            <div>직급·호봉·직종 <span id=\"stubGradeHobong\">9급 10호봉</span></div>\n          </div>\n        </div>\n        <div class=\"net-pay-card\">\n          <span>예상 실수령액</span>\n          <div class=\"value\" id=\"netPay\">0 원</div>\n        </div>\n        <div class=\"tables-container\">\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">지급</th></tr></thead><tbody id=\"payList\"></tbody></table></div>\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">세금</th></tr></thead><tbody id=\"taxList\"></tbody></table></div>\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">공제</th></tr></thead><tbody id=\"deductList\"></tbody></table></div>\n        </div>\n      </div>\n    </aside>\n  </div>\n</div>\n\n<!-- 1년 급여대장 -->\n<div id=\"yearlyTab\" class=\"tab-content\">\n  <p class=\"tkp-hint tkp-lead\">한 달 급여명세의 신분·호봉·수당·공제를 그대로 받아 1월~12월로 펼쳐요. 여기서 바꾼 값도 한 달 급여명세에 이어져요.</p>\n  <div class=\"tkp-cols\">\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">1</span>신분과 호봉</h4>\n      <div class=\"job-type-tabs\">\n        <button type=\"button\" class=\"job-type-btn active\" data-type=\"staff\" onclick=\"TKPAYF.selectEmpType('staff')\"><b>사무직원</b></button>\n        <button type=\"button\" class=\"job-type-btn\" data-type=\"teacher\" onclick=\"TKPAYF.selectEmpType('teacher')\"><b>교원</b></button>\n        <button type=\"button\" class=\"job-type-btn\" data-type=\"public\" onclick=\"TKPAYF.selectEmpType('public')\"><b>교육공무직</b></button>\n      </div>\n      <div class=\"form-group\" id=\"yJobTitleGroup\" style=\"display:none;\">\n        <label>세부 직종</label>\n        <select id=\"yJobTitle\" class=\"form-control\" onchange=\"TKPAYF.syncJobTitleFromYearly()\"></select>\n      </div>\n      <div class=\"form-row\">\n        <div class=\"form-group\" id=\"yHobongGroup\">\n          <label>1월 기준 호봉</label>\n          <select id=\"yStartHobong\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n        </div>\n        <div class=\"form-group\" id=\"yPromoteGroup\">\n          <label>승급월</label>\n          <select id=\"yPromoteMonth\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n        </div>\n        <div class=\"form-group\" id=\"yGeunsokPromoteGroup\" style=\"display:none;\">\n          <label>근속수당 재산정월</label>\n          <select id=\"yGeunsokPromoteMonth\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n          <p class=\"tkp-hint\">교육공무직은 호봉 대신 근속 1년마다 근속수당이 오르는 방식이에요. 보통 3월(회계연도 시작)에 다시 매겨요.</p>\n        </div>\n        <div class=\"form-group\" id=\"yLeaveGroup\">\n          <label id=\"yLeaveLabel\">미사용 연가일수 (12월 정산, 20일 상한)</label>\n          <input type=\"number\" id=\"unusedLeaveDays\" class=\"form-control\" value=\"5\" min=\"0\" max=\"20\" oninput=\"TKPAYF.calcYearly()\">\n        </div>\n      </div>\n    </section>\n\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">2</span>근속</h4>\n      <div class=\"form-group\">\n        <label>입사일 ~ 근속연수 기준일</label>\n        <div class=\"tkp-dates\">\n          <input type=\"date\" id=\"yHireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.syncTenureDatesFromYearly()\">\n          <span>~</span>\n          <input type=\"date\" id=\"yTenureAsOfDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.syncTenureDatesFromYearly()\" disabled>\n        </div>\n        <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"yChkRetireScheduled\" onchange=\"TKPAYF.toggleRetireScheduled('tab2')\"> 퇴사 예정이거나 계약 종료일이 정해졌어요</label>\n      </div>\n      <div class=\"allowance-row\">\n        <label class=\"allowance-label\"><input type=\"checkbox\" id=\"yChkMilitary\" onchange=\"TKPAYF.toggleMilitary('tab2')\"> 군 복무 경력 가산</label>\n        <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"yMilitaryMonths\" class=\"allowance-input\" value=\"24\" min=\"0\" step=\"1\" oninput=\"TKPAYF.onMilitaryMonthsChange('tab2')\" disabled> 개월</div>\n      </div>\n      <div class=\"form-group\">\n        <label for=\"yWorkYears\">근속연수 (년, 자동 계산)</label>\n        <input type=\"number\" id=\"yWorkYears\" class=\"form-control tkp-ro\" value=\"3\" readonly>\n      </div>\n    </section>\n\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">3</span>보는 방식</h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkSchoolYear\" checked onchange=\"TKPAYF.calcYearly()\"> 학사연도(3월~다음 해 2월) 순서로 보기</label>\n      <p class=\"tkp-hint\">끄면 1월~12월 순서예요. 계산 결과는 같고 칸 순서만 바뀌어요.</p>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkMidEntry\" onchange=\"TKPAYF.toggleMidEntry()\"> 중도 입사 (입사한 달은 날짜로 나누고, 그 전 달은 0원)</label>\n      <div class=\"form-group\" id=\"midEntryDateGroup\" style=\"display:none;\">\n        <input type=\"date\" id=\"midEntryDate\" class=\"form-control\" value=\"2026-03-15\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.calcYearly()\">\n      </div>\n    </section>\n\n    <section class=\"cv-q\" id=\"advancedTenureGroup\">\n      <h4><span class=\"qn\">4</span>휴직·직위해제·징계 <small>사무직원·교원만</small></h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkAdvancedTenure\" onchange=\"TKPAYF.toggleAdvancedTenure()\"> 이 기간을 반영해요 (해당 달 봉급·수당을 지급률대로 줄임)</label>\n      <div id=\"advancedTenureWrap\" style=\"display:none;\">\n        <p class=\"tkp-hint\">봉급·정근수당·정근수당 가산금·가족수당·정액급식비·직급보조비·명절휴가비 등을 유형별 지급률로 줄이거나 안 줘요. 경과 1년 이하·1~2년·2년 초과에 따라 지급률이 달라져요. 공무상 질병·부상 휴직, 육아휴직 첫 1년처럼 근무연수에 넣는 사유는 빼지 않아요. 실제 규정은 처분 종류·기간별로 더 잘게 나뉘어 있어서 이 기능은 대표 지급률로 줄인 어림값이에요.</p>\n        <div id=\"tenureExclusionList\"></div>\n        <button type=\"button\" class=\"btn tkp-add\" onclick=\"TKPAYF.addTenureExclusion()\">+ 기간 추가</button>\n        <div id=\"tenureAdjustSummary\" class=\"tkp-sum\"></div>\n      </div>\n    </section>\n  </div>\n\n  <section class=\"tkp-result\">\n    <div class=\"tkp-rh\">\n      <h4>1월~12월 급여대장 <small>체크한 수당만</small></h4>\n      <button type=\"button\" class=\"btn\" onclick=\"TKPAYF.exportYearlyCsv()\">CSV로 받기</button>\n    </div>\n    <div class=\"severance-card tkp-sev\">\n      <div class=\"label\" id=\"severanceLabel\">정밀 산정 퇴직금 (직전 3개월 평균임금 기준)</div>\n      <div class=\"value\" id=\"estimatedSeverance\">0 원</div>\n    </div>\n    <div class=\"horizontal-payroll-wrapper\">\n      <table class=\"horizontal-payroll-table\">\n        <thead>\n          <tr id=\"yTableHeader\">\n            <th>항목 / 월</th>\n            <th>1월</th><th>2월</th><th>3월</th><th>4월</th><th>5월</th><th>6월</th>\n            <th>7월</th><th>8월</th><th>9월</th><th>10월</th><th>11월</th><th>12월</th>\n            <th>연간 합계</th>\n          </tr>\n        </thead>\n        <tbody id=\"yTableBody\"></tbody>\n      </table>\n    </div>\n  </section>\n</div>\n\n<!-- 퇴직급여 -->\n<div id=\"pensionTab\" class=\"tab-content\">\n  <p class=\"tkp-hint tkp-lead\">공무원연금·사학연금 산식으로 퇴직연금·퇴직연금일시금·퇴직수당과 퇴직소득세를 어림해요. 지금 신분: <b id=\"pEmpTypeLabel\">사무직원</b></p>\n  <div id=\"pensionPublicNotice\" class=\"tkp-warn\" style=\"display:none;\">\n    교육공무직은 국민연금 대상이라 이 계산(공무원연금·사학연금)을 쓰지 않아요. 예상 연금액은 국민연금공단 '내 연금 알아보기' 모의계산을 이용하세요.\n  </div>\n  <div id=\"pensionInputsWrap\">\n    <div class=\"tkp-cols\">\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">1</span>재직기간</h4>\n        <div class=\"form-group\">\n          <label>입사일 ~ 예상 퇴직일</label>\n          <div class=\"tkp-dates\">\n            <input type=\"date\" id=\"pHireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onPensionDateChange()\">\n            <span>~</span>\n            <input type=\"date\" id=\"pRetireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onPensionDateChange()\">\n          </div>\n          <p class=\"tkp-hint\">퇴직일은 앞으로의 날짜로 자유롭게 넣어 보세요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pServiceYears\">재직연수 (년, 자동 계산)</label>\n          <input type=\"number\" id=\"pServiceYears\" class=\"form-control tkp-ro\" value=\"30\" readonly>\n          <p class=\"tkp-hint\">퇴직급여는 실제 재직기간 기준이라 군 경력 가산을 넣지 않아요(사학연금 군 복무기간 소급을 켠 경우만 더해요).</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pAccrualRate\">적용 지급률 (1·2·3기간 자동)</label>\n          <input type=\"text\" id=\"pAccrualRate\" class=\"form-control tkp-ro\" value=\"\" readonly>\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">2</span>평균기준소득월액</h4>\n        <div class=\"form-group\">\n          <label for=\"pAvgIncome\">평균기준소득월액 (원)</label>\n          <div class=\"tkp-inl\">\n            <input type=\"number\" id=\"pAvgIncome\" class=\"form-control\" value=\"0\" oninput=\"TKPAYF.calcPension()\">\n            <button type=\"button\" class=\"btn\" onclick=\"TKPAYF.loadCurrentIncomeToPension()\">지금 급여로 채우기</button>\n          </div>\n          <p class=\"tkp-hint\">재직기간 전체 평균이 맞아요. 모르면 지금 급여로 채운 값을 어림값으로 써요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pInflationRate\">물가상승률 가정 (연 %)</label>\n          <input type=\"number\" id=\"pInflationRate\" class=\"form-control tkp-narrow\" value=\"2.3\" step=\"0.1\">\n        </div>\n        <div id=\"pPromotionWrap\" class=\"form-row\" style=\"display:none;\">\n          <div class=\"form-group\">\n            <label for=\"pPromotionDate\">예상 진급일 (비우면 호봉 승급만)</label>\n            <input type=\"date\" id=\"pPromotionDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this)\">\n          </div>\n          <div class=\"form-group\">\n            <label for=\"pPromotionGrade\">진급 후 직급</label>\n            <select id=\"pPromotionGrade\" class=\"form-control\">\n              <option value=\"8\">8급 (서기)</option>\n              <option value=\"7\">7급 (주무관)</option>\n              <option value=\"6\">6급 (주사보)</option>\n              <option value=\"5\">5급 (주사)</option>\n            </select>\n          </div>\n        </div>\n        <button type=\"button\" class=\"btn tkp-primary\" onclick=\"TKPAYF.loadInflationAdjustedIncomeToPension()\">물가상승률 반영해 다시 계산</button>\n      </section>\n    </div>\n\n    <section class=\"tkp-result\">\n      <div id=\"pensionOutputsWrap\" class=\"tkp-tiles\">\n        <div class=\"severance-card\"><div class=\"label\">예상 월 연금액 (퇴직연금)</div><div class=\"value\" id=\"pMonthlyPension\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직연금일시금 (연금 대신 일시금)</div><div class=\"value\" id=\"pLumpSumPension\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직수당 (세전)</div><div class=\"value\" id=\"pRetireAllowance\">0 원</div></div>\n      </div>\n      <div id=\"pensionEligibilityNote\" class=\"tkp-hint\"></div>\n\n      <h4 class=\"tkp-h\">퇴직소득세와 세후 실수령액</h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkLumpSumChoice\" onchange=\"TKPAYF.calcPension()\"> 매월 연금 대신 퇴직연금일시금으로 받을 예정이에요 (퇴직수당+일시금을 합쳐 세금 계산)</label>\n      <div id=\"pensionTaxOutputsWrap\" class=\"tkp-tiles\">\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직소득세 (지방소득세 포함)</div><div class=\"value\" id=\"pRetireTax\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">세후 실수령액</div><div class=\"value\" id=\"pRetireNet\">0 원</div></div>\n      </div>\n      <div id=\"pensionTaxDetail\" class=\"tkp-hint\"></div>\n\n      <details class=\"tkp-lim\">\n        <summary>이 계산의 한계 (꼭 읽어 주세요)</summary>\n        <p>재직기간을 1기간(~2009년, 20년까지 매년 2.5%p·이후 매년 2%p, 33년 76%), 2기간(2010~2015년, 평균기준소득월액×이행률×1.9%×재직연수), 3기간(2016년~, 평균기준소득월액×이행률×연도별 지급률 2016년 1.878%→2035년 1.7%)으로 나눠 각각 계산하고 더해요. 이행률(공무원연금법 시행령 부칙 제10조 별표)도 넣었어요.</p>\n        <p>재직기간 전체를 평균기준소득월액 하나로 봐요. '물가상승률 반영' 단추로 물가만큼은 시기별로 보정하지만 호봉 승급·진급에 따른 소득 변화, 1기간의 평균보수월액, 2016년 이후 소득재분배 조정은 넣지 않았어요. 실제 금액과 다를 수 있는 참고용 어림값이에요.</p>\n        <p>퇴직연금일시금은 더 거친 어림값이에요. 같은 직역연금 체계를 따르는 별정우체국연금관리단의 공개 안내 산식을 빌려 썼어요.</p>\n        <p>퇴직소득세는 국세청 「2026년 귀속 퇴직소득 세액계산 프로그램(상반기용)」 산식이에요. 2026.1.1.~6.30. 퇴직 기준이라 그 뒤 퇴직은 다를 수 있어요. 기본은 '예상 퇴직수당'에만 매겨요(매월 연금은 연금소득세라 따로예요). 재직 20년이 넘으면 근속연수공제가 커서 세금이 0원으로 나오는 경우가 많아요. 잘못된 결과가 아니에요.</p>\n        <p>정확한 금액은 공무원연금공단(1588-4321)이나 사립학교교직원연금공단 모의계산으로 확인하세요.</p>\n      </details>\n    </section>\n  </div>\n</div>\n";
function engine(){
window.ratesConfig={"RATE_HAKGYO_PENSION": 0.09, "RATE_NATIONAL_PENSION": 0.0475, "RATE_HEALTH": 0.03595, "RATE_LONGTERM_OF_HEALTH": 0.1314, "RATE_EMPLOYMENT_INS": 0.009, "JIKGEUP_PAY_TABLE": {"9": 175000, "8": 175000, "7": 180000, "6": 185000, "5": 250000}, "JEONGGEUN_RATE_TABLE": [{"maxYears": 2, "rate": 0.1}, {"maxYears": 3, "rate": 0.2}, {"maxYears": 4, "rate": 0.2}, {"maxYears": 5, "rate": 0.2}, {"maxYears": 6, "rate": 0.25}, {"maxYears": 7, "rate": 0.3}, {"maxYears": 8, "rate": 0.35}, {"maxYears": 9, "rate": 0.4}, {"maxYears": 10, "rate": 0.45}, {"maxYears": null, "rate": 0.5}], "JEONGGEUN_ADD_PAY_TABLE": [{"maxYears": 5, "base": 30000}, {"maxYears": 10, "base": 50000}, {"maxYears": 15, "base": 60000}, {"maxYears": 20, "base": 80000}, {"maxYears": null, "base": 100000}], "JEONGGEUN_ADD_PAY_EXTRA": {"from20": 10000, "from25": 30000}, "OVERTIME_RATE_CONFIG": {"staffGrade9Ratio": 0.6, "defaultRatio": 0.55, "divisor": 209, "multiplier": 1.5}, "PUBLIC_GEUNSOK_CONFIG": {"perYear": 41000, "capYears": 24}, "PUBLIC_BASE_PAY": {"type1": 2344500, "type2": 2144500}, "PUBLIC_BONUS_HOLIDAY": {"bonusAnnual": 1100000, "holidayAnnual": 2144500}, "RETIRE_ALLOWANCE_RATE_TABLE": [{"maxYears": 5, "rate": 0.065}, {"maxYears": 10, "rate": 0.2275}, {"maxYears": 15, "rate": 0.2925}, {"maxYears": 20, "rate": 0.325}, {"maxYears": null, "rate": 0.39}], "RETIRE_ALLOWANCE_CAP_YEARS": 33, "GONJEONG_BANDS": [{"under": 2, "amount": 382000}, {"under": 4, "amount": 846000}, {"under": 6, "amount": 1260000}, {"under": 8, "amount": 1622000}, {"under": 10, "amount": 2055000}, {"under": 12, "amount": 2488000}], "ADEQUATE_WAGE_MONTHLY": 2638834, "BASE_PAY_TABLE": {"9": [2133000, 2147600, 2168000, 2194000, 2226100, 2264600, 2309900, 2367500, 2456700, 2542700, 2624400, 2705900, 2783900, 2859800, 2932300, 3002300, 3070800, 3134500, 3197300, 3257000, 3313400, 3367600, 3419200, 3468800, 3516000, 3558700, 3595600, 3631000, 3665100, 3698400, 3731100], "8": [2162100, 2195700, 2233800, 2276600, 2331700, 2412900, 2519600, 2622400, 2720300, 2813000, 2902700, 2990300, 3074500, 3155100, 3232400, 3307100, 3376800, 3444300, 3509300, 3571100, 3630200, 3686900, 3740800, 3792900, 3842300, 3890300, 3930200, 3968700, 4005100, 4040300, 4074600], "7": [2317100, 2367900, 2423800, 2485200, 2567100, 2682600, 2798700, 2915800, 3027100, 3133300, 3233400, 3331900, 3425300, 3514500, 3599900, 3680600, 3758100, 3832100, 3902000, 3968400, 4031800, 4091600, 4149600, 4204500, 4256500, 4306500, 4348700, 4388000, 4426100, 4462400, 4496500], "6": [2389500, 2500700, 2615200, 2732400, 2853100, 2977100, 3101500, 3226200, 3351300, 3468700, 3580000, 3689600, 3792700, 3890000, 3983600, 4071300, 4154900, 4234100, 4309100, 4379600, 4447600, 4511500, 4571300, 4628500, 4682800, 4734100, 4782800, 4823700, 4861900, 4899800, 4934800, 4967800], "5": [2896400, 3013400, 3135000, 3261300, 3390900, 3523000, 3657300, 3793200, 3929600, 4066800, 4195300, 4319000, 4436400, 4545900, 4649400, 4746800, 4838400, 4924800, 5006300, 5082700, 5154500, 5222000, 5285600, 5345200, 5401500, 5454500, 5498400, 5540700, 5579500, 5617200]}, "TEACHER_BASE_PAY_TABLE": [2041500, 2103300, 2166000, 2228500, 2291500, 2354400, 2416600, 2478600, 2495600, 2516700, 2538300, 2585900, 2657500, 2773700, 2889700, 3006200, 3121000, 3241500, 3361200, 3481000, 3600700, 3733600, 3865300, 3997500, 4129400, 4261900, 4400100, 4538000, 4682100, 4826800, 4971100, 5115200, 5261600, 5407500, 5553600, 5699100, 5825700, 5952500, 6079500, 6205700], "PUBLIC_JOBS": {"영양사": {"type1": true, "hazard": true, "license": true, "sikSaeng": true, "gongdong": true, "teukbyul": true}, "전담사서": {"type1": true, "teuksuUpmu": true}, "전문상담사": {"type1": true}, "교무행정원": {"type1": false, "jagyeok": true}, "사무행정원": {"type1": false, "jagyeok": true}, "전산실무원": {"type1": false, "jagyeok": true}, "조리실무사": {"type1": false, "jagyeok": false, "hazard": true, "teukbyul": true}, "돌봄전담사": {"type1": false}, "특수교육실무원": {"type1": false, "teukSuJiwon": true}}, "allowanceDefaults": {"meal": 160000, "overtimeFixed": 108000, "hazardStaff": 50000, "teukjik": 30000, "gyojik": 250000, "damim": 200000, "bojik": 150000, "specialEdu": 120000, "silgwa": 10000, "bogeon": 40000, "gyeomim": 100000, "yeongyang": 40000, "wonro": 50000, "holidayBonusPublic": 1072250, "hazardPublic": 70000, "license": 117220, "jagyeok": 107220, "sikSaeng": 50000, "teukSu": 30000, "teukbyul": 50000, "gongdong": 50000, "teukSuUpmu": 20000, "gasSafety": 20000, "remoteArea": 30000, "sikdaeDeduction": 78600}};
window.ratesConfigUsedFallback=false; window.ratesConfigFallbackReason='';
// 자동 생성 파일 — 공무원연금법 시행령 부칙 제10조 ⑩항 별표(이행률표)를 이미지에서 전사함.
// 원본: 소설/급여/04_자료조사/이행률표/이행률표_1~3.png (law.go.kr 공무원연금법 시행령 현행 부칙, 2026-09-08 확인)
// 검토자 서브에이전트가 원본 이미지와 대조 검증함.
window.IHAENGNYUL_TABLE = {
  // 종전기간(2010년 이전 재직연수) 구간 — 표의 가로축, 원본 이미지의 좌→우 순서 그대로 (34개)
  beforeBrackets: [
    { label: '32년이상', min: 32, max: Infinity },
    { label: '31년이상~32년미만', min: 31, max: 32 },
    { label: '30년이상~31년미만', min: 30, max: 31 },
    { label: '29년이상~30년미만', min: 29, max: 30 },
    { label: '28년이상~29년미만', min: 28, max: 29 },
    { label: '27년이상~28년미만', min: 27, max: 28 },
    { label: '26년이상~27년미만', min: 26, max: 27 },
    { label: '25년이상~26년미만', min: 25, max: 26 },
    { label: '24년이상~25년미만', min: 24, max: 25 },
    { label: '23년이상~24년미만', min: 23, max: 24 },
    { label: '22년이상~23년미만', min: 22, max: 23 },
    { label: '21년이상~22년미만', min: 21, max: 22 },
    { label: '20년이상~21년미만', min: 20, max: 21 },
    { label: '19년이상~20년미만', min: 19, max: 20 },
    { label: '18년이상~19년미만', min: 18, max: 19 },
    { label: '17년이상~18년미만', min: 17, max: 18 },
    { label: '16년이상~17년미만', min: 16, max: 17 },
    { label: '15년이상~16년미만', min: 15, max: 16 },
    { label: '14년이상~15년미만', min: 14, max: 15 },
    { label: '13년이상~14년미만', min: 13, max: 14 },
    { label: '12년이상~13년미만', min: 12, max: 13 },
    { label: '11년이상~12년미만', min: 11, max: 12 },
    { label: '10년이상~11년미만', min: 10, max: 11 },
    { label: '9년이상~10년미만', min: 9, max: 10 },
    { label: '8년이상~9년미만', min: 8, max: 9 },
    { label: '7년이상~8년미만', min: 7, max: 8 },
    { label: '6년이상~7년미만', min: 6, max: 7 },
    { label: '5년이상~6년미만', min: 5, max: 6 },
    { label: '4년이상~5년미만', min: 4, max: 5 },
    { label: '3년이상~4년미만', min: 3, max: 4 },
    { label: '2년이상~3년미만', min: 2, max: 3 },
    { label: '1년이상~2년미만', min: 1, max: 2 },
    { label: '1개월이상~1년미만', min: 1 / 12, max: 1 },
    { label: '신규자', min: 0, max: 1 / 12 }
  ],
  // 이후기간(2010년 이후 재직연수) 구간 — 표의 세로축, 이미지1 상단 → 이미지3 하단 순서 그대로 (33개)
  afterBrackets: [
    { label: '1년이하', min: 0, max: 1 },
    { label: '1년초과~2년이하', min: 1, max: 2 },
    { label: '2년초과~3년이하', min: 2, max: 3 },
    { label: '3년초과~4년이하', min: 3, max: 4 },
    { label: '4년초과~5년이하', min: 4, max: 5 },
    { label: '5년초과~6년이하', min: 5, max: 6 },
    { label: '6년초과~7년이하', min: 6, max: 7 },
    { label: '7년초과~8년이하', min: 7, max: 8 },
    { label: '8년초과~9년이하', min: 8, max: 9 },
    { label: '9년초과~10년이하', min: 9, max: 10 },
    { label: '10년초과~11년이하', min: 10, max: 11 },
    { label: '11년초과~12년이하', min: 11, max: 12 },
    { label: '12년초과~13년이하', min: 12, max: 13 },
    { label: '13년초과~14년이하', min: 13, max: 14 },
    { label: '14년초과~15년이하', min: 14, max: 15 },
    { label: '15년초과~16년이하', min: 15, max: 16 },
    { label: '16년초과~17년이하', min: 16, max: 17 },
    { label: '17년초과~18년이하', min: 17, max: 18 },
    { label: '18년초과~19년이하', min: 18, max: 19 },
    { label: '19년초과~20년이하', min: 19, max: 20 },
    { label: '20년초과~21년이하', min: 20, max: 21 },
    { label: '21년초과~22년이하', min: 21, max: 22 },
    { label: '22년초과~23년이하', min: 22, max: 23 },
    { label: '23년초과~24년이하', min: 23, max: 24 },
    { label: '24년초과~25년이하', min: 24, max: 25 },
    { label: '25년초과~26년이하', min: 25, max: 26 },
    { label: '26년초과~27년이하', min: 26, max: 27 },
    { label: '27년초과~28년이하', min: 27, max: 28 },
    { label: '28년초과~29년이하', min: 28, max: 29 },
    { label: '29년초과~30년이하', min: 29, max: 30 },
    { label: '30년초과~31년이하', min: 30, max: 31 },
    { label: '31년초과~32년이하', min: 31, max: 32 },
    { label: '32년초과', min: 32, max: Infinity }
  ],
  // grid[afterIdx][beforeIdx] = 비율(%) 숫자, 없는 조합은 null
  grid: [
    /* 1년이하 */
    [67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,67.46,84.33,84.33,84.33,84.33,84.33,84.33,84.33,84.33,84.33,84.33,83.69,83.04,81.90,81.76,81.11,80.47,79.83,79.18,78.54,77.90,77.25],
    /* 1년초과~2년이하 */
    [null,67.94,67.94,67.94,67.94,67.94,67.94,67.94,67.94,67.94,67.94,67.94,67.94,76.43,84.92,84.92,84.92,84.92,84.92,84.92,84.92,84.92,84.92,84.53,83.88,82.72,82.58,81.93,81.28,80.63,79.98,79.33,78.68,78.03],
    /* 2년초과~3년이하 */
    [null,null,68.42,68.42,68.42,68.42,68.42,68.42,68.42,68.42,68.42,68.42,68.42,74.12,79.82,85.53,85.53,85.53,85.53,85.53,85.53,85.53,85.53,84.87,84.22,83.06,82.92,82.26,81.61,80.96,80.31,79.66,79.00,78.35],
    /* 3년초과~4년이하 */
    [null,null,null,68.91,68.91,68.91,68.91,68.91,68.91,68.91,68.91,68.91,68.91,73.22,77.52,81.83,86.14,86.14,86.14,86.14,86.14,86.14,86.14,85.48,84.82,83.65,83.51,82.85,82.20,81.54,80.88,80.22,79.57,78.91],
    /* 4년초과~5년이하 */
    [null,null,null,null,69.48,69.48,69.48,69.48,69.48,69.48,69.48,69.48,69.48,72.95,76.43,79.90,83.37,86.85,86.85,86.85,86.85,86.85,86.85,86.18,85.52,84.34,84.20,83.54,82.87,82.21,81.55,80.89,80.22,79.56],
    /* 5년초과~6년이하 */
    [null,null,null,null,null,69.91,69.91,69.91,69.91,69.91,69.91,69.91,69.91,72.82,75.74,78.65,81.56,84.47,87.39,87.39,87.39,87.39,87.39,86.72,86.05,84.87,84.72,84.05,83.39,82.72,82.05,81.39,80.72,80.05],
    /* 6년초과~7년이하 */
    [null,null,null,null,null,null,70.49,70.49,70.49,70.49,70.49,70.49,70.49,73.01,75.53,78.05,80.57,83.08,85.60,88.12,88.12,88.12,88.12,87.45,86.77,85.58,85.43,84.76,84.09,83.41,82.74,82.07,81.40,80.72],
    /* 7년초과~8년이하 */
    [null,null,null,null,null,null,null,71.01,71.01,71.01,71.01,71.01,71.01,73.23,75.45,77.67,79.89,82.11,84.33,86.55,88.77,88.77,88.77,88.09,87.41,86.21,86.05,85.38,84.70,84.03,83.35,82.67,82.00,81.32],
    /* 8년초과~9년이하 */
    [null,null,null,null,null,null,null,null,71.39,71.39,71.39,71.39,71.39,73.37,75.36,77.34,79.32,81.30,83.29,85.27,87.25,89.24,89.24,88.56,87.88,86.66,86.51,85.83,85.15,84.47,83.79,83.11,82.43,81.75],
    /* 9년초과~10년이하 */
    [null,null,null,null,null,null,null,null,null,72.00,72.00,72.00,72.00,73.80,75.60,77.40,79.20,81.00,82.80,84.60,86.40,88.20,90.00,89.31,88.63,87.40,87.25,86.57,85.88,85.19,84.51,83.82,83.13,82.45],
    /* 10년초과~11년이하 */
    [null,null,null,null,null,null,null,null,null,null,72.39,72.39,72.39,74.03,75.68,77.32,78.97,80.61,82.26,83.90,85.55,87.19,88.84,89.79,89.10,87.87,87.72,87.03,86.34,85.65,84.95,84.27,83.58,82.89],
    /* 11년초과~12년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,73.09,73.09,74.61,76.14,77.66,79.18,80.70,82.23,83.75,85.27,86.80,88.32,89.16,89.97,88.73,88.58,87.88,87.18,86.49,85.79,85.09,84.40,83.70],
    /* 12년초과~13년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,73.89,75.31,76.73,78.15,79.58,81.00,82.42,83.84,85.26,86.68,88.10,88.84,89.56,89.70,89.55,88.84,88.14,87.43,86.73,86.02,85.32,84.62],
    /* 13년초과~14년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,76.13,77.46,78.80,80.14,81.47,82.81,84.14,85.48,86.81,88.15,88.80,89.43,89.50,90.64,89.93,89.21,88.50,87.79,87.07,86.36,85.65],
    /* 14년초과~15년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,78.24,79.50,80.76,82.03,83.29,84.55,85.81,87.07,88.34,88.91,89.47,89.46,90.53,91.04,90.31,89.59,88.87,88.15,87.43,86.70],
    /* 15년초과~16년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,80.35,81.55,82.75,83.95,85.14,86.34,87.54,88.74,89.26,89.75,89.68,90.68,91.13,91.55,90.82,90.08,89.35,88.62,87.89],
    /* 16년초과~17년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,82.29,83.44,84.58,85.72,86.87,88.01,89.15,89.61,90.04,89.91,90.86,91.25,91.62,91.97,91.22,90.48,89.74,89.00],
    /* 17년초과~18년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,84.29,85.38,86.47,87.57,88.65,89.76,90.16,90.54,90.36,91.26,91.60,91.92,92.22,92.50,91.75,91.00,90.25],
    /* 18년초과~19년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,86.14,87.19,88.24,89.29,90.34,90.70,91.03,90.80,91.65,91.95,92.22,92.48,92.72,92.95,92.19,91.42],
    /* 19년초과~20년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,87.86,88.87,89.88,90.89,91.20,91.50,91.21,92.04,92.28,92.52,92.73,92.93,93.12,93.29,92.52],
    /* 20년초과~21년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,89.67,90.64,91.62,91.89,92.14,91.82,92.60,92.81,93.01,93.19,93.35,93.50,93.63,92.86],
    /* 21년초과~22년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,91.47,92.41,92.64,92.86,92.49,93.25,93.42,93.58,93.72,93.85,93.97,94.07,93.30],
    /* 22년초과~23년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,93.26,93.46,93.64,93.24,93.95,94.10,94.23,94.34,94.44,94.52,94.59,93.81],
    /* 23년초과~24년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,94.46,94.61,94.16,94.86,94.97,95.07,95.15,95.22,95.28,95.32,94.53],
    /* 24년초과~25년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,95.64,95.16,95.84,95.92,95.98,96.04,96.08,96.11,95.12,95.33],
    /* 25년초과~26년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,95.10,96.75,95.80,96.84,96.87,96.88,96.89,95.87,96.07],
    /* 26년초과~27년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,97.86,97.88,97.90,97.90,97.89,97.86,97.82,97.02],
    /* 27년초과~28년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,98.90,98.89,98.86,98.83,98.78,98.72,97.90],
    /* 28년초과~29년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,100.08,100.03,99.97,99.90,99.81,98.99],
    /* 29년초과~30년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,101.12,101.04,100.94,100.84,100.00],
    /* 30년초과~31년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,102.17,102.06,101.93,101.09],
    /* 31년초과~32년이하 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,103.23,103.08,102.23],
    /* 32년초과 */
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,104.30,103.44]
  ]
};

// (beforeYears, afterYears) 년수를 넣으면 해당 구간을 찾아 비율(%)을 반환. 못 찾으면 null.
window.lookupIhaengnyul = function(beforeYears, afterYears) {
  const T = window.IHAENGNYUL_TABLE;
  // beforeBrackets(종전기간)은 "○년이상~○년미만"(하한 포함·상한 미포함),
  // afterBrackets(이후기간)은 "○년초과~○년이하"(하한 미포함·상한 포함) — 원문 표기가 서로 다르므로 비교 부등호도 다르게 적용한다.
  const bi = T.beforeBrackets.findIndex(b => beforeYears >= b.min && beforeYears < b.max);
  // 첫 구간("1년이하")은 하한이 없는 구간이라 0년도 포함(>= 0)해야 하므로 min===0일 때만 예외 처리.
  const ai = T.afterBrackets.findIndex(a => (a.min === 0 ? afterYears >= 0 : afterYears > a.min) && afterYears <= a.max);
  if (bi < 0 || ai < 0) return null;
  const v = T.grid[ai][bi];
  return (v === null || v === undefined) ? null : v;
};

// 근로소득 간이세액표 — 소득세법 시행령 [별표 2] <개정 2026. 2. 27.> 제6호 표를 법제처 PDF에서 그대로 옮김(make 때 붙임).
// rows: [월급여 하한(천원), 공제대상가족 1명~11명 세액(원)] — 다음 줄 하한이 이 줄 상한. top: 월급여 10,000천원인 경우 세액.
// 매년 개정되면 이 파일만 바꾼다(taxtbl 추출 스크립트: 법제처 별표2 PDF → pdftotext -layout).
window.TK_GANISE={year:2026,lastHi:10000,rows:[[770,0,0,0,0,0,0,0,0,0,0,0],[775,0,0,0,0,0,0,0,0,0,0,0],[780,0,0,0,0,0,0,0,0,0,0,0],[785,0,0,0,0,0,0,0,0,0,0,0],[790,0,0,0,0,0,0,0,0,0,0,0],[795,0,0,0,0,0,0,0,0,0,0,0],[800,0,0,0,0,0,0,0,0,0,0,0],[805,0,0,0,0,0,0,0,0,0,0,0],[810,0,0,0,0,0,0,0,0,0,0,0],[815,0,0,0,0,0,0,0,0,0,0,0],[820,0,0,0,0,0,0,0,0,0,0,0],[825,0,0,0,0,0,0,0,0,0,0,0],[830,0,0,0,0,0,0,0,0,0,0,0],[835,0,0,0,0,0,0,0,0,0,0,0],[840,0,0,0,0,0,0,0,0,0,0,0],[845,0,0,0,0,0,0,0,0,0,0,0],[850,0,0,0,0,0,0,0,0,0,0,0],[855,0,0,0,0,0,0,0,0,0,0,0],[860,0,0,0,0,0,0,0,0,0,0,0],[865,0,0,0,0,0,0,0,0,0,0,0],[870,0,0,0,0,0,0,0,0,0,0,0],[875,0,0,0,0,0,0,0,0,0,0,0],[880,0,0,0,0,0,0,0,0,0,0,0],[885,0,0,0,0,0,0,0,0,0,0,0],[890,0,0,0,0,0,0,0,0,0,0,0],[895,0,0,0,0,0,0,0,0,0,0,0],[900,0,0,0,0,0,0,0,0,0,0,0],[905,0,0,0,0,0,0,0,0,0,0,0],[910,0,0,0,0,0,0,0,0,0,0,0],[915,0,0,0,0,0,0,0,0,0,0,0],[920,0,0,0,0,0,0,0,0,0,0,0],[925,0,0,0,0,0,0,0,0,0,0,0],[930,0,0,0,0,0,0,0,0,0,0,0],[935,0,0,0,0,0,0,0,0,0,0,0],[940,0,0,0,0,0,0,0,0,0,0,0],[945,0,0,0,0,0,0,0,0,0,0,0],[950,0,0,0,0,0,0,0,0,0,0,0],[955,0,0,0,0,0,0,0,0,0,0,0],[960,0,0,0,0,0,0,0,0,0,0,0],[965,0,0,0,0,0,0,0,0,0,0,0],[970,0,0,0,0,0,0,0,0,0,0,0],[975,0,0,0,0,0,0,0,0,0,0,0],[980,0,0,0,0,0,0,0,0,0,0,0],[985,0,0,0,0,0,0,0,0,0,0,0],[990,0,0,0,0,0,0,0,0,0,0,0],[995,0,0,0,0,0,0,0,0,0,0,0],[1000,0,0,0,0,0,0,0,0,0,0,0],[1005,0,0,0,0,0,0,0,0,0,0,0],[1010,0,0,0,0,0,0,0,0,0,0,0],[1015,0,0,0,0,0,0,0,0,0,0,0],[1020,0,0,0,0,0,0,0,0,0,0,0],[1025,0,0,0,0,0,0,0,0,0,0,0],[1030,0,0,0,0,0,0,0,0,0,0,0],[1035,0,0,0,0,0,0,0,0,0,0,0],[1040,0,0,0,0,0,0,0,0,0,0,0],[1045,0,0,0,0,0,0,0,0,0,0,0],[1050,0,0,0,0,0,0,0,0,0,0,0],[1055,0,0,0,0,0,0,0,0,0,0,0],[1060,1040,0,0,0,0,0,0,0,0,0,0],[1065,1110,0,0,0,0,0,0,0,0,0,0],[1070,1180,0,0,0,0,0,0,0,0,0,0],[1075,1250,0,0,0,0,0,0,0,0,0,0],[1080,1320,0,0,0,0,0,0,0,0,0,0],[1085,1390,0,0,0,0,0,0,0,0,0,0],[1090,1460,0,0,0,0,0,0,0,0,0,0],[1095,1530,0,0,0,0,0,0,0,0,0,0],[1100,1600,0,0,0,0,0,0,0,0,0,0],[1105,1670,0,0,0,0,0,0,0,0,0,0],[1110,1740,0,0,0,0,0,0,0,0,0,0],[1115,1810,0,0,0,0,0,0,0,0,0,0],[1120,1880,0,0,0,0,0,0,0,0,0,0],[1125,1950,0,0,0,0,0,0,0,0,0,0],[1130,2020,0,0,0,0,0,0,0,0,0,0],[1135,2090,0,0,0,0,0,0,0,0,0,0],[1140,2160,0,0,0,0,0,0,0,0,0,0],[1145,2230,0,0,0,0,0,0,0,0,0,0],[1150,2300,0,0,0,0,0,0,0,0,0,0],[1155,2370,0,0,0,0,0,0,0,0,0,0],[1160,2440,0,0,0,0,0,0,0,0,0,0],[1165,2500,0,0,0,0,0,0,0,0,0,0],[1170,2570,0,0,0,0,0,0,0,0,0,0],[1175,2640,0,0,0,0,0,0,0,0,0,0],[1180,2710,0,0,0,0,0,0,0,0,0,0],[1185,2780,0,0,0,0,0,0,0,0,0,0],[1190,2850,0,0,0,0,0,0,0,0,0,0],[1195,2920,0,0,0,0,0,0,0,0,0,0],[1200,2990,0,0,0,0,0,0,0,0,0,0],[1205,3060,0,0,0,0,0,0,0,0,0,0],[1210,3130,0,0,0,0,0,0,0,0,0,0],[1215,3200,0,0,0,0,0,0,0,0,0,0],[1220,3270,0,0,0,0,0,0,0,0,0,0],[1225,3340,0,0,0,0,0,0,0,0,0,0],[1230,3410,0,0,0,0,0,0,0,0,0,0],[1235,3480,0,0,0,0,0,0,0,0,0,0],[1240,3550,0,0,0,0,0,0,0,0,0,0],[1245,3620,0,0,0,0,0,0,0,0,0,0],[1250,3700,0,0,0,0,0,0,0,0,0,0],[1255,3810,0,0,0,0,0,0,0,0,0,0],[1260,3910,0,0,0,0,0,0,0,0,0,0],[1265,4010,0,0,0,0,0,0,0,0,0,0],[1270,4120,0,0,0,0,0,0,0,0,0,0],[1275,4220,0,0,0,0,0,0,0,0,0,0],[1280,4320,0,0,0,0,0,0,0,0,0,0],[1285,4430,0,0,0,0,0,0,0,0,0,0],[1290,4530,0,0,0,0,0,0,0,0,0,0],[1295,4630,0,0,0,0,0,0,0,0,0,0],[1300,4740,0,0,0,0,0,0,0,0,0,0],[1305,4840,0,0,0,0,0,0,0,0,0,0],[1310,4940,0,0,0,0,0,0,0,0,0,0],[1315,5050,0,0,0,0,0,0,0,0,0,0],[1320,5150,0,0,0,0,0,0,0,0,0,0],[1325,5250,0,0,0,0,0,0,0,0,0,0],[1330,5360,0,0,0,0,0,0,0,0,0,0],[1335,5460,0,0,0,0,0,0,0,0,0,0],[1340,5560,1060,0,0,0,0,0,0,0,0,0],[1345,5670,1170,0,0,0,0,0,0,0,0,0],[1350,5770,1270,0,0,0,0,0,0,0,0,0],[1355,5870,1370,0,0,0,0,0,0,0,0,0],[1360,5980,1480,0,0,0,0,0,0,0,0,0],[1365,6080,1580,0,0,0,0,0,0,0,0,0],[1370,6180,1680,0,0,0,0,0,0,0,0,0],[1375,6290,1790,0,0,0,0,0,0,0,0,0],[1380,6390,1890,0,0,0,0,0,0,0,0,0],[1385,6490,1990,0,0,0,0,0,0,0,0,0],[1390,6600,2100,0,0,0,0,0,0,0,0,0],[1395,6700,2200,0,0,0,0,0,0,0,0,0],[1400,6800,2300,0,0,0,0,0,0,0,0,0],[1405,6910,2410,0,0,0,0,0,0,0,0,0],[1410,7010,2510,0,0,0,0,0,0,0,0,0],[1415,7110,2610,0,0,0,0,0,0,0,0,0],[1420,7210,2710,0,0,0,0,0,0,0,0,0],[1425,7320,2820,0,0,0,0,0,0,0,0,0],[1430,7420,2920,0,0,0,0,0,0,0,0,0],[1435,7520,3020,0,0,0,0,0,0,0,0,0],[1440,7630,3130,0,0,0,0,0,0,0,0,0],[1445,7730,3230,0,0,0,0,0,0,0,0,0],[1450,7830,3330,0,0,0,0,0,0,0,0,0],[1455,7940,3440,0,0,0,0,0,0,0,0,0],[1460,8040,3540,0,0,0,0,0,0,0,0,0],[1465,8140,3640,0,0,0,0,0,0,0,0,0],[1470,8250,3750,0,0,0,0,0,0,0,0,0],[1475,8350,3850,0,0,0,0,0,0,0,0,0],[1480,8450,3950,0,0,0,0,0,0,0,0,0],[1485,8560,4060,0,0,0,0,0,0,0,0,0],[1490,8660,4160,0,0,0,0,0,0,0,0,0],[1495,8760,4260,0,0,0,0,0,0,0,0,0],[1500,8920,4420,0,0,0,0,0,0,0,0,0],[1510,9120,4620,0,0,0,0,0,0,0,0,0],[1520,9330,4830,0,0,0,0,0,0,0,0,0],[1530,9540,5040,0,0,0,0,0,0,0,0,0],[1540,9740,5240,0,0,0,0,0,0,0,0,0],[1550,9950,5450,0,0,0,0,0,0,0,0,0],[1560,10160,5660,0,0,0,0,0,0,0,0,0],[1570,10360,5860,0,0,0,0,0,0,0,0,0],[1580,10570,6070,0,0,0,0,0,0,0,0,0],[1590,10780,6280,0,0,0,0,0,0,0,0,0],[1600,10980,6480,0,0,0,0,0,0,0,0,0],[1610,11190,6690,0,0,0,0,0,0,0,0,0],[1620,11400,6900,0,0,0,0,0,0,0,0,0],[1630,11600,7100,0,0,0,0,0,0,0,0,0],[1640,11810,7310,0,0,0,0,0,0,0,0,0],[1650,12020,7520,0,0,0,0,0,0,0,0,0],[1660,12220,7720,0,0,0,0,0,0,0,0,0],[1670,12430,7930,0,0,0,0,0,0,0,0,0],[1680,12640,8140,0,0,0,0,0,0,0,0,0],[1690,12840,8340,0,0,0,0,0,0,0,0,0],[1700,13050,8550,0,0,0,0,0,0,0,0,0],[1710,13260,8760,0,0,0,0,0,0,0,0,0],[1720,13460,8960,1040,0,0,0,0,0,0,0,0],[1730,13670,9170,1240,0,0,0,0,0,0,0,0],[1740,13880,9380,1440,0,0,0,0,0,0,0,0],[1750,14080,9580,1640,0,0,0,0,0,0,0,0],[1760,14290,9790,1830,0,0,0,0,0,0,0,0],[1770,14500,10000,2030,0,0,0,0,0,0,0,0],[1780,14700,10200,2230,0,0,0,0,0,0,0,0],[1790,14910,10410,2430,0,0,0,0,0,0,0,0],[1800,15110,10610,2630,0,0,0,0,0,0,0,0],[1810,15320,10820,2830,0,0,0,0,0,0,0,0],[1820,15530,11030,3020,0,0,0,0,0,0,0,0],[1830,15730,11230,3220,0,0,0,0,0,0,0,0],[1840,15940,11440,3420,0,0,0,0,0,0,0,0],[1850,16150,11650,3620,0,0,0,0,0,0,0,0],[1860,16350,11850,3820,0,0,0,0,0,0,0,0],[1870,16560,12060,4020,0,0,0,0,0,0,0,0],[1880,16770,12270,4220,0,0,0,0,0,0,0,0],[1890,16970,12470,4410,1040,0,0,0,0,0,0,0],[1900,17180,12680,4610,1240,0,0,0,0,0,0,0],[1910,17390,12890,4810,1440,0,0,0,0,0,0,0],[1920,17590,13090,5010,1630,0,0,0,0,0,0,0],[1930,17800,13300,5210,1830,0,0,0,0,0,0,0],[1940,18010,13510,5410,2030,0,0,0,0,0,0,0],[1950,18210,13710,5600,2230,0,0,0,0,0,0,0],[1960,18420,13920,5800,2430,0,0,0,0,0,0,0],[1970,18630,14130,6000,2630,0,0,0,0,0,0,0],[1980,18880,14330,6200,2820,0,0,0,0,0,0,0],[1990,19200,14540,6400,3020,0,0,0,0,0,0,0],[2000,19520,14750,6600,3220,0,0,0,0,0,0,0],[2010,19850,14950,6800,3420,0,0,0,0,0,0,0],[2020,20170,15160,6990,3620,0,0,0,0,0,0,0],[2030,20490,15370,7190,3820,0,0,0,0,0,0,0],[2040,20810,15570,7390,4020,0,0,0,0,0,0,0],[2050,21130,15780,7590,4210,0,0,0,0,0,0,0],[2060,21450,15990,7790,4410,1040,0,0,0,0,0,0],[2070,21770,16190,7990,4610,1240,0,0,0,0,0,0],[2080,22090,16400,8180,4810,1430,0,0,0,0,0,0],[2090,22420,16600,8380,5010,1630,0,0,0,0,0,0],[2100,22740,16810,8580,5210,1830,0,0,0,0,0,0],[2110,23060,17020,8780,5400,2030,0,0,0,0,0,0],[2120,23380,17220,8980,5600,2230,0,0,0,0,0,0],[2130,23700,17430,9180,5800,2430,0,0,0,0,0,0],[2140,24020,17640,9380,6000,2630,0,0,0,0,0,0],[2150,24340,17840,9570,6200,2820,0,0,0,0,0,0],[2160,24660,18050,9770,6400,3020,0,0,0,0,0,0],[2170,24990,18260,9970,6600,3220,0,0,0,0,0,0],[2180,25310,18460,10170,6790,3420,0,0,0,0,0,0],[2190,25630,18670,10370,6990,3620,0,0,0,0,0,0],[2200,25950,18950,10570,7190,3820,0,0,0,0,0,0],[2210,26270,19270,10760,7390,4010,0,0,0,0,0,0],[2220,26590,19590,10960,7590,4210,0,0,0,0,0,0],[2230,26910,19910,11160,7790,4410,1040,0,0,0,0,0],[2240,27240,20240,11360,7980,4610,1230,0,0,0,0,0],[2250,27560,20560,11560,8180,4810,1430,0,0,0,0,0],[2260,27880,20880,11760,8380,5010,1630,0,0,0,0,0],[2270,28200,21200,11960,8580,5210,1830,0,0,0,0,0],[2280,28520,21520,12150,8780,5400,2030,0,0,0,0,0],[2290,28840,21840,12350,8980,5600,2230,0,0,0,0,0],[2300,29160,22160,12550,9180,5800,2430,0,0,0,0,0],[2310,29480,22480,12750,9370,6000,2620,0,0,0,0,0],[2320,29810,22810,12950,9570,6200,2820,0,0,0,0,0],[2330,30130,23130,13150,9770,6400,3020,0,0,0,0,0],[2340,30450,23450,13340,9970,6590,3220,0,0,0,0,0],[2350,30770,23770,13540,10170,6790,3420,0,0,0,0,0],[2360,31090,24090,13740,10370,6990,3620,0,0,0,0,0],[2370,31410,24410,13940,10560,7190,3810,0,0,0,0,0],[2380,31730,24730,14140,10760,7390,4010,0,0,0,0,0],[2390,32050,25050,14340,10960,7590,4210,0,0,0,0,0],[2400,32380,25380,14530,11160,7780,4410,1030,0,0,0,0],[2410,32700,25700,14730,11360,7980,4610,1230,0,0,0,0],[2420,33020,26020,14930,11560,8180,4810,1430,0,0,0,0],[2430,33340,26340,15130,11760,8380,5010,1630,0,0,0,0],[2440,33660,26660,15330,11950,8580,5200,1830,0,0,0,0],[2450,33980,26980,15530,12150,8780,5400,2030,0,0,0,0],[2460,34300,27300,15730,12350,8980,5600,2230,0,0,0,0],[2470,34630,27630,15920,12550,9170,5800,2420,0,0,0,0],[2480,34950,27950,16120,12750,9370,6000,2620,0,0,0,0],[2490,35270,28270,16320,12950,9570,6200,2820,0,0,0,0],[2500,35600,28600,16530,13150,9780,6400,3030,0,0,0,0],[2510,35940,28940,16740,13360,9990,6610,3240,0,0,0,0],[2520,36280,29280,16950,13580,10200,6830,3450,0,0,0,0],[2530,36630,29630,17160,13790,10410,7040,3660,0,0,0,0],[2540,36970,29970,17370,14000,10620,7250,3870,0,0,0,0],[2550,37310,30310,17590,14210,10840,7460,4090,0,0,0,0],[2560,37650,30650,17800,14420,11050,7670,4300,0,0,0,0],[2570,38000,31000,18010,14630,11260,7880,4510,1130,0,0,0],[2580,38340,31340,18220,14850,11470,8100,4720,1350,0,0,0],[2590,38830,31680,18430,15060,11680,8310,4930,1560,0,0,0],[2600,39690,32020,18650,15270,11900,8520,5150,1770,0,0,0],[2610,40540,32360,18920,15480,12110,8730,5360,1980,0,0,0],[2620,41400,32710,19250,15690,12320,8940,5570,2190,0,0,0],[2630,42260,33050,19580,15910,12530,9160,5780,2410,0,0,0],[2640,43110,33390,19910,16120,12740,9370,5990,2620,0,0,0],[2650,43970,33730,20240,16330,12960,9580,6210,2830,0,0,0],[2660,44820,34080,20570,16540,13170,9790,6420,3040,0,0,0],[2670,45680,34420,20900,16750,13380,10000,6630,3250,0,0,0],[2680,46540,34760,21230,16970,13590,10220,6840,3470,0,0,0],[2690,47390,35100,21560,17180,13800,10430,7050,3680,0,0,0],[2700,48250,35450,21890,17390,14020,10640,7270,3890,0,0,0],[2710,49100,35790,22220,17600,14230,10850,7480,4100,0,0,0],[2720,49960,36130,22550,17810,14440,11060,7690,4310,0,0,0],[2730,50810,36470,22880,18030,14650,11280,7900,4530,1150,0,0],[2740,51670,36810,23210,18240,14860,11490,8110,4740,1360,0,0],[2750,52530,37160,23540,18450,15070,11700,8320,4950,1570,0,0],[2760,53380,37500,23870,18660,15290,11910,8540,5160,1790,0,0],[2770,54240,37840,24200,18950,15500,12120,8750,5370,2000,0,0],[2780,55090,38180,24520,19270,15710,12340,8960,5590,2210,0,0],[2790,55950,38530,24850,19600,15920,12550,9170,5800,2420,0,0],[2800,56800,39300,25180,19930,16130,12760,9380,6010,2630,0,0],[2810,57660,40160,25510,20260,16350,12970,9600,6220,2850,0,0],[2820,58520,41020,25840,20590,16560,13180,9810,6430,3060,0,0],[2830,59370,41870,26170,20920,16770,13400,10020,6650,3270,0,0],[2840,60230,42730,26500,21250,16980,13610,10230,6860,3480,0,0],[2850,61080,43580,26830,21580,17190,13820,10440,7070,3690,0,0],[2860,61940,44440,27160,21910,17410,14030,10660,7280,3910,0,0],[2870,62790,45290,27490,22240,17620,14240,10870,7490,4120,0,0],[2880,63650,46150,27820,22570,17830,14460,11080,7710,4330,0,0],[2890,64510,47010,28150,22900,18040,14670,11290,7920,4540,1170,0],[2900,65360,47860,28480,23230,18250,14880,11500,8130,4750,1380,0],[2910,66220,48720,28810,23560,18470,15090,11720,8340,4970,1590,0],[2920,67070,49570,29140,23890,18680,15300,11930,8550,5180,1800,0],[2930,67930,50430,29470,24220,18970,15510,12140,8760,5390,2010,0],[2940,68780,51280,29800,24550,19300,15730,12350,8980,5600,2230,0],[2950,69640,52140,30130,24880,19630,15940,12560,9190,5810,2440,0],[2960,70500,53000,30460,25210,19960,16150,12780,9400,6030,2650,0],[2970,71350,53850,30790,25540,20290,16360,12990,9610,6240,2860,0],[2980,72210,54710,31120,25870,20620,16570,13200,9820,6450,3070,0],[2990,73060,55560,31450,26200,20950,16790,13410,10040,6660,3290,0],[3000,74350,56850,31940,26690,21440,17100,13730,10350,6980,3600,0],[3020,76060,58560,32600,27350,22100,17530,14150,10780,7400,4030,0],[3040,77770,60270,33260,28010,22760,17950,14580,11200,7830,4450,1080],[3060,79480,61980,33920,28670,23420,18380,15000,11630,8250,4880,1500],[3080,81190,63690,34580,29330,24080,18830,15430,12050,8680,5300,1930],[3100,82900,65400,35240,29990,24740,19490,15850,12470,9100,5720,2350],[3120,84620,67120,35900,30650,25400,20150,16270,12900,9520,6150,2770],[3140,86330,68830,36560,31310,26060,20810,16700,13320,9950,6570,3200],[3160,88040,70540,37220,31970,26720,21470,17120,13750,10370,7000,3620],[3180,89750,72250,37880,32630,27380,22130,17540,14170,10790,7420,4040],[3200,91460,73960,38540,33290,28040,22790,17970,14590,11220,7840,4470],[3220,93170,75670,40120,33950,28700,23450,18390,15020,11640,8270,4890],[3240,95430,77380,41770,34610,29360,24110,18860,15440,12070,8690,5320],[3260,97880,79100,43420,35270,30020,24770,19520,15870,12490,9120,5740],[3280,100320,80810,45070,35920,30670,25420,20170,16290,12910,9540,6160],[3300,102770,82520,46720,36580,31330,26080,20830,16710,13340,9960,6590],[3320,105210,84230,48370,37240,31990,26740,21490,17140,13760,10390,7010],[3340,107660,85940,49940,37870,32620,27370,22120,17540,14170,10790,7420],[3360,110100,87650,51510,38500,33250,28000,22750,17950,14570,11200,7820],[3380,112550,89370,53070,39950,33880,28630,23380,18350,14970,11600,8220],[3400,114990,91080,54640,41510,34500,29250,24000,18750,15370,12000,8620],[3420,117440,92790,56200,43080,35130,29880,24630,19380,15780,12400,9030],[3440,119880,94880,57770,44640,35750,30500,25250,20000,16180,12800,9430],[3460,122330,97330,59330,46210,36380,31130,25880,20630,16580,13210,9830],[3480,124770,99770,60900,47770,37010,31760,26510,21260,16980,13610,10230],[3500,127220,102220,62460,49340,37630,32380,27130,21880,17390,14010,10640],[3520,129660,104660,64030,50900,38260,33010,27760,22510,17790,14410,11040],[3540,132110,107110,65590,52460,39340,33630,28380,23130,18190,14820,11440],[3560,134550,109550,67150,54030,40900,34260,29010,23760,18590,15220,11840],[3580,137000,112000,68720,55590,42470,34880,29630,24380,19130,15620,12250],[3600,139440,114440,70280,57160,44030,35510,30260,25010,19760,16020,12650],[3620,141890,116890,71850,58720,45600,36140,30890,25640,20390,16420,13050],[3640,144330,119330,73410,60290,47160,36760,31510,26260,21010,16830,13450],[3660,146780,121780,74980,61850,48730,37390,32140,26890,21640,17230,13850],[3680,149220,124220,76540,63420,50290,38010,32760,27510,22260,17630,14260],[3700,151670,126670,78110,64980,51860,38730,33390,28140,22890,18030,14660],[3720,154110,129110,79670,66550,53420,40300,34020,28770,23520,18440,15060],[3740,156560,131560,81230,68110,54980,41860,34640,29390,24140,18890,15460],[3760,163920,136090,84260,71130,58010,44880,35850,30600,25350,20100,16240],[3780,166590,138740,85970,72850,59720,46600,36540,31290,26040,20790,16680],[3800,169260,141400,87680,74560,61430,48310,37220,31970,26720,21470,17120],[3820,171930,144050,89390,76270,63140,50020,37900,32650,27400,22150,17560],[3840,174600,146710,91100,77980,64850,51730,38600,33340,28090,22840,18000],[3860,177270,149360,92820,79690,66570,53440,40320,34020,28770,23520,18440],[3880,179940,152020,94920,81400,68280,55150,42030,34710,29460,24210,18960],[3900,182610,154670,97370,83110,69990,56860,43740,35390,30140,24890,19640],[3920,185280,157330,99810,84830,71700,58580,45450,36080,30830,25580,20330],[3940,187950,159980,102260,86540,73410,60290,47160,36760,31510,26260,21010],[3960,190620,162640,104700,88250,75120,62000,48870,37450,32200,26950,21700],[3980,193290,165290,107150,89960,76840,63710,50590,38130,32880,27630,22380],[4000,195960,167950,109590,91670,78550,65420,52300,39170,33570,28320,23070],[4020,198630,170600,112040,93380,80260,67130,54010,40880,34250,29000,23750],[4040,201300,173260,114480,95730,81970,68840,55720,42590,34930,29680,24430],[4060,203970,175910,116930,98180,83680,70560,57430,44310,35620,30370,25120],[4080,206640,178570,119370,100620,85390,72270,59140,46020,36300,31050,25800],[4100,209310,181220,121820,103070,87100,73980,60850,47730,36990,31740,26490],[4120,211980,183880,124260,105510,88820,75690,62570,49440,37670,32420,27170],[4140,214650,186530,126710,107960,90530,77400,64280,51150,38360,33110,27860],[4160,217320,189190,129150,110400,92240,79110,65990,52860,39740,33790,28540],[4180,219990,191840,131600,112850,94100,80830,67700,54580,41450,34480,29230],[4200,222660,194500,134040,115290,96540,82540,69410,56290,43160,35160,29910],[4220,225330,197150,136490,117740,98990,84250,71120,58000,44870,35850,30600],[4240,228000,199810,138930,120180,101430,85960,72830,59710,46580,36530,31280],[4260,230670,202460,141380,122630,103880,87670,74550,61420,48300,37220,31970],[4280,233340,205120,143820,125070,106320,89380,76260,63130,50010,37900,32650],[4300,236010,207770,146270,127520,108770,91090,77970,64840,51720,38590,33330],[4320,238680,210430,148710,129960,111210,92810,79680,66560,53430,40310,34020],[4340,241350,213080,151160,132410,113660,94910,81390,68270,55140,42020,34700],[4360,244020,215740,153600,134850,116100,97350,83100,69980,56850,43730,35390],[4380,246690,218390,156050,137300,118550,99800,84820,71690,58570,45440,36070],[4400,249360,221050,158490,139740,120990,102240,86530,73400,60280,47150,36760],[4420,252030,223700,160940,142190,123440,104690,88240,75110,61990,48860,37440],[4440,254700,226360,163380,144630,125880,107130,89950,76820,63700,50570,38130],[4460,257370,229010,165830,147080,128330,109580,91660,78540,65410,52290,39160],[4480,260040,231670,168270,149520,130770,112020,93370,80250,67120,54000,40870],[4500,262840,234460,170850,152100,133350,114600,95850,82050,68930,55800,42680],[4520,265650,237250,173430,154680,135930,117180,98430,83860,70730,57610,44480],[4540,268450,240040,176010,157260,138510,119760,101010,85670,72540,59420,46290],[4560,271260,242830,178590,159840,141090,122340,103590,87470,74350,61220,48100],[4580,276560,248120,183670,164920,146170,127420,108670,89920,76150,63030,49900],[4600,279370,250910,186250,167500,148750,130000,111250,92500,77960,64830,51710],[4620,282170,253700,188830,170080,151330,132580,113830,95080,79760,66640,53510],[4640,284980,256490,191410,172660,153910,135160,116410,97660,81570,68450,55320],[4660,287780,259280,193990,175240,156490,137740,118990,100240,83380,70250,57130],[4680,290590,262070,196570,177820,159070,140320,121570,102820,85180,72060,58930],[4700,293390,264860,199150,180400,161650,142900,124150,105400,86990,73860,60740],[4720,296200,267650,201730,182980,164230,145480,126730,107980,89230,75670,62540],[4740,299000,270440,204310,185560,166810,148060,129310,110560,91810,77480,64350],[4760,301810,273230,206890,188140,169390,150640,131890,113140,94390,79280,66160],[4780,304610,276020,209470,190720,171970,153220,134470,115720,96970,81090,67960],[4800,307420,278810,212050,193300,174550,155800,137050,118300,99550,82890,69770],[4820,310220,281600,214630,195880,177130,158380,139630,120880,102130,84700,71570],[4840,313030,284390,217210,198460,179710,160960,142210,123460,104710,86510,73380],[4860,315830,287180,219790,201040,182290,163540,144790,126040,107290,88540,75190],[4880,318640,289970,222370,203620,184870,166120,147370,128620,109870,91120,76990],[4900,321440,292760,224950,206200,187450,168700,149950,131200,112450,93700,78800],[4920,324250,295550,227530,208780,190030,171280,152530,133780,115030,96280,80600],[4940,327050,298340,230110,211360,192610,173860,155110,136360,117610,98860,82410],[4960,329860,301130,232690,213940,195190,176440,157690,138940,120190,101440,84220],[4980,332660,303920,235270,216520,197770,179020,160270,141520,122770,104020,86020],[5000,335470,306710,237850,219100,200350,181600,162850,144100,125350,106600,87850],[5020,338270,309500,240430,221680,202930,184180,165430,146680,127930,109180,90430],[5040,341080,312290,243010,224260,205510,186760,168010,149260,130510,111760,93010],[5060,343880,315080,245590,226840,208090,189340,170590,151840,133090,114340,95590],[5080,346690,317870,248170,229420,210670,191920,173170,154420,135670,116920,98170],[5100,349490,320660,250750,232000,213250,194500,175750,157000,138250,119500,100750],[5120,352300,323450,253330,234580,215830,197080,178330,159580,140830,122080,103330],[5140,355100,326240,255910,237160,218410,199660,180910,162160,143410,124660,105910],[5160,357910,329030,258490,239740,220990,202240,183490,164740,145990,127240,108490],[5180,360710,331820,261070,242320,223570,204820,186070,167320,148570,129820,111070],[5200,363520,334610,263650,244900,226150,207400,188650,169900,151150,132400,113650],[5220,366320,337400,266230,247480,228730,209980,191230,172480,153730,134980,116230],[5240,369130,340190,268810,250060,231310,212560,193810,175060,156310,137560,118810],[5260,371930,342980,271390,252640,233890,215140,196390,177640,158890,140140,121390],[5280,374740,345770,273970,255220,236470,217720,198970,180220,161470,142720,123970],[5300,377540,348560,276550,257800,239050,220300,201550,182800,164050,145300,126550],[5320,380350,351350,279130,260380,241630,222880,204130,185380,166630,147880,129130],[5340,383150,354140,281710,262960,244210,225460,206710,187960,169210,150460,131710],[5360,385960,356930,284290,265540,246790,228040,209290,190540,171790,153040,134290],[5380,388760,359720,286870,268120,249370,230620,211870,193120,174370,155620,136870],[5400,391570,362510,289450,270700,251950,233200,214450,195700,176950,158200,139450],[5420,394370,365300,292030,273280,254530,235780,217030,198280,179530,160780,142030],[5440,397180,368090,294610,275860,257110,238360,219610,200860,182110,163360,144610],[5460,399980,370880,297190,278440,259690,240940,222190,203440,184690,165940,147190],[5480,402790,373670,299770,281020,262270,243520,224770,206020,187270,168520,149770],[5500,405590,376460,302350,283600,264850,246100,227350,208600,189850,171100,152350],[5520,408400,379250,304930,286180,267430,248680,229930,211180,192430,173680,154930],[5540,411200,382040,307510,288760,270010,251260,232510,213760,195010,176260,157510],[5560,414010,384830,310090,291340,272590,253840,235090,216340,197590,178840,160090],[5580,416810,387620,312670,293920,275170,256420,237670,218920,200170,181420,162670],[5600,419620,390410,315250,296500,277750,259000,240250,221500,202750,184000,165250],[5620,422420,393200,317830,299080,280330,261580,242830,224080,205330,186580,167830],[5640,425230,395990,320410,301660,282910,264160,245410,226660,207910,189160,170410],[5660,428030,398780,322990,304240,285490,266740,247990,229240,210490,191740,172990],[5680,430840,401570,325570,306820,288070,269320,250570,231820,213070,194320,175570],[5700,433640,404360,328150,309400,290650,271900,253150,234400,215650,196900,178150],[5720,436450,407150,330730,311980,293230,274480,255730,236980,218230,199480,180730],[5740,439250,409940,333310,314560,295810,277060,258310,239560,220810,202060,183310],[5760,442060,412730,335890,317140,298390,279640,260890,242140,223390,204640,185890],[5780,444860,415520,338470,319720,300970,282220,263470,244720,225970,207220,188470],[5800,447670,418310,341050,322300,303550,284800,266050,247300,228550,209800,191050],[5820,450470,421100,343630,324880,306130,287380,268630,249880,231130,212380,193630],[5840,470380,441000,372100,353350,334600,315850,297100,278350,259600,240850,222100],[5860,475720,446320,377240,358490,339740,320990,302240,283490,264740,245990,227240],[5880,478690,449140,379880,361130,342380,323630,304880,286130,267380,248630,229880],[5900,483220,451960,382520,363770,345020,326270,307520,288770,270020,251270,232520],[5920,487760,454780,385160,366410,347660,328910,310160,291410,272660,253910,235160],[5940,492300,457600,387800,369050,350300,331550,312800,294050,275300,256550,237800],[5960,496830,460420,390440,371690,352940,334190,315440,296690,277940,259190,240440],[5980,501370,463240,393080,374330,355580,336830,318080,299330,280580,261830,243080],[6000,505900,466060,395720,376970,358220,339470,320720,301970,283220,264470,245720],[6020,510440,468880,398360,379610,360860,342110,323360,304610,285860,267110,248360],[6040,514980,471700,401000,382250,363500,344750,326000,307250,288500,269750,251000],[6060,519510,474520,403640,384890,366140,347390,328640,309890,291140,272390,253640],[6080,524050,477340,406280,387530,368780,350030,331280,312530,293780,275030,256280],[6100,528580,481250,408920,390170,371420,352670,333920,315170,296420,277670,258920],[6120,533120,485760,411560,392810,374060,355310,336560,317810,299060,280310,261560],[6140,537660,490280,414200,395450,376700,357950,339200,320450,301700,282950,264200],[6160,542190,494790,416840,398090,379340,360590,341840,323090,304340,285590,266840],[6180,546730,499300,419480,400730,381980,363230,344480,325730,306980,288230,269480],[6200,551260,503810,422120,403370,384620,365870,347120,328370,309620,290870,272120],[6220,555800,508320,424760,406010,387260,368510,349760,331010,312260,293510,274760],[6240,560340,512840,427400,408650,389900,371150,352400,333650,314900,296150,277400],[6260,564870,517350,430040,411290,392540,373790,355040,336290,317540,298790,280040],[6280,569410,521860,432680,413930,395180,376430,357680,338930,320180,301430,282680],[6300,573940,526370,435320,416570,397820,379070,360320,341570,322820,304070,285320],[6320,578480,530880,437960,419210,400460,381710,362960,344210,325460,306710,287960],[6340,583020,535400,440600,421850,403100,384350,365600,346850,328100,309350,290600],[6360,587550,539910,443240,424490,405740,386990,368240,349490,330740,311990,293240],[6380,592090,544420,445880,427130,408380,389630,370880,352130,333380,314630,295880],[6400,596620,548930,448520,429770,411020,392270,373520,354770,336020,317270,298520],[6420,601160,553440,451160,432410,413660,394910,376160,357410,338660,319910,301160],[6440,605700,557960,453800,435050,416300,397550,378800,360050,341300,322550,303800],[6460,610230,562470,456440,437690,418940,400190,381440,362690,343940,325190,306440],[6480,614770,566980,459080,440330,421580,402830,384080,365330,346580,327830,309080],[6500,619300,571490,461720,442970,424220,405470,386720,367970,349220,330470,311720],[6520,623840,576000,464360,445610,426860,408110,389360,370610,351860,333110,314360],[6540,628380,580520,467000,448250,429500,410750,392000,373250,354500,335750,317000],[6560,632910,585030,469640,450890,432140,413390,394640,375890,357140,338390,319640],[6580,637450,589540,472280,453530,434780,416030,397280,378530,359780,341030,322280],[6600,641980,594050,474920,456170,437420,418670,399920,381170,362420,343670,324920],[6620,646520,598560,477560,458810,440060,421310,402560,383810,365060,346310,327560],[6640,651060,603080,481320,461450,442700,423950,405200,386450,367700,348950,330200],[6660,655590,607590,485540,464090,445340,426590,407840,389090,370340,351590,332840],[6680,660130,612100,489760,466730,447980,429230,410480,391730,372980,354230,335480],[6700,664660,616610,493990,469370,450620,431870,413120,394370,375620,356870,338120],[6720,669200,621120,498210,472010,453260,434510,415760,397010,378260,359510,340760],[6740,673740,625640,502440,474650,455900,437150,418400,399650,380900,362150,343400],[6760,678270,630150,506660,477290,458540,439790,421040,402290,383540,364790,346040],[6780,682810,634660,510880,480880,461180,442430,423680,404930,386180,367430,348680],[6800,687340,639170,515110,485110,463820,445070,426320,407570,388820,370070,351320],[6820,691880,643680,519330,489330,466460,447710,428960,410210,391460,372710,353960],[6840,696420,648200,523560,493560,469100,450350,431600,412850,394100,375350,356600],[6860,700950,652710,527780,497780,471740,452990,434240,415490,396740,377990,359240],[6880,705490,657220,532000,502000,474380,455630,436880,418130,399380,380630,361880],[6900,710020,661730,536230,506230,477020,458270,439520,420770,402020,383270,364520],[6920,714560,666240,540450,510450,480450,460910,442160,423410,404660,385910,367160],[6940,719100,670760,544680,514680,484680,463550,444800,426050,407300,388550,369800],[6960,723630,675270,548900,518900,488900,466190,447440,428690,409940,391190,372440],[6980,728170,679780,553120,523120,493120,468830,450080,431330,412580,393830,375080],[7000,732700,684290,557350,527350,497350,471470,452720,433970,415220,396470,377720],[7020,737240,688800,561570,531570,501570,474110,455360,436610,417860,399110,380360],[7040,741780,693320,565800,535800,505800,476750,458000,439250,420500,401750,383000],[7060,746310,697830,570020,540020,510020,480020,460640,441890,423140,404390,385640],[7080,750850,702340,574240,544240,514240,484240,463280,444530,425780,407030,388280],[7100,755380,706850,578470,548470,518470,488470,465920,447170,428420,409670,390920],[7120,759920,711360,582690,552690,522690,492690,468560,449810,431060,412310,393560],[7140,764460,715880,586920,556920,526920,496920,471200,452450,433700,414950,396200],[7160,768990,720390,591140,561140,531140,501140,473840,455090,436340,417590,398840],[7180,773530,724900,595360,565360,535360,505360,476480,457730,438980,420230,401480],[7200,778060,729410,599590,569590,539590,509590,479590,460370,441620,422870,404120],[7220,782600,733920,603810,573810,543810,513810,483810,463010,444260,425510,406760],[7240,787140,738440,608040,578040,548040,518040,488040,465650,446900,428150,409400],[7260,791670,742950,612260,582260,552260,522260,492260,468290,449540,430790,412040],[7280,796210,747460,616480,586480,556480,526480,496480,470930,452180,433430,414680],[7300,800740,751970,620710,590710,560710,530710,500710,473570,454820,436070,417320],[7320,805280,756480,624930,594930,564930,534930,504930,476210,457460,438710,419960],[7340,809820,761000,629160,599160,569160,539160,509160,479160,460100,441350,422600],[7360,814350,765510,633380,603380,573380,543380,513380,483380,462740,443990,425240],[7380,818890,770020,637600,607600,577600,547600,517600,487600,465380,446630,427880],[7400,823420,774530,641830,611830,581830,551830,521830,491830,468020,449270,430520],[7420,827960,779040,646050,616050,586050,556050,526050,496050,470660,451910,433160],[7440,832500,783560,650280,620280,590280,560280,530280,500280,473300,454550,435800],[7460,837030,788070,654500,624500,594500,564500,534500,504500,475940,457190,438440],[7480,841570,792580,658720,628720,598720,568720,538720,508720,478720,459830,441080],[7500,846100,797090,662950,632950,602950,572950,542950,512950,482950,462470,443720],[7520,850640,801600,667170,637170,607170,577170,547170,517170,487170,465110,446360],[7540,855180,806120,671400,641400,611400,581400,551400,521400,491400,467750,449000],[7560,859710,810630,675620,645620,615620,585620,555620,525620,495620,470390,451640],[7580,864250,815140,679840,649840,619840,589840,559840,529840,499840,473030,454280],[7600,868780,819650,684070,654070,624070,594070,564070,534070,504070,475670,456920],[7620,873320,824160,688290,658290,628290,598290,568290,538290,508290,478310,459560],[7640,877860,828680,692520,662520,632520,602520,572520,542520,512520,482520,462200],[7660,882390,833190,696740,666740,636740,606740,576740,546740,516740,486740,464840],[7680,886930,837700,700960,670960,640960,610960,580960,550960,520960,490960,467480],[7700,891460,842210,705190,675190,645190,615190,585190,555190,525190,495190,470120],[7720,896000,846720,709410,679410,649410,619410,589410,559410,529410,499410,472760],[7740,900540,851240,713640,683640,653640,623640,593640,563640,533640,503640,475400],[7760,905070,855750,717860,687860,657860,627860,597860,567860,537860,507860,478040],[7780,909610,860260,722080,692080,662080,632080,602080,572080,542080,512080,482080],[7800,914140,864770,726310,696310,666310,636310,606310,576310,546310,516310,486310],[7820,918680,869280,730530,700530,670530,640530,610530,580530,550530,520530,490530],[7840,923220,873800,734760,704760,674760,644760,614760,584760,554760,524760,494760],[7860,927750,878310,738980,708980,678980,648980,618980,588980,558980,528980,498980],[7880,932290,882820,743200,713200,683200,653200,623200,593200,563200,533200,503200],[7900,936820,887330,747430,717430,687430,657430,627430,597430,567430,537430,507430],[7920,941360,891840,751650,721650,691650,661650,631650,601650,571650,541650,511650],[7940,945900,896360,755880,725880,695880,665880,635880,605880,575880,545880,515880],[7960,950430,900870,760100,730100,700100,670100,640100,610100,580100,550100,520100],[7980,954970,905380,764320,734320,704320,674320,644320,614320,584320,554320,524320],[8000,959500,909890,768550,738550,708550,678550,648550,618550,588550,558550,528550],[8020,964040,914400,772770,742770,712770,682770,652770,622770,592770,562770,532770],[8040,968580,918920,777000,747000,717000,687000,657000,627000,597000,567000,537000],[8060,973110,923430,781220,751220,721220,691220,661220,631220,601220,571220,541220],[8080,977650,927940,785440,755440,725440,695440,665440,635440,605440,575440,545440],[8100,982180,932450,789670,759670,729670,699670,669670,639670,609670,579670,549670],[8120,986720,936960,793890,763890,733890,703890,673890,643890,613890,583890,553890],[8140,991260,941480,798120,768120,738120,708120,678120,648120,618120,588120,558120],[8160,995790,945990,802340,772340,742340,712340,682340,652340,622340,592340,562340],[8180,1000330,950500,806560,776560,746560,716560,686560,656560,626560,596560,566560],[8200,1004860,955010,810790,780790,750790,720790,690790,660790,630790,600790,570790],[8220,1009400,959520,815010,785010,755010,725010,695010,665010,635010,605010,575010],[8240,1013940,964040,819240,789240,759240,729240,699240,669240,639240,609240,579240],[8260,1018470,968550,823460,793460,763460,733460,703460,673460,643460,613460,583460],[8280,1023010,973060,827680,797680,767680,737680,707680,677680,647680,617680,587680],[8300,1027540,977570,831910,801910,771910,741910,711910,681910,651910,621910,591910],[8320,1032080,982080,836130,806130,776130,746130,716130,686130,656130,626130,596130],[8340,1036740,986720,840480,810480,780480,750480,720480,690480,660480,630480,600480],[8360,1041420,991370,844840,814840,784840,754840,724840,694840,664840,634840,604840],[8380,1046100,996030,849210,819210,789210,759210,729210,699210,669210,639210,609210],[8400,1050780,1000680,853580,823580,793580,763580,733580,703580,673580,643580,613580],[8420,1055460,1005340,857950,827950,797950,767950,737950,707950,677950,647950,617950],[8440,1060140,1010000,862320,832320,802320,772320,742320,712320,682320,652320,622320],[8460,1064820,1014650,866680,836680,806680,776680,746680,716680,686680,656680,626680],[8480,1069500,1019310,871050,841050,811050,781050,751050,721050,691050,661050,631050],[8500,1074180,1023960,875420,845420,815420,785420,755420,725420,695420,665420,635420],[8520,1078860,1028620,879790,849790,819790,789790,759790,729790,699790,669790,639790],[8540,1083540,1033280,884160,854160,824160,794160,764160,734160,704160,674160,644160],[8560,1088220,1037930,888520,858520,828520,798520,768520,738520,708520,678520,648520],[8580,1092900,1042590,892890,862890,832890,802890,772890,742890,712890,682890,652890],[8600,1097580,1047240,897260,867260,837260,807260,777260,747260,717260,687260,657260],[8620,1102260,1051900,901630,871630,841630,811630,781630,751630,721630,691630,661630],[8640,1106940,1056560,906000,876000,846000,816000,786000,756000,726000,696000,666000],[8660,1111620,1061210,910360,880360,850360,820360,790360,760360,730360,700360,670360],[8680,1116300,1065870,914730,884730,854730,824730,794730,764730,734730,704730,674730],[8700,1120980,1070520,919100,889100,859100,829100,799100,769100,739100,709100,679100],[8720,1125660,1075180,923470,893470,863470,833470,803470,773470,743470,713470,683470],[8740,1130340,1079840,927840,897840,867840,837840,807840,777840,747840,717840,687840],[8760,1135020,1084490,932200,902200,872200,842200,812200,782200,752200,722200,692200],[8780,1139700,1089150,936570,906570,876570,846570,816570,786570,756570,726570,696570],[8800,1144380,1093800,940940,910940,880940,850940,820940,790940,760940,730940,700940],[8820,1149060,1098460,945310,915310,885310,855310,825310,795310,765310,735310,705310],[8840,1153740,1103120,949680,919680,889680,859680,829680,799680,769680,739680,709680],[8860,1158420,1107770,954040,924040,894040,864040,834040,804040,774040,744040,714040],[8880,1163100,1112430,958410,928410,898410,868410,838410,808410,778410,748410,718410],[8900,1167780,1117080,962780,932780,902780,872780,842780,812780,782780,752780,722780],[8920,1172460,1121740,967150,937150,907150,877150,847150,817150,787150,757150,727150],[8940,1177140,1126400,971520,941520,911520,881520,851520,821520,791520,761520,731520],[8960,1181820,1131050,975880,945880,915880,885880,855880,825880,795880,765880,735880],[8980,1186500,1135710,980250,950250,920250,890250,860250,830250,800250,770250,740250],[9000,1191180,1140360,984620,954620,924620,894620,864620,834620,804620,774620,744620],[9020,1195860,1145020,988990,958990,928990,898990,868990,838990,808990,778990,748990],[9040,1200540,1149680,993360,963360,933360,903360,873360,843360,813360,783360,753360],[9060,1205220,1154330,997720,967720,937720,907720,877720,847720,817720,787720,757720],[9080,1209900,1158990,1002090,972090,942090,912090,882090,852090,822090,792090,762090],[9100,1214580,1163640,1006460,976460,946460,916460,886460,856460,826460,796460,766460],[9120,1219260,1168300,1010830,980830,950830,920830,890830,860830,830830,800830,770830],[9140,1223940,1172960,1015200,985200,955200,925200,895200,865200,835200,805200,775200],[9160,1228620,1177610,1019560,989560,959560,929560,899560,869560,839560,809560,779560],[9180,1233300,1182270,1023930,993930,963930,933930,903930,873930,843930,813930,783930],[9200,1237980,1186920,1028300,998300,968300,938300,908300,878300,848300,818300,788300],[9220,1244640,1191580,1032670,1002670,972670,942670,912670,882670,852670,822670,792670],[9240,1251470,1196240,1037040,1007040,977040,947040,917040,887040,857040,827040,797040],[9260,1258290,1200890,1041400,1011400,981400,951400,921400,891400,861400,831400,801400],[9280,1265120,1205550,1045770,1015770,985770,955770,925770,895770,865770,835770,805770],[9300,1271940,1210200,1050140,1020140,990140,960140,930140,900140,870140,840140,810140],[9320,1278770,1214860,1054510,1024510,994510,964510,934510,904510,874510,844510,814510],[9340,1285590,1219520,1058880,1028880,998880,968880,938880,908880,878880,848880,818880],[9360,1292420,1224170,1063240,1033240,1003240,973240,943240,913240,883240,853240,823240],[9380,1299240,1228830,1067610,1037610,1007610,977610,947610,917610,887610,857610,827610],[9400,1306070,1233480,1071980,1041980,1011980,981980,951980,921980,891980,861980,831980],[9420,1312890,1238140,1076350,1046350,1016350,986350,956350,926350,896350,866350,836350],[9440,1319720,1244840,1080720,1050720,1020720,990720,960720,930720,900720,870720,840720],[9460,1326540,1251630,1085080,1055080,1025080,995080,965080,935080,905080,875080,845080],[9480,1333370,1258420,1089450,1059450,1029450,999450,969450,939450,909450,879450,849450],[9500,1340190,1265210,1093820,1063820,1033820,1003820,973820,943820,913820,883820,853820],[9520,1347020,1272000,1098190,1068190,1038190,1008190,978190,948190,918190,888190,858190],[9540,1353840,1278790,1102560,1072560,1042560,1012560,982560,952560,922560,892560,862560],[9560,1360670,1285580,1106920,1076920,1046920,1016920,986920,956920,926920,896920,866920],[9580,1367490,1292370,1111290,1081290,1051290,1021290,991290,961290,931290,901290,871290],[9600,1374320,1299160,1115660,1085660,1055660,1025660,995660,965660,935660,905660,875660],[9620,1381140,1305950,1120030,1090030,1060030,1030030,1000030,970030,940030,910030,880030],[9640,1387970,1312740,1124400,1094400,1064400,1034400,1004400,974400,944400,914400,884400],[9660,1394790,1319530,1128760,1098760,1068760,1038760,1008760,978760,948760,918760,888760],[9680,1401620,1326320,1133130,1103130,1073130,1043130,1013130,983130,953130,923130,893130],[9700,1408440,1333110,1137500,1107500,1077500,1047500,1017500,987500,957500,927500,897500],[9720,1415270,1339900,1141870,1111870,1081870,1051870,1021870,991870,961870,931870,901870],[9740,1422090,1346690,1146240,1116240,1086240,1056240,1026240,996240,966240,936240,906240],[9760,1428920,1353480,1150600,1120600,1090600,1060600,1030600,1000600,970600,940600,910600],[9780,1435740,1360270,1154970,1124970,1094970,1064970,1034970,1004970,974970,944970,914970],[9800,1442570,1367060,1159340,1129340,1099340,1069340,1039340,1009340,979340,949340,919340],[9820,1449390,1373850,1163710,1133710,1103710,1073710,1043710,1013710,983710,953710,923710],[9840,1456220,1380640,1168080,1138080,1108080,1078080,1048080,1018080,988080,958080,928080],[9860,1463040,1387430,1172440,1142440,1112440,1082440,1052440,1022440,992440,962440,932440],[9880,1469870,1394220,1176810,1146810,1116810,1086810,1056810,1026810,996810,966810,936810],[9900,1476690,1401010,1181180,1151180,1121180,1091180,1061180,1031180,1001180,971180,941180],[9920,1483520,1407800,1185550,1155550,1125550,1095550,1065550,1035550,1005550,975550,945550],[9940,1490340,1414590,1189920,1159920,1129920,1099920,1069920,1039920,1009920,979920,949920],[9960,1497170,1421380,1194280,1164280,1134280,1104280,1074280,1044280,1014280,984280,954280],[9980,1503990,1428170,1198650,1168650,1138650,1108650,1078650,1048650,1018650,988650,958650]],top:[1507400, 1431570, 1200840, 1170840, 1140840, 1110840, 1080840, 1050840, 1020840, 990840, 960840]};


// ════════════════════════════════════════════════════════════════════════
// ⚙️ 요율·수당 CONFIG는 이 파일이 아니라 exe 옆 config/rates-config.json에서 옵니다.
// 이 파일(app.js)은 화면 구조·계산 로직 전용이며, 지침 개정 시 이 파일을 고칠 필요가 없습니다.
// rates-config.json이 없거나 손상되면 앱 내장 기본값(default-rates-config.json)으로 자동
// 대체되고 화면 상단에 경고 배너가 표시됩니다.
// ════════════════════════════════════════════════════════════════════════
const {
  RATE_HAKGYO_PENSION, RATE_NATIONAL_PENSION, RATE_HEALTH, RATE_LONGTERM_OF_HEALTH, RATE_EMPLOYMENT_INS,
  JIKGEUP_PAY_TABLE,
  JEONGGEUN_RATE_TABLE: RAW_JEONGGEUN_RATE_TABLE,
  JEONGGEUN_ADD_PAY_TABLE: RAW_JEONGGEUN_ADD_PAY_TABLE,
  JEONGGEUN_ADD_PAY_EXTRA,
  OVERTIME_RATE_CONFIG,
  PUBLIC_GEUNSOK_CONFIG,
  PUBLIC_BASE_PAY,
  PUBLIC_BONUS_HOLIDAY,
  RETIRE_ALLOWANCE_RATE_TABLE: RAW_RETIRE_ALLOWANCE_RATE_TABLE,
  RETIRE_ALLOWANCE_CAP_YEARS,
  GONJEONG_BANDS,
  ADEQUATE_WAGE_MONTHLY,
  BASE_PAY_TABLE,
  TEACHER_BASE_PAY_TABLE,
  PUBLIC_JOBS,
  allowanceDefaults,
} = window.ratesConfig;

function withInfinity(table) {
  return table.map(row => ({ ...row, maxYears: row.maxYears === null ? Infinity : row.maxYears }));
}
const JEONGGEUN_RATE_TABLE = withInfinity(RAW_JEONGGEUN_RATE_TABLE);
const JEONGGEUN_ADD_PAY_TABLE = withInfinity(RAW_JEONGGEUN_ADD_PAY_TABLE);
const RETIRE_ALLOWANCE_RATE_TABLE = withInfinity(RAW_RETIRE_ALLOWANCE_RATE_TABLE);

function getRetireAllowanceRate(years) {
  if (years < 1) return 0; // 재직 1년 미만은 퇴직수당 없음(공무원연금법 제62조①, 사학연금법 준용)
  return (RETIRE_ALLOWANCE_RATE_TABLE.find(r => years < r.maxYears) || RETIRE_ALLOWANCE_RATE_TABLE[RETIRE_ALLOWANCE_RATE_TABLE.length - 1]).rate;
}

if (window.ratesConfigUsedFallback) {
  window.addEventListener('DOMContentLoaded', () => {
    const banner = document.createElement('div');
    const reason = window.ratesConfigFallbackReason ? ` (${window.ratesConfigFallbackReason})` : '';
    banner.textContent = `⚠️ config/rates-config.json을 찾을 수 없거나 형식이 잘못되어 앱 내장 기본값으로 실행 중입니다${reason}. exe와 같은 폴더의 config 폴더를 확인하세요.`;
    banner.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#fef2f2;color:#991b1b;border-bottom:1px solid #fecaca;padding:8px 16px;font-size:13px;font-weight:700;text-align:center;z-index:9999;';
    document.body.prepend(banner);
  });
}

    // ════════════════════════════════════════════════════════════════════════
    // 📌 지침·협약 개정 시 확인해야 할 위치 목록 (매년 1~2월, 임금협약 체결 시 갱신 필요)
    // 계산에 쓰이는 요율·구간표는 대부분 바로 아래 "⚙️ 지침·요율 CONFIG" 블록 하나에 모여 있습니다.
    // 지침이 개정되면 우선 그 블록부터 확인하세요. CONFIG에 없는 나머지(호봉표·세법 브래킷·개별 수당 기본값 등)는
    // 아래 표의 위치(변수/함수명)에서 찾을 수 있습니다.
    // (검색 팁: 아래 각 변수/함수명을 Ctrl+F로 찾으면 해당 정의부로 바로 이동합니다)
    //
    //  구분                          위치(변수/함수명)                 적용 기준 문서
    //  --------------------------  --------------------------------  --------------------------------------------
    //  4대보험·연금 요율 / 직급보조비 / 정근수당(가산금 포함) /          ⚙️ 지침·요율 CONFIG 블록 (바로 아래,
    //  시간외근무수당 단가 계수 / 교육공무직 근속수당·기본급/            RATE_*, JIKGEUP_PAY_TABLE, JEONGGEUN_*,
    //  상여금·명절휴가비 / 퇴직수당·퇴직금 지급률표                     OVERTIME_RATE_CONFIG, PUBLIC_* 등)         각 항목 주석에 근거 문서 명시
    //  사무직원 봉급표(9~5급)        BASE_PAY_TABLE                    공무원보수규정 별표(사용자 제공 봉급표)
    //  교원 봉급표(1~40호봉)         TEACHER_BASE_PAY_TABLE            공무원보수규정 별표11
    //  교육공무직 세부 직종별 특성    PUBLIC_JOBS                       04. 2026 교육공무직원 임금 지급 기준
    //  정액급식비·명절휴가비 비율·위험수당·식생활지도수당 등 개별 금액 → renderAllowanceList() 내 value="..." 각 input   06. 2025 단체(임금)협약 적용 안내 (2026년 인상표)
    //                                ※ 이 값들은 코드 수정 없이도 앱 화면에서 사용자가 직접 고쳐 쓸 수 있습니다.
    //  공정수당 구간표 / 적정임금('27 예정) → GONJEONG_BANDS, ADEQUATE_WAGE_MONTHLY   14. 공공부문 비정규직 처우개선 가이드라인(공정수당등)
    //  소득세 간이세액표 근사 산식   computeIncomeTax()                 policy.ambitstock.com(간이세액표 개괄) 등 공개 자료 기반 근사(정확한 표는 국세청 홈택스 참조)
    //  공무원연금 1기간(~2009) 지급률  getOldPensionRate()             공무원연금공단·사학연금 안내(20년까지 2.5%p/년, 이후 2%p/년, 33년 76%)
    //  공무원연금 3기간(2016~) 연도별 지급률  getPensionRateForYear()  policyin.co.kr 등 공개자료(2016년 1.878%→2035년 1.7% 단계적 인하)
    //  퇴직소득세 근속연수공제·환산급여공제·세율표  getServiceYearsDeduction(), getConvertedIncomeDeduction(),
    //                                            getComprehensiveTaxRate()   국세청 「2026년 귀속 퇴직소득 세액계산 프로그램(상반기용)」
    //                                            ※ 매년 갱신되는 표이며, 하반기(2026.7.1.~) 퇴직분은 국세청이 별도 배포하는 하반기용 세율표로 교체 필요
    //  휴직·직위해제·징계 종류별 지급률(급여대장 고급 모드)  LEAVE_TYPES  15. 지방공무원보수업무 등 처리지침 Ⅶ장(각종 사유에 따른 수당 등의 감액지급) + 웹 검증(wean.co.kr 등)
    //
    // ⚠️ 위 표에 없는 개별 allowance-input의 value 값(예: 담임수당, 보직교사수당 등)은
    //    HTML의 renderAllowanceList() 함수 내부 템플릿 리터럴에서 id="valXXX" 검색으로 위치를 찾을 수 있습니다.
    // ════════════════════════════════════════════════════════════════════════
    function switchTab(tabId, btn) {
      document.querySelectorAll('.tkpay .tab-button').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tkpay .tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
      // 퇴직급여 계산기 탭 진입 시 급여시뮬레이터의 현재 값으로 자동 동기화
      if (tabId === 'pensionTab' && document.getElementById('empType').value !== 'public') {
        loadCurrentIncomeToPension();
      }
    }


    function initHobongOptions() {
      const select = document.getElementById('userHobong');
      select.innerHTML = '';
      for (let i = 1; i <= 40; i++) {
        const opt = document.createElement('option');
        opt.value = i;
        opt.innerText = `${i}호봉`;
        if (i === 10) opt.selected = true;
        select.appendChild(opt);
      }
    }

    function getTeacherBasePay(hobong) {
      const idx = Math.min(Math.max(hobong, 1), TEACHER_BASE_PAY_TABLE.length) - 1;
      return TEACHER_BASE_PAY_TABLE[idx];
    }

    // 사무직원(9급~5급): 위 BASE_PAY_TABLE의 실제 봉급표 수치를 그대로 반영.
    // 교원: 위 TEACHER_BASE_PAY_TABLE(별표11 원문, 1~40호봉)을 그대로 반영. 40호봉 초과 입력은 40호봉 금액으로 고정.
    function getBasePay(grade, hobong) {
      const table = BASE_PAY_TABLE[grade];
      if (!table) return getTeacherBasePay(hobong);
      const idx = Math.min(Math.max(hobong, 1), table.length) - 1;
      return table[idx];
    }

    // 직급보조비(사무직원) — 값은 상단 CONFIG의 JIKGEUP_PAY_TABLE 참고
    function getJikgeupPay(grade) {
      return JIKGEUP_PAY_TABLE[grade] ?? 175000;
    }

    // 정근수당(연 2회, 1·7월 지급) 지급률 — 값은 상단 CONFIG의 JEONGGEUN_RATE_TABLE 참고
    function getJeonggeunRate(years) {
      return (JEONGGEUN_RATE_TABLE.find(r => years < r.maxYears) || JEONGGEUN_RATE_TABLE[JEONGGEUN_RATE_TABLE.length - 1]).rate;
    }

    // 정근수당가산금(매월 정액) + 정근수당 가산금의 가산금("추가가산금", 20년 이상 근속자만 자동 가산) — 사무직원·교원 공통
    // 값은 상단 CONFIG의 JEONGGEUN_ADD_PAY_TABLE / JEONGGEUN_ADD_PAY_EXTRA 참고.
    // 추가가산금(20년↑ 자동 합산분)은 별도 항목으로 표시하지 않고 base에 합산해 반환.
    function getJeonggeunAddPay(years) {
      const base = (JEONGGEUN_ADD_PAY_TABLE.find(r => years < r.maxYears) || JEONGGEUN_ADD_PAY_TABLE[JEONGGEUN_ADD_PAY_TABLE.length - 1]).base;
      let extra = 0;
      if (years >= 20) extra = years >= 25 ? JEONGGEUN_ADD_PAY_EXTRA.from25 : JEONGGEUN_ADD_PAY_EXTRA.from20;
      return base + extra;
    }

    // 시간외근무수당 시간당 단가 — 계수는 상단 CONFIG의 OVERTIME_RATE_CONFIG 참고.
    // ※ "기준호봉 봉급액"은 별도로 고시되는 고정 기준값이나, 해당 표가 제공 문서에는
    //   없어 사용자의 현재 본봉(호봉 기준)으로 근사 대체함 (근사치임을 UI에 안내)
    // 시간외근무수당 단가(공무원수당 등에 관한 규정 제15조②·③, 별표12 — 2026.1.2. 개정):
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
    // 실과담당교원 가산금(공무원수당 등에 관한 규정 별표11 제2호다목5, 2026.9.29. 개정) — 호봉별 월 지급액
    function getSilgwaAmount(h) {
      return h >= 31 ? 50000 : h >= 22 ? 45000 : h >= 14 ? 40000 : h >= 9 ? 35000 : h >= 5 ? 30000 : 25000;
    }
    function getOvertimeFixedDefault(type, grade, basePay) {
      return Math.floor(getOvertimeHourlyRate(type, grade, basePay)) * 10;
    }

    // 시간외근무수당 초과분(정액 10시간 초과분) 자동계산: 체크 + 시간 입력 시 시간당 단가 × 시간
    function computeOvertimeExtra(type, grade, basePay) {
      const chk = document.getElementById('chkOvertimeExtra');
      const hoursEl = document.getElementById('valOvertimeExtraHours');
      if (!chk || !hoursEl) return 0;
      const hours = parseFloat(hoursEl.value) || 0;
      const rate = getOvertimeHourlyRate(type, grade, basePay);
      const amount = chk.checked ? Math.floor(rate * hours) : 0;
      const displayEl = document.getElementById('overtimeExtraDisplay');
      const hiddenEl = document.getElementById('valOvertimeExtraAmount');
      if (displayEl) displayEl.textContent = `시간당 약 ${Math.floor(rate).toLocaleString()}원 × ${hours}시간 = ${amount.toLocaleString()}원`;
      if (hiddenEl) hiddenEl.value = amount;
      return amount;
    }

    // 교육공무직 근속수당 — 값은 상단 CONFIG의 PUBLIC_GEUNSOK_CONFIG 참고
    function getPublicGeunsokPay(years) {
      if (years < 1) return 0;
      return Math.min(Math.floor(years), PUBLIC_GEUNSOK_CONFIG.capYears) * PUBLIC_GEUNSOK_CONFIG.perYear;
    }

    function getPublicJobInfo(job) { return PUBLIC_JOBS[job] || { type1: false }; }
    function getPublicBasePay(job) { return getPublicJobInfo(job).type1 ? PUBLIC_BASE_PAY.type1 : PUBLIC_BASE_PAY.type2; }

    function monthsBetweenDates(startStr, endStr) {
      const start = new Date(startStr);
      const end = new Date(endStr);
      if (isNaN(start) || isNaN(end) || end < start) return 0;
      let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      let dayDiff = end.getDate() - start.getDate();
      if (dayDiff < 0) {
        months -= 1;
        const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
        dayDiff += prevMonthLastDay;
      }
      return months + dayDiff / 30;
    }
    function daysBetweenDates(startStr, endStr) {
      const start = new Date(startStr);
      const end = new Date(endStr);
      return Math.floor((end - start) / 86400000) + 1; // 양쪽 날짜 포함
    }

    // ===== 입사일 · 기준일(또는 예상 퇴직일) 기반 근속연수 자동 계산 =====
    // 근속연수(년) = (기준일 − 입사일) ÷ 365.25(윤년 평균). 기준일을 미래 날짜로 입력하면
    // "향후 몇 년 후" 시점의 근속연수를 그대로 예상할 수 있어, 이 시뮬레이터의 "미래 급여 예상" 목적에 맞춰 설계함.
    function calcYearsBetween(startStr, endStr) {
      if (!startStr || !endStr) return null;
      const start = new Date(startStr + 'T00:00:00');
      const end = new Date(endStr + 'T00:00:00');
      if (isNaN(start) || isNaN(end) || end < start) return null;
      const diffDays = (end - start) / 86400000;
      return diffDays / 365.25;
    }
    // 오늘 날짜를 "YYYY-MM-DD" 문자열로 반환 (날짜 입력란 기본값 세팅용)
    function todayISO() {
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    // 네이티브 <input type="date">에서 연도 칸에 4자리를 초과해 계속 입력하면(예: 빠르게 연속 타이핑 시)
    // 연도가 "202603"처럼 6자리로 밀려버리는 브라우저 입력 버그를 보정한다.
    // 앞 4자리만 실제 연도로 인정하고 나머지는 버림 — 즉 4자리 입력 즉시 월 칸으로 넘어간 것과 동일한 결과가 되도록 값을 고쳐준다.
    // onchange 핸들러 맨 앞에서 sanitizeDateInput(this)를 호출해, 이후 로직이 항상 보정된 값을 읽도록 한다.
    function sanitizeDateInput(el) {
      if (!el || !el.value) return;
      const parts = el.value.split('-');
      if (parts.length === 3 && parts[0].length > 4) {
        const fixed = `${parts[0].slice(0, 4)}-${parts[1]}-${parts[2]}`;
        el.value = isNaN(new Date(fixed + 'T00:00:00').getTime()) ? '' : fixed;
      }
    }
    // 입사일(hireId)·기준일(asOfId) 두 날짜 입력값을 읽어 근속연수를 계산하고 workYearsId 입력란에 채워 넣는다.
    // 군필 체크 시 "군 복무경력 근속연수 가산" 개월수(#militaryMonths, 급여시뮬레이터 기준 — 급여대장 탭과 동일 값 공유)를
    // 연 단위로 환산해 반환. 미체크면 0.
    function getMilitaryYears() {
      const chk = document.getElementById('chkMilitary');
      if (!chk?.checked) return 0;
      const months = parseFloat(document.getElementById('militaryMonths')?.value) || 0;
      return Math.max(months, 0) / 12;
    }

    function updateWorkYearsFromDates(hireId, asOfId, workYearsId) {
      const hire = document.getElementById(hireId)?.value;
      const asOf = document.getElementById(asOfId)?.value;
      const years = calcYearsBetween(hire, asOf);
      const el = document.getElementById(workYearsId);
      const pureYears = years === null ? 0 : Math.round(years * 100) / 100; // 군 경력 제외 — 실제 재직기간만
      const roundedYears = years === null ? 0 : Math.round((years + getMilitaryYears()) * 100) / 100;
      if (el) {
        el.value = roundedYears;
        el.dataset.pureYears = pureYears; // 퇴직금·퇴직급여처럼 "현 직장 실제 근무기간"만 따지는 계산에 쓸 값(getPureWorkYears 참고)
      }
      return roundedYears;
    }

    // 퇴직금(근로기준법)·퇴직급여(공무원연금/사학연금)처럼 "현재 직장에서의 실제 계속근로기간"만 반영해야 하는
    // 계산 전용 헬퍼. #workYears/#pServiceYears 자체는 정근수당·정근수당가산금·호봉 등 인사상 "근속연수"
    // 개념이라 군필 가산이 포함돼 있으므로, 퇴직금/퇴직급여 계산 시에는 이 값 대신 반드시 이 함수를 사용해
    // 군 경력이 섞여 들어가지 않게 한다. (군 복무기간은 현 직장에서 실제로 근무한 기간이 아니므로 퇴직금
    // 산정의 기초가 되는 계속근로기간에 포함되지 않음)
    function getPureWorkYears(workYearsId) {
      const el = document.getElementById(workYearsId);
      const stored = el?.dataset.pureYears;
      if (stored !== undefined) return parseFloat(stored) || 0;
      return parseFloat(el?.value) || 0; // dataset이 아직 없는 예외적 상황에 대한 안전한 폴백
    }

    // ===== 휴직·직위해제·징계 기간 반영(고급 모드, 연도별 급여대장 전용) =====
    // "1년간 승급·수당 변동을 한눈에 보기 위한" 급여대장(Tab2)의 목적에 맞춰, 실제 휴직·처분 이력을
    // 입력하면 해당 월들의 봉급·수당이 자동으로 감액/미지급 반영됩니다. 사무직원·교원(호봉제, 공무원보수규정
    // 적용 대상)에만 적용되며, 근로기준법 체계인 교육공무직은 이 문서의 규정과 달라 범위에서 제외했습니다.
    // 근거: [15. 지방공무원보수업무 등 처리지침] Ⅶ장 "각종 사유에 따른 수당 등의 감액지급" 및 §정근수당
    // ※ 각 유형의 basePayTiers/allowanceTiers는 [경과연수 1년 이하, 1~2년 이하, 2년 초과] 구간별 지급률(0~1)입니다.
    //   mealJikgeupPaid=false면 정액급식비·직급보조비 등 근무기반 정액수당은 휴직 기간만큼 일할 감액됩니다.
    //   holidayPaid=false면 설·추석이 낀 달(2월·9월로 근사)의 명절휴가비가 미지급됩니다.
    //   tenureExcluded=true면 정근수당 지급률표의 "근무연수"에서도 해당 기간이 제외됩니다(근무연수 산입제외).
    const LEAVE_TYPES = {
      officialInjury: {
        label: '공무상 질병·부상 휴직 (참고용 — 전액 지급, 영향 없음)',
        basePayTiers: [1, 1, 1], allowanceTiers: [1, 1, 1],
        mealJikgeupPaid: true, holidayPaid: true, jeonggeunZeroOut: false, tenureExcluded: false
      },
      illness: {
        label: '일반 질병휴직(장기요양, 공무상 제외)',
        basePayTiers: [0.7, 0.5, 0], allowanceTiers: [0.7, 0.5, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: false, tenureExcluded: true
      },
      parental: {
        label: '육아휴직',
        basePayTiers: [0, 0, 0], allowanceTiers: [0, 0, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: false, tenureExcluded: false
      },
      study: {
        label: '유학휴직·1년 이상 국외연수휴직',
        basePayTiers: [0.5, 0.5, 0], allowanceTiers: [0.5, 0.5, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: false, tenureExcluded: false
      },
      otherLeave: {
        label: '기타 청원휴직(고용·연수·가족돌봄·해외동반·자기개발 등)',
        basePayTiers: [0, 0, 0], allowanceTiers: [0, 0, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: false, tenureExcluded: true
      },
      suspension: {
        label: '직위해제',
        basePayTiers: [0.5, 0.5, 0.5], allowanceTiers: [0, 0, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: false, tenureExcluded: true
      },
      discipline: {
        label: '징계처분(정직·강등 — 직무에 종사하지 못하는 기간)',
        basePayTiers: [0, 0, 0], allowanceTiers: [0, 0, 0],
        mealJikgeupPaid: false, holidayPaid: false, jeonggeunZeroOut: true, tenureExcluded: true
      }
    };
    let tenureExclusions = [];
    let tenureExclusionSeq = 0;

    function toggleAdvancedTenure() {
      const on = document.getElementById('chkAdvancedTenure').checked;
      document.getElementById('advancedTenureWrap').style.display = on ? 'block' : 'none';
      renderTenureExclusionList();
      calcYearly();
    }

    function addTenureExclusion() {
      tenureExclusions.push({ id: tenureExclusionSeq++, type: 'illness', start: '', end: '' });
      renderTenureExclusionList();
      calcYearly();
    }

    function removeTenureExclusion(id) {
      tenureExclusions = tenureExclusions.filter(e => e.id !== id);
      renderTenureExclusionList();
      calcYearly();
    }

    function updateTenureExclusion(id, field, value) {
      const entry = tenureExclusions.find(e => e.id === id);
      if (entry) entry[field] = value;
      calcYearly();
    }

    function renderTenureExclusionList() {
      const wrap = document.getElementById('tenureExclusionList');
      if (!wrap) return;
      wrap.innerHTML = tenureExclusions.map(e => `
        <div style="display:flex; gap:6px; align-items:center; margin-bottom:6px; flex-wrap:wrap;">
          <select style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px; max-width:260px;" onchange="TKPAYF.updateTenureExclusion(${e.id}, 'type', this.value)">
            ${Object.entries(LEAVE_TYPES).map(([k, v]) => `<option value="${k}" ${e.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <input type="date" value="${e.start}" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px;" min="1970-01-01" max="2099-12-31" onchange="TKPAYF.sanitizeDateInput(this); TKPAYF.updateTenureExclusion(${e.id}, 'start', this.value)">
          <span style="font-size:12px; color:#94a3b8;">~</span>
          <input type="date" value="${e.end}" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px;" min="1970-01-01" max="2099-12-31" onchange="TKPAYF.sanitizeDateInput(this); TKPAYF.updateTenureExclusion(${e.id}, 'end', this.value)">
          <button type="button" onclick="TKPAYF.removeTenureExclusion(${e.id})" style="border:none; background:#fee2e2; color:#b91c1c; border-radius:6px; padding:4px 8px; font-size:11.5px; cursor:pointer;">삭제</button>
        </div>
      `).join('') || '<div style="font-size:12px; color:#94a3b8;">추가된 휴직·처분 기간이 없습니다.</div>';
    }

    // 입력된 기간 중 근무연수 산입제외 대상(tenureExcluded:true)만 합산(년) — 고급 모드가 꺼져 있으면 0
    function computeExcludedYears() {
      if (!document.getElementById('chkAdvancedTenure')?.checked) return 0;
      let totalMonths = 0;
      tenureExclusions.forEach(e => {
        const rule = LEAVE_TYPES[e.type];
        if (rule?.tenureExcluded && e.start && e.end) totalMonths += Math.max(monthsBetweenDates(e.start, e.end), 0);
      });
      return totalMonths / 12;
    }

    // 정근수당·정근수당가산금 지급률표에 쓰이는 "조정 근무연수" — 고급 모드가 꺼져 있으면 원래 근무연수(#workYears)와 동일
    function getAdjustedWorkYears() {
      const base = parseFloat(document.getElementById('workYears')?.value) || 0;
      return Math.max(base - computeExcludedYears(), 0);
    }

    function updateTenureSummary() {
      const summaryEl = document.getElementById('tenureAdjustSummary');
      if (!summaryEl) return;
      if (!document.getElementById('chkAdvancedTenure')?.checked) { summaryEl.textContent = ''; return; }
      const base = parseFloat(document.getElementById('workYears')?.value) || 0;
      const excluded = computeExcludedYears();
      const adjusted = getAdjustedWorkYears();
      summaryEl.textContent = `근무연수 산입제외 반영: 원래 ${base}년 − 제외 ${excluded.toFixed(2)}년 = 정근수당 지급률표용 조정 근무연수 ${adjusted.toFixed(2)}년 (아래 표의 월별 감액은 별도로 적용됩니다)`;
    }

    // 특정 월(1~12)이 입력된 휴직·처분 기간과 겹치는지 계산 — 겹치는 일수 비율(ratio)과
    // 그 기간 시작일 기준 "몇 년째 경과했는지"(tierIdx: 0=1년이하, 1=1~2년이하, 2=2년초과)를 반환
    function getLeaveOverlapForMonth(m) {
      if (!document.getElementById('chkAdvancedTenure')?.checked) return null;
      const year = new Date().getFullYear();
      const monthStart = new Date(year, m - 1, 1);
      const monthEnd = new Date(year, m, 0);
      const daysInMonth = monthEnd.getDate();
      let best = null;
      tenureExclusions.forEach(e => {
        if (!e.start || !e.end || !LEAVE_TYPES[e.type]) return;
        const s = new Date(e.start), en = new Date(e.end);
        if (isNaN(s) || isNaN(en) || en < s) return;
        const overlapStart = s > monthStart ? s : monthStart;
        const overlapEnd = en < monthEnd ? en : monthEnd;
        if (overlapEnd < overlapStart) return;
        const overlapDays = Math.floor((overlapEnd - overlapStart) / 86400000) + 1;
        const ratio = Math.min(overlapDays / daysInMonth, 1);
        const elapsedYears = (monthStart - s) / (365.25 * 86400000);
        const tierIdx = elapsedYears < 1 ? 0 : (elapsedYears < 2 ? 1 : 2);
        if (!best || overlapDays > best.overlapDays) best = { type: e.type, ratio, tierIdx, overlapDays };
      });
      return best;
    }

    function getGongjeongBandAmount(months) {
      for (const band of GONJEONG_BANDS) { if (months < band.under) return band.amount; }
      return 0; // 12개월 이상은 퇴직금 적용 대상이라 공정수당 미지급
    }
    // chkGongjeong은 사용자가 직접 체크하는 항목이 아니라(disabled), "입사일 · 근속연수 산정 기준일"(#hireDate/#tenureAsOfDate —
    // 급여시뮬레이터 상단 입력란, Tab2와 공유)의 계약기간이 1년 미만이면 자동으로 대상 판정되어 체크되는 항목입니다
    // (적정임금 인상분의 chkAdjeokjeong과 동일한 "자동 판정" 패턴). 교육공무직 1년 미만 기간제 노동자를 시뮬레이션할 때는
    // 이 두 날짜를 "입사일·계약종료(예정)일"로 입력하면 근속연수 계산과 공정수당 판정에 동시에 사용됩니다.
    function computeGongjeongSudang() {
      const chk = document.getElementById('chkGongjeong');
      const startEl = document.getElementById('hireDate');
      const endEl = document.getElementById('tenureAsOfDate');
      const hoursEl = document.getElementById('gongjeongHours');
      const displayEl = document.getElementById('gongjeongDisplay');
      const hiddenEl = document.getElementById('valGongjeong');
      if (!chk || !startEl || !endEl) return 0;
      if (!startEl.value || !endEl.value) {
        chk.checked = false;
        if (hiddenEl) hiddenEl.value = 0;
        if (displayEl) displayEl.textContent = '위 입사일·근속연수 산정 기준일을 입력하세요';
        return 0;
      }
      const weeklyHours = Math.min(parseFloat(hoursEl?.value) || 40, 40);
      const hourRatio = weeklyHours / 40;
      const months = monthsBetweenDates(startEl.value, endEl.value);
      let amount = 0, note = '', eligible = false;
      if (months <= 0) {
        note = '종료일이 시작일보다 빠릅니다';
      } else if (months < 1) {
        eligible = true;
        const days = daysBetweenDates(startEl.value, endEl.value);
        amount = Math.floor(382000 * days / 30);
        note = `근무 ${days}일 (1개월 미만, 1~2개월 구간 일할계산) — 계약기간 1년 미만이라 자동 대상`;
      } else if (months >= 12) {
        note = '계약기간 1년 이상은 공정수당 대상 아님(퇴직금 적용 대상)';
      } else {
        eligible = true;
        amount = getGongjeongBandAmount(months);
        note = `근무기간 약 ${months.toFixed(1)}개월 — 계약기간 1년 미만이라 자동 대상`;
      }
      chk.checked = eligible;
      amount = Math.floor(amount * hourRatio);
      if (displayEl) displayEl.textContent = note + ` → ${amount.toLocaleString()}원` + (hourRatio < 1 ? ` (주 ${weeklyHours}시간 비례)` : '');
      if (hiddenEl) hiddenEl.value = amount;
      return amount;
    }
    // 적정임금: 월정액임금(기본급+반복 직무수당류, 가족수당·명절휴가비·상여금·공정수당 등 비정기 항목 제외)이
    // 적정임금(’27년 기준 근사 2,545,600원)에 못 미치면 자동으로 체크 활성화하고 차액을 인상분으로 표시
    function computeMonthlyFixedWagePublic(basePay) {
      const items = [['chkGeunsok','valGeunsok'], ['chkMeal','valMeal'], ['chkHazard','valHazard'], ['chkLicense','valLicense'],
        ['chkJagyeok','valJagyeok'], ['chkSikSaeng','valSikSaeng'], ['chkTeukSu','valTeukSu'], ['chkTeukbyul','valTeukbyul'],
        ['chkGongdong','valGongdong'], ['chkTeukSuUpmu','valTeukSuUpmu'], ['chkGasSafety','valGasSafety'], ['chkRemoteArea','valRemoteArea']];
      let sum = basePay;
      items.forEach(([chkId, valId]) => {
        const chk = document.getElementById(chkId);
        if (chk?.checked) sum += parseInt(document.getElementById(valId)?.value) || 0;
      });
      return sum;
    }
    function computeAdjeokjeongWage(monthlyFixedWage) {
      const chk = document.getElementById('chkAdjeokjeong');
      const displayEl = document.getElementById('adjeokjeongDisplay');
      const hiddenEl = document.getElementById('valAdjeokjeong');
      if (!chk) return 0;
      const gap = ADEQUATE_WAGE_MONTHLY - monthlyFixedWage;
      const eligible = gap > 0;
      chk.checked = eligible;
      const amount = eligible ? Math.ceil(gap) : 0;
      if (displayEl) displayEl.textContent = eligible
        ? `월정액임금 ${monthlyFixedWage.toLocaleString()}원 < 적정임금 ${ADEQUATE_WAGE_MONTHLY.toLocaleString()}원 → 자동 대상`
        : `월정액임금 ${monthlyFixedWage.toLocaleString()}원 ≥ 적정임금 ${ADEQUATE_WAGE_MONTHLY.toLocaleString()}원 → 대상 아님`;
      if (hiddenEl) hiddenEl.value = amount;
      return amount;
    }

    // 가족수당(부양가족수당): [참고자료]/[임금 지급 기준] 문서 원문 — 사무직원·교원·교육공무직 공통 표
    // 배우자 4만원, 자녀 첫째 5만/둘째 8만/셋째이후 12만(1인당), 그 외 부양가족 1명당 2만원
    function computeFamilyAllowance() {
      const spouse = document.getElementById('chkFamilySpouse')?.checked ? 40000 : 0;
      const children = parseInt(document.getElementById('numFamilyChildren')?.value) || 0;
      let childAmt = 0;
      if (children >= 1) childAmt += 50000;
      if (children >= 2) childAmt += 80000;
      if (children >= 3) childAmt += (children - 2) * 120000;
      const others = parseInt(document.getElementById('numFamilyOthers')?.value) || 0;
      const total = spouse + childAmt + others * 20000;
      const valField = document.getElementById('valFamily');
      if (valField) valField.value = total;
      return total;
    }

    function familyAllowanceBoxHtml() {
      return `
        <div class="allowance-row" style="align-items:flex-start;">
          <label class="allowance-label"><input type="checkbox" id="chkFamily" onchange="TKPAYF.calculate()"> 가족수당</label>
          <div class="allowance-input-wrap"><input type="number" id="valFamily" class="allowance-input" value="0" readonly style="background:#f1f5f9;"> 원</div>
        </div>
        <div class="family-box">
          <label style="display:flex; align-items:center; gap:6px;"><input type="checkbox" id="chkFamilySpouse" onchange="TKPAYF.calculate()"> 배우자 (월 40,000원)</label>
          <label style="display:flex; align-items:center; gap:6px;">자녀수 <input type="number" id="numFamilyChildren" min="0" value="0" class="allowance-input" style="width:55px;" oninput="TKPAYF.calculate()"> 명 (첫째 5만/둘째 8만/셋째~ 1인당 12만)</label>
          <label style="display:flex; align-items:center; gap:6px;">기타 부양가족(부모 등) <input type="number" id="numFamilyOthers" min="0" value="0" class="allowance-input" style="width:55px;" oninput="TKPAYF.calculate()"> 명 (1인당 2만원)</label>
        </div>`;
    }

    // ===== 직종 전환 =====
    function selectEmpType(type) {
      document.getElementById('empType').value = type;
      document.querySelectorAll('.job-type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
      onEmpTypeChange();
    }

    function onEmpTypeChange() {
      const type = document.getElementById('empType').value;
      document.getElementById('jobTitleSection').style.display = (type === 'public') ? 'block' : 'none';
      document.getElementById('hobongSection').style.display = (type === 'public') ? 'none' : 'flex';
      document.getElementById('gradeGroup').style.display = (type === 'staff') ? 'block' : 'none';
      populateJobTitles();
      renderAllowanceList();
      calculate();
      syncPensionNotice();
      if (type !== 'public') loadCurrentIncomeToPension();
    }

    function populateJobTitles() {
      const type = document.getElementById('empType').value;
      const jobSelect = document.getElementById('jobTitle');
      jobSelect.innerHTML = '';
      if (type === 'public') {
        Object.keys(PUBLIC_JOBS).forEach(j => jobSelect.appendChild(new Option(j, j)));
      }
    }

    function syncToYearly() {
      const hobong = document.getElementById('userHobong').value;
      const yHobongSelect = document.getElementById('yStartHobong');
      if (yHobongSelect && yHobongSelect.value !== hobong) {
        yHobongSelect.value = hobong;
      }
      const type = document.getElementById('empType').value;
      // 입사일·근속연수 산정 기준일(Tab1 #hireDate/#tenureAsOfDate) → Tab2(#yHireDate/#yTenureAsOfDate)로 동기화
      const yHireDateEl = document.getElementById('yHireDate');
      const hireDateVal = document.getElementById('hireDate').value;
      if (yHireDateEl && yHireDateEl.value !== hireDateVal) yHireDateEl.value = hireDateVal;
      const yTenureAsOfEl = document.getElementById('yTenureAsOfDate');
      const tenureAsOfVal = document.getElementById('tenureAsOfDate').value;
      if (yTenureAsOfEl && yTenureAsOfEl.value !== tenureAsOfVal) yTenureAsOfEl.value = tenureAsOfVal;
      const yWorkYearsEl = document.getElementById('yWorkYears');
      const workYearsVal = document.getElementById('workYears').value;
      if (yWorkYearsEl && yWorkYearsEl.value !== workYearsVal) {
        yWorkYearsEl.value = workYearsVal;
      }
      // 퇴사예정자 체크 상태·기준일 입력란 활성화 여부도 탭1 기준으로 탭2에 맞춰준다
      const chkRetire1 = document.getElementById('chkRetireScheduled');
      const chkRetire2 = document.getElementById('yChkRetireScheduled');
      if (chkRetire1 && chkRetire2 && chkRetire2.checked !== chkRetire1.checked) {
        chkRetire2.checked = chkRetire1.checked;
      }
      if (yTenureAsOfEl) yTenureAsOfEl.disabled = !(chkRetire1?.checked ?? false);
      // 군필 체크 상태·군 복무개월수 입력란 활성화 여부도 탭1 기준으로 탭2에 맞춰준다
      const chkMilitary1 = document.getElementById('chkMilitary');
      const chkMilitary2 = document.getElementById('yChkMilitary');
      const militaryMonths1 = document.getElementById('militaryMonths');
      const militaryMonths2 = document.getElementById('yMilitaryMonths');
      if (chkMilitary1 && chkMilitary2 && chkMilitary2.checked !== chkMilitary1.checked) {
        chkMilitary2.checked = chkMilitary1.checked;
      }
      if (militaryMonths2 && militaryMonths1 && militaryMonths2.value !== militaryMonths1.value) {
        militaryMonths2.value = militaryMonths1.value;
      }
      if (militaryMonths2) militaryMonths2.disabled = !(chkMilitary1?.checked ?? false);
      const isPublic = type === 'public';
      document.getElementById('yHobongGroup').style.display = isPublic ? 'none' : 'block';
      document.getElementById('yPromoteGroup').style.display = isPublic ? 'none' : 'block';
      const yGeunsokPromoteGroup = document.getElementById('yGeunsokPromoteGroup');
      if (yGeunsokPromoteGroup) yGeunsokPromoteGroup.style.display = isPublic ? 'block' : 'none';
      // 세부 직종(교육공무직) 셀렉트를 급여시뮬레이터(Tab1)의 #jobTitle과 동기화
      const yJobTitleGroup = document.getElementById('yJobTitleGroup');
      if (yJobTitleGroup) {
        yJobTitleGroup.style.display = isPublic ? 'block' : 'none';
        if (isPublic) {
          const yJobSelect = document.getElementById('yJobTitle');
          const jobSelect = document.getElementById('jobTitle');
          if (yJobSelect.innerHTML !== jobSelect.innerHTML) yJobSelect.innerHTML = jobSelect.innerHTML;
          if (yJobSelect.value !== jobSelect.value) yJobSelect.value = jobSelect.value;
        }
      }
      // 휴직·직위해제·징계 고급 모드는 공무원보수규정 적용 대상(사무직원·교원)에만 표시(근거 규정 체계가 다른 교육공무직은 제외)
      const advancedTenureGroup = document.getElementById('advancedTenureGroup');
      if (advancedTenureGroup) advancedTenureGroup.style.display = isPublic ? 'none' : 'block';
      const leaveInput = document.getElementById('unusedLeaveDays');
      const leaveLabel = document.getElementById('yLeaveLabel');
      if (isPublic) {
        leaveLabel.innerText = '미사용 연차일수 (12월 정산, 연차수당)';
        leaveInput.max = '25';
      } else {
        leaveLabel.innerText = '미사용 연가일수 (12월 정산, 20일 상한)';
        leaveInput.max = '20';
      }
      calcYearly();
    }

    function onRuleChange() {
      renderAllowanceList();
      calculate();
    }

    // 급여시뮬레이터(Tab1)에서 입사일·기준일을 바꾸면 근속연수(#workYears)를 재계산하고 전체 재계산
    function onWorkYearsDateChange() {
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
      onRuleChange();
    }

    // "퇴사예정자" 체크박스: 체크된 경우에만 "근속연수 산정 기준일"(퇴사·계약종료 예정일) 입력란을 직접 수정할 수 있고,
    // 체크 해제 시에는 자동으로 오늘 날짜를 기준일로 고정해 "입사일만 입력해도 현재 근속연수가 바로 보이도록" 처리한다.
    // 정규직의 퇴사(예정)일과 계약직(교육공무직)의 계약종료(예정)일을 이 하나의 체크박스·입력란으로 통일해서 사용한다.
    // 급여시뮬레이터(Tab1)·급여대장(Tab2) 두 체크박스는 항상 동일 상태로 동기화된다.
    function toggleRetireScheduled(source) {
      const chk1 = document.getElementById('chkRetireScheduled');
      const chk2 = document.getElementById('yChkRetireScheduled');
      const checked = source === 'tab2' ? (chk2?.checked ?? false) : (chk1?.checked ?? false);
      if (chk1) chk1.checked = checked;
      if (chk2) chk2.checked = checked;
      const asOf1 = document.getElementById('tenureAsOfDate');
      const asOf2 = document.getElementById('yTenureAsOfDate');
      if (asOf1) asOf1.disabled = !checked;
      if (asOf2) asOf2.disabled = !checked;
      if (!checked) {
        const t = todayISO();
        if (asOf1) asOf1.value = t;
        if (asOf2) asOf2.value = t;
      } else if (source === 'tab2' && asOf1 && asOf2) {
        asOf1.value = asOf2.value; // 탭2에서 체크한 경우, 탭2의 (직전까지 오늘로 고정돼 있던) 값을 탭1로 그대로 맞춤
      }
      if (source === 'tab2') {
        document.getElementById('hireDate').value = document.getElementById('yHireDate').value;
      }
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
      onRuleChange();
    }

    // "군필" 체크박스: 체크 시 군 복무경력 개월수 입력란을 활성화하고, 그 개월수를 근속연수에 가산한다.
    // 급여시뮬레이터(Tab1)·급여대장(Tab2) 두 체크박스·입력란은 항상 동일 상태로 동기화된다.
    function toggleMilitary(source) {
      const chk1 = document.getElementById('chkMilitary');
      const chk2 = document.getElementById('yChkMilitary');
      const checked = source === 'tab2' ? (chk2?.checked ?? false) : (chk1?.checked ?? false);
      if (chk1) chk1.checked = checked;
      if (chk2) chk2.checked = checked;
      const m1 = document.getElementById('militaryMonths');
      const m2 = document.getElementById('yMilitaryMonths');
      if (m1) m1.disabled = !checked;
      if (m2) m2.disabled = !checked;
      if (source === 'tab2' && m1 && m2) m1.value = m2.value;
      else if (m1 && m2) m2.value = m1.value;
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
      onRuleChange();
    }
    // 군 복무경력 개월수 입력값이 바뀌면 다른 탭의 동일 입력란도 맞추고 근속연수를 재계산한다.
    function onMilitaryMonthsChange(source) {
      const m1 = document.getElementById('militaryMonths');
      const m2 = document.getElementById('yMilitaryMonths');
      if (source === 'tab2' && m1 && m2) m1.value = m2.value;
      else if (m1 && m2) m2.value = m1.value;
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
      onRuleChange();
    }

    // 4대보험 산정용 보수월액 직접 입력 체크박스: 체크 여부에 따라 입력란 활성화/비활성화 후 전체 재계산.
    // 급여대장(Tab2)에는 별도 입력란을 두지 않고 이 값 하나를 두 탭이 공유한다(교직원공제회비·식대공제와 동일한 방식).
    function toggleBosuWolaek() {
      const chk = document.getElementById('chkBosuWolaek');
      const input = document.getElementById('valBosuWolaek');
      if (input) input.disabled = !(chk?.checked ?? false);
      calculate();
      calcYearly();
    }

    // 체크되어 있으면 4대보험(국민연금/사학연금·건강보험·장기요양보험·고용보험) 계산에 쓸 보수월액을,
    // 체크되어 있지 않으면 null을 반환한다(null이면 매월 실제 급여 총액을 그대로 기준으로 사용).
    function getBosuWolaekOverride() {
      const chk = document.getElementById('chkBosuWolaek');
      if (!chk?.checked) return null;
      return parseInt(document.getElementById('valBosuWolaek')?.value) || 0;
    }

    // 연도별 급여대장(Tab2)에서 입사일·기준일을 바꾸면 급여시뮬레이터(Tab1)의 날짜도 갱신하고 근속연수를 재계산해 전체 재계산
    function syncTenureDatesFromYearly() {
      document.getElementById('hireDate').value = document.getElementById('yHireDate').value;
      document.getElementById('tenureAsOfDate').value = document.getElementById('yTenureAsOfDate').value;
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
      onRuleChange(); // renderAllowanceList()+calculate() 내부에서 syncToYearly()가 호출되어 yHireDate/yTenureAsOfDate/yWorkYears도 다시 맞춰짐(동일값 재대입이라 문제 없음)
    }

    // 연도별 급여대장(Tab2)에서 세부 직종(교육공무직)을 바꾸면 급여시뮬레이터(Tab1)의 #jobTitle도 갱신하고
    // renderAllowanceList()를 다시 실행해 기본급·수당 체크박스 기본값을 새 직종 기준으로 재설정한다.
    function syncJobTitleFromYearly() {
      const val = document.getElementById('yJobTitle').value;
      document.getElementById('jobTitle').value = val;
      onRuleChange();
    }

    // ===== 지급 수당 목록 렌더링 (직종별 분기) =====
    function renderAllowanceList() {
      const type = document.getElementById('empType').value;
      const container = document.getElementById('allowanceContainer');
      const hobong = parseInt(document.getElementById('userHobong').value) || 10;
      const grade = document.getElementById('userGrade').value;
      const years = Math.floor(getPureWorkYears('workYears')); // 교육공무직 근속수당은 해당 기관 실제 근속기간 기준 — 군필 가산 제외
      const jeonggeunYears = getAdjustedWorkYears(); // 근무연수 산입제외기간(고급 모드) 반영 — 꺼져 있으면 workYears(군필 가산 포함)와 동일
      updateTenureSummary();
      const job = document.getElementById('jobTitle').value || '';

      if (type === 'staff') {
        const basePay = getBasePay(grade, hobong);
        const jikgeup = getJikgeupPay(grade);
        const geunsokAdd = getJeonggeunAddPay(jeonggeunYears);
        const jeonggeunAmt = Math.floor(basePay * getJeonggeunRate(jeonggeunYears));
        container.innerHTML = `
          <div class="allowance-row">
            <label class="allowance-label">본봉 (기본급)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJikgeup" checked onchange="TKPAYF.calculate()"> 직급보조비 (지침)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJikgeup" class="allowance-input" value="${jikgeup}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="TKPAYF.calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsokAdd" checked onchange="TKPAYF.calculate()"> 정근수당가산금 (근속연수 연동, 20년↑ 추가가산금 자동 합산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsokAdd" class="allowance-input" value="${geunsokAdd}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJeonggeun" onchange="TKPAYF.calculate()"> 정근수당 (1·7월 지급, 근속연수별 본봉의 10~50% — 미리보기용, 해당 월이 아니어도 표시 가능)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJeonggeun" class="allowance-input" value="${jeonggeunAmt}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" checked onchange="TKPAYF.calculate()"> 시간외근무수당 정액분 (10시간, 기준호봉 단가로 자동 — 고쳐 쓸 수 있음)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${getOvertimeFixedDefault(type, grade, basePay)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeExtra" onchange="TKPAYF.calculate()"> 시간외근무수당 초과분 (10시간 초과분, 시간 입력 시 자동계산)</label>
            <div class="allowance-input-wrap">
              <input type="number" id="valOvertimeExtraHours" class="allowance-input" style="width:70px;" value="0" min="0" step="0.5" oninput="TKPAYF.calculate()"> 시간
              <input type="hidden" id="valOvertimeExtraAmount" value="0">
            </div>
          </div>
          <div class="allowance-row">
            <div class="allowance-label"></div>
            <div class="allowance-input-wrap" id="overtimeExtraDisplay" style="font-size:12px; color:#6b7280;">시간당 약 0원 × 0시간 = 0원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDaewoo" onchange="TKPAYF.calculate()"> 대우공무원수당 (대우공무원 선발자만, 본봉의 4.1%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDaewoo" class="allowance-input" value="${Math.round(basePay * 0.041)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSeonggwa" onchange="TKPAYF.calculate()"> 성과상여금 (연1회, 등급별 차등 지급 — 자동계산 불가, 직접 입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSeonggwa" class="allowance-input" value="0" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="TKPAYF.calculate()"> 명절휴가비 (설·추석, 본봉의 60% — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${Math.floor(basePay * 0.6)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          ${familyAllowanceBoxHtml()}
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHazard" onchange="TKPAYF.calculate()"> 위험수당 (해당 직무자만, 월 4~6만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHazard" class="allowance-input" value="${allowanceDefaults.hazardStaff}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukjik" checked onchange="TKPAYF.calculate()"> 특수직무수당(학교운영)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukjik" class="allowance-input" value="${allowanceDefaults.teukjik}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
        `;
        computeOvertimeExtra(type, grade, basePay);
      } else if (type === 'teacher') {
        const basePay = getBasePay(undefined, hobong); // [공무원보수규정 별표11 원문] TEACHER_BASE_PAY_TABLE 실제 수치 반영
        const geunsokAdd = getJeonggeunAddPay(jeonggeunYears);
        const jeonggeunAmt = Math.floor(basePay * getJeonggeunRate(jeonggeunYears));
        container.innerHTML = `
          <div class="allowance-row">
            <label class="allowance-label">본봉 (교원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGyojik" checked onchange="TKPAYF.calculate()"> 교직수당</label>
            <div class="allowance-input-wrap"><input type="number" id="valGyojik" class="allowance-input" value="${allowanceDefaults.gyojik}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDamim" onchange="TKPAYF.calculate()"> 담임수당 (교직수당가산금4)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDamim" class="allowance-input" value="${allowanceDefaults.damim}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkBojik" onchange="TKPAYF.calculate()"> 보직교사수당 (교직수당가산금2)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBojik" class="allowance-input" value="${allowanceDefaults.bojik}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSpecialEdu" onchange="TKPAYF.calculate()"> 특수학급 담당 가산금 (교직수당가산금3)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSpecialEdu" class="allowance-input" value="${allowanceDefaults.specialEdu}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSilgwa" onchange="TKPAYF.calculate()"> 실과담당교원수당 (교직수당 가산금5, 호봉별 25,000~50,000원 — 기계·전자공고 해당자는 10,000원 더 넣으세요)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSilgwa" class="allowance-input" value="${getSilgwaAmount(hobong)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkBogeon" onchange="TKPAYF.calculate()"> 보건교사수당 (교직수당가산금6)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBogeon" class="allowance-input" value="${allowanceDefaults.bogeon}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGyeomim" onchange="TKPAYF.calculate()"> 겸임수당 (교직수당가산금7, 병설유치원/학교 겸임 교장·교감 — 교장 10만/교감 5만)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGyeomim" class="allowance-input" value="${allowanceDefaults.gyeomim}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkYeongyang" onchange="TKPAYF.calculate()"> 영양교사수당 (교직수당가산금8, 경력 30년+55세 이상은 5만원 가산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valYeongyang" class="allowance-input" value="${allowanceDefaults.yeongyang}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkWonro" onchange="TKPAYF.calculate()"> 원로수당 (교육경력 30년+55세 이상)</label>
            <div class="allowance-input-wrap"><input type="number" id="valWonro" class="allowance-input" value="${allowanceDefaults.wonro}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="TKPAYF.calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsokAdd" checked onchange="TKPAYF.calculate()"> 정근수당가산금 (근속연수 연동, 20년↑ 추가가산금 자동 합산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsokAdd" class="allowance-input" value="${geunsokAdd}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJeonggeun" onchange="TKPAYF.calculate()"> 정근수당 (1·7월 지급, 근속연수별 본봉의 10~50% — 미리보기용, 해당 월이 아니어도 표시 가능)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJeonggeun" class="allowance-input" value="${jeonggeunAmt}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" onchange="TKPAYF.calculate()"> 시간외근무수당 정액분 (10시간, 기준호봉 단가로 자동 — 고쳐 쓸 수 있음)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${getOvertimeFixedDefault(type, grade, basePay)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeExtra" onchange="TKPAYF.calculate()"> 시간외근무수당 초과분 (10시간 초과분, 시간 입력 시 자동계산)</label>
            <div class="allowance-input-wrap">
              <input type="number" id="valOvertimeExtraHours" class="allowance-input" style="width:70px;" value="0" min="0" step="0.5" oninput="TKPAYF.calculate()"> 시간
              <input type="hidden" id="valOvertimeExtraAmount" value="0">
            </div>
          </div>
          <div class="allowance-row">
            <div class="allowance-label"></div>
            <div class="allowance-input-wrap" id="overtimeExtraDisplay" style="font-size:12px; color:#6b7280;">시간당 약 0원 × 0시간 = 0원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDaewoo" onchange="TKPAYF.calculate()"> 대우공무원수당 (대우교원 선발자만, 본봉의 4.1%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDaewoo" class="allowance-input" value="${Math.round(basePay * 0.041)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSeonggwa" onchange="TKPAYF.calculate()"> 성과상여금 (연1회, 등급별 차등 지급 — 자동계산 불가, 직접 입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSeonggwa" class="allowance-input" value="0" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="TKPAYF.calculate()"> 명절휴가비 (설·추석, 본봉의 60% — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${Math.floor(basePay * 0.6)}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          ${familyAllowanceBoxHtml()}
        `;
        computeOvertimeExtra(type, grade, basePay);
      } else {
        // 교육공무직
        const info = getPublicJobInfo(job);
        const basePay = getPublicBasePay(job);
        const geunsok = getPublicGeunsokPay(years);
        container.innerHTML = `
          <div class="allowance-row">
            <label class="allowance-label">기본급 (${info.type1 ? '1유형' : '2유형'})</label>
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsok" checked onchange="TKPAYF.calculate()"> 근속수당 (근속연수 연동)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsok" class="allowance-input" value="${geunsok}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="TKPAYF.calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          ${familyAllowanceBoxHtml()}
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="TKPAYF.calculate()"> 명절휴가비 (설·추석 각 1,072,250원 — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${allowanceDefaults.holidayBonusPublic}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHazard" ${info.hazard ? 'checked' : ''} onchange="TKPAYF.calculate()"> 위험수당 (영양사·조리사·조리실무사)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHazard" class="allowance-input" value="${allowanceDefaults.hazardPublic}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkLicense" ${info.license ? 'checked' : ''} onchange="TKPAYF.calculate()"> 영양사 면허가산수당 (1유형 기본급의 5%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valLicense" class="allowance-input" value="${allowanceDefaults.license}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJagyeok" ${info.jagyeok ? 'checked' : ''} onchange="TKPAYF.calculate()"> 자격가산수당 (2유형 기본급의 5%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJagyeok" class="allowance-input" value="${allowanceDefaults.jagyeok}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSikSaeng" ${info.sikSaeng ? 'checked' : ''} onchange="TKPAYF.calculate()"> 식생활지도수당 (영양사)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSikSaeng" class="allowance-input" value="${allowanceDefaults.sikSaeng}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukSu" ${info.teukSuJiwon ? 'checked' : ''} onchange="TKPAYF.calculate()"> 특수교육지원수당 (특수교육실무원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukSu" class="allowance-input" value="${allowanceDefaults.teukSu}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukbyul" ${info.teukbyul ? 'checked' : ''} onchange="TKPAYF.calculate()"> 특별근무수당 (영양사·조리사·조리실무사, 단설유치원·2·3식 급식학교)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukbyul" class="allowance-input" value="${allowanceDefaults.teukbyul}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGongdong" ${info.gongdong ? 'checked' : ''} onchange="TKPAYF.calculate()"> 공동관리수당 (공동관리 영양사, 10개월 지급·1·8월 제외)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGongdong" class="allowance-input" value="${allowanceDefaults.gongdong}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukSuUpmu" ${info.teuksuUpmu ? 'checked' : ''} onchange="TKPAYF.calculate()"> 특수업무수당 (전담사서 등 자격증 소지자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukSuUpmu" class="allowance-input" value="${allowanceDefaults.teukSuUpmu}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGasSafety" onchange="TKPAYF.calculate()"> 가스안전관리자수당 (가스안전관리자로 선임된 자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGasSafety" class="allowance-input" value="${allowanceDefaults.gasSafety}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkRemoteArea" onchange="TKPAYF.calculate()"> 원격지근무수당 (전보로 배치된 도서지역 근무자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valRemoteArea" class="allowance-input" value="${allowanceDefaults.remoteArea}" oninput="TKPAYF.calculate()"> 원</div>
          </div>
          <div class="allowance-row" style="flex-direction:column; align-items:stretch; gap:4px; background:#eef6ff; border-radius:8px; padding:10px 12px;">
            <label class="allowance-label"><input type="checkbox" id="chkAdjeokjeong" disabled> 적정임금 인상분 (’27년 시행 예정 — 월정액임금이 적정임금에 못 미치는 경우 자동 인상, 미리보기)</label>
            <div id="adjeokjeongDisplay" style="font-size:12px; color:#3b5b92;">-</div>
            <input type="hidden" id="valAdjeokjeong" value="0">
          </div>
          <div class="allowance-row" style="flex-direction:column; align-items:stretch; gap:6px; background:#fef9e7; border-radius:8px; padding:10px 12px;">
            <label class="allowance-label"><input type="checkbox" id="chkGongjeong" disabled> 🏷️ 공정수당 (’27년 시행 예정 — 위 "입사일·근속연수 산정 기준일"의 계약기간이 1년 미만이면 자동 대상 판정, 계약 만료 시 일시 지급, 미리보기)</label>
            <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:12.5px; color:#475569;">
              <label>주 근무시간 <input type="number" id="gongjeongHours" value="40" oninput="TKPAYF.calculate()" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; width:60px;"></label>
            </div>
            <div id="gongjeongDisplay" style="font-size:12px; color:#92720a;">위 입사일·근속연수 산정 기준일을 입력하세요</div>
            <input type="hidden" id="valGongjeong" value="0">
            <div style="font-size:11px; color:#92720a;">이 시뮬레이터 상단의 "입사일·근속연수 산정 기준일"을 계약 시작일·종료(예정)일로 입력하면, 계약기간 1년 미만 여부를 자동 판정합니다(계약종료일 입력은 상단 "퇴사예정자" 체크 후 가능).
              기준일이 속한 달의 "연도별 급여대장" 탭에도 일시금으로 자동 반영됩니다(퇴직금·평균임금 계산에는 포함하지 않음).</div>
          </div>
        `;
      }
      computeFamilyAllowance();
      if (document.getElementById('chkAdjeokjeong')) {
        const bp = parseInt(document.getElementById('valBasePay')?.value) || 0;
        computeAdjeokjeongWage(computeMonthlyFixedWagePublic(bp));
      }
      if (document.getElementById('chkGongjeong')) {
        computeGongjeongSudang();
      }
    }

    // 사용자 정의 공제 항목: "+ 공제 항목 추가" 클릭 시 항목명·금액을 직접 입력하는 행을 추가.
    // 급여시뮬레이터(탭1)뿐 아니라 연도별 급여대장(탭2)에도 4대보험·교직원공제회비·식대공제와 함께 항목별로 자동 반영됨(getDeductSettings/getDeductionBreakdown 참고).
    let customDeductSeq = 0;
    function addCustomDeduct() {
      const id = 'customDeduct' + (customDeductSeq++);
      const row = document.createElement('div');
      row.className = 'allowance-row custom-deduct-row';
      row.id = id;
      row.innerHTML = `
        <label class="allowance-label"><input type="text" class="custom-deduct-title" placeholder="공제 항목명" style="border:1px solid #cbd5e1; border-radius:6px; padding:5px 8px; font-size:12.5px; width:100%;" oninput="TKPAYF.calculate(); TKPAYF.calcYearly();"></label>
        <div class="allowance-input-wrap">
          <input type="number" class="custom-deduct-amount allowance-input" value="0" oninput="TKPAYF.calculate(); TKPAYF.calcYearly();"> 원
          <button type="button" onclick="TKPAYF.removeCustomDeduct('${id}')" style="border:none; background:none; color:#94a3b8; font-size:15px; cursor:pointer; padding:0 2px;">×</button>
        </div>
      `;
      document.getElementById('customDeductContainer').appendChild(row);
      calculate();
      calcYearly();
    }
    function removeCustomDeduct(id) {
      document.getElementById(id)?.remove();
      calculate();
      calcYearly();
    }

    // ===== 소득세(근로소득세) 근사 계산 =====
    // 근거: 소득세법 §47(근로소득공제), §50(기본공제 1인당 150만원), §51의3(연금보험료공제),
    // §55(종합소득세율, 2026년 개정으로 6% 과세표준 구간 1,400만원 이하로 확대), §59(근로소득세액공제)
    // ※ 국세청이 실제 고시하는 [근로소득 간이세액표](소득세법 시행령 별표2)는 위 산식에 더해
    //   "특별소득공제 등 근사액"(보험료·신용카드 공제 등을 총급여 구간별로 미리 반영한 완충분)을 추가로 적용해
    //   실제 원천징수세액을 이보다 낮게 산출하는데, 그 근사식 자체는 국세청이 표만 고시하고 공식은 공개하지 않아
    //   본 시뮬레이터에는 반영하지 못했습니다. 따라서 이 계산값은 실제 원천징수세액보다 다소 보수적으로(높게)
    //   나올 수 있으며, 정확한 금액은 국세청 홈택스 간이세액표 조회가 필요합니다. (연말정산 최종세액과도 다름)
    // 근로소득세: 근로소득 간이세액표(소득세법 시행령 별표2, 2026.2.27. 개정) 원표를 그대로 찾는다(ganise-2026.js).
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

    // ===== 월별 급여 계산 (직종별 분기) =====
    function calculate() {
      const type = document.getElementById('empType').value;
      const basePay = parseInt(document.getElementById('valBasePay')?.value) || 0;
      const grade = document.getElementById('userGrade')?.value;
      computeFamilyAllowance();
      const overtimeExtraAmt = computeOvertimeExtra(type, grade, basePay);
      let pays = [{ name: type === 'public' ? '기본급' : '본봉', amount: basePay }];

      const pushIf = (chkId, valId, label) => {
        const chk = document.getElementById(chkId);
        if (chk?.checked) pays.push({ name: label, amount: parseInt(document.getElementById(valId).value) || 0 });
      };

      if (type === 'staff') {
        pushIf('chkJikgeup', 'valJikgeup', '직급보조비');
        pushIf('chkMeal', 'valMeal', '정액급식비');
        pushIf('chkHolidayBonus', 'valHolidayBonus', '명절휴가비');
        pushIf('chkGeunsokAdd', 'valGeunsokAdd', '정근수당가산금');
        pushIf('chkJeonggeun', 'valJeonggeun', '정근수당');
        pushIf('chkOvertimeFix', 'valOvertimeFix', '시간외정액분');
        if (document.getElementById('chkOvertimeExtra')?.checked) pays.push({ name: '시간외근무수당 초과분', amount: overtimeExtraAmt });
        pushIf('chkDaewoo', 'valDaewoo', '대우공무원수당');
        pushIf('chkSeonggwa', 'valSeonggwa', '성과상여금');
        pushIf('chkFamily', 'valFamily', '가족수당');
        pushIf('chkHazard', 'valHazard', '위험수당');
        pushIf('chkTeukjik', 'valTeukjik', '특수직무수당(학교운영)');
      } else if (type === 'teacher') {
        pushIf('chkGyojik', 'valGyojik', '교직수당');
        pushIf('chkDamim', 'valDamim', '담임수당');
        pushIf('chkBojik', 'valBojik', '보직교사수당');
        pushIf('chkSpecialEdu', 'valSpecialEdu', '특수학급 담당 가산금');
        pushIf('chkSilgwa', 'valSilgwa', '실과담당교원수당');
        pushIf('chkBogeon', 'valBogeon', '보건교사수당');
        pushIf('chkGyeomim', 'valGyeomim', '겸임수당');
        pushIf('chkYeongyang', 'valYeongyang', '영양교사수당');
        pushIf('chkWonro', 'valWonro', '원로수당');
        pushIf('chkMeal', 'valMeal', '정액급식비');
        pushIf('chkHolidayBonus', 'valHolidayBonus', '명절휴가비');
        pushIf('chkGeunsokAdd', 'valGeunsokAdd', '정근수당가산금');
        pushIf('chkJeonggeun', 'valJeonggeun', '정근수당');
        pushIf('chkOvertimeFix', 'valOvertimeFix', '시간외정액분');
        if (document.getElementById('chkOvertimeExtra')?.checked) pays.push({ name: '시간외근무수당 초과분', amount: overtimeExtraAmt });
        pushIf('chkDaewoo', 'valDaewoo', '대우공무원수당');
        pushIf('chkSeonggwa', 'valSeonggwa', '성과상여금');
        pushIf('chkFamily', 'valFamily', '가족수당');
      } else {
        pushIf('chkGeunsok', 'valGeunsok', '근속수당');
        pushIf('chkMeal', 'valMeal', '정액급식비');
        pushIf('chkHolidayBonus', 'valHolidayBonus', '명절휴가비');
        pushIf('chkFamily', 'valFamily', '가족수당');
        pushIf('chkHazard', 'valHazard', '위험수당');
        pushIf('chkLicense', 'valLicense', '영양사 면허가산수당');
        pushIf('chkJagyeok', 'valJagyeok', '자격가산수당');
        pushIf('chkSikSaeng', 'valSikSaeng', '식생활지도수당');
        pushIf('chkTeukSu', 'valTeukSu', '특수교육지원수당');
        pushIf('chkTeukbyul', 'valTeukbyul', '특별근무수당');
        pushIf('chkGongdong', 'valGongdong', '공동관리수당');
        pushIf('chkTeukSuUpmu', 'valTeukSuUpmu', '특수업무수당');
        pushIf('chkGasSafety', 'valGasSafety', '가스안전관리자수당');
        pushIf('chkRemoteArea', 'valRemoteArea', '원격지근무수당');

        // '27년 시행 예정(미리보기): 적정임금 인상분은 월정액임금 기준, 공정수당은 계약기간(1년 미만) 기준으로 각각 자동 판정
        if (document.getElementById('chkAdjeokjeong')) {
          const monthlyFixedWage = computeMonthlyFixedWagePublic(basePay);
          const adjeokjeongAmt = computeAdjeokjeongWage(monthlyFixedWage);
          if (document.getElementById('chkAdjeokjeong').checked) pays.push({ name: '적정임금 인상분', amount: adjeokjeongAmt });
        }
        if (document.getElementById('chkGongjeong')) {
          const gongjeongAmt = computeGongjeongSudang();
          if (document.getElementById('chkGongjeong').checked) pays.push({ name: '공정수당 (계약만료 시 일시 지급)', amount: gongjeongAmt });
        }
      }

      const totalPay = pays.reduce((sum, i) => sum + i.amount, 0);
      const taxResult = computeIncomeTax(type, totalPay);
      const taxes = [
        { name: '소득세 (간이세액표)', amount: taxResult.incomeTax },
        { name: '지방소득세 (소득세의 10%)', amount: taxResult.localTax }
      ];
      const totalTax = taxes.reduce((sum, i) => sum + i.amount, 0);

      // 4대보험은 원래 매월 실제 급여 총액이 아니라 별도로 정해진 "보수월액"을 기준으로 산정되는데,
      // 이 계산기는 보수월액을 별도로 관리하지 않는 한 그 근사치로 실제 급여 총액(totalPay)을 대신 써 왔다.
      // #chkBosuWolaek가 체크되어 있으면 그 근사 대신 사용자가 입력한 실제 보수월액을 기준으로 산정한다.
      const bosuWolaekOverride = getBosuWolaekOverride();
      const insBase = bosuWolaekOverride !== null ? bosuWolaekOverride : totalPay;
      const bosuSuffix = bosuWolaekOverride !== null ? ' · 보수월액 기준' : '';
      const healthAmt = Math.floor(insBase * RATE_HEALTH);
      const longtermAmt = Math.floor(healthAmt * RATE_LONGTERM_OF_HEALTH);
      let deducts;
      let pensionAmt;
      if (type === 'public') {
        pensionAmt = Math.floor(insBase * RATE_NATIONAL_PENSION);
        const empInsAmt = Math.floor(insBase * RATE_EMPLOYMENT_INS);
        deducts = [
          { name: '국민연금 (4.75%)' + bosuSuffix, amount: pensionAmt },
          { name: '건강보험 (3.595%)' + bosuSuffix, amount: healthAmt },
          { name: '노인장기요양보험 (13.14%)' + bosuSuffix, amount: longtermAmt },
          { name: '고용보험 (0.9%)' + bosuSuffix, amount: empInsAmt }
        ];
      } else {
        pensionAmt = Math.floor(insBase * RATE_HAKGYO_PENSION);
        deducts = [
          { name: '사학연금 (9.0%)' + bosuSuffix, amount: pensionAmt },
          { name: '건강보험 (3.595%)' + bosuSuffix, amount: healthAmt },
          { name: '노인장기요양보험 (13.14%)' + bosuSuffix, amount: longtermAmt }
        ];
      }
      // 사학연금 군소급: 군 복무기간을 사학연금 재직연수에 소급 산입하기 위한 추가 납부액(근사) —
      // 국민연금 대상인 교육공무직에는 해당 없음(사학연금 자체가 없음)
      const militaryRetroChk = document.getElementById('chkMilitaryRetroPension');
      if (militaryRetroChk) {
        militaryRetroChk.disabled = (type === 'public');
        if (type === 'public' && militaryRetroChk.checked) militaryRetroChk.checked = false;
      }
      const militaryRetroOn = (type !== 'public') && (militaryRetroChk?.checked ?? false);
      if (militaryRetroOn) deducts.push({ name: '사학연금 군소급', amount: pensionAmt });
      const militaryRetroDisplayEl = document.getElementById('valMilitaryRetroPension');
      if (militaryRetroDisplayEl) militaryRetroDisplayEl.value = (type !== 'public') ? pensionAmt : 0;
      if (document.getElementById('chkGongjehoe')?.checked) deducts.push({ name: '교직원공제회비', amount: parseInt(document.getElementById('valGongjehoe').value) || 0 });
      if (document.getElementById('chkSikdae')?.checked) deducts.push({ name: '식대 공제', amount: parseInt(document.getElementById('valSikdae').value) || 0 });
      document.querySelectorAll('.custom-deduct-row').forEach(row => {
        const title = row.querySelector('.custom-deduct-title').value.trim() || '기타 공제';
        const amount = parseInt(row.querySelector('.custom-deduct-amount').value) || 0;
        deducts.push({ name: title, amount });
      });
      const totalDeduct = deducts.reduce((sum, i) => sum + i.amount, 0);
      const netPay = totalPay - totalTax - totalDeduct;

      renderTable('payList', pays);
      renderTable('taxList', taxes);
      renderTable('deductList', deducts);
      document.getElementById('netPay').innerText = netPay.toLocaleString() + ' 원';

      const typeMap = { public: '교육공무직 (국민연금)', teacher: '교원 (사학연금)', staff: '사무직원 (사학연금)' };
      document.getElementById('badgeDisplay').innerText = { public: '교육공무직', teacher: '교원', staff: '사무직원' }[type];
      document.getElementById('stubEmpTypeText').innerText = typeMap[type];

      const hobong = document.getElementById('userHobong').value;
      const job = document.getElementById('jobTitle').value;
      let stubText = '';
      if (type === 'public') stubText = job || '-';
      else if (type === 'teacher') stubText = `${hobong}호봉`;
      else stubText = `${grade}급 ${hobong}호봉`;
      document.getElementById('stubGradeHobong').innerText = stubText;

      syncToYearly();
    }

    function renderTable(id, items) {
      document.getElementById(id).innerHTML = items.map(i => `<tr><td>${i.name}</td><td class="amount">${i.amount.toLocaleString()}</td></tr>`).join('');
    }

    // ===== 1년 가로형 급여대장 (Tab 2) =====
    function initYearlyHobongOptions() {
      const select = document.getElementById('yStartHobong');
      select.innerHTML = '';
      for (let i = 1; i <= 40; i++) {
        const opt = document.createElement('option');
        opt.value = i;
        opt.innerText = `${i}호봉`;
        if (i === 10) opt.selected = true;
        select.appendChild(opt);
      }
    }

    // 승급월/근속수당 재산정월 셀렉트에 "없음" + 1~12월 옵션을 채운다(모든 월 선택 가능).
    // suffixLabel: 옵션 텍스트에 붙일 말(예: "승급", "재산정"). defaultMonth: 기본 선택월(0=없음).
    function initMonthPromoteOptions(selectId, noneLabel, suffixLabel, defaultMonth) {
      const select = document.getElementById(selectId);
      if (!select) return;
      select.innerHTML = '';
      const noneOpt = document.createElement('option');
      noneOpt.value = '0';
      noneOpt.innerText = noneLabel;
      if (defaultMonth === 0) noneOpt.selected = true;
      select.appendChild(noneOpt);
      for (let m = 1; m <= 12; m++) {
        const opt = document.createElement('option');
        opt.value = m;
        opt.innerText = `${m}월 ${suffixLabel}`;
        if (m === defaultMonth) opt.selected = true;
        select.appendChild(opt);
      }
    }

    function toggleMidEntry() {
      const chk = document.getElementById('chkMidEntry').checked;
      document.getElementById('midEntryDateGroup').style.display = chk ? 'block' : 'none';
      calcYearly();
    }

    function getMidEntryInfo() {
      const isMidEntry = document.getElementById('chkMidEntry').checked;
      const entryDateVal = document.getElementById('midEntryDate').value;
      let entryMonth = 0, entryDay = 1;
      if (isMidEntry && entryDateVal) {
        const d = new Date(entryDateVal);
        entryMonth = d.getMonth() + 1;
        entryDay = d.getDate();
      }
      return { isMidEntry, entryMonth, entryDay };
    }

    // 정근수당 신규 임용 비례(공무원수당 등에 관한 규정 제7조②): 지급대상기간(1월분=전년 7.1.~12.31., 7월분=1.1.~6.30.) 중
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

    function entryRatio(m, entryDay) {
      const lastDayOfMonth = new Date(2026, m, 0).getDate();
      const workedDays = lastDayOfMonth - entryDay + 1;
      return workedDays / lastDayOfMonth;
    }

    // 특정 연·월의 실제 일수(윤년 반영) — 계약기간(회계연도 롤링) 모드의 입사·계약종료월 일할계산에 사용
    function daysInMonthOf(year, month) {
      return new Date(year, month, 0).getDate();
    }

    // 탭1의 "공제 항목"(교직원공제회비·식대공제·사용자 추가 공제)을 그대로 읽어와, 4대보험(연금 포함) 각 항목과
    // 함께 급여대장(탭2)에 매월 동일하게 반영한다. 미근무월(totalPay=0)에는 정액 공제도 발생하지 않는 것으로 처리.
    function getDeductSettings() {
      const gongjehoeOn = document.getElementById('chkGongjehoe')?.checked ?? false;
      const gongjehoeAmt = parseInt(document.getElementById('valGongjehoe')?.value) || 0;
      const sikdaeOn = document.getElementById('chkSikdae')?.checked ?? false;
      const sikdaeAmt = parseInt(document.getElementById('valSikdae')?.value) || 0;
      const militaryRetroOn = document.getElementById('chkMilitaryRetroPension')?.checked ?? false;
      const customRows = Array.from(document.querySelectorAll('.custom-deduct-row')).map(row => ({
        name: row.querySelector('.custom-deduct-title').value.trim() || '기타 공제',
        amount: parseInt(row.querySelector('.custom-deduct-amount').value) || 0
      }));
      return {
        gongjehoe: gongjehoeOn ? gongjehoeAmt : 0,
        sikdae: sikdaeOn ? sikdaeAmt : 0,
        militaryRetroOn, // 사학연금 군소급 — 실제 반영 여부는 type(교육공무직 제외)까지 getDeductionBreakdown에서 확인
        bosuWolaek: getBosuWolaekOverride(), // null이면 매월 실제 급여 총액 기준, 값이 있으면 4대보험만 그 값을 기준으로 산정
        customRows
      };
    }

    function getDeductionBreakdown(totalPay, type, extra) {
      const b = { pension: 0, health: 0, longterm: 0, empIns: 0, gongjehoe: 0, sikdae: 0, militaryRetro: 0, custom: {}, total: 0 };
      if (totalPay <= 0) return b; // 미근무월은 보수월액 입력 여부와 무관하게 4대보험도 발생하지 않음
      const insBase = (extra.bosuWolaek !== null && extra.bosuWolaek !== undefined) ? extra.bosuWolaek : totalPay;
      const healthAmt = Math.floor(insBase * RATE_HEALTH);
      const longtermAmt = Math.floor(healthAmt * RATE_LONGTERM_OF_HEALTH);
      b.health = healthAmt;
      b.longterm = longtermAmt;
      if (type === 'public') {
        b.pension = Math.floor(insBase * RATE_NATIONAL_PENSION);
        b.empIns = Math.floor(insBase * RATE_EMPLOYMENT_INS);
      } else {
        b.pension = Math.floor(insBase * RATE_HAKGYO_PENSION);
        if (extra.militaryRetroOn) b.militaryRetro = b.pension; // 사학연금 군소급: 사학연금 공제액과 동일한 추가 납부액(근사)
      }
      b.gongjehoe = extra.gongjehoe;
      b.sikdae = extra.sikdae;
      let customTotal = 0;
      extra.customRows.forEach((row, i) => { b.custom['customDeduct' + i] = row.amount; customTotal += row.amount; });
      b.total = b.pension + b.health + b.longterm + b.empIns + b.gongjehoe + b.sikdae + b.militaryRetro + customTotal;
      return b;
    }

    // 학사연도(3월~익년 2월) 보기: 켜져 있으면 급여대장 12칸의 표시 순서를 [3,4,...,12,1,2]로,
    // 꺼져 있으면 기존처럼 [1,2,...,12](달력연도) 순서로 반환한다. 상여금·명절휴가비 등 실제 지급월이
    // 정해진 항목은 이 순서와 무관하게 항상 "진짜 달력 월"을 기준으로 계산되고, 이 순서는 오직
    // "몇 번째 칸에 어느 달을 표시할지"와 "중도입사·호봉승급처럼 표시 구간 안에서의 선후 관계"에만 쓰인다.
    function getMonthOrder() {
      const isSchoolYear = document.getElementById('chkSchoolYear')?.checked ?? false;
      return isSchoolYear ? [3,4,5,6,7,8,9,10,11,12,1,2] : [1,2,3,4,5,6,7,8,9,10,11,12];
    }
    function updateYearlyTableHeader() {
      const headerRow = document.getElementById('yTableHeader');
      if (!headerRow) return;
      const cells = ['<th>항목 / 월</th>'].concat(getMonthOrder().map(m => `<th>${m}월</th>`)).concat(['<th>연간 합계</th>']);
      headerRow.innerHTML = cells.join('');
    }
    function calcYearly() {
      const type = document.getElementById('empType').value;
      updateTenureSummary();
      updateYearlyTableHeader();
      if (type === 'public') calcYearlyPublic();
      else calcYearlyStaffTeacher(type);
    }

    function calcYearlyStaffTeacher(type) {
      const startHobong = parseInt(document.getElementById('yStartHobong').value) || 10;
      const promoteMonth = parseInt(document.getElementById('yPromoteMonth').value);
      const workYears = parseInt(document.getElementById('workYears')?.value) || 0;
      const unusedDays = Math.min(parseFloat(document.getElementById('unusedLeaveDays').value) || 0, 20);
      const { isMidEntry, entryMonth, entryDay } = getMidEntryInfo();
      const grade = document.getElementById('userGrade')?.value;
      const deductSettings = getDeductSettings();
      const bosuSuffix = deductSettings.bosuWolaek !== null ? ' · 보수월액 기준' : '';

      const isJikgeup = document.getElementById('chkJikgeup')?.checked ?? false;
      const valJikgeup = parseInt(document.getElementById('valJikgeup')?.value) || 0;
      const isGyojik = document.getElementById('chkGyojik')?.checked ?? false;
      const valGyojik = parseInt(document.getElementById('valGyojik')?.value) || 0;
      const isDamim = document.getElementById('chkDamim')?.checked ?? false;
      const valDamim = parseInt(document.getElementById('valDamim')?.value) || 0;
      const isBojik = document.getElementById('chkBojik')?.checked ?? false;
      const valBojik = parseInt(document.getElementById('valBojik')?.value) || 0;
      const isSpecialEdu = document.getElementById('chkSpecialEdu')?.checked ?? false;
      const valSpecialEdu = parseInt(document.getElementById('valSpecialEdu')?.value) || 0;
      const isSilgwa = document.getElementById('chkSilgwa')?.checked ?? false;
      const valSilgwa = parseInt(document.getElementById('valSilgwa')?.value) || 0;
      const isBogeon = document.getElementById('chkBogeon')?.checked ?? false;
      const valBogeon = parseInt(document.getElementById('valBogeon')?.value) || 0;
      const isGyeomim = document.getElementById('chkGyeomim')?.checked ?? false;
      const valGyeomim = parseInt(document.getElementById('valGyeomim')?.value) || 0;
      const isYeongyang = document.getElementById('chkYeongyang')?.checked ?? false;
      const valYeongyang = parseInt(document.getElementById('valYeongyang')?.value) || 0;
      const isWonro = document.getElementById('chkWonro')?.checked ?? false;
      const valWonro = parseInt(document.getElementById('valWonro')?.value) || 0;
      const isMeal = document.getElementById('chkMeal')?.checked ?? true;
      const valMeal = parseInt(document.getElementById('valMeal')?.value) || 0;
      const isGeunsokAdd = document.getElementById('chkGeunsokAdd')?.checked ?? true;
      const valGeunsokAdd = parseInt(document.getElementById('valGeunsokAdd')?.value) || 0;
      const isOvertimeFix = document.getElementById('chkOvertimeFix')?.checked ?? false;
      const valOvertimeFix = parseInt(document.getElementById('valOvertimeFix')?.value) || 0;
      const isOvertimeExtra = document.getElementById('chkOvertimeExtra')?.checked ?? false;
      const overtimeExtraHours = parseFloat(document.getElementById('valOvertimeExtraHours')?.value) || 0;
      const isFamily = document.getElementById('chkFamily')?.checked ?? false;
      const valFamily = parseInt(document.getElementById('valFamily')?.value) || 0;
      const isHazard = document.getElementById('chkHazard')?.checked ?? false;
      const valHazard = parseInt(document.getElementById('valHazard')?.value) || 0;
      const isTeukjik = document.getElementById('chkTeukjik')?.checked ?? false;
      const valTeukjik = parseInt(document.getElementById('valTeukjik')?.value) || 0;
      const isDaewoo = document.getElementById('chkDaewoo')?.checked ?? false;
      const valDaewoo = parseInt(document.getElementById('valDaewoo')?.value) || 0;
      const isSeonggwa = document.getElementById('chkSeonggwa')?.checked ?? false;
      const valSeonggwa = parseInt(document.getElementById('valSeonggwa')?.value) || 0;
      const SEONGGWA_MONTH = 3; // 성과상여금 지급월(관행상 3월 전후, 기관마다 상이 — 근사)

      // 표시 순서(달력연도 1~12월 / 학사연도 3월~익년2월)와 "표시 구간 안에서 입사·승급 시점보다
      // 뒤인지"를 판단할 위치(idx)를 미리 계산해둔다 — 실제 지급월(1월·7월 정근수당 등)은 항상 진짜 달(m) 기준으로
      // 계산되므로 표시 순서를 바꿔도 정확하지만, "중도입사 이전은 0원"·"승급월 이후는 +1호봉"처럼
      // "이 표시 구간 안에서 아직 안 지났는지"를 따지는 로직은 진짜 달 번호 대신 표시 순서상 위치(idx)로 비교해야
      // 학사연도처럼 12월→1월로 넘어가는 구간에서도 올바르게 동작한다.
      const MONTH_ORDER = getMonthOrder();
      const entryIdx = isMidEntry ? MONTH_ORDER.indexOf(entryMonth) : -1;
      const promoteIdx = promoteMonth > 0 ? MONTH_ORDER.indexOf(promoteMonth) : -1;

      let monthsData = [];
      MONTH_ORDER.forEach((m, idx) => {
        if (isMidEntry && idx < entryIdx) {
          monthsData.push({ m, basePay: 0, jikgeup: 0, gyojik: 0, damim: 0, bojik: 0, specialEdu: 0, silgwa: 0, bogeon: 0, gyeomim: 0, yeongyang: 0, wonro: 0, meal: 0, geunsokAdd: 0, overtimeFix: 0, overtimeExtra: 0, daewoo: 0, seonggwa: 0, family: 0, hazard: 0, teukjik: 0, holiday: 0, jeonggeun: 0, leavePay: 0, totalPay: 0, deduct: 0, net: 0 });
          return;
        }
        let hobong = (promoteMonth > 0 && idx >= promoteIdx) ? startHobong + 1 : startHobong;
        let basePay = getBasePay(type === 'staff' ? grade : undefined, hobong);

        let jikgeup = isJikgeup ? valJikgeup : 0;
        let gyojik = isGyojik ? valGyojik : 0;
        let damim = isDamim ? valDamim : 0;
        let bojik = isBojik ? valBojik : 0;
        let specialEdu = isSpecialEdu ? valSpecialEdu : 0;
        let silgwa = isSilgwa ? valSilgwa : 0;
        let bogeon = isBogeon ? valBogeon : 0;
        let gyeomim = isGyeomim ? valGyeomim : 0;
        let yeongyang = isYeongyang ? valYeongyang : 0;
        let wonro = isWonro ? valWonro : 0;
        let meal = isMeal ? valMeal : 0;
        let geunsokAdd = isGeunsokAdd ? valGeunsokAdd : 0;
        let overtimeFix = isOvertimeFix ? valOvertimeFix : 0;
        let overtimeExtra = isOvertimeExtra ? Math.floor(getOvertimeHourlyRate(type, grade, basePay) * overtimeExtraHours) : 0;
        let daewoo = isDaewoo ? valDaewoo : 0;
        let seonggwa = (isSeonggwa && m === SEONGGWA_MONTH) ? valSeonggwa : 0;
        let family = isFamily ? valFamily : 0;
        let hazard = isHazard ? valHazard : 0;
        let teukjik = isTeukjik ? valTeukjik : 0;
        let holiday = (m === 2 || m === 9) ? Math.floor(basePay * 0.6) : 0;
        let jeonggeun = (m === 1 || m === 7) ? Math.floor(Math.floor(basePay * getJeonggeunRate(getAdjustedWorkYears())) * jeonggeunEntryFactor(m)) : 0;
        // 연가보상비: [참고자료] 원문 — 7월(고정 5일분 선지급) + 12월(나머지 잔여분 정산), 합산 상한 20일
        // 7월지급액 = 기본급×86%×1/30×5일 / 12월지급액 = 기본급×86%×1/30×(미사용일수-5일, 0 이상)
        let leavePay = (m === 7) ? Math.floor(basePay * 0.86 * (1 / 30) * Math.min(unusedDays, 5))
          : (m === 12) ? Math.floor(basePay * 0.86 * (1 / 30) * Math.max(unusedDays - 5, 0)) : 0;

        // 휴직·직위해제·징계 반영(고급 모드): 위 홀리데이·정근수당은 감액 전 "봉급표상 월봉급액" 기준으로
        // 이미 계산되었으므로(지침 원문 기준), 여기서부터 실제 지급액에 감액을 적용한다.
        const leaveInfo = getLeaveOverlapForMonth(m);
        if (leaveInfo) {
          const rule = LEAVE_TYPES[leaveInfo.type];
          const ratio = leaveInfo.ratio;
          const workRatio = 1 - ratio;
          const basePayFactor = workRatio + ratio * rule.basePayTiers[leaveInfo.tierIdx];
          const allowanceFactor = workRatio + ratio * rule.allowanceTiers[leaveInfo.tierIdx];
          basePay = Math.floor(basePay * basePayFactor);
          daewoo = Math.floor(daewoo * allowanceFactor);
          geunsokAdd = Math.floor(geunsokAdd * allowanceFactor);
          family = Math.floor(family * allowanceFactor);
          if (!rule.mealJikgeupPaid) {
            jikgeup = Math.floor(jikgeup * workRatio);
            gyojik = Math.floor(gyojik * workRatio);
            damim = Math.floor(damim * workRatio);
            bojik = Math.floor(bojik * workRatio);
            specialEdu = Math.floor(specialEdu * workRatio);
            silgwa = Math.floor(silgwa * workRatio);
            bogeon = Math.floor(bogeon * workRatio);
            gyeomim = Math.floor(gyeomim * workRatio);
            yeongyang = Math.floor(yeongyang * workRatio);
            wonro = Math.floor(wonro * workRatio);
            meal = Math.floor(meal * workRatio);
            hazard = Math.floor(hazard * workRatio);
            teukjik = Math.floor(teukjik * workRatio);
            overtimeFix = Math.floor(overtimeFix * workRatio);
            overtimeExtra = Math.floor(overtimeExtra * workRatio);
            seonggwa = Math.floor(seonggwa * workRatio);
          }
          if (!rule.holidayPaid && (m === 2 || m === 9)) holiday = 0;
          if (m === 1 || m === 7) {
            jeonggeun = rule.jeonggeunZeroOut ? 0 : Math.floor(jeonggeun * allowanceFactor);
          }
        }

        if (isMidEntry && m === entryMonth) {
          const ratio = entryRatio(m, entryDay);
          basePay = Math.floor(basePay * ratio);
          jikgeup = Math.floor(jikgeup * ratio);
          gyojik = Math.floor(gyojik * ratio);
          damim = Math.floor(damim * ratio);
          bojik = Math.floor(bojik * ratio);
          specialEdu = Math.floor(specialEdu * ratio);
          silgwa = Math.floor(silgwa * ratio);
          bogeon = Math.floor(bogeon * ratio);
          gyeomim = Math.floor(gyeomim * ratio);
          yeongyang = Math.floor(yeongyang * ratio);
          wonro = Math.floor(wonro * ratio);
          meal = Math.floor(meal * ratio);
          geunsokAdd = Math.floor(geunsokAdd * ratio);
          overtimeFix = Math.floor(overtimeFix * ratio);
          overtimeExtra = Math.floor(overtimeExtra * ratio);
          daewoo = Math.floor(daewoo * ratio);
          family = Math.floor(family * ratio);
          hazard = Math.floor(hazard * ratio);
          teukjik = Math.floor(teukjik * ratio);
          // 명절휴가비·정근수당·성과상여금은 지침상 일할계산 대상이 아니므로 비례축소하지 않음
        }
        let totalPay = basePay + jikgeup + gyojik + damim + bojik + specialEdu + silgwa + bogeon + gyeomim + yeongyang + wonro + meal + geunsokAdd + overtimeFix + overtimeExtra + daewoo + seonggwa + family + hazard + teukjik + holiday + jeonggeun + leavePay;
        const ded = getDeductionBreakdown(totalPay, type, deductSettings);
        let deduct = ded.total;
        let net = totalPay - deduct;
        monthsData.push({ m, basePay, jikgeup, gyojik, damim, bojik, specialEdu, silgwa, bogeon, gyeomim, yeongyang, wonro, meal, geunsokAdd, overtimeFix, overtimeExtra, daewoo, seonggwa, family, hazard, teukjik, holiday, jeonggeun, leavePay, totalPay,
          pensionDeduct: ded.pension, healthDeduct: ded.health, longtermDeduct: ded.longterm, empInsDeduct: ded.empIns,
          gongjehoeDeduct: ded.gongjehoe, sikdaeDeduct: ded.sikdae, militaryRetroDeduct: ded.militaryRetro, ...ded.custom,
          deduct, net });
      });

      const items = [
        { key: 'basePay', label: type === 'staff' ? '본봉' : '본봉(교원)', show: true },
        { key: 'jikgeup', label: '직급보조비', show: isJikgeup },
        { key: 'gyojik', label: '교직수당', show: isGyojik },
        { key: 'damim', label: '담임수당', show: isDamim },
        { key: 'bojik', label: '보직교사수당', show: isBojik },
        { key: 'specialEdu', label: '특수학급 담당 가산금', show: isSpecialEdu },
        { key: 'silgwa', label: '실과담당교원수당', show: isSilgwa },
        { key: 'bogeon', label: '보건교사수당', show: isBogeon },
        { key: 'gyeomim', label: '겸임수당', show: isGyeomim },
        { key: 'yeongyang', label: '영양교사수당', show: isYeongyang },
        { key: 'wonro', label: '원로수당', show: isWonro },
        { key: 'meal', label: '정액급식비', show: isMeal },
        { key: 'geunsokAdd', label: '정근수당가산금', show: isGeunsokAdd },
        { key: 'overtimeFix', label: '시간외정액분', show: isOvertimeFix },
        { key: 'overtimeExtra', label: '시간외근무수당 초과분', show: isOvertimeExtra },
        { key: 'daewoo', label: '대우공무원수당', show: isDaewoo },
        { key: 'seonggwa', label: '성과상여금', show: isSeonggwa },
        { key: 'family', label: '가족수당', show: isFamily },
        { key: 'hazard', label: '위험수당', show: isHazard },
        { key: 'teukjik', label: '특수직무수당(학교운영)', show: isTeukjik },
        { key: 'jeonggeun', label: '정근수당', show: true },
        { key: 'holiday', label: '명절휴가비', show: true },
        { key: 'leavePay', label: '연가보상비', show: true },
        { key: 'totalPay', label: '지급총액', isBold: true, show: true },
        { key: 'pensionDeduct', label: (type === 'public' ? '국민연금 (4.75%)' : '사학연금 (9.0%)') + bosuSuffix, show: true },
        { key: 'militaryRetroDeduct', label: '사학연금 군소급', show: deductSettings.militaryRetroOn && type !== 'public' },
        { key: 'healthDeduct', label: '건강보험 (3.595%)' + bosuSuffix, show: true },
        { key: 'longtermDeduct', label: '노인장기요양보험 (13.14%)' + bosuSuffix, show: true },
        { key: 'empInsDeduct', label: '고용보험 (0.9%)' + bosuSuffix, show: type === 'public' },
        { key: 'gongjehoeDeduct', label: '교직원공제회비', show: deductSettings.gongjehoe > 0 },
        { key: 'sikdaeDeduct', label: '식대 공제', show: deductSettings.sikdae > 0 },
        ...deductSettings.customRows.map((row, i) => ({ key: 'customDeduct' + i, label: row.name, show: true })),
        { key: 'deduct', label: '공제총액', isBold: true, show: true },
        { key: 'net', label: '실수령액', isHighlight: true, show: true }
      ];
      renderYearlyTable(items, monthsData);
      updateSeveranceCard(type, monthsData);
    }

    function calcYearlyPublic() {
      const years = parseInt(document.getElementById('workYears')?.value) || 0;
      // 근속수당은 "해당 기관 실제 근속기간"만 반영(군필 가산 제외) — Tab1 renderAllowanceList와 동일 기준
      const pureYears = Math.floor(getPureWorkYears('workYears'));
      const geunsokPromoteMonth = parseInt(document.getElementById('yGeunsokPromoteMonth')?.value) || 0; // 0=재산정 없음(연중 고정)
      const { isMidEntry, entryMonth, entryDay } = getMidEntryInfo();
      const basePay0 = parseInt(document.getElementById('valBasePay')?.value) || 0;
      const deductSettings = getDeductSettings();
      const bosuSuffix = deductSettings.bosuWolaek !== null ? ' · 보수월액 기준' : '';

      const isGeunsok = document.getElementById('chkGeunsok')?.checked ?? true;
      const valGeunsok = parseInt(document.getElementById('valGeunsok')?.value) || 0;
      const isMeal = document.getElementById('chkMeal')?.checked ?? true;
      const valMeal = parseInt(document.getElementById('valMeal')?.value) || 0;
      const isFamily = document.getElementById('chkFamily')?.checked ?? false;
      const valFamily = parseInt(document.getElementById('valFamily')?.value) || 0;
      const isHazard = document.getElementById('chkHazard')?.checked ?? false;
      const valHazard = parseInt(document.getElementById('valHazard')?.value) || 0;
      const isLicense = document.getElementById('chkLicense')?.checked ?? false;
      const valLicense = parseInt(document.getElementById('valLicense')?.value) || 0;
      const isJagyeok = document.getElementById('chkJagyeok')?.checked ?? false;
      const valJagyeok = parseInt(document.getElementById('valJagyeok')?.value) || 0;
      const isSikSaeng = document.getElementById('chkSikSaeng')?.checked ?? false;
      const valSikSaeng = parseInt(document.getElementById('valSikSaeng')?.value) || 0;
      const isTeukSu = document.getElementById('chkTeukSu')?.checked ?? false;
      const valTeukSu = parseInt(document.getElementById('valTeukSu')?.value) || 0;
      const isTeukbyul = document.getElementById('chkTeukbyul')?.checked ?? false;
      const valTeukbyul = parseInt(document.getElementById('valTeukbyul')?.value) || 0;
      const isGongdong = document.getElementById('chkGongdong')?.checked ?? false;
      const valGongdong = parseInt(document.getElementById('valGongdong')?.value) || 0;
      const isTeukSuUpmu = document.getElementById('chkTeukSuUpmu')?.checked ?? false;
      const valTeukSuUpmu = parseInt(document.getElementById('valTeukSuUpmu')?.value) || 0;
      const isGasSafety = document.getElementById('chkGasSafety')?.checked ?? false;
      const valGasSafety = parseInt(document.getElementById('valGasSafety')?.value) || 0;
      const isRemoteArea = document.getElementById('chkRemoteArea')?.checked ?? false;
      const valRemoteArea = parseInt(document.getElementById('valRemoteArea')?.value) || 0;
      // 연차수당(연차유급휴가 미사용수당): 근로기준법 적용 근로자인 교육공무직에 적용
      const unusedLeaveDays = parseFloat(document.getElementById('unusedLeaveDays').value) || 0;
      const BONUS_ANNUAL = PUBLIC_BONUS_HOLIDAY.bonusAnnual;     // 정기상여금 — 상단 CONFIG 참고
      const HOLIDAY_ANNUAL = PUBLIC_BONUS_HOLIDAY.holidayAnnual; // 명절휴가비 — 상단 CONFIG 참고

      // 공정수당('27년 시행 예정, 미리보기): 1년 미만 계약 교육공무직이 계약만료 시 받는 일시금.
      // computeGongjeongSudang()이 #hireDate/#tenureAsOfDate(근속연수 산정 기준일, 급여시뮬레이터·급여대장 공유)와
      // #gongjeongHours를 읽어 계약기간이 1년 미만이면 chkGongjeong.checked를 자동으로 켜고 총액과 화면 표시를 갱신하므로,
      // checked 여부는 반드시 computeGongjeongSudang() 호출 "이후"에 읽어야 이번 계산의 최신 판정 결과가 반영됩니다.
      const gongjeongAmount = computeGongjeongSudang();
      const isGongjeong = document.getElementById('chkGongjeong')?.checked ?? false;
      const gongjeongEndEl = document.getElementById('tenureAsOfDate');
      const gongjeongMonth = (isGongjeong && gongjeongEndEl?.value) ? parseInt(gongjeongEndEl.value.split('-')[1], 10) : 0;

      // "회계연도 롤링" 계약기간 모드: 1년 미만 계약(=공정수당 자동 대상)이 4월처럼 1월이 아닌 달에 시작해
      // 계약종료일이 해를 넘기는 경우(예: 2026-04-01~2027-02-28), 이 급여대장의 "1~12월" 칸 중
      // 입사월보다 번호가 작은 칸들(위 예시의 1~3월)은 "같은 계약의 다음 해 1~3월"로 재해석해서
      // 계약종료일까지는 정상 지급되고 그 이후 칸은 정확히 0원 처리합니다.
      // (일반 "중도입사" 체크박스·날짜는 계속 근무하는 정규직용 기능이라, 1년 미만 계약을 시뮬레이션 중일 때는
      //  이 계약기간 로직이 우선 적용되고 중도입사 설정은 무시됩니다 — 두 기능을 동시에 쓰면 혼란스럽기 때문입니다.)
      let contractWindow = null;
      if (isGongjeong) {
        const hireEl = document.getElementById('hireDate');
        if (hireEl?.value && gongjeongEndEl?.value) {
          const hd = new Date(hireEl.value + 'T00:00:00');
          const ed = new Date(gongjeongEndEl.value + 'T00:00:00');
          contractWindow = {
            hireYear: hd.getFullYear(), hireMonth: hd.getMonth() + 1, hireDay: hd.getDate(),
            endYear: ed.getFullYear(), endMonth: ed.getMonth() + 1, endDay: ed.getDate()
          };
        }
      }

      // 표시 순서(달력연도 1~12월 / 학사연도 3월~익년2월)에서 "중도입사 이전은 0원" 판단은 진짜 달 번호가 아니라
      // 표시 순서상 위치(idx)로 비교해야 학사연도의 12월→1월 경계에서도 올바르게 동작한다.
      // (계약기간 모드(contractWindow)는 실제 연·월을 직접 추적하므로 표시 순서와 무관하게 항상 정확함)
      const MONTH_ORDER = getMonthOrder();
      const entryIdx = (isMidEntry && !contractWindow) ? MONTH_ORDER.indexOf(entryMonth) : -1;
      const geunsokPromoteIdx = geunsokPromoteMonth > 0 ? MONTH_ORDER.indexOf(geunsokPromoteMonth) : -1;

      let monthsData = [];
      MONTH_ORDER.forEach((m, idx) => {
        // 이번 칸(m)이 실제로 어느 연도에 해당하는지: 계약기간 모드에서는 입사월 이전 번호의 칸을 "다음 해"로 취급
        const realYear = contractWindow ? ((m >= contractWindow.hireMonth) ? contractWindow.hireYear : contractWindow.hireYear + 1) : null;
        if (contractWindow) {
          const isAfterEnd = (realYear > contractWindow.endYear) || (realYear === contractWindow.endYear && m > contractWindow.endMonth);
          if (isAfterEnd) {
            monthsData.push({ m, basePay: 0, geunsok: 0, meal: 0, family: 0, hazard: 0, license: 0, jagyeok: 0, sikSaeng: 0, teukSu: 0, teukbyul: 0, gongdong: 0, teukSuUpmu: 0, gasSafety: 0, remoteArea: 0, adjeokjeong: 0, gongjeong: 0, bonus: 0, holiday: 0, yeonchaSudang: 0, totalPay: 0, deduct: 0, net: 0 });
            return;
          }
        } else if (isMidEntry && idx < entryIdx) {
          monthsData.push({ m, basePay: 0, geunsok: 0, meal: 0, family: 0, hazard: 0, license: 0, jagyeok: 0, sikSaeng: 0, teukSu: 0, teukbyul: 0, gongdong: 0, teukSuUpmu: 0, gasSafety: 0, remoteArea: 0, adjeokjeong: 0, gongjeong: 0, bonus: 0, holiday: 0, yeonchaSudang: 0, totalPay: 0, deduct: 0, net: 0 });
          return;
        }
        let basePay = basePay0;
        // 근속수당 재산정월이 지정되어 있으면(예: 3월) 그 달부터 근속연수를 1년 더 인정해 자동으로 다음 구간
        // 금액으로 올려 계산하고(호봉 승급월과 동일한 방식), 지정하지 않았으면(재산정 없음) 예전처럼
        // 화면에서 직접 수정 가능한 금액(valGeunsok)을 연중 그대로 사용한다.
        const geunsokYearsForMonth = (geunsokPromoteIdx >= 0 && idx >= geunsokPromoteIdx) ? pureYears + 1 : pureYears;
        let geunsok = isGeunsok ? (geunsokPromoteIdx >= 0 ? getPublicGeunsokPay(geunsokYearsForMonth) : valGeunsok) : 0;
        let meal = isMeal ? valMeal : 0;
        let family = isFamily ? valFamily : 0;
        let hazard = isHazard ? valHazard : 0;
        let license = isLicense ? valLicense : 0;
        let jagyeok = isJagyeok ? valJagyeok : 0;
        let sikSaeng = isSikSaeng ? valSikSaeng : 0;
        let teukSu = isTeukSu ? valTeukSu : 0;
        let teukbyul = isTeukbyul ? valTeukbyul : 0;
        // 공동관리수당: [2026년 교육공무직원 임금 지급 기준] 원문 — 10개월 지급(1월, 8월 지급 제외)
        let gongdong = (isGongdong && m !== 1 && m !== 8) ? valGongdong : 0;
        let teukSuUpmu = isTeukSuUpmu ? valTeukSuUpmu : 0;
        let gasSafety = isGasSafety ? valGasSafety : 0;
        let remoteArea = isRemoteArea ? valRemoteArea : 0;
        // 적정임금 인상분('27년 시행 예정, 미리보기): 월정액임금(기본급+반복 직무수당류, 가족수당·상여금·명절휴가비·연차수당·공정수당 등
        // 비정기 항목 제외)이 적정임금(근사 2,545,600원)에 못 미치면 차액을 자동 인상분으로 반영
        // — Tab1의 computeMonthlyFixedWagePublic/computeAdjeokjeongWage와 동일 로직을 월별 급여대장에도 적용(그동안 미반영이던 부분)
        let monthlyFixedWagePublic = basePay + geunsok + meal + hazard + license + jagyeok + sikSaeng + teukSu + teukbyul + gongdong + teukSuUpmu + gasSafety + remoteArea;
        let adjeokjeong = Math.max(ADEQUATE_WAGE_MONTHLY - monthlyFixedWagePublic, 0);
        // 상여금: 연 110만원(1월·8월 각 55만원)
        let bonus = (m === 1 || m === 8) ? Math.floor(BONUS_ANNUAL / 2) : 0;
        // 명절휴가비: 연 2,144,500원(설·추석 각 1,072,250원, 2·9월로 근사)
        let holiday = (m === 2 || m === 9) ? Math.floor(HOLIDAY_ANNUAL / 2) : 0;
        // 공정수당: 계약종료월에만 전액 반영(일할계산·중도입사 비례 대상 아님 — 별도 계산된 일시금)
        let gongjeong = (isGongjeong && m === gongjeongMonth) ? gongjeongAmount : 0;

        if (contractWindow) {
          // 계약기간 모드: 이번 칸이 입사월/계약종료월이면(같은 달일 수도 있음) 실제 근무일수만큼 일할계산
          const isEntryMonth = (realYear === contractWindow.hireYear && m === contractWindow.hireMonth);
          const isExitMonth = (realYear === contractWindow.endYear && m === contractWindow.endMonth);
          if (isEntryMonth || isExitMonth) {
            const lastDay = daysInMonthOf(realYear, m);
            const fromDay = isEntryMonth ? contractWindow.hireDay : 1;
            const toDay = isExitMonth ? contractWindow.endDay : lastDay;
            const ratio = Math.max(0, toDay - fromDay + 1) / lastDay;
            basePay = Math.floor(basePay * ratio);
            geunsok = Math.floor(geunsok * ratio);
            meal = Math.floor(meal * ratio);
            family = Math.floor(family * ratio);
            hazard = Math.floor(hazard * ratio);
            license = Math.floor(license * ratio);
            jagyeok = Math.floor(jagyeok * ratio);
            sikSaeng = Math.floor(sikSaeng * ratio);
            teukSu = Math.floor(teukSu * ratio);
            teukbyul = Math.floor(teukbyul * ratio);
            gongdong = Math.floor(gongdong * ratio);
            teukSuUpmu = Math.floor(teukSuUpmu * ratio);
            gasSafety = Math.floor(gasSafety * ratio);
            remoteArea = Math.floor(remoteArea * ratio);
            adjeokjeong = Math.floor(adjeokjeong * ratio);
            bonus = Math.floor(bonus * ratio);
            // 명절휴가비는 일할계산 대상 아님(지침 원문) — 비례축소하지 않음. 공정수당(gongjeong)은 이미
            // computeGongjeongSudang()에서 정확한 근무일수로 산정된 일시금이라 여기서 다시 비례하지 않음.
          }
        } else if (isMidEntry && m === entryMonth) {
          const ratio = entryRatio(m, entryDay);
          basePay = Math.floor(basePay * ratio);
          geunsok = Math.floor(geunsok * ratio);
          meal = Math.floor(meal * ratio);
          family = Math.floor(family * ratio);
          hazard = Math.floor(hazard * ratio);
          license = Math.floor(license * ratio);
          jagyeok = Math.floor(jagyeok * ratio);
          sikSaeng = Math.floor(sikSaeng * ratio);
          teukSu = Math.floor(teukSu * ratio);
          teukbyul = Math.floor(teukbyul * ratio);
          gongdong = Math.floor(gongdong * ratio);
          teukSuUpmu = Math.floor(teukSuUpmu * ratio);
          gasSafety = Math.floor(gasSafety * ratio);
          remoteArea = Math.floor(remoteArea * ratio);
          adjeokjeong = Math.floor(adjeokjeong * ratio);
          bonus = Math.floor(bonus * ratio); // 상여금은 지침상 신분변동일 기준 일할지급
          // 명절휴가비는 일할계산 대상 아님(지침 원문) — 비례축소하지 않음
        }
        // 연차수당(12월 정산): 1일 통상임금 × 미사용 연차일수
        // 통상임금(월) = 기본급+근속수당+정액급식비+직무수당류(가족수당 제외) + 상여금·명절휴가비의 월할 환산분
        //   ("월 단위 통상임금: 기본급, 근속수당, 급식비, 직무수당 등 / 연 단위 통상임금: 정기상여금, 명절휴가비" — [임금 지급 기준] 원문)
        // 1일 통상임금 = 월 통상임금 ÷ 209시간 × 8시간 (문서 전반에서 쓰는 209시간제 산식)
        let yeonchaSudang = 0;
        if (m === 12) {
          const monthlyOrdinary = basePay0 + valGeunsok * (isGeunsok ? 1 : 0) + valMeal * (isMeal ? 1 : 0)
            + valHazard * (isHazard ? 1 : 0) + valLicense * (isLicense ? 1 : 0) + valJagyeok * (isJagyeok ? 1 : 0)
            + valSikSaeng * (isSikSaeng ? 1 : 0) + valTeukSu * (isTeukSu ? 1 : 0)
            + valGasSafety * (isGasSafety ? 1 : 0) + valRemoteArea * (isRemoteArea ? 1 : 0)
            + (BONUS_ANNUAL + HOLIDAY_ANNUAL) / 12;
          const dailyOrdinary = monthlyOrdinary / 209 * 8;
          yeonchaSudang = Math.floor(dailyOrdinary * unusedLeaveDays);
        }
        let totalPay = basePay + geunsok + meal + family + hazard + license + jagyeok + sikSaeng + teukSu + teukbyul + gongdong + teukSuUpmu + gasSafety + remoteArea + adjeokjeong + gongjeong + bonus + holiday + yeonchaSudang;
        const ded = getDeductionBreakdown(totalPay, 'public', deductSettings);
        let deduct = ded.total;
        let net = totalPay - deduct;
        monthsData.push({ m, basePay, geunsok, meal, family, hazard, license, jagyeok, sikSaeng, teukSu, teukbyul, gongdong, teukSuUpmu, gasSafety, remoteArea, adjeokjeong, gongjeong, bonus, holiday, yeonchaSudang, totalPay,
          pensionDeduct: ded.pension, healthDeduct: ded.health, longtermDeduct: ded.longterm, empInsDeduct: ded.empIns,
          gongjehoeDeduct: ded.gongjehoe, sikdaeDeduct: ded.sikdae, ...ded.custom,
          deduct, net });
      });

      const items = [
        { key: 'basePay', label: '기본급', show: true },
        { key: 'geunsok', label: '근속수당', show: isGeunsok },
        { key: 'meal', label: '정액급식비', show: isMeal },
        { key: 'family', label: '가족수당', show: isFamily },
        { key: 'hazard', label: '위험수당', show: isHazard },
        { key: 'license', label: '영양사 면허가산수당', show: isLicense },
        { key: 'jagyeok', label: '자격가산수당', show: isJagyeok },
        { key: 'sikSaeng', label: '식생활지도수당', show: isSikSaeng },
        { key: 'teukSu', label: '특수교육지원수당', show: isTeukSu },
        { key: 'teukbyul', label: '특별근무수당', show: isTeukbyul },
        { key: 'gongdong', label: '공동관리수당', show: isGongdong },
        { key: 'teukSuUpmu', label: '특수업무수당', show: isTeukSuUpmu },
        { key: 'gasSafety', label: '가스안전관리자수당', show: isGasSafety },
        { key: 'remoteArea', label: '원격지근무수당', show: isRemoteArea },
        { key: 'adjeokjeong', label: '적정임금 인상분 (’27년 예정, 미리보기)', show: true },
        { key: 'gongjeong', label: '공정수당 (’27년 예정, 미리보기 — 계약종료월 일시 지급)', show: isGongjeong },
        { key: 'bonus', label: '상여금(정기)', show: true },
        { key: 'holiday', label: '명절휴가비', show: true },
        { key: 'yeonchaSudang', label: '연차수당 (미사용 연차 정산)', show: true },
        { key: 'totalPay', label: '지급총액', isBold: true, show: true },
        { key: 'pensionDeduct', label: '국민연금 (4.75%)' + bosuSuffix, show: true },
        { key: 'healthDeduct', label: '건강보험 (3.595%)' + bosuSuffix, show: true },
        { key: 'longtermDeduct', label: '노인장기요양보험 (13.14%)' + bosuSuffix, show: true },
        { key: 'empInsDeduct', label: '고용보험 (0.9%)' + bosuSuffix, show: true },
        { key: 'gongjehoeDeduct', label: '교직원공제회비', show: deductSettings.gongjehoe > 0 },
        { key: 'sikdaeDeduct', label: '식대 공제', show: deductSettings.sikdae > 0 },
        ...deductSettings.customRows.map((row, i) => ({ key: 'customDeduct' + i, label: row.name, show: true })),
        { key: 'deduct', label: '공제총액', isBold: true, show: true },
        { key: 'net', label: '실수령액', isHighlight: true, show: true }
      ];
      renderYearlyTable(items, monthsData);
      updateSeveranceCard('public', monthsData);
    }

    // ===== 1년치 급여대장 CSV 내보내기 =====
    function exportYearlyCsv() {
      const headerCells = Array.from(document.querySelectorAll('#yTableHeader th')).map(th => th.textContent.trim());
      const rows = Array.from(document.querySelectorAll('#yTableBody tr')).map(tr =>
        Array.from(tr.querySelectorAll('td')).map(td => td.textContent.replace(/,/g, '').replace(/\s*원\s*$/, '').trim())
      );
      const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [headerCells.map(csvEscape).join(',')].concat(rows.map(r => r.map(csvEscape).join(',')));
      // 화면 상단 퇴직급여 카드(세후 실수령액 포함)를 표 아래에 별도 요약 섹션으로 덧붙인다
      if (lastSeveranceCsvInfo) {
        lines.push(''); // 빈 줄로 구분
        lines.push([csvEscape(lastSeveranceCsvInfo.title)].join(','));
        lastSeveranceCsvInfo.rows.forEach(([label, value]) => {
          lines.push([csvEscape(label), csvEscape(value)].join(','));
        });
      }
      const csvContent = '﻿' + lines.join('\r\n'); // UTF-8 BOM(엑셀 한글 깨짐 방지)
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const typeMap = { public: '교육공무직', teacher: '교원', staff: '사무직원' };
      const type = document.getElementById('empType').value;
      const today = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `연간급여대장_${typeMap[type]}_${today}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function renderYearlyTable(items, monthsData) {
      const tbody = document.getElementById('yTableBody');
      tbody.innerHTML = '';
      items.filter(item => item.show).forEach(item => {
        const tr = document.createElement('tr');
        if (item.isHighlight) tr.className = 'highlight-row';
        else if (item.isBold) tr.className = 'total-row';
        let rowHtml = `<td class="item-header">${item.label}</td>`;
        let sum = 0;
        monthsData.forEach(m => {
          let val = m[item.key] || 0;
          sum += val;
          rowHtml += `<td>${val.toLocaleString()}</td>`;
        });
        rowHtml += `<td style="font-weight:800;">${sum.toLocaleString()} 원</td>`;
        tr.innerHTML = rowHtml;
        tbody.appendChild(tr);
      });
    }

    // ===== 퇴직급여 카드 =====
    // 근거: 「근로기준법」제34조·시행령 제2조(평균임금), 제2조제1항제6호(1년 미만 근속자 퇴직금 지급의무 없음)
    // 교육공무직(국민연금·고용보험 = 근로기준법 적용 근로자)만 "퇴직금" 개념이 적용됨.
    // 사무직원·교원은 공무원연금법/사립학교교직원 연금법상 "퇴직급여"(퇴직연금(일시금) + 퇴직수당, 재직기간 전체의
    // 평균 기준소득월액을 반영하는 별도 산식) 대상이라 이 3개월 평균임금 방식이 적용되지 않음.
    // ※ 아래에서는 이 중 "퇴직수당"만 근사 계산합니다(공무원연금법 제62조·시행령 제58조, 재직기간별 지급률표:
    //   1~5년미만 6.5%, 5~10년미만 22.75%, 10~15년미만 29.25%, 15~20년미만 32.5%, 20년이상 39%, 재직연수 33년 한도).
    //   퇴직급여의 실제 핵심인 "퇴직연금(일시금)"은 평균기준소득월액×재직기간별적용비율×재직연수×1.7% 산식으로,
    //   전체 재직기간의 소득 이력·재평가율이 필요해 현재 시점 급여 스냅샷만 갖는 이 시뮬레이터로는 계산할 수 없어 제외했습니다.
    // CSV 내보내기(exportYearlyCsv)에서 세후 실수령 퇴직금(퇴직수당) 요약을 함께 담을 수 있도록,
    // 이 함수가 화면에 표시한 것과 동일한 수치를 매번 여기에 갱신해둔다.
    let lastSeveranceCsvInfo = null;
    function updateSeveranceCard(type, monthsData) {
      const labelEl = document.getElementById('severanceLabel');
      const valueEl = document.getElementById('estimatedSeverance');
      if (type !== 'public') {
        labelEl.textContent = '💰 퇴직급여 안내 (퇴직수당만 근사)';
        const years = getPureWorkYears('workYears'); // 퇴직급여는 현 직장 실제 재직기간 기준 — 군필 가산 제외
        if (years < 1) {
          valueEl.style.fontSize = '12px';
          valueEl.textContent = '재직 1년 미만 — 퇴직수당 지급대상 아님';
          lastSeveranceCsvInfo = { title: '퇴직급여 안내(퇴직수당만 근사)', rows: [['근속연수(년)', years], ['안내', '재직 1년 미만 — 퇴직수당 지급대상 아님']] };
          return;
        }
        const dec = monthsData[11];
        const regularKeys = ['basePay','jikgeup','gyojik','damim','bojik','specialEdu','silgwa','bogeon','gyeomim','yeongyang','wonro','meal','geunsokAdd','overtimeFix','overtimeExtra','daewoo','family','hazard','teukjik'];
        const gijunSodeuk = regularKeys.reduce((sum, k) => sum + (dec[k] || 0), 0);
        const rate = getRetireAllowanceRate(years); // 지급률표는 상단 CONFIG의 RETIRE_ALLOWANCE_RATE_TABLE 참고
        const serviceYearsCapped = Math.min(years, RETIRE_ALLOWANCE_CAP_YEARS);
        const retireAllowance = Math.floor(gijunSodeuk * serviceYearsCapped * rate);
        valueEl.style.fontSize = '12px';
        valueEl.innerHTML = `퇴직수당 약 ${retireAllowance.toLocaleString()}원 (재직 ${years}년, 지급률 ${(rate * 100).toFixed(2)}%, 기준소득월액 근사 ${gijunSodeuk.toLocaleString()}원) — 퇴직급여의 핵심인 퇴직연금(일시금)은 전체 재직기간 소득이력이 필요해 미포함. 실제 총 퇴직급여는 이보다 훨씬 큽니다. 정확한 금액은 공무원연금공단(1588-4321)에 문의하세요.` +
          `<div style="margin-top:4px; font-weight:700; color:#0369a1;">${formatRetirementTaxSummary(retireAllowance, years)}</div>`;
        const taxNonPublic = computeRetirementTax(retireAllowance, years);
        lastSeveranceCsvInfo = { title: '퇴직급여 안내(퇴직수당만 근사)', rows: [
          ['근속연수(년)', years], ['지급률(%)', (rate * 100).toFixed(2)], ['기준소득월액 근사(원)', gijunSodeuk],
          ['예상 퇴직수당(세전, 원)', retireAllowance], ['퇴직소득세+지방소득세(원)', taxNonPublic.totalTax], ['세후 실수령 퇴직수당(원)', taxNonPublic.netAmount]
        ] };
        return;
      }
      labelEl.textContent = '💰 정밀 산정 퇴직금 (직전 3개월 평균임금 기준)';
      const years = getPureWorkYears('workYears'); // 「근로기준법」상 퇴직금은 현 직장 계속근로기간 기준 — 군필 가산 제외
      if (years < 1) {
        valueEl.style.fontSize = '12px';
        valueEl.textContent = '근속 1년 미만 — 「근로기준법」상 퇴직금 법정 지급의무 없음';
        lastSeveranceCsvInfo = { title: '정밀 산정 퇴직금(직전 3개월 평균임금 기준)', rows: [['근속연수(년)', years], ['안내', '근속 1년 미만 — 「근로기준법」상 퇴직금 법정 지급의무 없음']] };
        return;
      }
      // 평균임금 = [직전 3개월(10~12월) 매월 고정 지급분 합 + 연간 비월정기 지급분(상여금·명절휴가비·연차수당)의 3/12] ÷ 3개월 총일수
      const oct = monthsData[9], nov = monthsData[10], dec = monthsData[11];
      const fixedKeys = ['basePay','geunsok','meal','family','hazard','license','jagyeok','sikSaeng','teukSu','teukbyul','gongdong','teukSuUpmu','gasSafety','remoteArea','adjeokjeong'];
      const fixed3 = fixedKeys.reduce((sum, k) => sum + (oct[k]||0) + (nov[k]||0) + (dec[k]||0), 0);
      const irregular3 = (PUBLIC_BONUS_HOLIDAY.bonusAnnual + PUBLIC_BONUS_HOLIDAY.holidayAnnual) * 3 / 12 + (dec.yeonchaSudang || 0) * 3 / 12;
      const refYear = new Date().getFullYear();
      const total3MonthsDays = daysInMonthOf(refYear, oct.m) + daysInMonthOf(refYear, nov.m) + daysInMonthOf(refYear, dec.m); // 직전 3개월(표시 순서 기준) 실제 일수 합 — 학사연도 모드에서는 12·1·2월이 됨
      const avgDailyWage = (fixed3 + irregular3) / total3MonthsDays;
      const serviceDays = years * 365; // 재직일수 근사(정확한 입사일이 없어 근속연수×365로 근사)
      const preciseSeverance = Math.floor(avgDailyWage * 30 * (serviceDays / 365));
      valueEl.style.fontSize = '17px';
      valueEl.innerHTML = preciseSeverance.toLocaleString() + ' 원' +
        `<div style="font-size:11.5px; color:#64748b; font-weight:500; margin-top:4px; line-height:1.4;">${formatRetirementTaxSummary(preciseSeverance, years)}</div>`;
      const taxPublic = computeRetirementTax(preciseSeverance, years);
      lastSeveranceCsvInfo = { title: '정밀 산정 퇴직금(직전 3개월 평균임금 기준)', rows: [
        ['근속연수(년)', years], ['예상 퇴직금(세전, 원)', preciseSeverance],
        ['퇴직소득세+지방소득세(원)', taxPublic.totalTax], ['세후 실수령 퇴직금(원)', taxPublic.netAmount]
      ] };
    }

    // ===== TAB 3: 퇴직급여(공무원연금·사학연금) 계산기 =====
    // 근거: 공무원연금법 제62조·시행령 제58조(퇴직수당 지급률표, updateSeveranceCard와 동일 로직 재사용)
    //   + 공무원연금공단 안내(퇴직연금 = 평균기준소득월액×재직기간별적용비율×재직연수, 2016년 이후 지급률 1.878%→2035년 1.7% 단계적 인하)
    // 사학연금은 2016년 공무원연금과 급여체계가 통합되어 동일 산식을 준용합니다.
    function computeRegularMonthlyIncomeStaffTeacher() {
      // "기준소득월액" 근사 = 현재 급여 시뮬레이터(Tab1)에서 체크된 정기적 급여 항목의 합
      // (성과상여금·명절휴가비·정근수당(반기)·시간외초과분 등 비정기 항목은 제외)
      const regularChkValPairs = [
        ['chkJikgeup','valJikgeup'], ['chkGyojik','valGyojik'], ['chkDamim','valDamim'], ['chkBojik','valBojik'],
        ['chkSpecialEdu','valSpecialEdu'], ['chkSilgwa','valSilgwa'], ['chkBogeon','valBogeon'], ['chkGyeomim','valGyeomim'],
        ['chkYeongyang','valYeongyang'], ['chkWonro','valWonro'], ['chkMeal','valMeal'], ['chkGeunsokAdd','valGeunsokAdd'],
        ['chkOvertimeFix','valOvertimeFix'], ['chkDaewoo','valDaewoo'], ['chkFamily','valFamily'], ['chkHazard','valHazard'], ['chkTeukjik','valTeukjik']
      ];
      let sum = parseInt(document.getElementById('valBasePay')?.value) || 0;
      regularChkValPairs.forEach(([chkId, valId]) => {
        const chk = document.getElementById(chkId);
        if (chk?.checked) sum += parseInt(document.getElementById(valId)?.value) || 0;
      });
      return sum;
    }

    function loadCurrentIncomeToPension() {
      const type = document.getElementById('empType').value;
      if (type === 'public') { alert('교육공무직은 이 계산기(공무원연금·사학연금 전용) 대상이 아닙니다.'); return; }
      // 입사일은 급여시뮬레이터(Tab1)의 값을 그대로 불러온다. 예상 퇴직일이 비어 있으면
      // "입사일 + 33년(재직기간 인정 상한)"을 기본값으로 채워 넣어(사용자가 자유롭게 앞뒤로 조정 가능) 재직연수를 계산한다.
      const hireDate = document.getElementById('hireDate')?.value;
      const pHireDateEl = document.getElementById('pHireDate');
      if (pHireDateEl && hireDate) pHireDateEl.value = hireDate;
      const pRetireDateEl = document.getElementById('pRetireDate');
      if (pRetireDateEl && !pRetireDateEl.value && hireDate) {
        const d = new Date(hireDate + 'T00:00:00');
        d.setFullYear(d.getFullYear() + 33);
        const pad = n => String(n).padStart(2, '0');
        pRetireDateEl.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      }
      updatePensionYearsFromDates();
      document.getElementById('pAvgIncome').value = computeRegularMonthlyIncomeStaffTeacher();
      calcPension();
    }

    // 사무직원 전용: 연도별 호봉(자동 매년 +1, 40호봉 상한)과 예상 진급일 이후의 새 직급을 반영해
    // 그 해의 봉급(getBasePay)·직급보조비(getJikgeupPay)를 다시 계산하고, 그 외 수당(가족수당 등 직급·호봉과
    // 무관한 고정 항목)은 현재 값을 그대로 유지한 채 물가상승률만 복리로 얹는다.
    function estimateStaffYearIncome(year, thisYear, rate, curGrade, curHobong, curBasePay, curJikgeup, otherFixed, promotionYear, promotionGrade) {
      const hobongAtYear = Math.min(Math.max(curHobong + (year - thisYear), 1), 40);
      const gradeAtYear = (promotionYear && year >= promotionYear) ? promotionGrade : curGrade;
      const basePay = getBasePay(gradeAtYear, hobongAtYear);
      const jikgeupPay = getJikgeupPay(gradeAtYear);
      const inflatedOther = otherFixed * Math.pow(1 + rate, year - thisYear);
      return basePay + jikgeupPay + inflatedOther;
    }

    // 현재 급여를 그대로 쓰는 대신, 재직기간 전체(입사~퇴직)에 걸쳐 매년 소득이 변한다고 가정해
    // "재직기간 전체 평균" 소득월액을 근사한다 — 현재 시점을 기준(0년)으로 그 이전 연도는 할인(과거라
    // 더 낮았을 것), 그 이후 연도는 할증(미래라 더 높을 것)해 연도별 소득을 추정한 뒤 평균.
    // 사무직원은 호봉승급(매년 자동)·예상 진급(입력 시)까지 봉급표 기준으로 반영하고, 그 외(교원 등)는
    // 물가상승률만으로 근사한다 — 교원은 호봉만 있고 진급 개념이 없어 봉급표 자동 반영의 실익이 적음.
    function loadInflationAdjustedIncomeToPension() {
      const type = document.getElementById('empType').value;
      if (type === 'public') { alert('교육공무직은 이 계산기(공무원연금·사학연금 전용) 대상이 아닙니다.'); return; }
      const hireDate = document.getElementById('hireDate')?.value;
      const pHireDateEl = document.getElementById('pHireDate');
      if (pHireDateEl && hireDate) pHireDateEl.value = hireDate;
      const pRetireDateEl = document.getElementById('pRetireDate');
      if (pRetireDateEl && !pRetireDateEl.value && hireDate) {
        const d = new Date(hireDate + 'T00:00:00');
        d.setFullYear(d.getFullYear() + 33);
        const pad = n => String(n).padStart(2, '0');
        pRetireDateEl.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      }
      updatePensionYearsFromDates();

      const rate = (parseFloat(document.getElementById('pInflationRate')?.value) || 0) / 100;
      const currentIncome = computeRegularMonthlyIncomeStaffTeacher();
      const hireYear = pHireDateEl?.value ? new Date(pHireDateEl.value + 'T00:00:00').getFullYear() : null;
      const retireYear = pRetireDateEl?.value ? new Date(pRetireDateEl.value + 'T00:00:00').getFullYear() : null;
      if (!currentIncome || !hireYear || !retireYear || retireYear < hireYear) {
        document.getElementById('pAvgIncome').value = currentIncome;
        calcPension();
        return;
      }
      const thisYear = new Date().getFullYear();
      let sum = 0, count = 0;

      if (type === 'staff') {
        const curGrade = document.getElementById('userGrade')?.value;
        const curHobong = parseInt(document.getElementById('userHobong')?.value) || 1;
        const curBasePay = getBasePay(curGrade, curHobong);
        const curJikgeup = getJikgeupPay(curGrade);
        const otherFixed = Math.max(currentIncome - curBasePay - curJikgeup, 0); // 가족수당 등 직급·호봉과 무관한 고정 항목
        const promoDateVal = document.getElementById('pPromotionDate')?.value;
        const promotionYear = promoDateVal ? new Date(promoDateVal + 'T00:00:00').getFullYear() : null;
        const promotionGrade = document.getElementById('pPromotionGrade')?.value;
        for (let y = hireYear; y <= retireYear; y++) {
          sum += estimateStaffYearIncome(y, thisYear, rate, curGrade, curHobong, curBasePay, curJikgeup, otherFixed, promotionYear, promotionGrade);
          count++;
        }
      } else {
        for (let y = hireYear; y <= retireYear; y++) {
          sum += currentIncome * Math.pow(1 + rate, y - thisYear);
          count++;
        }
      }

      document.getElementById('pAvgIncome').value = Math.round(sum / count);
      calcPension();
    }

    // Tab3에서 입사일·예상 퇴직일을 바꾸면 재직연수(#pServiceYears)를 자동 재계산.
    // Tab3(퇴직급여 계산기)는 전부 퇴직수당·퇴직연금·퇴직연금일시금 등 "실제 재직기간" 기준 계산만 다루므로,
    // 여기서는 공통 함수(updateWorkYearsFromDates)를 쓰지 않고 군필 가산을 아예 더하지 않는다
    // (표시값과 실제 계산값이 다르면 혼란스러우므로, #pServiceYears는 처음부터 순수 재직연수만 보여준다).
    function updatePensionYearsFromDates() {
      const hire = document.getElementById('pHireDate')?.value;
      const asOf = document.getElementById('pRetireDate')?.value;
      const years = calcYearsBetween(hire, asOf);
      const pureYears = years === null ? 0 : Math.round(years * 100) / 100;
      const el = document.getElementById('pServiceYears');
      if (el) { el.value = pureYears; el.dataset.pureYears = pureYears; }
      return pureYears;
    }
    function onPensionDateChange() {
      updatePensionYearsFromDates();
      calcPension();
    }

    function syncPensionNotice() {
      const type = document.getElementById('empType').value;
      const typeMap = { public: '교육공무직', teacher: '교원', staff: '사무직원' };
      document.getElementById('pEmpTypeLabel').innerText = typeMap[type];
      const isPublicType = type === 'public';
      document.getElementById('pensionPublicNotice').style.display = isPublicType ? 'block' : 'none';
      document.getElementById('pensionInputsWrap').style.display = isPublicType ? 'none' : 'block';
      // 진급(직급 상승) 예상 입력은 사무직원만 해당 — 교원은 진급 개념 없이 호봉만 오르고,
      // 교육공무직은 이 계산기 대상이 아님.
      document.getElementById('pPromotionWrap').style.display = (type === 'staff') ? 'flex' : 'none';
    }

    // ===== 3기간 분할 연금 산정 (공무원연금법 부칙 경과조치 근거) =====
    // 실제 공무원연금·사학연금은 재직기간을 3구간으로 나눠 각기 다른 산식을 적용한 뒤 "합산"합니다.
    // 1기간(~2009.12.31): 구법(2009년까지) 지급률표 — 재직 20년까지 매년 2.5%p씩 가산(20년=50%),
    //   20년 초과분은 매년 2%p씩 가산, 33년 재직 시 76%로 상한(근거: 1989·2009년 자료 공통 "재직 33년 최대 76%").
    //   기준액은 "평균보수월액"(2기간·3기간의 "평균기준소득월액"과 산정범위가 다소 다름)이나, 이 계산기는 편의상 동일한
    //   평균기준소득월액 입력값을 사용합니다.
    // 2기간(2010.1.1~2015.12.31): 평균기준소득월액 × 이행률 × 재직기간별 적용비율(1.9%, 고정) × 해당 구간 재직연수
    // 3기간(2016.1.1~): 평균기준소득월액 × 이행률 × 연도별 지급률(아래 getPensionRateForYear) 합산
    //   — 2016년 1.878%에서 2020년까지 매년 0.022%p, 2021~2025년 매년 0.01%p, 2026~2035년 매년 0.004%p씩
    //   단계적 인하되어 2035년 1.7%로 고정. (검증: 이 계산식의 2026년 값 1.736%가 별도 확인한
    //   "2026년 현재 지급률 1.736%"과 정확히 일치)
    // 이행률: 공무원연금법 시행령 부칙 제10조 ⑩ 별표(재직기간별 기준소득월액에 적용하는 비율) —
    //   2010년 이전 재직연수(종전기간)와 2010년 이후 재직연수(이후기간)의 조합으로 정해지는 보정계수(%).
    //   ihaengnyul-table.js에 전사해 lookupIhaengnyul()로 조회. getIhaengnyul() 참고.
    // ※ 소득재분배(개인 상대소득 구간별 조정, 2016년 이후분 중 1%p 상당)와, 기간별로 실제 소득이 달랐을 가능성은
    //   반영하지 못했습니다(전 구간 동일 평균기준소득월액으로 가정 — 물가상승률만 반영하는 별도 버튼 있음).
    function getPensionRateForYear(year) {
      if (year <= 2020) return 1.878 - 0.022 * (year - 2016);
      if (year <= 2025) return 1.790 - 0.01 * (year - 2020);
      if (year <= 2035) return 1.740 - 0.004 * (year - 2025);
      return 1.7;
    }

    // 구법(1기간, ~2009) 지급률표: 20년까지 2.5%p/년, 20년 초과 33년까지 2%p/년, 33년 이후 76% 고정
    function getOldPensionRate(years) {
      if (years <= 0) return 0;
      if (years <= 20) return 2.5 * years;
      return Math.min(50 + 2 * (years - 20), 76);
    }

    // 재직기간을 1기간(~2009)/2기간(2010~2015)/3기간(2016~)으로 분할.
    // retireYear가 주어지면(Tab3의 "예상 퇴직일" 연도) 그 해를 퇴직연도로 사용해 입사연도를 역산하고,
    // 없으면 기존처럼 "올해 퇴직 가정"(new Date().getFullYear())으로 근사한다.
    function splitServiceYearsByPeriod(totalYears, retireYear) {
      const thisYear = retireYear || new Date().getFullYear();
      const fullYears = Math.floor(totalYears);
      const fracYear = totalYears - fullYears;
      const hireYear = thisYear - fullYears + 1;
      let yearsIn1 = 0, yearsIn2 = 0, yearsIn3 = 0;
      for (let i = 0; i < fullYears; i++) {
        const y = hireYear + i;
        if (y <= 2009) yearsIn1 += 1;
        else if (y <= 2015) yearsIn2 += 1;
        else yearsIn3 += 1;
      }
      if (fracYear > 0) {
        const y = hireYear + fullYears;
        if (y <= 2009) yearsIn1 += fracYear;
        else if (y <= 2015) yearsIn2 += fracYear;
        else yearsIn3 += fracYear;
      }
      return { hireYear, yearsIn1, yearsIn2, yearsIn3 };
    }

    // 이행률(공무원연금법 시행령 부칙 제10조 ⑩, 재직기간별 기준소득월액에 적용하는 비율): 2010년 이전
    // 재직연수(종전기간)와 2010년 이후 재직연수(이후기간)의 조합으로 정해지는 보정계수(%) — 2·3기간
    // 연금액 산정 시 평균기준소득월액에 곱해 적용한다. 표에 없는 조합(극단적으로 긴 재직기간 등)이거나
    // 표 자체가 아직 로드되지 않은 경우엔 100%(보정 없음)로 근사한다.
    function getServiceCapYears() {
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
      if (beforeYears + afterYears > 33) afterYears = Math.max(33 - beforeYears, 0); // 33년 초과 재직자는 33년 비율(시행령 부칙<29181> 제10조⑩ 단서)
      const v = window.lookupIhaengnyul(beforeYears, afterYears);
      return v === null || v === undefined ? 100 : v;
    }

    // 3기간 각각의 연금월액을 계산해 합산 (반환값에 구간별 내역 포함)
    function computeMonthlyPensionByPeriod(avgIncome, totalYears, retireYear) {
      const { hireYear, yearsIn1, yearsIn2, yearsIn3 } = splitServiceYearsByPeriod(totalYears, retireYear);

      const rate1 = getOldPensionRate(yearsIn1);
      const pension1 = Math.floor(avgIncome * (rate1 / 100));

      // 2·3기간(2010년 이후)에만 이행률을 적용 — 종전기간(1기간)은 구법 산식을 그대로 씀
      const ihaengnyul = getIhaengnyul(yearsIn1, yearsIn2 + yearsIn3);
      const adjustedIncome = avgIncome * (ihaengnyul / 100);

      const pension2 = Math.floor(adjustedIncome * yearsIn2 * (1.9 / 100));

      const start3 = Math.max(hireYear, 2016);
      const fullYears3 = Math.floor(yearsIn3);
      const frac3 = yearsIn3 - fullYears3;
      let sumRate3 = 0;
      for (let i = 0; i < fullYears3; i++) sumRate3 += getPensionRateForYear(start3 + i);
      if (frac3 > 0) sumRate3 += getPensionRateForYear(start3 + fullYears3) * frac3;
      const pension3 = Math.floor(adjustedIncome * (sumRate3 / 100));

      return { hireYear, yearsIn1, yearsIn2, yearsIn3, rate1, sumRate3, ihaengnyul, pension1, pension2, pension3, total: pension1 + pension2 + pension3 };
    }

    // ===== 퇴직연금일시금 =====
    // 근거: 공무원연금공단 공식 자료 "퇴직급여 종류별 급여계산식"(geps.or.kr, 2026-09-08 확인).
    //   종전기간(1기간, ~2009.12.31): {보수월액현가액×총재직연수×150/100 + 보수월액현가액×총재직연수×5년초과재직연수/100} × 종전기간/총재직기간
    //   이후기간(2·3기간, 2010.1.1~): {기준소득월액×총재직연수×975/1000 + 기준소득월액×총재직연수×5년초과재직연수×65/10000} × 이후기간/총재직기간
    //   (2·3기간은 이 산식이 동일 — 퇴직연금일시금은 2016년 이후 구간을 따로 나누지 않는다)
    //   "보수월액현가액"·"기준소득월액"은 이 계산기의 평균기준소득월액 입력값(avgIncome)으로 동일하게 근사.
    //   기준일(2010.1.1)은 연 단위로만 근사(월 단위 세분화 생략).
    function computeLumpSumPension(avgIncome, totalYears, retireYear) {
      if (totalYears <= 0 || avgIncome <= 0) return { beforeYears: 0, afterYears: 0, lumpSum: 0 };
      const CUTOFF_YEAR = 2010; // 종전기간(~2009.12.31) / 이후기간(2010.1.1~) 경계, 연 단위 근사
      const thisYear = retireYear || new Date().getFullYear();
      const hireYear = thisYear - totalYears + 1;
      let beforeYears = Math.max(Math.min(CUTOFF_YEAR, hireYear + totalYears) - hireYear, 0);
      beforeYears = Math.min(beforeYears, totalYears);
      const afterYears = Math.max(totalYears - beforeYears, 0);
      const beforeRatio = beforeYears / totalYears;
      const afterRatio = afterYears / totalYears;
      const excessYears = Math.max(totalYears - 5, 0);

      const part1 = (avgIncome * totalYears * 1.5 + avgIncome * totalYears * (excessYears / 100)) * beforeRatio;
      const part2 = (avgIncome * totalYears * 0.975 + avgIncome * totalYears * excessYears * 0.0065) * afterRatio;

      return { beforeYears, afterYears, lumpSum: Math.floor(part1 + part2) };
    }

    // ===== 퇴직소득세 계산 (2026년 귀속, 국세청 「퇴직소득 세액계산 프로그램」 산식) =====
    // 근거: 사용자 제공 "2026년 귀속 퇴직소득 세액계산 프로그램(상반기용)"(소득세법 시행규칙 별지 제24호서식(2))의
    //   '퇴직소득원천징수영수증' 시트 수식을 그대로 반영. 시트에 입력된 예시(근속 19년, 퇴직급여 119,125,120원 →
    //   근속연수공제 37,500,000원 → 환산급여 51,552,707원 → 환산급여공제 34,131,624원 → 과세표준 17,421,083원 →
    //   산출세액 2,142,506원)로 원 단위까지 검산 완료.
    // ※ 이 프로그램은 퇴직일(귀속시기)이 2026.1.1.~2026.6.30.인 경우 기준이며, 하반기 이후는 세율표가 바뀔 수 있음.
    function getServiceYearsDeduction(taxYears, retirementAllowance) {
      let deduction;
      if (taxYears <= 5) deduction = taxYears * 1000000;
      else if (taxYears <= 10) deduction = (taxYears - 5) * 2000000 + 5000000;
      else if (taxYears <= 20) deduction = (taxYears - 10) * 2500000 + 15000000;
      else deduction = (taxYears - 20) * 3000000 + 40000000;
      return Math.min(deduction, retirementAllowance); // 근속연수공제는 퇴직소득을 초과할 수 없음
    }
    function getConvertedIncomeDeduction(convertedIncome) {
      if (convertedIncome <= 8000000) return convertedIncome;
      if (convertedIncome <= 70000000) return Math.floor((convertedIncome - 8000000) * 0.6 + 8000000);
      if (convertedIncome <= 100000000) return Math.floor((convertedIncome - 70000000) * 0.55 + 45200000);
      if (convertedIncome <= 300000000) return Math.floor((convertedIncome - 100000000) * 0.45 + 61700000);
      return Math.floor((convertedIncome - 300000000) * 0.35 + 151700000);
    }
    function getComprehensiveTaxRate(taxBase) {
      if (taxBase <= 14000000) return taxBase * 0.06;
      if (taxBase <= 50000000) return taxBase * 0.15 - 1260000;
      if (taxBase <= 88000000) return taxBase * 0.24 - 5760000;
      if (taxBase <= 150000000) return taxBase * 0.35 - 15440000;
      if (taxBase <= 300000000) return taxBase * 0.38 - 19940000;
      if (taxBase <= 500000000) return taxBase * 0.4 - 25940000;
      if (taxBase <= 1000000000) return taxBase * 0.42 - 35940000;
      return taxBase * 0.45 - 65940000;
    }
    function computeRetirementTax(retirementAllowance, years) {
      // 정산근속연수: 근속월수를 12로 나눠 1개월이라도 남으면 다음 해로 절상(원본 프로그램의 DATEDIF+절상 로직 근사)
      const taxYears = Math.max(Math.ceil(years), 1);
      const serviceDeduction = getServiceYearsDeduction(taxYears, retirementAllowance);
      const convertedIncome = Math.max(Math.floor((retirementAllowance - serviceDeduction) * 12 / taxYears), 0);
      const convertedDeduction = getConvertedIncomeDeduction(convertedIncome);
      const taxBase = Math.max(convertedIncome - convertedDeduction, 0);
      const convertedTax = Math.floor(getComprehensiveTaxRate(taxBase));
      const finalTax = Math.max(Math.floor(convertedTax / 12 * taxYears), 0);
      const localTax = Math.floor(finalTax / 10);
      const totalTax = finalTax + localTax;
      const netAmount = retirementAllowance - totalTax;
      return { taxYears, serviceDeduction, convertedIncome, convertedDeduction, taxBase, convertedTax, finalTax, localTax, totalTax, netAmount };
    }

    // 퇴직소득세 계산 결과를 한 줄 요약 문구로 변환 — 급여대장(Tab2) 퇴직금 카드·퇴직급여 계산기(Tab3) 카드 공용
    function formatRetirementTaxSummary(retirementAllowance, years) {
      if (!retirementAllowance || retirementAllowance <= 0) return '';
      const tax = computeRetirementTax(retirementAllowance, years);
      if (tax.totalTax <= 0) {
        return `퇴직소득세 0원 (근속연수공제가 커서 이 금액대에서는 세금이 발생하지 않는 근사치) → 세후 실수령 약 ${tax.netAmount.toLocaleString()}원`;
      }
      return `퇴직소득세(지방소득세 포함) 약 ${tax.totalTax.toLocaleString()}원 → 세후 실수령 약 ${tax.netAmount.toLocaleString()}원`;
    }

    function calcPension() {
      // 사학연금 군소급(탭1 공제 항목 체크박스)이 켜져 있으면, 군 복무기간을 재직연수에 소급 산입해
      // 이하 모든 계산(월연금·일시금·퇴직수당·세금)에 반영한다. 군 복무개월수는 탭1의 "군필" 체크박스에
      // 입력된 값을 그대로 재사용하므로, 군소급이 실제로 반영되려면 "군필"도 함께 체크돼 있어야 한다.
      const militaryRetroOn = document.getElementById('chkMilitaryRetroPension')?.checked ?? false;
      const militaryRetroYears = militaryRetroOn ? getMilitaryYears() : 0;
      const years = getPureWorkYears('pServiceYears') + militaryRetroYears; // 퇴직연금·퇴직수당·퇴직연금일시금 모두 실제 재직기간 기준 — 군필 가산 제외(단, 군소급 체크 시 예외)
      const avgIncome = parseInt(document.getElementById('pAvgIncome')?.value) || 0;
      const pensionEl = document.getElementById('pMonthlyPension');
      const lumpSumEl = document.getElementById('pLumpSumPension');
      const allowanceEl = document.getElementById('pRetireAllowance');
      const noteEl = document.getElementById('pensionEligibilityNote');
      const rateEl = document.getElementById('pAccrualRate');
      const taxEl = document.getElementById('pRetireTax');
      const netEl = document.getElementById('pRetireNet');
      const taxDetailEl = document.getElementById('pensionTaxDetail');
      const useLumpSumForTax = document.getElementById('chkLumpSumChoice')?.checked ?? false;

      // 재직기간 인정 상한 36년, 구간 분할(1·2·3기간 또는 2011.6.1 기준)에 공통으로 쓸 예상 퇴직연도
      const cappedYears = Math.min(years, getServiceCapYears());
      // 예상 퇴직일(#pRetireDate)이 입력되어 있으면 그 해를 퇴직연도로 사용해 구간을 분할(더 정확),
      // 비어 있으면 기존처럼 "올해 퇴직 가정"으로 근사
      const pRetireDateVal = document.getElementById('pRetireDate')?.value;
      const retireYear = pRetireDateVal ? new Date(pRetireDateVal + 'T00:00:00').getFullYear() : undefined;

      // 퇴직연금(월 연금액): 10년 이상 재직해야 매월연금 수급자격 발생, 미만이면 퇴직일시금 대상(별도 산식, 미지원)
      const p = computeMonthlyPensionByPeriod(avgIncome, cappedYears, retireYear);
      rateEl.value = `1기간(~2009) ${p.rate1.toFixed(2)}% · 이행률 ${p.ihaengnyul.toFixed(2)}%(2·3기간 기준소득월액에 적용) · 2기간(2010~15) 1.9%×${p.yearsIn2.toFixed(1)}년 · 3기간(2016~) 합산 ${p.sumRate3.toFixed(2)}%`;
      if (years < 10) {
        pensionEl.style.fontSize = '13px';
        pensionEl.textContent = '재직 10년 미만 — 매월연금 수급자격 없음(대신 퇴직일시금 대상, 별도 산식이라 본 계산기 미지원)';
      } else {
        pensionEl.style.fontSize = '17px';
        pensionEl.textContent = p.total.toLocaleString() + ' 원 (매월, 수급개시연령부터 종신 수령 가정)';
      }
      noteEl.innerHTML = `입력 기준: 재직 ${years}년(${p.hireYear}년 입사 가정, 평균기준소득월액 근사 ${avgIncome.toLocaleString()}원)<br>` +
        `구간별 내역 — 1기간(~2009, ${p.yearsIn1.toFixed(1)}년): ${p.pension1.toLocaleString()}원 · ` +
        `2기간(2010~2015, ${p.yearsIn2.toFixed(1)}년): ${p.pension2.toLocaleString()}원 · ` +
        `3기간(2016~, ${p.yearsIn3.toFixed(1)}년): ${p.pension3.toLocaleString()}원 → 합산 ${p.total.toLocaleString()}원`;

      // 퇴직연금일시금(근사): 매월연금 대신 일시금으로 받을 경우 — 10년 이상 재직자만 대상(퇴직연금과 동일 자격조건)
      const lump = computeLumpSumPension(avgIncome, cappedYears, retireYear);
      if (lumpSumEl) {
        if (years < 10) {
          lumpSumEl.style.fontSize = '13px';
          lumpSumEl.textContent = '재직 10년 미만 — 대상 아님(퇴직일시금 별도 산식, 본 계산기 미지원)';
        } else {
          lumpSumEl.style.fontSize = '17px';
          lumpSumEl.textContent = lump.lumpSum.toLocaleString() + ' 원';
        }
      }

      // 퇴직수당(updateSeveranceCard와 동일한 재직기간별 지급률표 재사용)
      if (years < 1) {
        allowanceEl.style.fontSize = '13px';
        allowanceEl.textContent = '재직 1년 미만 — 지급대상 아님';
        if (taxEl) { taxEl.style.fontSize = '13px'; taxEl.textContent = '-'; }
        if (netEl) { netEl.style.fontSize = '13px'; netEl.textContent = '-'; }
        if (taxDetailEl) taxDetailEl.innerHTML = '';
      } else {
        const retireRate = getRetireAllowanceRate(years); // 지급률표는 상단 CONFIG의 RETIRE_ALLOWANCE_RATE_TABLE 참고
        const retireAllowance = Math.floor(avgIncome * Math.min(years, RETIRE_ALLOWANCE_CAP_YEARS) * retireRate);
        allowanceEl.style.fontSize = '17px';
        allowanceEl.textContent = retireAllowance.toLocaleString() + ' 원';

        // 매월연금 대신 퇴직연금일시금을 선택할 예정이면(체크박스), 실제 과세와 동일하게 [퇴직수당+퇴직연금일시금] 합산액을 과세표준으로 사용
        const useLump = useLumpSumForTax && years >= 10;
        const lr = getLumpTaxableRatio();
        const lumpTaxable = useLump ? Math.floor(lump.lumpSum * lr.ratio) : 0;
        const taxBaseAmount = useLump ? retireAllowance + lumpTaxable : retireAllowance;
        const tax = computeRetirementTax(taxBaseAmount, years);
        if (taxEl) { taxEl.style.fontSize = '17px'; taxEl.textContent = tax.totalTax.toLocaleString() + ' 원'; }
        if (netEl) { netEl.style.fontSize = '17px'; netEl.textContent = tax.netAmount.toLocaleString() + ' 원'; }
        if (taxDetailEl) {
          const baseLine = useLump
            ? `과세대상 퇴직급여 = 퇴직수당(${retireAllowance.toLocaleString()}원) + 퇴직연금일시금 중 과세분(${lump.lumpSum.toLocaleString()}원${lr.ratio < 1 ? ` × 2002년 이후 ${Math.round(lr.after)}개월 ÷ 전체 ${Math.round(lr.total)}개월` : ''} = ${lumpTaxable.toLocaleString()}원) = ${taxBaseAmount.toLocaleString()}원<br>`
            : '';
          taxDetailEl.innerHTML = baseLine +
            `정산근속연수 ${tax.taxYears}년 · 근속연수공제 ${tax.serviceDeduction.toLocaleString()}원 · ` +
            `환산급여 ${tax.convertedIncome.toLocaleString()}원 · 환산급여공제 ${tax.convertedDeduction.toLocaleString()}원 · ` +
            `과세표준 ${tax.taxBase.toLocaleString()}원<br>` +
            `퇴직소득세 ${tax.finalTax.toLocaleString()}원 + 지방소득세 ${tax.localTax.toLocaleString()}원 = 세금 합계 ${tax.totalTax.toLocaleString()}원`;
        }
      }
    }

    // 앱 실행
    document.getElementById('valSikdae').value = allowanceDefaults.sikdaeDeduction;
    initHobongOptions();
    initYearlyHobongOptions();
    initMonthPromoteOptions('yPromoteMonth', '승급 없음', '승급', 9);
    initMonthPromoteOptions('yGeunsokPromoteMonth', '재산정 없음(연중 고정)', '재산정', 3);
    populateJobTitles();
    // 근속연수 산정 기준일(Tab1) 기본값: 기준일 = 오늘, 입사일 = 오늘로부터 3년 전(기존 근속연수 기본값 "3년"과 동일하게 맞춤)
    (function initDefaultTenureDates() {
      const todayStr = todayISO();
      document.getElementById('tenureAsOfDate').value = todayStr;
      const defaultHire = new Date();
      defaultHire.setFullYear(defaultHire.getFullYear() - 3);
      const pad = n => String(n).padStart(2, '0');
      document.getElementById('hireDate').value = `${defaultHire.getFullYear()}-${pad(defaultHire.getMonth() + 1)}-${pad(defaultHire.getDate())}`;
      updateWorkYearsFromDates('hireDate', 'tenureAsOfDate', 'workYears');
    })();
    renderTenureExclusionList();
    renderAllowanceList();
    calculate();
    syncPensionNotice();
    loadCurrentIncomeToPension();
  
window.TKPAYF={addCustomDeduct:addCustomDeduct,addTenureExclusion:addTenureExclusion,calcPension:calcPension,calcYearly:calcYearly,calculate:calculate,exportYearlyCsv:exportYearlyCsv,loadCurrentIncomeToPension:loadCurrentIncomeToPension,loadInflationAdjustedIncomeToPension:loadInflationAdjustedIncomeToPension,onMilitaryMonthsChange:onMilitaryMonthsChange,onPensionDateChange:onPensionDateChange,onRuleChange:onRuleChange,onWorkYearsDateChange:onWorkYearsDateChange,removeCustomDeduct:removeCustomDeduct,removeTenureExclusion:removeTenureExclusion,sanitizeDateInput:sanitizeDateInput,selectEmpType:selectEmpType,switchTab:switchTab,syncJobTitleFromYearly:syncJobTitleFromYearly,syncTenureDatesFromYearly:syncTenureDatesFromYearly,toggleAdvancedTenure:toggleAdvancedTenure,toggleBosuWolaek:toggleBosuWolaek,toggleMidEntry:toggleMidEntry,toggleMilitary:toggleMilitary,toggleRetireScheduled:toggleRetireScheduled,updateTenureExclusion:updateTenureExclusion};
}
function build(root){
  if(!document.getElementById('cv-css')&&window.TKCV&&window.TKCV.CSS){ var cs=document.createElement('style'); cs.id='cv-css'; cs.textContent=window.TKCV.CSS; document.head.appendChild(cs); }   /* 도구 공통 꾸밈(수의·입찰 도구가 들고 있음) */
  if(!document.getElementById('tkpaycss')){ var st=document.createElement('style'); st.id='tkpaycss'; st.textContent=CSS; document.head.appendChild(st); }
  root.textContent=''; var app=document.createElement('div'); app.className='cv tkpay'; app.innerHTML=HTML; root.appendChild(app);
  engine();
  app.querySelectorAll('.tkp-tabs .tab-button').forEach(function(b){ b.onclick=function(){ window.TKPAYF.switchTab(b.dataset.tab,b); }; });
}
window.TKNATIVE=window.TKNATIVE||{}; window.TKNATIVE.pay=build;
})();
