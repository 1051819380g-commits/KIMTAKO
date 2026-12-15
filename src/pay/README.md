# 급여 시뮬레이터 엔진 원본

출처: payroll-simulator-app(학교급여시뮬레이터, 커밋 dda7e39, 2026-09-16)의 `renderer/app.js`, `renderer/ihaengnyul-table.js`, `config/rates-config.json`.
- `app.orig.js`가 원본 그대로이고, `fix_pay.py`가 2026-12-15 현행화 수정(간이세액표·시간외 기준호봉·실과 가산금·정근수당 신규 비례·퇴직수당 1년 미만·연금 재직기간 상한·일시금 과세 범위·이행률 33년·적정임금 2027·조리실무사 자격가산 제외)을 해서 `app.js`·`rates-config.json`을 만든다. 점검: `node paytest.js`.
- 근로소득 간이세액표는 `ganise-2026.js`(소득세법 시행령 별표2 원표). 개정되면 이 파일만 바꾼다.
- 계산 코드는 수정 스크립트 밖에서 손으로 고치지 않는다. `make_pay.py`가 급여길잡이(AI·지침 원문) 부분만 잘라 내고, 화면 단추가 부르는 함수 이름만 `TKPAYF.`로 바꿔 묶는다.
- 매년 요율·봉급표는 `rates-config.json`만 고친 뒤 `python3 -I make_pay.py` → 빌드.
