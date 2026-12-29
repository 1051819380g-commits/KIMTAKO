# KIMTAKO 저장소 안내 (Claude 세션용)

## 실 배치도는 이 저장소에서 고치지 않는다 (2026-11-29부터)
- 남제학원 실 배치도는 **`1051819380g-commits/namje` 저장소의 `index.html`** 로 옮겼다.
  새 주소: https://namje.pages.dev (Cloudflare Pages, `namje` 저장소 main 브랜치에서 자동 배포)
- 2026-11-30 사용자 요청으로 `baechi.html`(옛 주소 넘김 페이지)도 지웠다. 이 저장소 주소(gn-edu-checklist.pages.dev)에서는 업무 체크리스트만 연다.
  배치도 파일을 이 저장소에 다시 넣지 말 것. 배치도 수정은 `namje` 저장소에서 한다.
- 학교 공유 자료(Firebase)는 그대로이므로 옮긴 뒤에도 자료는 같다.

## 이 저장소에 남는 것
- 공개 주소: https://gn-edu-checklist.pages.dev (Cloudflare Pages, main 자동 배포). 옛 github.io/KIMTAKO는 gh-redirect 브랜치가 새 주소로 넘김.
- `_redirects`: 저장소 안내 파일(CLAUDE.md)이 주소로 열리지 않게 첫 화면으로 돌림.
- `index.html`(공개판), `test.html`(시험판) 흐름도 페이지와 `tools/` — 계속 이 저장소에서 작업한다.
- 2026-12-04부터 **공개판 도구 모음은 AI 품의(pumui)만**, 2026-12-15부터 **급여 시뮬레이터(pay)·호봉 획정·정산(hb), 2026-12-29부터 통학차량 노선도(bus)를 더해 넷**만 둔다(사용자 결정). test.html로 index.html을 다시 만들 때 index의 TKMETA tools를 pumui·pay·hb·bus로 다시 줄이고, 사용법의 도구 안내 문구도 그 넷만 남긴다(mkpub.py가 함). tools/app.js는 두 판이 같이 쓰지만 TKMETA에 없는 도구는 공개판에서 열리지 않는다(달력으로 돌아감).
- 2026-12-15 `functions/api/oil.js`(Cloudflare Pages 함수): 오피넷 시도별 평균 유가(현재) 중계. 국내여비 계산기(yb)의 '오피넷 유가 가져오기'가 `/api/oil?sido=09&prod=B027`(시도) 또는 `sido=00`(전국, 오피넷 출장유류비 계산기 기준)으로 부른다. 어느 기준을 쓸지는 학교마다 달라 화면에서 고른다. 오피넷 키는 Cloudflare Pages 설정 값(비밀) `OPINET_KEY`에만 두고 저장소에 넣지 않는다. 오피넷 무료 API는 과거 날짜 유가를 주지 않는다(현재값만). 키는 `code=`로 보내야 값이 온다(문서의 `certkey=`만으로는 빈 결과).
- 2026-12-15 `.github/workflows/oil.yml`: 매일 정오(KST 12:00)에 `.github/scripts/oil.py`가 오피넷 시도별 평균 유가를 `tools/oil/<연도>.json`에 덧붙여 커밋한다(키는 GitHub 저장소 비밀 값 `OPINET_KEY`). 국내여비 계산기는 출장 시작일 저장값을 먼저 쓰고, 없으면 `/api/oil` 현재값을 쓴다. 이 커밋은 봇이 main에 올리니, 손으로 올리기 전에 `git pull --rebase` 먼저.
