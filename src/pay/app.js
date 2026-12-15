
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
      document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
      // 퇴직급여 계산기 탭 진입 시 급여시뮬레이터의 현재 값으로 자동 동기화
      if (tabId === 'pensionTab' && document.getElementById('empType').value !== 'public') {
        loadCurrentIncomeToPension();
      }
      // 지침·법령 탭은 데이터가 커서(1.6MB) 실제로 들어갈 때 한 번만 목록을 그린다
      if (tabId === 'guideTab') {
        initGuideTabOnce();
      }
    }

    // ===== 지침·법령 탭 =====
    let guideTabInitialized = false;
    let guideActiveId = null;

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function initGuideTabOnce() {
      if (guideTabInitialized) return;
      guideTabInitialized = true;
      renderGuideList();
    }

    // 검색어가 없으면 문서별 챕터 목록을, 있으면 본문에 검색어가 포함된 챕터만 필터링해 보여준다.
    function renderGuideList() {
      const q = (document.getElementById('guideSearchInput')?.value || '').trim().toLowerCase();
      const listEl = document.getElementById('guideList');
      const data = window.GUIDELINE_DATA || [];
      const matched = q ? data.filter(it => it.body.toLowerCase().includes(q) || it.chapter.toLowerCase().includes(q)) : data;

      listEl.innerHTML = '';
      if (q) {
        const countEl = document.createElement('div');
        countEl.className = 'guide-search-count';
        countEl.textContent = `"${q}" 검색결과 ${matched.length}건`;
        listEl.appendChild(countEl);
      }

      let lastDoc = null;
      matched.forEach(it => {
        if (it.doc !== lastDoc) {
          const g = document.createElement('div');
          g.className = 'guide-list-group';
          g.textContent = it.doc;
          listEl.appendChild(g);
          lastDoc = it.doc;
        }
        const row = document.createElement('div');
        row.className = 'guide-list-item' + (it.id === guideActiveId ? ' active' : '');
        row.textContent = it.chapter;
        row.onclick = () => showGuideChapter(it.id, q);
        listEl.appendChild(row);
      });

      if (matched.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'guide-empty';
        empty.textContent = '검색 결과가 없습니다.';
        listEl.appendChild(empty);
      }

      // 검색어가 있고 첫 결과가 있으면 자동으로 열어서 바로 보여준다
      if (q && matched.length > 0) {
        showGuideChapter(matched[0].id, q);
      }
    }

    function onGuideSearch() {
      renderGuideList();
    }

    // 본문에서 검색어가 처음 등장하는 지점 주변만 하이라이트해 보여준다(전체 본문은 그대로 유지, pre-wrap이라 줄바꿈도 보존됨)
    function showGuideChapter(id, q) {
      guideActiveId = id;
      document.querySelectorAll('#guideList .guide-list-item').forEach(el => {
        el.classList.toggle('active', el.textContent === (window.GUIDELINE_DATA.find(x => x.id === id) || {}).chapter);
      });
      const item = (window.GUIDELINE_DATA || []).find(x => x.id === id);
      const detailEl = document.getElementById('guideDetail');
      if (!item) { detailEl.innerHTML = '<div class="guide-empty">항목을 찾을 수 없습니다.</div>'; return; }

      let bodyHtml = escapeHtml(item.body);
      if (q) {
        const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        bodyHtml = bodyHtml.replace(new RegExp('(' + esc + ')', 'ig'), '<mark class="guide-hit">$1</mark>');
      }

      detailEl.innerHTML =
        `<div class="guide-detail-title">${escapeHtml(item.chapter)}</div>` +
        `<div class="guide-detail-source">출처: ${escapeHtml(item.doc)}</div>` +
        bodyHtml;

      if (q) {
        const mark = detailEl.querySelector('mark');
        if (mark) mark.scrollIntoView({ block: 'center' });
      }
    }

    function switchGuideSub(name, btn) {
      document.querySelectorAll('.guide-subtab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.guide-sub').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(name === 'ask' ? 'guideSubAsk' : 'guideSubBrowse').classList.add('active');
    }

    // ===== 급여길잡이 — AI 질문하기 =====
    // 학교회계 예산 길잡이(다른 도구)와 같은 방식: API 키는 사용자가 직접 입력해 이 PC 브라우저에만 저장하고,
    // 서버 없이 브라우저에서 곧바로 LLM API를 호출한다. 이 앱은 관계형 계산기이므로 여기서는 급여길잡이
    // 탭에서만 이 방식을 쓰고, 나머지 탭(급여시뮬레이터 등)은 기존처럼 완전히 로컬 계산만 한다.
    const GUIDE_AI_PROVIDERS = {
      gemini: {
        label: 'Google Gemini', needKey: true, defaultModel: 'gemini-2.0-flash',
        // API 키 없이도(=최초 실행 시에도) 모델 칸이 비어있지 않도록 기본으로 깔아두는 목록.
        // 키를 넣으면 실제 지원 목록으로 자동 교체된다(loadGuideAiSettings/onGuideAiKeyChange 참고).
        staticModels: ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-3.5-flash-lite', 'gemini-3.7-flash'],
        endpoint: () => 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
        modelsEndpoint: () => 'https://generativelanguage.googleapis.com/v1beta/openai/models',
        headers: (key) => ({ 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key }),
        body: (model, system, question) => JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: question }] }),
        parse: (data) => data?.choices?.[0]?.message?.content || '',
        // Gemini의 모델 목록 API는 구글 고유 형식인 "models/gemini-2.0-flash"로 id를 돌려주는데,
        // 정작 채팅 요청은 OpenAI 호환 엔드포인트라 접두사 없는 "gemini-2.0-flash"를 기대한다.
        // 접두사를 그대로 쓰면 채팅 호출이 "그런 모델 없음"(404)으로 계속 실패한다.
        parseModels: (data) => (data?.data || []).map(m => m.id.replace(/^models\//, '')).sort(),
      },
      anthropic: {
        label: 'Anthropic API · Claude', needKey: true, defaultModel: 'claude-sonnet-5',
        staticModels: ['claude-haiku-4-5-20251001', 'claude-sonnet-5', 'claude-opus-5', 'claude-fable-5-1'],
        endpoint: () => 'https://api.anthropic.com/v1/messages',
        modelsEndpoint: () => 'https://api.anthropic.com/v1/models',
        headers: (key) => ({
          'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true', // 브라우저에서 직접 호출 허용(공식 지원 옵션)
        }),
        body: (model, system, question) => JSON.stringify({ model, max_tokens: 2000, system, messages: [{ role: 'user', content: question }] }),
        parse: (data) => (data?.content || []).map(c => c.text || '').join(''),
        parseModels: (data) => (data?.data || []).map(m => m.id).sort(),
      },
      openai: {
        label: 'OpenAI 호환 · 로컬 모델(Ollama 등)', needKey: false, defaultModel: 'gpt-4o-mini',
        staticModels: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1', 'gpt-4.1-mini', 'o3-mini'],
        endpoint: (base) => (base || 'https://api.openai.com/v1') + '/chat/completions',
        modelsEndpoint: (base) => (base || 'https://api.openai.com/v1') + '/models',
        headers: (key) => Object.assign({ 'Content-Type': 'application/json' }, key ? { 'Authorization': 'Bearer ' + key } : {}),
        body: (model, system, question) => JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: question }] }),
        parse: (data) => data?.choices?.[0]?.message?.content || '',
        parseModels: (data) => (data?.data || []).map(m => m.id).sort(),
      },
    };

    const GUIDE_AI_STORAGE_KEY = 'guideAi.settings';

    const CUSTOM_MODEL_VALUE = '__custom__';

    // 모델 드롭다운을 채운다. list가 없으면(=아직 API 키가 없어 실제 목록을 못 불러온 최초 실행
    // 상태) 제공자별로 미리 넣어둔 기본 후보(staticModels)를 보여줘서, 최초 실행이라도 버튼 없이
    // 바로 골라 쓸 수 있게 한다. keepValue가 목록에 있으면 그걸 선택 상태로 유지한다.
    function populateModelSelect(list, keepValue) {
      const selectEl = document.getElementById('guideAiModel');
      const customEl = document.getElementById('guideAiModelCustom');
      selectEl.innerHTML = '';
      list.forEach(id => {
        const opt = document.createElement('option');
        opt.value = id; opt.textContent = id;
        selectEl.appendChild(opt);
      });
      const customOpt = document.createElement('option');
      customOpt.value = CUSTOM_MODEL_VALUE; customOpt.textContent = '✏️ 직접 입력...';
      selectEl.appendChild(customOpt);

      if (keepValue && list.includes(keepValue)) {
        selectEl.value = keepValue;
        customEl.style.display = 'none';
      } else if (keepValue) {
        // 저장돼 있던 값이 목록엔 없는 커스텀 모델명 — "직접 입력"으로 유지
        selectEl.value = CUSTOM_MODEL_VALUE;
        customEl.value = keepValue;
        customEl.style.display = '';
      } else {
        customEl.style.display = 'none';
      }
    }

    function onGuideAiModelChange() {
      const isCustom = document.getElementById('guideAiModel').value === CUSTOM_MODEL_VALUE;
      document.getElementById('guideAiModelCustom').style.display = isCustom ? '' : 'none';
    }

    // 실제 API 호출에 쓸 모델명 — 드롭다운에서 "직접 입력"을 골랐으면 텍스트 입력값을 쓴다.
    function getSelectedModel() {
      const sel = document.getElementById('guideAiModel').value;
      return sel === CUSTOM_MODEL_VALUE ? document.getElementById('guideAiModelCustom').value.trim() : sel;
    }

    function loadGuideAiSettings() {
      const p = document.getElementById('guideAiProvider').value;
      populateModelSelect(GUIDE_AI_PROVIDERS[p].staticModels, GUIDE_AI_PROVIDERS[p].defaultModel);
      try {
        const raw = localStorage.getItem(GUIDE_AI_STORAGE_KEY);
        if (!raw) return;
        const s = JSON.parse(raw);
        if (s.provider) document.getElementById('guideAiProvider').value = s.provider;
        if (s.key) document.getElementById('guideAiKey').value = s.key;
        if (s.base) document.getElementById('guideAiBase').value = s.base;
        onGuideAiProviderChange();
        if (s.model) populateModelSelect(GUIDE_AI_PROVIDERS[document.getElementById('guideAiProvider').value].staticModels, s.model);

        // 키를 저장해 둔 적이 있으면(=예전에 한 번 연결해봤다는 뜻) 앱을 열 때마다 매번
        // 버튼을 누르지 않아도 실제 지원 모델 목록으로 자동 교체해 둔다.
        const provider = GUIDE_AI_PROVIDERS[document.getElementById('guideAiProvider').value];
        if (provider && (!provider.needKey || document.getElementById('guideAiKey').value.trim())) {
          fetchGuideAiModels();
        }
      } catch (e) { /* 저장된 값이 깨져 있으면 그냥 무시하고 기본 목록으로 시작 */ }
    }

    function saveGuideAiSettings() {
      if (!document.getElementById('guideAiRemember').checked) {
        localStorage.removeItem(GUIDE_AI_STORAGE_KEY);
        return;
      }
      const s = {
        provider: document.getElementById('guideAiProvider').value,
        key: document.getElementById('guideAiKey').value,
        model: getSelectedModel(),
        base: document.getElementById('guideAiBase').value,
      };
      localStorage.setItem(GUIDE_AI_STORAGE_KEY, JSON.stringify(s));
    }

    function onGuideAiProviderChange() {
      const p = document.getElementById('guideAiProvider').value;
      document.getElementById('guideAiBaseRow').style.display = (p === 'openai') ? '' : 'none';
      // 제공자를 바꾸면 이전 제공자의 실제 목록은 더 이상 안 맞으니, 일단 기본 후보로 되돌리고
      // 키가 있으면(공용 키 재사용 등) 바로 실제 목록으로 자동 교체를 시도한다.
      populateModelSelect(GUIDE_AI_PROVIDERS[p].staticModels, GUIDE_AI_PROVIDERS[p].defaultModel);
      const key = document.getElementById('guideAiKey').value.trim();
      if (!GUIDE_AI_PROVIDERS[p].needKey || key) fetchGuideAiModels();
    }

    // API가 실제로 지원하는 모델 목록을 조용히 불러와 드롭다운을 교체한다(버튼 없이 자동 실행 —
    // 최초 실행 직후처럼 키가 아직 없을 땐 이 함수를 부르지 않고 staticModels로만 동작한다).
    async function fetchGuideAiModels() {
      const providerKey = document.getElementById('guideAiProvider').value;
      const provider = GUIDE_AI_PROVIDERS[providerKey];
      const key = document.getElementById('guideAiKey').value.trim();
      const base = document.getElementById('guideAiBase').value.trim();
      const statusEl = document.getElementById('guideAiStatus');

      if (provider.needKey && !key) return; // 키 없으면 조용히 static 목록 유지

      statusEl.textContent = '⏳ 모델 목록 불러오는 중...';
      statusEl.style.color = 'var(--text-muted)';
      try {
        const resp = await fetch(provider.modelsEndpoint(base), { headers: provider.headers(key) });
        const data = await resp.json().catch(() => null);
        if (!resp.ok) {
          const msg = (data && (data.error?.message || data.message)) || ('HTTP ' + resp.status);
          throw new Error(msg);
        }
        const models = provider.parseModels(data);
        if (!models.length) throw new Error('목록이 비어 있습니다.');

        // 이미 골라둔(저장된) 모델이 새로 불러온 목록에도 있으면 그걸 유지 — 자동 재조회 때
        // 사용자가 이전에 고른 모델을 임의로 기본값으로 되돌리지 않기 위함.
        const already = getSelectedModel();
        populateModelSelect(models, models.includes(already) ? already : provider.defaultModel);
        statusEl.textContent = `✅ 모델 ${models.length}개 불러옴 (실제 지원 목록으로 갱신됨)`;
        statusEl.style.color = '#059669';
      } catch (err) {
        statusEl.textContent = '⚠️ 실제 목록을 못 불러와 기본 후보로 표시 중: ' + err.message;
        statusEl.style.color = '#dc2626';
      }
    }

    // 질문 토큰이 많이 등장하는 챕터 순으로 상위 몇 개만 골라 프롬프트에 넣는다(전체 1.6MB를 다 보낼 순 없음).
    // 형태소 분석 없이 단순 부분일치 카운트 — 정교하진 않지만 API 비용·응답속도를 감안한 실용적 절충.
    // 한국어는 명사에 조사(을/를/에/한 등)가 그대로 붙어서, 형태소 분석 없이 원문 그대로 부분일치
    // 검색을 하면 "가족수당을"이 문서 속 "가족수당은"과 안 맞아 매치를 놓친다. 흔한 조사·어미를
    // 뒤에서부터 잘라내 어간 후보를 몇 개 만들어보는 방식으로 이 문제를 완화한다(완벽한 형태소
    // 분석은 아니고, 실용적 절충).
    const KOREAN_ENDINGS = [
      '해야하는지', '했는지', '하는지', '했는데', '했다면', '인지', '으로', '에서', '부터', '까지',
      '에게', '한테', '이나', '든지', '라도', '와', '과', '의', '도', '만', '로',
      '을', '를', '이', '가', '은', '는', '에', '한',
    ];
    function stemCandidates(token) {
      const out = [token];
      for (const e of KOREAN_ENDINGS) {
        if (token.endsWith(e) && token.length - e.length >= 2) {
          out.push(token.slice(0, -e.length));
        }
      }
      return out;
    }

    // 챕터 하나(제7장 등)는 20만자가 넘어서, 단순 등장횟수 합산으로 점수를 매기면 질문과 겹치는
    // 단어가 하나뿐이라도 그냥 길고 자주 나오는 챕터가 짧고 정확한 문서(예: 법 조문 발췌)를 밀어낸다.
    // 그래서 1) 질문 단어를 "몇 개나 맞혔는지"(서로 다른 단어 수)를 1순위로,
    // 2) 문서 길이로 나눈 밀도(=빈도/길이)를 2순위로 삼아 짧고 관련성 높은 문서가 유리하게 한다.
    function getTokenGroups(question) {
      const rawTokens = question.split(/[\s,.?!·・()]+/).filter(t => t.length >= 2);
      // 원 토큰 + 조사를 뗀 어간 후보들을 합쳐 "질문이 말하는 개념 하나"로 묶는다
      return rawTokens.map(stemCandidates);
    }

    function retrieveGuideContext(question) {
      const tokenGroups = getTokenGroups(question);
      if (tokenGroups.length === 0) return [];
      const scored = (window.GUIDELINE_DATA || []).map(it => {
        const hay = it.chapter + ' ' + it.body;
        let distinctHits = 0;
        let totalHits = 0;
        tokenGroups.forEach(candidates => {
          let hitCount = 0;
          candidates.forEach(t => {
            hitCount += (hay.match(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
          });
          if (hitCount > 0) distinctHits++;
          totalHits += hitCount;
        });
        const density = totalHits / Math.sqrt(hay.length || 1);
        return { it, distinctHits, density };
      }).filter(x => x.distinctHits > 0)
        .sort((a, b) => b.distinctHits - a.distinctHits || b.density - a.density);
      return scored.slice(0, 5).map(x => x.it);
    }

    // 볼트(=guideline-data.js)에는 지침 전문이 그대로 들어있다 — 여기서는 아무것도 빼지 않는다.
    // 다만 API로 보낼 때까지 그 전문을 통째로 보내면(예전에 실제로 그렇게 했었음) 요청이 수십만
    // 자까지 커져서 API 쪽 분당 토큰 한도(429)에 자주 걸렸다. 그래서 여기서만 — 질문에 실제로
    // 필요한 부분만 골라 보낸다. 그냥 앞부분만 자르면(더 예전 방식) 관련 내용이 챕터 중후반에
    // 있을 때 통째로 놓치므로("혼인신고 가족수당 소급" 질문에서 실제로 이 문제가 있었음), 질문
    // 단어가 가장 몰려 있는 지점을 슬라이딩 윈도우로 찾아 그 주변을 잘라 보낸다.
    function extractRelevantSnippet(body, tokenGroups, maxChars) {
      if (body.length <= maxChars) return body;
      const allTerms = [...new Set(tokenGroups.flat())].filter(t => t.length >= 2);
      const positions = [];
      allTerms.forEach(t => {
        let idx = body.indexOf(t);
        while (idx !== -1) { positions.push(idx); idx = body.indexOf(t, idx + 1); }
      });
      if (positions.length === 0) return body.slice(0, maxChars); // 매치가 하나도 없으면 앞부분이라도

      positions.sort((a, b) => a - b);
      let bestStart = positions[0], bestCount = 0, left = 0;
      for (let right = 0; right < positions.length; right++) {
        while (positions[right] - positions[left] > maxChars) left++;
        const count = right - left + 1;
        if (count > bestCount) { bestCount = count; bestStart = positions[left]; }
      }
      const start = Math.max(0, bestStart - Math.floor(maxChars * 0.1));
      return body.slice(start, start + maxChars);
    }

    // 대화 히스토리(질문·답변 목록) — 새로고침하면 사라지는 세션 한정 상태. 후속 질문에 문맥을
    // 이어주기 위해 최근 몇 턴만 프롬프트에 함께 보낸다(전체를 다 보내면 대화가 길어질수록
    // 프롬프트가 계속 커져서 429 위험이 커지므로 최근 것만 유지).
    let guideChatHistory = [];
    const GUIDE_CHAT_MAX_TURNS_IN_PROMPT = 4;

    // ===== 파일 첨부 (AI에게 질문하기) =====
    // 첨부된 파일은 제거 전까지 채팅 내내 유지되고(guideChatHistory와 별개), 매 질문마다 프롬프트에
    // 함께 포함된다. PDF·엑셀은 무거운 파싱 라이브러리가 필요해서, 실제로 그 형식이 첨부될 때만
    // CDN에서 불러온다(평소 앱 용량에는 영향 없음 — pdf.js/SheetJS는 기본 번들에 없음).
    let guideAttachedFiles = []; // { name, text, truncated }
    const GUIDE_ATTACH_MAX_CHARS_PER_FILE = 30000;

    const _scriptLoadCache = {};
    function loadScriptOnce(url) {
      if (_scriptLoadCache[url]) return _scriptLoadCache[url];
      _scriptLoadCache[url] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('스크립트 로드 실패: ' + url));
        document.head.appendChild(s);
      });
      return _scriptLoadCache[url];
    }

    async function extractTextFromAttachedFile(file) {
      const name = file.name;
      const ext = (name.split('.').pop() || '').toLowerCase();

      if (['txt', 'md', 'csv', 'json'].includes(ext)) {
        return await file.text();
      }

      if (ext === 'pdf') {
        // pdf.js는 ESM(.mjs) 전용 배포라 <script> 태그가 아니라 동적 import()로 불러온다.
        let pdfjsLib;
        try {
          pdfjsLib = await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.7.76/pdf.min.mjs');
        } catch (e) {
          throw new Error('PDF 처리 라이브러리를 불러오지 못했습니다 (인터넷 연결 확인)');
        }
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.7.76/pdf.worker.min.mjs';
        const buf = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buf }).promise;
        let out = [];
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          out.push(content.items.map(it => it.str).join(' '));
        }
        return out.join('\n\n');
      }

      if (['xlsx', 'xls'].includes(ext)) {
        await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js').catch(() => {
          throw new Error('엑셀 처리 라이브러리를 불러오지 못했습니다 (인터넷 연결 확인)');
        });
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        return wb.SheetNames.map(sheetName => {
          const csv = XLSX.utils.sheet_to_csv(wb.Sheets[sheetName]);
          return `[시트: ${sheetName}]\n${csv}`;
        }).join('\n\n');
      }

      throw new Error(`지원하지 않는 파일 형식입니다 (.${ext}) — txt/md/csv/json/pdf/xlsx/xls만 가능`);
    }

    function renderGuideAttachChips() {
      const wrap = document.getElementById('guideAttachChips');
      wrap.innerHTML = guideAttachedFiles.map((f, i) => `
        <span class="guide-attach-chip">📎 ${escapeHtmlGuideChat(f.name)} (${f.text.length.toLocaleString()}자${f.truncated ? ', 잘림' : ''})
          <button type="button" onclick="removeGuideAttachedFile(${i})" title="제거">✕</button>
        </span>
      `).join('');
    }

    function removeGuideAttachedFile(i) {
      guideAttachedFiles.splice(i, 1);
      renderGuideAttachChips();
    }

    async function handleGuideFileInput(fileList) {
      const statusEl = document.getElementById('guideAttachStatus');
      const files = Array.from(fileList || []);
      if (!files.length) return;
      for (const file of files) {
        statusEl.textContent = `⏳ ${file.name} 처리 중...`;
        statusEl.style.color = 'var(--text-muted)';
        try {
          let text = await extractTextFromAttachedFile(file);
          const truncated = text.length > GUIDE_ATTACH_MAX_CHARS_PER_FILE;
          if (truncated) text = text.slice(0, GUIDE_ATTACH_MAX_CHARS_PER_FILE);
          guideAttachedFiles.push({ name: file.name, text, truncated });
          statusEl.textContent = `✅ ${file.name} 첨부됨`;
        } catch (err) {
          statusEl.textContent = `❌ ${file.name}: ${err.message}`;
          statusEl.style.color = '#dc2626';
        }
      }
      renderGuideAttachChips();
      document.getElementById('guideFileInput').value = '';
    }

    function initGuideDropZone() {
      const zone = document.getElementById('guideDropZone');
      const overlay = document.getElementById('guideDropOverlay');
      if (!zone) return;
      ['dragenter', 'dragover'].forEach(evt => zone.addEventListener(evt, e => {
        e.preventDefault(); e.stopPropagation();
        overlay.style.display = 'flex';
      }));
      ['dragleave', 'drop'].forEach(evt => zone.addEventListener(evt, e => {
        e.preventDefault(); e.stopPropagation();
        overlay.style.display = 'none';
      }));
      zone.addEventListener('drop', e => {
        handleGuideFileInput(e.dataTransfer.files);
      });
    }

    function buildGuidePrompt(question, contextItems, history, attachedFiles) {
      const MAX_CHARS_PER_ITEM = 12000;
      const tokenGroups = getTokenGroups(question);
      const context = contextItems.map(it => {
        const snippet = extractRelevantSnippet(it.body, tokenGroups, MAX_CHARS_PER_ITEM);
        const truncated = snippet.length < it.body.length;
        return `[출처: ${it.doc} — ${it.chapter}]\n${truncated ? '(...중간 발췌...)\n' : ''}${snippet}${truncated ? '\n(...생략...)' : ''}`;
      }).join('\n\n---\n\n');
      const system = '너는 한국 학교 행정실의 급여 담당자를 돕는 도우미다. 아래에 주어진 지침 원문(과 첨부 파일이 있다면 그 내용)을 근거로 답하고, ' +
        '원문에 없는 내용은 추측하지 말고 "제공된 지침 원문에서 확인 못함"이라고 명시해라. 답변 끝에 어느 문서·장(또는 첨부 파일)을 근거로 했는지 표시해라. ' +
        '이전 대화가 주어지면 그 문맥(예: "그 경우는?" 같은 후속 질문)을 이어서 답해라. ' +
        '이 화면은 마크다운을 지원하지 않으니 **굵게**ㆍ## 제목ㆍ코드블록 같은 마크다운 기호를 쓰지 말고 순수 텍스트로만 답해라. 목록이 필요하면 "- " 대신 "· "를 써라.';

      const recentHistory = (history || []).slice(-GUIDE_CHAT_MAX_TURNS_IN_PROMPT);
      const historyBlock = recentHistory.length
        ? `[이전 대화]\n${recentHistory.map(t => `질문: ${t.question}\n답변: ${t.answer}`).join('\n\n')}\n\n`
        : '';

      const files = attachedFiles || [];
      const attachBlock = files.length
        ? `[첨부 파일]\n${files.map(f => `--- ${f.name}${f.truncated ? '(일부만 표시됨)' : ''} ---\n${f.text}`).join('\n\n')}\n\n`
        : '';

      const question2 = context
        ? `${historyBlock}${attachBlock}[관련 지침 원문]\n${context}\n\n[질문]\n${question}`
        : `${historyBlock}${attachBlock}[질문]\n${question}\n\n(주의: 이 질문과 관련된 지침을 찾지 못했다. ${files.length ? '첨부 파일을 우선 근거로 답하고, 없으면' : ''} 일반 지식으로 답하되, 반드시 "이 앱에 저장된 지침 원문에서는 관련 조항을 찾지 못했다"고 먼저 밝혀라.)`;
      return { system, question: question2 };
    }

    function escapeHtmlGuideChat(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // 히스토리 전체를 다시 그린다 — 매 턴마다 채팅창처럼 위에서부터 쌓인 대화를 보여준다.
    function renderGuideChat() {
      const answerEl = document.getElementById('guideAiAnswer');
      answerEl.innerHTML = guideChatHistory.map(t => `
        <div class="guide-chat-turn">
          <div class="guide-chat-q">Q. ${escapeHtmlGuideChat(t.question)}</div>
          <div class="guide-chat-a">${escapeHtmlGuideChat(t.answer)}</div>
          <div class="guide-chat-source">${escapeHtmlGuideChat(t.sources)}</div>
        </div>
      `).join('');
      answerEl.scrollTop = answerEl.scrollHeight;
      document.getElementById('guideAiResetBtn').style.display = guideChatHistory.length ? 'inline-block' : 'none';
    }

    function resetGuideChat() {
      guideChatHistory = [];
      guideAttachedFiles = [];
      renderGuideChat();
      renderGuideAttachChips();
      document.getElementById('guideAiAnswerWrap').style.display = 'none';
      document.getElementById('guideAiStatus').textContent = '';
      document.getElementById('guideAttachStatus').textContent = '';
    }

    // LLM이 마크다운(**굵게**, ## 제목, 코드블록 등)을 섞어 보내면 이 앱은 마크다운 렌더러가
    // 없어서 별표ㆍ샵 기호가 그대로 화면에 찍힌다. 시스템 프롬프트로 먼저 자제를 요청하지만
    // (아래 buildGuidePrompt), 그래도 섞여 나올 수 있어 화면에 찍기 전에 한 번 더 걸러낸다.
    function stripMarkdown(text) {
      return text
        .replace(/```[\s\S]*?```/g, m => m.replace(/```/g, '')) // 코드블록 울타리만 제거, 내용은 유지
        .replace(/(\*\*|__)(.*?)\1/g, '$2')   // **굵게**, __굵게__
        .replace(/(?<!\*)\*(?!\*)([^*\n]+)\*(?!\*)/g, '$1') // *기울임*
        .replace(/`([^`]+)`/g, '$1')          // `인라인 코드`
        .replace(/^#{1,6}\s+/gm, '')          // ## 제목
        .replace(/^>\s?/gm, '')               // > 인용
        .replace(/^[-*+]\s+(?=\S)/gm, '· ');  // - 목록 → 가운뎃점
    }

    async function askGuideAi() {
      const providerKey = document.getElementById('guideAiProvider').value;
      const provider = GUIDE_AI_PROVIDERS[providerKey];
      const key = document.getElementById('guideAiKey').value.trim();
      const model = getSelectedModel() || provider.defaultModel;
      const base = document.getElementById('guideAiBase').value.trim();
      const question = document.getElementById('guideAiQuestion').value.trim();
      const statusEl = document.getElementById('guideAiStatus');
      const btn = document.getElementById('guideAiAskBtn');
      const wrap = document.getElementById('guideAiAnswerWrap');

      if (provider.needKey && !key) { statusEl.textContent = '⚠️ API 키를 입력하세요.'; statusEl.style.color = '#dc2626'; return; }
      if (!question) { statusEl.textContent = '⚠️ 질문을 입력하세요.'; statusEl.style.color = '#dc2626'; return; }

      saveGuideAiSettings();
      statusEl.textContent = '⏳ 지침 검색 중...';
      statusEl.style.color = 'var(--text-muted)';
      btn.disabled = true;
      wrap.style.display = 'block';
      document.getElementById('guideAiQuestion').value = '';

      try {
        const contextItems = retrieveGuideContext(question);
        const { system, question: fullQuestion } = buildGuidePrompt(question, contextItems, guideChatHistory, guideAttachedFiles);

        statusEl.textContent = '⏳ ' + provider.label + '에 질문 중...';
        // 챕터 전문을 통째로 보내다 보니 요청이 커서 API 쪽 "요청이 너무 많다"(429)나 일시적
        // 과부하(503)를 실제로 종종 만난다 — 몇 초 기다렸다 자동으로 다시 시도한다(최대 2회).
        const RETRY_STATUSES = [429, 503];
        const RETRY_DELAYS_MS = [3000, 8000];
        let resp, data;
        for (let attempt = 0; ; attempt++) {
          resp = await fetch(provider.endpoint(base), {
            method: 'POST',
            headers: provider.headers(key),
            body: provider.body(model, system, fullQuestion),
          });
          data = await resp.json().catch(() => null);
          if (resp.ok || !RETRY_STATUSES.includes(resp.status) || attempt >= RETRY_DELAYS_MS.length) break;
          const waitSec = RETRY_DELAYS_MS[attempt] / 1000;
          statusEl.textContent = `⏳ 요청이 몰려서(HTTP ${resp.status}) ${waitSec}초 후 자동 재시도... (${attempt + 1}/${RETRY_DELAYS_MS.length})`;
          await new Promise(r => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        }
        if (!resp.ok) {
          const msg = (data && (data.error?.message || data.message)) || ('HTTP ' + resp.status);
          const hint = resp.status === 429 ? ' (API 요청 한도 초과 — 무료 요금제라면 잠시 후 다시 시도하거나, 프롬프트가 커서 그런 것이라면 관련 챕터 수를 줄이는 것도 방법입니다)' : '';
          throw new Error(msg + hint);
        }
        const text = provider.parse(data) || '(응답에서 답변 텍스트를 찾지 못했습니다)';
        const answer = stripMarkdown(text);
        const sources = contextItems.length
          ? '참고한 근거: ' + contextItems.map(it => it.chapter).join(' · ')
          : '⚠️ 이 질문과 관련된 지침 발췌를 볼트에서 찾지 못해, 일반 지식으로만 답했습니다 — 반드시 원문을 직접 확인하세요.';
        guideChatHistory.push({ question, answer, sources });
        renderGuideChat();
        statusEl.textContent = sources;
        statusEl.style.color = 'var(--text-muted)';
      } catch (err) {
        statusEl.textContent = '❌ 오류: ' + err.message;
        statusEl.style.color = '#dc2626';
        document.getElementById('guideAiQuestion').value = question; // 실패했으니 다시 보낼 수 있도록 입력값 복원
        if (!guideChatHistory.length) wrap.style.display = 'none';
      } finally {
        btn.disabled = false;
      }
    }

    window.addEventListener('DOMContentLoaded', () => {
      initGuideTabOnce();
      loadGuideAiSettings();
      initGuideDropZone();
    });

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
          <select style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px; max-width:260px;" onchange="updateTenureExclusion(${e.id}, 'type', this.value)">
            ${Object.entries(LEAVE_TYPES).map(([k, v]) => `<option value="${k}" ${e.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <input type="date" value="${e.start}" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px;" min="1970-01-01" max="2099-12-31" onchange="sanitizeDateInput(this); updateTenureExclusion(${e.id}, 'start', this.value)">
          <span style="font-size:12px; color:#94a3b8;">~</span>
          <input type="date" value="${e.end}" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; font-size:12px;" min="1970-01-01" max="2099-12-31" onchange="sanitizeDateInput(this); updateTenureExclusion(${e.id}, 'end', this.value)">
          <button type="button" onclick="removeTenureExclusion(${e.id})" style="border:none; background:#fee2e2; color:#b91c1c; border-radius:6px; padding:4px 8px; font-size:11.5px; cursor:pointer;">삭제</button>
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
          <label class="allowance-label"><input type="checkbox" id="chkFamily" onchange="calculate()"> 가족수당</label>
          <div class="allowance-input-wrap"><input type="number" id="valFamily" class="allowance-input" value="0" readonly style="background:#f1f5f9;"> 원</div>
        </div>
        <div class="family-box">
          <label style="display:flex; align-items:center; gap:6px;"><input type="checkbox" id="chkFamilySpouse" onchange="calculate()"> 배우자 (월 40,000원)</label>
          <label style="display:flex; align-items:center; gap:6px;">자녀수 <input type="number" id="numFamilyChildren" min="0" value="0" class="allowance-input" style="width:55px;" oninput="calculate()"> 명 (첫째 5만/둘째 8만/셋째~ 1인당 12만)</label>
          <label style="display:flex; align-items:center; gap:6px;">기타 부양가족(부모 등) <input type="number" id="numFamilyOthers" min="0" value="0" class="allowance-input" style="width:55px;" oninput="calculate()"> 명 (1인당 2만원)</label>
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
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJikgeup" checked onchange="calculate()"> 직급보조비 (지침)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJikgeup" class="allowance-input" value="${jikgeup}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsokAdd" checked onchange="calculate()"> 정근수당가산금 (근속연수 연동, 20년↑ 추가가산금 자동 합산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsokAdd" class="allowance-input" value="${geunsokAdd}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJeonggeun" onchange="calculate()"> 정근수당 (1·7월 지급, 근속연수별 본봉의 10~50% — 미리보기용, 해당 월이 아니어도 표시 가능)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJeonggeun" class="allowance-input" value="${jeonggeunAmt}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" checked onchange="calculate()"> 시간외근무수당 정액분 (10시간, 기준호봉 단가로 자동 — 고쳐 쓸 수 있음)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${getOvertimeFixedDefault(type, grade, basePay)}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeExtra" onchange="calculate()"> 시간외근무수당 초과분 (10시간 초과분, 시간 입력 시 자동계산)</label>
            <div class="allowance-input-wrap">
              <input type="number" id="valOvertimeExtraHours" class="allowance-input" style="width:70px;" value="0" min="0" step="0.5" oninput="calculate()"> 시간
              <input type="hidden" id="valOvertimeExtraAmount" value="0">
            </div>
          </div>
          <div class="allowance-row">
            <div class="allowance-label"></div>
            <div class="allowance-input-wrap" id="overtimeExtraDisplay" style="font-size:12px; color:#6b7280;">시간당 약 0원 × 0시간 = 0원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDaewoo" onchange="calculate()"> 대우공무원수당 (대우공무원 선발자만, 본봉의 4.1%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDaewoo" class="allowance-input" value="${Math.round(basePay * 0.041)}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSeonggwa" onchange="calculate()"> 성과상여금 (연1회, 등급별 차등 지급 — 자동계산 불가, 직접 입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSeonggwa" class="allowance-input" value="0" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="calculate()"> 명절휴가비 (설·추석, 본봉의 60% — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${Math.floor(basePay * 0.6)}" oninput="calculate()"> 원</div>
          </div>
          ${familyAllowanceBoxHtml()}
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHazard" onchange="calculate()"> 위험수당 (해당 직무자만, 월 4~6만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHazard" class="allowance-input" value="${allowanceDefaults.hazardStaff}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukjik" checked onchange="calculate()"> 특수직무수당(학교운영)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukjik" class="allowance-input" value="${allowanceDefaults.teukjik}" oninput="calculate()"> 원</div>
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
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGyojik" checked onchange="calculate()"> 교직수당</label>
            <div class="allowance-input-wrap"><input type="number" id="valGyojik" class="allowance-input" value="${allowanceDefaults.gyojik}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDamim" onchange="calculate()"> 담임수당 (교직수당가산금4)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDamim" class="allowance-input" value="${allowanceDefaults.damim}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkBojik" onchange="calculate()"> 보직교사수당 (교직수당가산금2)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBojik" class="allowance-input" value="${allowanceDefaults.bojik}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSpecialEdu" onchange="calculate()"> 특수학급 담당 가산금 (교직수당가산금3)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSpecialEdu" class="allowance-input" value="${allowanceDefaults.specialEdu}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSilgwa" onchange="calculate()"> 실과담당교원수당 (교직수당 가산금5, 호봉별 25,000~50,000원 — 기계·전자공고 해당자는 10,000원 더 넣으세요)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSilgwa" class="allowance-input" value="${getSilgwaAmount(hobong)}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkBogeon" onchange="calculate()"> 보건교사수당 (교직수당가산금6)</label>
            <div class="allowance-input-wrap"><input type="number" id="valBogeon" class="allowance-input" value="${allowanceDefaults.bogeon}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGyeomim" onchange="calculate()"> 겸임수당 (교직수당가산금7, 병설유치원/학교 겸임 교장·교감 — 교장 10만/교감 5만)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGyeomim" class="allowance-input" value="${allowanceDefaults.gyeomim}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkYeongyang" onchange="calculate()"> 영양교사수당 (교직수당가산금8, 경력 30년+55세 이상은 5만원 가산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valYeongyang" class="allowance-input" value="${allowanceDefaults.yeongyang}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkWonro" onchange="calculate()"> 원로수당 (교육경력 30년+55세 이상)</label>
            <div class="allowance-input-wrap"><input type="number" id="valWonro" class="allowance-input" value="${allowanceDefaults.wonro}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsokAdd" checked onchange="calculate()"> 정근수당가산금 (근속연수 연동, 20년↑ 추가가산금 자동 합산)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsokAdd" class="allowance-input" value="${geunsokAdd}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJeonggeun" onchange="calculate()"> 정근수당 (1·7월 지급, 근속연수별 본봉의 10~50% — 미리보기용, 해당 월이 아니어도 표시 가능)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJeonggeun" class="allowance-input" value="${jeonggeunAmt}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeFix" onchange="calculate()"> 시간외근무수당 정액분 (10시간, 기준호봉 단가로 자동 — 고쳐 쓸 수 있음)</label>
            <div class="allowance-input-wrap"><input type="number" id="valOvertimeFix" class="allowance-input" value="${getOvertimeFixedDefault(type, grade, basePay)}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkOvertimeExtra" onchange="calculate()"> 시간외근무수당 초과분 (10시간 초과분, 시간 입력 시 자동계산)</label>
            <div class="allowance-input-wrap">
              <input type="number" id="valOvertimeExtraHours" class="allowance-input" style="width:70px;" value="0" min="0" step="0.5" oninput="calculate()"> 시간
              <input type="hidden" id="valOvertimeExtraAmount" value="0">
            </div>
          </div>
          <div class="allowance-row">
            <div class="allowance-label"></div>
            <div class="allowance-input-wrap" id="overtimeExtraDisplay" style="font-size:12px; color:#6b7280;">시간당 약 0원 × 0시간 = 0원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkDaewoo" onchange="calculate()"> 대우공무원수당 (대우교원 선발자만, 본봉의 4.1%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valDaewoo" class="allowance-input" value="${Math.round(basePay * 0.041)}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSeonggwa" onchange="calculate()"> 성과상여금 (연1회, 등급별 차등 지급 — 자동계산 불가, 직접 입력)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSeonggwa" class="allowance-input" value="0" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="calculate()"> 명절휴가비 (설·추석, 본봉의 60% — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${Math.floor(basePay * 0.6)}" oninput="calculate()"> 원</div>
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
            <div class="allowance-input-wrap"><input type="number" id="valBasePay" class="allowance-input" value="${basePay}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGeunsok" checked onchange="calculate()"> 근속수당 (근속연수 연동)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGeunsok" class="allowance-input" value="${geunsok}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkMeal" checked onchange="calculate()"> 정액급식비 (월 16만원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valMeal" class="allowance-input" value="${allowanceDefaults.meal}" oninput="calculate()"> 원</div>
          </div>
          ${familyAllowanceBoxHtml()}
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHolidayBonus" onchange="calculate()"> 명절휴가비 (설·추석 각 1,072,250원 — 1년치 표에는 지급월에만 표시)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHolidayBonus" class="allowance-input" value="${allowanceDefaults.holidayBonusPublic}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkHazard" ${info.hazard ? 'checked' : ''} onchange="calculate()"> 위험수당 (영양사·조리사·조리실무사)</label>
            <div class="allowance-input-wrap"><input type="number" id="valHazard" class="allowance-input" value="${allowanceDefaults.hazardPublic}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkLicense" ${info.license ? 'checked' : ''} onchange="calculate()"> 영양사 면허가산수당 (1유형 기본급의 5%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valLicense" class="allowance-input" value="${allowanceDefaults.license}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkJagyeok" ${info.jagyeok ? 'checked' : ''} onchange="calculate()"> 자격가산수당 (2유형 기본급의 5%)</label>
            <div class="allowance-input-wrap"><input type="number" id="valJagyeok" class="allowance-input" value="${allowanceDefaults.jagyeok}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkSikSaeng" ${info.sikSaeng ? 'checked' : ''} onchange="calculate()"> 식생활지도수당 (영양사)</label>
            <div class="allowance-input-wrap"><input type="number" id="valSikSaeng" class="allowance-input" value="${allowanceDefaults.sikSaeng}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukSu" ${info.teukSuJiwon ? 'checked' : ''} onchange="calculate()"> 특수교육지원수당 (특수교육실무원)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukSu" class="allowance-input" value="${allowanceDefaults.teukSu}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukbyul" ${info.teukbyul ? 'checked' : ''} onchange="calculate()"> 특별근무수당 (영양사·조리사·조리실무사, 단설유치원·2·3식 급식학교)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukbyul" class="allowance-input" value="${allowanceDefaults.teukbyul}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGongdong" ${info.gongdong ? 'checked' : ''} onchange="calculate()"> 공동관리수당 (공동관리 영양사, 10개월 지급·1·8월 제외)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGongdong" class="allowance-input" value="${allowanceDefaults.gongdong}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkTeukSuUpmu" ${info.teuksuUpmu ? 'checked' : ''} onchange="calculate()"> 특수업무수당 (전담사서 등 자격증 소지자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valTeukSuUpmu" class="allowance-input" value="${allowanceDefaults.teukSuUpmu}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkGasSafety" onchange="calculate()"> 가스안전관리자수당 (가스안전관리자로 선임된 자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valGasSafety" class="allowance-input" value="${allowanceDefaults.gasSafety}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row">
            <label class="allowance-label"><input type="checkbox" id="chkRemoteArea" onchange="calculate()"> 원격지근무수당 (전보로 배치된 도서지역 근무자)</label>
            <div class="allowance-input-wrap"><input type="number" id="valRemoteArea" class="allowance-input" value="${allowanceDefaults.remoteArea}" oninput="calculate()"> 원</div>
          </div>
          <div class="allowance-row" style="flex-direction:column; align-items:stretch; gap:4px; background:#eef6ff; border-radius:8px; padding:10px 12px;">
            <label class="allowance-label"><input type="checkbox" id="chkAdjeokjeong" disabled> 적정임금 인상분 (’27년 시행 예정 — 월정액임금이 적정임금에 못 미치는 경우 자동 인상, 미리보기)</label>
            <div id="adjeokjeongDisplay" style="font-size:12px; color:#3b5b92;">-</div>
            <input type="hidden" id="valAdjeokjeong" value="0">
          </div>
          <div class="allowance-row" style="flex-direction:column; align-items:stretch; gap:6px; background:#fef9e7; border-radius:8px; padding:10px 12px;">
            <label class="allowance-label"><input type="checkbox" id="chkGongjeong" disabled> 🏷️ 공정수당 (’27년 시행 예정 — 위 "입사일·근속연수 산정 기준일"의 계약기간이 1년 미만이면 자동 대상 판정, 계약 만료 시 일시 지급, 미리보기)</label>
            <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:12.5px; color:#475569;">
              <label>주 근무시간 <input type="number" id="gongjeongHours" value="40" oninput="calculate()" style="border:1px solid #cbd5e1; border-radius:6px; padding:4px 6px; width:60px;"></label>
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
        <label class="allowance-label"><input type="text" class="custom-deduct-title" placeholder="공제 항목명" style="border:1px solid #cbd5e1; border-radius:6px; padding:5px 8px; font-size:12.5px; width:100%;" oninput="calculate(); calcYearly();"></label>
        <div class="allowance-input-wrap">
          <input type="number" class="custom-deduct-amount allowance-input" value="0" oninput="calculate(); calcYearly();"> 원
          <button type="button" onclick="removeCustomDeduct('${id}')" style="border:none; background:none; color:#94a3b8; font-size:15px; cursor:pointer; padding:0 2px;">×</button>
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
  