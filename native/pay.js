/* ======================================================================
   급여 시뮬레이터 — 학교급여시뮬레이터(payroll-simulator-app) 계산 3탭을 도구로
   계산 코드는 원본 그대로(src/pay/app.js), 화면만 새로(parts/pay_markup.html·pay.css). make_pay.py로 만듦
   ====================================================================== */
(function(){
var CSS="/* 급여 시뮬레이터 꾸밈 — 모두 .tkpay 안에서만(체크리스트 화면의 같은 이름 클래스에 번지지 않게) */\n.tkpay{--primary:var(--accent);--primary-soft:var(--accent-soft);--tkp-r:12px}\n.tkpay .tkp-tabs{display:flex;gap:4px;background:var(--surface-3);border-radius:10px;padding:4px;margin:12px 0 16px;width:max-content;max-width:100%;overflow-x:auto}\n.tkpay .tab-button{font:inherit;font-size:14px;font-weight:600;border:0;background:none;color:var(--ink-2);padding:8px 16px;border-radius:7px;cursor:pointer;white-space:nowrap}\n.tkpay .tab-button:hover{color:var(--ink)}\n.tkpay .tab-button.active{background:var(--surface);color:var(--accent-ink);box-shadow:0 1px 3px rgba(20,30,50,.12)}\n.tkpay .tab-content{display:none}\n.tkpay .tab-content.active{display:block;animation:tkpin .22s ease}\n@keyframes tkpin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@media (prefers-reduced-motion:reduce){.tkpay .tab-content.active{animation:none}}\n\n.tkpay .tkp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(340px,440px);gap:18px;align-items:start}\n.tkpay .tkp-out{position:sticky;top:calc(var(--hdr,0px) + 14px)}\n.tkpay .tkp-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:0 14px;align-items:start}\n.tkpay .cv-q{margin:0 0 12px}\n.tkpay .cv-q h4{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.tkpay .cv-q h4 small{font-size:12.5px;font-weight:400;color:var(--muted)}\n.tkpay .status-badge{font-size:12px;font-weight:700;background:var(--accent-soft);color:var(--accent-ink);padding:2px 10px;border-radius:999px}\n.tkpay .tkp-add{margin-left:auto;font-size:12.5px;padding:4px 10px}\n.tkpay .tkp-hint{font-size:12.5px;color:var(--muted);line-height:1.55;margin:6px 0 0}\n.tkpay .tkp-lead{font-size:13.5px;color:var(--ink-2);margin:0 0 12px}\n.tkpay .tkp-h{font-size:15px;font-weight:700;margin:20px 0 8px}\n\n.tkpay .job-type-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:4px 0 6px}\n.tkpay .job-type-btn{font:inherit;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:var(--surface-2);padding:10px 13px;cursor:pointer;color:var(--ink)}\n.tkpay .job-type-btn b{display:block;font-size:15px}\n.tkpay .job-type-btn small{display:block;color:var(--muted);font-size:12px;line-height:1.4;margin-top:2px}\n.tkpay .job-type-btn:hover{border-color:var(--accent-line)}\n.tkpay .job-type-btn.active{border-color:var(--accent);background:var(--accent-soft)}\n\n.tkpay .form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}\n.tkpay .form-group{margin:10px 0 0;min-width:0}\n.tkpay .form-group>label,.tkpay .form-group label[for]{display:block;font-size:13px;font-weight:600;color:var(--ink-2);margin:0 0 5px}\n.tkpay .form-control{font:inherit;font-size:14px;width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--line-strong);border-radius:9px;background:var(--surface);color:var(--ink)}\n.tkpay .form-control:focus,.tkpay .allowance-input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}\n.tkpay .form-control:disabled{opacity:.6}\n.tkpay .tkp-ro,.tkpay .form-control[readonly]{background:var(--surface-3);color:var(--ink-2)}\n.tkpay .tkp-narrow{width:110px}\n.tkpay .tkp-dates{display:flex;gap:6px;align-items:center}\n.tkpay .tkp-dates .form-control{flex:1;min-width:0}\n.tkpay .tkp-dates span{color:var(--muted)}\n.tkpay .tkp-inl{display:flex;gap:8px;flex-wrap:wrap}\n.tkpay .tkp-inl .form-control{flex:1;min-width:140px}\n.tkpay .tkp-chk{display:flex!important;gap:7px;align-items:flex-start;font-size:13px!important;font-weight:400!important;color:var(--ink-2);margin:8px 0 0!important;line-height:1.45;cursor:pointer}\n.tkpay .tkp-chk input{margin-top:2px;flex:none}\n.tkpay .tkp-primary{background:var(--accent);color:#fff;border-color:var(--accent);margin-top:10px}\n.tkpay .tkp-sum{font-size:12.5px;color:var(--accent-ink);font-weight:600;margin-top:8px}\n.tkpay .tkp-warn{background:var(--warn-bg);color:var(--warn);border-radius:var(--tkp-r);padding:12px 14px;font-size:13.5px;margin:0 0 12px}\n\n.tkpay .allowance-group{display:grid;gap:2px}\n.tkpay .allowance-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:7px 2px;border-bottom:1px solid var(--line)}\n.tkpay .allowance-group>.allowance-row:last-child{border-bottom:0}\n.tkpay .allowance-label{flex:1 1 200px;min-width:0;display:flex;gap:7px;align-items:flex-start;font-size:13.5px;color:var(--ink);line-height:1.45;cursor:pointer}\n.tkpay .allowance-label input{margin-top:3px;flex:none}\n.tkpay .allowance-input-wrap{display:flex;align-items:center;gap:4px;font-size:13px;color:var(--muted);flex:none}\n.tkpay .allowance-input{font:inherit;font-size:14px;width:120px;text-align:right;padding:6px 8px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--ink)}\n.tkpay .allowance-input[readonly]{background:var(--surface-3)}\n.tkpay .family-box{margin:4px 0 0 22px;padding:9px 11px;background:var(--accent-soft);border-radius:9px;font-size:12.5px;display:flex;flex-direction:column;gap:6px;flex-basis:100%}\n.tkpay .custom-deduct-row{display:flex;gap:6px;align-items:center;padding:6px 0}\n.tkpay .custom-deduct-row input{font:inherit;font-size:13.5px;padding:6px 8px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);color:var(--ink)}\n\n.tkpay .stub-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;border-top:4px solid var(--accent)}\n.tkpay .stub-title{font-size:17px;font-weight:800;letter-spacing:.02em}\n.tkpay .stub-info-grid{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:var(--muted);margin:6px 0 0}\n.tkpay .stub-info-grid span{color:var(--ink);font-weight:600;margin-left:4px}\n.tkpay .net-pay-card{display:flex;align-items:baseline;justify-content:space-between;gap:10px;background:var(--accent-soft);border-radius:12px;padding:12px 14px;margin:12px 0}\n.tkpay .net-pay-card span{font-size:13px;font-weight:700;color:var(--accent-ink)}\n.tkpay .net-pay-card .value{font-size:24px;font-weight:800;color:var(--accent-ink)}\n.tkpay .tables-container{display:grid;gap:10px}\n.tkpay .stub-table{border:1px solid var(--line);border-radius:10px;overflow:hidden}\n.tkpay .stub-table table{width:100%;border-collapse:collapse;font-size:13px}\n.tkpay .stub-table th{background:var(--surface-3);color:var(--ink-2);font-weight:700;text-align:left;padding:7px 10px}\n.tkpay .stub-table td{padding:6px 10px;border-top:1px solid var(--line)}\n.tkpay .stub-table td.amount{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}\n.tkpay .stub-table tr.total-row{background:var(--surface-2);font-weight:700}\n\n.tkpay .tkp-result{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin:4px 0 12px}\n.tkpay .tkp-rh{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}\n.tkpay .tkp-rh h4{font-size:16px;font-weight:700;margin:0}\n.tkpay .tkp-rh h4 small{font-size:12.5px;font-weight:400;color:var(--muted)}\n.tkpay .severance-card{background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px}\n.tkpay .severance-card .label{font-size:12.5px;color:var(--muted);font-weight:600}\n.tkpay .severance-card .value{font-size:19px;font-weight:800;color:var(--ink);line-height:1.4;margin-top:2px;font-variant-numeric:tabular-nums}\n.tkpay .tkp-sev{margin:12px 0}\n.tkpay .tkp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0}\n.tkpay .horizontal-payroll-wrapper{overflow-x:auto;border:1px solid var(--line);border-radius:10px}\n.tkpay .horizontal-payroll-table{width:100%;border-collapse:collapse;font-size:12.5px;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}\n.tkpay .horizontal-payroll-table th,.tkpay .horizontal-payroll-table td{padding:7px 10px;border:1px solid var(--line)}\n.tkpay .horizontal-payroll-table th{background:var(--surface-3);color:var(--ink-2);font-weight:700;text-align:center;position:sticky;top:0}\n.tkpay .horizontal-payroll-table td.item-header{text-align:left;font-weight:700;background:var(--surface-2);position:sticky;left:0}\n.tkpay .horizontal-payroll-table tr.highlight-row{background:var(--accent-soft);font-weight:700}\n.tkpay .horizontal-payroll-table tr.total-row{background:var(--surface-3);font-weight:800}\n.tkpay .tkp-lim{margin-top:16px;border-top:1px solid var(--line);padding-top:10px;font-size:13px;color:var(--ink-2);line-height:1.6}\n.tkpay .tkp-lim summary{cursor:pointer;font-weight:700;color:var(--warn)}\n.tkpay .tkp-lim p{margin:8px 0 0}\n\n@media (max-width:1100px){ .tkpay .tkp-grid{grid-template-columns:1fr} .tkpay .tkp-out{position:static;order:-1} }\n@media (max-width:560px){ .tkpay .tkp-tabs{width:100%;box-sizing:border-box} .tkpay .tab-button{flex:1;padding:8px 4px;font-size:13.5px} .tkpay .tkp-dates{flex-wrap:wrap} .tkpay .allowance-input{width:100px} .tkpay .net-pay-card .value{font-size:20px} }\n";
var HTML="<!-- 급여 시뮬레이터 화면(도구 모음 방식). 원본 입력 칸의 id·name·value·이벤트는 그대로 두고 짜임과 문구만 바꿈.\n     on*=\"함수(\" 는 make_pay.py가 on*=\"TKPAYF.함수(\" 로 바꾼다. -->\n<div class=\"cv-hero\">\n  <div>\n    <p>사무직원·교원·교육공무직의 한 달 급여명세, 1년 급여대장, 퇴직급여를 미리 계산해요. 세 화면은 입력값을 서로 이어 받아요.</p>\n  </div>\n</div>\n<div class=\"tkp-tabs\" role=\"tablist\">\n  <button type=\"button\" class=\"tab-button active\" data-tab=\"monthlyTab\" role=\"tab\">한 달 급여명세</button>\n  <button type=\"button\" class=\"tab-button\" data-tab=\"yearlyTab\" role=\"tab\">1년 급여대장</button>\n  <button type=\"button\" class=\"tab-button\" data-tab=\"pensionTab\" role=\"tab\">퇴직급여</button>\n</div>\n\n<!-- 한 달 급여명세 -->\n<div id=\"monthlyTab\" class=\"tab-content active\">\n  <div class=\"tkp-grid\">\n    <div class=\"tkp-in\">\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">1</span>누구의 급여인가요? <span class=\"status-badge\" id=\"badgeDisplay\">사무직원</span></h4>\n        <input type=\"hidden\" id=\"empType\" value=\"staff\">\n        <div class=\"job-type-tabs\">\n          <button type=\"button\" class=\"job-type-btn active\" data-type=\"staff\" onclick=\"TKPAYF.selectEmpType('staff')\"><b>사무직원</b><small>일반직 봉급표 9~5급 · 사학연금</small></button>\n          <button type=\"button\" class=\"job-type-btn\" data-type=\"teacher\" onclick=\"TKPAYF.selectEmpType('teacher')\"><b>교원</b><small>교원 봉급표 1~40호봉 · 사학연금</small></button>\n          <button type=\"button\" class=\"job-type-btn\" data-type=\"public\" onclick=\"TKPAYF.selectEmpType('public')\"><b>교육공무직</b><small>직종별 기본급 · 국민연금</small></button>\n        </div>\n        <div id=\"jobTitleSection\" class=\"form-group\" style=\"display:none;\">\n          <label for=\"jobTitle\">세부 직종</label>\n          <select id=\"jobTitle\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\"></select>\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">2</span>직급·호봉과 근속</h4>\n        <div id=\"hobongSection\" class=\"form-row\">\n          <div class=\"form-group\" id=\"gradeGroup\">\n            <label for=\"userGrade\">직급</label>\n            <select id=\"userGrade\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\">\n              <option value=\"9\" selected>9급 (서기보)</option>\n              <option value=\"8\">8급 (서기)</option>\n              <option value=\"7\">7급 (주무관)</option>\n              <option value=\"6\">6급 (주사보)</option>\n              <option value=\"5\">5급 (주사)</option>\n            </select>\n          </div>\n          <div class=\"form-group\" id=\"hobongGroup\">\n            <label for=\"userHobong\">호봉</label>\n            <select id=\"userHobong\" class=\"form-control\" onchange=\"TKPAYF.onRuleChange()\"></select>\n          </div>\n        </div>\n        <div class=\"form-group\">\n          <label>입사일 ~ 근속연수 기준일</label>\n          <div class=\"tkp-dates\">\n            <input type=\"date\" id=\"hireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onWorkYearsDateChange()\">\n            <span>~</span>\n            <input type=\"date\" id=\"tenureAsOfDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onWorkYearsDateChange()\" disabled>\n          </div>\n          <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkRetireScheduled\" onchange=\"TKPAYF.toggleRetireScheduled('tab1')\"> 퇴사 예정이거나 계약 종료일이 정해졌어요 (체크하면 기준일을 직접 넣어요. 안 하면 오늘 기준)</label>\n        </div>\n        <div class=\"allowance-row\">\n          <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkMilitary\" onchange=\"TKPAYF.toggleMilitary('tab1')\"> 군 복무 경력 가산</label>\n          <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"militaryMonths\" class=\"allowance-input\" value=\"24\" min=\"0\" step=\"1\" oninput=\"TKPAYF.onMilitaryMonthsChange('tab1')\" disabled> 개월</div>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"workYears\">근속연수 (년, 자동 계산)</label>\n          <input type=\"number\" id=\"workYears\" class=\"form-control tkp-ro\" value=\"3\" readonly>\n          <p class=\"tkp-hint\">호봉·정근수당 등에 써요. 군 경력 가산을 켜면 함께 더해요. 퇴직금·퇴직급여에는 군 경력 가산을 넣지 않아요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkBosuWolaek\" onchange=\"TKPAYF.toggleBosuWolaek()\"> 4대보험 보수월액을 직접 넣어요 (안 하면 그달 급여 총액으로 계산)</label>\n          <input type=\"number\" id=\"valBosuWolaek\" class=\"form-control\" value=\"0\" min=\"0\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\" disabled placeholder=\"보수월액(원)\">\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">3</span>받는 수당</h4>\n        <p class=\"tkp-hint\">체크한 수당만 급여명세에 들어가요. 금액은 직접 고쳐 쓸 수 있어요.</p>\n        <div class=\"allowance-group\" id=\"allowanceContainer\"></div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">4</span>공제 <button type=\"button\" class=\"btn tkp-add\" onclick=\"TKPAYF.addCustomDeduct()\">+ 공제 항목 추가</button></h4>\n        <div class=\"allowance-group\">\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkGongjehoe\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 교직원공제회비</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valGongjehoe\" class=\"allowance-input\" value=\"0\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 원</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkSikdae\" checked onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 식대 공제</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valSikdae\" class=\"allowance-input\" value=\"78600\" oninput=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 원</div>\n          </div>\n          <div class=\"allowance-row\">\n            <label class=\"allowance-label\"><input type=\"checkbox\" id=\"chkMilitaryRetroPension\" onchange=\"TKPAYF.calculate(); TKPAYF.calcYearly();\"> 사학연금 군 복무기간 소급 (2번의 군 경력 개월 수를 씀)</label>\n            <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"valMilitaryRetroPension\" class=\"allowance-input\" value=\"0\" readonly> 원</div>\n          </div>\n          <div id=\"customDeductContainer\"></div>\n        </div>\n      </section>\n    </div>\n\n    <aside class=\"tkp-out\">\n      <div class=\"stub-card\">\n        <div class=\"stub-header\">\n          <div class=\"stub-title\">급여 지급 내역서</div>\n          <div class=\"stub-info-grid\">\n            <div>신분 <span id=\"stubEmpTypeText\">사무직원 (사학연금)</span></div>\n            <div>직급·호봉·직종 <span id=\"stubGradeHobong\">9급 10호봉</span></div>\n          </div>\n        </div>\n        <div class=\"net-pay-card\">\n          <span>예상 실수령액</span>\n          <div class=\"value\" id=\"netPay\">0 원</div>\n        </div>\n        <div class=\"tables-container\">\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">지급</th></tr></thead><tbody id=\"payList\"></tbody></table></div>\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">세금</th></tr></thead><tbody id=\"taxList\"></tbody></table></div>\n          <div class=\"stub-table\"><table><thead><tr><th colspan=\"2\">공제</th></tr></thead><tbody id=\"deductList\"></tbody></table></div>\n        </div>\n      </div>\n    </aside>\n  </div>\n</div>\n\n<!-- 1년 급여대장 -->\n<div id=\"yearlyTab\" class=\"tab-content\">\n  <p class=\"tkp-hint tkp-lead\">한 달 급여명세의 신분·호봉·수당·공제를 그대로 받아 1월~12월로 펼쳐요. 여기서 바꾼 값도 한 달 급여명세에 이어져요.</p>\n  <div class=\"tkp-cols\">\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">1</span>신분과 호봉</h4>\n      <div class=\"job-type-tabs\">\n        <button type=\"button\" class=\"job-type-btn active\" data-type=\"staff\" onclick=\"TKPAYF.selectEmpType('staff')\"><b>사무직원</b></button>\n        <button type=\"button\" class=\"job-type-btn\" data-type=\"teacher\" onclick=\"TKPAYF.selectEmpType('teacher')\"><b>교원</b></button>\n        <button type=\"button\" class=\"job-type-btn\" data-type=\"public\" onclick=\"TKPAYF.selectEmpType('public')\"><b>교육공무직</b></button>\n      </div>\n      <div class=\"form-group\" id=\"yJobTitleGroup\" style=\"display:none;\">\n        <label>세부 직종</label>\n        <select id=\"yJobTitle\" class=\"form-control\" onchange=\"TKPAYF.syncJobTitleFromYearly()\"></select>\n      </div>\n      <div class=\"form-row\">\n        <div class=\"form-group\" id=\"yHobongGroup\">\n          <label>1월 기준 호봉</label>\n          <select id=\"yStartHobong\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n        </div>\n        <div class=\"form-group\" id=\"yPromoteGroup\">\n          <label>승급월</label>\n          <select id=\"yPromoteMonth\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n        </div>\n        <div class=\"form-group\" id=\"yGeunsokPromoteGroup\" style=\"display:none;\">\n          <label>근속수당 재산정월</label>\n          <select id=\"yGeunsokPromoteMonth\" class=\"form-control\" onchange=\"TKPAYF.calcYearly()\"></select>\n          <p class=\"tkp-hint\">교육공무직은 호봉 대신 근속 1년마다 근속수당이 오르는 방식이에요. 보통 3월(회계연도 시작)에 다시 매겨요.</p>\n        </div>\n        <div class=\"form-group\" id=\"yLeaveGroup\">\n          <label id=\"yLeaveLabel\">미사용 연가일수 (12월 정산, 20일 상한)</label>\n          <input type=\"number\" id=\"unusedLeaveDays\" class=\"form-control\" value=\"5\" min=\"0\" max=\"20\" oninput=\"TKPAYF.calcYearly()\">\n        </div>\n      </div>\n    </section>\n\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">2</span>근속</h4>\n      <div class=\"form-group\">\n        <label>입사일 ~ 근속연수 기준일</label>\n        <div class=\"tkp-dates\">\n          <input type=\"date\" id=\"yHireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.syncTenureDatesFromYearly()\">\n          <span>~</span>\n          <input type=\"date\" id=\"yTenureAsOfDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.syncTenureDatesFromYearly()\" disabled>\n        </div>\n        <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"yChkRetireScheduled\" onchange=\"TKPAYF.toggleRetireScheduled('tab2')\"> 퇴사 예정이거나 계약 종료일이 정해졌어요</label>\n      </div>\n      <div class=\"allowance-row\">\n        <label class=\"allowance-label\"><input type=\"checkbox\" id=\"yChkMilitary\" onchange=\"TKPAYF.toggleMilitary('tab2')\"> 군 복무 경력 가산</label>\n        <div class=\"allowance-input-wrap\"><input type=\"number\" id=\"yMilitaryMonths\" class=\"allowance-input\" value=\"24\" min=\"0\" step=\"1\" oninput=\"TKPAYF.onMilitaryMonthsChange('tab2')\" disabled> 개월</div>\n      </div>\n      <div class=\"form-group\">\n        <label for=\"yWorkYears\">근속연수 (년, 자동 계산)</label>\n        <input type=\"number\" id=\"yWorkYears\" class=\"form-control tkp-ro\" value=\"3\" readonly>\n      </div>\n    </section>\n\n    <section class=\"cv-q\">\n      <h4><span class=\"qn\">3</span>보는 방식</h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkSchoolYear\" checked onchange=\"TKPAYF.calcYearly()\"> 학사연도(3월~다음 해 2월) 순서로 보기</label>\n      <p class=\"tkp-hint\">끄면 1월~12월 순서예요. 계산 결과는 같고 칸 순서만 바뀌어요.</p>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkMidEntry\" onchange=\"TKPAYF.toggleMidEntry()\"> 중도 입사 (입사한 달은 날짜로 나누고, 그 전 달은 0원)</label>\n      <div class=\"form-group\" id=\"midEntryDateGroup\" style=\"display:none;\">\n        <input type=\"date\" id=\"midEntryDate\" class=\"form-control\" value=\"2026-03-15\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.calcYearly()\">\n      </div>\n    </section>\n\n    <section class=\"cv-q\" id=\"advancedTenureGroup\">\n      <h4><span class=\"qn\">4</span>휴직·직위해제·징계 <small>사무직원·교원만</small></h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkAdvancedTenure\" onchange=\"TKPAYF.toggleAdvancedTenure()\"> 이 기간을 반영해요 (해당 달 봉급·수당을 지급률대로 줄임)</label>\n      <div id=\"advancedTenureWrap\" style=\"display:none;\">\n        <p class=\"tkp-hint\">봉급·정근수당·정근수당 가산금·가족수당·정액급식비·직급보조비·명절휴가비 등을 유형별 지급률로 줄이거나 안 줘요. 경과 1년 이하·1~2년·2년 초과에 따라 지급률이 달라져요. 공무상 질병·부상 휴직, 육아휴직 첫 1년처럼 근무연수에 넣는 사유는 빼지 않아요. 실제 규정은 처분 종류·기간별로 더 잘게 나뉘어 있어서 이 기능은 대표 지급률로 줄인 어림값이에요.</p>\n        <div id=\"tenureExclusionList\"></div>\n        <button type=\"button\" class=\"btn tkp-add\" onclick=\"TKPAYF.addTenureExclusion()\">+ 기간 추가</button>\n        <div id=\"tenureAdjustSummary\" class=\"tkp-sum\"></div>\n      </div>\n    </section>\n  </div>\n\n  <section class=\"tkp-result\">\n    <div class=\"tkp-rh\">\n      <h4>1월~12월 급여대장 <small>체크한 수당만</small></h4>\n      <button type=\"button\" class=\"btn\" onclick=\"TKPAYF.exportYearlyCsv()\">CSV로 받기</button>\n    </div>\n    <div class=\"severance-card tkp-sev\">\n      <div class=\"label\" id=\"severanceLabel\">정밀 산정 퇴직금 (직전 3개월 평균임금 기준)</div>\n      <div class=\"value\" id=\"estimatedSeverance\">0 원</div>\n    </div>\n    <div class=\"horizontal-payroll-wrapper\">\n      <table class=\"horizontal-payroll-table\">\n        <thead>\n          <tr id=\"yTableHeader\">\n            <th>항목 / 월</th>\n            <th>1월</th><th>2월</th><th>3월</th><th>4월</th><th>5월</th><th>6월</th>\n            <th>7월</th><th>8월</th><th>9월</th><th>10월</th><th>11월</th><th>12월</th>\n            <th>연간 합계</th>\n          </tr>\n        </thead>\n        <tbody id=\"yTableBody\"></tbody>\n      </table>\n    </div>\n  </section>\n</div>\n\n<!-- 퇴직급여 -->\n<div id=\"pensionTab\" class=\"tab-content\">\n  <p class=\"tkp-hint tkp-lead\">공무원연금·사학연금 산식으로 퇴직연금·퇴직연금일시금·퇴직수당과 퇴직소득세를 어림해요. 지금 신분: <b id=\"pEmpTypeLabel\">사무직원</b></p>\n  <div id=\"pensionPublicNotice\" class=\"tkp-warn\" style=\"display:none;\">\n    교육공무직은 국민연금 대상이라 이 계산(공무원연금·사학연금)을 쓰지 않아요. 예상 연금액은 국민연금공단 '내 연금 알아보기' 모의계산을 이용하세요.\n  </div>\n  <div id=\"pensionInputsWrap\">\n    <div class=\"tkp-cols\">\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">1</span>재직기간</h4>\n        <div class=\"form-group\">\n          <label>입사일 ~ 예상 퇴직일</label>\n          <div class=\"tkp-dates\">\n            <input type=\"date\" id=\"pHireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onPensionDateChange()\">\n            <span>~</span>\n            <input type=\"date\" id=\"pRetireDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this); TKPAYF.onPensionDateChange()\">\n          </div>\n          <p class=\"tkp-hint\">퇴직일은 앞으로의 날짜로 자유롭게 넣어 보세요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pServiceYears\">재직연수 (년, 자동 계산)</label>\n          <input type=\"number\" id=\"pServiceYears\" class=\"form-control tkp-ro\" value=\"30\" readonly>\n          <p class=\"tkp-hint\">퇴직급여는 실제 재직기간 기준이라 군 경력 가산을 넣지 않아요(사학연금 군 복무기간 소급을 켠 경우만 더해요).</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pAccrualRate\">적용 지급률 (1·2·3기간 자동)</label>\n          <input type=\"text\" id=\"pAccrualRate\" class=\"form-control tkp-ro\" value=\"\" readonly>\n        </div>\n      </section>\n\n      <section class=\"cv-q\">\n        <h4><span class=\"qn\">2</span>평균기준소득월액</h4>\n        <div class=\"form-group\">\n          <label for=\"pAvgIncome\">평균기준소득월액 (원)</label>\n          <div class=\"tkp-inl\">\n            <input type=\"number\" id=\"pAvgIncome\" class=\"form-control\" value=\"0\" oninput=\"TKPAYF.calcPension()\">\n            <button type=\"button\" class=\"btn\" onclick=\"TKPAYF.loadCurrentIncomeToPension()\">지금 급여로 채우기</button>\n          </div>\n          <p class=\"tkp-hint\">재직기간 전체 평균이 맞아요. 모르면 지금 급여로 채운 값을 어림값으로 써요.</p>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"pInflationRate\">물가상승률 가정 (연 %)</label>\n          <input type=\"number\" id=\"pInflationRate\" class=\"form-control tkp-narrow\" value=\"2.3\" step=\"0.1\">\n        </div>\n        <div id=\"pPromotionWrap\" class=\"form-row\" style=\"display:none;\">\n          <div class=\"form-group\">\n            <label for=\"pPromotionDate\">예상 진급일 (비우면 호봉 승급만)</label>\n            <input type=\"date\" id=\"pPromotionDate\" class=\"form-control\" min=\"1970-01-01\" max=\"2099-12-31\" onchange=\"TKPAYF.sanitizeDateInput(this)\">\n          </div>\n          <div class=\"form-group\">\n            <label for=\"pPromotionGrade\">진급 후 직급</label>\n            <select id=\"pPromotionGrade\" class=\"form-control\">\n              <option value=\"8\">8급 (서기)</option>\n              <option value=\"7\">7급 (주무관)</option>\n              <option value=\"6\">6급 (주사보)</option>\n              <option value=\"5\">5급 (주사)</option>\n            </select>\n          </div>\n        </div>\n        <button type=\"button\" class=\"btn tkp-primary\" onclick=\"TKPAYF.loadInflationAdjustedIncomeToPension()\">물가상승률 반영해 다시 계산</button>\n      </section>\n    </div>\n\n    <section class=\"tkp-result\">\n      <div id=\"pensionOutputsWrap\" class=\"tkp-tiles\">\n        <div class=\"severance-card\"><div class=\"label\">예상 월 연금액 (퇴직연금)</div><div class=\"value\" id=\"pMonthlyPension\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직연금일시금 (연금 대신 일시금)</div><div class=\"value\" id=\"pLumpSumPension\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직수당 (세전)</div><div class=\"value\" id=\"pRetireAllowance\">0 원</div></div>\n      </div>\n      <div id=\"pensionEligibilityNote\" class=\"tkp-hint\"></div>\n\n      <h4 class=\"tkp-h\">퇴직소득세와 세후 실수령액</h4>\n      <label class=\"allowance-label tkp-chk\"><input type=\"checkbox\" id=\"chkLumpSumChoice\" onchange=\"TKPAYF.calcPension()\"> 매월 연금 대신 퇴직연금일시금으로 받을 예정이에요 (퇴직수당+일시금을 합쳐 세금 계산)</label>\n      <div id=\"pensionTaxOutputsWrap\" class=\"tkp-tiles\">\n        <div class=\"severance-card\"><div class=\"label\">예상 퇴직소득세 (지방소득세 포함)</div><div class=\"value\" id=\"pRetireTax\">0 원</div></div>\n        <div class=\"severance-card\"><div class=\"label\">세후 실수령액</div><div class=\"value\" id=\"pRetireNet\">0 원</div></div>\n      </div>\n      <div id=\"pensionTaxDetail\" class=\"tkp-hint\"></div>\n\n      <details class=\"tkp-lim\">\n        <summary>이 계산의 한계 (꼭 읽어 주세요)</summary>\n        <p>재직기간을 1기간(~2009년, 20년까지 매년 2.5%p·이후 매년 2%p, 33년 76%), 2기간(2010~2015년, 평균기준소득월액×이행률×1.9%×재직연수), 3기간(2016년~, 평균기준소득월액×이행률×연도별 지급률 2016년 1.878%→2035년 1.7%)으로 나눠 각각 계산하고 더해요. 이행률(공무원연금법 시행령 부칙 제10조 별표)도 넣었어요.</p>\n        <p>재직기간 전체를 평균기준소득월액 하나로 봐요. '물가상승률 반영' 단추로 물가만큼은 시기별로 보정하지만 호봉 승급·진급에 따른 소득 변화, 1기간의 평균보수월액, 2016년 이후 소득재분배 조정은 넣지 않았어요. 실제 금액과 다를 수 있는 참고용 어림값이에요.</p>\n        <p>퇴직연금일시금은 더 거친 어림값이에요. 같은 직역연금 체계를 따르는 별정우체국연금관리단의 공개 안내 산식을 빌려 썼어요.</p>\n        <p>퇴직소득세는 국세청 「2026년 귀속 퇴직소득 세액계산 프로그램(상반기용)」 산식이에요. 2026.1.1.~6.30. 퇴직 기준이라 그 뒤 퇴직은 다를 수 있어요. 기본은 '예상 퇴직수당'에만 매겨요(매월 연금은 연금소득세라 따로예요). 재직 20년이 넘으면 근속연수공제가 커서 세금이 0원으로 나오는 경우가 많아요. 잘못된 결과가 아니에요.</p>\n        <p>정확한 금액은 공무원연금공단(1588-4321)이나 사립학교교직원연금공단 모의계산으로 확인하세요.</p>\n      </details>\n    </section>\n  </div>\n</div>\n";
function engine(){
window.ratesConfig={"RATE_HAKGYO_PENSION": 0.09, "RATE_NATIONAL_PENSION": 0.0475, "RATE_HEALTH": 0.03595, "RATE_LONGTERM_OF_HEALTH": 0.1314, "RATE_EMPLOYMENT_INS": 0.009, "JIKGEUP_PAY_TABLE": {"9": 175000, "8": 175000, "7": 180000, "6": 185000, "5": 250000}, "JEONGGEUN_RATE_TABLE": [{"maxYears": 2, "rate": 0.1}, {"maxYears": 3, "rate": 0.2}, {"maxYears": 4, "rate": 0.2}, {"maxYears": 5, "rate": 0.2}, {"maxYears": 6, "rate": 0.25}, {"maxYears": 7, "rate": 0.3}, {"maxYears": 8, "rate": 0.35}, {"maxYears": 9, "rate": 0.4}, {"maxYears": 10, "rate": 0.45}, {"maxYears": null, "rate": 0.5}], "JEONGGEUN_ADD_PAY_TABLE": [{"maxYears": 5, "base": 30000}, {"maxYears": 10, "base": 50000}, {"maxYears": 15, "base": 60000}, {"maxYears": 20, "base": 80000}, {"maxYears": null, "base": 100000}], "JEONGGEUN_ADD_PAY_EXTRA": {"from20": 10000, "from25": 30000}, "OVERTIME_RATE_CONFIG": {"staffGrade9Ratio": 0.6, "defaultRatio": 0.55, "divisor": 209, "multiplier": 1.5}, "PUBLIC_GEUNSOK_CONFIG": {"perYear": 41000, "capYears": 24}, "PUBLIC_BASE_PAY": {"type1": 2344500, "type2": 2144500}, "PUBLIC_BONUS_HOLIDAY": {"bonusAnnual": 1100000, "holidayAnnual": 2144500}, "RETIRE_ALLOWANCE_RATE_TABLE": [{"maxYears": 5, "rate": 0.065}, {"maxYears": 10, "rate": 0.2275}, {"maxYears": 15, "rate": 0.2925}, {"maxYears": 20, "rate": 0.325}, {"maxYears": null, "rate": 0.39}], "RETIRE_ALLOWANCE_CAP_YEARS": 33, "GONJEONG_BANDS": [{"under": 2, "amount": 382000}, {"under": 4, "amount": 846000}, {"under": 6, "amount": 1260000}, {"under": 8, "amount": 1622000}, {"under": 10, "amount": 2055000}, {"under": 12, "amount": 2488000}], "ADEQUATE_WAGE_MONTHLY": 2545600, "BASE_PAY_TABLE": {"9": [2133000, 2147600, 2168000, 2194000, 2226100, 2264600, 2309900, 2367500, 2456700, 2542700, 2624400, 2705900, 2783900, 2859800, 2932300, 3002300, 3070800, 3134500, 3197300, 3257000, 3313400, 3367600, 3419200, 3468800, 3516000, 3558700, 3595600, 3631000, 3665100, 3698400, 3731100], "8": [2162100, 2195700, 2233800, 2276600, 2331700, 2412900, 2519600, 2622400, 2720300, 2813000, 2902700, 2990300, 3074500, 3155100, 3232400, 3307100, 3376800, 3444300, 3509300, 3571100, 3630200, 3686900, 3740800, 3792900, 3842300, 3890300, 3930200, 3968700, 4005100, 4040300, 4074600], "7": [2317100, 2367900, 2423800, 2485200, 2567100, 2682600, 2798700, 2915800, 3027100, 3133300, 3233400, 3331900, 3425300, 3514500, 3599900, 3680600, 3758100, 3832100, 3902000, 3968400, 4031800, 4091600, 4149600, 4204500, 4256500, 4306500, 4348700, 4388000, 4426100, 4462400, 4496500], "6": [2389500, 2500700, 2615200, 2732400, 2853100, 2977100, 3101500, 3226200, 3351300, 3468700, 3580000, 3689600, 3792700, 3890000, 3983600, 4071300, 4154900, 4234100, 4309100, 4379600, 4447600, 4511500, 4571300, 4628500, 4682800, 4734100, 4782800, 4823700, 4861900, 4899800, 4934800, 4967800], "5": [2896400, 3013400, 3135000, 3261300, 3390900, 3523000, 3657300, 3793200, 3929600, 4066800, 4195300, 4319000, 4436400, 4545900, 4649400, 4746800, 4838400, 4924800, 5006300, 5082700, 5154500, 5222000, 5285600, 5345200, 5401500, 5454500, 5498400, 5540700, 5579500, 5617200]}, "TEACHER_BASE_PAY_TABLE": [2041500, 2103300, 2166000, 2228500, 2291500, 2354400, 2416600, 2478600, 2495600, 2516700, 2538300, 2585900, 2657500, 2773700, 2889700, 3006200, 3121000, 3241500, 3361200, 3481000, 3600700, 3733600, 3865300, 3997500, 4129400, 4261900, 4400100, 4538000, 4682100, 4826800, 4971100, 5115200, 5261600, 5407500, 5553600, 5699100, 5825700, 5952500, 6079500, 6205700], "PUBLIC_JOBS": {"영양사": {"type1": true, "hazard": true, "license": true, "sikSaeng": true, "gongdong": true, "teukbyul": true}, "전담사서": {"type1": true, "teuksuUpmu": true}, "전문상담사": {"type1": true}, "교무행정원": {"type1": false, "jagyeok": true}, "사무행정원": {"type1": false, "jagyeok": true}, "전산실무원": {"type1": false, "jagyeok": true}, "조리실무사": {"type1": false, "jagyeok": true, "hazard": true, "teukbyul": true}, "돌봄전담사": {"type1": false}, "특수교육실무원": {"type1": false, "teukSuJiwon": true}}, "allowanceDefaults": {"meal": 160000, "overtimeFixed": 108000, "hazardStaff": 50000, "teukjik": 30000, "gyojik": 250000, "damim": 200000, "bojik": 150000, "specialEdu": 120000, "silgwa": 10000, "bogeon": 40000, "gyeomim": 100000, "yeongyang": 40000, "wonro": 50000, "holidayBonusPublic": 1072250, "hazardPublic": 70000, "license": 117220, "jagyeok": 107220, "sikSaeng": 50000, "teukSu": 30000, "teukbyul": 50000, "gongdong": 50000, "teukSuUpmu": 20000, "gasSafety": 20000, "remoteArea": 30000, "sikdaeDeduction": 78600}};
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
    function getOvertimeHourlyRate(type, grade, basePay) {
      const c = OVERTIME_RATE_CONFIG;
      const ratio = (type === 'staff' && grade === '9') ? c.staffGrade9Ratio : c.defaultRatio;
      return basePay * ratio / c.divisor * c.multiplier;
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
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" checked onchange="TKPAYF.calculate()"> 시간외근무수당(정액분 10시간, 수동입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${allowanceDefaults.overtimeFixed}" oninput="TKPAYF.calculate()"> 원</div>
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
            <label class="allowance-label"><input type="checkbox" id="chkSilgwa" onchange="TKPAYF.calculate()"> 실과담당교원수당 (교직수당가산금5, 기계·전자공업고 자격증 담당)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSilgwa" class="allowance-input" value="${allowanceDefaults.silgwa}" oninput="TKPAYF.calculate()"> 원</div>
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
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" onchange="TKPAYF.calculate()"> 시간외근무수당(정액분 10시간, 수동입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${allowanceDefaults.overtimeFixed}" oninput="TKPAYF.calculate()"> 원</div>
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
    function computeIncomeTax(type, totalPay) {
      // 비과세 식대(월 20만원 한도, 소득세법 §12) 제외
      const mealChk = document.getElementById('chkMeal');
      const mealVal = parseInt(document.getElementById('valMeal')?.value) || 0;
      const nonTaxableMeal = mealChk?.checked ? Math.min(mealVal, 200000) : 0;
      const monthlyTaxable = Math.max(totalPay - nonTaxableMeal, 0);
      const annualGross = monthlyTaxable * 12;

      let earnedIncomeDeduction;
      if (annualGross <= 5000000) earnedIncomeDeduction = annualGross * 0.7;
      else if (annualGross <= 15000000) earnedIncomeDeduction = 3500000 + (annualGross - 5000000) * 0.4;
      else if (annualGross <= 45000000) earnedIncomeDeduction = 7500000 + (annualGross - 15000000) * 0.15;
      else if (annualGross <= 100000000) earnedIncomeDeduction = 12000000 + (annualGross - 45000000) * 0.05;
      else earnedIncomeDeduction = 14750000 + (annualGross - 100000000) * 0.02;
      earnedIncomeDeduction = Math.min(earnedIncomeDeduction, 20000000);
      const earnedIncomeAmt = Math.max(annualGross - earnedIncomeDeduction, 0);

      // 인적공제(기본공제): 본인 1명 + 배우자(체크시) + 자녀수 + 기타부양가족수 × 150만원
      // — 가족수당 입력값을 그대로 재사용(사용자가 이미 입력한 가족 정보와 자동 연동)
      const spouseChecked = document.getElementById('chkFamilySpouse')?.checked ?? false;
      const children = parseInt(document.getElementById('numFamilyChildren')?.value) || 0;
      const others = parseInt(document.getElementById('numFamilyOthers')?.value) || 0;
      const dependents = 1 + (spouseChecked ? 1 : 0) + children + others;
      const personalDeduction = dependents * 1500000;

      // 연금보험료공제: 개인부담 연금액(사학연금 9% 또는 국민연금 4.75%) 연간 환산, 전액 소득공제
      const pensionRate = type === 'public' ? RATE_NATIONAL_PENSION : RATE_HAKGYO_PENSION;
      const pensionDeduction = Math.floor(monthlyTaxable * pensionRate) * 12;

      const taxBase = Math.max(earnedIncomeAmt - personalDeduction - pensionDeduction, 0);

      // 종합소득세율(2026년 기준)
      const brackets = [
        { limit: 14000000, rate: 0.06, deduction: 0 },
        { limit: 50000000, rate: 0.15, deduction: 1260000 },
        { limit: 88000000, rate: 0.24, deduction: 5760000 },
        { limit: 150000000, rate: 0.35, deduction: 15440000 },
        { limit: 300000000, rate: 0.38, deduction: 19940000 },
        { limit: 500000000, rate: 0.40, deduction: 25940000 },
        { limit: 1000000000, rate: 0.42, deduction: 35940000 },
        { limit: Infinity, rate: 0.45, deduction: 65940000 }
      ];
      const bracket = brackets.find(b => taxBase <= b.limit);
      const calculatedTax = Math.max(taxBase * bracket.rate - bracket.deduction, 0);

      // 근로소득세액공제(§59): 산출세액 130만원 이하 55%, 초과분 30% + 총급여 구간별 한도
      let earnedIncomeTaxCredit = calculatedTax <= 1300000 ? calculatedTax * 0.55 : 715000 + (calculatedTax - 1300000) * 0.3;
      const creditLimit = annualGross <= 33000000 ? 740000 : (annualGross <= 70000000 ? 660000 : 500000);
      earnedIncomeTaxCredit = Math.min(earnedIncomeTaxCredit, creditLimit);

      const annualTax = Math.max(calculatedTax - earnedIncomeTaxCredit, 0);
      const monthlyIncomeTax = Math.floor(annualTax / 12);
      const localTax = Math.floor(monthlyIncomeTax * 0.1); // 지방소득세 = 소득세의 10%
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
        { name: '소득세 (근로소득세 근사 산정)', amount: taxResult.incomeTax },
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
        let jeonggeun = (m === 1 || m === 7) ? Math.floor(basePay * getJeonggeunRate(getAdjustedWorkYears())) : 0;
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
        let bonus = (m === 1 || m === 8) ? 550000 : 0;
        // 명절휴가비: 연 2,144,500원(설·추석 각 1,072,250원, 2·9월로 근사)
        let holiday = (m === 2 || m === 9) ? 1072250 : 0;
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
    function getIhaengnyul(beforeYears, afterYears) {
      if (typeof window.lookupIhaengnyul !== 'function') return 100;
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
      const cappedYears = Math.min(years, 36);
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
        const taxBaseAmount = useLump ? retireAllowance + lump.lumpSum : retireAllowance;
        const tax = computeRetirementTax(taxBaseAmount, years);
        if (taxEl) { taxEl.style.fontSize = '17px'; taxEl.textContent = tax.totalTax.toLocaleString() + ' 원'; }
        if (netEl) { netEl.style.fontSize = '17px'; netEl.textContent = tax.netAmount.toLocaleString() + ' 원'; }
        if (taxDetailEl) {
          const baseLine = useLump
            ? `과세대상 퇴직급여 = 퇴직수당(${retireAllowance.toLocaleString()}원) + 퇴직연금일시금(${lump.lumpSum.toLocaleString()}원) = ${taxBaseAmount.toLocaleString()}원<br>`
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
