/* ===== 연습 탭 악보: 오른손은 높은음자리표, 왼손은 낮은음자리표. 옆으로 넘기며 봐요 ===== */
const SHEET=(()=>{
const S=9,LETS='CDEFGAB',DOS=['도','레','미','파','솔','라','시'],NATS=[0,2,4,5,7,9,11],AC={'𝄫':-2,'♭♭':-2,'♭':-1,'':0,'♯':1,'𝄪':2},SHO=[3,0,4,1,5,2,6];
const LEN=[48,36,24,18,12,9,6,3];
/* 음 이름표(F♯, 파♯)에서 오선 자리와 임시표를 알아내요 */
function spell(m,lab){let l=LETS.indexOf(lab[0]);if(l<0)l=DOS.indexOf(lab[0]);const a=AC[lab.slice(1)]||0;return{step:Math.round((m-a-NATS[l])/12-1)*7+l,l,a}}
const ksOf=n=>{const k=[0,0,0,0,0,0,0];for(let i=0;i<Math.abs(n);i++)n>0?k[SHO[i]]=1:k[SHO[6-i]]=-1;return k};
const unsw=t=>{const r=((t%12)+12)%12;return Math.abs(r-8)<.01?t-2:t};/* 스윙도 8분음표로 적어요 */
/* 한 손의 음들을 마디·박에 맞춰 음표와 쉼표로 나눠요 */
function pieces(evs,bar,len){const o=[],rest=(a,b)=>{while(a<b-.01){const p=a%bar,be=Math.min(b,a-p+bar);if(p<.01&&be-a>=bar-.01){o.push({t:a,d:bar,rest:1,full:1});a=be;continue}
  const r=be-a;let d=p%12>.01?Math.min(r,12-p%12):bar==48&&p%24<.01&&r>=24?24:Math.min(r,12);d=[24,12,6,3].find(x=>x<=d+.01)||d;o.push({t:a,d,rest:1});a+=d}};let c=0;
 evs.forEach((e,i)=>{const a=unsw(e.t),n=evs[i+1];let b=Math.min(unsw(e.t+e.d),n?unsw(n.t):len,len);if(b-a<3)b=a+3;rest(c,a);let t=a,k=0;
  while(t<b-.01){const p=t%bar;let r=Math.min(b,t-p+bar)-t;if(bar==48&&p%12>.01&&p<24&&p+r>24.01)r=24-p;const d=LEN.find(x=>x<=r+.01)||r;o.push({t,d,ns:e.notes,src:e.t,tied:k>0});if(k)o[o.length-2].tie=1;t+=d;k++}c=b});
 rest(c,len);return o}
let el=null,X=[],box=null;
const ln=(x1,y1,x2,y2,w,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--${c||'fg'})" stroke-width="${w}"/>`;
const FC='M-1.05,.1C-1,-.75-.35,-1 .15,-1C1,-1 1.45,-.4 1.4,.45C1.3,1.6 .3,2.35-1.15,2.85';
function draw(host,P,on){el=host;X=[];box=null;el.hidden=!on;if(!on){el.innerHTML='';return}
 const bar=P.bar||48,ksn=P.ks||0,ks=ksOf(ksn),hs=['rh','lh'].filter(h=>P.ev.some(e=>e.h==h)),nb=Math.max(1,Math.ceil(P.len/bar-.01)),len=nb*bar,st={};
 const flags=d=>d<=3?2:d<=9&&d!=8?1:0,dot=d=>d==9||d==18||d==36;
 hs.forEach(h=>{const sh=h=='lh'?12:0,L=pieces(P.ev.filter(e=>e.h==h),bar,len);let cb=-1,mem={};
  L.forEach(p=>{const b=Math.floor(p.t/bar+.001);if(b!=cb){cb=b;mem={}}if(p.rest)return;
   p.n=p.ns.map(n=>{const s=spell(n.m,P.labels[n.m]);return{m:n.m,f:n.f,y:s.step+sh,step:s.step,l:s.l,a:s.a}}).sort((a,b)=>a.y-b.y);
   p.n.forEach(n=>{const cur=n.step in mem?mem[n.step]:ks[n.l];if(p.tied){n.acc=null;mem[n.step]=n.a}else if(n.a!=cur){n.acc=n.a;mem[n.step]=n.a}else n.acc=null});
   let last=-9,c=0;p.n.slice().reverse().forEach(n=>{if(n.acc==null)return;c=last-n.y<6&&last>0?c+1:0;last=n.y;n.ao=c});p.aw=p.n.reduce((w,n)=>n.acc==null?w:Math.max(w,1.1+n.ao),0);p.cl=p.n.some((n,i)=>i&&n.y-p.n[i-1].y==1);if(p.cl)p.aw+=1.2;
   p.up=p.n[0].y+p.n[p.n.length-1].y<68});st[h]=L});
 /* 가로 자리: 두 손의 같은 때를 한 줄에 맞춰요 */
 const col=new Map();hs.forEach(h=>st[h].forEach(p=>{const c=col.get(p.t)||{t:p.t,aw:0};c.aw=Math.max(c.aw,p.aw||0);if(!p.rest&&!p.tied)c.src=p.src;col.set(p.t,c)}));
 const T=[...col.values()].sort((a,b)=>a.t-b.t);let x=30;const bars=[];T.forEach((c,i)=>{if(c.t%bar<.01){if(i)x+=6;bars.push(x);x+=13}x+=c.aw*S;c.x=x;const n=T[i+1];x+=Math.max(27,9+7.2*Math.sqrt((n?n.t:len)-c.t))});
 const xe=x+6;const idx=new Map(P.steps.map((s,i)=>[s.t,i]));T.forEach(c=>{if(c.src!=null&&idx.has(c.src)&&Math.abs(unsw(c.src)-c.t)<.01)X[idx.get(c.src)]=c.x});
 /* 세로 자리는 가장 높은 음과 낮은 음에 맞춰요 */
 let g='',top=1e9,bot=-1e9;const lim=(a,b)=>{top=Math.min(top,a);bot=Math.max(bot,b)};
 const mx=h=>Math.max(38,...st[h].filter(p=>!p.rest).map(p=>p.n[p.n.length-1].y)),mn=h=>Math.min(30,...st[h].filter(p=>!p.rest).map(p=>p.n[0].y));
 const sy={};sy[hs[0]]=0;if(hs[1])sy.lh=4*S+Math.max(5.5*S,(30-mn('rh')+mx('lh')-38)*S/2+4.5*S);
 hs.forEach(h=>{const y0=sy[h],yS=s=>y0+(38-s)*S/2,L=st[h];lim(y0-S,y0+(h=='rh'?6.5:5)*S);let q='';
  /* 꼬리 묶기: 한 박씩, 8분음표만 있으면 두 박씩 */
  const G={};L.forEach(p=>{if(p.rest||!flags(p.d))return;const b=Math.floor(p.t/bar+.001),r=p.t-b*bar;let u=bar==18?18:12;if(bar==48){const h2=b*bar+Math.floor(r/24)*24;if(!L.some(z=>z.t>=h2-.01&&z.t<h2+23.9&&(z.d<6||z.rest)))u=24}const k=b+'|'+u+'|'+Math.floor(r/u);(G[k]=G[k]||[]).push(p)});
  const runs=[];Object.values(G).forEach(a=>{let r=[];a.forEach((p,i)=>{if(i&&Math.abs(a[i-1].t+a[i-1].d-p.t)>.01){runs.push(r);r=[]}r.push(p)});runs.push(r)});
  runs.forEach(a=>{if(a.length>1){const v=a.reduce((s,p)=>s+p.n[0].y+p.n[p.n.length-1].y,0)/a.length<68;a.forEach(p=>p.up=v)}});
  L.forEach(p=>{p.x=col.get(p.t).x;if(p.rest){q+=restG({x:p.full?(p.x+(T.filter(c=>c.t<p.t+bar-.01).pop().x))/2:p.x,dur:p.full?48:p.d,k:0},y0,S);return}
   const c=p.x,i=idx.get(p.src);let s='';const lo=p.n[0].y,hi=p.n[p.n.length-1].y,ho=p.d>=24;
   for(let l=40;l<=hi;l+=2)s+=ln(c-1.15*S,yS(l),c+1.15*S,yS(l),1.1);for(let l=28;l>=lo;l-=2)s+=ln(c-1.15*S,yS(l),c+1.15*S,yS(l),1.1);
   let sd=0;const dots=new Set(),N=p.up?p.n:p.n.slice().reverse();N.forEach((n,j)=>{sd=j&&Math.abs(n.y-N[j-1].y)==1?!sd:0;const nx=c+(sd?(p.up?1.2:-1.2)*S:0),y=yS(n.y);
    s+=`<ellipse class="${ho?'so':'sn'}" cx="${nx}" cy="${y}" rx="${.63*S}" ry="${.45*S}" transform="rotate(-20 ${nx} ${y})"/>`;if(n.acc!=null)s+=acG(c-(1.75+n.ao+(p.cl&&!p.up?1.2:0))*S,y,n.acc,S);const dy=n.y%2==0?y-S/2:y;if(dot(p.d)&&!dots.has(dy)&&dots.add(dy))s+=`<circle cx="${c+(p.cl&&p.up?2.4:1.2)*S}" cy="${dy}" r="${.17*S}" fill="var(--fg)"/>`});
   p.g=s;p.i=i});
  const beam=new Set();runs.forEach(a=>{if(a.length<2)return;a.forEach(p=>beam.add(p));
   const up=a[0].up,sg=up?-1:1;a.forEach(p=>{p.sx=p.x+(up?.58:-.58)*S;p.far=yS(up?p.n[0].y:p.n[p.n.length-1].y);p.near=yS(up?p.n[p.n.length-1].y:p.n[0].y)});
   const A=a[0],Z=a[a.length-1];let sl=(Z.near-A.near)/(Z.sx-A.sx);sl=Math.max(-.1,Math.min(.1,sl));let b0=A.near+sg*3.3*S;const need=a.map(p=>(p.near+sg*2.7*S)-(b0+sl*(p.sx-A.sx)));b0+=up?Math.min(0,...need):Math.max(0,...need);
   const B=x=>b0+sl*(x-A.sx),t=.48*S*-sg,poly=(a1,b1,o)=>`<polygon points="${a1},${B(a1)+o} ${b1},${B(b1)+o} ${b1},${B(b1)+o+t} ${a1},${B(a1)+o+t}" fill="var(--fg)"/>`;q+=poly(A.sx-.6,Z.sx+.6,0);
   a.forEach((p,i)=>{p.end=B(p.sx);q+=ln(p.sx,p.far,p.sx,p.end,1.2);if(p.d>3)return;const n=a[i+1],v=a[i-1],o=-sg*.78*S;if(n&&n.d<=3)q+=poly(p.sx,n.sx,o);else if(!(v&&v.d<=3))q+=n?poly(p.sx,p.sx+S,o):poly(p.sx-S,p.sx,o)})});
  L.forEach(p=>{if(p.rest)return;const hiY=yS(p.n[p.n.length-1].y),loY=yS(p.n[0].y);
   if(!beam.has(p)&&p.d<48){const mid=yS(34);p.sx=p.x+(p.up?.58:-.58)*S;p.end=p.up?Math.min(hiY-3.4*S,mid):Math.max(loY+3.4*S,mid);q+=ln(p.sx,p.up?loY:hiY,p.sx,p.end,1.2)+flagG(p.sx,p.end,flags(p.d),p.up,S)}
   const e=p.end==null?hiY:p.end,t0=Math.min(hiY-.5*S,e,y0),b0=Math.max(loY+.5*S,p.end==null?loY:p.end,y0+4*S);lim(t0,b0);
   if(!p.tied){const f=h=='rh'?p.n.slice().reverse():p.n.slice().reverse(),n=f.length,fy=h=='rh'?t0-S-(n-1)*1.45*S:b0+1.15*S;f.forEach((z,j)=>{if(z.f)p.g+=`<text class="sf ${h}" x="${p.x}" y="${fy+j*1.45*S}">${z.f}</text>`});lim(fy-S,fy+(n-1)*1.45*S+S)}
   q+=`<g class="sc" data-i="${p.i}">${p.g}</g>`;
   if(p.tie){const n=L[L.indexOf(p)+1];const x2=n&&n.x||xe;p.n.forEach((z,j)=>{const dn=p.n.length>1?j<p.n.length/2:p.up,d=(dn?1:-1)*S,y=yS(z.y)+d*.7;q+=`<path d="M${p.x+.6*S} ${y}Q${(p.x+x2)/2} ${y+d*.9} ${x2-.6*S} ${y}" fill="none" stroke="var(--fg)" stroke-width="1.3"/>`})}});
  g+=q});
 top-=11;const H=Math.ceil(bot-top+6),y1=0,y2=sy[hs[hs.length-1]]+4*S,W=Math.ceil(xe+6);
 const staff=w=>hs.map(h=>[0,1,2,3,4].map(i=>ln(0,sy[h]+i*S,w,sy[h]+i*S,1,'mut')).join('')).join('');
 let b='';bars.forEach((x0,i)=>{if(i)b+=ln(x0,y1,x0,y2,1);b+=`<text class="sb" x="${x0}" y="${top+4}">${i+1+(P.bar0||0)}</text>`});b+=ln(xe-1,y1,xe-1,y2,1)+`<rect x="${xe+2}" y="${y1}" width="3.4" height="${y2-y1}" fill="var(--fg)"/>`;
 const ts=bar==36?[3,4]:bar==18?[3,8]:[4,4],num=(y,n)=>`<text class="st" x="14" y="${y}" font-size="${2.4*S}">${n}</text>`;b+=hs.map(h=>num(sy[h]+S,ts[0])+num(sy[h]+3*S,ts[1])).join('');
 const hit=P.steps.map((s,i)=>X[i]==null?'':`<rect class="sh" data-i="${i}" x="${X[i]-14}" y="${top}" width="28" height="${H}" rx="6"/>`).join('');
 const kx=5.1*S,HW=Math.ceil(kx+Math.abs(ksn)*S+(ksn?S*.6:0)),kp=ksn>0?KSP_S:KSP_F,clef=h=>h=='rh'?`<g transform="translate(17 ${sy[h]+3*S}) scale(${S})"><path d="${CLEF}" fill="none" stroke="var(--fg)" stroke-width=".3" stroke-linecap="round"/><circle cx="-.28" cy="2.78" r=".33" fill="var(--fg)"/></g>`:`<g transform="translate(17 ${sy[h]+S}) scale(${S})"><path d="${FC}" fill="none" stroke="var(--fg)" stroke-width=".32" stroke-linecap="round"/><circle cx="-.72" cy=".1" r=".42" fill="var(--fg)"/><circle cx="1.95" cy="-.5" r=".2" fill="var(--fg)"/><circle cx="1.95" cy=".5" r=".2" fill="var(--fg)"/></g>`;
 const keys=hs.map(h=>[...Array(Math.abs(ksn))].map((_,i)=>acG(kx+i*S,sy[h]+(38-kp[i]+(h=='lh'?2:0))*S/2,ksn>0?1:-1,S)).join('')).join('');
 const svg=(w,c,k)=>`<svg class="${k}" viewBox="0 ${top-2} ${w} ${H}" width="${w}" height="${H}">${c}</svg>`;
 el.innerHTML=svg(HW,staff(HW)+(hs[1]?ln(1,y1,1,y2,2):'')+hs.map(clef).join('')+keys,'shd')+`<div class="shs">${svg(W,hit+staff(xe+5)+b+g,'shm')}</div>`;box=el.querySelector('.shs')}
/* 지금 음 표시. 화면 오른쪽 끝에 가까워지면 한 번에 넘겨서 다음 음을 미리 읽을 수 있어요 */
function mark(i,fast){if(!box)return;el.querySelectorAll('.cur').forEach(e=>e.classList.remove('cur'));el.querySelectorAll(`[data-i="${i}"]`).forEach(e=>e.classList.add('cur'));const x=X[i];if(x==null)return;const w=box.clientWidth,l=box.scrollLeft;
 if(x<l+20||x>l+w*.72)box.scrollTo({left:i?Math.max(0,x-w*.18):0,behavior:fast?'auto':'smooth'})}
return{draw,mark,spell,pieces}})();
