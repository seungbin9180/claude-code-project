/* ===== 탭 ===== */
const S=$$('section'),TABI=id=>S.findIndex(x=>x.id==id),TCOL={basics:0,practice:2,chords:4,backing:3,sight:5,ear:7,tempo:1,timer:6};
const ICO={연습:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 12v7M15 12v7"/><path d="M7.5 5v6.5h3V5M13.5 5v6.5h3V5"/>',기초:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14.5H6.5A2.5 2.5 0 0 0 4 20z"/><path d="M4 20a2.5 2.5 0 0 0 2.5 2H20v-4.5"/><path d="M9 7.5h7M9 11h5"/>',메트로놈:'<path d="M8 21h8l-2.2-15h-3.6z"/><path d="M12 15l4-8"/>',타이머:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/>',반주:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',지판:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.3h18M3 14.7h18M9 4v16M15 4v16"/>',코드표:'<path d="M10 3.5v12.2M10 6h0"/><ellipse cx="7.4" cy="8.2" rx="2.6" ry="1.9"/><ellipse cx="7.4" cy="13" rx="2.6" ry="1.9"/><ellipse cx="7.4" cy="17.8" rx="2.6" ry="1.9"/><path d="M15 8h5M15 13h5M15 18h5"/>',초견:'<path d="M3 7h18M3 11h18M3 15h18"/><path d="M14 17.5V5.5l4 1.5"/><ellipse cx="11.6" cy="17.6" rx="2.6" ry="1.9" fill="currentColor"/>',튜너:'<path d="M5 17a8 8 0 0 1 14 0"/><path d="M12 17l3-6"/><circle cx="12" cy="17" r="1"/>',청음:'<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 3.2-3 4-3 7a2.8 2.8 0 0 1-5.4 1"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.3-1.2 1.6-1.6 2.6"/>'};
$('#tabs').innerHTML=S.map((s,i)=>`<button data-i="${i}"><svg viewBox="0 0 24 24">${ICO[s.dataset.t]||''}</svg>${s.dataset.t}</button>`).join('');
const TSUB={기초:'건반, 손가락 번호, 자세, 음표와 박자',연습:'3D 손을 보며 따라 쳐요',코드표:'전위마다 어떤 손가락으로 누르는지 봐요',반주:'코드 차트를 보며 함께 연주해요',초견:'랜덤 코드, 멜로디, 리듬 읽기',청음:'듣고 맞히는 멜로디와 리듬',메트로놈:'박자 맞추기',타이머:'무엇을 얼마나 연습했는지 기록해요'},TBAND=['#3d4f66','#2c5f9e','#9a3550','#2b6b53','#97681b','#57478a','#1d726f','#b0442c'];
let curTab=-1;
function show(i){if(i!=curTab){if(sgOn)sgStop();if(mOn)melStop();if(rOn)rhStop();if(EAR.on)earStop();PN.leave()}
 curTab=i;const id=S[i].id,t=S[i].dataset.t,c=TCOL[id];try{LS.setItem('tab',id)}catch(e){}
 $('#pt').textContent=t=='타이머'?'연습 타이머':t;$('#ps').textContent=TSUB[t];document.documentElement.dataset.tab=c;const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=TBAND[c];
 window.scrollTo(0,0);if(M.on)$('#mgo').click();bkMiniUi();S.forEach((s,j)=>s.hidden=j!=i);$$('#tabs button').forEach((b,j)=>b.classList.toggle('on',j==i));
 if(id=='sight'&&!$('#smp').hidden)setTimeout(drawScore,0);if(id=='ear')setTimeout(earShow,0);PN.enter(id)}
$$('#tabs button').forEach(b=>b.onclick=()=>show(+b.dataset.i));
/* 키보드 단축키 */
const KPLAY={basics:['#bxpl'],practice:['#pgo'],chords:['#cdp'],timer:['#tkgo'],tempo:['#mgo'],backing:['#bgo'],sight:['#sgcgo','#sgmgo','#rhgo'],ear:['#emPlay','#erPlay']};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;const tg=e.target,tn=tg&&tg.tagName,id=S[curTab].id;
 if(tn=='INPUT'&&tg.type!='checkbox'||tn=='SELECT'||tn=='TEXTAREA'||popFor)return;
 if(/^[1-8]$/.test(e.key)){e.preventDefault();show(+e.key-1);return}
 if(e.code=='Space'||e.key==' '){const b=KPLAY[id].map(x=>$(x)).find(x=>x&&x.offsetParent!==null);if(b){e.preventDefault();if(tn=='BUTTON'||tn=='SUMMARY')tg.blur();if(!e.repeat)b.click()}return}
 if(id=='practice'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();PN.key(e.key);return}
 if(id=='tempo'){const d=e.shiftKey?10:1;if(e.key=='ArrowRight'||e.key=='ArrowUp'){e.preventDefault();setBpm(bpm+d)}else if(e.key=='ArrowLeft'||e.key=='ArrowDown'){e.preventDefault();setBpm(bpm-d)}else if((e.key=='t'||e.key=='T')&&!e.repeat)$('#tap').click()}});
