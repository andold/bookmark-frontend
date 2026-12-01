# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code(claude.ai/code)를 위한 안내 문서입니다.

## 필수 규칙 (항상 적용)

1. 모든 사용자 응답은 한글(한국어)로 한다.
2. 생성하는 모든 문서는 한글(한국어)로 작성한다.

코드 식별자, 명령어, 라이브러리 이름 같은 기술 용어는 원문 그대로 둔다.

## 개요

개인용 계층형 북마크 관리 프로그램의 프런트엔드입니다. React 18 + TypeScript 기반의 SPA이며 Create React App(`react-scripts` 5)으로 만들어졌습니다. 데이터는 모두 별도 백엔드에 있고, 백엔드는 `/terran/bookmark/...` 아래에 REST 엔드포인트를 제공합니다. UI 문구와 커밋 메시지는 주로 한국어입니다.

## 명령어

```bash
npm install
npm start                      # 개발 서버. API 호출은 http://dev.andold.kr 로 프록시됨 (package.json "proxy")
npm run build                  # 프로덕션 빌드를 build/ 에 생성
npm test                       # Jest (watch 모드)
npm test -- --watchAll=false   # 1회 실행
npm test -- -t "name"          # 이름으로 테스트 하나만 실행
```

- 테스트 작성 시 주의할 점:
  - `react-dnd` 계열은 ESM 전용 패키지라서 `package.json`의 `jest.transformIgnorePatterns`에서 변환 대상으로 빼 두었습니다. ESM 전용 패키지를 새로 쓰면 이 목록에 추가해야 합니다. Windows에서는 Jest가 패턴의 `/`를 경로 구분자로 바꾸므로 `[/\\]` 같은 문자 클래스를 쓰지 말고 `/`만 써야 합니다.
  - CRA는 `resetMocks: true`가 기본값이라 `jest.mock` 팩토리 안의 `jest.fn(구현)`은 테스트마다 구현이 지워집니다. 고정 응답이 필요하면 일반 함수를 쓰거나 `beforeEach`에서 구현을 지정합니다.
  - 백엔드 호출은 `src/App.test.tsx`처럼 `./repository/BookmarkRepository`를 mock 해서 막습니다.
- 개발 프록시는 두 가지가 함께 적용됩니다. `/api` 경로는 `src/setupProxy.js`가 `http://localhost:8080/bookmark`로 보내고, 그 밖의 요청(앱이 쓰는 `/terran/...` 포함)은 `package.json`의 `"proxy"`로 갑니다. `http-proxy-middleware`가 v3이므로 `createProxyMiddleware({ pathFilter, target, ... })` 형태로 써야 합니다. v2 방식인 `createProxyMiddleware('/api', {...})`는 오류가 납니다.
- `"homepage": "."` 설정 때문에 빌드 결과물은 상대 경로로 에셋을 참조합니다(하위 경로에서 서비스되기 때문).

## 빌드 결과물을 커밋함

`build/`는 일부러 git에 포함되어 있습니다(`.gitignore`에서 `/build`가 주석 처리됨). 서버에서는 빌드하지 않습니다. 리눅스 서버에서 `install-bookmark-frontend-linux.sh`가 저장소를 pull 한 뒤 `deploy-bookmark-frontend-linux.sh`를 실행하고, 이 스크립트가 `build/*`를 Apache의 `doc_base/identified/bookmark/`로 복사한 다음 Apache를 재시작합니다. 따라서 소스를 바꾼 뒤에는 `npm run build`를 실행하고 새로 생성된 `build/`까지 커밋해야 실제로 반영됩니다("수학식 지원 빌드" 같은 커밋 참고).

## 아키텍처

호출 흐름은 `container` → `store` → `repository` → 백엔드 순서입니다.

- **`repository/BookmarkRepository.ts`** — `/terran/bookmark/*`를 axios로 호출합니다. 모든 메서드는 `(request, onSuccess?, onError?, element?)` 콜백 규약을 따르고, 성공하면 `onSuccess(request, responseData, element)`를 호출합니다. 예외는 `deduplicate`로, `(onSuccess, onError, element)` 형태이며 `onSuccess(data, element)`를 호출합니다.
- **`store/BookmarkStore.ts`** — MobX 싱글턴(`makeAutoObservable`)이지만 컴포넌트가 이를 observe 하지는 않습니다. repository를 그대로 호출하는 통로이자 트리 유틸리티 모음으로 쓰입니다.
  - `makeMap(bookmarks)`는 `search`가 돌려준 평면 목록을 트리로 바꾸며, 각 `Bookmark` 객체를 직접 수정합니다(`parent`, `children`, `depth`, `collapsed`). 루트는 `id === 0`, `pid === 0`, `id === pid` 중 하나에 해당하는 노드입니다. 없으면 가상의 `ROOT_DEFAULT`(id `123456789`)를 쓰고, 부모를 찾지 못한 노드는 여기에 붙습니다. 자식은 `compareByCountThenTitle`(`count` 내림차순, 같으면 `title` 사전순)로 정렬됩니다. 카드 화면의 정렬도 같은 함수를 씁니다.
  - 데이터에 순환 참조가 있을 수 있으므로, 트리 순회 함수(`checkCircleLoop`, `traverseAndSetDepth`, `traverseAndPush`, `findCollapsedParent`)는 `parents` 목록을 들고 다니며 무한 루프를 막습니다. 새 순회 로직을 추가할 때도 이 방식을 유지해야 합니다.
  - `columnDefs(...)`는 AG Grid 컬럼 정의를 제공합니다. `pid` 셀 에디터(`BookmarkSelectAgGridTree`)와 제목 접기/펼치기 렌더러도 여기서 지정합니다.
- **`container/BookmarkContainer.tsx`** — 상태(`bookmarks`, `form = {mode, keyword}`)를 가집니다. `form`이 바뀌면 `store.search({})`로 전체를 다시 불러오며, 변경 작업 후에는 `setForm({...form})`을 호출해 화면을 갱신합니다. `form.mode`의 짝/홀에 따라 두 화면이 전환됩니다.
  - 짝수 → `view/BookmarkViewCard` (읽기 전용 카드 화면. 링크를 클릭하면 `increaseCount` 호출. 제목에 `{`가 들어 있으면 `react-katex`의 `InlineMath`로 LaTeX 수식으로 렌더링)
  - 홀수 → `view/BookmarkViewAgGridTree` (편집 가능한 AG Grid 트리. 셀을 수정하면 `{id, 필드: 값}` 형태의 부분 업데이트를 전송. 키워드 필터와 접기는 external filter로 처리)
  - 검색/메뉴 바와 JSON 업로드 모달도 이 파일에 있습니다. 업로드하면 서버가 `{creates, updates, removes, duplicates}` 형태의 차이를 돌려주고, 이를 `batch`/`update`로 적용합니다.
- **`model/Bookmark.ts`** — `Bookmark` 인터페이스. 서버 필드(`sid`, `id`, `pid`, `title`, `url`, `description`, `count`, `created`, `updated`)와 클라이언트 전용 트리 필드(`parent`, `children`, `depth`, `collapsed`)로 이루어져 있습니다. 서버로 보내기 전에 클라이언트 전용 필드를 빼야 순환 JSON 오류가 나지 않습니다(`repository.update`, `store.copy` 참고).

UI 스택: react-bootstrap(다크 테마 클래스), AG Grid community v32(`ag-theme-balham(-dark)`), react-dnd(`App.tsx`에서 HTML5 backend로 앱 전체를 감쌈), moment.
