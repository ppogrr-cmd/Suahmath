# kjwstudy 인수인계

한자 급수 공부 앱 **kjwstudy** — https://kjwstudy.vercel.app
중국어를 공부하지 않는 아이용. 수아의 Study 앱(suahstudy)에서 한자 부분만 복사해 만들었고, **2026-12-06부터 수아 앱과 완전히 별개**로 관리한다. 앞으로 한쪽을 고쳐도 다른 쪽에는 반영하지 않는다.

## 1. 어디에 있나

| 항목 | 값 |
|---|---|
| GitHub | `ppogrr-cmd/Suahmath` 저장소의 **`kjw/` 폴더** (저장소는 수아 앱과 같이 쓰지만 폴더가 완전히 분리) |
| Vercel 프로젝트 | `kjwstudy` (팀 PARKWONCHEOL, Hobby), **Root Directory = `kjw`** |
| 주소 | https://kjwstudy.vercel.app |
| 수아 앱 | 같은 저장소의 나머지 전부 (`/`, `hanja/`, `voca/` …) → Vercel `suahstudy`. **kjw 작업에서는 건드리지 않는다** |

### 따로 배포되게 해 둔 설정
- `kjw/vercel.json`의 `ignoreCommand: git diff HEAD^ HEAD --quiet -- .` → `kjw/` 안이 바뀐 커밋일 때만 kjwstudy가 다시 배포된다.
- 저장소 루트 `vercel.json`의 `ignoreCommand: ... -- . ':(exclude)kjw'` → `kjw/`만 바뀐 커밋에서는 suahstudy가 배포되지 않는다.
- 그러니 **kjw 작업 커밋에는 `kjw/` 안의 파일만** 넣는다.

## 2. 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 앱 전체 (한 파일). 데이터·화면·퀴즈 로직 |
| `data7.js` | 7급Ⅱ·7급 100자: `window.H7 = {H, W, ORI, NOTE, PAIRS}` |
| `words.js` | kjw 전용 추가 활용 단어 186개 `window.WX = [[한자어, 읽기, 뜻], …]` — 한자마다 단어가 4개 이상 되게 채운 것 |
| `strokes.js` | 150자 획 데이터 `window.HJS = {글자: {strokes, medians}}` (hanzi-writer-data 2.0.1) |
| `hanzi-writer.min.js` | hanzi-writer 3.7.3 (MIT). 따라 쓰기·획순 |
| `api/hsync.js` | 기록 동기화 API. Upstash 키 **`hanja-kjw`** |
| `api/tts.js` | 한국어 AI 목소리 (Azure Neural TTS, `ko-KR-SunHiNeural`). 만든 소리는 Upstash `tts:<sha1>`에 캐시 |
| `apple-touch-icon.png` | 홈 화면 아이콘 |

## 3. 데이터 구조 (index.html)
- `H` 항목: `[한자, 훈, 음, 간체, 병음, 묶음, 급]` — 간체·병음은 화면에 안 쓴다(남아 있기만 함). 급: `8`, `7.5`(7급Ⅱ), `7`.
- 8급 50자는 index.html 안에, 7급Ⅱ·7급 100자는 data7.js에서 붙인다.
- `W` 한자어 `[한자어, 읽기, 뜻]` = index.html 8급 단어 + data7.js + words.js (중복 제외하고 합침). 카드에는 그 글자가 든 단어 **4개**를 보여 준다.
- `ORI[글자] = [육서, 초등 눈높이 설명]`, `SIX` = 육서(상형·지사·회의·형성·가차) 뜻, `NOTE[글자]` = 읽기 주의(두음법칙, 비슷한 글자 등).
- `PAIRS` = 상대어 쌍 (上下, 左右, 問答 …).
- 단어 읽기는 두음법칙 반영 (來日 내일, 老人 노인, 六月 유월, 十月 시월, 數字 숫자).

## 4. 기능
- **목표 급수** 선택: 8급 / 7급Ⅱ / 7급 (`S.goal`, 바꾼 시각 `S.gt`로 기기 간 동기화).
- **오늘의 미션**: 새 한자 5자 카드(훈음 듣기, 활용 단어 4개, "왜 이런 모양일까?", 획순 그림, **따라 쓰기 3번**) → 복습 퀴즈 10문제.
  - 퀴즈 유형: 훈음 고르기, 한자 찾기, 한자어 읽기, 필순(마지막 문제). 7급Ⅱ 이상 목표면 상대어·한자어 완성·뜻풀이도 섞임.
  - 보기(오답)는 이미 배운 한자에서 고른다 (`near()`).
- **실전 모의시험** (`EXAM`):
  - 8급 50문제 / 합격 35 — 독음 24, 훈음 24, 필순 2 (확인된 형식)
  - 7급Ⅱ 60문제 / 합격 42 — 독음 22, 훈음 30, 상대어 2, 완성 2, 뜻풀이 2, 필순 2
  - 7급 70문제 / 합격 49 — 독음 32, 나머지 동일
  - ⚠️ 7급Ⅱ·7급의 **유형별 문항 수는 추정**. 문항 수·합격선은 확인됨. 문제집과 다르면 `EXAM`의 `mix`만 고치면 된다.
- **급수별 한자 목록** 탭, 연속 학습(🔥) 기록.
- 저장: localStorage `hanja-kjw` + `/api/hsync` (kn: 글자별 단계 {s,t}, dy: 오늘 미션, sk: 연속, ex: 모의시험, goal/gt).
- 수아 앱과 달리 **과목 메뉴(nav.js)·보상(reward) 연결 없음**, 중국어 비교 칸 없음.

## 5. Vercel 환경변수 (kjwstudy)
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` 등: Upstash DB `upstash-kv-yellow-garden`을 prefix `KV`로 연결해 둠 (수아 앱과 같은 DB, 키 이름으로 분리).
- `AZURE_SPEECH_KEY`: 2026-12-06 사용자가 직접 입력 완료 (Production, Secret). 값은 Azure 포털 → 리소스 `suahstudy-tts`(음성 서비스, Korea Central) → 키 및 엔드포인트의 키 1. `AZURE_SPEECH_REGION`은 없음 → 기본 `koreacentral`.
- 확인: `https://kjwstudy.vercel.app/api/tts?ping=1` → `{"key":true,"store":true}` 이면 정상. 키가 없으면 기기 기본 목소리로 읽는다.
- 환경변수를 바꾼 뒤에는 Deployments에서 Redeploy 해야 반영된다.

## 6. 작업 규칙 (사용자 요청 사항)
- 사용자에게는 **반말**로 답한다.
- **Azure 키는 채팅에 절대 노출하지 않는다.** Vercel 환경변수에만 있고, 입력은 사용자가 직접 한다.
- 비밀번호·카드번호·인증코드는 입력하지 않는다 (Vercel 본인 확인 코드도 사용자가 직접).
- git 커밋 신원: 사용자 이메일은 git identity로만 쓴다.
  ```
  GIT_AUTHOR_EMAIL="$(git log -1 --format=%ae)" GIT_COMMITTER_EMAIL="$(git log -1 --format=%ce)" GIT_AUTHOR_NAME="ppogrr-cmd" GIT_COMMITTER_NAME="ppogrr-cmd" git commit ...
  ```
  커밋 메시지 끝에는 그 세션이 안내하는 Co-Authored-By / Claude-Session 줄을 붙인다.
- 옛 `suahvocab` 프로젝트는 건드리지 않는다.
- 수정 후 확인: `kjw/` 폴더에서 `python3 -m http.server`로 띄우고 Playwright로 열어 본다 (`/api/**`는 막고 테스트). `<script>` 블록은 `node --check`.

## 7. 남은 일 / 참고
- 필순은 중국 표준 데이터라 한국 필순과 다른 글자가 몇 개 있을 수 있다 (사용자에게 안내함).
- 나중에 저장소까지 완전히 나누고 싶으면: 새 GitHub 저장소를 만들고 `kjw/` 내용을 루트로 옮긴 뒤, Vercel kjwstudy의 Git 연결을 새 저장소로 바꾸고 Root Directory를 `./`로 바꾸면 된다.
- 다음 급수(6급Ⅱ 등)를 넣을 때는 data7.js와 같은 형식으로 데이터를 더하고, `strokes.js`에 획 데이터를 추가(`npm pack hanzi-writer-data@2.0.1`), `LVN`·`EXAM`·급수 버튼을 늘린다.
