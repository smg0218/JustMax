# 테스트 (스포일러)

이 브랜치는 메인에 `tests/`, `reports/`, `docs/`를 더한 것입니다. 메인이 바뀌면 `git merge main`으로 따라가고, 반대로 이 브랜치를 메인에 합치지는 않습니다.

[Playwright](https://playwright.dev)가 필요합니다: `npm i --no-save playwright && npx playwright install chromium`

| 파일 | 내용 |
| --- | --- |
| `all.sh` | 전부 실행 |
| `solve.mjs`, `solve2.mjs` | 100개 스테이지를 실제 입력으로 푸는 테스트 |
| `regress.mjs` | 고친 버그가 다시 생기지 않는지 검사 |
| `layout.mjs` | 화면 크기 20종에서 잘림과 겹침 검사 |
| `webdriver.mjs` | Firefox와 WebKitGTK 어댑터 (`ENGINE=firefox` 또는 `webkit`) |
| `font.sh` | 제목 글꼴을 게임에 쓰는 글자만 담아 다시 생성 |

## 영어판
- `GLANG=en node tests/solve.mjs`, `GLANG=en node tests/layout.mjs`: 영어로 돌린다.
- `node tests/english.mjs`: 영어로 했을 때 화면과 힌트에 한글이 남는지 본다.
