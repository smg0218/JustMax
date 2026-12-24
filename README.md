# Just Max

화면에 있는 모든 것을 **최댓값**으로 만들면 클리어. 그게 전부인 100스테이지 웹 퍼즐 게임입니다.

**▶ 플레이: https://smg0218.github.io/JustMax/**

- 0~100이면 100으로, 0~23:59면 23:59로. 무엇이든 끝까지 올리세요.
- 위쪽의 `MAX 1/3` 표시는 올려야 할 것의 진짜 개수입니다. 눈에 보이는 개수와 다르면 어딘가 숨어 있습니다.
- 50번까지는 기초입니다. 50번을 깨면 처음 화면에 50에서 시작하는 게이지가 하나 더 생기고, 그것까지 끝까지 올리면 51~100번이 열립니다.
- 막히면 힌트를 볼 수 있고, 마지막 힌트까지 보면 건너뛸 수 있습니다.
- 마우스와 터치 모두 지원합니다. 진행 상황은 브라우저에만 저장됩니다.

## 실행

설치나 빌드가 필요 없는 정적 웹페이지입니다. 저장소 폴더에서 아무 웹 서버나 켜면 됩니다.

```bash
python3 -m http.server 8000
```

## 구조

| 경로 | 내용 |
| --- | --- |
| `js/core.js` | 게임 엔진 (`Stage`, `Gauge`) |
| `js/stages/ch1.js` ~ `ch10.js` | 스테이지 10개씩, 총 100개 |
| `js/stages/finale.js` | 100번 |
| `js/stages/lib.js` | 51번부터 쓰는 공용 도구 |
| `js/app.js` | 홈, 스테이지 목록, 플레이 화면 |
| `js/pals.js` | 마스코트와 고양이 |
| `js/version.js` | 버전 |
| `tests/solve.mjs`, `solve2.mjs` | 100개 스테이지를 실제 마우스 입력으로 푸는 자동 테스트 (**스포일러**) |
| `tests/layout.mjs` | 화면 크기 20종에서 잘림·겹침 검사 |
| `tests/webdriver.mjs` | 같은 풀이 테스트를 Firefox와 WebKitGTK에서 돌리는 어댑터 (`ENGINE=firefox` 또는 `webkit`) |
| `fonts/` | 게임에 쓰는 글자만 담은 제목 글꼴 (`tests/font.sh`로 생성) |
| `reports/` | 클리어 테스트 보고서와 버그 보고서 (**스포일러**) |

스테이지는 이렇게 추가합니다.

```js
{ title: '둘 다', sub: '전부 최대가 되어야 합니다.', hints: ['첫 힌트', '정답에 가까운 힌트'],
  setup(s) { s.gauge({ y: 42 }); s.gauge({ y: 68, angle: 180 }); } }
```

테스트는 [Playwright](https://playwright.dev)가 필요합니다: `npm i --no-save playwright && npx playwright install chromium && npm test`

## 버전 규칙

- 전체에 영향을 주는 변경(UI 개편, 스테이지 개편·추가): 가운데 숫자
- 작은 변경(버그 수정, 기존 기능 수정, 색상 변경): 마지막 숫자
- 1.0.0 전까지는 끝에 `Beta`

변경 내역은 [CHANGELOG.md](CHANGELOG.md)에 있습니다.

## 라이선스

[MIT](LICENSE). 제목 글꼴 Black Han Sans는 [SIL OFL 1.1](fonts/OFL.txt)을 따릅니다.
