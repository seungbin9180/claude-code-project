/* ===== 연습 탭 · 코드표 탭: 3D 손과 악보 진행 ===== */
const PN=(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],{OPT}=TH;
/* ---------- 설정 ---------- */
const S0={mode:'pose',names:'abc',hand3:true,num:true,hint:true,sound:true,sheet:true,nm:true,
 ps:{pos:'good',hand:'rh',sub:2,bpm:60,metro:true,countin:true,loop:false},
 sc:{type:'major',root:'C',hand:'rh',oct:1,dir:'updown',sub:1,bpm:72,metro:true,countin:true,loop:false},
 sg:{id:'star',han:-1,hand:'both',sec:-1,sub:2,bpm:0,metro:true,countin:true,loop:false},
 ct:{prog:'251maj',root:'C',pat:'1357',rhy:'8',lh:'none',hand:'both',swing:true,metro:true,countin:true,loop:true,bpm:80},
 cp:{prog:'251maj',root:'C',voice:'rootless',inv:'auto',rhy:'charleston',rh:'tone',pat:'1357',note:'8',bass:'walk',hand:'both',swing:true,metro:true,countin:true,loop:true,bpm:100},
 ln:{prog:'251maj',root:'C',line:0,lh:'shell',hand:'both',swing:true,metro:true,countin:true,loop:true,bpm:80},
 cd:{root:'C',q:'M',inv:0,hand:'rh'}};
const C=JSON.parse(JSON.stringify(S0));
const load=o=>{for(const k in o){if(!(k in S0))continue;if(typeof S0[k]=='object'){if(o[k]&&typeof o[k]=='object')for(const j in o[k])if(j in S0[k]&&typeof o[k][j]==typeof S0[k][j])C[k][j]=o[k][j]}else if(typeof o[k]==typeof S0[k])C[k]=o[k]}};
try{const n=localStorage.getItem('pianoApp3');load(JSON.parse(n||localStorage.getItem('pianoApp2')||'{}'))}catch(e){}
if(C.cp.voice=='two'){C.cp.voice='rootless';C.cp.rh='tone'}/* 예전 '양손' 보이싱은 오른손 '화음'으로 옮겼어요 */
const save=()=>{try{localStorage.setItem('pianoApp3',JSON.stringify(C))}catch(e){}};
const KEY={pose:'ps',scale:'sc',song:'sg',tone:'ct',comp:'cp',line:'ln'};if(!KEY[C.mode])C.mode='pose';
const cfg=()=>C[KEY[C.mode]];OPT.names=C.names;
const RH='오른손',LH='왼손',hn=h=>h=='rh'?RH:LH;
let P=null,rate=1,playing=false,stepI=0,ok3=false,tried=false,where=null,follow=false,need=null;

/* ---------- 프로그램 만들기: 음 이벤트 → 화면·소리 ---------- */
const nm=(m,fl)=>TH.pcName(m,fl);
function mk(o){/* o.ev:[{t,d,h,notes}] 정렬 → 손별 키프레임과 단계 */
 o.ev.sort((a,b)=>a.t-b.t);const kf={rh:[],lh:[]};o.ev.forEach(e=>{if(e.h=='rh'||e.h=='lh')kf[e.h].push({t:e.t,d:Math.max(1.2,e.d*.9),notes:e.notes})});
 const at={};['rh','lh'].forEach(h=>kf[h].forEach((k,i)=>{const s=at[k.t]=at[k.t]||{t:k.t};s[h]=k;const p=kf[h][i-1];if(p&&p.notes.length==1&&k.notes.length==1)s['x'+h]=TH.cross(p.notes[0],k.notes[0])}));
 o.kf=kf;o.steps=Object.values(at).sort((a,b)=>a.t-b.t);return o}
const POSE={good:['바른 자세','손등이 둥근 아치를 만들고, 손가락 끝 살이 건반에 거의 수직으로 닿아요. 손목은 팔과 일직선이에요.',['달걀 하나를 살짝 쥔 것처럼 손바닥 아래를 비워요.','손끝 첫 마디가 안으로 꺾이지 않게 세워요.','엄지는 옆면 끝으로 짧게 눌러요.','누른 뒤에는 힘을 빼고 손가락 무게만 남겨요.']],
 flat:['손가락을 눕힌 자세','손가락이 펴져서 지문 쪽으로 건반을 눌러요. 소리가 둔해지고 빠른 곡에서 손가락이 엉켜요.',['손등을 조금 올려 아치를 다시 만들어요.','손톱 바로 앞 살이 닿는지 확인해요.']],
 low:['손목이 처진 자세','손목이 건반보다 아래로 내려가면 손가락이 위로 당겨야 해서 팔뚝이 금방 아파요.',['의자를 높여 팔꿈치를 건반 높이에 맞춰요.','손목을 손등과 같은 높이까지 올려요.']],
 high:['손목이 솟은 자세','손목이 높으면 손가락이 찌르듯 떨어져서 소리가 딱딱해지고 팔 무게가 건반에 실리지 않아요.',['어깨 힘을 툭 떨어뜨려요.','손목을 팔뚝과 일직선이 될 때까지 내려요.']]};
/* 악보 조표: 장조는 근음 그대로, 단조는 3칸 플랫 쪽 */
const KS={C:0,G:1,D:2,A:3,E:4,B:5,'F#':6,Db:-5,Ab:-4,Eb:-3,Bb:-2,F:-1},ksFor=(r,minor)=>{const n=KS[r[0]]-(minor?3:0);return n<-7?0:n};
function bPose(){/* 하논 1번을 치며 손 모양을 봐요 */const c=C.ps,o=TH.hanon(0,12/(+c.sub)),ev=[],hs=c.hand=='both'?['rh','lh']:[c.hand],lab={};
 hs.forEach(h=>o[h].forEach(e=>{ev.push({t:e.t,d:e.d,h,notes:e.notes});e.notes.forEach(n=>lab[n.m]=nm(n.m,false))}));for(let t=0;t<o.len;t+=12)ev.push({t,h:'click',acc:t%48==0});const X=POSE[c.pos];
 return mk({ev,len:o.len,bar:48,bar0:0,title:'하논 1번 · '+X[0],labels:lab,
  desc:`<b class="${c.pos=='good'?'good':'bad'}">${c.pos=='good'?'이렇게 해요':'이러면 안 돼요'}</b> ${X[1]}<ul>${X[2].map(x=>`<li>${x}</li>`).join('')}</ul>${c.pos=='good'?`<p><b>하논 1번에서 볼 것</b> ${TH.HANON[0].d} 벌어질 때 손등이 납작해지지 않는지, 4번과 5번이 눕지 않는지 봐요.</p>`:''}`})}
function bScale(){const c=C.sc,T=TH.TY[c.type]||TH.TY.major,r=TH.rootOf(c.root),pc=TH.rpc(r),five=T.id=='five',oct=five?1:+c.oct,rs=pc<=6?60+pc:48+pc,ls=rs-12*oct,A=TH.scaleHands(T,r,oct,rs,ls),hs=c.hand=='both'?['rh','lh']:[c.hand],n=A.rh.length,up=[...Array(n).keys()],ix=c.dir=='up'?up:c.dir=='down'?up.slice().reverse():up.concat(up.slice(0,-1).reverse()),d=12/(+c.sub),ev=[];
 ix.forEach((j,i)=>hs.forEach(h=>ev.push({t:i*d,d:i==ix.length-1?Math.max(d,12):d,h,notes:[A[h][j]]})));const len=Math.ceil((ix.length*d+(d<12?6:0))/12)*12;for(let t=0;t<len;t+=12)ev.push({t,h:'click',acc:t%48==0});
 const arp=/아르페지오/.test(T.g),title=arp?`${TH.rLabel(r)}${T.sym||''} 아르페지오`:`${TH.rLabel(r)} ${T.n}`;
 const four=h=>[...new Set(A[h].filter(x=>x.f==4).map(x=>x.name))].join(', ')||'없음',xs=h=>{const a=A[h],o=[];for(let i=1;i<a.length;i++)if(TH.cross(a[i-1],a[i]))o.push(`${a[i-1].name}(${a[i-1].f})→${a[i].name}(${a[i].f})`);return[...new Set(o)].join(' · ')||'없음'};
 let tip=`<p><b>${T.iv.map(x=>TH.spellI(r,x[0],x[1])).join(' ')}</b></p><p>${T.desc||''}</p>`;
 if(!five)tip+=hs.map(h=>`<p><b class="${h}">${hn(h)}</b> 4번 손가락: <b>${four(h)}</b><br>올라갈 때 손 옮기는 곳: ${xs(h)}</p>`).join('');
 tip+=`<p class="mut">${T.tbl&&TH.STD[T.tbl][r[0]]?'표준 운지예요.':five?'손을 옮기지 않는 자리예요.':'엄지를 흰 건반에 두고 3·4개씩 묶는 원칙으로 계산한 운지예요. 선생님 운지가 다르면 그쪽을 따라요.'}</p>`;
 return mk({ev,len,ks:ksFor(r,T.iv.some(x=>x[0]==3)&&!T.iv.some(x=>x[0]==4)),title,labels:Object.assign({},...hs.map(h=>Object.fromEntries(A[h].map(x=>[x.m,x.name])))),fing:Object.fromEntries(hs.map(h=>[h,new Map(A[h].map(x=>[x.m,x.f]))])),desc:tip})}
function bSong(){const c=C.sg;let o,title,desc,clk,fl=false,bar,secs=[];
 if(c.han>=0){const H=TH.HANON[c.han];o=TH.hanon(c.han,12/(+c.sub));title=H.n;desc=H.d+' 올라가는 형태는 원곡대로, 내려오는 형태는 좌우 대칭으로 만들었어요.';clk=12;bar=48}
 else{const s=TH.SONGS[c.id]||TH.SONGS.star;o=TH.parseSong(TH.SONGS[c.id]?c.id:'star');title=s.n+' · '+s.by;desc=s.d;clk=s.clk||12;bar=o.bar}
 const nb=Math.ceil(o.len/bar),sz=bar>=48?(nb>8?4:2):nb>8?3:4;for(let b=0;b<nb;b+=sz)secs.push([b,Math.min(nb,b+sz)]);if(secs.length>1&&secs[secs.length-1][1]-secs[secs.length-1][0]==1&&sz>2){secs[secs.length-2][1]=nb;secs.pop()}
 if(c.sec>=secs.length)c.sec=-1;const[a,z]=c.sec>=0?secs[c.sec].map(x=>x*bar):[0,o.len],hs=c.hand=='both'?['rh','lh']:[c.hand],ev=[];
 hs.forEach(h=>o[h].forEach(e=>{if(e.t>=a&&e.t<z)ev.push({t:e.t-a,d:Math.min(e.d,z-e.t),h,notes:e.notes})}));for(let t=0;t<z-a;t+=clk)ev.push({t,h:'click',acc:t%bar==0});
 const lab={};ev.forEach(e=>e.notes&&e.notes.forEach(n=>lab[n.m]=nm(n.m,fl)));
 return mk({ev,len:z-a,title:title+(c.sec>=0?` (${secs[c.sec][0]+1}–${secs[c.sec][1]}마디)`:''),labels:lab,ks:c.han>=0?0:TH.SONGS[TH.SONGS[c.id]?c.id:'star'].key=='G'?1:0,bar,bar0:a/bar,secs,desc:`<p>${desc}</p>`})}
const hsOf=(c,has)=>c.hand=='both'?has:has.filter(h=>h==c.hand).length?has.filter(h=>h==c.hand):has;
function bLine(kind){const c=C[kind],r=TH.rootOf(c.root);let notes=[],chs,title,desc;
 if(kind=='ct'){chs=TH.chords(c.prog,r);const pat=TH.PATS[c.pat]||TH.PATS['1357'],step=c.rhy=='8'?1:2;let prev=64;
  chs.forEach((ch,i)=>{const Q=TH.QV[ch.q],ord=pat.o||(i%2?[3,2,1,0,1,2,3,4]:[0,1,2,3,4,3,2,1]),q4=ord.slice(0,4),sl=ch.beats*2/step;let sq=step==1?(sl<=4?q4:ord):q4;while(sq.length<sl)sq=sq.concat(sq[sq.length-1]===sq[0]?sq.slice(1):sq);sq=sq.slice(0,sl);let best=null;
   for(let b=ch.pc+36;b<=ch.pc+84;b+=12){const ms=sq.map(k=>b+Q.ct[k]);if(Math.min(...ms)<55||Math.max(...ms)>88)continue;const cost=Math.abs(ms[0]-prev);if(!best||cost<best.c)best={c:cost,ms}}if(!best)best={ms:sq.map(k=>ch.pc+60+Q.ct[k])};
   best.ms.forEach((m,j)=>notes.push({m,e:ch.b*2+j*step,dur:step}));prev=best.ms[best.ms.length-1]});title=`${TH.PROG[c.prog].n} · ${pat.n}`;desc='코드가 바뀔 때마다 앞 음에서 가장 가까운 옥타브로 이어져요. 정박에 코드톤이 오는지 귀로 확인해요.'}
 else{if(!TH.LINES[c.prog])c.prog='251maj';const L=TH.LINES[c.prog];if(c.line>=L.length)c.line=0;const ln=L[c.line],pc=TH.rpc(r),sh=pc<=6?pc:pc-12;chs=TH.chords(c.prog,r);notes=TH.parseLine(ln.s).map(n=>({...n,m:n.m+sh}));title=`${TH.PROG[c.prog].n} · ${ln.n}`;desc=ln.d+(pc?' 설명의 음이름은 C 기준이에요.':'')}
 const fs=TH.lineFingers(notes.map(n=>n.m)),ev=[],all=[],chAt=t=>{let k=0;chs.forEach((x,i)=>{if(t>=x.b*12-.01)k=i});return chs[k]};
 notes.forEach((n,i)=>{const t=TH.sw(n.e,c.swing);all.push({t,d:TH.sw(n.e+n.dur,c.swing)-t,h:'rh',notes:[{m:n.m,f:fs[i]}]})});
 let has=['rh'];if(c.lh!='none'){const V=TH.voiceAll(chs,c.lh);TH.compEvents(chs,V,c.lh=='rootless'?'charleston':'hold',c.swing,all);has=['rh','lh']}
 const hs=hsOf(c,has);all.forEach(e=>{if(hs.includes(e.h))ev.push(e)});const beats=chs.reduce((s,x)=>s+x.beats,0);TH.hatEvents(beats,ev);
 const lab={};ev.forEach(e=>e.notes&&e.notes.forEach(n=>lab[n.m]=nm(n.m,chAt(e.t).fl)));return mk({ev,len:beats*12,title,labels:lab,ks:/^cyc/.test(c.prog)?0:ksFor(r,!!TH.PROG[c.prog].minor),chs,chAt,bar:48,bar0:0,desc:`<p>${desc}</p>`})}
const VD={shell:'왼손이 근음과 7도(또는 3도)만 눌러요. 앞 코드에서 가까운 쪽을 골라서 손이 거의 안 움직여요.',rootless:'왼손이 근음을 빼고 3-5-7-9(A형)나 7-9-3-5(B형)를 눌러요. 베이스가 근음을 맡아요.',chord:'왼손은 셸, 오른손은 나머지 코드톤과 9·13도를 눌러요. 노래나 다른 악기를 반주할 때 써요.'},RD={hold:'코드 길이만큼 길게 눌러요.',charleston:'1박과 2박 뒤(&)에 눌러요.',push:'다음 코드를 4박 뒤(&)에 미리 눌러요.',offbeat:'2박 뒤(&)와 4박에 짧게 찔러요.',four:'매 박 짧게 눌러요.'};
const RHD={none:'오른손은 쉬고 왼손만 익혀요.',tone:'오른손은 그 코드의 코드톤을 쳐요. 코드가 바뀌면 가장 가까운 자리로 옮겨 가요.',scale:'오른손은 코드마다 맞는 스케일을 한 번 올라가고, 다음 코드에서 내려와요.',mel:'오른손은 3도와 7도를 잇는 멜로디를 쳐요. 코드가 바뀔 때 반음이나 온음으로 이어지는 곳을 들어 봐요.'};
const INVD={'0':'3음이 맨 아래인 자리(3-5-7-9, A형)','1':'5음이 맨 아래인 자리(5-7-9-3)','2':'7음이 맨 아래인 자리(7-9-3-5, B형)','3':'9음이 맨 아래인 자리(9-3-5-7)'};
/* 코드마다 오른손이 칠 스케일 */
const CSC={maj7:['장조',()=>TH.TY.major.iv],m7:['도리안',()=>TH.TY.dor.iv],'7':['믹솔리디안',()=>TH.TY.mix.iv],'7b9':['프리지안 도미넌트',()=>[[0],[1],[4],[5],[7],[8],[10]]],m7b5:['로크리안',()=>TH.TY.loc.iv],m6:['가락단음계',()=>TH.TY.mel.iv],dim7:['디미니시드',()=>TH.TY.dimwh.iv]};
/* 루트리스 전위: k번째 음부터 쌓아요 */
const rotA=(c,k)=>{const A=TH.QV[c.q].A;return A.slice(k).concat(A.slice(0,k).map(x=>x+12)).map(x=>x+c.pc)},lift=(v,lo)=>{const d=Math.ceil((lo-v[0])/12)*12;return v.map(x=>x+d)};
/* 오른손 줄: 왼손과 겹치지 않는 높이에서, 앞 음과 가까운 옥타브로 */
function rhLine(chs,c,all){const o=[];let prev=74;chs.forEach((ch,i)=>{const t0=ch.b*12,t1=t0+ch.beats*12,L8=ch.beats*2,Q=TH.QV[ch.q],top=Math.max(59,...all.filter(e=>e.h=='lh'&&e.t<t1-.01&&e.t+e.d>t0+.01).flatMap(e=>e.notes.map(n=>n.m)));let alts;
  if(c.rh=='mel'){const d=ch.beats>=4?[3,1,4]:[2,2],mk=a=>d.map((x,j)=>[a[j],x]);alts=ch.beats>=4?[mk([Q.t3,Q.ct[2],Q.t7]),mk([Q.t7,Q.ct[2],Q.t3])]:[mk([Q.t3,Q.t7]),mk([Q.t7,Q.t3])]}
  else{const st=c.note=='8'?1:2,n=L8/st;let sq;if(c.rh=='scale'){const a=CSC[ch.q][1]().map(x=>x[0]).concat(12);sq=i%2?a.slice().reverse():a}
   else{const pt=TH.PATS[c.pat]||TH.PATS['1357'],od=pt.o||(i%2?[3,2,1,0,1,2,3,4]:[0,1,2,3,4,3,2,1]);sq=(n<=4?od.slice(0,4):od).map(k=>Q.ct[k])}
   while(sq.length<n)sq=sq.concat(sq.slice(0,-1).reverse());alts=[sq.slice(0,n).map(x=>[x,st])]}
  let best=null;alts.forEach(a=>{for(let b=ch.pc+48;b<=ch.pc+96;b+=12){const ms=a.map(x=>b+x[0]);if(Math.min(...ms)<=top)continue;const cost=Math.abs(ms[0]-prev)+Math.max(0,Math.max(...ms)-88)*3;if(!best||cost<best.c)best={c:cost,ms,a}}});
  let e=ch.b*2;best.ms.forEach((m,j)=>{const d=best.a[j][1],t=TH.sw(e,c.swing);o.push({t,d:TH.sw(e+d,c.swing)-t,h:'rh',m});e+=d});prev=best.ms[best.ms.length-1]});
 const f=TH.lineFingers(o.map(x=>x.m));return o.map((x,i)=>({t:x.t,d:x.d,h:'rh',notes:[{m:x.m,f:f[i]}]}))}
function bComp(){const c=C.cp,r=TH.rootOf(c.root),chs=TH.chords(c.prog,r),two=c.rh=='chord',inv=!two&&c.voice=='rootless'?c.inv:'auto',cyc=inv=='cycle',all=[],ev=[],cyP=/^cyc/.test(c.prog),minor=!!TH.PROG[c.prog].minor,chAt=t=>{let k=0;chs.forEach((x,i)=>{if(t>=x.b*12-.01)k=i});return chs[k]};
 if(cyc)chs.forEach(ch=>{let v=[0,1,2,3].map(k=>lift(rotA(ch,k),47)).sort((a,b)=>a[0]-b[0]);for(let i=0;i<ch.beats;i++)all.push({t:(ch.b+i)*12,d:12,h:'lh',leg:.9,notes:TH.chordF(v[i%4],'lh')})});
 else{const V=inv!='auto'?chs.map(ch=>({lh:lift(rotA(ch,+inv),47),rh:null})):TH.voiceAll(chs,two?'two':c.voice);TH.compEvents(chs,V,c.rhy,c.swing,all)}
 if(c.rh!='none'&&!two)all.push(...rhLine(chs,c,all));
 const hs=hsOf(c,c.rh=='none'?['lh']:['rh','lh']);all.forEach(e=>{if(hs.includes(e.h))ev.push(e)});const beats=chs.reduce((s,x)=>s+x.beats,0);if(c.bass!='none')TH.bassEvents(chs,c.bass,ev);TH.hatEvents(beats,ev);
 const lab={},pu=c.rhy=='push'&&!cyc;ev.forEach(e=>e.notes&&e.notes.forEach(n=>lab[n.m]=nm(n.m,chAt(e.t).fl)));if(!cyP&&!minor)TH.scaleHands(TH.TY.major,r,1,60+TH.rpc(r),48+TH.rpc(r)).rh.forEach(x=>{for(const m in lab)if((m-x.m)%12==0)lab[m]=x.name});
 let d=`<p>${two?VD.chord:inv=='auto'?VD[c.voice]:cyc?'왼손이 한 박마다 같은 코드를 전위로 바꿔 올라가요. 네 자리를 모두 익히면 어느 높이에서든 가까운 자리를 고를 수 있어요.':'왼손을 '+INVD[inv]+'로만 눌러요. 코드가 바뀌어도 모양이 같아서 손이 자리를 외워요.'} ${cyc?'':RD[c.rhy]}</p>`;
 if(!two)d+=`<p>${RHD[c.rh]}</p>`;if(!two&&c.voice=='rootless'&&inv!='auto'&&chs.some(x=>x.q=='7'))d+='<p class="mut">7 코드는 5음 대신 13음을 써요. 재즈에서 흔히 쓰는 소리예요.</p>';
 if(c.rh=='scale'&&!cyP){const seen=new Set();d+=`<p>${chs.filter(x=>!seen.has(x.name)&&seen.add(x.name)).map(x=>`<b>${x.name}</b> ${nm(x.pc,x.fl)} ${CSC[x.q][0]}`).join('<br>')}</p>`}
 return mk({ev,len:beats*12,title:`${TH.PROG[c.prog].n} · ${TH.rLabel(r)}`,labels:lab,ks:cyP?0:ksFor(r,minor),chs,chAt:t=>chAt(pu?t+4.1:t),bar:48,bar0:0,desc:d})}
const BUILD={pose:bPose,scale:bScale,song:bSong,tone:()=>bLine('ct'),comp:bComp,line:()=>bLine('ln')};

/* ---------- 3D 무대 ---------- */
function stageTo(id){const b=q('#p3w'),h=q(id);if(b.parentNode!=h)h.appendChild(b);where=id;if(!tried){tried=true;ok3=P3.init(q('#p3'));if(!ok3)q('#p3no').hidden=false;else{P3.onKey=tapKey;P3.onview=()=>qa('#p3v button').forEach(x=>x.classList.remove('on'))}}}
let vw='player';function setView(v){vw=v;if(ok3)P3.view(v);qa('#p3v button').forEach(x=>x.classList.toggle('on',x.dataset.v==v))}
function tapKey(m){piano(m,ac().currentTime+.01,.9,.2);if(where=='#stP'&&follow&&need){if(need.delete(m)){if(!need.size)step(1,true);else needUi()}else if(!need.has(m))flash('다른 건반이에요')}}
let flT;function flash(t){const e=q('#p3msg');e.textContent=t;e.hidden=false;clearTimeout(flT);flT=setTimeout(()=>e.hidden=true,900)}

/* ---------- 화면 ---------- */
const XT={thumb:'엄지 밑으로',over:'손가락 넘기기'};
function chips(){let cn='',bn=-1;q('#pchips').innerHTML=P.steps.map((s,i)=>{const x=s.xrh||s.xlh,c=P.chAt?P.chAt(s.t):null,b=P.bar?Math.floor(s.t/P.bar+1e-6):0;let pre='';if(P.bar&&b!=bn){bn=b;pre=`<i class="pbar">${b+1+(P.bar0||0)}</i>`}
  const cc=c&&c!==cn?`<span class="pcn">${c.name}</span>`:'';cn=c;const names=h=>s[h].notes.map(n=>P.labels[n.m]).join(' '),one=P.steps[0].rh&&P.steps[0].lh&&/^(pose|scale)$/.test(C.mode);
  return pre+`<button type="button" class="pch" data-i="${i}">${cc}${x?`<span class="pxm">${XT[x]}</span>`:''}${['rh','lh'].filter(h=>s[h]).map((h,k)=>`${one&&k?'':`<span class="pnm">${names(h)}</span>`}<span class="pf ${h}">${s[h].notes.map(n=>n.f).join('')}</span>`).join('')}</button>`}).join('')}
let lastC=null;function mark(i){stepI=i;const el=q(`#pchips [data-i="${i}"]`);if(lastC)lastC.classList.remove('cur');lastC=el;if(el){el.classList.add('cur');const b=q('#pchips'),x=el.offsetLeft-b.offsetLeft-b.clientWidth/2+el.clientWidth/2;b.scrollTo({left:x,behavior:playing&&P3spt()<.02?'auto':'smooth'})}SHEET.mark(i,calm.matches);now()}
function now(){const s=P.steps[stepI];if(!s)return;const c=P.chAt?P.chAt(s.t):null;
 q('#pnow').innerHTML=(c?`<b class="nc">${c.name}</b>`:'')+['lh','rh'].filter(h=>s[h]).map(h=>`<span class="nh ${h}"><em>${hn(h)}</em>${s[h].notes.map(n=>`<span><b>${n.f}</b><span class="pnn">${P.labels[n.m]}</span></span>`).join('')}${s['x'+h]?`<i>${XT[s['x'+h]]}</i>`:''}</span>`).join('');q('#pcount').textContent=`${stepI+1} / ${P.steps.length}`;q('#ptitle').textContent=P.title}
function needSet(){const s=P.steps[stepI];need=new Set(['rh','lh'].filter(h=>s[h]).flatMap(h=>s[h].notes.map(n=>n.m)));needUi()}
function needUi(){const e=q('#pfol');e.hidden=!follow;if(follow&&need)e.innerHTML=`색칠된 건반을 눌러요: <b>${[...need].sort((a,b)=>a-b).map(m=>P.labels[m]).join(' ')}</b>`}

const BPM=()=>C.mode=='song'?(C.sg.bpm||(C.sg.han>=0?72:TH.SONGS[C.sg.id].bpm)):cfg().bpm;
const P3spt=()=>60/(BPM()*rate)/12;
function setBpm3(v){v=Math.max(30,Math.min(240,Math.round(v)));if(playing)reT();cfg().bpm=v;if(playing&&ok3)P3.spt=P3spt();save();bpmUi()}
function bpmUi(){q('#pbv').textContent=Math.round(BPM()*rate);q('#pbn').textContent=rate<1?`${BPM()}의 ${rate*100}%`:'BPM'}
/* ---------- 재생 ---------- */
let aT=0,aK=0,evI=0,lp=0,tm=null,endT=null,anim=null,uiQ=[],raf=0;
const reT=()=>{const c=ac(),k=aK+(c.currentTime-aT)/P3spt();/* 이미 예약한 음 뒤부터 새 빠르기로 */aK=Math.max(k,lastK);aT=c.currentTime+(aK-k)*P3spt()};let lastK=0;
const tOf=k=>aT+(k-aK)*P3spt();
function play(){if(playing){stop();return}anim=null;setFollow(false);try{if(M.on)q('#mgo').click();if(B.on)bandPause();bkPause()}catch(e){}
 const c=ac(),x=cfg();playing=true;evI=0;lp=0;lastK=0;uiQ=[];endT=null;const from=stepI>0&&stepI<P.steps.length-1?P.steps[stepI].t:0;/* 고른 자리부터 */
 while(evI<P.ev.length&&P.ev[evI].t<from-.01)evI++;aK=from;aT=x.countin===false?c.currentTime+.25:countIn(BPM()*rate);goUi();tm=setInterval(sched,25);sched();
 if(ok3){P3.live=true;P3.spt=P3spt();P3.time=()=>{const k=aK+(ac().currentTime-(ac().outputLatency||0)-aT)/P3spt();return k<0?k:k>=P.len&&(cfg().loop||0)?k%P.len:Math.min(k,P.len)}}
 if(ok3)P3.opt({});cancelAnimationFrame(raf);uiLoop()}
function sched(){const c=ac(),ah=c.currentTime+.16,x=cfg();while(playing){if(evI>=P.ev.length){if(x.loop){lp++;evI=0;continue}endT=tOf(lp*P.len+P.len);clearInterval(tm);tm=null;return}
  const e=P.ev[evI],k=lp*P.len+e.t,t=tOf(k);if(t>ah)return;const sp=P3spt();
  if(e.h=='click'){if(x.metro!==false)ctone(e.acc?1500:1100,t,.03,'square',e.acc?.1:.07)}else if(e.h=='hat'){if(x.metro)chick(t,.3)}else if(e.h=='bass'){if(C.sound)bass(e.m,t,e.d*sp*.9,.42)}
  else{if(C.sound)e.notes.forEach(n=>piano(n.m,t,Math.max(.12,e.d*sp*(e.leg||.96)),e.h=='lh'?(e.notes.length>1?.11:.14):.2));const i=P.steps.findIndex(s=>s.t==e.t);if(!uiQ.length||uiQ[uiQ.length-1].k!=k)uiQ.push({t,i,k})}
  lastK=k;evI++}}
function uiLoop(){if(!playing)return;const t=ac().currentTime;let l=null;while(uiQ.length&&uiQ[0].t<=t)l=uiQ.shift();if(l)mark(l.i);if(endT&&t>endT+.05){stop(true);return}raf=requestAnimationFrame(uiLoop)}
function stop(end){if(!playing)return;playing=false;clearInterval(tm);tm=null;cancelAnimationFrame(raf);ciCancel();uiQ=[];goUi();if(ok3){P3.live=false;P3.time=null}if(end)stepI=0;rest()}
function rest(){if(!P||!P.steps.length)return;if(ok3){P3.t=P.steps[stepI].t;P3.wake(900)}mark(stepI)}
function goUi(){q('#pgo').innerHTML=playing?'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="5" y="5" width="14" height="14" rx="2.6" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24" width="28" height="28"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';q('#pgo').setAttribute('aria-label',playing?'정지':'재생')}
/* 한 음씩: 다음 자리까지 손이 천천히 옮겨 가요 */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function step(d,mute){if(playing)stop();const n=P.steps.length,to=(stepI+d+n)%n,a=P.steps[stepI].t,b=P.steps[to].t;const s=P.steps[to];
 if(C.sound&&!mute){const t=ac().currentTime+(calm.matches?.02:.3);['lh','rh'].forEach(h=>s[h]&&s[h].notes.forEach(x=>piano(x.m,t,1,h=='lh'?.12:.2)))}
 if(ok3){if(b>a&&d==1&&!calm.matches){const du=.42,t0=performance.now();P3.spt=du/(b-a);P3.live=true;const me=anim={};P3.time=()=>{if(anim!==me)return P3.t;const u=Math.min(1,(performance.now()-t0)/1000/du);if(u>=1){anim=null;P3.time=null;P3.live=false;P3.wake(900)}return a+(b-a)*u}}else{anim=null;P3.time=null;P3.live=false;P3.t=b;P3.wake(1200)}}
 mark(to);if(follow)needSet()}
function setFollow(v){follow=v;q('#pft').classList.toggle('on',v);q('#pft').setAttribute('aria-pressed',v);if(v){if(playing)stop();needSet();const r=q('#stP').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-90)scrollBy({top:r.top-8,behavior:calm.matches?'auto':'smooth'})}else{need=null;q('#pfol').hidden=true}}

/* ---------- 고르기 ---------- */
const opt=(l,v)=>l.map(([k,n])=>`<option value="${k}"${String(k)==String(v)?' selected':''}>${n}</option>`).join('');
const sel=(k,l,o)=>{const[a,b]=k.split('.');return`<label class="prw"><span>${l}</span><select data-k="${k}">${typeof o=='string'?o:opt(o,C[a][b])}</select></label>`};
const roots=()=>TH.ROOTS.map(r=>[r[0],TH.rLabel(r)]),HANDS=[['rh',RH],['lh',LH],['both','양손']],PROGS=()=>Object.keys(TH.PROG).map(p=>[p,TH.PROG[p].n]);
const typeOpts=(v,five)=>[...new Set(TH.TL.map(t=>t[2]))].filter(g=>five||g!='기초').map(g=>`<optgroup label="${g}">${opt(TH.TL.filter(t=>t[2]==g).map(t=>[t[0],t[1]]),v)}</optgroup>`).join('');
/* 고를 것이 적으면 버튼, 많으면 목록 */
const pick=(k,l,o)=>{const[a,b]=k.split('.');return`<div class="prw"><span>${l}</span><div class="seg" data-s="${k}">${o.map(([v,n])=>`<button type="button" data-v="${v}" class="${String(v)==String(C[a][b])?'on':''}">${n}</button>`).join('')}</div></div>`};
const SUB=[[1,'4분'],[2,'8분'],[4,'16분']],LHB=[['none','없음'],['shell','셸'],['rootless','루트리스']];
const FORM={pose:()=>pick('ps.pos','자세',[['good','바르게'],['flat','눕힘'],['low','처짐'],['high','솟음']])+pick('ps.sub','음표',SUB),
 scale:()=>sel('sc.type','종류',typeOpts(C.sc.type,true))+sel('sc.root','근음',roots())+pick('sc.oct','범위',[[1,'1옥타브'],[2,'2옥타브']])+pick('sc.dir','방향',[['up','올라가기'],['updown','왕복'],['down','내려가기']])+pick('sc.sub','음표',SUB),
 song:()=>`<label class="prw"><span>곡</span><select data-k="song"><optgroup label="곡">${opt(Object.entries(TH.SONGS).map(([k,s])=>['s:'+k,`${s.n} (${s.lv})`]),C.sg.han>=0?'':'s:'+C.sg.id)}</optgroup><optgroup label="하논">${opt(TH.HANON.map((h,i)=>['h:'+i,h.n]),C.sg.han>=0?'h:'+C.sg.han:'')}</optgroup></select></label><label class="prw"><span>구간</span><select data-k="sg.sec">${opt([[-1,'처음부터 끝까지'],...P.secs.map((s,i)=>[i,`${s[0]+1}–${s[1]}마디`])],C.sg.sec)}</select></label>`+(C.sg.han>=0?pick('sg.sub','음표',SUB):''),
 tone:()=>sel('ct.prog','진행',PROGS())+sel('ct.root','조',roots())+sel('ct.pat','패턴',Object.entries(TH.PATS).map(([k,v])=>[k,v.n]))+pick('ct.rhy','음표',[['4','4분'],['8','8분']])+pick('ct.lh','반주',LHB),
 comp:()=>{const c=C.cp,two=c.rh=='chord',rl=!two&&c.voice=='rootless';return sel('cp.prog','진행',PROGS())+sel('cp.root','조',roots())+(two?'':pick('cp.voice','왼손',[['shell','셸'],['rootless','루트리스']]))+(rl?sel('cp.inv','전위',[['auto','자동 (가까운 자리로)'],['cycle','전위 차례로 올라가기'],['0','3-5-7-9 (A형)'],['1','5-7-9-3'],['2','7-9-3-5 (B형)'],['3','9-3-5-7']]):'')+(rl&&c.inv=='cycle'?'':sel('cp.rhy','리듬',[['hold','길게'],['charleston','찰스턴'],['push','앤티시페이션'],['offbeat','2&·4'],['four','4비트']]))+pick('cp.rh','오른손',[['none','없음'],['tone','코드톤'],['scale','스케일'],['mel','멜로디'],['chord','화음']])+(c.rh=='tone'?sel('cp.pat','패턴',Object.entries(TH.PATS).map(([k,v])=>[k,v.n])):'')+(/tone|scale/.test(c.rh)?pick('cp.note','음표',[['4','4분'],['8','8분']]):'')+pick('cp.bass','베이스',[['none','없음'],['two','2비트'],['walk','워킹']])},
 line:()=>sel('ln.prog','진행',TH.LINEPROGS.map(p=>[p,TH.PROG[p].n]))+sel('ln.root','조',roots())+sel('ln.line','라인',TH.LINES[C.ln.prog].map((l,i)=>[i,`${l.n} (${l.lv})`]))+pick('ln.lh','반주',LHB)};
/* 켜고 끄는 버튼 그림 */
const TI={metro:'<path d="M8.5 4h7l3 16h-13z"/><path d="M12 15l5-8"/>',countin:'<circle cx="12" cy="12" r="8.5"/><path d="M10.5 9.5L12.5 8v8"/>',loop:'<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',swing:'<circle cx="6.5" cy="17" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/><path d="M9 17V6l10-2v11"/>',sound:'<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',sheet:'<path d="M3 6h18M3 10h18M3 14h18M3 18h18"/><ellipse cx="11" cy="14" rx="2.300" ry="1.700" fill="currentColor"/><path d="M13.300 14V4"/>',nm:'<path d="M4 18l4.500-12L13 18M5.600 14h5.800"/><path d="M20 11.500a3 3 0 1 0 0 4.500"/>',hand3:'<path d="M8 12.500V6a1.500 1.500 0 0 1 3 0v5-6.500a1.500 1.500 0 0 1 3 0V11 6a1.500 1.500 0 0 1 3 0v8.500a6 6 0 0 1-6 6c-3 0-4.300-1.600-5.600-4L4 13.500a1.500 1.500 0 0 1 2.500-1.600z"/>',num:'<circle cx="7" cy="12" r="4.500"/><circle cx="17" cy="12" r="4.500"/><path d="M6.300 10.800L7.300 10v4M15.700 10.600c1-1.200 2.800-.2 2 1.200L15.700 14h2.700"/>',hint:'<rect x="3.500" y="4" width="17" height="16" rx="1.500"/><path d="M9.200 4v16M14.800 4v16"/><path d="M15 12h5.500v8H15z" fill="currentColor"/>'};
const tile=(at,k,l,on)=>`<label class="ptl"><input type="checkbox" data-${at}="${k}"${on?' checked':''}><svg viewBox="0 0 24 24" aria-hidden="true">${TI[k]}</svg><span>${l}</span></label>`;
function build(keep){if(playing)stop();anim=null;P=BUILD[C.mode]();if(!keep||stepI>=P.steps.length)stepI=0;q('#pform').innerHTML=FORM[C.mode]();
 const h=cfg().hand,has=C.mode=='comp'&&C.cp.rh=='none'||(C.mode=='tone'&&C.ct.lh=='none')||(C.mode=='line'&&C.ln.lh=='none');q('#phandr').hidden=has;qa('#phand button').forEach(b=>b.classList.toggle('on',b.dataset.v==h));
 qa('#pmode button').forEach(b=>b.classList.toggle('on',b.dataset.m==C.mode));
 const x=cfg(),T=[['metro',/tone|comp|line/.test(C.mode)?'하이햇 2·4':'메트로놈'],['swing','스윙'],['countin','카운트'],['loop','반복']].filter(([k])=>k in x);
 q('#ptg').innerHTML=tile('g','sound','피아노',C.sound)+T.map(([k,l])=>tile('o',k,l,x[k])).join('');q('#ptg').classList.toggle('four',T.length==3);
 q('#ptv').innerHTML=[['sheet','악보'],['nm','음이름'],['hand3','3D 손'],['num','손가락 번호'],['hint','다음 건반']].map(([k,l])=>tile('g',k,l,C[k])).join('');qa('#pnames button').forEach(b=>b.classList.toggle('on',b.dataset.v==C.names));
 q('#pdesc').innerHTML=P.desc||'';chips();SHEET.draw(q('#psheet'),P,C.sheet);q('#pwrap').classList.toggle('nonm',!C.nm);q('#pwrap').classList.toggle('shon',C.sheet);lastC=null;bpmUi();
 if(ok3&&where=='#stP'){P3.time=null;P3.live=false;P3.opt({hand:C.hand3,num:C.num,hint:C.hint,posture:C.mode=='pose'?C.ps.pos:'good'});P3.spt=P3spt();P3.load({hands:P.kf,labels:P.labels,fing:P.fing,snap:true})}
 rest();if(follow)needSet();save()}
q('#pmode').onclick=e=>{const b=e.target.closest('button');if(!b)return;const was=C.mode;C.mode=b.dataset.m;setFollow(false);build();if(C.mode=='pose')setView('side');else if(was=='pose')setView('player')};
q('#phand').onclick=e=>{const b=e.target.closest('button');if(!b)return;cfg().hand=b.dataset.v;build();setView(vw)};
const setK=(k,v)=>{if(k=='song'){const[a,b]=v.split(':');if(a=='s'){C.sg.id=b;C.sg.han=-1}else C.sg.han=+b;C.sg.sec=-1;C.sg.bpm=0}else{const[a,b]=k.split('.');C[a][b]=typeof S0[a][b]=='number'?+v:v;if(k=='ln.prog')C.ln.line=0}build(k=='ps.pos')};
q('#pform').addEventListener('change',e=>{if(e.target.dataset.k)setK(e.target.dataset.k,e.target.value)});
q('#pform').addEventListener('click',e=>{const b=e.target.closest('[data-v]'),s=b&&b.closest('[data-s]');if(!s)return;const k=s.dataset.s,v=b.dataset.v;setK(k,v);const n=q(`#pform [data-s="${k}"] [data-v="${v}"]`);if(n)n.focus({preventScroll:true})});
q('#pnames').onclick=e=>{const b=e.target.closest('button');if(!b)return;C.names=b.dataset.v;OPT.names=C.names;build(true);chordDraw();ftab()};
q('#ptg').onchange=q('#ptv').onchange=e=>{const o=e.target.dataset.o,g=e.target.dataset.g,v=e.target.checked;if(o){cfg()[o]=v;save();if(o=='swing')build();return}C[g]=v;save();
 if(g=='sheet'||g=='nm'){build(true);const n=q(`#ptv [data-g=${g}]`);if(n)n.focus({preventScroll:true});return}if(ok3)P3.opt({hand:C.hand3,num:C.num,hint:C.hint})};
q('#pgo').onclick=play;q('#pprev').onclick=()=>step(-1);q('#pnext').onclick=()=>step(1);q('#pft').onclick=()=>setFollow(!follow);
q('#pbm').onclick=()=>setBpm3(BPM()-4);q('#pbp').onclick=()=>setBpm3(BPM()+4);
q('#prate').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(playing)reT();rate=+b.dataset.r;if(playing&&ok3)P3.spt=P3spt();qa('#prate button').forEach(x=>x.classList.toggle('on',x==b));bpmUi()};
q('#psheet').onclick=q('#pchips').onclick=e=>{const b=e.target.closest('.pch,.sh,.sc');if(!b)return;if(playing)stop();stepI=+b.dataset.i;const s=P.steps[stepI];if(C.sound)['lh','rh'].forEach(h=>s[h]&&s[h].notes.forEach(x=>piano(x.m,ac().currentTime+.02,1,.17)));if(ok3){anim=null;P3.time=null;P3.live=false}rest();if(follow)needSet()};
q('#p3v').onclick=e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)};
const fs=v=>{const w=q('#pwrap');w.classList.toggle('fs',v);document.documentElement.classList.toggle('noscr',v);q('#p3f').setAttribute('aria-label',v?'크게 보기 닫기':'크게 보기');q('#p3f').textContent=v?'✕':'⤢'};
q('#p3f').onclick=()=>fs(!q('#pwrap').classList.contains('fs'));addEventListener('keydown',e=>{if(e.key=='Escape')fs(false)});

/* ---------- 코드표 ---------- */
const CQ=[['M','메이저',[0,4,7],[0,2,4],''],['m','마이너',[0,3,7],[0,2,4],'m'],['7','7',[0,4,7,10],[0,2,4,6],'7'],['maj7','maj7',[0,4,7,11],[0,2,4,6],'maj7'],['m7','m7',[0,3,7,10],[0,2,4,6],'m7'],['m7b5','m7♭5',[0,3,6,10],[0,2,4,6],'m7♭5'],['dim','디미니시드',[0,3,6],[0,2,4],'dim'],['dim7','dim7',[0,3,6,9],[0,2,4,6],'dim7'],['aug','오그멘티드',[0,4,8],[0,2,4],'aug'],['sus4','sus4',[0,5,7],[0,3,4],'sus4'],['sus2','sus2',[0,2,7],[0,1,4],'sus2'],['6','6',[0,4,7,9],[0,2,4,5],'6'],['m6','m6',[0,3,7,9],[0,2,4,5],'m6']];
const F3={rh:[[1,3,5],[1,2,5],[1,3,5]],lh:[[5,3,1],[5,3,1],[5,2,1]]},F4={rh:[[1,2,3,5],[1,2,4,5],[1,2,3,5],[1,2,3,5]],lh:[[5,3,2,1],[5,3,2,1],[5,3,2,1],[5,4,2,1]]};
const IVN={0:'근음',2:'2도',3:'단3도',4:'장3도',5:'완전4도',6:'감5도',7:'완전5도',8:'증5도',9:'장6도',10:'단7도',11:'장7도'};
const chF=(h,n,i)=>(n==3?F3:F4)[h][i];
function chOf(c,inv){const Q=CQ.find(x=>x[0]==c.q)||CQ[0],r=TH.rootOf(c.root),pc=TH.rpc(r),iv=Q[2].map((s,i)=>({s,name:TH.spellI(r,s,Q[3][i])})),n=iv.length;inv=inv%n;const a=[];for(let k=0;k<n;k++){const x=iv[(k+inv)%n];a.push({...x,o:x.s+(k+inv>=n?12:0)})}
 let b=(pc<=7?60:48)+pc;if(inv&&b+a[0].o>69)b-=12;return{Q,r,n,inv,name:TH.rLabel(r)+Q[4],a,b}}
function chHands(c,inv){const x=chOf(c,inv),hs=c.hand=='both'?['rh','lh']:[c.hand],o={};hs.forEach(h=>{const f=chF(h,x.n,x.inv);o[h]=x.a.map((y,i)=>({m:x.b+y.o-(h=='lh'?12:0),f:f[i],name:y.name,s:y.s}))});return{x,o,hs}}
const INV=['기본 위치','1전위','2전위','3전위'];
function mini(notes,h){const ms=notes.map(n=>n.m),lo=Math.floor(Math.min(...ms)/12)*12,W=14;let wx=0,w='',b='';const hi=lo+(Math.max(...ms)>=lo+17?24:17);
 for(let m=lo;m<hi;m++){const n=notes.find(y=>y.m==m);if(TH.isB(m))b+=`<rect x="${wx*W-4.5}" y="1" width="9" height="33" rx="1.5" class="${n?'o'+h:'b'}"/>`+(n?`<text x="${wx*W}" y="30" class="tb">${n.f}</text>`:'');else{w+=`<rect x="${wx*W+.5}" y="1" width="${W-1}" height="54" rx="2" class="${n?'o'+h:'w'}"/>`+(n?`<text x="${wx*W+W/2}" y="50" class="tw">${n.f}</text>`:'');wx++}}
 return`<svg viewBox="0 0 ${wx*W} 56" aria-hidden="true">${w}${b}</svg>`}
function chordDraw(){const c=C.cd,{x,o,hs}=chHands(c,c.inv);c.inv=x.inv;q('#cdr').innerHTML=roots().map(([k,n])=>`<button type="button" data-v="${k}" class="${k==c.root?'on':''}">${n}</button>`).join('');q('#cdq').innerHTML=opt(CQ.map(y=>[y[0],y[1]]),c.q);
 qa('#cdh button').forEach(b=>b.classList.toggle('on',b.dataset.v==c.hand));q('#cdn').innerHTML=`<b>${x.name}${x.inv?`<small>/${x.a[0].name}</small>`:''}</b><span>${INV[x.inv]}</span>`;
 q('#cdt').innerHTML=x.a.map((y,i)=>`<div><b>${y.name}</b><small>${IVN[y.s]}</small><span>${hs.map(h=>`<i class="${h}">${chF(h,x.n,x.inv)[i]}</i>`).join('')}</span></div>`).join('');
 q('#cdi').innerHTML=x.Q[2].map((_,i)=>{const z=chHands({...c,hand:c.hand=='lh'?'lh':'rh'},i),h=c.hand=='lh'?'lh':'rh';return`<button type="button" data-i="${i}" class="${i==x.inv?'on':''}"><span>${INV[i]}</span>${mini(z.o[h],h)}<small>${z.o[h].map(n=>n.name).join(' ')}</small></button>`}).join('');
 if(ok3&&where=='#stC'){const lab={},fg={};hs.forEach(h=>{o[h].forEach(n=>lab[n.m]=n.name);fg[h]=new Map(o[h].map(n=>[n.m,n.f]))});P3.time=null;P3.live=false;P3.opt({hand:C.hand3,num:C.num,hint:false,posture:'good'});P3.t=0;P3.spt=.05;P3.load({hands:{rh:o.rh?[{t:0,d:9e9,notes:o.rh}]:[],lh:o.lh?[{t:0,d:9e9,notes:o.lh}]:[]},labels:lab,fing:fg})}save()}
function cdPlay(arp){const{o,hs}=chHands(C.cd,C.cd.inv),t=ac().currentTime+.05;hs.forEach(h=>o[h].forEach((n,i)=>piano(n.m,t+i*(arp?.24:.006),arp?1.6:2,h=='lh'?.13:.17)))}
q('#cdr').onclick=e=>{const b=e.target.closest('button');if(!b)return;C.cd.root=b.dataset.v;chordDraw();cdPlay()};q('#cdq').onchange=e=>{C.cd.q=e.target.value;chordDraw();cdPlay()};
q('#cdh').onclick=e=>{const b=e.target.closest('button');if(!b)return;C.cd.hand=b.dataset.v;chordDraw();setView(vw)};q('#cdi').onclick=e=>{const b=e.target.closest('button');if(!b)return;C.cd.inv=+b.dataset.i;chordDraw();cdPlay()};
q('#cdp').onclick=()=>cdPlay();q('#cda').onclick=()=>cdPlay(true);

/* ---------- 운지표 (기초 탭) ---------- */
function ftab(){const s=q('#fttype');if(!s.options.length)s.innerHTML=typeOpts('major',false);const T=TH.TY[s.value];q('#ftab').innerHTML=TH.ROOTS.map(r=>{const rs=60+TH.rpc(r),A=TH.scaleHands(T,r,1,rs,rs-12),f=(a,h)=>`<span class="fq ${h}">${a.map(n=>`<span>${n.name}<i>${n.f}</i></span>`).join('')}</span>`;return`<button type="button" data-r="${r[0]}"><b>${TH.rLabel(r)}</b><span class="fr">${f(A.rh,'rh')}${f(A.lh,'lh')}</span></button>`}).join('')}
q('#fttype').onchange=ftab;q('#ftab').onclick=e=>{const b=e.target.closest('button');if(!b)return;C.sc.type=q('#fttype').value;C.sc.root=b.dataset.r;C.mode='scale';show(TABI('practice'));setView('player')};
q('#bxposeg').onclick=()=>{C.mode='pose';show(TABI('practice'));setView('side')};
goUi();ftab();
return{chord:(c,i)=>chHands(c,i).o,busy:()=>playing||follow,enter(id){if(id=='practice'){stageTo('#stP');build(true);setView(C.mode=='pose'?'side':vw=='side'?'player':vw)}else if(id=='chords'){stageTo('#stC');chordDraw();setView(vw=='side'?'player':vw)}},
 leave(){fs(false);stop();anim=null;setFollow(false);if(ok3){P3.time=null;P3.live=false}},key(k){if(k=='ArrowRight')step(1);else if(k=='ArrowLeft')step(-1)},get dbg(){return{P,C,playing,stepI}}}
})();
