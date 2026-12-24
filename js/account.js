/* ===== 계정 (Firebase): 개인 로그인으로 기록·펫·설정 백업과 친구 순위, 학원 로그인으로 선생님 관리·피드백 ===== */
var ACS={u:null,prof:null,mem:null,aca:null,unsub:[],notes:[],tasks:[],mems:[],tlogs:{},stu:null,snotes:[],stasks:[],view:'',per:'w',gen:0,sdkP:null,listen:false,syncing:false,msg:'',ok:0,gone:'',del:'',open:{}};
var ACF={uid:'',fc:'',cards:{},subs:{},fu:null,pubT:0,pend:0,touch:false,board:{list:[],at:0,loading:false,err:''}};
const ACV='10.14.1',acLS=(k,v)=>{try{if(v===undefined)return LS.getItem(k);LS.setItem(k,v)}catch(e){return null}};
const acCfg=()=>{try{return window.FB_CFG&&window.FB_CFG.apiKey&&window.FB_CFG.projectId?window.FB_CFG:null}catch(e){return null}};
/* 어디서 열렸는지: claude = Claude 안(이미 로그인된 Claude 계정에 저장) · fb = 이메일 로그인 · none = 로그인 서버 설정 전 */
const acMode=()=>inClaude()?'claude':acCfg()?'fb':'none',acAvail=()=>acMode()=='fb';
const ADB=()=>firebase.firestore(),AAU=()=>firebase.auth();
const aRef=aid=>ADB().collection('academies').doc(aid),mRef=(aid,uid)=>aRef(aid).collection('members').doc(uid),uRef=uid=>ADB().collection('users').doc(uid);
function acLoad(){if(ACS.sdkP)return ACS.sdkP;const L=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/${ACV}/firebase-${n}-compat.js`;s.onload=ok;s.onerror=()=>no({code:'ac/sdk'});document.head.appendChild(s)});
 ACS.sdkP=(window.firebase&&window.firebase.firestore?Promise.resolve():L('app').then(()=>Promise.all([L('auth'),L('firestore')]))).then(()=>{if(!firebase.apps.length)firebase.initializeApp(acCfg())}).catch(e=>{ACS.sdkP=null;throw e});return ACS.sdkP}
function acStart(){return acLoad().then(()=>{if(ACS.listen)return;ACS.listen=true;AAU().onAuthStateChanged(u=>acUser(u))})}
function acUnsub(){ACS.unsub.forEach(f=>{try{f()}catch(e){}});ACS.unsub=[]}
async function acUser(u){const g=++ACS.gen;acUnsub();ACS.u=u||null;ACS.prof=ACS.mem=ACS.aca=null;ACS.mems=[];ACS.tlogs={};ACS.notes=[];ACS.tasks=[];
 if(!u){ACS.gone='';acLS('acOn','0');acCloudOff();acCard();acRender();return}acLS('acOn','1');acCloudOn(u);
 let p=null;try{const s=await uRef(u.uid).get();p=s.exists?s.data():null}catch(e){}
 if(g!=ACS.gen)return;ACS.prof=p;if(p)acMeReady(p);
 if(p&&p.aid){if(p.role=='teacher')acTeach(g);else acStud(g)}
 acCard();acRender()}
const acRefresh=()=>acUser(AAU().currentUser);
/* ---------- 내 계정 백업 · 기기 이어 쓰기 ---------- */
function acCloudOn(u){const base='users/'+u.uid+'/data';if(plBase!=base)plAttach(ADB(),base,'fb','f:'+u.uid);if(ACF.uid!=u.uid)acFriendsOn(u.uid)}
function acCloudOff(){if(plKind=='fb')plDetach();acFriendsOff();ACF.pend=0}
function acMeReady(p){ACF.fc=p.fc||ACF.fc;if(!p.fc)acFcMake().catch(()=>{});try{if(PET&&!PET.me.n&&p.name){PET.me.n=String(p.name).slice(0,12);pSave(true)}}catch(e){}if(plSt.s=='ok')acPubSave(true)}
function acSyncChanged(first){if(first)try{if(PET&&!PET.me.n&&ACS.prof&&ACS.prof.name){PET.me.n=String(ACS.prof.name).slice(0,12);pSave(true)}}catch(e){}acCard();if(!$('#acSh').hidden&&['s','acct','cl'].includes(ACS.view))acRender();if(first){pRRefresh();acPubSave(true);if(acCanPush())acSync(7)}}
function acSyncTxt(){if(!navigator.onLine)return '인터넷이 끊겨 있어요. 이 기기에 저장해 두었다가 다시 연결되면 맞춰요.';
 if(!plKind||plSt.s=='wait')return '서버와 기록을 맞추는 중이에요…';if(plSt.s=='err')return '서버에 연결하지 못했어요. 이 기기에는 그대로 저장돼요.';
 const d=new Date(plSt.at);return `백업 중이에요 · ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}에 맞췄어요`+(ACF.pend?` · 다른 기기에서 바꾼 설정 ${ACF.pend}개는 앱을 다시 열면 적용돼요`:'')}
/* 설정: 바꾼 시각이 더 늦은 쪽을 따라요. 다른 기기 설정은 앱을 열 때(또는 막 열었을 때 바로) 적용 */
const csOut=(k,v)=>v;
let csT=0;const csQ=new Set();
function csDirty(k){csQ.add(k);clearTimeout(csT);csT=setTimeout(csPush,2500)}
function csPush(){if(plKind!='fb'||!plDb||plSt.s!='ok'||!csQ.size)return;const m=csMeta(),up={v:{},at:{}};csQ.forEach(k=>{let v=null;try{v=LS.getItem(k)}catch(e){}if(v!=null){up.v[k]=csOut(k,v);up.at[k]=+m[k]||Date.now()}});csQ.clear();
 if(Object.keys(up.v).length)plDb.doc(plBase+'/set').set(up,{merge:true}).catch(()=>{})}
function csMerge(R,force,first){const rv=R&&R.v||{},ra=R&&R.at||{},m=csMeta(),pend={},up={v:{},at:{}};let n=0,np=0,mc=false;
 CSK.forEach(k=>{let lv=null;try{lv=LS.getItem(k)}catch(e){}const la=+m[k]||(lv!=null?1:0),rA=+ra[k]||0,rV=rv[k];
  if(typeof rV=='string'&&rA>0&&(force||rA>la)){if(lv==null||rV!==csOut(k,lv)){pend[k]={v:rV,at:rA};n++}else if(+m[k]!==rA){m[k]=rA;mc=true}}
  else if(lv!=null&&la>rA){const at=+m[k]||Date.now();if(!m[k]){m[k]=at;mc=true}up.v[k]=csOut(k,lv);up.at[k]=at;np++}});
 if(mc)csSetRaw('csMeta',JSON.stringify(m));
 if(np&&plDb&&plKind=='fb')plDb.doc(plBase+'/set').set(up,{merge:true}).catch(()=>{});
 if(n)csApply(pend,first)}
function acIdle(){const T=f=>{try{return !!f()}catch(e){return false}};return !(T(()=>TK.run)||T(()=>M.on)||T(()=>sgOn||mOn||rOn)||T(()=>bkPlaying())||T(()=>B&&B.on)||T(()=>EAR.on)||T(()=>PN.busy()))}
function csApply(pend,first){let P={};try{P=JSON.parse(LS.getItem('csPend')||'{}')||{}}catch(e){}Object.assign(P,pend);csSetRaw('csPend',JSON.stringify(P));
 let rel=0;try{rel=+sessionStorage.getItem('pn.csRel')||0}catch(e){}
 if(Date.now()-rel>60000&&(!ACF.touch&&performance.now()<15000||first&&acIdle())){try{sessionStorage.setItem('pn.csRel',String(Date.now()));sessionStorage.setItem('pn.csRelT','1');if(!$('#acSh').hidden)sessionStorage.setItem('pn.csOpen','1')}catch(e){}location.reload();return}
 ACF.pend=Object.keys(P).length;acCard()}
function csToast(t){const d=document.createElement('div');d.className='cstoast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add('on'),30);setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400)},2800)}
/* ---------- 친구 순위: 친구 코드로 한 번 추가하면 서로 순위가 저절로 바뀌어요 ---------- */
const acFcOn=()=>!!(ACS.u&&acAvail()&&plKind=='fb');
const fRef=uid=>ADB().collection('pub').doc(uid),fcRef=c=>ADB().collection('fcodes').doc(c);
async function acFcMake(){if(!ACS.u||ACF.making)return;ACF.making=true;try{const uid=ACS.u.uid;for(let k=0;k<6;k++){const c=acCode(),x=await fcRef(c).get();if(x.exists)continue;await fcRef(c).set({uid});await uRef(uid).update({fc:c});ACF.fc=c;if(ACS.prof)ACS.prof.fc=c;pRRefresh();return c}throw{code:'ac/code'}}finally{ACF.making=false}}
function acCardClean(o){if(!o||typeof o!='object'||typeof o.i!='string'||!/^[a-z0-9]{6,24}$/.test(o.i)||typeof o.w!='string'||!/^\d{4}-\d\d-\d\d$/.test(o.w))return null;const N=(v,mx)=>Math.max(0,Math.min(mx,Math.round(+v)||0)),p=Array.isArray(o.p)?o.p:[0,0,'base'];
 return{i:o.i,n:String(o.n||'').trim().slice(0,12)||'친구',w:o.w,s:N(o.s,7*86400),t:N(o.t,1e8),k:N(o.k,9999),p:[N(p[0],49),N(p[1],4),typeof p[2]=='string'&&SKINS.hasOwnProperty(p[2])?p[2]:'base'],x:N(o.x,50),u:N(o.u,9e15)}}
function pRRefresh(){try{const R=$('#petR');if(!R||!R.offsetParent)return;const a=document.activeElement;if(a&&R.contains(a)&&a.tagName=='INPUT')return;if(typeof pRen!='undefined'&&pRen)return;pRRender()}catch(e){}}
/* 친구 카드 따라가기. 막 추가한 친구는 서버에 저장되기 전이라 막힐 수 있어서 몇 번 다시 해 봐요 */
function acFriendSub(uid,f,n){ACF.subs[f]=fRef(f).onSnapshot(s=>{const v=s.exists?s.data():null;ACF.cards[f]=v?acCardClean(v.c):null;pRRefresh()},()=>{ACF.cards[f]=null;if(n<5)setTimeout(()=>{if(ACF.uid==uid&&ACF.subs[f])acFriendSub(uid,f,n+1)},700*(n+1))})}
function acFriendsOn(uid){acFriendsOff();ACF.uid=uid;
 ACF.fu=ADB().collection('friends').where('us','array-contains',uid).onSnapshot(q=>{if(ACF.uid!=uid)return;const ids=new Set();q.docs.forEach(d=>{const us=(d.data()||{}).us||[];const o=us[0]==uid?us[1]:us[0];if(o)ids.add(o)});
  Object.keys(ACF.subs).forEach(f=>{if(!ids.has(f)){try{ACF.subs[f]()}catch(e){}delete ACF.subs[f];delete ACF.cards[f]}});
  ids.forEach(f=>{if(ACF.subs[f])return;ACF.cards[f]=null;acFriendSub(uid,f,0)});
  pRRefresh();acCard()},()=>{})}
function acFriendsOff(){if(ACF.fu)try{ACF.fu()}catch(e){}ACF.fu=null;Object.values(ACF.subs).forEach(f=>{try{f()}catch(e){}});ACF.subs={};ACF.cards={};ACF.uid='';ACF.fc=''}
function acPubSave(force){if(!acFcOn()||!PET)return;const now=Date.now();if(!force&&now-ACF.pubT<120000)return;ACF.pubT=now;const c=pCard(),uid=ACS.u.uid;
 try{fRef(uid).set({c,at:now}).catch(()=>{})}catch(e){}
 if(acGbOn())try{bRef(c.w,uid).set({c,s:c.s,at:now}).catch(()=>{})}catch(e){}}
/* 전체 순위: 로그인한 모든 사람의 이번 주 연습 시간 (만 14세 미만은 올라가지 않아요, 끌 수 있어요) */
const bRef=(w,uid)=>ADB().collection('board').doc(w).collection('u').doc(uid);
const acGbOn=()=>!!(ACS.prof&&!ACS.prof.u14&&ACS.prof.gb!==false);
async function acBoardLoad(force){const B=ACF.board;if(B.loading||!acFcOn())return;if(!force&&Date.now()-B.at<60000)return;B.loading=true;B.err='';pRRefresh();const ws=pWS();
 try{const q=await ADB().collection('board').doc(ws).collection('u').orderBy('s','desc').limit(50).get();B.list=q.docs.map(d=>({uid:d.id,c:acCardClean((d.data()||{}).c)})).filter(r=>r.c&&r.c.w==ws);B.err=''}
 catch(e){B.err='전체 순위를 불러오지 못했어요. 잠시 뒤에 새로고침해 주세요.'}finally{B.at=Date.now();B.loading=false;pRRefresh()}}
async function acBoardSet(on){if(!acFcOn()||!ACS.prof)throw{m:'로그인한 뒤에 바꿀 수 있어요.'};const uid=ACS.u.uid;await uRef(uid).update({gb:!!on});ACS.prof.gb=!!on;
 if(on){ACF.pubT=0;acPubSave(true)}else{await bRef(pWS(),uid).delete();ACF.board.list=ACF.board.list.filter(r=>r.uid!=uid)}ACF.board.at=0;setTimeout(()=>acBoardLoad(true),700)}
const acRow=(x,rk,me,sub)=>`<li class="prow${me?' me':''}"><span class="prk${rk&&rk<=3&&x.s>0?' prk'+rk:''}">${rk||'–'}</span><span class="pth">${petSVG(x.p[0],x.p[1],x.p[2],{fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><div class="prm"><b><span>${esc(x.n)}</span>${me?'<em>나</em>':''}</b><small>${esc(sub||`연속 ${x.k}일 · 도감 ${x.x}명`)}</small></div><div class="prt">${pHM(x.s)}</div></li>`;
function acBoardHTML(){if(!acFcOn())return `<div class="prgb0"><b>전체 순위</b><p>피아노 연습실을 쓰는 모든 사람과 이번 주 연습 시간을 겨뤄요. 로그인하면 볼 수 있어요.</p><button type="button" class="sc2" id="prLogin2">로그인 · 가입</button></div>`;
 const B=ACF.board;if(Date.now()-B.at>60000&&!B.loading)setTimeout(()=>acBoardLoad(),0);
 const me=ACS.u.uid,u14=!!(ACS.prof&&ACS.prof.u14),on=acGbOn(),rows=B.list.filter(r=>on||r.uid!=me),mine=rows.findIndex(r=>r.uid==me),c=pCard();
 let li=rows.map((r,i)=>acRow(r.uid==me?Object.assign({},r.c,{s:Math.max(r.c.s,c.s),k:c.k,x:c.x,p:c.p,n:c.n||r.c.n}):r.c,i+1,r.uid==me)).join('');
 if(mine<0)li+=acRow(c,0,true,on?(B.at?'50위 밖이거나 아직 올라가는 중이에요':'불러오는 중이에요'):'전체 순위에 올리지 않았어요');
 return `<div class="prgbh"><h4 class="ph">전체 순위 <span class="prw">이번 주 · ${rows.length}명</span></h4><button type="button" class="prlink" id="prBdR">${B.loading?'불러오는 중…':'새로고침'}</button></div>${B.err?`<p class="mnote">${esc(B.err)}</p>`:''}<ol class="prl">${li}</ol>
 ${u14?'<p class="mnote">만 14세 미만은 전체 순위에 이름이 올라가지 않아요. 순위는 볼 수 있고, 친구 순위는 그대로 써요.</p>':`<label class="prgbk"><input type="checkbox" id="prGb"${on?' checked':''}><span>전체 순위에 나도 올리기<small>순위 이름 · 이번 주 연습 시간 · 연속 연습일 · 펫이 모든 사용자에게 보여요</small></span></label>`}`}
async function acFriendAdd(code){code=String(code).trim().toUpperCase();if(!acFcOn())throw{m:'로그인한 뒤에 친구 코드를 넣을 수 있어요.'};if(code==ACF.fc)throw{m:'내 친구 코드예요. 친구의 코드를 넣어 주세요.'};
 const x=await fcRef(code).get();if(!x.exists)throw{m:'친구 코드를 찾지 못했어요. 다시 확인해 주세요.'};const o=x.data().uid,me=ACS.u.uid;if(o==me)throw{m:'내 친구 코드예요. 친구의 코드를 넣어 주세요.'};
 if(ACF.subs[o])throw{m:'이미 순위에 있는 친구예요.'};if(Object.keys(ACF.subs).length>=50)throw{m:'친구는 50명까지 넣을 수 있어요.'};
 const us=[me,o].sort();await ADB().collection('friends').doc(us.join('_')).set({us,code,at:Date.now()});acPubSave(true);return '친구를 넣었어요. 이제 순위가 저절로 바뀌어요.'}
async function acFriendDel(o){const us=[ACS.u.uid,o].sort();await ADB().collection('friends').doc(us.join('_')).delete()}

function acErr(e){ACS.ok=0,ACS.msg=acMsgOf(e);acRender()}
/* 학생 */
function acStud(g){const aid=ACS.prof.aid,uid=ACS.u.uid,m=mRef(aid,uid);
 ACS.unsub.push(m.onSnapshot(s=>{if(g!=ACS.gen)return;const was=ACS.mem&&ACS.mem.status;
  if(!s.exists&&!(s.metadata&&s.metadata.fromCache)){const nm=ACS.prof.aname||'학원';acUnsub();const ss=acSentSet();[...ss].forEach(k=>{if(k.endsWith('@'+aid))ss.delete(k)});acSentSave();uRef(uid).update({aid:null,aname:''}).then(()=>{ACS.gone=nm;return acRefresh()}).catch(()=>{});return}
  ACS.mem=s.exists?s.data():null;if(ACS.mem&&ACS.mem.status=='active'&&was!='active')acSync(7);acCard();acRender()},()=>{}));
 ACS.unsub.push(m.collection('notes').orderBy('at','desc').limit(60).onSnapshot(q=>{if(g!=ACS.gen)return;ACS.notes=q.docs.map(d=>Object.assign({id:d.id},d.data()));acCard();acRender()},()=>{}));
 ACS.unsub.push(m.collection('tasks').orderBy('at','desc').limit(30).onSnapshot(q=>{if(g!=ACS.gen)return;ACS.tasks=q.docs.map(d=>Object.assign({id:d.id},d.data()));acCard();acRender()},()=>{}))}
/* 선생님 */
function acTeach(g){const aid=ACS.prof.aid;aRef(aid).get().then(s=>{if(g!=ACS.gen)return;ACS.aca=s.exists?Object.assign({id:aid},s.data()):null;acCard();acRender()}).catch(()=>{});
 ACS.unsub.push(aRef(aid).collection('members').onSnapshot(q=>{if(g!=ACS.gen)return;ACS.mems=q.docs.map(d=>Object.assign({id:d.id},d.data()));acCard();acRender();acTLoad()},()=>{}))}
async function acTLoad(force){if(!ACS.prof||ACS.prof.role!='teacher')return;const aid=ACS.prof.aid,since=Date.now()-35*864e5,g=ACS.gen;
 await Promise.all(ACS.mems.filter(m=>m.status=='active'&&(force||!ACS.tlogs[m.id])).map(async m=>{try{const q=await mRef(aid,m.id).collection('logs').where('t','>=',since).orderBy('t','desc').get();if(g==ACS.gen)ACS.tlogs[m.id]=q.docs.map(d=>Object.assign({id:d.id},d.data()))}catch(e){}}));
 if(g==ACS.gen){acRender();acCard()}}
/* 통계 */
const acDay=x=>x.day||day(new Date(x.t));
function acStats(logs){const ws=pWS(),td=pToday(),byDay={},cat={},s30=Date.now()-30*864e5;let wk=0,d30=0,last=0;
 logs.forEach(l=>{const k=acDay(l);byDay[k]=(byDay[k]||0)+l.d;if(k>=ws&&k<=td)wk+=l.d;if(l.t>=s30){d30+=l.d;cat[l.i]=(cat[l.i]||0)+l.d}if(l.t>last)last=l.t});
 let st=0;const d=new Date();d.setHours(12,0,0,0);if(!((byDay[day(d)]||0)>=600))d.setDate(d.getDate()-1);while((byDay[day(d)]||0)>=600&&st<999){st++;d.setDate(d.getDate()-1)}
 return{wk,today:byDay[td]||0,d30,st,cat,last}}
function acProg(t,logs){const by={};logs.forEach(l=>{const k=acDay(l);if(k>=t.from&&k<=t.to&&(!t.item||l.i==t.item))by[k]=(by[k]||0)+l.d});const v=Object.values(by);return{done:v.filter(x=>x>=t.min*60).length,tot:v.reduce((a,x)=>a+x,0)}}
const acAgo=t=>{if(!t)return '기록 없음';const m=(Date.now()-t)/6e4;return m<60?'방금 연습':m<1440?Math.floor(m/60)+'시간 전 연습':Math.floor(m/1440)+'일 전 연습'};
/* 연습 기록 보내기 */
const acLid=x=>'L'+x.t+'_'+encodeURIComponent(String(x.i)).slice(0,60);
let acSent=null;const acSentSet=()=>{if(!acSent){try{acSent=new Set(JSON.parse(acLS('acSent')||'[]'))}catch(e){acSent=new Set()}}return acSent};
const acSentSave=()=>acLS('acSent',JSON.stringify([...acSentSet()].slice(-3000)));
const acCanPush=()=>!!(ACS.u&&ACS.prof&&ACS.prof.role=='student'&&ACS.prof.aid&&ACS.mem&&ACS.mem.status=='active');
function acPush(x){if(!acCanPush())return Promise.resolve(false);const aid=ACS.prof.aid,id=acLid(x);
 return mRef(aid,ACS.u.uid).collection('logs').doc(id).set({t:x.t,i:String(x.i).slice(0,40),d:Math.max(0,Math.min(86400,Math.round(x.d))),m:String(x.m||'').slice(0,200),day:day(new Date(x.t)),man:!!x.man})
  .then(()=>{acSentSet().add(id+'@'+aid);acSentSave();return true}).catch(()=>false)}
async function acSync(days){if(!acCanPush()||ACS.syncing)return 0;ACS.syncing=true;const aid=ACS.prof.aid,since=Date.now()-days*864e5;let n=0;
 try{for(const x of plAll().filter(x=>x.t>=since)){if(acSentSet().has(acLid(x)+'@'+aid))continue;if(await acPush(x))n++}}finally{ACS.syncing=false}return n}
function acDelLog(t,i){if(!acCanPush())return;const aid=ACS.prof.aid,id=acLid({t,i});mRef(aid,ACS.u.uid).collection('logs').doc(id).delete().catch(()=>{});acSentSet().delete(id+'@'+aid);acSentSave()}
/* 계정 */
const ACERR={'auth/invalid-email':'이메일 주소를 다시 확인해 주세요.','auth/email-already-in-use':'이미 가입된 이메일이에요. 로그인해 주세요.','auth/weak-password':'비밀번호는 6자 이상으로 해 주세요.',
 'auth/wrong-password':'이메일이나 비밀번호가 맞지 않아요.','auth/user-not-found':'이메일이나 비밀번호가 맞지 않아요.','auth/invalid-credential':'이메일이나 비밀번호가 맞지 않아요.','auth/invalid-login-credentials':'이메일이나 비밀번호가 맞지 않아요.',
 'auth/too-many-requests':'시도가 너무 많아요. 잠시 뒤에 다시 해 주세요.','auth/network-request-failed':'인터넷 연결을 확인해 주세요.','auth/requires-recent-login':'보안을 위해 비밀번호를 다시 넣어 주세요.',
 'ac/sdk':'로그인 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.','ac/nocode':'학원 코드를 찾지 못했어요. 선생님께 코드를 다시 확인해 주세요.','permission-denied':'권한이 없어요. 선생님 승인을 기다리거나 다시 로그인해 주세요.','unavailable':'인터넷 연결을 확인해 주세요.','auth/operation-not-allowed':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','auth/invalid-api-key':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','auth/api-key-not-valid.-please-pass-a-valid-api-key.':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','auth/configuration-not-found':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','auth/unauthorized-domain':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','not-found':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.','failed-precondition':'로그인 서버 설정이 끝나지 않았어요. 앱 관리자에게 알려 주세요.'};
const acMsgOf=e=>ACERR[e&&e.code]||'문제가 생겼어요. 잠시 뒤에 다시 해 주세요.'+(e&&e.code?` (${e.code})`:'');
const acCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint32Array(6));let s='';r.forEach(v=>s+=A[v%A.length]);return s};
async function acNewCode(){for(let k=0;k<6;k++){const c=acCode(),s=await ADB().collection('codes').doc(c).get();if(!s.exists)return c}throw{code:'ac/code'}}
async function acSignS(f){const v=acForm(f);if(!v.name||v.name.length>30)throw{m:'이름을 적어 주세요.'};if(!/^[A-Z0-9]{6}$/.test(v.code))throw{m:'학원 코드 6자리를 넣어 주세요.'};if(!v.agree)throw{m:'개인정보 수집·이용에 동의해 주세요.'};
 if(v.u14&&(!v.gname||!v.gcontact||!v.gok))throw{m:'만 14세 미만은 보호자 이름, 연락처, 보호자 동의가 필요해요.'};
 await acStart();const c=await AAU().createUserWithEmailAndPassword(v.email,v.pw);
 await uRef(c.user.uid).set({name:v.name,role:'student',u14:!!v.u14,aid:null,aname:'',created:Date.now()});
 await acJoin(c.user.uid,v.code,{name:v.name,u14:!!v.u14,guardian:v.u14?{name:v.gname.slice(0,30),contact:v.gcontact.slice(0,60)}:null})}
async function acJoin(uid,code,info){const c=await ADB().collection('codes').doc(code).get();if(!c.exists)throw{code:'ac/nocode'};const{aid,name}=c.data();
 await mRef(aid,uid).set({name:info.name,status:'pending',u14:!!info.u14,guardian:info.guardian||null,gOk:false,joined:Date.now(),code});
 await uRef(uid).update({aid,aname:name});ACS.gone='';await acRefresh()}
async function acSignP(f){const v=acForm(f);if(!v.name||v.name.length>30)throw{m:'이름을 적어 주세요.'};if(!v.age)throw{m:'만 14세 미만은 개인 가입을 할 수 없어요. 학원 선생님께 학원 코드를 받아 학원 학생으로 가입해 주세요(보호자 동의를 거쳐요).'};if(!v.agree)throw{m:'개인정보 수집·이용에 동의해 주세요.'};
 await acStart();const c=await AAU().createUserWithEmailAndPassword(v.email,v.pw);
 await uRef(c.user.uid).set({name:v.name.slice(0,30),role:'student',u14:false,aid:null,aname:'',created:Date.now()});
 try{if(PET&&!PET.me.n){PET.me.n=v.name.slice(0,12);pSave(true)}}catch(e){}await acRefresh()}
async function acSignT(f){const v=acForm(f);if(!v.name||!v.aname)throw{m:'이름과 학원 이름을 적어 주세요.'};if(!v.agree||!v.agree2)throw{m:'두 가지 안내에 모두 동의해 주세요.'};
 await acStart();const c=await AAU().createUserWithEmailAndPassword(v.email,v.pw),uid=c.user.uid;
 await uRef(uid).set({name:v.name.slice(0,30),role:'teacher',u14:false,aid:null,aname:'',created:Date.now()});
 const aid=ADB().collection('academies').doc().id,code=await acNewCode(),b=ADB().batch(),an=v.aname.slice(0,40);
 b.set(aRef(aid),{name:an,code,owner:uid,created:Date.now()});b.set(ADB().collection('codes').doc(code),{aid,name:an});await b.commit();
 await uRef(uid).update({aid,aname:an});await acRefresh()}
async function acDelTree(aid,uid){for(const sub of ['logs','notes','tasks']){const q=await mRef(aid,uid).collection(sub).get();for(let i=0;i<q.docs.length;i+=400){const b=ADB().batch();q.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}}await mRef(aid,uid).delete()}
async function acLeave(){const aid=ACS.prof.aid,uid=ACS.u.uid;await acDelTree(aid,uid);await uRef(uid).update({aid:null,aname:''});await acRefresh()}
async function acDeleteMe(pw){const u=AAU().currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pw));const p=ACS.prof||{},uid=u.uid;
 const fq=await ADB().collection('friends').where('us','array-contains',uid).get();ACS.gen++;acUnsub();acCloudOff();
 for(const d of fq.docs)await d.ref.delete();const dq=await uRef(uid).collection('data').get();for(const d of dq.docs)await d.ref.delete();
 await fRef(uid).delete();if(p.fc)await fcRef(p.fc).delete();{const d=new Date(pWS()+'T12:00:00');for(let k=0;k<12;k++){try{await bRef(day(d),uid).delete()}catch(e){}d.setDate(d.getDate()-7)}}try{LS.removeItem('gplOwner')}catch(e){}
 if(p.aid&&p.role=='teacher'){const ms=await aRef(p.aid).collection('members').get();for(const d of ms.docs)await acDelTree(p.aid,d.id);const a=await aRef(p.aid).get();const b=ADB().batch();if(a.exists&&a.data().code)b.delete(ADB().collection('codes').doc(a.data().code));b.delete(aRef(p.aid));await b.commit()}
 else if(p.aid){try{await acDelTree(p.aid,uid)}catch(e){}}
 await uRef(uid).delete();await u.delete();acLS('acSent','[]');acSent=null}
function acForm(f){const o={};[...f.elements].forEach(e=>{if(!e.name)return;o[e.name]=e.type=='checkbox'?e.checked:e.name=='code'?e.value.trim().toUpperCase():e.name=='pw'?e.value:e.value.trim()});return o}
/* 선생님 동작 */
const acNoteRef=(uid,id)=>mRef(ACS.prof.aid,uid).collection('notes').doc(id);
async function acStuLoad(uid){ACS.stu=uid;ACS.snotes=[];ACS.stasks=[];acRender();const m=mRef(ACS.prof.aid,uid);
 try{const[n,t]=await Promise.all([m.collection('notes').orderBy('at','desc').limit(80).get(),m.collection('tasks').orderBy('at','desc').limit(30).get()]);if(ACS.stu!=uid)return;ACS.snotes=n.docs.map(d=>Object.assign({id:d.id},d.data()));ACS.stasks=t.docs.map(d=>Object.assign({id:d.id},d.data()))}catch(e){ACS.ok=0,ACS.msg=acMsgOf(e)}
 await acTLoad(true);acRender()}
/* ---------- 화면 ---------- */
const acE=s=>esc(String(s==null?'':s));
function acCard(){const el=$('#acCard');if(!el)return;el.hidden=false;const p=ACS.prof,md=acMode();let t='로그인',s='연습 기록·펫·설정을 계정에 백업하고 다른 기기에서도 이어서 써요. 학원에 가입하면 선생님이 피드백해 줘요.',b='로그인 · 가입',badge='',cap=false;
 if(md=='claude'){t=PET&&PET.me.n||'내 계정';b='내 계정';s='Claude 계정으로 로그인되어 있어요 · '+(plSt.s=='ok'?'기록과 펫이 자동으로 저장돼요':plSt.s=='wait'?'기록을 맞추는 중이에요':'지금은 이 기기에만 저장돼요')}
 else if(ACS.u&&!p){s='계정 정보를 불러오는 중이에요.';b='열기'}
 else if(p&&p.role=='teacher'){cap=true;t=p.aname||'내 학원';const n=ACS.mems.filter(m=>m.status=='active').length,w=ACS.mems.filter(m=>m.status=='pending').length;s=`선생님 · 학생 ${n}명`+(w?` · 승인 대기 ${w}명`:'');b='선생님 화면';if(w)badge=`<em class="acbd2">${w}</em>`}
 else if(p&&p.role=='student'){cap=!!p.aid;if(!p.aid){t=p.name||'내 계정';const nf=Object.keys(ACF.subs).length;s=ACS.gone?`${ACS.gone} 가입이 끝났어요 · 학원 코드를 다시 넣을 수 있어요`:'개인 · '+(plSt.s=='ok'?'기록·펫이 백업되고 있어요':plSt.s=='err'?'서버에 연결하지 못했어요':'서버와 맞추는 중이에요')+(nf?` · 친구 ${nf}명`:'')+(ACF.pend?' · 새 설정은 다시 열면 적용':'');b='내 계정'}else if(!ACS.mem){s='학원 정보를 불러오는 중이에요.';b='열기'}else if(ACS.mem.status!='active'){t=p.aname;s='선생님 승인을 기다리고 있어요.';b='내 학원'}
  else{t=p.aname;const seen=+(acLS('acSeen')||0),nw=ACS.notes.filter(n=>n.at>seen).length,lg=plAll(),tk=ACS.tasks.filter(x=>x.to>=pToday()),dn=tk.filter(x=>acProg(x,lg).done>=x.days).length;
   s=(tk.length?`과제 ${tk.length}개 중 ${dn}개 완료`:'연습 기록이 선생님께 전달돼요')+(nw?` · 새 피드백 ${nw}개`:'');b='피드백 보기';if(nw)badge=`<em class="acbd2">${nw}</em>`}}
 el.innerHTML=`<div class="acci" aria-hidden="true"><svg viewBox="0 0 24 24">${cap?'<path d="M3 10l9-5 9 5-9 5-9-5z"/><path d="M7 12.5V17c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-4.5"/>':'<circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 19.5c.9-3.6 3.8-5.5 7.2-5.5s6.3 1.9 7.2 5.5"/>'}</svg></div><div class="acct"><b>${acE(t)}</b><span>${acE(s)}</span></div><button type="button" class="sc2 acgo" id="acGo">${b}${badge}</button>`;
 $('#acGo').onclick=acOpen}
function acOpen(){const sh=$('#acSh');sh.hidden=false;document.documentElement.classList.add('gnoscroll');ACS.msg='';ACS.view=acMode()=='claude'?'cl':!ACS.u?'login':ACS.prof&&ACS.prof.role=='teacher'?'t':'s';if(ACS.view=='s')acLS('acSeen',String(Date.now()));
 acRender();if(acAvail()&&!ACS.listen)acStart().then(()=>acRender()).catch(e=>{ACS.ok=0,ACS.msg=acMsgOf(e);acRender()});if(ACS.view=='t')acTLoad();setTimeout(()=>{const x=$('#acX');if(x)x.focus()},50)}
function acClose(){ACS.lastV='';$('#acSh').hidden=true;document.documentElement.classList.remove('gnoscroll');ACS.stu=null;acCard()}
function acGo(v){ACS.view=v;ACS.msg='';ACS.del='';acRender();const b=$('#acBd');if(b)b.scrollTop=0}
const acTabs=c=>`<div class="acseg actabs">${[['login','로그인'],['joinP','개인'],['joinS','학원 학생'],['joinT','선생님']].map(([v,l])=>v==c?`<button type="button" class="on">${l}</button>`:`<button type="button" data-act="go" data-v="${v}">${l}</button>`).join('')}</div>`;
/* 화면을 다시 그려도 적던 내용과 커서는 남겨요(서버 연결이나 새 소식이 도착할 때) */
function acKeep(){const key=e=>{const f=e.form;return f&&e.name?[f.dataset.form,f.dataset.id||f.dataset.who||'',e.name].join('|'):''},els=()=>$$('#acBd form input,#acBd form textarea,#acBd form select'),box=$('#acBd'),st=box.scrollTop,m={},a=document.activeElement,ak=box.contains(a)?key(a):'';let ss=null;try{ss=[a.selectionStart,a.selectionEnd]}catch(e){}
 els().forEach(e=>{const k=key(e);if(!k)return;if(e.type=='checkbox'){if(e.checked!=e.defaultChecked)m[k]=e.checked}else if(e.tagName=='SELECT'){if(e.selectedIndex>0)m[k]=e.value}else if(e.value!==e.defaultValue)m[k]=e.value});
 return()=>{els().forEach(e=>{const k=key(e);if(k in m){if(e.type=='checkbox'){e.checked=m[k];if(e.dataset.act=='u14')acAct('u14',e)}else e.value=m[k]}if(k&&k==ak){e.focus({preventScroll:true});try{if(ss)e.setSelectionRange(ss[0],ss[1])}catch(x){}}});box.scrollTop=st}}
function acRender(){const sh=$('#acSh');if(!sh||sh.hidden)return;let v=ACS.view,h='',T='학원';
 if(ACS.u&&(v=='login'||v=='joinP'||v=='joinS'||v=='joinT'))v=ACS.view=ACS.prof&&ACS.prof.role=='teacher'?'t':'s';
 if(v!='cl'&&!ACS.u&&!['login','joinP','joinS','joinT','reset'].includes(v))v=ACS.view='login';
 const M=ACS.msg?`<p class="acmsg${ACS.ok?' ok':''}" role="${ACS.ok?'status':'alert'}">${acE(ACS.msg)}</p>`:'';
 if(v=='login'){T='로그인';h=`${acTabs('login')}<div class="acduo"><div class="acl">
  <form data-form="login" class="acf"><label>이메일<input name="email" type="email" autocomplete="email" required></label><label>비밀번호<input name="pw" type="password" autocomplete="current-password" required minlength="6"></label>${M}<button class="p">로그인</button></form>
  <button type="button" class="aclink" data-act="go" data-v="reset">비밀번호를 잊었어요</button></div><div class="acr">
  <div class="acways"><div><b>개인</b><p>연습 기록·펫·설정을 계정에 백업해서 폰을 바꾸거나 다른 기기에서도 이어서 써요. 친구 순위와 모든 사용자와 겨루는 전체 순위도 저절로 바뀌어요.</p></div><div><b>학원 학생 · 선생님</b><p>학원에 가입하면 연습 기록이 선생님께 전달되고, 선생님이 댓글·총평·과제로 피드백해 줘요. 개인 기능도 같이 써요.</p></div></div>
  <p class="acnote">로그인하지 않아도 모든 연습 기능은 그대로 써요. 기록은 이 기기에만 저장돼요.</p></div></div>`}
 else if(v=='joinP'){T='개인 가입';h=`${acTabs('joinP')}
  <form data-form="joinP" class="acf acduo"><div class="acl"><label>이름 <small>계정과 친구 순위에 보이는 이름</small><input name="name" maxlength="30" autocomplete="nickname" required value="${acE((typeof PET!='undefined'&&PET&&PET.me&&PET.me.n)||'')}"></label>
  <label>이메일<input name="email" type="email" autocomplete="email" required></label><label>비밀번호 <small>6자 이상</small><input name="pw" type="password" autocomplete="new-password" minlength="6" required></label></div><div class="acr">
  <div class="acagree"><b>개인정보 수집·이용 안내</b><ul><li>모으는 정보: 이름, 이메일, 연습 기록(항목·시간·메모), 연습 펫, 앱 설정</li><li>쓰는 곳: 기록 백업과 여러 기기에서 이어 쓰기, 친구 순위</li><li>순위에 보이는 것: 이름, 이번 주·전체 연습 시간, 연속 연습일, 펫 — 친구 순위는 친구 코드를 주고받은 사람에게, 전체 순위는 모든 사용자에게 (전체 순위는 언제든 끌 수 있어요)</li><li>이 기기에 있던 기록과 펫도 계정에 함께 저장돼요</li><li>보관: 계정을 지우면 바로 지워요</li></ul><a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침 전체 보기</a></div>
  <label class="acck"><input type="checkbox" name="age"> [필수] 만 14세 이상이에요</label>
  <label class="acck"><input type="checkbox" name="agree"> [필수] 개인정보 수집·이용에 동의해요</label>${M}<button class="p">가입하기</button>
  <p class="acnote">만 14세 미만은 학원 선생님께 학원 코드를 받아 학원 학생으로 가입해요(보호자 동의를 거쳐요).</p></div></form>`}
 else if(v=='reset'){T='비밀번호 다시 만들기';h=`<form data-form="reset" class="acf"><label>가입한 이메일<input name="email" type="email" autocomplete="email" required></label>${M}<button class="p">재설정 메일 보내기</button></form><button type="button" class="aclink" data-act="go" data-v="login">로그인으로 돌아가기</button>`}
 else if(v=='joinS'){T='학원 학생 가입';h=`${acTabs('joinS')}
  <form data-form="joinS" class="acf acduo"><div class="acl"><label>이름 <small>선생님께 보이는 이름</small><input name="name" maxlength="30" autocomplete="name" required></label>
  <label>학원 코드 <small>선생님께 받은 6자리</small><input name="code" maxlength="6" autocapitalize="characters" autocomplete="off" required class="accode"></label>
  <label>이메일<input name="email" type="email" autocomplete="email" required></label><label>비밀번호 <small>6자 이상</small><input name="pw" type="password" autocomplete="new-password" minlength="6" required></label>
  <label class="acck"><input type="checkbox" name="u14" data-act="u14"> 만 14세 미만이에요</label>
  <div class="acg" id="acG" hidden><p>만 14세 미만은 법에 따라 보호자 동의가 필요해요. 보호자 정보를 적어 주시면 선생님이 보호자 동의를 확인한 뒤 가입을 승인해요.</p>
  <label>보호자 이름<input name="gname" maxlength="30"></label><label>보호자 연락처 <small>전화번호나 이메일</small><input name="gcontact" maxlength="60"></label>
  <label class="acck"><input type="checkbox" name="gok"> [필수] 보호자가 개인정보 수집·이용 안내에 동의했어요</label></div></div><div class="acr">
  <div class="acagree"><b>개인정보 수집·이용 안내</b><ul><li>모으는 정보: 이름, 이메일, 연습 기록(항목·시간·메모)${'<span class="acu14"> , 보호자 이름·연락처</span>'}</li><li>쓰는 곳: 우리 학원 선생님의 연습 관리와 피드백, 내 기록 백업</li><li>보는 사람: 같은 학원 선생님만 (다른 학생은 못 봐요)</li><li>보관: 탈퇴하거나 학원에서 나가면 바로 지워요</li></ul><a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침 전체 보기</a></div>
  <label class="acck"><input type="checkbox" name="agree"> [필수] 개인정보 수집·이용에 동의해요</label>${M}<button class="p">가입하고 승인 요청</button></div></form>`}
 else if(v=='joinT'){T='선생님 가입';h=`${acTabs('joinT')}
  <form data-form="joinT" class="acf acduo"><div class="acl"><label>선생님 이름<input name="name" maxlength="30" autocomplete="name" required></label><label>학원 이름<input name="aname" maxlength="40" required></label>
  <label>이메일<input name="email" type="email" autocomplete="email" required></label><label>비밀번호 <small>6자 이상</small><input name="pw" type="password" autocomplete="new-password" minlength="6" required></label></div><div class="acr">
  <div class="acagree"><b>선생님이 지켜 주세요</b><ul><li>학생 정보와 연습 기록은 학원 연습 관리에만 써요.</li><li>만 14세 미만 학생은 보호자 동의를 확인한 뒤에 승인해요.</li><li>그만둔 학생은 목록에서 내보내면 그 학생의 기록도 지워져요.</li></ul><a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침 전체 보기</a></div>
  <label class="acck"><input type="checkbox" name="agree"> [필수] 내 이름·이메일 수집·이용에 동의해요</label><label class="acck"><input type="checkbox" name="agree2"> [필수] 위 내용을 지킬게요</label>${M}<button class="p">학원 만들기</button></div></form>`}
 else if(v=='cl')({T,h}=acViewCl());
 else if(v=='s')({T,h}=acViewS(M));
 else if(v=='t')({T,h}=acViewT(M));
 else if(v=='stu')({T,h}=acViewStu(M));
 else if(v=='acct')({T,h}=acViewAcct(M));
 $('#acT').textContent=T;$('#acBack').style.visibility=(v=='stu'||v=='acct'||v=='reset')?'visible':'hidden';const kp=v==ACS.lastV&&!ACS.wipe?acKeep():null;ACS.wipe=0;$('#acBd').innerHTML=h;if(kp)kp();
 if(acMode()=='none'){$('#acBd').insertAdjacentHTML('afterbegin','<div class="acoff" role="status"><b>아직 로그인할 수 없어요</b><p>로그인 서버가 연결되기 전이라 화면만 볼 수 있어요. 연습 기록과 펫은 이 기기에 그대로 저장돼요.</p></div>');$$('#acBd form input,#acBd form button.p').forEach(x=>x.disabled=true)}

 const bx=$('#acSh .acbox'),two=['login','joinP','joinS','joinT'].includes(v);bx.classList.toggle('two',two);bx.classList.toggle('wide',!two&&v!='reset');
 if(v!=ACS.lastV){ACS.lastV=v;if(['login','joinP','joinS','joinT','reset'].includes(v))try{if(matchMedia('(pointer:fine)').matches){const i=$('#acBd form input:not([type=checkbox])');if(i&&!i.value)i.focus()}}catch(e){}}}
/* Claude 안에서 열었을 때: 비밀번호 없이 Claude 계정에 저장돼요 */
function acViewCl(){const c=pCur(),st=plSt.s,t=st=='ok'?acSyncTxt():st=='wait'?'기록을 맞추는 중이에요…':'서버에 연결하지 못했어요. 지금은 이 기기에만 저장돼요.';
 return{T:'내 계정',h:`<div class="acme"><div class="acmeh"><b>${acE(PET.me.n||'이름을 아직 안 정했어요')}</b><span>Claude 계정으로 로그인됨</span></div><p class="acsync${st=='ok'?' ok':st=='wait'?'':' err'}">${acE(t)}</p></div>
 <div class="acsum"><div><b>${plAll().length}개</b><span>연습 기록</span></div><div><b>${pHM(pWeek())}</b><span>이번 주</span></div><div><b>${pStage(c)==4?'최종':PSTG[pStage(c)]}</b><span>펫 단계</span></div></div>
 <p class="acnote">여기서는 이메일이나 비밀번호를 따로 넣지 않아요. 연습 기록과 펫이 내 Claude 계정에 저장되고, 다른 기기에서 같은 Claude 계정으로 열면 이어서 써요.</p>
 <div class="acrow"><button type="button" class="sc2" data-act="rank">이름 정하기 · 순위 보기</button></div>
 <h4 class="ach">이메일 로그인 · 학원</h4><p class="acnote">이메일 로그인, 저절로 바뀌는 친구·전체 순위, 학원 기능은 웹사이트로 올린 피아노 연습실에서 쓰는 기능이에요.</p>`}}
function acTaskHTML(t,logs,teacher){const p=acProg(t,logs),pct=Math.min(100,p.done/Math.max(1,t.days)*100),past=t.to<pToday();
 return `<div class="actk${p.done>=t.days?' done':''}"><div class="actkh"><b>${acE(t.title)}</b><span>${p.done}/${t.days}일${p.done>=t.days?' ✓':''}</span></div><div class="acbar2"><i style="width:${pct.toFixed(0)}%"></i></div><small>${acE(t.from.slice(5).replace('-','/'))} ~ ${acE(t.to.slice(5).replace('-','/'))} · ${t.item?acE(t.item)+' ':''}하루 ${t.min}분 이상 · 지금까지 ${hm(p.tot)}${past?' · 기간 끝남':''}</small>${teacher?`<button type="button" class="aclink acdel" data-act="tdel" data-id="${acE(t.id)}">${ACS.del=='t'+t.id?'정말 지울까요?':'과제 지우기'}</button>`:''}</div>`}
function acViewS(M){const p=ACS.prof;if(!p)return{T:'내 계정',h:'<p class="acnote">계정 정보를 불러오는 중이에요…</p>'+M};
 if(!p.aid)return acViewP(M);
 const m=ACS.mem;if(!m)return{T:p.aname||'학원',h:'<p class="acnote">학원 정보를 불러오는 중이에요…</p>'+M+'<button type="button" class="aclink" data-act="go" data-v="acct">내 계정</button>'};
 if(m.status!='active')return{T:p.aname,h:`<div class="acwait"><b>승인을 기다리고 있어요</b><p>${acE(p.aname)} 선생님이 승인하면 연습 기록이 전달되기 시작해요.${m.u14?' 만 14세 미만이라 선생님이 보호자 동의를 확인한 뒤 승인해요.':''}</p></div>${M}<button type="button" class="aclink" data-act="go" data-v="acct">내 계정</button>`};
 const lg=plAll(),wk=ACS.notes.filter(n=>n.kind=='week'),lc=ACS.notes.filter(n=>n.kind=='log'),st=acStats(lg);
 let h=`<div class="acsum"><div><b>${pHM(st.wk)}</b><span>이번 주</span></div><div><b>${pHM(st.today)}</b><span>오늘</span></div><div><b>${st.st}일</b><span>연속 연습</span></div></div>`;
 h+=`<h4 class="ach">선생님 과제</h4>`+(ACS.tasks.length?ACS.tasks.map(t=>acTaskHTML(t,lg,false)).join(''):'<p class="acempty">아직 받은 과제가 없어요.</p>');
 h+=`<h4 class="ach">주간 총평</h4>`+(wk.length?wk.map(n=>`<div class="acnt wk"><small>${acE(n.ref.slice(5).replace('-','/'))} 주 · ${acE(n.by||'선생님')}</small><p>${acE(n.text)}</p></div>`).join(''):'<p class="acempty">아직 총평이 없어요.</p>');
 h+=`<h4 class="ach">연습 기록 댓글</h4>`+(lc.length?lc.map(n=>`<div class="acnt"><small>${acE(n.info||'')} · ${acE(n.by||'선생님')}</small><p>${acE(n.text)}</p></div>`).join(''):'<p class="acempty">아직 댓글이 없어요.</p>');
 h+=M+`<div class="acrow"><button type="button" class="sc2" data-act="sync">지난 30일 기록 보내기</button><button type="button" class="sc2" data-act="go" data-v="acct">내 계정</button></div><p class="acnote">타이머에서 저장한 연습 기록이 자동으로 선생님께 전달돼요. 인터넷이 끊겼을 때 저장한 기록은 다음에 앱을 열 때 보내져요.</p>`;
 return{T:p.aname,h}}
function acViewP(M){const p=ACS.prof,st=plSt.s,lg=plAll(),c=(()=>{try{return pCur()}catch(e){return null}})(),nf=Object.keys(ACF.subs).length;
 let h=`<div class="acme"><div class="acmeh"><b>${acE(p.name||'')}</b><span>개인 계정 · ${acE(ACS.u&&ACS.u.email)}</span></div><p class="acsync${st=='ok'?' ok':st=='err'?' err':''}">${acE(acSyncTxt())}</p></div>`;
 h+=`<div class="acsum"><div><b>${lg.length}개</b><span>백업한 연습 기록</span></div><div><b>${pHM(pWeek())}</b><span>이번 주</span></div><div><b>${c?acE(PSTG[pStage(c)]=='개쩌는 피아니스트'?'최종':PSTG[pStage(c)]):'–'}</b><span>펫 단계</span></div></div>`;
 h+=`<h4 class="ach">친구 순위 <span>${nf}명</span></h4><div class="accodebox"><div><small>내 친구 코드 · 친구에게 알려 주세요</small><b>${acE(ACF.fc||'······')}</b></div><button type="button" class="sc2" data-act="fccopy">복사</button><button type="button" class="sc2" data-act="rank">순위 보기</button></div>`;
 h+=`<p class="acnote">친구도 로그인한 뒤 순위 칸에 내 친구 코드를 넣으면, 서로의 이번 주 연습 시간이 저절로 순위에 올라가요.</p>`;
 h+=`<h4 class="ach">학원 가입</h4>${ACS.gone?`<p class="acnote">${acE(ACS.gone)}에서 가입이 끝났어요. 선생님이 요청을 거절했거나 학원에서 내보냈어요. 학원 코드를 다시 넣으면 새로 요청할 수 있어요.</p>`:'<p class="acnote">학원 선생님께 받은 코드를 넣으면, 선생님이 승인한 뒤부터 연습 기록이 선생님께 전달되고 피드백을 받아요.</p>'}`;
 h+=`<form data-form="code" class="acf"><label>학원 코드 <small>선생님께 받은 6자리</small><input name="code" maxlength="6" class="accode" required></label>${p.u14?`<div class="acg"><p>만 14세 미만은 보호자 동의가 필요해요. 선생님이 보호자 동의를 확인한 뒤 승인해요.</p><label>보호자 이름<input name="gname" maxlength="30"></label><label>보호자 연락처 <small>전화번호나 이메일</small><input name="gcontact" maxlength="60"></label><label class="acck"><input type="checkbox" name="gok"> [필수] 보호자가 개인정보 수집·이용에 동의했어요</label></div>`:''}${M}<button class="p">승인 요청 보내기</button></form>`+`<button type="button" class="aclink" data-act="go" data-v="acct">내 계정 · 로그아웃</button>`;
 return{T:'내 계정',h}}
function acViewT(M){const p=ACS.prof,a=ACS.aca;if(!p)return{T:'선생님',h:'<p class="acnote">불러오는 중이에요…</p>'};
 const pend=ACS.mems.filter(m=>m.status=='pending'),act=ACS.mems.filter(m=>m.status=='active');
 let h=`<div class="accodebox"><div><small>학원 코드 · 학생에게 알려 주세요</small><b>${acE(a?a.code:'······')}</b></div><button type="button" class="sc2" data-act="copy">복사</button><button type="button" class="sc2" data-act="newcode">${ACS.del=='code'?'정말 바꿀까요?':'새 코드'}</button></div>`;
 if(pend.length)h+=`<h4 class="ach">승인 대기 <span>${pend.length}명</span></h4>`+pend.map(m=>`<div class="acpend"><div class="acpn"><b>${acE(m.name)}</b>${m.u14?'<em class="acu">만 14세 미만</em>':''}<small>${new Date(m.joined).toLocaleDateString('ko-KR')} 신청</small></div>
  ${m.u14?`<div class="acgi">보호자 ${acE(m.guardian&&m.guardian.name)} · ${acE(m.guardian&&m.guardian.contact)}<label class="acck"><input type="checkbox" data-act="gok" data-id="${acE(m.id)}"${ACS.open['g'+m.id]?' checked':''}> 보호자 동의를 확인했어요</label></div>`:''}
  <div class="acrow"><button type="button" class="p acok" data-act="approve" data-id="${acE(m.id)}"${m.u14&&!ACS.open['g'+m.id]?' disabled':''}>승인</button><button type="button" class="sc2" data-act="reject" data-id="${acE(m.id)}">${ACS.del=='r'+m.id?'정말 거절할까요?':'거절'}</button></div></div>`).join('');
 const rows=act.map(m=>({m,s:acStats(ACS.tlogs[m.id]||[]),ld:!!ACS.tlogs[m.id]})),key=ACS.per=='w'?'wk':'d30';rows.sort((x,y)=>y.s[key]-x.s[key]);
 h+=`<div class="achr"><h4 class="ach">학생 <span>${act.length}명</span></h4><div class="acseg sm"><button type="button" data-act="per" data-v="w"${ACS.per=='w'?' class="on"':''}>이번 주</button><button type="button" data-act="per" data-v="m"${ACS.per=='m'?' class="on"':''}>30일</button></div></div>`;
 h+=act.length?`<ol class="acrank">${rows.map((r,i)=>`<li><button type="button" data-act="stu" data-id="${acE(r.m.id)}"><span class="ark${i<3&&r.s[key]>0?' r'+(i+1):''}">${i+1}</span><span class="arn"><b>${acE(r.m.name)}</b><small>${r.ld?`오늘 ${pHM(r.s.today)} · 연속 ${r.s.st}일 · ${acAgo(r.s.last)}`:'불러오는 중…'}</small></span><span class="arv">${pHM(r.s[key])}</span></button></li>`).join('')}</ol>`:'<p class="acempty">아직 학생이 없어요. 위의 학원 코드를 학생에게 알려 주세요.</p>';
 h+=M+`<div class="acrow"><button type="button" class="sc2" data-act="reload">새로고침</button><button type="button" class="sc2" data-act="taskall">모두에게 과제</button><button type="button" class="sc2" data-act="go" data-v="acct">내 계정</button></div>`;
 if(ACS.open.taskall)h+=acTaskForm('all');
 return{T:p.aname||'선생님',h}}
function acTaskForm(who){const ws=pWS(),we=(()=>{const d=new Date(ws+'T12:00:00');d.setDate(d.getDate()+6);return day(d)})(),items=[...new Set(PL_DEF.concat(QS.map(q=>q[2])))];
 return `<form data-form="task" data-who="${acE(who)}" class="acf actf"><b>${who=='all'?'모든 학생에게 과제 내기':'과제 내기'}</b><label>항목<select name="item"><option value="">아무 항목이나</option>${items.map(x=>`<option>${acE(x)}</option>`).join('')}</select></label>
 <div class="acrow2"><label>하루 목표 (분)<input name="min" type="number" min="5" max="300" value="30" inputmode="numeric"></label><label>며칠<input name="days" type="number" min="1" max="31" value="5" inputmode="numeric"></label></div>
 <div class="acrow2"><label>시작<input name="from" type="date" value="${ws}"></label><label>끝<input name="to" type="date" value="${we}"></label></div><button class="p">과제 보내기</button></form>`}
function acViewStu(M){const m=ACS.mems.find(x=>x.id==ACS.stu);if(!m)return{T:'학생',h:'<p class="acempty">학생 정보를 찾지 못했어요.</p>'};const lg=ACS.tlogs[m.id]||[],s=acStats(lg),ws=pWS(),wn=ACS.snotes.find(n=>n.id=='w-'+ws);
 const cats=Object.entries(s.cat).sort((a,b)=>b[1]-a[1]),mx=cats.length?cats[0][1]:1;
 let h=`<div class="acsum"><div><b>${pHM(s.wk)}</b><span>이번 주</span></div><div><b>${pHM(s.d30)}</b><span>30일</span></div><div><b>${s.st}일</b><span>연속 연습</span></div></div>`;
 if(cats.length)h+=`<div class="accat">${cats.map(([k,v])=>`<div class="tkcr"><span class="pln"><i style="background:${plCol(k)}"></i><span>${acE(k)}</span></span><span class="tkcb"><b style="width:${(v/mx*100).toFixed(0)}%;background:${plCol(k)}"></b></span><span class="tkcv">${hm(v)}</span></div>`).join('')}</div>`;
 h+=`<h4 class="ach">과제</h4>`+(ACS.stasks.length?ACS.stasks.map(t=>acTaskHTML(t,lg,true)).join(''):'<p class="acempty">낸 과제가 없어요.</p>')+acTaskForm(m.id);
 h+=`<h4 class="ach">이번 주 총평 <span>${ws.slice(5).replace('-','/')} 주</span></h4><form data-form="week" class="acf"><textarea name="text" rows="3" maxlength="1000" placeholder="이번 주 연습을 보고 한마디 남겨 주세요">${acE(wn?wn.text:'')}</textarea><button class="p">총평 저장</button></form>`;
 const old=ACS.snotes.filter(n=>n.kind=='week'&&n.id!='w-'+ws);if(old.length)h+=old.map(n=>`<div class="acnt wk"><small>${acE(n.ref.slice(5).replace('-','/'))} 주</small><p>${acE(n.text)}</p></div>`).join('');
 h+=`<h4 class="ach">연습 기록 <span>최근 30일</span></h4>`;
 const lg30=lg.filter(l=>l.t>=Date.now()-30*864e5);
 h+=lg30.length?lg30.map(l=>{const n=ACS.snotes.find(x=>x.id=='l-'+l.id),d=new Date(l.t),op=ACS.open['c'+l.id];return `<div class="aclog"><div class="aclh"><span><b>${acE(l.i)}</b> ${hm(l.d)}${l.man?' <em class="acu">직접 추가</em>':''}</span><small>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</small></div>${l.m&&l.m!='직접 추가'?`<p class="aclm">${acE(l.m)}</p>`:''}${n&&!op?`<div class="acnt"><p>${acE(n.text)}</p></div>`:''}
  ${op?`<form data-form="cmt" data-id="${acE(l.id)}" class="acf acin"><textarea name="text" rows="2" maxlength="1000" placeholder="이 연습에 댓글 남기기">${acE(n?n.text:'')}</textarea><div class="acrow"><button class="p">댓글 저장</button>${n?`<button type="button" class="sc2" data-act="cdel" data-id="${acE(l.id)}">댓글 지우기</button>`:''}</div></form>`:`<button type="button" class="aclink" data-act="cmt" data-id="${acE(l.id)}">${n?'댓글 고치기':'댓글 달기'}</button>`}</div>`}).join(''):'<p class="acempty">최근 30일 기록이 없어요.</p>';
 h+=M+`<button type="button" class="sc2 acdanger" data-act="kick" data-id="${acE(m.id)}">${ACS.del=='k'+m.id?'정말 내보낼까요? 이 학생의 기록도 지워져요':'학원에서 내보내기'}</button>`;
 return{T:m.name+(m.u14?' · 만 14세 미만':''),h}}
function acViewAcct(M){const u=ACS.u,p=ACS.prof||{};return{T:'내 계정',h:`<div class="acwait"><b>${acE(p.name||'')}</b><p>${acE(u&&u.email)} · ${p.role=='teacher'?'선생님':p.aid?'학원 학생':'개인'}${p.aname?' · '+acE(p.aname):''}</p></div>
 <p class="acsync${plSt.s=='ok'?' ok':plSt.s=='err'?' err':''}">${acE(acSyncTxt())}</p><p class="acnote">연습 기록, 연습 펫, 앱 설정(메트로놈 프리셋 등)이 이 계정에 백업돼요. 다른 기기에서 같은 계정으로 로그인하면 이어서 써요. 로그아웃해도 이 기기의 기록은 남아요.</p>
 <div class="acrow"><button type="button" class="sc2" data-act="logout">로그아웃</button>${p.role=='student'&&p.aid?`<button type="button" class="sc2" data-act="leave">${ACS.del=='leave'?'정말 나갈까요? 내 기록도 지워져요':'학원 나가기'}</button>`:''}</div>
 <h4 class="ach">계정 삭제</h4><p class="acnote">${p.role=='teacher'?'계정 백업과 친구 순위 연결, 학원과 모든 학생의 기록, 피드백이 함께 지워지고 되돌릴 수 없어요.':'계정, 백업한 기록·펫·설정, 친구 순위 연결'+(p.aid?', 학원에 보낸 연습 기록과 받은 피드백':'')+'이 모두 지워지고 되돌릴 수 없어요. 이 기기의 연습 기록은 그대로 남아요.'}</p>
 <form data-form="delme" class="acf"><label>비밀번호 확인<input name="pw" type="password" autocomplete="current-password" required></label>${M}<button class="p acdanger2">계정 삭제</button></form>`}}
/* 버튼 · 폼 */
async function acAct(a,b){const id=b.dataset.id;try{
 if(a=='go')acGo(b.dataset.v);
 else if(a=='u14'){const g=$('#acG');if(g)g.hidden=!b.checked;$$('.acu14').forEach(x=>x.style.display=b.checked?'inline':'')}
 else if(a=='per'){ACS.per=b.dataset.v;acRender()}
 else if(a=='stu'){ACS.view='stu';ACS.msg='';ACS.del='';ACS.open={};acStuLoad(id)}
 else if(a=='reload'){ACS.tlogs={};acRender();await acTLoad(true)}
 else if(a=='copy'){const c=ACS.aca&&ACS.aca.code;if(c)gmCopyText(c,b,'복사')}
 else if(a=='newcode'){if(ACS.del!='code'){ACS.del='code';acRender();return}ACS.del='';const old=ACS.aca.code,c=await acNewCode(),bt=ADB().batch();bt.set(ADB().collection('codes').doc(c),{aid:ACS.aca.id,name:ACS.aca.name});if(old)bt.delete(ADB().collection('codes').doc(old));bt.update(aRef(ACS.aca.id),{code:c});await bt.commit();ACS.aca.code=c;acRender()}
 else if(a=='gok'){ACS.open['g'+id]=b.checked;acRender()}
 else if(a=='approve'){const m=ACS.mems.find(x=>x.id==id);if(!m)return;if(m.u14&&!ACS.open['g'+id])return;await mRef(ACS.prof.aid,id).update({status:'active',gOk:!!m.u14});ACS.msg='';}
 else if(a=='reject'||a=='kick'){const k=(a=='reject'?'r':'k')+id;if(ACS.del!=k){ACS.del=k;acRender();return}ACS.del='';await acDelTree(ACS.prof.aid,id);delete ACS.tlogs[id];if(a=='kick')acGo('t')}
 else if(a=='taskall'){ACS.open.taskall=!ACS.open.taskall;acRender()}
 else if(a=='tdel'){if(ACS.del!='t'+id){ACS.del='t'+id;acRender();return}ACS.del='';await mRef(ACS.prof.aid,ACS.stu).collection('tasks').doc(id).delete();ACS.stasks=ACS.stasks.filter(x=>x.id!=id);acRender()}
 else if(a=='cmt'){ACS.open['c'+id]=true;acRender();setTimeout(()=>{const t=document.querySelector(`#acBd form[data-id="${CSS.escape(id)}"] textarea`);if(t)t.focus()},30)}
 else if(a=='cdel'){await acNoteRef(ACS.stu,'l-'+id).delete();ACS.snotes=ACS.snotes.filter(x=>x.id!='l-'+id);ACS.open['c'+id]=false;acRender()}
 else if(a=='sync'){b.disabled=true;const n=await acSync(30);ACS.ok=1,ACS.msg=n?`기록 ${n}개를 보냈어요.`:'보낼 새 기록이 없어요.';acRender()}
 else if(a=='logout'){b.disabled=true;try{pDbSave(true);acPubSave(true)}catch(e){}await Promise.race([plQ,new Promise(r=>setTimeout(r,1500))]);ACS.gen++;acUnsub();acCloudOff();await AAU().signOut();acGo('login')}
 else if(a=='fccopy'){if(ACF.fc)gmCopyText(ACF.fc,b,'복사')}
 else if(a=='rank'){acClose();try{show(TABI('timer'));pTabSet('r');pRRender('');setTimeout(()=>{const x=$('#petSeg');if(x)x.scrollIntoView({block:'start',behavior:'smooth'})},120)}catch(e){}}
 else if(a=='leave'){if(ACS.del!='leave'){ACS.del='leave';acRender();return}ACS.del='';await acLeave();acGo('s')}
 }catch(e){ACS.ok=0,ACS.msg=e&&e.m||acMsgOf(e);acRender()}}
async function acSubmit(k,f){const btn=f.querySelector('button.p');if(btn){if(btn.disabled)return;btn.disabled=true}ACS.msg='';try{const v=acForm(f);
 if(k=='login'){await acStart();await AAU().signInWithEmailAndPassword(v.email,v.pw)}
 else if(k=='reset'){await acStart();await AAU().sendPasswordResetEmail(v.email);ACS.ok=1,ACS.msg='재설정 메일을 보냈어요. 메일함을 확인해 주세요.'}
 else if(k=='joinP')await acSignP(f);
 else if(k=='joinS')await acSignS(f);
 else if(k=='joinT')await acSignT(f);
 else if(k=='code'){if(!/^[A-Z0-9]{6}$/.test(v.code))throw{m:'학원 코드 6자리를 넣어 주세요.'};const u14=!!ACS.prof.u14;if(u14&&(!v.gname||!v.gcontact||!v.gok))throw{m:'보호자 이름, 연락처, 보호자 동의가 필요해요.'};await acJoin(ACS.u.uid,v.code,{name:ACS.prof.name,u14,guardian:u14?{name:v.gname.slice(0,30),contact:v.gcontact.slice(0,60)}:null})}
 else if(k=='task'){const who=f.dataset.who,min=Math.max(5,Math.min(300,Math.round(+v.min||30))),days=Math.max(1,Math.min(31,Math.round(+v.days||1)));if(!v.from||!v.to||v.to<v.from)throw{m:'기간을 다시 확인해 주세요.'};
  const t={title:`${v.item||'연습'} ${min}분 × ${days}일`,item:v.item||'',min,days,from:v.from,to:v.to,at:Date.now()},us=who=='all'?ACS.mems.filter(m=>m.status=='active').map(m=>m.id):[who];
  for(const u of us){const r=await mRef(ACS.prof.aid,u).collection('tasks').add(t);if(who!='all')ACS.stasks.unshift(Object.assign({id:r.id},t))}ACS.open.taskall=false;ACS.ok=1,ACS.msg=who=='all'?`학생 ${us.length}명에게 과제를 보냈어요.`:'과제를 보냈어요.'}
 else if(k=='week'){const ws=pWS();if(!v.text){await acNoteRef(ACS.stu,'w-'+ws).delete();ACS.snotes=ACS.snotes.filter(x=>x.id!='w-'+ws)}else{const n={kind:'week',ref:ws,text:v.text.slice(0,1000),at:Date.now(),by:ACS.prof.name||'선생님',info:''};await acNoteRef(ACS.stu,'w-'+ws).set(n);ACS.snotes=[Object.assign({id:'w-'+ws},n)].concat(ACS.snotes.filter(x=>x.id!='w-'+ws))}ACS.ok=1,ACS.msg='총평을 저장했어요.'}
 else if(k=='cmt'){const id=f.dataset.id,l=(ACS.tlogs[ACS.stu]||[]).find(x=>x.id==id);if(!l)return;const d=new Date(l.t);
  if(!v.text){await acNoteRef(ACS.stu,'l-'+id).delete();ACS.snotes=ACS.snotes.filter(x=>x.id!='l-'+id)}
  else{const n={kind:'log',ref:id,text:v.text.slice(0,1000),at:Date.now(),by:ACS.prof.name||'선생님',info:`${d.getMonth()+1}/${d.getDate()} ${l.i} ${hm(l.d)}`};await acNoteRef(ACS.stu,'l-'+id).set(n);ACS.snotes=[Object.assign({id:'l-'+id},n)].concat(ACS.snotes.filter(x=>x.id!='l-'+id))}ACS.open['c'+id]=false}
 else if(k=='delme'){await acDeleteMe(v.pw);ACS.msg='';acGo('login')}
 ACS.wipe=1;acRender()}catch(e){const m=e&&e.m||acMsgOf(e);ACS.ok=0;ACS.msg=m;if(document.contains(f))acFormMsg(f,m);else acRender()}finally{if(btn&&document.contains(btn))btn.disabled=false}}
function acFormMsg(f,m){let p=f.querySelector('.acmsg');if(!p){p=document.createElement('p');p.className='acmsg';p.setAttribute('role','alert');const b=f.querySelector('button.p');(b?b.parentNode:f).insertBefore(p,b)}p.textContent=m;try{p.scrollIntoView({block:'nearest'})}catch(e){}}
function acInit(){const el=$('#acCard');if(!el)return;document.body.appendChild($('#acSh'));
 $('#acX').onclick=acClose;$('#acSh').addEventListener('click',e=>{if(e.target.id=='acSh'&&innerWidth>=700)acClose()});$('#acBack').onclick=()=>{ACS.stu=null;acGo(ACS.prof&&ACS.prof.role=='teacher'?'t':ACS.u?'s':'login')};
 $('#acBd').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&b.tagName!='INPUT')acAct(b.dataset.act,b)});
 $('#acBd').addEventListener('change',e=>{const b=e.target.closest('input[data-act]');if(b)acAct(b.dataset.act,b)});
 $('#acBd').addEventListener('submit',e=>{e.preventDefault();acSubmit(e.target.dataset.form,e.target)});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#acSh').hidden)acClose()});
 addEventListener('online',()=>{if(acCanPush())acSync(14);else if(acAvail()&&acLS('acOn')=='1'&&!ACS.listen)acStart().catch(()=>{})});
 const tch=()=>{ACF.touch=true;removeEventListener('pointerdown',tch,true);removeEventListener('keydown',tch,true)};addEventListener('pointerdown',tch,true);addEventListener('keydown',tch,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&plKind=='fb'){try{pDbSave(true);acPubSave(true);csPush()}catch(e){}}});
 try{if(sessionStorage.getItem('pn.csRelT')){sessionStorage.removeItem('pn.csRelT');setTimeout(()=>csToast('다른 기기에서 바꾼 설정을 불러왔어요'),600)}if(sessionStorage.getItem('pn.csOpen')){sessionStorage.removeItem('pn.csOpen');setTimeout(()=>{if(acAvail())acOpen()},700)}}catch(e){}
 acCard();if(acAvail()&&acLS('acOn')=='1')acStart().catch(()=>{})}
