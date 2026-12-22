# 홍성군 대형폐기물 배출 도우미

버릴 물건을 고르면 **스티커 수수료와 내놓는 방법**을 알려 주는 웹페이지입니다.
주소: https://hongseong-reuse.github.io/hongseong-waste/

1. 무엇을 버리는지 고릅니다. 이름으로 찾거나, 이름을 모르면 쓰임새로 찾습니다.
2. 크기에 따라 값이 다른 물건만 크기를 묻습니다.
3. 여러 개를 담으면 수수료 합계와 내놓는 방법(스티커, 빼기 앱, 폐가전 무상수거)이 나옵니다.

서버와 AI가 필요 없는 정적 페이지입니다. 담은 물건은 그 휴대폰에만 저장되고 밖으로 나가지 않습니다.
처음에는 사진을 찍으면 AI가 물건을 알아맞히는 방식이었습니다. 자주 틀리고 맥의 메모리를 계속 차지해서 2026-12-22에 질문 방식으로 바꿨습니다.

## 폴더

| 위치 | 하는 일 |
|---|---|
| `public/index.html`, `css/`, `js/` | 화면 |
| `public/data/pricelist.js` | 조례 별표1의 품목, 규격, 수수료 (**금액의 유일한 근거**) |
| `public/data/ppeggi.js` | 빼기 앱에서 고르는 순서 |
| `public/data/contacts.js` | 문의 전화 |
| `public/data/ask.js` | 자주 버리는 물건, 쓰임새 갈래, 보통 부르는 이름과 별명 |
| `public/data/ask-sizes.js` | 크기 질문의 쉬운 말과 재는 법 |
| `tests/`, `tools/` | 시험, 한 파일짜리 미리보기 만들기 |
| `server.mjs` | 맥에서 `public/`을 내보내는 작은 서버 (`waste.bajaetrading.xyz`) |

## 고치기

- **수수료가 바뀌면** `pricelist.js`의 `specs: [["규격", 수수료]]`를 고칩니다. 수수료가 `null`이면 면제입니다. `tests/fixtures/pricelist.main.js`도 같은 내용으로 바꿔야 시험이 통과합니다.
- **읍·면 전화번호**는 `contacts.js`의 `towns`에 있습니다. 홍성군 누리집의 읍·면 대표전화이고, 바뀌면 `tests/run.mjs`의 번호도 함께 고칩니다.
- **주민이 쓰는 다른 이름**은 `ask.js`의 별명에 넣으면 검색됩니다.

고친 뒤에는 시험을 돌립니다.

```bash
node tests/run.mjs
```

화면까지 시험하려면 서버를 띄운 채 `python3 tests/browser.py http://localhost:8787/`을 돌립니다(Playwright 필요).

## 공개

`main`에 올리면 `.github/workflows/pages.yml`이 `public/`을 GitHub Pages로 내보냅니다. 1~2분 걸립니다.

## 확인이 필요한 문구

조례에 자세한 기준이 없어 쉬운 말로 풀어 쓴 곳입니다. 담당 부서의 기준과 다르면 `ask-sizes.js`에서 고칩니다.

- 장롱 '1쪽당': 따로 떼어지는 한 덩어리를 한 쪽이라고 설명함
- 의자 대·중·소의 예시, 책상 양수·편수, 책장 '90cm×180cm'
- 보일러 '16㎉/h': 조례 표의 단위 그대로 둠
- 러닝머신: 수수료가 없지만 폐가전 무상수거 대상인지 몰라 환경과 문의로 안내함
