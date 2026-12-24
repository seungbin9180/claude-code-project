/* 이메일 로그인 설정. 비어 있으면 로그인 화면은 보이지만 가입·로그인은 꺼져 있어요.
   켜는 방법은 README.md 의 "로그인 켜기"를 보세요. Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)의
   firebaseConfig 값을 아래에 넣으면 돼요. 이 값들은 앱에 공개되는 값이고, 데이터는 firestore.rules 가 지켜요.
   기타 연습실과 같은 프로젝트를 쓰면 두 앱의 기록이 섞이니 꼭 새 프로젝트를 만들어 주세요. */
window.FB_CFG = null;
/* 예시
window.FB_CFG = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
*/
