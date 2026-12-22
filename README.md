# 루미나 정령학교 홈페이지

별도 빌드 없이 실행하는 정적 사이트입니다. 홈페이지 폴더에서 `python3 -m http.server 8001 --bind 127.0.0.1`을 실행한 뒤 [로컬 홈](http://localhost:8001/)을 엽니다. 게임은 별도 프로젝트로 로컬 포트 8000을 사용합니다.

## 수정할 파일

| 작업 | 파일 | 관리 방법 |
| --- | --- | --- |
| 상단 메뉴, 로고, 게임 주소, 모바일 메뉴, 하단 링크 | `js/site.js` | 메뉴 키는 HTML 파일명과 일치시킵니다. 각 페이지의 `body[data-section]`이 현재 메뉴를 지정합니다. |
| 이전 주소 연결 | `js/site.js` | `legacyRoute`에서 예전 홈의 해시 주소를 처리합니다. |
| 소설 | `novel.html` | 원고는 `#novel` 안에서만 수정합니다. 장마다 고유한 `section id="c번호"`와 `h2`, 문단마다 `p`를 사용합니다. 목차와 장 이동은 자동 생성됩니다. 소설 본문은 한국어로 제공하며 읽던 위치와 보기 설정은 해당 브라우저에 저장합니다. 책장 넘기기 화면은 `js/pages.js`와 `css/pages.css`이며 같은 원고를 복사해 보여 주므로 따로 고칠 원고가 없습니다. |
| 개발노트 | `js/journal.js`, 각 글의 HTML | 글을 만든 뒤 `articles` 배열에 등록합니다. 배열 순서로 홈 세 편, 목록, 이전·다음 링크를 만듭니다. |
| 정령 소개 | `spirits.html`, 정령별 HTML, `js/site.js` | 정령별 탭은 `spirits`에서 관리합니다. 현재 퐁·휘리·뭉게의 1화만 공개합니다. 전체 스토리는 공개 경로 밖에 둡니다. |
| 스파이더 그래프 | `js/stats.js`, `css/stats.css` | 작은 먼지구름 기본 능력치와 공개 정령별 최댓값을 사용합니다. |
| 게임과 정령 소개 영상 | `game.html`, 정령별 HTML, `js/video.js` | 게임 소개의 `data-clip`은 videos 폴더 안의 MP4 파일명에서 확장자를 뺀 값입니다. 정령 소개 버튼은 `data-video` 경로를 사용합니다. |
| 공지와 업데이트 | `js/posts.js`, 각 글의 HTML | 글의 정적 본문과 검색 색인의 제목, 요약, 분류, 작성일을 함께 관리합니다. |
| 커뮤니티·팬아트 | `js/posts.js`, `js/board.js` | 저장 및 조회는 posts, 화면과 검색·페이지 이동은 board가 담당합니다. |
| 디자인 | `css/` | base는 공통 요소, sections는 홈과 카테고리, board·journal·reader·movies는 해당 기능별 스타일입니다. 휴대폰·태블릿 화면은 `device.css`에 모으고 모든 HTML에서 가장 마지막에 불러옵니다. |
| 휴대폰·태블릿 동작 | `js/site.js` | `followScroll`은 내려 읽을 때 상단을 숨기고, `mountSwipes`는 폭 700px 이하에서 나란한 카드를 옆으로 넘기게 합니다. |

## 페이지 추가와 저장 데이터

모든 HTML은 최상위에 둡니다. 비슷한 페이지를 복사하고 제목과 메뉴 키를 바꿉니다. 빈 header와 footer는 공통 스크립트가 채웁니다. 개발노트 본문의 footer는 글 사이 이동에 사용합니다. 스크립트는 defer로 실행하며 site를 먼저, 게시판 페이지는 posts 다음에 board를 불러옵니다.

커뮤니티와 팬아트는 브라우저 저장소 `lumina.posts.v1`을 공유합니다. 글 한 건은 분류, 제목, 본문, 밀리초 단위 작성 시각, 선택 이미지 순서의 배열입니다. 작성 시각은 글 주소의 ID로도 쓰입니다. 다른 브라우저, 도메인, 포트에서는 저장소가 달라집니다. 조회수는 집계하지 않습니다.

## Cloud Run 배포

홈페이지는 Cloud Run 서비스 `lumischool`(프로젝트 `starful-258005`, 리전 `us-central1`)에서 제공한다. 공개 주소는 https://lumischool.net/ 이고, Cloud Run 주소는 https://lumischool-350108786002.us-central1.run.app 이다. `lumischool.net`은 이 서비스에 도메인 매핑으로 연결되어 있다.

`Dockerfile`과 `nginx.conf`로 nginx 정적 이미지를 만들고, `cloudbuild.yaml`이 이미지를 올려 배포한다. 홈페이지 폴더에서 다시 배포한다.

```sh
gcloud builds submit --project starful-258005 --config=cloudbuild.yaml .
```

`.gcloudignore`와 `.dockerignore`는 개발용 `storyboard/`, `tools/`, `README.md`를 배포에서 뺀다. `nginx.conf`도 `/storyboard/` 요청에 404를 반환한다.

## 변경 후 확인

홈페이지 폴더에서 `node tools/verify.cjs`를 실행합니다. 이 검사는 정적 파일 경로와 스크립트 문법을 확인합니다. 브라우저에서는 모바일 메뉴, 목록과 상세 글 이동, 1화 공개 범위, 영상 재생과 닫기, 임시 글과 팬아트 저장을 따로 확인합니다.
