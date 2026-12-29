# 2027 등가교환

[앱 열기](https://deungga-gyohwan.no-name-note.workers.dev)

새해 목표를 얻는 대신, 같은 시간만큼 무엇을 포기할지 정하고 이미지로 저장하는 웹앱.

어떻게 만들었는지는 [만든 과정](docs/과정/README.md)에 정리함.

## 실행

```
npm start
```

브라우저에서 http://localhost:4173 을 엶. 설치할 것은 없고 Node.js와 파이썬만 있으면 됨.

## 테스트

```
npm test
```

## 구조

| 파일 | 하는 일 |
|---|---|
| `index.html`, `intro.css` | 첫 화면인 소개 페이지 |
| `app.html`, `style.css` | 목표를 적고 이미지를 만드는 앱 |
| `wrangler.jsonc`, `.assetsignore` | Cloudflare 배포 설정과 공개할 파일 목록. `npx wrangler deploy`로 배포 |
| `js/main.js` | 글꼴을 불러오고 시작 |
| `js/view.js` | 화면 전체 배치 |
| `js/artwork.js` | 완성 그림 그리기. 화면과 저장 이미지가 같이 씀 |
| `js/arrows.js` | 화살표 안의 내용과 누르는 버튼 |
| `js/panels.js` | 화살표를 눌렀을 때 펼쳐지는 입력 칸 |
| `js/controls.js` | 색 고르기, 이미지 저장, 처음부터 |
| `js/image.js` | 이미지(1080×1920) 저장과 공유 |
| `js/browser.js` | 휴대폰과 브라우저에 따라 저장 방식 정하기 |
| `js/tab-icon.js`, `images/icon.svg` | 탭 아이콘 휙이. 회색과 초록으로 번갈아 바뀜 |
| `js/site-link.js` | 이미지에 넣는 앱 주소 |
| `js/lines.js` | 화면과 이미지가 같이 쓰는 줄 나누기 |
| `js/text.js` | 글자 폭 재기 |
| `js/state.js` | 적은 내용 보관과 저장 |
| `js/time.js` | 양쪽 시간 맞추기 |
| `js/color.js` | 색과 글씨색 정하기 |
| `js/dom.js` | 화면 요소 만들기 |
| `js/constants.js` | 보기 목록과 개수 제한 |

적은 내용은 사용자 브라우저에만 저장되고, 서버로 보내지 않음.
