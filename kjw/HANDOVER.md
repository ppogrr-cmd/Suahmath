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
| `data6.js` | 6급Ⅱ·6급 150자: `window.H6 = {H, W, ORI, NOTE, PAIRS, SYN}` (SYN = 동의어 쌍) |
| `kaemi.js` | 깨미쌤(스쿨닷츠) 「초등 어휘력의 기초 필수 한자 180자」 1~36강 '오늘의 단어': `window.KM = {C: {글자: [단어…]}, W: [[한자어, 읽기, 뜻], …]}` |
| `words.js` | kjw 전용 추가 활용 단어 186개 `window.WX = [[한자어, 읽기, 뜻], …]` — 한자마다 단어가 4개 이상 되게 채운 것 |
| `strokes.js` | 300자 획 데이터 `window.HJS = {글자: {strokes, medians}}` (animCJK 한국 한자 graphicsKo — 7장 참고) |
| `hanzi-writer.min.js` | hanzi-writer 3.7.3 (MIT). 따라 쓰기·획순 |
| `api/hsync.js` | 기록 동기화 API. Upstash 키 **`hanja-kjw`** |
| `api/tts.js` | 한국어 AI 목소리 (Azure Neural TTS, `ko-KR-SunHiNeural`). 만든 소리는 Upstash `tts:<sha1>`에 캐시 |
| `apple-touch-icon.png` | 홈 화면 아이콘 |

## 3. 데이터 구조 (index.html)
- `H` 항목: `[한자, 훈, 음, 간체, 병음, 묶음, 급]` — 간체·병음은 화면에 안 쓴다(남아 있기만 함). 급: `8`, `7.5`(7급Ⅱ), `7`.
- 8급 50자는 index.html 안에, 7급Ⅱ·7급 100자는 data7.js에서 붙인다.
- `W` 한자어 `[한자어, 읽기, 뜻]` = index.html 8급 단어 + data7.js + data6.js + words.js + kaemi.js (앞에 있는 것이 우선, 중복 제외). 카드에는 **깨미쌤 '오늘의 단어'를 전부** 먼저 보여 주고, 4개가 안 되면 다른 단어로 채운다.
- `ORI[글자] = [육서, 초등 눈높이 설명]`, `SIX` = 육서(상형·지사·회의·형성·가차) 뜻, `NOTE[글자]` = 읽기 주의(두음법칙, 비슷한 글자 등).
- `PAIRS` = 상대어 쌍 (上下, 左右, 問答 …).
- 단어 읽기는 두음법칙 반영 (來日 내일, 老人 노인, 六月 유월, 十月 시월, 數字 숫자).

## 4. 기능
- **목표 급수** 선택: 8급 / 7급Ⅱ / 7급 / 6급Ⅱ / 6급 (`LVS`, `S.goal`, 바꾼 시각 `S.gt`로 기기 간 동기화). 급 값: 8, 7.5, 7, 6.5, 6.
- **오늘의 미션**: 새 한자 5자 카드(훈음 듣기, 활용 단어 4개, "왜 이런 모양일까?", 획순 그림, **따라 쓰기 3번**) → 복습 퀴즈 10문제.
  - 퀴즈 유형: 훈음 고르기, 한자 찾기, 한자어 읽기, 필순(마지막 문제). 7급Ⅱ 이상 목표면 상대어·한자어 완성·뜻풀이도 섞임.
  - 보기(오답)는 이미 배운 한자에서 고른다 (`near()`).
- **실전 모의시험** (`EXAM`):
  - 8급 50문제 / 합격 35 — 독음 24, 훈음 24, 필순 2 (확인된 형식)
  - 7급Ⅱ 60문제 / 합격 42 — 독음 22, 훈음 30, 상대어 2, 완성 2, 뜻풀이 2, 필순 2
  - 7급 70문제 / 합격 49 — 독음 32, 나머지 동일
  - 6급Ⅱ 80문제 / 합격 56 — 독음 32, 훈음 29, 한자 쓰기 10, 상대어 2, 완성 2, 뜻풀이 2, 필순 3
  - 6급 90문제 / 합격 63 — 독음 33, 훈음 22, 한자 쓰기 20, 상대어 3, 완성 3, 동의어 2, 동음이의어 2, 뜻풀이 2, 필순 3
  - '한자 쓰기'는 읽기·뜻을 보고 한자어를 고르는 객관식(`qWrite`). 쓰기 배정한자 범위: 6급Ⅱ = 8급 50자, 6급 = 7급 150자 (`EXAM[g].write`).
  - ⚠️ 7급Ⅱ 이상 **유형별 문항 수는 추정**. 문항 수·합격선은 확인됨. 문제집과 다르면 `EXAM`의 `mix`만 고치면 된다.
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
- 필순: `strokes.js`는 **animCJK 한국 한자 데이터**(graphicsKo.txt, https://github.com/parsimonhi/animCJK, Arphic PL·LGPL)로 300자를 만든다 (2026-12-06). 형식은 hanzi-writer-data와 같다.
  - 艹는 깨미쌤 교재처럼 4획(一丨一丨)으로 쪼갬: 花 草 英 苦 萬 藥 (graphicsKo는 3획)
  - 教는 graphicsKo에 없어서 敎 데이터를 씀
  - 한국식이라 辶(道 近 運 速 通 遠)·礻(祖 社 神 禮)·阝(部 郡 陽)·廴(庭) 등은 중국 데이터보다 1획 많다
  - 새 급수를 넣을 때도 graphicsKo에서 가져온다 (8·7·6·5급, 4급 일부 등 약 535자)
- 깨미쌤 자료 142자 중 6급 밖의 12자(好 耳 鼻 己 羊 魚 犬 牛 馬 氷 雨 雷)와 漢은 글자 카드가 없다. 그 단어는 들어 있는 다른 글자 카드에 보인다.
- 나중에 저장소까지 완전히 나누고 싶으면: 새 GitHub 저장소를 만들고 `kjw/` 내용을 루트로 옮긴 뒤, Vercel kjwstudy의 Git 연결을 새 저장소로 바꾸고 Root Directory를 `./`로 바꾸면 된다.
- 다음 급수(5급Ⅱ 등)를 넣을 때는 data6.js와 같은 형식으로 데이터 파일을 만들어 index.html의 `[window.H7,window.H6]` 목록에 더하고, `strokes.js`에 획 데이터를 추가(animCJK graphicsKo.txt), `LVS`·`LVN`·`EXAM`·`desc`를 늘린다.
