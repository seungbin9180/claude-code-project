/* 첫 화면: 마지막에 보던 탭, 처음이면 연습 탭 */
let LT=TABI('practice');try{const id=LS.getItem('tab');if(id&&TABI(id)>=0)LT=TABI(id)}catch(e){}show(LT);
(async()=>{try{const c=window.claude;if(!c||!c.use)return;const d=await c.use('desktop');if(d&&d.install&&(await d.install.state())=='available'){const b=$('#dskb');b.hidden=false;b.onclick=()=>d.install.request().then(r=>{if(r=='installed')b.hidden=true}).catch(()=>{})}}catch(e){}})();
/* 타이머 탭의 연습 펫과 계정 */
try{petInit()}catch(e){console.error(e)}try{acInit()}catch(e){console.error(e)}
