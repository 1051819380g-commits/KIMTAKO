# 급여 시뮬레이터 엔진 원본

출처: payroll-simulator-app(학교급여시뮬레이터, 커밋 dda7e39, 2026-09-16)의 `renderer/app.js`, `renderer/ihaengnyul-table.js`, `config/rates-config.json`.
- 계산 코드(app.js)는 글자를 고치지 않는다. `make_pay.py`가 급여길잡이(AI·지침 원문) 부분만 잘라 내고, 화면 단추가 부르는 함수 이름만 `TKPAYF.`로 바꿔 묶는다.
- 매년 요율·봉급표는 `rates-config.json`만 고친 뒤 `python3 -I make_pay.py` → 빌드.
