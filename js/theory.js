/* 음 이름 · 스케일 · 표준 운지 · 화성 · 곡 데이터 */
const TH=(()=>{
const OPT={names:'abc'};
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],DO=['도','레','미','파','솔','라','시'];
const ACC={'-2':'𝄫','-1':'♭','0':'','1':'♯','2':'𝄪'};
const mod=(a,n)=>((a%n)+n)%n;
const isB=m=>[1,3,6,8,10].includes(mod(m,12));
const ROOTS=[['C',0,0],['G',4,0],['D',1,0],['A',5,0],['E',2,0],['B',6,0],['F#',3,1],['Db',1,-1],['Ab',5,-1],['Eb',2,-1],['Bb',6,-1],['F',3,0]];
const rootOf=n=>ROOTS.find(r=>r[0]===n)||ROOTS[0];
const rpc=r=>mod(NAT[r[1]]+r[2],12);
const rootByPc=(pc,flat)=>ROOTS.find(r=>rpc(r)===mod(pc,12)&&(pc%12!==6||(flat?r[2]<0:r[2]>0)))||ROOTS.find(r=>rpc(r)===mod(pc,12));

// ---------- 음 이름 ----------
function nm(li,d){return (OPT.names==='do'?DO[li]:LET[li])+ACC[d]}
function spellI(r,semi,lo){const li=(r[1]+lo)%7,t=mod(rpc(r)+semi,12),d=mod(t-NAT[li]+6,12)-6;return nm(li,d)}
const SHN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FLN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
function pcName(pc,flat){const s=(flat?FLN:SHN)[mod(pc,12)];return OPT.names==='do'?DO[LET.indexOf(s[0])]+s.slice(1):s}
const rLabel=r=>nm(r[1],r[2]);
const flatKey=(r,minor)=>r[2]<0||r[0]==='F'||(minor&&['C','G','D'].includes(r[0]));

// ---------- 스케일·코드 타입 ----------
const M7=[[0,0],[2,1],[4,2],[5,3],[7,4],[9,5],[11,6]];
const TL=[
['major','장조 (아이오니안)','스케일',M7,'major','maj7·6 코드의 기본. 4음(C장조의 F)은 3음과 부딪히는 어보이드 노트라 길게 머물지 않습니다.'],
['nat','자연단음계 (에올리안)','스케일',[[0,0],[2,1],[3,2],[5,3],[7,4],[8,5],[10,6]],'minor','단조의 기본형. 장조를 6음부터 친 것과 같아요(A 자연단음계 = C장조의 음).'],
['harm','화성단음계','스케일',[[0,0],[2,1],[3,2],[5,3],[7,4],[8,5],[11,6]],'minor','자연단음계에서 7음만 반음 올린 것. 6-7음 사이 1음 반 간격이 특징이고, 단조 2-5-1의 V7(♭9·♭13) 소리가 여기서 나옵니다.'],
['mel','가락단음계 (재즈 멜로딕)','스케일',[[0,0],[2,1],[3,2],[5,3],[7,4],[9,5],[11,6]],null,'장조에서 3음만 반음 내린 것(재즈에서는 올라갈 때·내려올 때 같음). mMaj7·m6 코드, 그리고 얼터드·리디안♭7의 부모 스케일.'],
['dor','도리안','스케일',[[0,0],[2,1],[3,2],[5,3],[7,4],[9,5],[10,6]],null,'m7 코드의 대표 스케일. 자연단음계에서 6음을 반음 올린 것. 2-5-1의 ii(Dm7)에서.'],
['phr','프리지안','스케일',[[0,0],[1,1],[3,2],[5,3],[7,4],[8,5],[10,6]],null,'♭2가 특징인 어두운 단조 모드. m7, sus♭9 코드에서.'],
['lyd','리디안','스케일',[[0,0],[2,1],[4,2],[6,3],[7,4],[9,5],[11,6]],null,'장조의 4음을 반음 올린 것(♯11). 어보이드 노트가 없어 maj7 위에서 가장 밝고 열린 소리.'],
['mix','믹솔리디안','스케일',[[0,0],[2,1],[4,2],[5,3],[7,4],[9,5],[10,6]],null,'도미넌트 7의 기본 스케일. 장조에서 7음을 반음 내린 것. 블루스, 해결 안 되는 V7에서.'],
['loc','로크리안','스케일',[[0,0],[1,1],[3,2],[5,3],[6,4],[8,5],[10,6]],null,'m7♭5 코드의 스케일. 단조 2-5-1의 iiø(Dm7♭5)에서.'],
['lydb7','리디안 ♭7','스케일',[[0,0],[2,1],[4,2],[6,3],[7,4],[9,5],[10,6]],null,'리디안 + ♭7(= 믹솔리디안 ♯11). 가락단음계의 4번째 모드로, 근음에서 완전4도 아래(완전5도 위) 가락단음계와 같은 음입니다. 해결되지 않는 7(♯11), IV7, 트라이톤 대리 코드(D♭7→C)에서.'],
['alt','얼터드 (슈퍼로크리안)','스케일',[[0,0],[1,1],[3,1],[4,2],[6,3],[8,4],[10,6]],null,'1·♭9·♯9·3·♯11·♭13·♭7 — 도미넌트의 텐션을 모두 변화시킨 스케일. 근음보다 반음 위의 가락단음계와 같은 음(G얼터드 = A♭ 가락단음계). 해결되는 V7, 특히 단조 2-5-1에서.'],
['bebdom','비밥 도미넌트','스케일',[[0,0],[2,1],[4,2],[5,3],[7,4],[9,5],[10,6],[11,6]],null,'믹솔리디안에 장7도를 경과음으로 넣은 8음 스케일. 8분음표로 내려오면 정박마다 코드톤(1·♭7·5·3)이 떨어집니다. 주로 위에서 아래로.'],
['bebmaj','비밥 메이저','스케일',[[0,0],[2,1],[4,2],[5,3],[7,4],[8,4],[9,5],[11,6]],null,'장조에 ♯5(♭6)를 경과음으로 넣은 8음. 정박에 1·3·5·6(6코드 사운드)이 옵니다.'],
['bebdor','비밥 도리안','스케일',[[0,0],[2,1],[3,2],[4,2],[5,3],[7,4],[9,5],[10,6]],null,'도리안에 장3도를 경과음으로 넣은 8음. m7 위에서 정박에 코드톤이 오게 해요.'],
['pmaj','메이저 펜타토닉','스케일',[[0,0],[2,1],[4,2],[7,4],[9,5]],null,'장조에서 4음·7음을 뺀 5음. 어보이드 노트가 없어 어디서든 안전한 소리.'],
['pmin','마이너 펜타토닉','스케일',[[0,0],[3,2],[5,3],[7,4],[10,6]],null,'1·♭3·4·5·♭7. 블루스·펑크의 기본.'],
['blues','블루스','스케일',[[0,0],[3,2],[5,3],[6,3],[7,4],[10,6]],null,'마이너 펜타토닉 + ♭5(블루 노트).'],
['wt','홀톤','스케일',[[0,0],[2,1],[4,2],[6,3],[8,4],[10,6]],null,'온음으로만 된 6음 스케일. 7(♯5)·7(♭5) 코드에서.'],
['dimwh','디미니시드 (온-반)','스케일',[[0,0],[2,1],[3,2],[5,3],[6,4],[8,5],[9,5],[11,6]],null,'온음-반음 반복 8음. dim7 코드 위에서.'],
['dimhw','콤비네이션 디미니시드 (반-온)','스케일',[[0,0],[1,1],[3,1],[4,2],[6,3],[7,4],[9,5],[10,6]],null,'반음-온음 반복 8음. 7(♭9·♯9·13) 도미넌트에서.'],
['tM','메이저 트라이어드','트라이어드 아르페지오',[[0,0],[4,2],[7,4]],null,'1·3·5','',],
['tm','마이너 트라이어드','트라이어드 아르페지오',[[0,0],[3,2],[7,4]],null,'1·♭3·5','m'],
['tdim','디미니시드 트라이어드','트라이어드 아르페지오',[[0,0],[3,2],[6,4]],null,'1·♭3·♭5','dim'],
['taug','오그멘티드 트라이어드','트라이어드 아르페지오',[[0,0],[4,2],[8,4]],null,'1·3·♯5','aug'],
['tsus2','sus2','트라이어드 아르페지오',[[0,0],[2,1],[7,4]],null,'1·2·5','sus2'],
['tsus4','sus4','트라이어드 아르페지오',[[0,0],[5,3],[7,4]],null,'1·4·5','sus4'],
['cmaj7','maj7','7코드 아르페지오',[[0,0],[4,2],[7,4],[11,6]],null,'1·3·5·7 — 토닉 메이저','maj7'],
['c7','7 (도미넌트)','7코드 아르페지오',[[0,0],[4,2],[7,4],[10,6]],null,'1·3·5·♭7 — 3도와 ♭7도의 트라이톤이 해결을 원하는 소리','7'],
['cm7','m7','7코드 아르페지오',[[0,0],[3,2],[7,4],[10,6]],null,'1·♭3·5·♭7','m7'],
['cm7b5','m7♭5 (하프 디미니시드)','7코드 아르페지오',[[0,0],[3,2],[6,4],[10,6]],null,'1·♭3·♭5·♭7 — 단조 2-5-1의 ii','m7♭5'],
['cdim7','dim7','7코드 아르페지오',[[0,0],[3,2],[6,4],[9,6]],null,'1·♭3·♭5·𝄫7 — 단3도만 쌓은 대칭 코드','°7'],
['cmM7','mMaj7','7코드 아르페지오',[[0,0],[3,2],[7,4],[11,6]],null,'1·♭3·5·7 — 마이너 토닉','mMaj7'],
['c7sus','7sus4','7코드 아르페지오',[[0,0],[5,3],[7,4],[10,6]],null,'1·4·5·♭7','7sus4'],
['cmaj7s5','maj7♯5','7코드 아르페지오',[[0,0],[4,2],[8,4],[11,6]],null,'1·3·♯5·7','maj7♯5'],
['c7s5','7♯5','7코드 아르페지오',[[0,0],[4,2],[8,4],[10,6]],null,'1·3·♯5·♭7','7♯5'],
['c7b5','7♭5','7코드 아르페지오',[[0,0],[4,2],[6,4],[10,6]],null,'1·3·♭5·♭7','7♭5'],
['c6','6','7코드 아르페지오',[[0,0],[4,2],[7,4],[9,5]],null,'1·3·5·6','6'],
['cm6','m6','7코드 아르페지오',[[0,0],[3,2],[7,4],[9,5]],null,'1·♭3·5·6','m6'],
['five','5손가락 포지션','기초',M7,null,'손을 옮기지 않고 다섯 손가락을 건반 5개에 하나씩. 엄지 넘기기 없이 손 모양과 고른 소리만 연습하는 출발점.'],
];
const TY={};TL.forEach(t=>TY[t[0]]={id:t[0],n:t[1],g:t[2],iv:t[3],tbl:t[4],desc:t[5],sym:t[6]});

// ---------- 표준 운지 ----------
const CR=[[1,2,3,1,2,3,4],5],CL=[5,[4,3,2,1,3,2,1]],BL=[3,[2,1,4,3,2,1,3]],BLB=[4,[3,2,1,4,3,2,1]],FR=[[1,2,3,4,1,2,3],4];
const STD={major:{C:[CR,CL],G:[CR,CL],D:[CR,CL],A:[CR,CL],E:[CR,CL],B:[CR,BLB],'F#':[[[2,3,4,1,2,3,1],2],[4,[3,2,1,3,2,1,4]]],Db:[[[2,3,1,2,3,4,1],2],BL],Ab:[[[3,4,1,2,3,1,2],3],BL],Eb:[[[3,1,2,3,4,1,2],3],BL],Bb:[[[4,1,2,3,1,2,3],4],BL],F:[FR,CL]},
 minor:{A:[CR,CL],E:[CR,CL],B:[CR,BLB],D:[CR,CL],G:[CR,CL],C:[CR,CL],F:[FR,CL]}};

// 자동 운지: 엄지 위치를 고르고 3·4개씩 묶기
function comps(k,sz){const o=[];const rec=(r,a)=>{if(!r){o.push(a);return}for(const s of sz)if(s<=r)rec(r-s,[...a,s])};rec(k,[]);return o}
function autoF(pos,h){
  const k=pos.length,P=i=>pos[mod(i,k)]+12*Math.floor(i/k);
  const sizes=k<=4?[k]:[2,3,4];let best=null;
  for(const cs of comps(k,sizes))for(let r=0;r<k;r++){
    const cyc=[],th=[];let c=0,st=r;
    for(const sz of cs){
      const span=P(st+sz-1)-P(st);let fs;
      if(h==='rh')fs=sz===4?[1,2,3,4]:sz===3?(k<=4&&span>=8?[1,2,4]:[1,2,3]):(span>=4?[1,3]:[1,2]);
      else fs=sz===4?[4,3,2,1]:sz===3?(k<=4&&span>=8?[4,2,1]:[3,2,1]):(span>=4?[3,1]:[2,1]);
      for(let j=0;j<sz;j++)cyc[mod(st+j,k)]=fs[j];
      const ti=h==='rh'?st:st+sz-1;th[mod(ti,k)]=1;
      if(isB(P(ti)))c+=8;
      if(sz===2)c+=3;
      if(k>=5){if(sz===4&&span>7)c+=3;if(sz===3&&span>5)c+=1.5;
        const gap=P(st+sz)-P(st+sz-1);if(gap>4)c+=3;
        const cf=h==='rh'?st+sz-1:st;if(isB(P(cf)))c-=.2;}
      st+=sz;
    }
    if(th[0])c-=.8;
    for(let i=0;i<k;i++)if(cyc[i]===4&&isB(pos[i]))c-=.2;
    if(h==='rh'&&r===0&&cs[0]===4&&k===7)c+=.1;
    if(h==='lh'&&k===7&&r===1&&cs[0]===3)c+=.1;
    if(!best||c<best.c-1e-9)best={c,cyc,th};
  }
  return best;
}
function fingering(T,r,iv,base){
  const k=iv.length;
  if(T.tbl&&STD[T.tbl][r[0]]){const[[rc,top],[bot,lc]]=STD[T.tbl][r[0]];return{rc,top,bot,lc:[lc[6],...lc.slice(0,6)]}}
  const pos=iv.map(i=>base+i),R=autoF(pos,'rh'),L=autoF(pos,'lh');
  const lastGap=12-iv[k-1],firstGap=iv[1];
  const top=R.th[0]?Math.min(5,R.cyc[k-1]+(lastGap>4?2:1)):R.cyc[0];
  const bot=L.th[0]?Math.min(5,L.cyc[1]+(firstGap>4?2:1)):L.cyc[0];
  return{rc:R.cyc,top,bot,lc:L.cyc};
}
function scaleHands(T,r,oct,rs,ls){
  const iv=T.iv.map(x=>x[0]),k=iv.length,name=d=>spellI(r,T.iv[d][0],T.iv[d][1]);
  const rh=[],lh=[];
  if(T.g==='기초'){for(let i=0;i<5;i++){rh.push({m:rs+iv[i],f:i+1,d:i});lh.push({m:ls+iv[i],f:5-i,d:i})}}
  else{const F=fingering(T,r,iv,rs);
    for(let o=0;o<oct;o++)for(let d=0;d<k;d++)rh.push({m:rs+12*o+iv[d],f:F.rc[d],d});
    rh.push({m:rs+12*oct,f:F.top,d:0});
    lh.push({m:ls,f:F.bot,d:0});
    for(let o=0;o<oct;o++)for(let d=1;d<=k;d++)lh.push({m:ls+12*o+(d<k?iv[d]:12),f:F.lc[d%k],d:d%k});}
  [...rh,...lh].forEach(n=>n.name=name(n.d));
  return{rh,lh};
}
const cross=(p,c)=>!p?'':(c.f===1&&p.f>=3)?'thumb':(p.f===1&&c.f>=3)?'over':'';
const XT={thumb:'엄지 밑으로',over:'손가락 넘기기'};

// ---------- 화성 ----------
const QV={
 maj7:{sym:'maj7',ct:[0,4,7,11,14],t3:4,t7:11,A:[4,7,11,14],B:[11,14,16,19],r17:[4,7,14],r13:[11,14,19]},
 m7:{sym:'m7',ct:[0,3,7,10,14],t3:3,t7:10,A:[3,7,10,14],B:[10,14,15,19],r17:[3,7,14],r13:[10,14,19]},
 '7':{sym:'7',ct:[0,4,7,10,14],t3:4,t7:10,A:[4,9,10,14],B:[10,14,16,21],r17:[4,9,14],r13:[10,14,21]},
 '7b9':{sym:'7♭9',ct:[0,4,7,10,13],t3:4,t7:10,A:[4,8,10,13],B:[10,13,16,20],r17:[4,8,13],r13:[10,13,20]},
 m7b5:{sym:'m7♭5',ct:[0,3,6,10,12],t3:3,t7:10,A:[3,6,10,12],B:[10,12,15,18],r17:[3,6,17],r13:[6,10,17]},
 m6:{sym:'m6',ct:[0,3,7,9,14],t3:3,t7:9,A:[3,7,9,14],B:[9,14,15,19],r17:[3,7,14],r13:[9,14,19]},
 dim7:{sym:'°7',ct:[0,3,6,9,12],t3:3,t7:9,A:[0,3,6,9],B:[6,9,12,15],r17:[3,6,12],r13:[6,9,12]}};
const CYC=q=>Array.from({length:12},(_,i)=>[mod(i*5,12),'cyc',q,4]);
const PROG={
 '251maj':{n:'2-5-1 장조',ch:[[2,1,'m7',4],[7,4,'7',4],[0,0,'maj7',4],[0,0,'maj7',4]]},
 '251min':{n:'2-5-1 단조',minor:1,ch:[[2,1,'m7b5',4],[7,4,'7b9',4],[0,0,'m6',4],[0,0,'m6',4]]},
 '16251':{n:'1-6-2-5 턴어라운드',ch:[[0,0,'maj7',2],[9,5,'7b9',2],[2,1,'m7',2],[7,4,'7',2],[0,0,'maj7',2],[9,5,'7b9',2],[2,1,'m7',2],[7,4,'7',2]]},
 '36251':{n:'3-6-2-5-1',ch:[[4,2,'m7',4],[9,5,'7',4],[2,1,'m7',4],[7,4,'7',4],[0,0,'maj7',4],[0,0,'maj7',4]]},
 'blues':{n:'재즈 블루스 12마디',ch:[[0,0,'7',4],[5,3,'7',4],[0,0,'7',4],[7,4,'m7',2],[0,0,'7',2],[5,3,'7',4],[6,3,'dim7',4],[0,0,'7',4],[9,5,'7b9',4],[2,1,'m7',4],[7,4,'7',4],[0,0,'7',2],[9,5,'7b9',2],[2,1,'m7',2],[7,4,'7',2]]},
 'cycm7':{n:'5도권 순환 m7',cyc:1,ch:CYC('m7')},
 'cyc7':{n:'5도권 순환 7',cyc:1,ch:CYC('7')},
 'cycmaj7':{n:'5도권 순환 maj7',cyc:1,ch:CYC('maj7')}};
const LINEPROGS=['251maj','251min','16251'];
function chords(pid,r){
  const p=PROG[pid],fl=flatKey(r,p.minor);let b=0;
  return p.ch.map(([s,lo,q,beats])=>{let pc,name;
    if(lo==='cyc'){pc=mod(rpc(r)+s,12);const rr=rootByPc(pc,true);name=rLabel(rr)}
    else{pc=mod(rpc(r)+s,12);name=spellI(r,s,lo)}
    const c={pc,q,beats,b,name:name+QV[q].sym,fl:p.cyc?true:fl};b+=beats;return c});
}

// 보이싱
function vdist(a,b){const A=[...a].sort((x,y)=>x-y),B=[...b].sort((x,y)=>x-y);if(A.length===B.length)return A.reduce((s,x,i)=>s+Math.abs(x-B[i]),0);const m=v=>v.reduce((s,x)=>s+x,0)/v.length;return Math.abs(m(A)-m(B))*B.length}
function placeInts(pc,ints,blo,bhi){const o=[];for(let n=0;n<10;n++){const base=pc+12*n,v=ints.map(i=>base+i),lo=Math.min(...v);if(lo>=blo&&lo<=bhi)o.push(v)}return o}
function closeCands(pc,ints,blo,bhi){const pcs=[...new Set(ints.map(i=>mod(pc+i,12)))].sort((a,b)=>a-b),o=[];
  for(let r=0;r<pcs.length;r++){const st=[];let prev=-1;for(let j=0;j<pcs.length;j++){let x=pcs[(r+j)%pcs.length];while(x<=prev)x+=12;st.push(x);prev=x}
    for(let n=-1;n<10;n++){const v=st.map(x=>x+12*n);if(v[0]>=blo&&v[0]<=bhi)o.push(v)}}return o}
function pick(cands,prev,cost0){let b=null,bc=1e9;for(const c of cands){const v=c.n||c;const cost=prev?vdist(prev,v):cost0(v);if(cost<bc){bc=cost;b=c}}return b}
function voiceAll(chs,type){
  let pL=null,pR=null;
  return chs.map(c=>{const Q=QV[c.q];let lh,rh=null,lab;
    if(type==='rootless'){
      const cand=[...placeInts(c.pc,Q.A,48,58).map(n=>({n,lab:'A형'})),...placeInts(c.pc,Q.B,48,58).map(n=>({n,lab:'B형'}))];
      const b=pick(cand,pL,v=>Math.abs(v[0]-52));lh=b.n;lab=b.lab;
    }else{
      const cand=[...placeInts(c.pc,[0,Q.t7],40,51).map(n=>({n,lab:c.q==='m6'||c.q==='dim7'?'1-6':'1-7'})),...placeInts(c.pc,[0,Q.t3],40,51).map(n=>({n,lab:'1-3'}))];
      const b=pick(cand,pL,v=>Math.abs(v[0]-45)+(v[1]-v[0]<6?2:0));lh=b.n;lab=b.lab;
      if(type==='two'){const ints=lab==='1-3'?Q.r13:Q.r17;const rc=closeCands(c.pc,ints,60,70);rh=pick(rc,pR,v=>Math.abs(v[0]-64));pR=rh}
    }
    pL=lh;return{lh,rh,lab}});
}
function chordF(ns,h){const n=[...ns].sort((a,b)=>a-b),k=n.length,sp=n[k-1]-n[0];let f;
  if(h==='lh'){f=k===1?[3]:k===2?(sp>=7?[5,1]:sp>=5?[4,1]:[3,1]):k===3?(sp<=5?[3,2,1]:[5,n[1]-n[0]<=2?4:3,1]):[5,n[1]-n[0]<=2?4:3,2,1]}
  else{f=k===1?[2]:k===2?(sp>=7?[1,5]:sp>=5?[1,4]:[1,3]):k===3?(sp>=7?[1,3,5]:[1,2,4]):(sp<=7?[1,2,3,4]:[1,2,3,5])}
  return n.map((m,i)=>({m,f:f[i]}));}

// 라인 운지 (오른손 단선율)
const SPAN={'12':[1,2,6],'13':[2,4,8],'14':[3,5,9],'15':[4,7,11],'23':[1,2,4],'24':[2,3,6],'25':[3,5,8],'34':[1,2,3],'35':[2,3,5],'45':[1,2,3]};
function pairCost(a,fa,b,fb){const d=b-a;if(d===0)return fa===fb?0:1;const up=d>0,ad=Math.abs(d);
  if((up&&fb>fa)||(!up&&fb<fa)){const[mn,cf,mx]=SPAN[Math.min(fa,fb)+''+Math.max(fa,fb)];let c=Math.abs(ad-cf)*.4;if(ad<mn)c+=(mn-ad)*2;if(ad>mx)c+=(ad-mx)*3+4;return c}
  if(up&&fb===1&&fa>=2&&fa<=4&&ad<=5)return 1.6+(fa===4?1:0)+(ad>3?1:0);
  if(!up&&fa===1&&fb>=2&&fb<=4&&ad<=5)return 1.6+(fb===4?1:0)+(ad>3?1:0);
  return 30+ad;}
const nodeCost=(m,f)=>isB(m)?(f===1?2.5:f===5?.6:0):0;
function lineFingers(ms){const n=ms.length;if(!n)return[];const C=[],Bk=[];
  C[0]=[0,1,2,3,4,5].map(f=>f?nodeCost(ms[0],f)+(f===1||f===2?0:.3):1e9);
  for(let i=1;i<n;i++){C[i]=[1e9];Bk[i]=[0];for(let f=1;f<=5;f++){let b=1e9,bf=1;for(let g=1;g<=5;g++){const c=C[i-1][g]+pairCost(ms[i-1],g,ms[i],f);if(c<b){b=c;bf=g}}C[i][f]=b+nodeCost(ms[i],f);Bk[i][f]=bf}}
  let f=1;for(let g=2;g<=5;g++)if(C[n-1][g]<C[n-1][f])f=g;const out=[];for(let i=n-1;i>=0;i--){out[i]=f;f=i?Bk[i][f]:f}return out;}

// ---------- 라인 데이터 (C 기준, 8분음표, ":n"=8분음표 n개) ----------
const LINES={
'251maj':[
 {n:'가이드톤 (3도·7도)',lv:'기초',d:'코드 성격을 정하는 3도와 7도만 이어갑니다. Dm7의 C(7도)가 G7의 B(3도)로, G7의 F(7도)가 Cmaj7의 E(3도)로 반음씩 내려가는 것이 2-5-1 소리의 핵심.',s:'F4:4 C5:4 | B4:4 F4:4 | E4:4 B4:4 | C5:8'},
 {n:'코드톤 아르페지오',lv:'기초',d:'각 코드의 1-3-5-7-9를 오르내립니다. 마디가 바뀔 때 A→B, B→C처럼 한 걸음으로 이어지는 지점을 들어보세요.',s:'D4 F4 A4 C5 E5 D5 C5 A4 | B4 D5 F5 A5 G5 F5 D5 B4 | C5 E5 G5 B5 A5 G5 E5 C5 | D5 B4 G4 E4 C4:4'},
 {n:'크로매틱 어프로치',lv:'중급',d:'다음 코드톤의 반음 아래에서 들어갑니다. 어프로치는 박의 뒤(&), 코드톤은 정박. A♯→B, D♯→E, F♯→G를 찾아보세요.',s:'D4 F4 A4 C5 E5 D5 C5 A#4 | B4 D5 F5 A5 G5 F5 D5 D#5 | E5 D5 C5 B4 A4 G4 F#4 G4 | E4:8'},
 {n:'인클로저 (감싸기)',lv:'중급',d:'목표음을 위 음 → 반음 아래 음으로 감싼 뒤 도착합니다. G-E→F, C-A♯→B, F-D♯→E, D-B→C. 비밥 라인의 대표 어휘.',s:'G4 E4 F4 A4 C5 E5 D5 C5 | C5 A#4 B4 D5 F5 A5 F5 D#5 | E5 G5 B5 A5 G5 E5 D5 C5 | D5 B4 C5:6'},
 {n:'비밥 도미넌트 하강',lv:'중급',d:'1-2-3-5 셀로 올라가 F♯ 어프로치로 G에 도착한 뒤, G 비밥 도미넌트로 내려옵니다. 경과음 F♯ 덕분에 정박마다 G·F·D·B 코드톤이 떨어져요.',s:'D4 E4 F4 A4 C5 D5 E5 F#5 | G5 F#5 F5 E5 D5 C5 B4 A4 | G4 C5 E5 G5 B5 A5 G5 E5 | C5:8'},
 {n:'3→♭9 얼터드 텐션',lv:'고급',d:'G7에서 3-5-7-♭9(B-D-F-A♭)로 올라간 뒤 ♯9(B♭)·♭13(E♭)·♯11(D♭)을 거쳐 C로 반음 해결. 긴장→해결이 확실하게 들리는 라인.',s:'F4 A4 C5 E5 D5 C5 A4 C5 | B4 D5 F5 Ab5 Bb5 Ab5 Eb5 Db5 | C5 E5 G5 B5 A5:4 | G5:8'}],
'251min':[
 {n:'가이드톤 (3도·7도)',lv:'기초',d:'C(Dm7♭5의 7도) → B(G7의 3도), F(G7의 7도) → E♭(Cm의 3도). 장조와 같은 원리인데 도착음이 E♭으로 바뀝니다.',s:'F4:4 C5:4 | B4:4 F4:4 | Eb4:4 A4:4 | G4:8'},
 {n:'코드톤 아르페지오',lv:'기초',d:'Dm7♭5(D-F-A♭-C) → G7♭9(B-D-F-A♭) → Cm6(C-E♭-G-A). 두 코드가 F·A♭을 공유하는 것을 느껴보세요.',s:'D4 F4 Ab4 C5 D5 C5 Ab4 C5 | B4 D5 F5 Ab5 G5 F5 Eb5 D5 | Eb5 G5 C6 A5 G5 Eb5 D5 B4 | C5:8'},
 {n:'얼터드 스케일',lv:'고급',d:'Dm7♭5에서는 로크리안, G7에서는 G 얼터드(= A♭ 가락단음계)로 움직이다 D♭→C로 반음 해결합니다.',s:'D5 C5 Ab4 F4 G4 Ab4 Bb4 C5 | B4 Db5 Eb5 F5 Ab5 F5 Eb5 Db5 | C5 Eb5 G5 A5 G5 F5 Eb5 D5 | Eb5:8'}],
'16251':[
 {n:'가이드톤 4분음표',lv:'기초',d:'코드마다 3도→7도를 4분음표로. 손을 거의 움직이지 않고도 진행이 들리는 게 가이드톤의 힘입니다.',s:'E4:2 B4:2 C#5:2 G4:2 | F4:2 C5:2 B4:2 F4:2 | E4:2 B4:2 C#5:2 G4:2 | F4:2 C5:2 B4:2 F4:2'},
 {n:'코드톤 연결',lv:'기초',d:'2박마다 코드가 바뀌므로 코드당 4음씩. A7에서는 C♯(3도)과 B♭(♭9)이 핵심 음이에요.',s:'C4 E4 G4 B4 C#5 E5 G5 Bb5 | A5 F5 D5 C5 B4 D5 F5 A5 | G5 E5 C5 B4 A4 C#5 E5 G5 | F5 D5 C5 A4 B4 G4 F4 D4'},
 {n:'크로매틱 어프로치',lv:'중급',d:'각 코드의 첫 음을 직전 8분음표에서 반음 아래로 접근합니다. 반복하면 마지막 D♯이 첫 E로 이어져요.',s:'E4 G4 B4 C5 C#5 E5 G5 G#5 | A5 F5 D5 A#4 B4 D5 F5 D#5 | E5 D5 B4 C5 C#5 Bb4 G4 E4 | F4 A4 D5 C5 B4 G4 F4 D#4'}]};
function parseLine(s){const o=[];let e=0;for(const t of s.split(/\s+/)){if(!t||t==='|')continue;const[nn,dd]=t.split(':'),d=+(dd||1);
  if(nn!=='r'){const mt=nn.match(/^([A-G])(#|b)?(\d)$/);const m=(+mt[3]+1)*12+NAT[LET.indexOf(mt[1])]+(mt[2]==='#'?1:mt[2]==='b'?-1:0);o.push({m,e,dur:d})}e+=d}return o}

// 코드톤 패턴
const PATS={'1357':{n:'1-3-5-7',o:[0,1,2,3,4,3,2,1]},'1537':{n:'1-5-3-7',o:[0,2,1,3,4,3,2,1]},'7531':{n:'7-5-3-1',o:[3,2,1,0,1,2,3,4]},'3579':{n:'3-5-7-9',o:[1,2,3,4,3,2,1,0]},'alt':{n:'교대 (1-3-5-7 ↑ / 7-5-3-1 ↓)',o:null}};

const sw=(e,on)=>on?Math.floor(e/2)*12+(e%2?8:0):e*6;
// ---------- 공통: 왼손 반주 이벤트 ----------
function hitsFor(rhy,L8,first){const o=[];
  for(let s=0;s<L8;s+=8){const n=Math.min(8,L8-s);
    if(rhy==='hold')o.push([s,n]);
    else if(rhy==='charleston')o.push(...(n===8?[[s,3],[s+3,3]]:[[s,2],[s+3,1]]));
    else if(rhy==='offbeat')o.push(...(n===8?[[s+3,1],[s+6,1]]:[[s+1,2]]));
    else if(rhy==='four')for(let q=0;q<n;q+=2)o.push([s+q,1]);
    else if(rhy==='push')o.push(s===0&&!first?[-1,n+1]:[s,n]);}
  return o}
function compEvents(chs,V,rhy,swing,ev){
  chs.forEach((c,i)=>{const s8=c.b*2,L8=c.beats*2;
    for(const[a,d]of hitsFor(rhy,L8,i===0)){const e8=s8+a,t=sw(e8,swing),dd=sw(e8+d,swing)-t;
      ev.push({t,d:dd,h:'lh',notes:chordF(V[i].lh,'lh'),leg:.97,vel:.75});
      if(V[i].rh)ev.push({t,d:dd,h:'rh',notes:chordF(V[i].rh,'rh'),leg:.97,vel:.75});}});
}
function hatEvents(beats,ev){for(let b=1;b<beats;b+=2)ev.push({t:b*12,h:'hat'})}
function bassEvents(chs,mode,ev){
  const roots=chs.map(c=>36+mod(c.pc-36,12));
  chs.forEach((c,i)=>{const R=roots[i],Q=QV[c.q],t3=Q.t3,t5=c.q==='m7b5'||c.q==='dim7'?6:7,nx=roots[(i+1)%chs.length],t0=c.b*12;
    let seq;
    if(mode==='walk'){const ap=R+t5<nx?nx-1:nx+1;
      seq=c.beats===2?[R,ap]:c.beats===4?[R,R+t3,R+t5,ap]:[R,R+t3,R+t5,R+t3,R,R+t5,R+t3,ap];seq.forEach((m,j)=>ev.push({t:t0+j*12,d:12,h:'bass',m}))}
    else{seq=c.beats===2?[R]:c.beats===4?[R,R+t5]:[R,R+t5,R,R+t5];seq.forEach((m,j)=>ev.push({t:t0+j*24,d:24,h:'bass',m}))}});
}
// ---------- 곡: "음/손가락:길이" (길이 1 = 8분음표, 기본 4분음표), 화음은 + 로 묶어요 ----------
const CC='C3+E3+G3/531',FF='C3+F3+A3/521',GG='B2+F3+G3/521';
const SONGS={
star:{n:'작은 별',by:'프랑스 민요',bpb:4,bpm:80,lv:'첫 곡',key:'C',
 d:'양손이 한 자리에 거의 머물러요. 오른손은 도–솔로 뛸 때만 4번이 솔까지 뻗고, 왼손은 도·파·솔 세 화음을 번갈아 눌러요.',
 rh:['C4/1 C4/1 G4/4 G4/4','A4/5 A4/5 G4/4:4','F4/4 F4/4 E4/3 E4/3','D4/2 D4/2 C4/1:4','G4/5 G4/5 F4/4 F4/4','E4/3 E4/3 D4/2:4','G4/5 G4/5 F4/4 F4/4','E4/3 E4/3 D4/2:4','C4/1 C4/1 G4/4 G4/4','A4/5 A4/5 G4/4:4','F4/4 F4/4 E4/3 E4/3','D4/2 D4/2 C4/1:4'],
 lh:[`${CC}:8`,`${FF}:4 ${CC}:4`,`${FF}:4 ${CC}:4`,`${GG}:4 ${CC}:4`,`${CC}:4 ${FF}:4`,`${CC}:4 ${GG}:4`,`${CC}:4 ${FF}:4`,`${CC}:4 ${GG}:4`,`${CC}:8`,`${FF}:4 ${CC}:4`,`${FF}:4 ${CC}:4`,`${GG}:4 ${CC}:4`]},
joy:{n:'환희의 송가',by:'베토벤',bpb:4,bpm:92,lv:'첫 곡',key:'C',
 d:'오른손은 다섯 손가락 자리(도1 레2 미3 파4 솔5) 그대로예요. 12마디에서 낮은 솔을 1번으로 짚으려고 손이 잠깐 왼쪽으로 가요.',
 rh:['E4/3 E4/3 F4/4 G4/5','G4/5 F4/4 E4/3 D4/2','C4/1 C4/1 D4/2 E4/3','E4/3:3 D4/2:1 D4/2:4','E4/3 E4/3 F4/4 G4/5','G4/5 F4/4 E4/3 D4/2','C4/1 C4/1 D4/2 E4/3','D4/2:3 C4/1:1 C4/1:4','D4/2 D4/2 E4/3 C4/1','D4/2 E4/3:1 F4/4:1 E4/3 C4/1','D4/3 E4/4:1 F4/5:1 E4/4 D4/3','C4/2 D4/3 G3/1:4','E4/3 E4/3 F4/4 G4/5','G4/5 F4/4 E4/3 D4/2','C4/1 C4/1 D4/2 E4/3','D4/2:3 C4/1:1 C4/1:4'],
 lh:[`${CC}:8`,`${GG}:8`,`${CC}:8`,`${CC}:4 ${GG}:4`,`${CC}:8`,`${GG}:8`,`${CC}:8`,`${GG}:4 ${CC}:4`,`${GG}:4 ${CC}:4`,`${GG}:4 ${CC}:4`,`${GG}:8`,`${CC}:4 B2+F3/52:4`,`${CC}:8`,`${GG}:8`,`${CC}:8`,`${GG}:4 ${CC}:4`]},
bday:{n:'생일 축하 노래',by:'힐 자매',bpb:3,bpm:96,lv:'쉬움',key:'C',
 d:'3박자예요. 첫 마디는 세 번째 박에서 시작해요. 6마디에서 솔(1번)–높은 솔(5번) 한 옥타브를 한 번에 벌려요.',
 rh:['r:4 G4/1:1.5 G4/1:.5','A4/2 G4/1 C5/4','B4/3:4 G4/1:1.5 G4/1:.5','A4/2 G4/1 D5/5','C5/4:4 G4/1:1.5 G4/1:.5','G5/5 E5/3 C5/1','B4/2 A4/1 F5/5:1.5 F5/5:.5','E5/4 C5/2 D5/3','C5/2:6'],
 lh:['r:6',`${CC}:6`,`${GG}:6`,`${GG}:6`,`${CC}:6`,`${CC}:6`,`${FF}:6`,`${CC}:4 ${GG}:2`,`${CC}:6`]},
bells:{n:'징글벨 (후렴)',by:'피어폰트',bpb:4,bpm:112,lv:'쉬움',key:'C',
 d:'같은 음을 여러 번 칠 때 손가락을 건반에서 멀리 떼지 말고, 건반이 올라오는 만큼만 따라 올라와요.',
 rh:['E4/3 E4/3 E4/3:4','E4/3 E4/3 E4/3:4','E4/3 G4/5 C4/1:3 D4/2:1','E4/3:8','F4/4 F4/4 F4/4:3 F4/4:1','F4/4 E4/3 E4/3 E4/3:1 E4/3:1','E4/3 D4/2 D4/2 E4/3','D4/2:4 G4/5:4','E4/3 E4/3 E4/3:4','E4/3 E4/3 E4/3:4','E4/3 G4/5 C4/1:3 D4/2:1','E4/3:8','F4/4 F4/4 F4/4:3 F4/4:1','F4/4 E4/3 E4/3 E4/3:1 E4/3:1','G4/5 G4/5 F4/4 D4/2','C4/1:8'],
 lh:[`${CC}:8`,`${CC}:8`,`${CC}:8`,`${CC}:8`,`${FF}:8`,`${CC}:8`,`${GG}:8`,`${GG}:8`,`${CC}:8`,`${CC}:8`,`${CC}:8`,`${CC}:8`,`${FF}:8`,`${CC}:8`,`${GG}:8`,`${CC}:8`]},
minuet:{n:'미뉴에트 G장조 (1–8마디)',by:'페촐트',bpb:3,bpm:92,lv:'중급',key:'G',
 d:'바흐의 곡으로 알려졌던 페촐트의 미뉴에트예요. 7마디 첫 음 파♯에서 2번이 엄지 위로 넘어가요. 왼손 첫 화음은 5·3·1번을 한꺼번에 눌러요.',
 rh:['D5/5 G4/1:1 A4/2:1 B4/3:1 C5/4:1','D5/5 G4/1 G4/1','E5/3 C5/1:1 D5/2:1 E5/3:1 F#5/4:1','G5/5 G4/1 G4/1','C5/4 D5/5:1 C5/4:1 B4/3:1 A4/2:1','B4/3 C5/4:1 B4/3:1 A4/2:1 G4/1:1','F#4/2 G4/3:1 A4/4:1 B4/5:1 G4/3:1','A4/4:6'],
 lh:['G3+B3+D4/531:4 A3/4:2','B3/3:6','C4/2:6','B3/3:6','A3/4:6','G3/5:6','D4/1 B3/2 G3/4','D4/1 D3/5:1 C4/1:1 B3/2:1 A3/3:1']},
elise:{n:'엘리제를 위하여 (앞부분)',by:'베토벤',bpb:1.5,clk:6,bpm:60,lv:'중급',key:'Am',
 d:'미–레♯을 5번과 4번으로 번갈아 쳐요. 왼손 라–미–라가 끝나자마자 오른손 엄지가 이어받아서, 두 손이 한 줄처럼 들리게 해요.',
 rh:['r:2 E5/5:.5 D#5/4:.5','E5/5:.5 D#5/4:.5 E5/5:.5 B4/2:.5 D5/4:.5 C5/3:.5','A4/1:1 r:.5 C4/1:.5 E4/2:.5 A4/4:.5','B4/5:1 r:.5 E4/1:.5 G#4/2:.5 B4/4:.5','C5/5:1 r:.5 E4/1:.5 E5/5:.5 D#5/4:.5','E5/5:.5 D#5/4:.5 E5/5:.5 B4/2:.5 D5/4:.5 C5/3:.5','A4/1:1 r:.5 C4/1:.5 E4/2:.5 A4/4:.5','B4/5:1 r:.5 E4/1:.5 C5/3:.5 B4/2:.5','A4/1:3'],
 lh:['r:3','r:3','A2/5:.5 E3/2:.5 A3/1:.5 r:1.5','E2/5:.5 E3/2:.5 G#3/1:.5 r:1.5','A2/5:.5 E3/2:.5 A3/1:.5 r:1.5','r:3','A2/5:.5 E3/2:.5 A3/1:.5 r:1.5','E2/5:.5 E3/2:.5 G#3/1:.5 r:1.5','A2/5:.5 E3/2:.5 A3/1:.5 r:1.5']}};
const pMidi=n=>{const q=n.match(/^([A-G])(#|b)?(\d)$/);return(+q[3]+1)*12+NAT[LET.indexOf(q[1])]+(q[2]=='#'?1:q[2]=='b'?-1:0)};
/* → {rh:[{t,d,notes:[{m,f}]}],lh:[…],bars,len} (1박 = 12틱) */
function parseSong(id){const s=SONGS[id],bar=s.bpb*12,o={bar,bars:s.rh.length,len:s.rh.length*bar};
 for(const h of['rh','lh']){o[h]=[];s[h].forEach((b,i)=>{let t=i*bar;b.split(/\s+/).forEach(k=>{const[a,l]=k.split(':'),d=(l?+l:2)*6;if(a!='r'){const[ns,fs]=a.split('/');o[h].push({t,d,notes:ns.split('+').map((n,j)=>({m:pMidi(n),f:+fs[j],nm:n}))})}t+=d});if(Math.abs(t-(i+1)*bar)>.01)console.error('마디 길이',id,h,i+1,t)})}return o}
// ---------- 하논: 흰 건반 도수 패턴 ----------
const HANON=[{n:'하논 1번',p:[0,2,3,4,5,4,3,2],d:'4번과 5번 사이를 벌리는 연습이에요. 여섯 건반을 다섯 손가락으로 덮으니 1번과 2번 사이가 한 칸 떨어져요.'},{n:'하논 2번',p:[0,2,5,4,3,4,3,2],d:'3번과 4번을 번갈아 움직여요. 4번이 약하게 들리기 쉬우니 소리 크기를 맞춰요.'},{n:'하논 3번',p:[0,2,5,4,3,2,3,4],d:'2·3·4번이 줄지어 돌아와요. 손등이 흔들리지 않게 해요.'},{n:'하논 4번',p:[0,1,0,2,5,4,3,2],d:'엄지와 2번을 번갈아 친 뒤 5번까지 뻗어요.'},{n:'하논 5번',p:[0,5,4,5,3,4,2,3],d:'5번과 4번, 4번과 3번이 엇갈려요. 약한 손가락을 고르게 하는 연습이에요.'}];
const wM=(b,d)=>b+12*Math.floor(d/7)+NAT[mod(d,7)];
function hanon(i,u){const P=HANON[i].p,o={rh:[],lh:[]},FU={0:1,1:2,2:2,3:3,4:4,5:5};let t=0;
 const grp=(st,dn)=>P.forEach(x=>{const d=st+(dn?-x:x),r=dn?6-FU[x]:FU[x];for(const h of['rh','lh'])o[h].push({t,d:u,notes:[{m:wM(h=='rh'?60:48,d),f:h=='rh'?r:6-r}]});t+=u});
 for(let g=0;g<7;g++)grp(g,false);for(let g=0;g<7;g++)grp(11-g,true);for(const h of['rh','lh'])o[h].push({t,d:u*4,notes:[{m:h=='rh'?60:48,f:h=='rh'?1:5}]});o.len=t+Math.max(u*4,24);o.len=Math.ceil(o.len/48)*48;return o}

return{OPT,mod,isB,ROOTS,rootOf,rpc,rootByPc,spellI,pcName,rLabel,flatKey,TL,TY,STD,scaleHands,cross,XT,QV,PROG,LINEPROGS,chords,voiceAll,chordF,lineFingers,LINES,parseLine,PATS,sw,compEvents,hatEvents,bassEvents,DO,LET,nm,SONGS,parseSong,HANON,hanon};
})();
