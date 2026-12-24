# 피아노 연습실

3D 손을 보며 따라 치는 피아노 연습 웹앱이에요. 설치나 빌드 없이 브라우저에서 바로 열려요.

- **기초 · 연습 · 코드표**: 손가락 번호까지 보이는 3D 손으로 스케일, 하논, 코드, 곡을 보고 따라 쳐요
- **반주 · 초견 · 청음 · 메트로놈**
- **타이머**: 항목별 연습 시간 기록과 통계
- **연습 펫**: 연습한 시간만큼 알에서 피아니스트가 자라요. 일일 퀘스트로 음표(♪)를 모아 알과 스킨을 사고, 한 달에 한 번 무료로 뽑아요. 모두 50명(희귀 1 · 영웅 5 · 레어 10 · 노말 34)이에요
- **내 계정**: 이메일 로그인으로 기록·펫·설정 백업, 친구·전체 순위, 학원(선생님·학생) 기능. 아래 설정을 해야 켜져요

## 웹사이트로 열기

저장소 **Settings → Pages → Branch: main / (root) → Save**. 1~2분 뒤 `https://아이디.github.io/claude-code-project/`에서 열려요.

## 로그인 켜기

`firebase-config.js`가 비어 있으면 로그인 화면은 보이지만 가입·로그인은 꺼져 있어요.

1. [Firebase 콘솔](https://console.firebase.google.com)에서 **새 프로젝트**를 만들어요. 기타 연습실 프로젝트를 같이 쓰면 두 앱의 기록이 섞여요.
2. **Authentication → 로그인 방법**에서 **이메일/비밀번호**를 켜고, **설정 → 승인된 도메인**에 `아이디.github.io`를 넣어요.
3. **Firestore Database**를 만들고(지역: 서울 `asia-northeast3`), **규칙**에 이 저장소의 `firestore.rules`를 통째로 붙여 넣고 **게시**해요.
4. **프로젝트 설정 → 내 앱 → 웹 앱 추가**에서 나온 `firebaseConfig` 값을 `firebase-config.js`의 `window.FB_CFG`에 넣어요.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html`, `css/` | 화면 |
| `js/core.js` | 소리, 메트로놈, 반주, 초견, 청음, 타이머와 기록 |
| `js/theory.js`, `js/hand3d.js`, `js/practice.js` | 운지 계산, 3D 손, 연습·코드표 탭 |
| `js/pet.js` | 연습 펫, 스톱워치 확인, 순위 |
| `js/account.js` | 로그인, 백업, 친구, 학원 |
| `firebase-config.js`, `firestore.rules` | 로그인 설정과 서버 보안 규칙 |
| `privacy.html` | 개인정보처리방침 |
| `lib/` | three.js와 손 모델 (`lib/LICENSES.txt`) |
