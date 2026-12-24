/* 저장 키 앞에 pn.을 붙여 다른 앱과 섞이지 않게 해요 */
const LSX={getItem:k=>localStorage.getItem('pn.'+k),setItem:(k,v)=>localStorage.setItem('pn.'+k,v),removeItem:k=>localStorage.removeItem('pn.'+k)};
/* 계정 동기화: 설정이 바뀐 시각을 적어 두고, 다른 기기에서 받아 둔 설정은 앱을 열 때 먼저 적용해요 */
let csTouched=false;['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{csTouched=true},{capture:true,once:true}));
const CSK=['metro3','earStat','earMode','sgx','cin','ckv'],csSetRaw=LSX.setItem,csMeta=()=>{try{return JSON.parse(LSX.getItem('csMeta')||'{}')||{}}catch(e){return{}}};
const LS=Object.assign({},LSX,{setItem(k,v){if(!CSK.includes(k))return LSX.setItem(k,v);const old=LSX.getItem(k);LSX.setItem(k,v);
 if(old!==String(v)&&(old!==null||csTouched))try{const m=csMeta();m[k]=Date.now();LSX.setItem('csMeta',JSON.stringify(m));if(typeof csDirty=='function')csDirty(k)}catch(e){}}});
try{const P=JSON.parse(LSX.getItem('csPend')||'null');if(P&&typeof P=='object'){const m=csMeta();for(const k in P){const x=P[k];if(!CSK.includes(k)||!x||typeof x.v!='string'||(+m[k]||0)>=x.at)continue;LSX.setItem(k,x.v);m[k]=x.at}LSX.setItem('csMeta',JSON.stringify(m));LSX.removeItem('csPend')}}catch(e){}
const inClaude=()=>{try{return !!(window.claude&&window.claude.use)}catch(e){return false}};
const N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let AC,SIL;
function silentUrl(){const n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);return 'data:audio/wav;base64,'+btoa(String.fromCharCode(...b))}
const ac=()=>{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();try{navigator.audioSession.type='playback'}catch(e){}try{SIL=new Audio(silentUrl());SIL.loop=true;SIL.play().catch(()=>{})}catch(e){}try{const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.05)}catch(e){}}if(AC.state!=='running')AC.resume();return AC};
let NB;const nbuf=()=>{if(!NB){const c=ac();NB=c.createBuffer(1,c.sampleRate/2,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB};
let CK=1;try{const v=parseFloat(LS.getItem('ckv'));if(v>=0&&v<=2)CK=v}catch(e){}
function ctone(f,t,d,ty,v,out){if(CK>.001)tone(f,t,d,ty,Math.min(1,v*CK),out)}
function tone(f,t,d,ty,v,out){const c=ac(),o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out||c.destination);o.start(t);o.stop(t+d)}
/* ===== 가상 샘플 엔진: 물리 모델로 미리 렌더링한 악기 소리 ===== */
const SMP={pn:null,dr:null,busy:false,off:false,ks:{},K:{pn:8.5,bs:.66,g:3},KD:{kick:.53,kickS:.25,snare:.46,btap:.38,hatC:1.16,hatO:.68,chick:1,sw:.9,crash:.5}};
const SR0=44100;
const nap=()=>new Promise(r=>setTimeout(r,0));
const RR=(a,b)=>a+Math.random()*(b-a);
function offNoise(c,len){const b=c.createBuffer(1,Math.max(1,Math.ceil(c.sampleRate*len)),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function normPeak(b,pk){const d=b.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){const a=d[i]<0?-d[i]:d[i];if(a>p)p=a}if(p>0){const k=pk/p;for(let i=0;i<d.length;i++)d[i]*=k}return b}
function normRms(b,target,win){const d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*win));let s=0;for(let i=0;i<n;i++)s+=d[i]*d[i];const r=Math.sqrt(s/n);if(r>0){const k=target/r;for(let i=0;i<d.length;i++)d[i]*=k}return b}
function rendOff(len,draw){const c=new OfflineAudioContext(1,Math.ceil(len*SR0),SR0);draw(c,c.destination,len);return c.startRendering()}

/* --- 피아노: 3현(디튠), 인하모닉 배음, 해머 위치 콤필터, 2단 감쇠(프롬프트+애프터사운드), 해머 노이즈 --- */
const PN_N=[];for(let m=33;m<=96;m+=3)PN_N.push(m);
const PNT={fc:900,fm:2.2,ro:3,hd:60,as:.14,hn:.09,lp0:700,lp1:3600};
const pnLen=m=>m<48?4.5:m<64?3.6:m<80?2.6:1.8;
function pnDraw(c,out,m,len){const f=440*Math.pow(2,(m-69)/12),B=.00011*Math.pow(2,(m-45)/15),nS=m<40?1:m<52?2:3,det=[0,.75,-.6],sp=1/7.7,bus=c.createGain();bus.connect(out);
 for(let h=1;h<=40;h++){const fh=f*h*Math.sqrt(1+B*h*h);if(fh>11000)break;
  const fc=Math.max(PNT.fc,f*PNT.fm),a=Math.abs(Math.sin(Math.PI*h*sp))/Math.pow(h,.8)*Math.min(1,fh/110)/Math.sqrt(1+Math.pow(fh/fc,PNT.ro));if(a<.002)continue;
  const r1=3+22*(1-Math.exp(-Math.max(0,fh-150)/180))+(fh>1200?(fh-1200)/PNT.hd:0),t1=8.686/r1,t2=t1*3.4;
  for(let k=0;k<nS;k++){const o=c.createOscillator(),g=c.createGain(),st=Math.random()*.0012,amp=a/nS;
   o.frequency.value=fh*Math.pow(2,det[k]*(1+h*.015)/1200);
   g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(amp,st+.002);g.gain.setTargetAtTime(amp*PNT.as,st+.002,t1);g.gain.setTargetAtTime(0,st+.002+2.5*t1,t2);
   o.connect(g);g.connect(bus);o.start(st);o.stop(len)}}
 const n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();n.buffer=offNoise(c,.15);bp.type='bandpass';bp.frequency.value=Math.min(2400,f*2+300);bp.Q.value=.7;
 ng.gain.setValueAtTime(0,0);ng.gain.linearRampToValueAtTime(PNT.hn,.0015);ng.gain.setTargetAtTime(0,.0015,.01);n.connect(bp);bp.connect(ng);ng.connect(bus);n.start(0);
 if(m<76){const o=c.createOscillator(),g=c.createGain();o.frequency.value=82;g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.05,.003);g.gain.setTargetAtTime(0,.003,.03);o.connect(g);g.connect(bus);o.start(0);o.stop(.3)}}
function pnPick(m){let best=PN_N[0];for(const s of PN_N)if(Math.abs(s-m)<Math.abs(best-m))best=s;return best}
function pianoS(m,t,d,v,sh){const sm=pnPick(m),c=ac(),src=c.createBufferSource(),lp=c.createBiquadFilter(),g=c.createGain();
 src.buffer=SMP.pn[sm];src.playbackRate.value=Math.pow(2,(m-sm)/12);
 const vel=Math.max(.15,Math.min(1,v/.11));lp.type='lowpass';lp.frequency.value=PNT.lp0+PNT.lp1*vel*vel;lp.Q.value=.4;
 const L=sh?Math.max(.18,d*1.1):Math.max(.5,d),a=v*SMP.K.pn;
 g.gain.setValueAtTime(a,t);g.gain.setValueAtTime(a,t+Math.max(.04,L-.18));g.gain.linearRampToValueAtTime(.0001,t+L);
 src.connect(lp);lp.connect(g);g.connect(D('pn'));src.start(t);src.stop(t+L+.05)}

/* --- 현 모델 (Karplus-Strong 확장형): 콘트라베이스 / 일렉 베이스 / 기타 --- */
function ksNote(m,kind){const cx=AC||ac(),sr=cx.sampleRate,key=kind+m+'@'+sr;if(SMP.ks[key])return SMP.ks[key];
 const f=440*Math.pow(2,(m-69)/12),P=sr/f,
  pr=kind=='ub'?{a:.8,T:Math.max(3,6-(m-28)/15),p:.3,ns:.12,sm:3,len:3.6}:kind=='eb'?{a:.6,T:7,p:.17,ns:.06,sm:1,len:3.6}:{a:.42,T:1.8+Math.max(0,76-m)/14,p:.13,ns:.12,sm:1,len:2.8};
 const w0=2*Math.PI*f/sr,tgt=Math.pow(10,-3/(pr.T*f));let a=pr.a,Hm=0;
 for(let it=0;it<30;it++){Hm=(1-a)/Math.sqrt(1-2*a*Math.cos(w0)+a*a);if(Hm>=tgt*1.0002||a<.03)break;a*=.85}
 const lpPh=Math.atan2(a*Math.sin(w0),1-a*Math.cos(w0))/w0,Dl=P-lpPh;let N=Math.floor(Dl-.5);if(N<2)N=2;
 const dd=Dl-N,C=(1-dd)/(1+dd),g=Math.min(.99995,tgt/Hm),n=Math.floor(sr*pr.len),y=new Float32Array(n);
 const ex=new Float32Array(N),pw=Math.max(1,Math.min(N-1,Math.round(pr.p*N)));for(let i=0;i<N;i++)ex[i]=(i<pw?1:-pw/(N-pw))+(Math.random()*2-1)*pr.ns;
 for(let s=0;s<pr.sm;s++){let pv=ex[N-1];for(let i=0;i<N;i++){const cu=ex[i];ex[i]=(cu+pv)*.5;pv=cu}}
 let mean=0;for(let i=0;i<N;i++)mean+=ex[i];mean/=N;for(let i=0;i<N;i++)ex[i]-=mean;
 const ring=new Float32Array(N);let ix=0,lp=0,ax=0,ay=0,pk=0;
 for(let i=0;i<n;i++){const o=ring[ix];lp=(1-a)*o+a*lp;const ap=C*lp+ax-C*ay;ax=lp;ay=ap;const v=g*ap+(i<N?ex[i]:0);ring[ix]=v;ix=ix+1==N?0:ix+1;y[i]=v;const av=v<0?-v:v;if(av>pk)pk=av}
 const fo=Math.floor(sr*.04);for(let i=0;i<fo;i++)y[n-1-i]*=i/fo;
 const b=cx.createBuffer(1,n,sr),o2=b.getChannelData(0),k=pk>0?.9/pk:1;for(let i=0;i<n;i++)o2[i]=y[i]*k;SMP.ks[key]=b;return b}
function bassS(m,t,d,v){const kind=INST.bs=='eb'?'eb':'ub',ub=kind=='ub',b=ksNote(m,kind),c=ac(),src=c.createBufferSource(),hp=c.createBiquadFilter(),pk=c.createBiquadFilter(),lp=c.createBiquadFilter(),g=c.createGain();
 src.buffer=b;hp.type='highpass';hp.frequency.value=ub?45:35;hp.Q.value=.7;pk.type='peaking';pk.frequency.value=ub?170:110;pk.Q.value=1.1;pk.gain.value=ub?4:2.5;lp.type='lowpass';lp.frequency.value=ub?2300:3800;
 const L=Math.max(.2,d),a=v*SMP.K.bs*(ub?1:.8);g.gain.setValueAtTime(a,t);g.gain.setValueAtTime(a,t+Math.max(.03,L-.09));g.gain.linearRampToValueAtTime(.0001,t+L);
 src.connect(hp);hp.connect(pk);pk.connect(lp);lp.connect(g);g.connect(D('bs'));src.start(t);src.stop(t+L+.05)}

/* --- 드럼: 금속성 하이햇(비정수배 사각파 묶음), 스네어 몸통+와이어, 브러시 결(그레인) --- */
function metal(c,dst,mult){const g=c.createGain();g.gain.value=.16;[205.3,304.4,369.6,522.7,540,800].forEach(f=>{const o=c.createOscillator();o.type='square';o.frequency.value=f*mult*(1+(Math.random()-.5)*.012);o.connect(g);o.start(0)});g.connect(dst);return g}
function nz(c,len,dst,type,f,q){const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=offNoise(c,len);fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;s.connect(fl);fl.connect(g);g.connect(dst);s.start(0);return g}
function envG(g,peak,att,tau){g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(peak,att);g.gain.setTargetAtTime(0,att,tau)}
function sine(c,dst,f0,f1,tf,peak,att,tau){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f0,0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,tf);o.connect(g);g.connect(dst);envG(g,peak,att,tau);o.start(0);return o}
function metalHat(c,o,tau,ntau){const bp=c.createBiquadFilter(),hp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=RR(9500,10500);bp.Q.value=.9;hp.type='highpass';hp.frequency.value=7000;metal(c,bp,RR(1.5,1.6));bp.connect(hp);hp.connect(g);g.connect(o);envG(g,1,.001,tau);envG(nz(c,1.2,o,'highpass',8000),.3,.001,ntau)}
function swish(c,o,len,f0,f1){const s=c.createBufferSource(),gm=c.createGain(),bp=c.createBiquadFilter(),lp=c.createBiquadFilter(),g=c.createGain(),am=c.createBufferSource(),aml=c.createBiquadFilter(),amg=c.createGain();
 s.buffer=offNoise(c,len);am.buffer=offNoise(c,len);aml.type='lowpass';aml.frequency.value=250;amg.gain.value=3.5;am.connect(aml);aml.connect(amg);amg.connect(gm.gain);gm.gain.value=.55;
 bp.type='bandpass';bp.Q.value=.5;bp.frequency.setValueAtTime(f0,0);bp.frequency.linearRampToValueAtTime(f1,len);lp.type='lowpass';lp.frequency.value=9000;
 s.connect(gm);gm.connect(bp);bp.connect(lp);lp.connect(g);g.connect(o);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(1,len*.32);g.gain.linearRampToValueAtTime(.7,len*.7);g.gain.linearRampToValueAtTime(0,len);s.start(0);am.start(0)}
const DRV={
 kick:(c,o)=>{sine(c,o,RR(150,170),RR(50,56),.045,1,.002,.11);envG(nz(c,.05,o,'highpass',1800),.45,.0005,.004);sine(c,o,RR(2600,3000),0,0,.12,.0005,.004)},
 kickS:(c,o)=>{sine(c,o,RR(100,115),RR(56,60),.05,1,.004,.09);envG(nz(c,.06,o,'lowpass',900),.12,.002,.01)},
 snare:(c,o)=>{sine(c,o,RR(190,200),182,.02,.7,.0015,.05);sine(c,o,RR(345,352),331,.02,.35,.0015,.035);envG(nz(c,.5,o,'bandpass',RR(3900,4500),.45),.9,.002,.075);envG(nz(c,.08,o,'highpass',6500),.45,.0005,.01)},
 btap:(c,o)=>{envG(nz(c,.35,o,'bandpass',RR(2600,3200),.5),.9,.004,.06);sine(c,o,RR(190,205),0,0,.28,.003,.045)},
 hatC:(c,o)=>metalHat(c,o,RR(.014,.019),.014),
 hatO:(c,o)=>metalHat(c,o,RR(.15,.18),.14),
 chick:(c,o)=>{const bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=RR(6000,7000);bp.Q.value=1;metal(c,bp,RR(1.2,1.3));bp.connect(g);g.connect(o);envG(g,.55,.002,.02);envG(nz(c,.2,o,'bandpass',RR(3400,3900),.9),.85,.002,.028);sine(c,o,120,0,0,.3,.002,.02)},
 swishU:(c,o,len)=>swish(c,o,len,1700,3600),
 swishD:(c,o,len)=>swish(c,o,len,3600,1700),
 crash:(c,o)=>{const bp=c.createBiquadFilter(),hp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=7000;bp.Q.value=.5;hp.type='highpass';hp.frequency.value=3500;metal(c,bp,RR(3,3.2));bp.connect(hp);hp.connect(g);g.connect(o);envG(g,1,.002,.55);envG(nz(c,2.4,o,'highpass',5000),.5,.002,.5)}};
const DRL={kick:.6,kickS:.5,snare:.5,btap:.4,hatC:.25,hatO:1.2,chick:.3,swishU:.72,swishD:.72,crash:2.4};
function playD(k,t,v,o){o=o||{};const vs=SMP.dr[k],b=vs[Math.floor(Math.random()*vs.length)],c=ac(),s=c.createBufferSource(),g=c.createGain(),rate=(o.rate||1)*(1+(Math.random()-.5)*.03),L=o.len||b.duration/rate;
 s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(v,t);if(o.len){g.gain.setValueAtTime(v,t+Math.max(.01,L-.05));g.gain.linearRampToValueAtTime(.0001,t+L)}s.connect(g);g.connect(D('dr'));s.start(t);s.stop(t+L+.05)}
async function drumBank(){const out={};for(const k in DRV){out[k]=[];for(let i=0;i<4;i++){const b=await rendOff(DRL[k],(c,o,len)=>DRV[k](c,o,len));normPeak(b,.9);out[k].push(b)}await nap()}return out}
async function pianoBank(){const out={};for(const m of PN_N){const L=pnLen(m),b=await rendOff(L,(c,o)=>pnDraw(c,o,m,L));normRms(b,.1,.4);out[m]=b;await nap()}return out}
async function prepSamples(){if(SMP.busy||(SMP.pn&&SMP.dr))return;SMP.busy=true;try{if(!SMP.dr)SMP.dr=await drumBank();if(!SMP.pn)SMP.pn=await pianoBank()}catch(e){console.warn('sample prep',e)}SMP.busy=false}
setTimeout(()=>{try{prepSamples()}catch(e){}},700);

function hit(t,d,v,f){if(SMP.dr&&!SMP.off&&f>=4500){const k=d>=.5?'crash':d>=.09?'hatO':'hatC';playD(k,t,v*SMP.KD[k]*(INST.dr=='br'?.6:1),k=='hatO'?{len:Math.max(.12,d*1.8)}:null);return}if(INST.dr=='br'){v*=.7;d*=1.5;f=Math.min(f,4500)}const c=ac(),s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf();h.type='highpass';h.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(h);h.connect(g);g.connect(D('dr'));s.start(t);s.stop(t+d)}
function kick(t,v){if(SMP.dr&&!SMP.off){playD(INST.dr=='br'?'kickS':'kick',t,(v||1)*SMP.KD[INST.dr=='br'?'kickS':'kick']);return}if(INST.dr=='br')v=(v||1)*.4;const c=ac(),o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.9*(v||1),t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(D('dr'));o.start(t);o.stop(t+.22)}
function Transport(bpm,cb,dv){let id,nx,b;return{on:false,start(dl){const c=ac();b=0;nx=c.currentTime+.1+(dl||0);const f=()=>{while(nx<c.currentTime+.15){cb(b,nx);nx+=60/bpm()/(typeof dv=='function'?dv():dv||1);b++}};f();id=setInterval(f,25);this.on=true},stop(){clearInterval(id);this.on=false}}}
const later=(t,f)=>setTimeout(f,Math.max(0,(t-AC.currentTime)*1000));

/* 연습 시작 전 3카운트: "원·투·쓰리"를 박자에 맞춰 들려주고 다음 박에 시작해요 */
var CIN=(()=>{try{return LS.getItem('cin')!=='0'}catch(e){return true}})(),CI=null;
function ciCancel(){if(!CI)return;CI.tm.forEach(clearTimeout);if(CI.el)CI.el.remove();CI=null}
function countIn(bpm,out){ciCancel();const c=ac(),bp=60/bpm,t0=c.currentTime+.15,o={tm:[],el:document.createElement('div')};
 o.el.className='cin';o.el.setAttribute('role','status');o.el.innerHTML='<b>·</b><small>준비</small>';document.body.appendChild(o.el);
 for(let i=0;i<3;i++){const t=t0+i*bp;ctone(i?1100:1500,t,.05,'square',.11,out);try{mVoice(String(i+1),t,0)}catch(e){}
  o.tm.push(later(t,()=>{o.el.innerHTML=`<b>${i+1}</b><small>${i<2?'준비':'시작!'}</small>`;o.el.classList.remove('pop');void o.el.offsetWidth;o.el.classList.add('pop')}))}
 o.tm.push(later(t0+3*bp,ciCancel));CI=o;return t0+3*bp}
const ciDelay=(bpm,out,def)=>CIN?Math.max(0,countIn(bpm,out)-ac().currentTime-.1):def;
document.addEventListener('change',e=>{const k=e.target.closest&&e.target.closest('.cinck');if(!k)return;CIN=k.checked;try{LS.setItem('cin',CIN?'1':'0')}catch(x){}document.querySelectorAll('.cinck').forEach(x=>x.checked=CIN)});
document.querySelectorAll('.cinck').forEach(x=>x.checked=CIN);

/* 연습: 메트로놈 + 기록 */
let bpm=80,beats=4,tsD=4,sub=1,t0=0,taps=[];
const TSO=[[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[3,8],[5,8],[6,8],[7,8],[9,8],[12,8]];
const SUBP=[{n:1,h:[1],l:'4분음표'},{n:2,h:[1,1],l:'8분음표'},{n:3,h:[1,1,1],l:'셋잇단'},{n:3,h:[1,0,1],l:'셔플'},{n:4,h:[1,1,1,1],l:'16분음표'},{n:4,h:[1,0,0,1],l:'점8분+16분'}];
let subP=SUBP[0];
const grpAcc=()=>tsD==8?({5:[0,3],6:[0,3],7:[0,2,4],9:[0,3,6],12:[0,3,6,9]})[beats]||[0]:[0];
function noteSVG(p){const n=p.n,xs=n==1?[34]:Array.from({length:n},(_,i)=>12+i*(42/(n-1))),top=12,base=35;let g='';
 xs.forEach((x,i)=>{g+=`<rect x="${x.toFixed(1)}" y="${top}" width="1.7" height="${base-top}"/>`;if(p.h[i])g+=`<ellipse cx="${(x-3.6).toFixed(1)}" cy="${base}" rx="4.9" ry="3.5" transform="rotate(-24 ${(x-3.6).toFixed(1)} ${base})"/>`});
 if(n>1){const w=xs[n-1]-xs[0]+1.7;g+=`<rect x="${xs[0].toFixed(1)}" y="${top}" width="${w.toFixed(1)}" height="4.2"/>`;if(n==4)g+=`<rect x="${xs[0].toFixed(1)}" y="${top+7}" width="${w.toFixed(1)}" height="4.2"/>`}
 if(n==3){const m=(xs[0]+xs[2]+1.7)/2;g+=`<path d="M${xs[0]} 9V5H${(m-4).toFixed(1)}M${(m+4).toFixed(1)} 5H${(xs[2]+1.7).toFixed(1)}V9" fill="none" stroke="currentColor" stroke-width="1"/><text x="${m.toFixed(1)}" y="8.5" font-size="9.5" font-style="italic" font-weight="700" font-family="Georgia,serif" text-anchor="middle">3</text>`}
 return `<svg viewBox="0 0 64 44" fill="currentColor">${g}</svg>`}
function tsSVG(n,d){const f='font-weight="700" font-family="Georgia,\'Times New Roman\',serif" text-anchor="middle" fill="currentColor"';return `<svg viewBox="0 0 32 44"><text x="16" y="19" font-size="20" ${f}>${n}</text><text x="16" y="40" font-size="20" ${f}>${d}</text></svg>`}
let popFor=null;
function popClose(){$('#pop').hidden=true;popFor=null}
function popOpen(kind,btn){if(popFor==kind){popClose();return}popFor=kind;const g=$('#popg');
 if(kind=='ts'){g.className='popg ts';g.innerHTML=TSO.map(([n,d],i)=>`<button data-i="${i}" class="${n==beats&&d==tsD?'on':''}" aria-label="${n}/${d}">${tsSVG(n,d)}</button>`).join('')}
 else{g.className='popg sd';g.innerHTML=SUBP.map((q,i)=>`<button data-i="${i}" class="${q===subP?'on':''}" aria-label="${q.l}">${noteSVG(q)}</button>`).join('')}
 const pop=$('#pop'),sec=$('#tempo');pop.hidden=false;const sr=sec.getBoundingClientRect(),br=btn.getBoundingClientRect();
 pop.style.top=(br.top-sr.top-pop.offsetHeight-12)+'px';$('#parr').style.left=(br.left+br.width/2-sr.left-pop.offsetLeft-8)+'px'}
function chipIcons(){$('#ts').innerHTML=tsSVG(beats,tsD);$('#sd').innerHTML=noteSVG(subP)}
const TMK=[[40,'Grave'],[55,'Largo'],[62,'Larghetto'],[69,'Adagio'],[84,'Andante moderato'],[98,'Andante'],[112,'Moderato'],[120,'Allegretto'],[144,'Allegro'],[168,'Vivace'],[200,'Presto'],[999,'Prestissimo']];
const setBpm=v=>{bpm=Math.max(30,Math.min(240,Math.round(+v)||80));$('#bpmv').value=bpm;$('#bpr').value=bpm;$('#tm').textContent=TMK.find(x=>bpm<x[0])[1];const bg=document.getElementById('mbigv');if(bg)bg.textContent=bpm;const gv=document.getElementById('gTv');if(gv){gv.textContent=bpm;document.getElementById('gTr').value=bpm}if(typeof mSaveLast=='function')mSaveLast()};
$('#bpr').oninput=e=>setBpm(e.target.value);
let swDir=1;function swing(){}
function pendRest(){}
$('#bpmv').onchange=e=>setBpm(e.target.value);
function hold(id,d){const el=$(id);let to,iv,down=false,long=false;const go=()=>{clearTimeout(to);clearInterval(iv)};
 el.onpointerdown=e=>{if(e.button>0)return;down=true;long=false;go();to=setTimeout(()=>{long=true;setBpm(bpm+10*d);iv=setInterval(()=>setBpm(bpm+10*d),450)},450)};
 el.addEventListener('pointerup',()=>{if(down&&!long)setBpm(bpm+d);down=false;go()});['pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>{down=false;go()}));el.oncontextmenu=e=>e.preventDefault()}
hold('#bm',-1);hold('#bpl',1);
function ckSync(){$$('.ckv').forEach(x=>{if(+x.value!==CK)x.value=CK});$$('.ckvl').forEach(x=>x.textContent=Math.round(CK*100)+'%')}
document.addEventListener('input',e=>{if(!e.target.classList||!e.target.classList.contains('ckv'))return;CK=+e.target.value;try{LS.setItem('ckv',CK)}catch(x){}ckSync()});
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('ckv')){try{const c=ac(),t=c.currentTime+.03;ctone(1400,t,.03,'square',.11);ctone(1000,t+.25,.03,'square',.11)}catch(x){}}});
ckSync();
/* 연습 탭: 메트로놈 / 연습 타이머 화면 나누기 */
const PMI='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" fill="currentColor"/></svg>',PMS='<svg viewBox="0 0 24 24" width="22" height="22"><rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor"/><rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor"/></svg>';
function pmSync(){const on=!!M.on,b=$('#pmgo');if(b.dataset.on!==String(on)){b.innerHTML=on?PMS:PMI;b.dataset.on=String(on);b.classList.toggle('on',on)}const t=String(bpm);if($('#pmb').textContent!==t)$('#pmb').textContent=t}
$('#trks').onclick=()=>show(TABI('timer'));
$('#pmgo').onclick=()=>{$('#mgo').click();pmSync()};hold('#pmm',-1);hold('#pmp',1);
setInterval(pmSync,250);

/* ===== 메트로놈: 박 원 · 소리 세트 · 목소리 · 모드(기본·프리셋·연주목록·연습·공연) ===== */
var MS={snd:'beep',voice:'',vol:.9,modes:{b:1,p:1,s:1,x:1,l:1,g:1},mode:'b',acc:{},pre:[],sl:[],sli:-1,last:null,mute:{on:false,a:2,b:2}};
try{const j=JSON.parse(LS.getItem('metro3')||'null');if(j&&typeof j=='object')MS=Object.assign(MS,j,{modes:Object.assign({},MS.modes,j.modes||{}),mute:Object.assign({},MS.mute,j.mute||{}),acc:j.acc&&typeof j.acc=='object'?j.acc:{}})}catch(e){}
if(!Array.isArray(MS.pre))MS.pre=[];if(!Array.isArray(MS.sl))MS.sl=[];if(!(MS.vol>=0&&MS.vol<=1.5))MS.vol=.9;
let mSvT=0;const mSave=()=>{clearTimeout(mSvT);mSvT=setTimeout(()=>{try{LS.setItem('metro3',JSON.stringify(MS))}catch(e){}},300)};
let mReady=false;function mSaveLast(){if(!mReady)return;MS.last={b:bpm,bt:beats,d:tsD,s:SUBP.indexOf(subP)};mSave()}
const MSTN=['강세','보통','약하게','쉼'];
const MKEY=()=>beats+'/'+tsD;
const MDEF=()=>{const ga=grpAcc();return Array.from({length:beats},(_,i)=>i==0?0:tsD==8?(ga.includes(i)?1:2):1)};
const MACC=()=>{const a=MS.acc[MKEY()];return Array.isArray(a)&&a.length==beats&&a.every(x=>x>=0&&x<=3)?a:MDEF()};
/* 소리 세트: 0 강세 · 1 보통 · 2 약하게 · 3 쪼갠 박 */
let MBUS=null;const MBo=()=>{const c=ac();if(!MBUS||MBUS.context!==c){MBUS=c.createGain();MBUS.gain.value=MS.vol;MBUS.connect(c.destination)}return MBUS};
let MGK=1;const SG={digi:1.4,snap:1.6,clap:2,mech:1.3,tamb:1.3,elec:1.2,kitp:.8,beep:1.15};
function mo(ty,f,t,d,v,f2,lp){v*=MGK;const c=ac(),o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.0015);g.gain.exponentialRampToValueAtTime(.0004,t+d);let n=o;if(lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);n=fl}n.connect(g);g.connect(MBo());o.start(t);o.stop(t+d+.02)}
function mnz(t,d,v,ft,f,q,att){v*=MGK;const c=ac(),sr=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();sr.buffer=nbuf();fl.type=ft;fl.frequency.value=f;if(q)fl.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(att||.0015));g.gain.exponentialRampToValueAtTime(.0004,t+d);sr.connect(fl);fl.connect(g);g.connect(MBo());sr.start(t,Math.random()*.25);sr.stop(t+d+.02)}
const mkick=(t,v)=>mo('sine',150,t,.32,v,42),msnare=(t,v)=>{mnz(t,.16,v*.55,'highpass',1500);mo('triangle',200,t,.09,v*.5,150)},mhat=(t,v,op)=>mnz(t,op?.26:.045,v,'highpass',op?6500:8200);
const SND={
 beep:(t,l)=>mo('square',[1250,800,800,620][l],t,.05,[.25,.2,.13,.09][l]),
 digi:(t,l)=>mo('square',[2093,1568,1568,1047][l],t,.03,[.2,.15,.09,.07][l],0,5200),
 analog:(t,l)=>{const f=[1480,988,988,740][l],v=[.55,.42,.25,.18][l];mo('sine',f,t,.085,v,f*.94);mo('triangle',f*2,t,.02,v*.25);mnz(t,.008,v*.5,'highpass',2500)},
 blip1:(t,l)=>{const f=[1760,1319,1319,988][l];mo('sine',f,t,.09,[.55,.42,.26,.18][l],f*.55)},
 blip2:(t,l)=>{const f=[1047,784,784,587][l];mo('triangle',f,t,.08,[.55,.44,.27,.19][l],f*1.6)},
 elec:(t,l)=>{const f=[880,660,660,440][l],v=[.3,.23,.14,.1][l];mo('sawtooth',f,t,.07,v,f*.7,2600);mo('square',f*1.5,t,.04,v*.5,0,3000)},
 mech:(t,l)=>{const v=[.6,.5,.3,.22][l];mnz(t,.025,v,'bandpass',[3200,2800,2800,3600][l],3);mo('sine',[2600,2300,2300,2800][l],t,.02,v*.3);if(l==0){mo('sine',2093,t+.003,.7,.12);mo('sine',4180,t+.003,.35,.045)}},
 wood:(t,l)=>{const f=[1300,950,950,1600][l],v=[.62,.5,.3,.22][l];mo('sine',f,t,.06,v,f*.92);mnz(t,.012,v*.35,'bandpass',f*1.6,6)},
 clave:(t,l)=>mo('sine',[2600,2350,2350,2800][l],t,.045,[.55,.42,.26,.18][l]),
 cow:(t,l)=>{const v=[.2,.15,.09,.07][l],k=l==3?1.25:1;[587*k,845*k].forEach(f=>mo('square',f,t,.22,v,0,1500))},
 rim:(t,l)=>{const v=[.5,.4,.25,.18][l];mo('triangle',[1900,1700,1700,2100][l],t,.03,v);mnz(t,.03,v*.6,'bandpass',4200,1.5)},
 snap:(t,l)=>{const v=[.7,.55,.34,.25][l];mnz(t,.035,v,'bandpass',2800,2.5);mo('sine',1900,t,.012,v*.25)},
 clap:(t,l)=>{const v=[.6,.48,.3,.22][l];[0,.009,.018].forEach(o=>mnz(t+o,.012,v*.8,'bandpass',1300,1.2));mnz(t+.025,.13,v*.6,'bandpass',1200,1)},
 shaker:(t,l)=>mnz(t,[.09,.08,.06,.05][l],[.4,.32,.2,.15][l],'highpass',6500,0,.012),
 tamb:(t,l)=>{const v=[.36,.28,.17,.13][l];mnz(t,.16,v,'bandpass',8500,1.4,.004);[6300,7700,9200].forEach((f,i)=>mo('sine',f,t+i*.004,.12,v*.18))},
 hat:(t,l)=>mhat(t,[.42,.32,.2,.15][l],l==0),
 kitp:(t,l,bt)=>{const v=[1,.85,.6,.4][l];if(l==3){mhat(t,.13);return}mhat(t,.26*v);if(bt%2)msnare(t,.75*v);else mkick(t,.95*v);if(l==0&&bt==0)mhat(t,.18,1)},
 kitj:(t,l,bt)=>{const v=[1,.85,.6,.4][l];mnz(t,l==3?.18:.38,(l==3?.08:.15)*v,'bandpass',6200,.7);mo('sine',3150,t,.25,.02*v);if(l!=3&&bt%2)mnz(t,.05,.22*v,'bandpass',3400,1.6);if(l==0)mo('sine',110,t,.22,.45,50)},
 pro:(t,l)=>mo('sine',[1500,1000,1000,1000][l],t,.02,[.6,.5,.3,.2][l])};
const SNDL=[['beep','기본 비프'],['digi','디지털'],['analog','아날로그'],['blip1','블립 1'],['blip2','블립 2'],['elec','전자음'],['mech','기계식 메트로놈'],['wood','우드블록'],['clave','클라베스'],['cow','카우벨'],['rim','림 클릭'],['snap','핑거 스냅'],['clap','박수'],['shaker','셰이커'],['tamb','탬버린'],['hat','하이햇'],['kitp','드럼 킷 (팝)'],['kitj','드럼 킷 (재즈)'],['pro','스튜디오 클릭']];
const VOXL=[['','끄기 (소리 세트만)'],['all','목소리로 박 세기'],['acc','목소리로 강세 박만 세기']];
/* 목소리: 미리 만든 영어 숫자 (µ-law 11kHz) */
const VOX={"1":"xMTExcXGx8nLzc/S1tvg6PYJFR4kKCwvMzQ3Oz1AQkRGR0hJSUhHRkRAPDYtHOzYzcbBvbq3trSzs7Ozs7S1tri6vL7BxcrR2u0WJjA3PEBDRUdJSktMTU5QUVNVVlZXVlVUUU1IPzH2zb62sa2qp6alpaSlpaanqautr7K1uLzCyNPtIjM9RElNUFNVVldYWVlZWVlYWVlaW1xdXFtZVlFJPBDGt62nop6cmpmYmJmZm5yeoKOmqa2yt77G1PorOkNKUFVYW15fYWJiY2NjYmFgX19fX2FiYmJgXllSRSHCsaegnJiVk5KRkZGSk5WXmZyfo6ersLW7xNL9MEBJUVZbX2JlZ2hpampqamloZ2VkY2NjY2NjYV5aUkQPva2knZmVkpCPjo6Oj5CSlJaZnJ+jp6yyuMHQBDJBS1JYXWBkZmhpamtra2tramlnZmVlZWZmZWRgW1JC4LepoZuXk5GPjo2NjY6QkZOVmJueoaaqr7W9yugxQ01VW19jZmhqa2xtbW1sbGppZ2VlZGRlZWRjYFtTQ+e4qqGbl5ORj46NjY2Oj5GTlZibnqKmq7C2v8ztMEFLU1leYmVoaWtsbG1tbGxraWhmZmVlZmZmZGFdVETntqigmpaSkI6NjIyMjY+QkpWXmp6ipquwt8DPCzZFT1ZcYGRnaWtsbW1tbW1sa2loZmVlZWZmZmViXFNAzbCjnJeTkI6MjIuMjY6QkpSXmp6ipquxt7/K4yc8SFFXXWFlaGpsbW1ubW1sa2poZmRjY2NlZmZkYlxSN76pn5iTkI6Mi4uLi42OkJOWmZ2ip620vcreIjZBSlFXXGBkZ2lrbGxtbGtqaGdlY2BeXl9hZWdoZ2RdTtWrnJWQjYuKiouMjY+SlZmdoaassbe9xMvW8CU2Q0xTWV9jZmhqa2tramhnZWJgXlxZWV1fZWlqa2liVPSpmpOOjIuLi42OkJKVmZ2hpqmsr7CytLi/yN4sP0pTWl9kZ2lra2tqaGZjYV5bWlhXVVpfZGpub25pXS+mlo6KiYmLjY+SlJebn6OoqqmnpKGho6exxCJDTVRYXGBjZmlqampoZmRiYF9eXl1cWllhZmtxc3BrWbaZjoqJio2RlJaYmJmbnZ6em5iWlpieqL8lP0VCOz9JU1tiZmlqa2tqamhmZGJgX15eX15fZ21xdXRtXbmWjYmKjZOZnJuZl5WXmZqZlZGPj5GYpMA9TUtBJukqRlZgZWhqa2tra2tqaGVkYmFhYWJiZW5ydXZxX8eXi4mKj5qipaKblpWVlpeTj4yJipCZsDtLTDW+s7K9M1FcY2doa21tb25raWViYmNlZ2dmaHBzd3hyYcqWi4mMkpykp6CYlZSUlZSPjImIipCariBCPgW7s7W+LE5bY2hrbW9wb25qZmRjZGdoamlnY2hxdHd3ajuei4iLkZ+uraaalJOSlJSPjIiHiY+Zsuo/PMy3sa+5DEVYYWdrbnBwcG5rZ2VjY2ZoamppZmNtc3V4c12vkomJjpeiqqSclpOTlJKOioeGiY6YqMzr7863t7rBJD1RXmRrcHFycW5rZmNjZmlsa2tpZGFsc3Z5c1ajjoiKkp+rqp+Xk5OVlZGMh4SFipOivdPLvbW1vcbTHUVUYGlucnNycG1qZ2RlZmhra2pnZF9da3N1dWvLmI2Kj5een5mWlJWZmZONhoSEiJGersXEwcPI1NPKyxBJXmhvc3Nzcm9taWZkY2Vpa2xraGRcXWxxc3JeqZSMjJKZm5mVk5WYmZWOiIWFiI6Xo6u0v80jMSLUv9s9VWZtcHJycW9vbGdlYmBnaGtrZ2RhU2BvcnRuQ52QjJCWnZqUlJWaoJuSiYSDho2ZoqywsMsoQkDNs7LATGNscHFwcHBvbWpjX15haGxsamVgW05mcXJzZ6+YkZCXmZiSkJWcpKWVioWDhouSmJyirsc8SjzWtrLBO1tla29wcXJxb2tmYV9iZmlra2hkY1pabXJycFWmmZOVmJeUkJKYnaCakImGhYeLj5SapLLlOD8hzLzEDUtcZWtvcXNzcXBsaGViZWhpa2hnZWJcZHFycmxEqZ6ZmZaTj46Vm5ybkYuIh4aHiYuPlqCtyxsi+NzV2j1PW2Zrb3JzdHNxb2toZmZoaWppZ2ZkXF5ucnJvW7unop2YlY+Ok5qbmJKMiYiHhYWGiY6XnqezvtUoJyQ0RldhaW1xdHV2dnVycG1sbG1sa2ppaGZhbHJxcWhI2LmnnJaQjZGVlZOPioiIhoSDgoSIjJCWm6Swy/71NEVTX2Zrb3N2d3h4d3Z0c3FxcG9tbGtqZmpycXBtXkAvt6GYko6Pk5KPjouJiYeEg4KDhYiLj5WcpbfOGjlJVFxjaW1wdHZ4eXl3dnVzcXBvbGxramhjZm5ubmpcSDfGppqUkJCUko+Ni4qJiIWEg4SFiIqNkpihrLvTKEVSWmFlam5ydXZ3eHd2dXNycW9tbGtpaGRobm5taV5RRtamnJaRkpSRj46Ni4uJhoWFhYaIio2SmaGquc0rRVJXXGNna3BydHV2d3Z1dHJxcG5ta2ppZ2ZqbGtqZl5YUiy1p56ZmJaSj46Mi4qIhoaFhYaGh4mMj5OZn6WvwhxFU1tiZ2tucXN1dnd3d3d2dnV0c3Jxb29wcG5tamZjXlM80LKmoJqUkY6MiomHhoWFhYWFhoeJi46RlZqgqbXUPlFbYmdqbW9xc3R0dXV1dXRzcnFwb25vbm1sa2hmY11USCPCsqadmJSRjoyKiYiHh4eGh4iJioyPkZWZn6awxSdKVl5jZ2ttb3Fyc3R0dHR0c3JxcG9ubm1sa2lnZWJdVk041biropuXk5GOjIuJiIiIiIiJiouNj5KVmZ+mr8AbRlNbYWVoa21vcHFycnJycnFxcG9ubm5tbGtqaGZjXVdPQfS7rKKcl5SRjoyLiYiIiIiIiYqLjZCSlpqgp7HHLkpWXWJmamxucHFycnNzc3JxcXBubWxramlnZmRhX1tUTT8ew7GnoJuWk5COjIuKiYiIiImKi42PkZWYnqStvhpGU1thZWhrbW5wcXFxcnFxcXBvbmxra2poZmZkYmBdWVRNRCfHtaminJiVko+NjIuJiYmJiYqLjY6RlJido6y8EEZTXGFlaWttb3BxcXJycXFwb25ta2loZ2VjYV9dWlhVUElCN+nCtaukn5uXlJKQjo2Mi4uKi4yMjo+SlZido6u42T5PWF5jZ2lsbW9vcHBxcHBvbm1sa2lnZmRiYF5dWlhWUUxGQCjSvrKpo5+bl5SSkI6NjIuLi4uMjY+Qk5aan6awwyhIVVxhZmlrbW9wcHFxcXFwb25ta2pnZmViYF5dWVZUT0lCOyPNvbKqpJ+cmJWTkY+OjYyLi4uMjY6QkpWYnaKruN4/UFlgZGhrbW9wcXFycnJxcG9ubWtpZmViX1xaWFNQTEU7MBrQv7auqKOfm5iWk5KQjo2NjIyMjI2OkJKUl5uhqbTNN01YX2Roa25wcXJzc3R0c3NycW9ubGlnZGFeWlZQSkM1F9jHvbWvqqain5yZl5WTkpCPjo2NjI2NjY6QkZOWmp6krb0IRFNcYmdrbnByc3R1dXV1dXRzcnFvbWtoZGBdWFBIPBzQwLixq6ikoZ+cmpiXlZSTkZCPj4+Ojo+PkJGTlJeanqKptMkwSlZdY2dqbW9xc3R0dXV1dXRzcnFvbWtoZGBcV09FNezGurOtqaajoZ+dm5qYl5aVlJOSkpGRkZGRkZKTlZaYm56iqLLA9UBQWF9kZ2ptb3Byc3N0dHNzcnFwb21raWZjX1tWT0Y1+Mm7s62opaGfnZqZl5aVk5KSkZCQkJCQkJGSk5SWmZyfpKq0xiZGUlpgZWhrbW9xcnNzc3Nzc3JxcG5ta2hlYl5aVExCLdzDuLCrp6Shn52bmZiXlpWUk5OTk5KTk5OUlZaYmpyfo6iuuMsiQk9WXGFkZ2lrbW5vb3BwcG9vbm1samhmZGFeWlVPSD4q3se8tK+rqKWioJ+dnJuamZiYl5eXl5eYmJmanJ6go6aqr7bB1Sc/SVBWWl1gYmRlZmdoaGhoZ2dmZWRjYV9dW1hUUUxGPzMb3svBuraxrqupp6WkoqGgoJ+fnp6fn5+goaKjpaeqrbC1u8TTBS89RUtPU1VYWltcXV1eXl5dXVxbWllXVVNRTktIRD43LR7y2s7Hwr67uLa0srGwr6+urq2tra6ur6+wsrO1t7m8v8PIz9nqEyUvNjs+QkRGR0lKSktLS0tLSklIR0ZFQ0E/PTo3NC8qJBoK8uXd19PQzcvJyMbFxMTDw8PExMXFxsjJy83P0tXY3eLq8gEQGB0hJScoKissLCwsLCsrKignJSMhHxwZFRIOCAP99/Xx8O/t7ezs7ezt7e7v8fHy9fX3+Pn7+/3+/wAAAAEBAAAAAAAAAAAAAA==","2":"vDM1whU2x/n3BSLMJTDCLu7eGt4zziIwzyno6grUKPDDNOXEMerOL/HqMOUVOss98BQy4TEc4jPbIiDdNNgo8ys3yT4w7SwtHB4DK9fbGuLT09v319Tv1vfc59vfFd3g3CPb8uneEB3a7P/lGtkKFdAsGdwbHCnrJiroHy/t7TDuJjTqKjQoLCgwNicxMjEgNDAWDCAn39bp49DTz8nKzcrFxszIycnKydTKzs7g1tMC5+kUHSUHKzInLTA2MzA8NTpBOUJJRUdKTk9IUFBIS0pDOTMq18LBubKurqupqqioqautq660t7a4xsvN2v8tKzlCQUdMTVBOUVJSUVBSUE1NTkhNUUpOUlVQUVRTTkZFNNDEs6ikoJ2Yl5iXlZebnJ2jr7S5I0ZFT1ldWlxhX11fXltcW1pWVVdQUExKSz5COy8uUksWT1paTVFaVz4Y7LKjnJWRjYuJh4eIiouPlJ2nwUVaZGltcHFycXBvbmtoZWJfXFlWVVVUUE5RTkdDOysbTQvAM0NCx9A8H7WuqaOblJCOi4mHh4eIio2QlqCvH1FhaW5xc3R1dXRycXBsamdkYV5cWlVVVE9LSEM82vFL0bneNjG2vQvMraimn5mUkI6LioiHiImKjJCXoK3nU2FobnF0dXV1dHJxbmtnY2FbVlFQT0xJR0hHRj8uM1M+1jlITufLOiq5raeinJSRjouKiIeHiIqMj5WdqMhMXWZscHN0dHV0c3FvbGllYV1ZU1FPTUpHSEpGOztTUCtETVZC5kBAy6+ppJ6VkI+LiYeHh4eJio6TmaS5QVlkam9yc3R0dHJxbmxpZGFcWFRQTkxLSklJSkc8TVhCQk5VVB43Riq7qaagmJKOjIqIh4eHiIqNkZegsypRYWltcHJ0dHNycG9saWVhXlhVUlBPSkxOSUlIREVXTEJMUVk/MEc6ya6no5qTkI2LiYeHh4mKjJCXn6vjTV5na29xcnNycXBua2hlYl1ZVVRTTk9PT09MTkdSXExOUllaPDxHMbypop+WkI6LioiHh4iKjI+Unae7P1hiZ2tucHBwb25saWhmYV9aW1pWV1VVVlRTUklXXlBRVFxbRj9KK7yooJyVj4yKiIeGh4mJjZGWn6vPSltiaGtub25ubWxqZ2VjYV1bW1tZWVhZWFVWVExJW1pJSVNeUys1PN2wopyYk46LiomJiYqMj5OZoK3NPlNcYWRmZ2dnZWRkYmJhYWJiYmJiY2NgXVtaV05DW11PTVRgXEQ9PuCzoJmUj4yJh4eGh4mLjpKYoa/UQlRcYWRmZmZmZmVkZGVmZ2doaWlpaGhmZGFdWE1HWllIQU9cVjXm8bqqnZWRjYqIhoaGiIqNkJWcqLoMRFJbX19gYGFiYmJjZGZpaWpra21sa2lnZGJdVEdYYVdKT11gUSftvqyflI+LiIeFhISGiIuNkpiisdQ8TlhcX2BgYGBiZGRmaGptbm5vb29vbGpnY19YTDNUXVJER1tfUPXNsqmdko2Jh4aFhISGio2QlJuowyJASlRaXFtaW11gYmRmaWxucHBwcHBvbWplYV1XSSdTX1ZMTVxiVzDPr6WckoyIhYWFhISFiI6RlZukujFDSk5TWVtZWVpeY2Voam1vcXJycnFxb2xnY2BaR1ViXlZQW2FaPwOwopqTjoiEg4SEhISHi4+TmaCtwB9ASExQU1dYWV1hZWlsbnByc3Rzc3JwbWlkYFpTP1BgXFdRWV9aRu2rnpiSjYiEgoOEhYWHi5CVnKSvxShES01QUlZYWl1hZmpsb3FzdHRzcnJvbGlkX1lQQlVfXFlVWV1YSSSqnJeRjYmEg4ODhYaIi4+Tm6GruswrPURMTlFWWV5jZ2tucHN0dHV1dHNwbmplYVxVSFVfX11YWlxXSCatnZWQjIiEgoKDhIWHi46SmaCrtsckPENGS1FXWl5jZ2tucXN0dXV1dHJwbmplX1lURj9YXl5aWFtaUkbTppmSjouHhIOCg4WHio2RlZukrr/WAzc9Q0tRVVleY2hsb3JzdHV2dXRycG1qZWBaUkZLXF1eXFtaVkxBv6KXkI2JhoSDg4OFiIuPkpadpbPE7CQqN0FKUldbX2RpbXBzdHV1dXRzcW5rZmFbVU5BPFVbXl5cXFlPReupm5KNioeFhIODhYeKjpKVmqCqt8ro9h0vQUpSWV1iZ2tvcnR1dnZ1dXNxb2tnYlxWUENSXF9hX11aUEY0tqGVj4uIhYSDg4OFh4qNkZWaoKexvc/kGTJDUFddYmdrbnF0dXZ3dnZ1c3Fua2diXVhPUltdYWBeW1NIOsGnmpKMiYaEg4ODhIWIi46SlpuhqrbC3B0yQEtUXGBlaWxvcnR2dnd2dXRycG1qZWBbVUtOV1peXl5aU0QtwKiclI6Kh4WEhISEhoiKjpGVmp+lr7nK7C4/SlNbYGVpbG9ydHV2dnZ1dHJwbWtnYl1WTkNLUldcXFxXTTzptqabk46Kh4WEhISFh4mLjpKWnKKps8HcKjxIT1VcYWZpbG9xc3R1dnZ1dHJwbWpmYVxVTT9ASk9WWFlWTT4Yv6yhmJKNiYeGhYWGh4iKjJCUmJ2krLbG7DRDS1NZXmNmam1vcXJ0dHV0dHJwbmxpZWFcVUtESU1UWVtcWFFEDbysoZmSjYqHhoWFhoeIiYuOkZWZnqSrsr3OJEJPV15jZ2tucHJ0dXZ3dnZ1dHJwbmtnY19ZVFRTVVhYWFJIMcqzp5+Yk46LiIeGhYaGh4eJioyPkpWan6WrtccoR1RdY2drbnBzdHZ3eHh4d3Z1c3JvbGlmYVtWVFFSUlJPRS7SuKujnZiTj4yKiIeHh4eIiImLjI6RlJidoqixvvRAUFphZmptb3FzdHZ2d3d2dXRzcW9tamdjXlhUUU9QTk1GOPnCs6minZiUkI6LiomIiIiJioqMjY+SlZmdo6mywg5BUFlgZWlsbnByc3V1dXV1dHNycG5samZiXllXU1JRTko/KtO7sKiinZmVko+NjIuLi4uLi4yNj5CTlpmdoqevu9o4TFZeY2dqbW9wcnN0dHR0c3JxcG5saWZiXlhTTklHQz84ItzCta2nop6al5WSkI+Ojo6Ojo+QkZKUlpibn6OorrfIGD9NVlxhZGdpa21ub3BwcHBvbm1ramhlY19cWVVSUU1LRDsq18S4sKqloZ2amJaVlJSTk5SUlZaXmZudoKOnrLG6x/E0RU5UWVxfYWNlZmdnZ2dnZmVkY2FfXVpYVVJSUVFRUE9KRT0w9c2/tq+ppaGenJqZmJiXl5eXmJmanJ2foqapr7bB1ylAS1JXW15hY2RlZmdnZ2ZmZWNhX11aVlNPSklFRENAPzcuJOnRxby2sKyppaOhoJ+enp6dnp6foKGio6Wnqa2xt7/M6zA/SU9UWFpdX2BhYWJiYWFgX11bWVdVUk5LR0ZEQ0NBPzk0KxLfzsW8t7OvrKmnpaSjo6KioqKio6SlpqeprK6xtr3E1AwvPURLT1NWWFpbXF1dXV1cW1pZWFZUUlBNS0xMTEtLSURAOjIj6dfHvbexrquop6Wko6KhoKCgoKGio6Smp6qssbW7x9kiN0JKT1NWWVtcXV5fX19fXl1cW1lXVVJPS0dHRUNBPjswJxXj0snDvbi1srCtrKuqqampqampqqqrrK2usLK1uLzByNTmHS04PkNHSkxOT1BRUlFRUVBQT05NSklHRUJBQkFBQD48ODQvKiQXCujb08vHw8C+vLq4t7W0s7OysrKys7O0tba4ur3AxMjP2uwWJjE3PEBDRUdISUpKS0tLSklJSEZFQ0NDQkFAPjw5NTEsJh8R8+PY0s3KxsTCwL+9vLu6ubm5ubm5urq7vL7AwsXJzdLZ4/YTISkvNDc6PD0/QEFBQUFBQUA/Pjw7OTY0MS0nIRoO+Ozl39rX1dLR0M/Pz8/P0NHR09TV19rc3+Lm6u7z+wULDxMVFxkbGxsbHBwcGxoZGBYWFRQ=","3":"0NPPzM/S0s/T29Xb4+XzDhIbJigsMjI6Pj0+QUNEQkJCQkA9OzQxKBLu3tTMx8TBv767u7u6uru8vb6/wsTIzNDW4OgOHywxNTo9QURHR0xPUVJTVFVVVFJQTklBNRzVxLq0r6yqqKenp6eoqaqsr7K1t7vByNLd6x4wOD5CR0tNUFJTVVZXWVtbXV1eXl1bWVdTTD8gyriuqKOgnZybmpubnJ6ho6err7W8xdHtIjE6P0VKTU9SVVhaW1xdX2BhYmRlZmRiYF5cV0wwxrOqo56al5WVlZWWl5mcn6OmrLG5wczXEiw6QkdLT1NXW11fYWJjZGRlZWVoaWlnY2FgXVdBxq+ln5mUkI6Ojo+PkZOWm6Cos8PtNkNMUVRVVFVWWVpbW1xfYWNjY2NkZGRnaGloY2BeXVhAvKmhnJaRjYyLi4yNj5GWmqCntNY5R0xQVVhYV1ZWWFlaW1xfYmNlZWVnZ2ZnamtsZ2FfXltMvqSdmZWQi4mIiYqLjI+TmaGrvixIVFpcX19eXl1bWlhaWltcXmFjZGVlZmZlaWxtamJeYGBX1KObmJWQioeGh4mKi46SmaKuvhJGVFlaW1pbWllXVldYWVtdYGNlZ2doaWlnaW5vbmdgYmRfPqmcmpeRioaFhoeHiIqNk5qhq7wwTVdZWlxdXVtZWFlbW1xeYmVnaGprbW1rbnFxb2dlaGdc16ainpaNiIaHh4aGh4uPlJieqb8hQkpSVlhZVlZWV1hYWl1gY2ZnaGpsbWxrcHJxbWZpbGZTu6qtoJOLh4iHhYSEh4qNkJWcp7kgRFBXXF9fX15eXV5fX19hZWdoaWtsbmtscnJvaWdta10uvcOwl46Ki4mFg4SGh4iLj5ScpbTvQVRbX2FhYmNhYGBgYmFjZWZoaGtsa21ycm9sbHBsYEs4OrSYkI6MiISChIWFhYiNkpacqs1AUFlgZGVlZmZmZWNkZGRkZGZnaGlpaWxxbGpqbW5jUlFN76OVlZKLhoSGhoSEhouPkZagtek8Ul9kZmZnaGhnZmNjZGJiYWFkZWVjaXBrZ2lub2RXWlk3ppmalIyGhoaFhISGioyPlJ+uxzdVYGRnaGtramhoaGViYWNjYGBiZGJmbmhnbG5uYl5lWy2ro6CTi4iHhoOChIWHiYyTmqO3NlRfZGlsbW1tbWtpZ2ZlYl9gYGBfXWZuYGJtbmtbY2hW87OvpJKNi4mGg4OEhYaIi5GYn67vT11jaGxtbm1tbWppZ2VkYF9gYF9bZG1fYm1ua19nbFtA78urlZCOi4aEhISEhIaKjZGYpLUmU11laWxtbW5ta2poZ2RiYmBfX15kbF5icG1pYmttWEpNA66XlZKKh4WEhIOEhoiMj5WeqspAVmJkaWxrbWtra2doZmNjYGJiX2RtYmRxb2pocG9fXV5NvaGelo6Jh4aFg4OFh4iKkJedpL9CUltgZmloaWlpaGZmZWRjY2NiZ25kZnJwbGpwcGNeX0/QpJ6Xj4uIh4WEhYWHiYuRlJ2otzJKWmBiZmdpZ2ZoZmRjZGRiYmNnbWRncnBsa3FwZGJjVtaupJuRjIqIhoWFhYaIi46TmaCt1DxPW2BjZGVnZmZlZGRiY2RiYmhsZGhycGtscm9kY2RX37Gnm5KNi4iGhYaGh4mLj5Oaoa7MO1BZYGJjZmZlZWRjYmFhYWFhY2xmY29wbGpvcWdiZl5Eu7GklpCNi4iGhoeHiIqNkZWdpbP0Q1NaYGNjZGdlZGNjYmBhYWBhamVhb29qaXByZmRpYknZxqmZkpCMiIeHh4aHioyPlJuisc1DUlphYmVmZmZkZGNhXl9gXVtiaF9ibm1nanBuZGZoXUYcwqaZlJCMioeHh4eIio2QlJmks8Y8VFxfYmdnZWdmZWJhYl5dXVtjZVxlbGpla3FqZGpnW0c8y6SalZGMiIiHhoaIiouOlZujtQxMWV9lZ2lpaWlnZGRhXVxaWVZfX1dmamRnbG5nZmtjVkw1uqGZlY+LiYiHhoeKi42SmZ+qzEBRXWNlZ2lpZ2ZmY19dW1pWUVdhWVhoaWNnb21laWthVUw2sZ6ZlI6KiIiGhYeJi42SmqKt6E1aYWZpa2tramhmY2BdV1VST01XXFFfaGRja25nZmtlV1JGvqOclpCLiYiHhoeIio2Rl5+qzUdWX2VoamtramhnZGBcWVRPTE1MVVpUYGdkZWttZ2ZrZFZPQrmgmpaOiomHhoaHiIqNkpegrtpJWmJmamxsbGxqZmRiW1VUT0ZISVBYU1xmZWRqbWhmamVaUkG9pZyVkIyJh4eGhoiLjZCXn6zJRVlhZmlrbGtramdkYF1YUE9JRkNMWlFXZmZiaG5rZGlpXU9G+aial5KMiIiHhoaIioyQlp6qw0NZYWVqbGxsbGpnZWJcVVJQQzxIRU1YU11nZGRqbWhkamVUSz63oJmVj4uIiIeGh4mLjpOaorMcTVxjaGpsbWtramZiX1xUTEtIQUBHVldRYmhjZWxtZGZqX1BKJqydmZKNioiHhoaHioyOlJ2ltz1WXWRqa2tsbWtnZmNdWFNPRD9CQj9JXFZVZ2diZ21qYmdmV0czw6SZlZGMiIiIhoaJi42RmKGqyktZYGZqa2xtbGloZWFcV1RKRkQ/Q0NOWlZZZmdjZ21pYWZmVUA5v6GZlpCLiYiHh4eJi42RmKCsz0dYYGZpa2xsa2poZWFeV1JPRkBBREJHUltYW2dnYmdsZ19lY083GLSgmJSQjImIiIeHioyOkpmirNRLV2BmaWpsbGtqaGVhXllSTkxEQEdJRlBeWFlnZ2FmbGdeZWJOMu62npiVj4uJiYiHiIqMjpKaoq3QTFlfZmlra2traWdkYV5ZUk9MSUFHTUpNWl5XYWhjYmlpYF9iVDUduKOblpCNi4mIiIiJi46Sl56pvzdRXGNnaWpramloZWNgW1hUUUxLTktOUVNgWllnZmBjamVYYV9C+tSwnpiVkIyKiYmIiYqNj5OZoa3DO1RcYWVoaGhpaGVkY19cWlhVVFVTVFZXWF1gW2FnYV9lZVtWXEzNw7ShmZaSjouLiomJi4yOkpecpLTaQFJbYGJlZ2ZmZmVjYmJfXV5dXF1dXV1eXV9hYFxiY1xcYVxLTU/hs7Gnm5aUkY2Li4qKio2Oj5San6a3Az9PW19gZGVlZmZmZGVlYmNjYWFhYl9fYl5cXmJZVmFcUlZaUSVAOLWqp6GYk5OPjIuLi4qLjY+Slpqhq7jaRFJVXWJiY2ZmZmZnZ2ZoZ2dnZ2dmZmZkYmBkXlVgXlFQV1L1Ij22p6mjmJSUkIyMjIqKjI2OkJWZnKa1vy9OVVpgY2RmZmZoZ2dnaGdnZ2dmZmVlZGFgXl9cU1paT0tTUCocNMGuqqSdmJWSj46MjIuMjI2PkZOYnKGntdMUP1JXWV5iZGVmaWpqamxtbGttbWppa2hjZGVeWl5bUVBTSjItJL6vraadmZeTkI6OjIuLjIyNj5GTlpyhpK3C6StIVVhbYGRlZmlra2xtbm5ubm1tbGppaGZjYmFdWVlWT0hDNt2/taykn5uYlJKQj46NjY2Njo+Qk5WXm6CkqbbG2zhLUldcYWNlaGprbG1ubm1ubWxra2poZmZkYV9fW1VUUEIxEce1rKehnJmXlJKRkI+Pj4+QkZKTlZeZnKGlqrPB1TJHUFZcYGNlaGpqa21tbG1tbGtsamhpaGVkZGFcXFtSSkk60MG6rKWin5qYl5WTk5OSkZKTkpOVlZaZm5ygpaest8LULUVOU1leYGJlZmdoaWppaWtqaGlpZ2VmZWFfYFxWVFBFMgjPurCsqKOgnp2amZmZl5eYmJeZm5qbnqGhpKmtsLjK3Bg9SE1SV1pbXmBgYmNiY2VkY2RlYmJjYl9fXltWVlJKQTcn1L+6tK2pp6WhoKCenZydnJycnZ6eoKKjpairr7S6xNoXMEBJTFBUV1haXF1dX2BfYGFgYGBgXl1cW1hVU1BKQTow7svDvbSwrquop6ako6OjoqKjo6OlpqeprK6wtbq+xdf+HzI+Q0ZKTk9QUlRUVVdWVVdYVlVWVlNSUlBMS0hDPTguGu7XysXBu7i2tLGwsK+trq6urq6vsLGztbe5vMHGytHhDBonNTk6P0JEREdISEhKS0hKTEpISUpGREZEPjw9OC8rJRPz4NfRzcjEw8G/vb28vLu7vLy8vb7AwMLHyMnP19rf8BQZISktMjM0ODk5OTo8Ojo8Ojo7OTg4NzMyMi8oJyUeEgz+7+Xh3dnW1dLQ0NDOzM/PzM7R0c/S19fW3OLj5PD8/AYVFxgcISAgIyUjIiUlIiIiIyIeHyAdGxkaGBISEQ0JBQP99/b08O/v7Ovr6unp6erp6evr7O3u8PDy9PX3+vv9AAIDBAYHBgcICAcHBwcFBgYE","4":"RklIRUFAPzgvIQLb0s/GwMC+vLu7ure4ube5urq8vL7BwcbS4O4fLTc7QEZJTE5RUlhbXWBhX15cWFRLQSbLu7CppqOioqOkpqaoqqutr7Gytrm6wMLAxszX6ys9SU5UWFpcXl5fYWVnaWtraWRbTAaxpZ2Zl5WUlJWWmZugpKqytbvEwcLFxsnO5ys4Q09TWV5hZGZnaGloZmViY2dpbW9vbGZVyaKUjYqIh4iJi42RlZmhq7bPDgIK1r+9trK4wMwqRFFaXmNnaGpsbW1tbGtpZmtub3N1c29kRauUi4eEg4SGiIuOk5misNI3Qj4nxrGopaWmrbnSM0lUW2BlaWxucHFxcG9sa29xdHd3dW5ewJqMhoOCg4WHio6SmKCsxjVCPxi6qKCcm52jq7zyPU1VWmFlaWxvcHFxcG9taW1xc3Z4dXBj4KCQiYaFhoeJi42QlZ2ovAE5I8GroZuYmp6mtdMySE9WXWJna21ub25tbGtqaGpxdHd6eXRqR6SRiIWDg4SGiIuPlJ6t3D9GNcSonZiXmZ2mt9s8TFRaX2Roa2xtbm1tbW1ta2pwdHZ5eXVsVaiUioSEhISGiIqOkpmnuxs/LLyonZaVlpqktNxGUVZcX2NnaWttbW1tbW1tbWttc3Z4enhyZMWZjYWEhISGiIqMkJagsuk+NsirnZaUlJihr99CTlZaXGJlaGpra2tqa2trbG1rbHJ1d3l3cWPHmY2GhISEhYiJjJCWoLTjPTrGq56WlJSZobDzSVJYW15iZWhqa2xsbGxsbG1sa3F1d3p5dWtLoJGIhISFhoiKi4+TnKrNMzrVrJ6WkpKWnqvIPVFVWV1gZGdpa2pqampqbG1tbWtvdHZ4eXVrT6GRiISDhIaHiouPk5upyi853a6flpOTlp2tz0dTWFxeYGVnaWtqampqamxsbW5rbnR1eHl2bVelkYmDg4SFh4qLjpOZqMQuO9yunpeSkpWdq81BUVhaXWBlaGlqamppampsbG1ta21zdXh5d25bqZKJhIOEhoiKi46SmKXAKz8MsJ+WkZGUm6jHQ1NXW15hZGhpa2tpaGhoamxsbW1pbXN1eHl1bVOhkIiDg4WGiYqLjpKZqMQwOs2qm5SRkpafsidNVVlaXmFlaWtsa2lnZ2dpa21tbGhtcnV5eXVrRpyOhoODhYeKi4yPk5urzzk0uqOXkY+SmKTBPlFXWFpdYWZqa2ppZ2ZnaGttbm9tam9zdnp5dWo1mY2Fg4SGiIuLjI+TnK/RLd2qm5GNjZGYqMo/TlBVWV5lamxtbGlmY2Voa25vb2xnaHB2enx6c2CpkYiEhIWIiYqKi4+WorjWza6ck46NkJahuSBHT1NYXmNobG1ta2lnaGpsbm9vbWhka3N5fHt3au2Wi4WFhoeIiIeIi5CcrcbNrp2Tjo2QlqGz2TdBSlFbY2ltbm5samdoaWxub29saWVgaHJ5fn14bC2Yi4aFhoaHh4eHipCbrL+8qJqSjo2Ql6K02TpFTlVcY2lsbm5ta2lpamxub29tamdiZ3F4fX14bT2ZjIeGh4eHh4aGiY6ZqLi0pJiQjY2QmKKyzCY/SlNdZWpubm5ta2pqbG5wcG9tamZhZXB4fn55bkmdjoiHiIiHhoWGiY6Ypa+roJaQjY2Ql6Gx0DZFT1dfZWlrbW1tbGxsbGxtbW5tamdjYFxoc3p+e3JdrJKLh4iIh4aFhYiMlJ+oqqCWkI6NkJafrsckQ05XX2RpbG1tbWxtbW1ub3BvbmtoZWNhbHV7fXhtUKKRi4iJiYeFhYaKj5aeoZ2WkI2MjpKYorTqRFFXXGFlaGpsbGxtbm9wcG9ubGtpZmNiX1xlcXl8eW1Mo5GLiIiIh4WFhoqQlpyemZOPjI2PlJultytMWF5iZWZoaWtsbm9wcHFwb25ta2lmYl5cWF9ud3x4aiafko6Mi4qIhoeKj5aampaRjIuLjZCTmqbAQ1ZdYGBgYWNmaWttbnByc3JwbWtqaGViXl1cWGBvd3t2ZuaglJCNi4qIiImMkJWXl5WQjYuLjY+RmKK6Q1VaXFxeYWJlaGttb3BxcnFwbmxraWdjX11dWGNweHpzXraelpKOi4qKio2QlZiXlJCNi4qKjI6RmKTDRFNXWVlcXmJlaGttcHJzdHNwbmxqaWhlYV9dXVpncnh4bkyvnpiTjYuKiouOkZWWlJKPjIuKi4yNkZmnyUBLUFRXXF9iZmlsb3FzdHRzcW5ramloZmNgX19aYW51d21JqJ2YlI2JiYqMkJOWl5ORjoyLiomKi4+WorsuRk1RVVtfY2ZpbXF0dXZ2dXRycG1raWlnZWFgX1ldanFzakOonpmWjoqJiYuPkZKTkY+OjYyLi4uNkJikuCFCSlJXXGFkZ2ptcXN0dXV0c3BubGppZ2ZjYV9cVV1qcXJnOqmgnZiPiomKjZCSk5KPjo2MjIuKiYuPlp+su9Q0S1RbX2RpbHBydHZ3d3d2dHJwb21samhlYl9aVV1mbGtc56ukn5iOioiKjY+Oj46OjYyMi4qKiouQlZykrsEWQ1FZYGVpbXBzdXZ3d3Z2dXRycG5tbGpnY19aVUhSXWZlV9ewqqadkoyLjY+RkI+Ojo+OjYyLi4yNj5OZoKartthEVFpeY2lucXN0dXZ2dnV0c3JxcG5ta2hlYFpaYmdpYUziwreqmZCNjY+Rj46NjI2NjIqJiYqKjI6RlpugpbDIOk5WXmRqb3JzdHV2d3d2dXVzc3FwbmxpZWFcVFddYmJXOMq9tqqbk5CRk5SSkI6Njo6OjIuKioyOj5GSlpuhqbTGLUtYYmdsbnFzdXZ3d3d3d3Z1dHNxcG5qZmJcWVlZWE0pzLy2q56XlJOTkpCPj4+PjoyLjIyMjI2Nj5GUlpmboKq68T5NWGBmam5wcnN1dnd3d3d3dnV0cnFvbWtnZWRjYVhGH9bLt6admZmal5SRkJCQj42Mi4yNjY2NjpCSlJaYm6Cos8UpR1ZeYmZpbG9xcnJzdHV1dHNycXFwbmtnZ2dnY1pPSEY93bCnpKWkn5qXlZWVk5GQkI+Pj4+QkJGSk5WYmpyfpa6+1SE9UFthY2Vna25vb29vcXJxb21tbWxqZmRlZGNdU0tJRDfLtK+trKeinp2cm5mYlpWVlZSUlJSVlpeXmJqdoKOlqrLC8zdETVVaX2JlZ2hpa2xtbWxra2tramhmZmZmYl1XVFJOQx/Nv7y2r6ejoaGfnJmYmJeXlZSVlpaWl5iZm52foqarsrvLGjtJUlhbXmBjZmhpaGhpamtqaGdmZWVlZGJfWldVU05AIdzVzsG2r6upp6WioJ+enZ2cm5ucnJycnJ6goaOlqKyvtL3J5Cc5Rk5SVVhaXV9gYGBhYmJiYWBfX2FgXVlWVldUTUU/Pjco48/Hv7m0srGuq6inp6empaOjpKWlpaWmqKqsra+yt73DyNHyLDo/QUVLUFJRUVNWWFdVVVVWVlVUVFJQTkxMSUM8NjY0KQrb0MzJxcC7uLe3trSysbGysrGxsrS0tbW3u7/AwcXN2N7k/iQwNTY5PkJDQkJFSEhGREVHR0ZGRURCPz4+PTkyKiotLCL34uHj4tfOy8rLycfExMTFxMLCw8XGxcXHys3P0NLX3eXr8f0RHSMmJicqLjAwLy8vMDEwLy0uLy0rJiQlIx8ZExMVEQb48vHw7urm5OTl5uXk4+Pl5ufn5ujq7O7v8PP19vj7/f//AAIEBAQDAwMCAQAAAAAAAA==","5":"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","6":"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","7":"6/f2/QH0+Qf3AQj4CvAO9wX5BgL1C/QJ/fUMBwH8AArxEP4G8BQDAwUAEvQJAfkG/gruBwbuDf4NAgcMDfkKC/kHARPrEgMH8QXwCPUU6RvsEPUM7f4ECAPyAv318Aj/7RDwEPgP5hbxBOoS+fER+An4D/sP+hrlIeMW5hbnFAX1FO8GFPz0EQv8C/r88xjwBPUZ5x3kCAIT6B7lGe0JAwIQCg389xrpBf74/QnoFPT2FvQT9R/uBAQCBhLw7gwL8/X4+BH9DuQR9RXhFe4Q+wfkHecg6A8CBxb16w/1BAvmDQz69BfsChnnCvUW5SHjG+Al2h3kIeIQ9vUP+OwS9e8f2h/iGfPrGu4GEOMZ5BfvC+Ml2xv57A/49+8RCewH+ewT9hXxEQTyEe4N7xbgFu3/7Q/iGvUGGeob+hcGBAIJDuUf4RzhHuIR8h/aIuUS9Q3sBe0d8fwY/fj6GOge5xTkGuMI//P4EvHqHtsn3R3mGAID9BfnCQ3qHd4k2yXgJt0l2yLfJOEd4yPdI+AOBvMPDugN6w/vD+gc7BXzD/cDEv8N8xbpGOQf3yHlE/4T5iTdId8n2iXlIdsn4xHzEukW8Q/iHeoDFuUX8/33AuoQ8xnfHfHsGvYM8xft/vUJ6B7jGer9De8M6wIP5hriDA/sEO7w+xT29vUR7Rf++P4RAAAADu4W7Q0J7B3iIt4h9BntFRgM+RvrHAIS7AoBBe4E9OsOC+YN8wTuCQv7ERnxFxAOCfMQAP8Y5wb1B+z55+/vCesAEhQEKSopLzE0LjQ1KSwxIiT5Iev06+La5eHb0tzV0dTT0NLV2NHg3d3b3eba3eHa3dvh4uH6EyYrOElJS09TVFVVUkpLRTMe0sK7ubWvr7GvsLK2s7S9u7nBx8bD5RDbHC4pMDg8MzlEPkJDR0hLTldeYWRlZWVkYlpHKLiqo5yYlpSWl5qcnaGjqa2srKmsr7a8u77hPU5TVllcYmVlZWZnZ2hoZ2Vpb3BwcG9rZmFErpyUjYmIhoaIio6SmJ2gqqyqqamppKqvsL7eRUtYXWFkZmhpaGlqbGtqamtsa29zcnJwbmVXR6uXkIyJhoeIiY6TmZ2hqaemo6GfnKChp7HBIUBRWFtdXV5hY2JkZmlrbW1rbGtmbnRzc3FvZl1VrpaPioiGiImJjpWboaOln52em5eVlpuhrcYiQlFaXVxdXF1gYmVnaGtub25tbGtnZ2lxdXV0b2ddMqiTiYaFhoiKjpWeqrStpJ2YlJGPkZWdq9hMWV1fXVtWU1JUWGBmamtsbW5ubWpnYWBiYGFuc3Vzb2lcOrKZjYiFhYWFh4mMkZeampqYl5aUk5KUmqGtu+RHVF9kZWhrbW9wcnNydHNzc3JxbmxraWhucnJxb2xoYFP6qJmRjIqIhoWFhYaHiIiJiouMjY+Rk5aZnqOsvPBFVF1lam5xc3V3d3h5eXh3d3Z1dHJyc3NycW9tamVgVTO2o5mSjYqHhYOCgoKDg4SFh4mLjY+RlJicoqm13D9RXWRpbXBydHZ3d3d3d3d2dXRycXJxcG5ta2hlYlxQNcKtopqVkY2LiYiHh4eHh4iJiouNj5GTlpqepKy64EBRW2Jmam1vcXJ0dHV1dXRzc3NzcnFwb21saWdjXVRD47eooJqVko+NjIuKioqKi4uMjo+Rk5aZnKGmr73gPE1WXWJmaWtsbm9wcHBwcHBvb3Bvbm5sa2poZmNeWE482LiropyYlZKQjo2Mi4uLi4uMjY6PkZOVmJugpq263ztNV15iZmlrbW5vcHFxcXFwcHFwcG9ubGtpZ2RgW1NHJ8azqKGdmZaTkpCPj46Oj4+QkJKTlZeZnJ+kqbG91DJEUFdcYGNlZ2lqa2tra2trampsa2pqaWdmZGJfWlNHM862q6Sem5iWlJKSkZGRkZKTlJaYmZyeoqass73VJz5NVFldYGJlZWdnaGhoaGdmZmZlaGhoaGdnZWNgW1FFIL+vpZ+bmJWTkpKRkJGRkZKTlJaYm52hpqqyvsolPklUWV1gY2ZoaWprampqaWhmZmRiYWBlY2dpaGhmZGBVRcWtpZuWk5GQjo+Pjo+QkJCQkpOUlpidoqm1wBdBS1NYXGFjZmlqbW5ub25ubmxqaGdkYWBcWV5gW19oaGZmZV1RRbufmZWQjIuKiYmLi4uMjY2Njo+PkZWZnqa12T5RV15hZWhpbG5wcnJ0dHR0c3JwbmpnY2BeWFNXUk5FWGJcXV9ZUUTDoZeVkIuJiImJiouKjI2Pj46PkJKVmJ2ktBZFU1xhZGdpamxucHFzdHR1dHRzcW5qaGReXFZNTUlA/zVdXFhgX1lSRLadl5ONiomIiIiJiouNjY6PkJCRk5WZoKq+C0tYXWNlZ2lsbm9wcnN0dXV0c3Jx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","8":"QyXRCi7hxSP9x+jS38zK+cLA88u4xd/Dt83ZvcXZ0sfLEPLY2ScwIe8tRjbYS1YPO1VQPTlURdVHPcLmM8Cz6/mwut3FvcTdwMgwv74xz7nT2sa60Be67S7EJUMYMztGQTtHQERMSVdHTl1VUE9YVjdGQCYnt7fCt6aququjq7eopq+xrKyxta+0vLq2xhbIzEFC+TxSRD1VUUJRWktCXGROSWhmUlpjX05HUjm7wLespKSnop6jpaWko6+ro7C0qavCs6/LzsTLPTUuS0xFVFZTU1ldUVliVVpsY15sbWVjaWM+Tk2ppquel5ebl5WXmpyZmJyinpmep6ObpbyrsMYBR0FIWV5dXWVlZGZpZWZrZ2Ryb2NvdW1gam1Qyz/XnZWamI2Mk5KLj5eRj5ablZSfoZqgq7CstygzSFJWXWNnYmZuaWlrbGtpa2hrc2todHNpaG1lPDnFnpqVj4yMjIuNjY6SlJKVmpmZnp6eqa6jtjPk10xcXFdjamZnbG1sbG1ram1oZnRsZHNzamNpZyDExJyWlI2LjI2IjJSOj5qal5ulop+praSvxbu761FIRF9gYGRmamhnbGpnaWlmYmhyZGVzcGdhamLGxrSZk5GPioiPjYuRlpiaoa2jrsypr8W3tLfCxssbMkBOWFlaYmNkZWNlZmRdXGRYXWpTXGpkWFJdXbWwyaCcmJOXlJaUlaWmnKryyLHZ7cm/t7qvu66uycPY10xaUFliZWFkZF9jX1RVWFFlTj1pY1RNXGa/sD2qopmXmJeVkZijmJi0vaOvSCqq21EIstROL7c4VE0xTV5VUV5WUmFaKk5mR7ZYaFynZXE5111mx6E9tpqamZqUlZaYoqCktM8XvElS0zJQP77bRvCrOUy8P1FNUlteTF9oSE9fWkffVUNfR6lqarnQZmWlqVq2mpqhoZKTnp2cmqwVrbg/UUe6TVfGueo8ra7fuMnC1EhATVRYXV5iXFpjX1BLWWlOqGZsIapca66dUjyamq2jk5qjlpqooaOutLzKv9cp4O7DNSm/GEZAFD1YV0tRW15WS1RcVS5OWkk5YWzEXXRiR11uU6NAF5qZlZKSj4+Pkp+bmbU3ydw9V0jMRBnB0a+xxcTO0VBdT19rY2JraWRcXmBOP0nHWmOeUW1ZtUJuJqFEtZ+flpKVlpCSnKKbqDy6J1s8SFlVN7VRSaOuSSSst1hXu1dkTVhgWUhVXcHWXMe3Zi6zaGhDzWxqpMxgupmepJmTkpefm5ikRMioUWNL1lphP7s5SryutcTAusjSQFc4Ql9eU0taYEMqWFW/VWerUmxPuldrvKJT8JufqZyWn5+Wpq2krcM+uiJD0DohvLfwHKS0Pie02WBROlxiX1ReYFRUUUJFNQrAXmCeWXJRuGBtQa1JCaidmpqUl5WQn6Ofp7hNNhtOUlZFuD5NqqbRxaqsOEG7UVtPU2BiTVlgTDtXScQ/SmHOw3FhG15uZMFTYb2jr6WWmJWSlpiZmaa2q8juLkoh4CAcxays2a6h3hW++VBaTV9lW2NoX1liZVFHXGVmsmF1WdZickueUVeZkJyajIeOkYqOlpueqcbWRFhTUllYTzM/OM7DxC8k8U9WXWFjaWpraGhpY2BZVkxbWLBUaTWzXmavplDLlpWflIqNj4uMj5GTmaGjsRblKFJMR09NTT1HTUVOUVldXmNmaGlpa2tnZ2diX15aaVhHcGlPZG5j11ReoZigkomGh4WChIWHi4ySnKapukxIOk9WUDVDUDwrTFRUWWJoaGtvbnBwbXBtZ2ZmX2NjRmRqVVRlZjfQV72ZnJiNiYmGhIWGhoqOj5WipqwqQjBLVUw+T08tQ09PTVhiYWVrbG5vcXFubm5sZmFqaEpgblxGZmlF0VxBnp+jlouJjYmEhYmKiIuXmZSk+7SuSlXDJFs/zUZRQkFXV1xjYGdsa2prb2xma2lgZGpaVmtkTF5nWOdPUa2kpZqTj42MioqLio6Qkpecpq2v5iTkOUJDKitLQiZHUlZVWGRnYmdtbGlqbGtkY2ZhYVhVY1lKWFlPIDo5rqinmpaTkI6NjIyNkJKUmJ+psbsrS01RVltbVllaWVdVWVpWWF1aWV1dWFlcV0xVVFRVQlleTlNZXE45Ujq2tq+impmYkpGUk5KVmZuep6+ywTIzLUtNRkpOTkZLU0lLVlVSVVpaWVlcWlZZWFFSWFZKVlxRVFtWT01LMtS9q6aimZaXlJKTlJWZnJylsrK9Ezo7RVFMSFNTSkpVUkdUV1BSW1tTWF1ZVVZXVE5ST0VLS0M/QEIwHifWwb63rqmnpaGfoJ6eoKGipKmtr7jG0uooQERES09PT1FTUlFSUVBQT01MS0hDREQ9Nj8+Mjg/PTg6Pzg1MyYX6NPJwLu4s7Gwrq2tra2trrCytLa6vsLK1OIWLDY9QkZKS01OT09PTk1LSUdDPzo1LiQT9+jh2tfW09PT0tLR09HQ0dDQz8/Pzs7Ozc3Ozs7Pz9DS1NXZ3eLo8AcUGyElKSwtLzAwMTEwMC8vLCorKSUkIiEeGhsXEhAKBPz08ezp5+Pj4d/g39/f4ODg4uPk5ujp7O3x9PX3/P//BAcFBwkKCAgLCQoLCAsJCw8LDxASExMXFxgYGhoaGhkZFxQUEg4LBAH58/Lt6unn5uTk4+Lj5OTl5enq6+7x9Pj6AQQHCgsOEA8PEhEQEg8REA4ODgwMDAsJCQoIBwYIBQYDAgMEAgAEBP4EAgIEAgUAAQX/AAH+Af77AP78/P37+fn49fX19PHx8fDv7u/u7u/v7+/y8/T39/v9AAYECg0ODhITExMUFhYVFRYVEhQUDw8PDQoKCAcFAgIEAfsBAvv8A/79AQMC/v8AAf/9+//69/n59Pn18/X48/T29PX3+PX5+fz1+QEC/fr7BQT2AQkCBw3/Bv0MCw4JCxMGFvYUGAT9FRMKGBAMDhsSG/kXHeccG+4bFhP4GxH1ESnzEiPgEAX8EAYW5Rvz5R7jChL04gD05PPn6PTk7gcF4fDn/wTtAhLwEiH+CCMVDR307hgb4uQYCOEBC+Xn6ewb0x0U0Rvo6QXgDvUe3ff1C+4l5TAcKPszKAkgKs044uXZ//Ho5RjV5R3V8SXx5Rgj7d8sFNob8ezZ/N3w3ewT2x3WGhMM9CIcFyISGQgYDAQg8hMO6Afl9uHn8e7gDOTtFusX3DzbJzH2MhggKOoh7hTdBg7VE+nxCOIZ5AYf1Cfl5hX4Cuz3ARDn/hDh5SLWGO3fExnb/hToERQZ9hkFIu34O9swJRwfFxsj4xoN7OnjD9Hw3+fWFNXs8dnp8ejmAgvm8QkQ+ugNGOMUDPTpHwfw+SAP7Cn4Fx0AJ/sXHRAl2yv3GuEm3wsH2ibWGPjkIuMd5ijcJuIOD/vvE+3uC+kV6Q8Y5hTpH+Aa9PkQ5yLZJNQtzynTJdwd3w/zDuUe3iLcG/L0DegT/AD8G+wV/xv39yDoGQcNEQr2HPr2FfjzBP8U4CLoF+wa7wgJEu4G/PkS4CPbHugO7/QQ5BXqCf0K7R3pGecU+QvpINwf4BTl/OwA5BHpDugV9AIJ9BXqHuYi3iPqEewg3SM=","9":"QD88OjYwKRz64dbOyMTBvry6ubi3t7e3uLm6u72/wsbK0tvpEyYvNjxBRUhLTlBSU1RVVlZWVlVTUU5KRDws8M7AuLKuqqimpKOioqKioqSlp6msr7O5wc7oJzpDSU5SVVdZW11fYGFiY2RkZGRkY2JgXVpVTUEiyriup6Kem5mXlpWUlJSVlpeYmpyfo6ettcDZLkJNU1ldYGJkZmdpamtsbW5ubm5ubWxraWVhW1NA1rWooJqWkpCOjYyLi4yMjY+QkpWYm5+lrLXGEj5LVFpeYmVnaWtsbm9wcXJzc3Nzc3JxcG5qZmBXQ9KypJyXk5CNjIqKiYmKiouNjpCSlZiboKatuMsnQ09XXGFkZ2psbW9xcnN0dXZ2dnZ2dXRyb2tmXk8RtKSalJCNioiHhoaGhoeIiouNkJOWmp+lrrvaN0tVW2BlaGttb3BydHV2d3h4eHl4d3Z0cm1oYFIcsaGYko6KiIaFhISEhIWHiIqMj5KVmZ6lr78NQ1FZX2Roa21wcnN0dXZ3eHh5eXl4eHd1c3BsZlxJyqiclI+LiIaEg4KCgoOEhYeJjI6SlpqgqLLGLkhTW2BlaGttb3Fyc3R2dnd4eHl5eHh3dXNwbGVcSs2qnpaQjYqHhoWEhISFhoeIioyPkpWZnqWuvPREUFlfZGdqbW9xcnN0dXZ3eHh4eHh3dnRxbmpiVj/Ap5yVkY2LiYeGhoaGhoeJioyOkpWZnqStut0+S1VdYWRoamxub3BxcXJyc3V1dXZ1dHJwbGVfVCm3p52Xko+Ni4qJiYiIiYmJi42PkZWan6izxStIU1xgZGhqbG5wcXFycnJzcnFydHNyc3JubWdeUya3qJ6Wk5CNjIqJiYiIiIiJioyNj5OWm6Knsc0qPE9ZXWNmam1ub3FycXJycXJwb3R1c3Vzb21nW0jmrqOgmZeVk5ORkI6Mi4uLi42OkZacoKevu8obMTNJT1ZfZGdpaWpra2ppaGZnZ2dlbXVzdHRqYVw1r6Ocl5qenZubl5ORjoqJiYiKjpKWnaWtt8nFvtDXKk5WXmVqbG9vbW1ua2tsaWlqaWp0d3V1cGFbTrWknZeYnZ6cm5WSkIyKiIaHiYyRlJukq7TBvbzI1zJLV2Fmam5vb25tbGxsa2ppaWpobnZ2dXNnVEjIpZ6alpqhoJyYko6LioeGhoiLj5Wbn6autLy/ucUvTFpiaGxucHFvbmxqa2tra2pqamhoc3VzcWZBz7ChnJmWmJ2gnZiSjYqIh4eHiY2SmZ+orrW8usTV5UZVX2hrbnFxcXBtbGlpa2tqamhoZ2RwdXFwZjS+rKCdl5WWmp+el5KMiYiHh4eIjJKYoKiut7rC0tQzTVdiaW1xcnFxcG5sa2lra2pqaWhnX2t1c3FqP7KqoZyWk5SXnqGZkoyJiYiHiIiLkZieqK+4vcnWzCpKVF9nbG9wcnJwb2xoamtra2lpaGZjaHR1cGxcw7atoJmWlpmdopyTjoyJiIiHh4uQlZukqq21vbjE6jxPXGRqbXBwb25tamhpamtramlnZ2JgcXdzbl+4pqagmJOTmKCrpJePjIqKiYiJjJKaoqeutLvCw8XPJk1ZYWdrbm9vbmtpaGZlaGdoaWZlZV5fdXdwaVOnpKGbk5GUm6axopWQjYuKiYiKj5afpq6zuMPEu8jPHU5cZWlsb25ub2tnZmRmaWlpZ2ZlZVxednhtZk6mqqebkZCXn6asm5KQjo2Kh4iKjpedoqq20NrAvcDLLU5aYGltbnFwbmxpaGVlaWhoaGdoZ15keHdpYEOor6eXjo+Zo6ajmJGQkIyIhoeLkJidn6i1zda5urbDRlJYYmhtb3BvbWxqZ2ZmZ2lqamZmZ2FRa3tzY1/LrL6gkYuPoKSioJOSlZKMhoaJjZOYmqK05BvQv7/G2T5MWmVpbHBwb29sZ2ZmZ2hoaGVnamdbb3tyZF/KrLafkYyTo6aln5ORko+KhoaJjZSYm6Ovwc+7tba/1T1OWmRobW9vbm5raGZjZmlpaGdnamdcYHh5aV5RvLWnlIuNmqajnpmYmZWNiIeIjJCTmaGz09nLv7y4w9okSVxkam1ubm5taWZjYWRnaGdmZ2hmWWZ6dmVfS868oZKLkaKlnp2bmpqUjImIi42Pk5mjssDH09i9u8XQMUVVYmdrbWxtbWlnYWBkZmRkZGZpZltkeHhpX1YywqGSi4+doZybnqOfl5CLiouLjo+Un67Cy/Yh4eXdxNM9VV5jam5vcG9samZkZWFjZGRlZ2ViWXB6bF9iUTCxmY6Ml52Vlpqfn5uSjIyMi4uMkZihsr3YPjIiMBnVNklVYGZqbm5vcG1oZWRjYmNjYGNoZlpneHNmY11P36GTjpSZlZOUm52VkI2LioiHiYuQl56wws5CSEdBM0xZX2ZpbXR1dHR0cm9raWZnZ2RiZGNjWmBxbFxeVjbDoZWQk5aPjpKSk5GNioqLiYeJjJCWnKe9FEZRT1JWW2FjaG1xdHV1dnVzcm5rbGhkZWRiYF5XYmxjWl5ZNLilmpSUkY+PkI+OjY2LiYiIiIiKjZCXn6m/LUtTV11fY2dqbnFzdnZ2d3V0cm9tbGhmY2JfW1ZdaWBUYVxAx6uhmpWTj4+Rjo2OjYyLiomJiYqMjpOYoKzAKUdRWV1gZGlrbnFzdHV2dnV0cnBubGhoZWFfXFRiZlRbZFc84remnJiUkJCQjoyNjYuKiouKiYuMjpKWnaW25StPWllgZWdrbm5ydHR0dHV0cW9ubWhmY2JdWlNWZVtOYl9HNeO3pJualZGSkI6NjY2Li4yLi4uMjpCTmJ6otNZFT1ZdY2ZobG9wcnR0dXR0dHJvbmxpZWRgWllRTWBVQl5cPSEYuaSem5SSko+Njo2MjIyMjIyNjY+SlJqgqbfdQlBXXmNmaWtucHFxc3Rzc3JxcG1saWVjYFpYU09dVEZaWEAbD7mloZuVk5KOjI2Ni4uMjIyMjo6Pk5WZn6m4yjlRWV1iaGlrbnBwcnNzc3NzcW9ubWlmZF9cV1JQV1NFVFQ/MhXKr6ajm5eVkY+OjYyLjIuLjIyNjpCTlZmfpa7CEkJTWl9kaGptb3BxcnNzc3NycXBvbWtpZ2RgXFxcV1VVUkpEO+bEtqyloJuXlJKPjo2Mi4qKioqLjI6PkpWZnqSsut0/UFpgZGhrbW9wcXJzc3NzcnFwb25samhlY2NgXVxaVlJNRDHmxbWspZ+al5SRj42Mi4qKiYmKioyNj5KVmJ2jrLrkQFFaYGVoa21vcXJyc3Nzc3JycW9ubGpoZmViX1xbV1JORzkg1cCyqqSempaTkY+NjIuKiYmJiouMjpCSlpmfprDFLUpWXmNnamxucHFycnJzcnJxcG9ubGpoZWNhXlpYVlBLSD8w/dXCta6oop6bmJWTkZCOjYyMjIyNjo+Rk5aanqStu+hAT1lfZGdqbG5vcHFxcXFwcG9tbGpoZWNhXlpXVFFLR0I2JO3RwbexqqahnpuYlpSSkI+Ojo2NjY6PkJKUl5ufpa69B0NSW2FlaWxucHFyc3Nzc3NycXBubWpoZWJeWlVQRzwr4si9t7GsqaWioJ2bmZeVlJORkJCPj4+Pj5CRk5SXmp6jqrbRN01XX2Roa25wcXJzdHR0dHNycW9ua2lmYl5ZU01DMQDPv7i0sKypp6SioJ6dm5mYlpWUk5KRkZCQkJCRkpOVl5qdoqmzxyxJVV5jaGtucHJ0dXZ2dnZ2dXRzcnBua2hkYVxUSz0NxriwqqWin52bmZeWlZSTkpGRkJCQkJCRkZKTlZeZnKClrLbJKkZSWmBkaGttb3BxcnNzc3NycnBvbmtpZ2RgW1ZPRDb5yby0r6uopaOhn56cm5qZmJeWlZWUlJOTk5SUlZaXmZueoqatt8klRFFZX2Nnamxub3FxcnJycnJxcG5ta2lmY2BbVk9FNfTJu7OtqaajoZ6dm5qZmJeWlZSUlJSUlJSVlZeYmZyeoqWrsr7YMUZQV1xgZGZoamtsbW1ubm1tbGtqaGZkYl9cWFNORjwt8c/Cu7axrqupp6Wko6Ggn56enZ2cnJycnJydnp+goqSnqq6zusXfKTxHTlNXW11fYWJjZGRkZGRkY2JhX15cWlhVUk5KRD01JfbXysO+ubazsa+tq6qpqKenpqampqampqeoqaqsrrCytrq/xtHoHC86QUZKTU9RU1RVVlZXV1ZWVlVUU1JQT01KSEVCPTkzKx4A49bPycXBvry6uLe2tbSzs7Ozs7O0tba3uLq8v8LGytDY5P0aJi4zNzo9P0BCQkNDQ0RDQ0JBQD8+PDs5NjQyLysnIx0VDPru5+Hd2tfV09LQz87NzczMzMzMzc3Oz9DS09XX2dzg5Oju9f4IDxQYGhweHx8gICAfHx4dHBoYFxUSEA4LCQcFAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==","10":"Mssl1RTq2iXkLNEtJtUoIiTtHDTeK94qB/rsMsQvFOLhGPvl7+Xwzi7fzCHu4wEn2SYh+SznL90w/t/tOL02480X2u/u3iDYBxrjK9ofMc435ewdHArqCDTJMdoh2/Mp0yLf+hjyGuIQJOsb9+4BK9wY9wkj8egc0jbS8BfRKgPPNMw1/eoxzSkt1ecXI9bqINzdIhTILR3QK9ka1iz90CQxyyj26xHeHNMLGfLu8uon/dYXDOUj5+IgCxrZGynXJBngGhbo+B8B6SYc/PYq4Pcq5PTwEv3XItfhIeff+hsX8Bsh2yIh0g0i7vjpJQ7vI9cRINXoHQj78STl9zDr1yom0u8p39obJdn/LxvdGSnv/h4U/xEPJeL4JQzY5iDw3eAX5eAT5Nn96e/g+yDVFybh5BUZ2N4YA/rx8Crs+CEK3xwe3NweCNkR8uUn+vD8GynU+CnqERwTHeEiLNPzIRza2yPy5xTxDhnuFgLeFiDe1Aot6dEoK9ztJiPh9iHeCxf85w4dDRAZ9gEsEQYdLzvqCj4k3Scl7+UgIuwaGOnsCvDb2Pvw4ODX7wzc0N7r6Nvd6eMUC+8ICewgE93rIA3t/fUdHgzrFCcQBxsUIzsuHTpDPjM7PTMxMzIh8zQs5A4UBeHW2cvG1sXAxsTDxMHExcXEyMnHztvSz+0W/P0nJCY3NSoxQjstO0Q7OUdLQUZXVURPV1E/Ozso1NvCucPBt7aysbetp6yyqqass6ysuLezws7H3SQnKUFJQERPT05OU1NNUFJQUU5RTVJWSU9eWkpRW0wVLyW6r7WvpaiwqaWoqKekpKOkpKamp6ixuLa4yhAyLUJMTlFUVldbWVxaWF1aVFRUVUtNUkhMT1pgVFhhW0c+MbKoraWcnqajnJ+loJ2hoZ6dn6SjpKirt87QAS09SUtGTlZZWVlgX11fX1xbX1xWV1dTVFVRX2hgXmRjVEAzsqKkoJmXmZuYmJuYmZucmZecoJyfpKmvtfQ8KkJWVVlcXl9jZmVjZ2dlZGFhYV9dWllYWlZebGlkZ2ZcR8Sml5aWkI+SlZWVl5aVlZaUkpaXmqCor7cnSUxNUFhYWmBiYmZpbGxqaWlnZGNfW1xfXVhYXWtvaWZmYUq7o5SRkZCOkJWYmpqYmJiVkZGTk5ecoq7FLENOUk5QVlNWXGFiZmxsaWlraGFgY11ZXl1YXV5db3RrZmhf5KiZkI6PkJCWnaGioZyYlZCPjo+SmKKtzz1JTE5HODU9RE9aX2ZrbGxqamdgXVxcWltcX2RfVHF8cWNpaUComIyMlpWOlKy6qKKdlpKPioiLkZeerdhIU04/GBDUzxJDVmJqbG1vb2xlY15cXVxaX2RlZFZpfHdhYWtZrpuPi5Saj4+iwqmcm5iTj4uIi5CWmqXPSk1OQzYu4NLWQlhfZmtub25rZWNfXFtZXF9jZWJYc35xX2hrPaKYjI2Zl46VuL2jnpuVko2IiIyRlZyvL0pORzsw5sTCGktZYWltb29ta2ZhXVlbXFxeYWZmWGV7d2RhaVmynpCLlJ2SkKC9rqGblpOQi4iKkJWcp70/VE9CJxjcy9s0UV9nam1vbmtnY1xaW1laXWBlZV1feHtnXWpkvZ+Si5Sek46e07SgmpiVkYuHiZCVmaLAR1FKQDgY28bEMFRfZGptb25rZ2FfXlpZW11iZWVXan12X2RsVqucjoyanI+Srcmpn5qVk4+Jh4ySlput2kdPTD/6FNfD2UJYYGdsbm5ta2ZgXFhaW1pdX2VmW2F4eGVgaFy1oZOMlZ2TkKHDqaCcl5SQi4iLkZSYqM9CTkhHPjDXwRlDU15la21vbWpoZF5ZWlxaXGBkZVZqfHRhZGpUq5yOjZubj5Ouz6acmpWTj4mHi5SXmqvzTE5JOi0n4svqR1ljZ2tucG5qZ2BdW1tYWWBhY2NYX3h3YV9oW7qikouVnZGPnrWnn5qUk5GMiIuRlZunwztSUkNBPSIaL0VXYGdrbW9ubGljXlpcWllbXmJjXlJxeWpdZWMPqZiMj52VjpWpq6CalJGRjYiIjpSXnrAxUlROS0pHQjpJV2Noa3Bycm9ubGVgX1taX19bX2JaZ3RsYmVhNa6fkY6Tko6RmJqYmJOPjo2KiYuPk5qnujZVWFZWVlZVWFtiaW5vcXNzcW9rZmRkXVteXFtgWVlub2NjYk3Tq5aOkJONjZKTlZWSj46NjIqKjJCWnKjQQFNbXFtcXFtfZGhsb3JzdHNycGtpZl9gXVlZXFxPWWxpX2FeRdCtl4+SkY2NkZKSk5KOjo6LiouNkJScqb1FU1heXWBfYGFjaW1vcHJ0dHJvbWlmZF9bWlhaWU9VaWlfYV9KErybkZSUjY2RkJCTkY2OjouKi4yOkZiitRlHV1xgYWBhY2hpa29ydHRzcnJvamdlYl9aV1laUVRnZmBhW0k0upuTlJGPjo+PkpOPjo6Ni4uLi46TmJ6x2EVXXF5fYWNkZmpsb3Jzc3R0cm9tamVjX1tYV1ZPSltkX1xcVEgsrpqXmJOQkJCQkpGOjY6Ni4qLjI6Slp2rwjpOWF1gYmNmaGtucHJzdHRzcnBua2hkYl1aWVVOUWFhXF5aUkkDqp2cmJOSkZCRkY+NjY2Mi4uKjI6RlZymt/BCUlldYGNmaWtub3Jzc3RzcnBubGpmY19cW1dQTl5gWlxZUU86t6ShnZiWk5GRkZCOjo2MjIuLi42Qk5iep7cFQlBZXmFkaGpsbnBxcnNzcnJwbWtpZmJfXFdUTUtaW1dZVlJQQ8uuqaOem5eVlJOSkI+Ojo2NjYyNj5GUmJ6lsckeRFJWXGJkZ2psbnBxcXFxcW9ubWtpZ2RiYF1fY2FfX11aVU0ryrmspp+al5WSkI6Ni4uKiYmJiYqMjpGUmZ6mscItS1ZeY2hrbXBxc3R1dXV1dHNycW9ta2lmZGRiX11aV1FMPwfJt6yln5qWk5COjYuKiYiIiIiJiouNj5KWm6GptthAUVthZmlsbnByc3N0dHR0c3JxcG5samhmZmNhX11ZVVJJOR3Lua6moJuXlJGPjYyLiomJiYmKi4yOkZSXnKKrueVDUlxiZmlsbnBxcnNzc3NzcnFwb21saWhmZGJfXlpWU01EMwnMuK6moJyYlZKQjo2Mi4qKioqLjI2PkpWZnaOtu/dDUlpgZWhqbG5vcHFxcXFxcG9ubWtqZ2VkYl9cW1hUUU1EOSvjwrWupqGdmpeUkpCPjo2MjIyNjY+QkpWYnKGos8YvSlVcYWVoa21ub3BwcHBwb29tbGtpZmRjYV5bWldTUU5HPzco1sG2raeinpqXlZORj46NjYyNjY6PkZOVmJ2iqbXNNEtWXWJmaWttb3BwcXFxcHBvbWxqaGVjYV1ZVlNOSEM5KvfZyLy1rqmlop6bmZaUkpGQj46Ojo6Pj5GSlZeboKavwBxGU1xiZmlsbnBxcnNzc3NycnBvbmxpZ2RhXVlVT0c+LebLwbixrailop+cmpiWlJOSkZCPj46Pj5CRkpSWmZ2iqbPHLUlVXWNnam1vcXJzc3R0dHNycXBubGlmY19aVU5EMwPNvreyrqqopaOhn56cmpmYl5WVlJOSkpKSkpOUlZeZm5+kqrPEH0RRWmBkaGttb3BycnNzc3JycW9ubGlnZGBcVlBHORfPv7eyramnpKKgnpybmpmXlpWVlJOTk5OTk5SVlpianaClq7XFHENRWV9jZ2psbnBxcnJzc3JycXBubGpoZGFcWFFHOQ/LvLWvq6elo6Gfnp2cm5qZmJeWlpaVlZWVlpeXmZqcn6KmrLTB6jpKVFtgY2Zpa21ub3BwcHBwb25ta2lnZWFeWlVORjoa0sO6s6+rqKakoqCfnZybmpmYl5aWlZWVlZWVlpeYmpyfo6ett8geQU9XXWFlaGpsbm9wcHBwcHBvbmxraWdkYV1ZVE1DNQbOv7exraqnpKKhn56dnJuamZiYl5eXlpeXmJiZm52foaWprrbD4jNFT1ZbXmFkZmhpamtra2tramloZ2ZkYl9dWVZRTEY9LgLUxr64tLCtq6impaOioaCfnp6dnZ2dnZ6en6Cio6Woq6+zu8XXHjdDS1BUWFpdXmBhYmJiYmJiYWFgXl1bWVdUUU5KRT82KATbzsS+urezsa+tq6qpqKempqWlpaWmpqeoqaqsrrG0uL3DzN0SLDg/RUlMT1FTVFVWVldXVlZVVVRSUU9OS0lGQz87NS8lFfDd1M7KxcLAvry7uri3t7e2tra2tre3uLm7vL7AwsXJzdLZ4/UTICguMzY5Ozw+Pz9AQEBAQEA/Pj08Ozk4NjMxLisoJB8ZEgf27efi39zZ19bV1NPS0tLS0tLT1NXW19nb3d/h5Ojs7/X7AQkMDxETFRUWFhYWFhUUExIRDw4MCwkIBgQDAgEAAAAAAAAAAAAAAAAAAAA=","11":"4/jvy9IH37/uI8Ea2tIgDfDyDC4vzi88HtxNTb1CXEK5TV3ax0tHB783M7PxNri3FwK1vsnBuL7CrMDis7S84Ne/wxc15dgwPT/hQUogTEo6SUZTSjlNVVg2Q1tUSUdKU0ws0SovtayuqayinaakoaKkr6isubTLwr4jKwvXOkU2NkFOS0VQU1JUWVZTXF1RU11dWllgY2BeXV5bQCLUsaSZmJeRkJGSk5SZnZ+nsLC3x+7Y4CQ2Pj1CSU9XV1ddYGBgYmRiYWJhYV5aYWhhX2ZpYVhYUciqoZmTjouMiouMjpKWnaSrvMscOkJGQ0hKSFBTU1RYYF9eYGJgX2JhXV1eXFpaVl5oZWRmZVxUTb2el5KNiYmIh4qPkZihrbkASUhFR0U+Qkc/QExSWFdcYV9gZGFhXV9bVVhXUU9NTURGSlRmZmdqaGJcUMSdk42IhoWFhYmOlZ6u7j9NV1VPRjUR2NQnJTZNUVddYGJhYmNgYmFbWFZVVlJTS0ZJS0ZFZWlpbmpcU0O8mI+Jg4KFhYeKkZinLVFUVlZQR0IgwL/E2TFLVVpfZWZoaGdmZWRgXVtUS0Q7EfoU1c/izyYlWGlobW5iVEO3npKMhoKDhIWKkJejwENTWF1WUU4/LigKJjhFUlldYmVlZ2dmZmRjYF1aU0xCEM7Iurm9ure/xNhCX2drb2thUNanmJKMh4aFhoiNk5uoyjdIVFRQUkxLR0lHRkpOUFhbXmFjZGRlZGRjYV5bVUw7Hsm+t7S0tba8vclLVWBra2loXEG6o5eRjouJiIiIio6Smqa14TtJUFVaXWBhYWFeXFpZWVtcXl9hYWJhYmBfXlpUTzoazru3tLGxsbHLIkldYWNlYFJBvaiemJOPjYuKiouOkpmhrcIfRlFZX2FkZGNhX1tZV1dXWFlaWltcXF1dXVtYVEw+LNHBurWysbGutM7xT11hZmZgW0z6tKeel5OPjIqKi42Rlp2ntdU7TlZeYWNlZGJgW1hWU1RVVFdXV1hYWVpZWVZTTkQ1FNLHwby8uMDiJVBaX2RkX1tOKLusoZqVkY2Mi4uNkJOZoKq22TtMV1xfYWFgXlxZV1VWVlZXV1hYWlpbW1tZVlFLQjQk4NLKxL/JATdRXGBkZF9ZTSe7rKKblpKOjIyMjZCUmZ+mr73nOUpTWFpaWlhWVVVVV1hZWltcXV5eXl9dW1lTTkU7L/fg08fLw90/S11jZGdjW1Egvamgm5WRjoyMjY6Rlpqfp661yfY1R0tRUlFSUFJUVFlbXV9gYWJhYmFgYFxZVE1DNiH129bSzs3NPE5aZWdmZFo/z6yinJiTkI6NjI+Slp2iqK+wuMPICTQ1P0NARkdOUlZcXmFkZGVlZGRiYl5cWEw/MNPa3QrsBv3X2VFaY21sZV82qp+Yk5CPjYyOkpSdpqq1ubOyr62sr7e72CszSVBRWFpbXl5hYWJkY2RkYWBdWFFKQDQkIBshLiQqNPBEXmFrb2ZcRKibl5KPj4+Pk5mdpbGsq6qjoJ+fn6Wtufc/TlJUVVRUVllaXmBjZmZnZ2RkX1tXTUU+OD49R0VARDQYSV9mbG1jS8ShmJSQjY6Pk5mkqauspaCdmpiWmJqfsMo8VFZWV1RTUlJXWF5jZmlramlnZGFcVU9FP0dKTE5MR0M+PWFoZ2tjQReum5ORj42SmJeepqGio5yXl5STl5ufq8UvSFVXUVJTUlNYW11jZ2pqampoZ2RdWU9LTU5KTEhJT08xYmlla2hbTtuslY2OiouPkJOXnaShpJ+Yl5eXl5qgpsI8S1NYWFZZWVVaXl5kaWtqbG1qaGdfWlpXU09SVE5SUExpbGRmYVJJyqGSjo+Mi42NkJWbn56jqKSio6KgoaittNBESVJeX2BiYmNjY2RhY2NiYmFfXFlXVE9MRUNDSEQtSW1sY2hlXVHFoI+MjYmIioyRmJ6lqa2tqaSgnp2eo6u8KURRXF5gYl9hYmJlZGZoaGlnZWRfWlRQT0ZGQzxPU0RcbmpjZGBR4KeWjIuKiIeKjJGWnKGnqqilpaGfoKOlq70XOU9ZXWBiZGZmZ2hpa2tra2tpZ2ViXV1ZVVNNVVdSW2lnY2BcVCKun5OPjoyLi4yOkJKUlZaWlZaWl5mcoKauv944SlBUWV5hY2Zpa21vcHBvbm5samhmZGFgXV5fW11lZF5bWVE1vKmdmJaTkY+Pj5CQkJCQkZGSkpSWmJufo6qyvdQlPktTWl9jZmlrbW5vb29vbm1sa2loZmRjY2JgYF9cWVZTSjbUuKyloJyYlZOSkZCQj4+QkZKTlJaYmp2gpKivuMcPPEpTWV5hZGdoamtrbGtra2ppaGZlZWVkY2FgXlxbWFJJOfHCsqqknpqYlpSTkpKSkpKTlJWWmJqcn6KmqrC6yxs+SlNZXWBjZWdoaWlqamlpaGdlZGNkY2JhYF5dW1pXUkk6/cS1rKWgnJmXlpSUk5OTk5SUlZeYmpyeoaWpr7bD5TRFT1VbXmJkZWdoaGlpaWhnZmVkY2NiYWJgX15dW1hTSzoEw7SrpKCcmpiWlpWVlZWWl5iZm5yeoaSnq7G5xNwpP0lPVllcX2BjZGRlZGVkY2NhYF9fXl1bXGFhYGFhX1xXTjPVu62ln5uYlpWUk5OTk5OTlJSVl5ibnqKnq7TA0zNATFNYXWBiZWdoaWlqaWhnZWRjYV9cW1pZU1VjYmBiYV5ZUTO0qaSdl5STk5OTk5OVlZaWlZeXmJqeoqavwNUmP01QVVpbX2FlZ2dpamtramhnZWNgXFlXVlFOTUpCWmJdX2JgWk85s6OhmZSRkZGQkZKRk5WUk5OVlZWYm5+ns8kkQE9VWFxdYGNlZ2prbG1ubW1ta2hlYl5aWFFLS0VCOhZMXFdZW1pVSyuwoJ6Yk5GQj5CRkpGSlJWVlZWWl5udoqu55DpMVVlcX2FjZGdpamttbm5tbWxqZ2RfW1lTTEdDOjEmFkFWVVVZV1NH3LChnJiTkY+Pj5CRkpOVlZaWlpeYm5+krLroPU5VWl1fY2RlZ2lrbG1ubm5ubGpoZWBcV1JLRToqIwfRxEJSTVVZVE9JBauhnpeTkpCPkZGSk5SWlpaWl5eZnJ+krr7rQk9UWV1fYmNlZ2lrbG1tbm5ubGpoZWJeWFJNRjolGNXHzcPHSk9JU1VNRzG2paCclpSSkZKTk5OUlpaWl5aXmZydpKy44j1NVFhdX2FiZGdoaWtsbG1ta2tpZmNgWlRORDwuAdbLxLy9tLZHS0lbW1NTS8isqqCZmZeUlpaVlZaWlJWUk5SVlpmdoqy61zZIUlZbXmBjZ2lqbW5vcG9vbm1raWZiXltTTUU5KuLGwbuxtjc8QFRUTEo9u6mlnpmYl5WWl5eXl5eWlZWVlZeZnKKrts83RU9UWFpdYWJlaGlrbW1tbm1samlmY2JdV1ZOR0Ev6tLGwbm+Jis+SkpIRj/St7GnoZ6bmJeWlZOTk5KSkpKSk5SWmZ2iqrXIJEJOV1tfY2Zpa21ub3BwcHBvb21samdkYVxXUko9I93Xw8LV0+cQIhjl1cK4samloZ2al5WUkpGRkJCQkJGRk5WYmp+lrLnWNkpUW2BkZ2psbW5wcHFxcXBwb21raWZkYFtWUEU0Dg7Tx9HR087U0cPCvLawq6ein5uZlpWTkpGQkI+PkJGSlJaZnaKoscEcQ1FZX2Rnamxub3BxcnJycXFwb21raWZiXlhSSTzszs/Bvbu+urm9ure1tLKuqqajoJ2amJaVk5KRkZCQkJGSlJaZnKGmr73qQE9YX2NnamxucHFycnJycnFwb25saWdkX1pUSzssD87Dvry4traysK+vraqnpKKfnJqYlpWUkpGQkJCQkZKTlZeanqOps8kwSVVdYmZqbW9wcnNzdHR0c3JxcG5samdjXllSRjke0b+5trGuraupqKinpaSioJ+dm5qYl5aVlJOTkpKTlJSWmJqdoaeuu948TldeY2dqbW9wcXJzc3NzcnFwb21raGVhXFZORDLgxry0r6ypp6Wko6Ggn56dnJuamZiXlpaVlZWVlZaXmJqcn6KnrbfJIEJPV11hZWhqbG1ub29wcG9vbmxraWdkYV5ZVE5GORvVxb22sa6sqqinpaSjoqGgn5+enZ2cnJubm5ycnZ2foKKlqKyxuMXhLkFLUldbXmFjZWZnZ2hoaGdnZmVjYV9dW1hUUEtFPTMf4s/Evrm1sq+tq6mopqWko6KhoaGgoKChoaKjpKWnqaywtLrD0PsvPUZMUVRXWVtdXl9fYGBfX15dXFtZV1VTUExIRD42Kxbm1MvFwLy6t7W0srGwr66ura2tra2trq6vsLGztbe6vcDFzNTjDSUwNzxAREZISktMTU1NTU1NTEtKSUhGRUJAPTo3My4oIRX/6+Ha1dHOy8nHxsTDwsLBwcHBwcLCw8TFxsjKzM/S1drf5u/9DRYcICMmKCkqKioqKikoJyUkIiAdGxgVEg4LBwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=","12":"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","and":"LcId4cwJzUHdtDNJz7UTO93MLOLRS+W5Nkr8zCFBTynAQkcjHdY0CidEsxtSwrdEH7XuMMayNUO1xDzMISW3AkTozAgtLdAq7wVCxcZBRce/QTjiFb07Q8XN6jfeNuS1XE2nS1Xl3jsQw0dKrNFQMrjfNMzRO72yMNe0t9nHvwjDx9HiwtDZucc0+cfNL0skD0ZC6kZQvsBVSb9DUUAzVlS4W2W1LWE2xEtBvypKsulJtrrbu7W7t6ez1KCpL6WiK7eiwjKtsycRwNFLMQtISEhNO0xQQ08/IldR1TRQPjJEPRPgYFqkSGEfv+QD5BHOscQ81rXBwwTKsrO6xrKnrti5qM3GsiLFsyfXMcf/T8IgWjC8VFw5PFVPTFcq5FpU0z1SNU5GSV31PWE1sEkyscAeraZNFZm+TKOku6aeurKWpDyspMTZzDIwzkBRMytVVABMYFVFUFZYV0ooVFYoFizvNDiztUg8p0larC1aw6xC+aLOJKXKP728NjG2wumxsL2ttMKswS/CvvpFEbIkT8C3LUAszyhAQ09Dwk5ePr1GWE8UQUtDW0PCW2hjNGRsWFtb1whNyp6qMKSduKuaqaiYl6GblJmfmqSsobbvsf9D2uNMUCxHV1RaVFxiXlxdYVdUYU8+XlwwT2BSTlxsXVRsYkZRT9ukqragm6Cko52coJuZm5STmpaUnJygsayq70jX2lVMT1xaV2NrY11pbGNeY2FcWlFPWFVETE9RTdVlbTthb2FRVUKqqaaUlJmVlJaYl5malJOUk5CQlJKZoaSzETQ7UVVSVlpdYGJqaWxwcHFwb25paWRfYVtYWllaVk9XamleaG1mXFHPp6SYjo6PjoyMj4+PkI6LjY2Ki42QlZqgrN82RVZWWF1hY2ZobHBydHR0dHRybGtpZWBdXlpXV1RGSWRdUGRiVlNJtqCglo6PjYqMj42NkpOQkZSQkZKSlpiirbgqR1lcXmNjZmdmamxsbnBwcHBvbGtnZF9aWFVLSE1LPUtnXVdoZVxWQ72hpJmOkZKOkJGQkZSSj5GQjY+QkJSbnqrE50ZUWFheY2BlaWpub3BycnJwb25raWVgYFxZVlVRTFNaY2BiZ2JdU/ezoJmSjo6Mi42Njo6Ojo2MjIuLjY6SmJ2pvAM9T1dVWmFgZGlsb3J0dHV2dHNybmxqZ2VjYmBgXVlYZGRfZ2pjYVw+s6mdkpCPjIqMjIuMjYuLioqJiYqLj5KXoaq3EztATVNUWWBlZ2xwcnR1dnV1dHJvbmxramlpZ2dmZm5sbHFwbmtmWS3QpZWVkIyLiomIioiHh4aFhYaGh4uNkZqdprG/1Pc/SlJbYWdrb3J0dXZ3dXRzcXBubWxpa2tmZmdra2pvb29saWNSNLSfmJOQjIuLiYmJiIeHhoWFhYeJi46TmZ+osLfO7C1MUVphaGxvc3R1d3Z1dHNwcG9sbGtqaWllZm5qaW9vbGlmVywLqpiXlI+NjYyKjIuJiYmIiIiJi4+QlZ2iqrnK2DlJS1NdYWNqbG1wcXFxcXBtbWtnZ2ZkY2FhXlpnamNrb2tpaWFFP9SinJuVkZKQjo6Ni4mKiIeIiYuPk5igrrnQPkFFVFhZXmZnam5vb3BxbmxsZ2NhX1xbWlZWVU5DSV5aV15eW1hP1bKzpJ2cmpeZmpeVlpWSkZCPkJKTl52jrMAYIjtLTFJYW2BjaGtsbG1ubGpqZWNgXllUVVBRTURCMxY8WFhWYGNeWVQYsq+jm5mamZaXl5STkpCOjY2MjZCTmJ+qv9o9R01VVFhfYmVqbW5wcnFxcG5saGdhXV5bWFdUTk1PMD5eWlReYltUUc+qrKSZlpiWk5STkI+PjImJiYmKjZCVnaax0EBHUlhbX2Roa29xdHV2dnV0c3BtamdjYV1WWFREODvMyk9DKlJbT0tMxausopaVlpOSkpGPkI+Ni4uLioyOkJabpbjaQU5YXF1iZGdrbnBydHV1dXRzcW9saGVhX1tVUkw/O+nOPTkyRlFQRUTztbCjmpiWk5CRj46OjYyLi4qKi4yOkpeeqLsfS1hdYWVoa21vcnN1dnZ3dnV0cm9saWVhXVhSSj8p2ssqGN89SEU+ONe3sqWcmpeUkpGQj46NjIyLioqLjY6Slpuls9E3UVteY2dpbW9xcnR1dXZ2dXRyb21rZ2NfWlVQRTfp3TklFj5KSUBCCsC3qKCcmZaTkZCOjoyLi4qJiYqLjI+Tl56quAhIVVtiZmlsb3FzdXZ2d3d2dXRycG1qZ2JeWVNJOSzGwiPI0Dc7NjY5ybq1pp+cmZWUko+Ojo2Mi4uKi4uMjpCTmZ+puyVGUl5iZWpsbnFzdHV2d3Z2dXNycG1qZ2NfWVJORBnkQCT5P0VEQUD2w72rop6blpORj46Mi4qKiYiIiYmLjZCUmqGsxzZMWGBmaWxvcnN1dnd3eHd2dnRycG5qZmNdWFFFLdfW78nRJDIyKiPNu7Soop2ZlpOSj46NjIuKiomJiouMjpGVmqGsxDFNWWBlam1vcnR1dnd4eHh3dnVzcW9saGRfWlJKONzi58jJ3fXi7N2/ubSppKCbl5WSj46Ni4qJiYiIiYmKi46QlJmfp7jgQ1VeZGltcHJ0dnd4eXl5eXl4d3Z0cnBtamZiXFRRSz43Mify49HAubStp6KdmJWRjoyKiIaFhYSEhISFhoeJjI+TmJ+pvjFQXGRqbnF0dnd5enp7e3t7enl4d3VzcW5rZ2NgW1ZSTktBPTUf4svAs6uln5qVko+MioiHhYSEhISEhYaIioyPk5ifqLgVSlhhZ2tucXN1dnd4eXl5eXh4d3Z0c3Bua2hlYl5aV1VQTEpDPzIo3MC1q6SdmJSQjYuJh4WEhIODg4SFh4iLjpGWnKSwzkFUXWRpbXBydHV3eHh5eXl5eHh3dXRycG1raWZiYF1ZVlJNRj0u28C0qqOdmJSQjouJh4WEg4KCgoKDhIWHiYyQlJqjsu1LW2Rqb3J1d3l6e3x8fXx8e3p5d3ZzcW1qZ2JeWFNMRDsq9NHGvrWvqaSfm5iUkY+MiomHhoaFhYWFhoeJi42QlJifqLcCSVhhZmtvcXR1d3h5eXp5eXl4d3Z0cnBua2hlYV5aVVFMRT0yF9TEubCppJ+bl5SRjoyKiYeGhYWFhYWGh4mKjZCUmJ+puyZOW2NpbXFzdXd4eXp6e3p6eXl3dnRycG5raGViXVlUT0g/NRvUxLuzrKejnpuYlZKQjoyLiYiIh4eHh4iIiouNj5KWm6GrvCBKWGFma25xc3V2eHh5eXl5eHd2dXRycG5raGVhXllTTEMz58e6saqloZ2al5SSkI6Mi4qJiIiIiIiIiYqMjZCTlpqgqbbdQlNdY2hsb3FzdXZ2d3d3d3Z2dXNycW9samdkYFtWT0U3Ccu9ta+qp6Shn52cm5mYl5eWlpWVlZaWl5iZmpyeoKOnq7G5xuwxQktSVlpdX2BiY2NkZGRkY2NiYWBfXlxbWlhWVFFPTElEPjgtEuHPxb64tLCuq6mnpqSjoqGhoaGhoqOkpaaoqq2xtLm/yNkMLDhBRklNUFJTVFVWVlZWVVZVVFRSUU9NTEpHRD87NTAcDOXUz8jEwL28ube3tba1tbW1tbe4ubq9v8PGyM3U4N8AHyQuMTU2Oj4+Pz9BQEBCPj5BPzpBPz05OzUzOC4qJB8T7e3m0dXPz8rIxcnExMTIxMXJx8vP0tXT590H8OgeEv8hHSALKyP8KygiKyYkMSYgLi0tIycxJx4rJzEaLC0RJx8TGuf45tnX39XP0NbT0M/Y1t3U1dn01efo9eYRH/cGLg4kJyQkGCcbISMXCxoTCuv33+3g8efV9dvn4NrkGuIsJxYkNCYuMys1Ky4tIiom8hTo6Nra3snT2cjVysrYyc3a2dbS9d7eGfwECg0nJyUrLjE0KDE2Mys3LCUxHRseGPzhFd/W4x3t2wTz5/bo9vDi9+nq7+0R7Ncg5/372h0A2wrx4d0d/NfnDAPW9xbo5RwX7ucs+OUiEv4PFgXrB+jyGt7nGNsK9t8B9g/jLBP6MSH2Kyf5Jin2BhYV4A3j4xHk1wTg2t7p2+Tk7+XaDOvdAxbiAhbt8Qkh5QEnCO0qCxseHBsbIAohIPklJO0PIhwOBhMqHSIUFiQgFgERHPAPC+Hs+Ozl4Orw2ene7t/a7OXg+uDk4vDs3ffg6BDo4QjyD+8BF/QfG/EhGBoWERsRIRcUERoRHw0LGSIaERgYFgwPCgMM8QXn8vns8eXq8eTu6OTw5+Tq8enoB+vsBe4H9/UD9Qj4+wv99wgQBfsLCPkOBvYICAT7AA4F+Q8DDBIFHxEOHhgQFRkVEQ8ODQIDBPH59fDv8+3x7+3w7/Hz8fTx+Pry/Pj3A/z7/wP//wYDAwUFBAYGBQQFAgMDAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=","e":"Eg7SJdcIHtAVFfjmIvryLtInINUgINIXKTK+QC7GNx/7G+Is7tE40eck0+8i3+QjC9MgDNIq6uwb9/jzGe/z9ijZ8/Er0OQr0u4n3OswK8E/IM8ZOsnuP8EjJdMDFufq/R731jnPIyvYIhzxHO/qMcoRNMjdOtbJMiPGMiLOJy7OM9U7I8Q9MscyIQvsH+0BJdYeHO0N6BHt7gbQMNrXK9jz6B7VDhPW5TPK2TfZ0C4TyTXcEOMpyzgZvkUDwTYwyhAv1xse3v40wzMk0A00zAs0yxUtyyXn3ifJI9Yf0tgl0tYc19/n9h7LJirGKT7C7Em+ID3NADjSJRQTIw7sKB/lChsd1jDeBiTYJSzIOB3aLxfjM+Eh1zXS1THV1QLhEckJPb3qRcXiNizBNTe/MS/GFijU0iQlvS4Q29Uq4tszzjPaERcryx0w2OYNJPzLNdYLEwsH5gJFujJAwhw1AMo51+wo1vQx1gjwNco03fsp1OU0xCMixDLVF8g42sVA0Mk51dAwB8k03+Ur1C01xy080PA3LMJBFMotMscfMsgw3hz62DnLETDKMub5IBEBBh7gBR7VGwHPK9vh5wXWHNjfIuAqyDwZ0jIy9w4uKdsu89cxztod09XZEMjVGNPVENoK5fIVEunzLvvVKyvMIC3j4SYp2h4uGT7SPj8kMT8/JDc+LCItGBfO8NLEy8HHvr7HvcDGwMvKy9Pi3uAaFegtJ/4tMCAoMSsyLjI5QT45S0lDS09KSkpMRUA9NB/UyMu2s7WurKysq6uwr7G1vbvC39XtIjI1KzxBNjpAQTs9RURBUE1NWFdYXF5eXmFfW1tYUEI01rOspZ6bmJaUlJSUlZeanaGnr7rWMUBPVFZaXVxdYF9eYF9hZGBkamdma21paGtoYV5aSsywppqTj42Kh4eHhoeJi46Sl56pux5NWV5kZ2dqa2pqamppaGhqamZrbmprb25qa2xmYFtTKLKnnZSPjIqHhYaGhYaJi42SmJ6owTNJWmBkZmlramtsamtqampsa2lvb2tucG5rbGxkXlhGxKifl5CMiYeFhISEhIaIi46TmqOx6ktXX2VoamxsbW1tbGxsa2tta2pvbmxvcG1qbWlgXVUrtqaclI6LiIaEg4ODhIaIi5CVnKe5LVBbYmZpa2xtbW1tbGxsamtua2pvb2tucG1qbGlgWlIhsaOak46Kh4WEg4OEhIaJjJCVnam7NlNcYmdqa2xubW1tbWxsa2tua2pwb2tucW1obGpfV1MmraKak42Jh4WDgoODhIaJi4+Vnqi6PlZdYmlsa21vbm1ubmxsbGxta2xwbmxvcG1rbGlfWVDmrqCYkoyJhoSDgoODhIaJjI+XnqnDQlVdZGhqbG1ubW5ubWxsa2ttbWlvcGxtcW5qa2phWFMurqKako2Jh4WDg4KDhIWIi4+Vnaa7PlRbZGlqbG5ubm1vbWtsbGprbmprcG5sb3FsaGtmWlNHvqWdlY+KiIWEg4KDg4WHiY6TmKOz90lZYmVoa21sbW5sbG1sampsbWtrcG9sb3FuaWxrX1ZSFqmfmZCLiYaEg4OCg4SGiYyRl5+qyUBTXmNnaWptbGtsbGtqbGtpbW5qbnJubnJxa2xtZVtXRrainZWMioiFg4ODg4SGiIuPlJyltyxNWV9kaGhqamtqampqamlpamttam5ybm5ycmxrbWZZVEO4oZuUjYqHhYSDg4SEhomMj5WeprghS1hcYmVmZ2hpaGdpaGdpaWhrb2tsc3BucnJua21pXFZGvKaalI+KiIaEhIOEhoeJjJKXm6rA00hWW15hZGNkZWRmZWNnaGZna29rbXRxb3RzcG5ua2BZS8erm5WRi4iHhoSEhYeHiY6SlZylssjySFVSWF9dXGFiX2NmZWZqa2pwcG50dHF1dXJxb2xkXVPJrJ+WkIuIh4SDhISEhoqLjZWanqi8Ai1JWFZaXmBhYGRmY2dqaWtsbnJvcXZzcnV0cm5ual5XQbummpOPi4eGhoODhoaHiY2Qk5qjqLTmPkJPW1haYWBhZGdmZ2xra29ucXJvdHVxc3Rybm1sYVRP06idl5CLiYeFhISEhYaIi42Rl5ykrsUtOU9ZWFxgYWNjZmloamxtbm5wdHBwd3RxdHRxa2trWkpBtaGYko6KhoaFg4OEhoaIjJCSmKGpsNA8Q1FYWl5gYmVlZ2pqa25ub29zc291dnB0dXBvbWpjVkjFq5yTkYuHhoSDg4OEhoeKjZCVmqOruSE3TFZXXWFhZGdnaGtsbW5vcHBydG9zdnBydHFuampkTkXZp5yVkIyIhoWEg4OFhYaKjJCUmKSptA48TFRaXWBkY2ZpaGtsbW9vcHFwc3NudHVtcnJta2hnXENCuKGbk46Lh4WEhIOChYaGio2QlZqkrb0lRFJXXGBiZWVoaWpsbG5vcG9wcXNxb3RzbnFybWppZllHMbOimZKOioeGhIODg4SFh4mMkZWapbG5LEtMWV9eZGZmaWlsbG1vbnBxb3FxcnBudHBrcW5qZ2JhT+zCqp2TkY2HhoWDg4ODhYaIi46Ul56uteBCT1taYGVkZ2hqa2ttbm5vcHFvb3Bxb2tycGhtbWdjYmBJ9tqpnJeSjYmHhYODg4SEhoiKjpKXnqi22kFQWV1hZmRna2lrbW5ubnBvcHFvcG5wbmlwbmVramVfWltEwLionJOQjoiGhoSDg4SFhomLjpOanqvIEEtWXGJkZ2lqa2xsbm5tb29ubm9ubWxrbWdmbGZhZWRcUlZLxbquoJmUkIyKiIaHhoaIiYqNkJSZoKq4CkJNWV1gZGVnaGhqa2prbGtrbWxpampnZWhmXmRlXF5fW1RQTBzHtqWfmZSQjYyKh4eIiIiKjY2QlZmfprLMI0VSWV1hZGZpamttbm5vcHBwcHBvbm1sa2doaGJhY19WUlI9yLyvo5uXlI+Ni4mIh4eIiImLjY+RlpufprPDGUVQWF5iZGdqa21ub3BxcHFxcG9vbmtramdmZWJgXlxVT0o00bytpJ6ZlJGPjIqKiYiIioqKjI+Rk5ifoae51iBEU1pdYmZoamxub3BxcXJycXFwb21tbGdnZ2NeXl5USlBF0sHAraGfnJaSkZCNi4uLioqLi42OkJKVmZ2iqrTCIUVQV15jZWhrbW5vcHFxcXFwcHBubWtqamdlZGJeWlhRRTXrwK+nopyYlZOQjo2Mi4uLjIyMjpCRk5aZnaKotMTqQFJYXGNnaGptb29wcnJxcXFxb25ubGppZ2RiX1pVUkkx8s61rKiinZqYlpOSkZCPj4+PkJGSk5WXmZ2go6u0u9I5SU9WXmFiZmhpamtsbGxta2traWhnZmVjYF9cWlVRTkIzHc27s6yno6CcmpmXlpWUlJOTk5WVlZeampyhpaesucjYMkpQVVtfYmRmaGhqampqamppaGlnZGRkYFxeXFNPUEcnAevAsa+spaCgnpuZmZiWlpeWlpeYmZqcnqCjpquxt8XvMUBLVFdaXmFiY2VnZmZnZ2VlZmRiYWFgXFpaV1JOTUc3KR/Pvri0raimpaGfnp6cmpubmpqbnJydoKGipamssLjEzQ87RElRV1haXmBgYWNjYmNjYmJhYV9eXlxZV1hTTExLPScoD8S6u7OsqamloaGhn52enZ2dnZ6fn6CjpKaprrG1wc7fKD9GSlJVV1pcXV9fYGBhYGBgX11dXFlZV1RRUU5GQUE3EuzgyL27uLGurquoqKempaWlpKWlpqeoqausr7K1ucDJ0+slND1DR0tOUFJUVVVWVlZWVlVTVFNRT05PS0ZGRj42ODUZ8QXdysfHwLu7uba0tLOxsbGxsbGysrKztba3ub6/wMjS09oEJCYtODs8QEJDREZGRUdHRUVFREFBQj48Pjs3NTUxKickGwrz7uTa1dTRzcrLysbGx8XExMXFxMfHyMrKztDQ1drd5Or7DxEdIyQoKiwtLTAuLzAvLi4tLCsqLCklJyojHiQiGRgaGA0JDf329u3p6efj3+Hi3dve3trb3d3c3eDh4OLl6Ons8ff2/ggKChEUFBQYGRcXGhoXFhgXFBI=","a":"xNba080AJ9DO/RTBxOnUxN3jyOIR7gjn2CkhAT45Nh9BXEk+S0I1K0EZt8AwI+og28jCz+DAycW2xMjOzNLAw9UnHN46HOYjRzvI1xEgPS9DQkdAP0BENjJJXFZAJCo65cjHtLrNMyPZwMrmwvfLsa+0wLqwsrq7wdHAudwoyb4O0sUlKx46Pi1LQ0NMQEFIOjU5XF9JTEcq1D4vs6y0vAw8R+O3wCfvyK6tsb7FFv31He0sJMXTwr3N1BwhOEg8OEU/RkAqMjUzO0QJYmZVV04m2ry6sqews7fnRizG1Mi5t7Cnoa2zsrLCLkdBNsy+JsfKENAwPE5WPUk+QkBOQTIVR1JZVW1rXF5L2LKrrqGhsbAxOAzKx7GorKKcn6Cus8UYxOw1OTXcCsDGM0RNRTtLRFVaVFA7SFVUWk9OMmVyYllPx62qxKyVoqWsyiwSsKCrqqCeoqKepcTo2elNNtk8OBHW0ibQ71dfWlJYW19iX1jZJkpQSmV0bmtmSLCmop6VmZ2jrjg+uKespZycn5iWorC7ui5KMkFVNsu+yTL3QVJMWFxXVlpcXFpXUkBUVl1zcmliRrGpo6GXmaCp6E9JIsCtoZ2Zk5KTmqe2LEJITDXnv6ywr7HWR1NbYmRhWl5eWFlXSFBcW2l8fnl1aLublpSLipCUokVUQbGgmJOQjIqLjpiq+U5WV1ZSL7+zq7rKUF5nbm9sbmpmYl9gU1FgYVtrfXx5dmWsl5SRiIeLj53APtuqmpaTjIuJiI2Tqd4/WVxUT0YQt7DJMk5jbG5ub29ra2tkXVxdYWJmeXx8em8tn5ORiYaIjJKl0sernpWQjIyJh4mOmbA/WltYU00/6r+7z0leanBvcXFvbm1nYl1dX2FheH58e3JWqJiWioSHipCfxNCmnpeQjouIhoeNlqYoTlZcVFJA3sy40UZcam9wdHFvb2xoZV1dXmNkZXh9e3pwS6KTkYiFiYiPoLXHpZyXjoyLiIeIjpioI1FTW1xTQS6/yiJQYGpvcXJycW9tamRfW2BkYWh5fHx6cDqflpKHhoeIjp+5sqaelI+MiYeGiI2XrzBOXFxSUkbmyMUwT15scXFycnFxb2tnW15jXmZ4fHx7c1uxnZKJhoaHjp2tramelJKOiYeFh4yVqcNAWFZZVEElv8YMTWJobXNzc3Fwa2hmZF1gYmRib318endowZ6VjIaFiIqTpbCpopqSjYqJhoaLkJu4KFNZWVpOOy3BKkJaZmpxc3JzcG9tZ2djXmJiX297fHt2Z7uemI2FhoaJlaetoZ6ako6Mh4WHjJGbsitMW19USEPv3ClFV2RucnNzcXBsbGllYmBhZWNndnt7eXFPpZmTiIaGh4ybqqmjnJOPjYqHhoiLlKXKSlNaW1hIPwrbJ1JgZ25zc3Nyb21pZ2dfXl9hYmx7fXl4a8qflo2GhYeIkaKsqKGZkY6MiYaGiY+asyhWWVpYVEMtDPhEWGRscHN0c3Fva2hnY2BdYGRldXx6enRbrpuSiYWGh4qWpKekopeQjYqHh4eMkJ/IP1pdWFxNQu7LMVFdaG5xdHVzb2pnZWRhX2BeZWRxe3p4dGGwmpOMhYWHipOhraObl5GMi4iGhoySmrU1UFxcWlFCLfY5U1tmbnJzdnVwbGlkYmJhW2BkZWFxenh2c1mnmZKKhIaHipSkp6Odl5KNjImHiIyUn7tLWFxfXVRNOSg3Tl1lbXNzdHNxbGdlYFlbXF5hZWRfdHl2dWw5n5WSh4SHh4qXo6SgnZmPjYyHh4mNlKDXT1djYF5VTUE8RVZgaG5ydXZzcW1lY19eXFleX2FjaXh3d3RjtJqSjIWFhoiOnaekn5qTkY2Lh4iLkJqw6VJdYWJdV0c3OkpWY2pvdHR1dHBsZ2NdWlxbWmBiXmJ1eHd1aiOilpCHhIWFipSen56alZKPi4iHiIuUoL5CWWJkYmFUREVNWGBpbnF1dnVzb2pjWlpWWlxdW2FdXnJ2dHJoIJuSj4aChIaJlKCjn5+clJCNioiJjJOew09dZmdkYlxSSU9UXmducnV2d3RybWdgWlFUVVVZX2BaZHJzcnBhyqCXjoaEhYSJkZeZmpqWkpGMiomIjJObrDBTXmRnY1xaWFdcYWltcXR2dnV0cGplX1tcWVhXXF9ZX2xucHBoTbSjlouJhoWHjZGTlpeTkpOOiomIio6WnqvxT1hhZV9bW1heYGdqbXJ1dnZ1c3BsaWJfXVxaXFxbW1hobm1taVbgrZ+PiYiHiIyPkZKUlZKSjouKiouNkpiiuj5SWl5fWVxaWl9jaW1vdHV1dXRxbmlmY19eXlldXV1WWmppamtlUOG7opGOi4iJjZCPkJSSkZKPi4qLjIySmJyq1kNNVlxZWF5gYGVpbXBzdXR0dHJxbWhnY2BiYF1aWVpUYGdlZ2ZfS+y0nJOQjIuNkJCQkpOSkZCNi4uLjY+Tl5+qvS5ES1FUWlpeY2VqbnByc3R0c3JwbmtpZ2ViYV9dWVdRW2NhY2NcUj3QppeSjo2NjY2NjpCQj46NjIuMjY6QlJmgqbvVO0dUWFtgY2drbnBydHR1dXRycW9tamlnZGFgXFpUSldcWFlYTTjywqabmJSRkZGQkJGRkZGRkJCRkZKTlZicoqmywfM+SlJYXF9jZ2hrbW5vb29vbm5samhmY2BeW1ZUT0VGT0lKS0UmB8u0pqOempmZmJaXmJiXl5iXl5iYmJqdoKKnrbK9z+ksO0lPVFhcX2JkZWZnZ2dnZmVlY2JgXl1aWFVRTU5LR0ZBNScJ1cC5tK6sq6impqSjo6OioqKioaKjo6WmqKqsr7K1usHK1wsuOUBHS05RU1RWV1dYWFhYWFdWVVNSUU5LSUZBOzUrGe3a0MjEwb68urm4t7e3t7i5ubq8vb/BxMfKz9TZ4ewCExwjKCosLzAwMTIxMTEwLi0tKikoJCAfGxcUDQgC+/j18e/u7Ovr6uvr6+zt7e7w8fLz9ff3+fv6/f7/AAECAgICAgIBAQEBAAA=","trip":"HtUZK87bOt7NNB/U3ykY5unqDeki3gsnBdsrKeXyJi3QGzXY2isg4uAiDxLNITDH3y/UEvfPKxTRFCPd5wUk1NsoJc3vLOfMM+zZHeDoNNraGTLz1Sv+6zLe2Trcxy0zxNYwFdLwJNoDKdLbOgrLLSfgKB/MCzAkyws42NAxJcgyDckwAMcdFdoEE+f0MRbTLO0r9e0v4NspNcLXQCG+CDrGK+nGMzO+6UQKvTk10gwh1CkmwzPmyQo/wtgr9NMnLs3lQczTPNDUPMYTNcHbRMfRO9fhNSW/PTHHMB7BQAbBPR7CGzjR0Pwx5vLc1T/YzCg519E1EiXf2SE70MsnN9LQBS/wyiQyx9QuEdTT7j3J0Cso3NY2590QMBEXzRE+z9El9twZBOn63h8X6BD/Hhnt4ycO3NojJNjnCQrpKt3W+SHt3Owv4NQdHiDY5DAn5RIeFw0RKgbh7hki49rt7Rkf2d0cAhIg1u8aDhTz2hAe3APh4wcQAtba8hkK2dEgH+UK4gsgCwUGHhf4LRXsQDDjKjY5L/AsMSoiFA4dHOjm3wjm0dj7587P5+DZ1szV7tvU1NHcCN3Z2eIdA933HCAmEfYmKygkFxssLScrHR0tNDMxP0JDQ0NFSElHRD8/PTgo8NTTzMG7uLS1tLKxsLGztbW2tri8wMPJ0d//HSYtNDo+Q0REQkNEREZBPDs6Ojs5NDM2NjctOEpLSENCSk9IPC4lJPfLwry4tLOytbazs7a6vb+8wMbP0NLOz9bdEPTzFx0jISMvLy0zLy0wLSwoJSIaHBgWIRISJzY+Qk9XWl1eXV9fXl1XT0Mt2cKxqaWioaGgoJ+foaOlpaSmqayvr7S6wMfN3Co+RkhKT1RXV1ZWWFpZWFdVVVRSUlFRTkxLTUtUX2RmZGJiY2FcTSa/q6GalZKQjo6Oj5CSlJeanaGkqa6ytrrD0BM3RVBWXGFlZ2prbGxsbGppZ2RgW1RMRDcs7tHEv8TF1ElYYGBaVlhYUSywo5uXk5COjY2OkZKWmp+lrLC4x+QoKSkvOEJJTlNXXGBjZWdoaWppaWdkYl5aVUg58MXFvbi2sbS7wsY/W2ZpZF1cX11MsJyVkY+MiYiJi4+Sl52lsb7hKT1EQTs2LTxDR01PV15kZ2prbW5ubmxpZmJeWEw5zLmzr6+tq6qrssDIxEReaGpjW1pbU9yflI+Ni4mIiIqOlJyls8wjR09QUEk9OzIsNTVETVRcYmdrbG1ubm5saGReWEw717qvqaenq6uurbG+29NHZm5yaVxdYl4amIyJiIeFg4OHjJeis+5IWmFiYFxXVUo+NCI5QkxWXmNoa25vb29ta2hkW1A34b6tpqGgoKGkpqiqsb7ZxkdncHJpXGJnYh2YjoyKh4SCg4aMlZ+txENZYmJdWFdVTTwKKj5KUFZeZmttbm5vb25rZl9ZUTbOs6unpKGipKaqq6+4wuXITm5zcmVZZWhXpo6Ki4iGg4OHjJWgrMo+Vl5cVk5ERjcb1tMlQVJZXmVobG9vb25tbGljXlJEMsu5r6enpaWoqqyurbfb4MJOb3RyYlxoak2gjYyNiIWDhYqPlqGqyDVNUUUnHhUex7nAD0VPU1pjaW1ubm9wcG5qZmRfV08m3cW5taumpaivsKqrrL7axbdfcnNsW2BsY72WjJCNiIaGiY+UnaeuyyAwKMS1t7W1tLfEFEZSW2Fna2xvcHFwbm1saWZgV1VLPgu/t7Szsaytr6+vsLS2tl1taWJaZWtXp5mUlY+Ih4mMj5KZoaSsvMS3qaautLGvsNRCTVVcY2hsbW9wcHBvbm5qZmRgXFRCNCvLu6+ttLGqp6mztKmuXmxlXF5rbVSpoZ2akImIioyPkJSZoamuqKWmp6mlpKu1ySY1Ul5iZ2pscHBwcXBwcG1raWVjXldLQDzmurKxs66npqitrqS7YmVdV2NtZvquqKGYjoqMjY2PkZWaoKWmoaOkpaSjpqy12zFEVFtjaGlrbW9xcG9vb21saWViXlpSQTPkw8K2s7Grrq6wqsZhYlhaZGxj7rWroZeOi4yMjI2Qk5eboqSgoaKkpKKlq7TKAkVRWWJnaWxtb3BwcW9ubmxqZ2RgW1VMQOrIxMG2r6mytbCnxmRiU1hnbWLMvbWjl46LjYuMjI2SlZqenqGjo6Ojo6irsr/TQU9YYGNnbG1ub3BxcW9ubWxpZmJdV1FFM/fMwb+4sLW6sLpcYFVXZWpiOMa7pJePi4uKiYqMjpOWm52fo6OlpaWprrHH7T5QVV5kZ2psbW9vb29vbW5saWdjY15SR0kx5sK5vrmzs7W0V11PWGNpX0c0xqKYkY2Jh4eIiYuOk5mepqqzucPPvb0NFDM7PVVaYGJjaWtsbG1rbGxqZmNiXlVRSj3tx9LOvcPCwsMR6FltZF9qcGxPwySmk4yJh4aEhoeLkZeboKvHurPAw7a1tMXBvS9FSVpeZGprbm9xc3Jwb3BtamdhXFRJSt/Fv7zAtbTBvr9eYlZcZ2xiUETappuRi4eGhYOFh4mMkJecn6u4ub/B5ufS8jtAS1BbX2Vqa21wcnNycnJxcG1pZmJfUUI9KsO1u7mxsrD8Wk1MXWVjVUpAt6GakYuIh4WEhYeJjZGXnaS1xOtAQ0xTUFVXW15fYmZqamxucHFwcHFwbmxpZmJaT0EAzLyrqamnqaOyOPEhTFpZT09M3bGlnpaPjIuJiIiJioyRlJifqLPIJT9KUVZYWltfYWJjZ2pra25wcG9vcG9taWZkYFVGNvXGta2sq7HMxdFAUlNLSksptqmfl5GNioiHhoeIio2QlZyls8kxTFVaXF1gYWBhYmNmZmhqbG5vcHBwcG9ta2djXlRFJMW1raimpa+xsr7YND4+QDXcx7aonpmWk4+Pjo6OkJKVmJyjqbLB3i46QUZLTk1PUldZW15iZWdoamtra2ppaGVkYVtVT0pDKyxFQEBJUVVVVFVRSTrZt6mgmpWSj42NjIyMjpCSlZebn6Wrr7XA0/ktPUlQVFtfYmVoamxtbm5tbWxraGZkYV1XU09NT01LTFFTUk9PSj8n1LmspJ+bl5STkpGRkpKTlZeZmp2go6WorK+0usLPEzZETlVaXmFkZmhpaWlqamloZmRjYV5dX15cXF5eXl1dW1dRSz8Evq+oop2al5WUk5OTk5SVlpeYmpyeoKKkqKuwt8HUHDpIT1NXW15fYGFhYWFhYF9eXlxbW1pZWFhYVlVUUU5LRj4vDdTDurWwrKqopqWkpKSjpKSlpaeoqautsLO2u8LK2QIoNj5DSEtNT1BRUlNTU1NTU1NTU1NTU1JSUlFPTkxJRkI8MyP018rCvLi0sa+trKqpqKinp6enp6ipqqutr7G0uL7Ezt8TLDc+Q0dKTU5QUVJSUlJSUlFQT05MSkhGQz87Ni8mFvPf1s/Kx8TCwb++vr69vr6/wMHCxMbIy87S19zj7f0PGR8jJikrLC0uLi4uLSwsKykoJiUjIR4cGRYTDwwHAv359vPy8O/u7e3s7Ozs7e3t7u/w8fLz9PX3+Pr7/f7/AAECAwMDAwMDAwMCAg==","let":"RUVDQDs1LBfo3M3JxcLAv728vL28vb6+v7/AwcPFxsnMztTa4wAZJS0zNjk8PT9BQUJCQkFBQEJGRUtMTE1MSUdGQTgyE9PIvbazr62sq6yrrK6vsra4vcbL0uIDGyczMzg9Oz5AQEBDQUNEQ0NCQ0RBRURDRUJCR01PV1dZWVdVUkxLOirKt6yloZ6cm5qampudn6KmqrK5w9vzLjk7RUZJTkxRUlJVVldZWVlZV1dUU1FOS0pDQjlHTVJcXV9fW1VQQybLtaigmpaTkpKSk5WWmZygpau1wtMeMzdBQ0dKTVFSVVhZXV5gYWFiYmBgXVtZVlFOSEE8M0VKU1tcXFtUTT4Lv6+mnZiUkZCQkJKTlZiaoKSqtcDfJTQ/QkdLTlJUWFpbXmBhYmNjY2NhXlxZVFJOR0I7MSgjTlBdZGJiYFNE3rWon5iTj42MjI6Qk5eZnaKmrrXEzwIuLzpEQktRU1ddXmFkZWdnZ2dmZGNfW1lTUExDQjs1NlFXX2dlY19OMbunn5aSjouLi4yPkpWanqOqr7a7wMXI09/7NDtFTVJYXWBjZGZnZ2hnZmViX1pVVExKS0A/Qi1EXmFpb2plYEjAp52SjouJiIqMjpKZmqGop6yvrKytr7G42Ac6T1JYXmBjZWdoaGlpaGlmZWJeXFlUU09MRktERGFjZ21pX1k1r5+ZkYyLioiLjY+Tl5udoqSipaWnqrC8zC5GS1NZXF1iY2RmZmhoaGpoZ2ZiX1pVVEtISDg5SC5LZ2dscWhYTrSflZKLh4qKi5OWmZ+ho6OgoZ6bn6KltcoWR1BVWFtcXF1hYWNoZmhqaWhmZWBYXFNRUk1KSEtLTmxubnFsXVExqZWRi4aIiYqNkZSYnaCgnp6cm56eo7C46UNNV1leXF1gYGFlZmdoa2ppamViYFxaU1FPRE5QQVJtbmtxbF1cQqeUkIuFh4iHio6Rlpuen6CenJ2cnqGpr70rTFBXXVtcYWNhY2hoaW1ubmxtamVkYlxYUk9OTkdAaGpmaWdjVTiwlJGMh4WEhoeJjpOapa2yvdLSu725sbrGyiE7R1VcXWFjY2ZoaWdnamhnZ2JbWlpUMi04KtUfwilraFxiZmVQ4KWQj42HhISIjIyVn6rpJkBFQkzduci4ycHTLkZTWl1gYWVnZWRoZ2VjX2BbVE85OCYN2rnJPtMTbm5iam5qV/+ukYyMhYKDiIyOl6W4O1JKQzY3166wrLPN1DxRVmJhX2RlZWBeY2JhYGFeW1tPSk8709UGK/nF421xZGZsaVbKo4+KioWChImPkpqq2ElJMOHXyq+lqay+JjhTV19kXl5gYF9aXGBjZGNhYmFeVUdORDpA3zBKRUNueG9qbmtRp5eLhYaEhYeNmZ2otrnAr6KdmJaYnKGu7E5eYGFgXV5ZTE1aX15ka25ta2tnY15UTkVLRkRQUkZoenRoa21cqZSLhYaIhYaPnqimqauopJiRkJGWmaK1NlxhYmBZV0873OdSW2BnbXFvcG5mYVlNR0ZMTE1aX15VZnp2ZWhpSKKTi4SFjIqJlai3rKSooZqVjY2Rl5uhvE5fYGBeWFJBDNkPUFlia25wcXFtZWBZTjg0TUpWWFphW1FueG9hZGLAnJOIhImNjY2atsCvpZ+el5GOjZKbo7LgWGNhYFZIPdzTwtZQX2hsbnFxb2phV05HQElNUFpiZF1LbHtzXGFjGJ2RiIWJj42OnLq8rKSim5SQjY2TmKCsLFtdYF5XUivYwbdAUVtma3BxcW5pY1pRPjdPTlRbX2JiUGp6c2JgYDGekYmFio+PkJy11rOinJuUj46OkJinsSlVYGJcV0nfzLu/LUZfZ2xxcXBuaGVbRjNBT1NXWV9lY1JlenRfYWExnZOLhImRkI+bxMGspJ+bkpCOjpKXobQjWV1eXVhR38LCwydFXWdqcXFvbmpmVkJKSUpMVVteZGNRYHl2YVxiP5+UjIWJkZGRmbTLsaWdmJSQjo6RmKOyLFRdX15ZSPjMvMQpSVplbW9vcG1qZFxMNTZIUFJYXWJhXUpnd3BgWVgHnpSKhoySkZOdsL6xppqYlpGOj5SZo8M6U15hXVdLL8fD1SZRXGVsb29vbGliWEwzPEhKUlpbX2BaTmt2bF5bULGbkomHjpSTlaS6u7KjmpaWk4+QlZ+rw0hVX2JcVUIc2MrPGlFhZ2tub21saF5PR0U4O05QVl5gXFNUbXJoXlUhq52TiomPlZibo66zsqaelpOUkpOVnKvESVZaX11XSyTU3AU3UV5kaW1tbGplYFNJPTZHR1FYWV1dVFlwcmheVzaom5OKi5GYm52msrewoZqVk5KTk5adqstBVFtZWFRFH+HbH0JUX2VqbGxsamZhWExHPkJKT1VXWVlVT2RtaGBYRrynmpGNkJOYnJ+jq6ynn5qXlpWVl5qjtN0+T1taUlFKQTw5QVBdYmNoampoZWFcVktFQ0ZOUFJQVFZNVWpqY15YOLKjmpCOkZaWmaGmpqWloJuYl5aWmp6mr81AVFVVU1JRSUZLT1lfY2dnamloZWBcVk1MP0VLSk1NTE0/TmZnYVlUQsWsm5GQkpWXl5uhqaumo5+bnJqYmp+pstpFTlRcW1JOTE9MUFhbYWVoaWlnZWBcV1NELTpIS0dDRENBRVxgVFFRL7uuopWSlZSUl5idoqempaWkoqGioKOsuMc6SU5VWVlVUlFQUllbXmBiZmZlY19dWlZPR0REPjs5NjMzMlVeWFdZTj3et6KampiVlZeanJ6hoqSlpaGfoaKiqK+3ySdCSUxQU1FRVFlYW15fYGNjYmBfX1tXVE5LSEQ/Oz83MUZaXVpaXFZMP9ipoJ+cmJiZmJqdoaCfo6KgoqKgoqWrs77HCDxBSE5LS09TVlZaXV9hYmJhX15cVVFQTEhERUFCRjxDWFlXWFdQTEYRtKypo6Cgnp2eoKGhoqSkoqOlpKOmqaquuMPH/TU9RExRUlRXWVlaXV1bW1tbWFZTT09MRkVCOzY5MEROSUdLSkU9Ls65s6+qp6akpaanqKmrraysrq2usLO3uL3FzNsZICk3Oj9DRUdJTE5QUVFRUFFPTU1KRkVDPTo3MSMoNS4lLC4mIR8A2tfRycXCwMC+vLu9vby8vb29vr+/v8PGx8nO1Njj8w4bJywuNDc3ODo8Ozs7OTo5NzY0Mi8tLCgkJCQsKyQoLComJSIVDg3z5d7b19LS0c7Nzc7MzM3Ozs/Q0tLV2Nrd4eft9QcQFhsfIiQmJycoKCcnJiUjIiAdGxgVEg4JBAT/+/r59/f39vb29/b29vf3+Pj5+vv8/f7+/w=="};
let VXB=null,VLAST=null;
function vbuf(){if(VXB)return VXB;const c=ac();VXB={};Object.keys(VOX).forEach(k=>{const b=atob(VOX[k]),n=b.length,buf=c.createBuffer(1,n*2,22050),d=buf.getChannelData(0);let pv=0;for(let i=0;i<n;i++){const q=b.charCodeAt(i),sg=q>127?q-256:q,m=Math.abs(sg)/127,v=(sg<0?-1:1)*(Math.pow(256,m)-1)/255;d[2*i]=(pv+v)/2;d[2*i+1]=v;pv=v}VXB[k]=buf});return VXB}
function mVoice(w,t,l){const B=vbuf()[w];if(!B)return false;const c=ac(),sr=c.createBufferSource(),g=c.createGain();sr.buffer=B;g.gain.value=[.95,.8,.65,.5][l];sr.connect(g);g.connect(MBo());if(VLAST){try{VLAST.stop(t)}catch(e){}}sr.start(t);VLAST=sr;return true}
const VSUB={2:['','and'],3:['','trip','let'],4:['','e','and','a']};
function mSound(t,l,bt,sb){const V=MS.voice;
 if(V){if(!sb&&(V=='all'||(V=='acc'&&l==0))&&bt<12&&mVoice(String(bt+1),t,l))return;
  if(sb&&V=='all'&&60/bpm/sub>=.16){const w=(VSUB[sub]||[])[sb];if(w&&mVoice(w,t,3))return}}
 MGK=SG[MS.snd]||1;try{(SND[MS.snd]||SND.beep)(t,sb?3:l,bt)}finally{MGK=1}}
/* 박 원 */
const drawDots=()=>{const A=MACC(),n=beats,el=$('#dots');el.style.setProperty('--n',n>6?Math.ceil(n/2):n);el.className='mbeats'+(n>6?' sm':'');
 el.innerHTML=A.map((st,i)=>`<button type="button" class="mb s${st}" data-i="${i}" aria-label="${i+1}박: ${MSTN[st]}"><span>${i+1}</span></button>`).join('');
 $('#msub').innerHTML=sub>1?Array.from({length:sub},(_,i)=>`<i class="${subP.h[i]?'':'off'}"></i>`).join(''):''};
const IPLAY='<svg viewBox="0 0 24 24" width="46" height="46"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',IPAUSE='<svg viewBox="0 0 24 24" width="46" height="46"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
let MT={bars:0,sec:0,st:0};
const M=Transport(()=>bpm,(b,t)=>{const s=b%sub,bt=Math.floor(b/sub)%beats,bar=Math.floor(b/(sub*beats)),tg=+$('#tgt').value;
 const ma=Math.max(1,+MS.mute.a||1),mb2=Math.max(1,+MS.mute.b||1),mu=!!MS.mute.on&&bar%(ma+mb2)>=ma,st=MACC()[bt];
 if(!mu&&st<3){if(s){if(subP.h[s])mSound(t,3,bt,s)}else mSound(t,st,bt,0)}
 if(!s&&bt==0&&bar>0&&$('#ramp').checked&&bar%(+$('#bars').value||4)==0&&bpm<tg){const n=Math.min(tg,bpm+(+$('#stp').value||5));later(t,()=>setBpm(n))}
 if(!s&&bt==0)later(t,()=>{if(M.on){MT.bars++;mTrk()}});
 later(t,()=>{if(!M.on)return;if(!s){$$('#dots .mb').forEach((d,i)=>d.classList.toggle('on',i==bt));$('#mdisp').classList.toggle('mute',mu)}$$('#msub i').forEach((d,i)=>d.classList.toggle('on',i==s))})},()=>sub);
function mTrk(){const sec=MT.sec+(M.on&&MT.st?(Date.now()-MT.st)/1000:0),m=Math.floor(sec/60),e=$('#mtrk');if(e)e.textContent=MT.bars+'마디 · '+m+':'+String(Math.floor(sec%60)).padStart(2,'0')}
setInterval(()=>{if(M.on&&MS.mode=='x')mTrk()},500);
let MWL=null;function mWake(on){try{if(on&&navigator.wakeLock&&!MWL)navigator.wakeLock.request('screen').then(l=>{MWL=l;l.addEventListener('release',()=>{MWL=null})}).catch(()=>{});else if(!on&&MWL){MWL.release();MWL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M.on&&MS.mode=='l')mWake(true)});
/* 모드 */
const MODES=[['b','기본'],['p','프리셋'],['s','연주목록'],['x','연습'],['l','공연']];
function mModeUi(){const on=MODES.filter(m=>MS.modes[m[0]]);if(!on.length){MS.modes.b=1;on.push(MODES[0])}if(!on.some(m=>m[0]==MS.mode))MS.mode=on[0][0];
 const mm=$('#mmodes');mm.hidden=on.length<2;mm.innerHTML=on.map(([k,l])=>`<button type="button" data-m="${k}" class="${k==MS.mode?'on':''}">${l}</button>`).join('');
 [['p','#mpP'],['s','#mpS'],['x','#mpX'],['l','#mpL']].forEach(([k,id])=>{$(id).hidden=MS.mode!=k});
 $('#pvM').classList.toggle('mlive',MS.mode=='l');$('#mbig').hidden=MS.mode!='l';mSong();mTrk();if(M.on)mWake(MS.mode=='l')}
$('#mmodes').onclick=e=>{const b=e.target.closest('button');if(!b)return;MS.mode=b.dataset.m;mSave();mModeUi()};
/* 프리셋 · 연주목록 */
const mDesc=o=>o.b+' BPM · '+o.bt+'/'+o.d+(+o.s?' · '+SUBP[+o.s].l:'');
function mCur(n){const o={n:String(n||'').trim().slice(0,40),b:bpm,bt:beats,d:tsD,s:SUBP.indexOf(subP)};if(MS.acc[MKEY()])o.a=MACC().slice();return o}
function mApply(o){if(!o)return;const ti=TSO.findIndex(x=>x[0]==+o.bt&&x[1]==+o.d);if(ti>=0)[beats,tsD]=TSO[ti];if(SUBP[+o.s]){subP=SUBP[+o.s];sub=subP.n}if(Array.isArray(o.a)&&o.a.length==beats)MS.acc[MKEY()]=o.a.slice();setBpm(o.b);drawDots();chipIcons();rs();mSaveLast()}
function mRow(o,i,cur,ed){return `<div class="mli${cur?' on':''}" data-i="${i}"><button type="button" class="mln" data-a="go"><b>${ed?(i+1)+'. ':''}${esc(o.n||mDesc(o))}</b><small>${esc(mDesc(o))}</small></button>${ed?'<button type="button" class="mlb" data-a="up" aria-label="위로">↑</button><button type="button" class="mlb" data-a="dn" aria-label="아래로">↓</button>':''}<button type="button" class="mlb" data-a="del" aria-label="지우기">×</button></div>`}
function mLists(){$('#mpreL').innerHTML=MS.pre.length?MS.pre.map((o,i)=>mRow(o,i,false,false)).join(''):'<p class="mempty">아직 저장한 프리셋이 없어요. 템포·박자·음표를 맞추고 <b>지금 설정 저장</b>을 눌러요.</p>';
 if(MS.sli>=MS.sl.length)MS.sli=MS.sl.length-1;$('#mslL').innerHTML=MS.sl.length?MS.sl.map((o,i)=>mRow(o,i,i==MS.sli,true)).join(''):'<p class="mempty">곡을 순서대로 넣어 두면 ◀ ▶로 템포를 바로 바꿔요.</p>';
 $('#mslU').hidden=!MS.sl[MS.sli];mSong()}
function mSong(){const o=MS.sl[MS.sli],el=$('#msong');if(!o||!(MS.mode=='l'||MS.mode=='s')){el.hidden=true;return}el.hidden=false;el.innerHTML=`<b>${esc(o.n||mDesc(o))}</b><span>${MS.sli+1} / ${MS.sl.length}</span>`}
function mSel(i){if(!MS.sl[i])return;MS.sli=i;mApply(MS.sl[i]);mSave();mLists()}
$('#mpreA').onclick=()=>{const n=$('#mpreN').value||(bpm+' BPM '+beats+'/'+tsD);MS.pre.push(mCur(n));$('#mpreN').value='';mSave();mLists()};
$('#mslA').onclick=()=>{const n=$('#mslN').value||('곡 '+(MS.sl.length+1));MS.sl.push(mCur(n));MS.sli=MS.sl.length-1;$('#mslN').value='';mSave();mLists()};
$('#mslU').onclick=()=>{const o=MS.sl[MS.sli];if(!o)return;MS.sl[MS.sli]=Object.assign(mCur(o.n),{n:o.n});mSave();mLists()};
$('#mpreL').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const i=+b.closest('.mli').dataset.i;if(b.dataset.a=='go')mApply(MS.pre[i]);else if(b.dataset.a=='del'){MS.pre.splice(i,1);mSave();mLists()}};
$('#mslL').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const i=+b.closest('.mli').dataset.i,a=b.dataset.a,L=MS.sl;
 if(a=='go'){mSel(i);return}if(a=='del'){L.splice(i,1);if(MS.sli>=i)MS.sli=Math.max(L.length?0:-1,MS.sli-1)}else{const j=a=='up'?i-1:i+1;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];if(MS.sli==i)MS.sli=j;else if(MS.sli==j)MS.sli=i}mSave();mLists()};
const mStep=d=>{if(!MS.sl.length)return;mSel(Math.max(0,Math.min(MS.sl.length-1,MS.sli<0?0:MS.sli+d)))};
$('#mslPrev').onclick=$('#mstPrev').onclick=()=>mStep(-1);$('#mslNext').onclick=$('#mstNext').onclick=()=>mStep(1);
/* 박 원 누르기 · 강세 되돌리기 */
$('#dots').onclick=e=>{const b=e.target.closest('.mb');if(!b)return;const i=+b.dataset.i,A=MACC().slice();A[i]=(A[i]+1)%4;MS.acc[MKEY()]=A;mSave();drawDots();if(!M.on){try{const c=ac();mSound(c.currentTime+.03,A[i]<3?A[i]:1,i,0)}catch(x){}}};
$('#maccr').onclick=()=>{delete MS.acc[MKEY()];mSave();drawDots()};
/* 연습: 무음 마디 · 트래커 */
function mMuteUi(){$('#mmOn').checked=!!MS.mute.on;$('#mmA').value=MS.mute.a;$('#mmB').value=MS.mute.b;$('#mms').textContent=MS.mute.on?MS.mute.a+'마디 소리 · '+MS.mute.b+'마디 무음':'꺼짐'}
['#mmOn','#mmA','#mmB'].forEach(q=>{$(q).onchange=()=>{MS.mute={on:$('#mmOn').checked,a:Math.max(1,Math.min(16,+$('#mmA').value||2)),b:Math.max(1,Math.min(16,+$('#mmB').value||2))};mSave();mMuteUi()}});
$('#mmc').onclick=()=>{$('#mmr').hidden=!$('#mmr').hidden};
$('#mtrkR').onclick=()=>{MT={bars:0,sec:0,st:M.on?Date.now():0};mTrk()};
/* 설정 화면 */
const sndName=()=>(SNDL.find(x=>x[0]==MS.snd)||SNDL[0])[1];
function mSetUi(){$('#msndL').innerHTML=SNDL.map(([k,l])=>`<button type="button" data-k="${k}" class="${k==MS.snd?'on':''}"><span>${l}</span><i>✓</i></button>`).join('');
 $('#mvoxL').innerHTML=VOXL.map(([k,l])=>`<button type="button" data-k="${k}" class="${k==MS.voice?'on':''}"><span>${l}</span><i>✓</i></button>`).join('');
 $('#mvol').value=MS.vol;$('#mvolv').textContent=Math.round(MS.vol*100)+'%';
 $('#mmodeL').innerHTML=MODES.map(([k,l])=>`<label><span>${l}</span><span class="sw2"><input type="checkbox" data-m="${k}"${MS.modes[k]?' checked':''}><i></i></span></label>`).join('');
 $('#msndn').textContent=(MS.voice?(MS.voice=='all'?'목소리':'목소리 강세')+' · ':'')+sndName()+' ›'}
function mDemo(){try{const c=ac(),t=c.currentTime+.06,g=.3;[0,1,1,1].forEach((l,i)=>mSound(t+i*g,l,i,0))}catch(e){}}
$('#msndL').onclick=e=>{const b=e.target.closest('button');if(!b)return;MS.snd=b.dataset.k;mSave();mSetUi();const v=MS.voice;MS.voice='';mDemo();MS.voice=v};
$('#mvoxL').onclick=e=>{const b=e.target.closest('button');if(!b)return;MS.voice=b.dataset.k;mSave();mSetUi();if(MS.voice)mDemo()};
$('#mvol').oninput=()=>{MS.vol=+$('#mvol').value;if(MBUS)MBUS.gain.value=MS.vol;$('#mvolv').textContent=Math.round(MS.vol*100)+'%';mSave()};
$('#mvol').onchange=()=>mDemo();
$('#mmodeL').onchange=e=>{const x=e.target.closest('input[data-m]');if(!x)return;const k=x.dataset.m;MS.modes[k]=x.checked?1:0;if(!MODES.some(m=>MS.modes[m[0]])){MS.modes[k]=1;x.checked=true;const n=$('#mmodeN');n.classList.remove('warn');void n.offsetWidth;n.classList.add('warn')}mSave();mModeUi()};
const mSheet=on=>{$('#msheet').hidden=!on;document.documentElement.style.overflow=on?'hidden':'';if(on){mSetUi();setTimeout(()=>$('#mshx').focus(),30)}else{mSetUi();$('#mset').focus()}};
$('#mset').onclick=()=>mSheet(true);$('#msndn').onclick=()=>mSheet(true);$('#mshx').onclick=()=>mSheet(false);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#msheet').hidden)mSheet(false)});
$('#snd2').onclick=()=>{const c=ac();tone(440,c.currentTime+.05,.5,'sine',.6)};

function mInit(){const L=MS.last;mReady=true;if(L)mApply(L);mModeUi();mLists();mMuteUi();mSetUi();mTrk()}
const rs=()=>{if(M.on){M.stop();M.start()}};
$('#ts').onclick=e=>popOpen('ts',e.currentTarget);$('#sd').onclick=e=>popOpen('sd',e.currentTarget);
$('#popg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(popFor=='ts'){[beats,tsD]=TSO[i]}else{subP=SUBP[i];sub=subP.n}drawDots();chipIcons();popClose();rs();mSaveLast()};
document.addEventListener('pointerdown',e=>{if(popFor&&!e.target.closest('#pop')&&!e.target.closest('#ts')&&!e.target.closest('#sd'))popClose()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&popFor)popClose()});
$('#tap').onclick=()=>{const n=Date.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);taps=taps.slice(-6);if(taps.length>1)setBpm(60000/((taps[taps.length-1]-taps[0])/(taps.length-1)))};
const autoS=()=>{$('#autos').textContent=$('#ramp').checked?$('#tgt').value+' BPM까지 '+$('#bars').value+'마디마다 +'+$('#stp').value:'꺼짐'};
['#ramp','#tgt','#stp','#bars'].forEach(q=>{$(q).onchange=autoS;$(q).oninput=autoS});
$('#autoc').onclick=()=>{$('#auto').hidden=!$('#auto').hidden};
const day=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
let LOG={};try{LOG=JSON.parse(LS.getItem('glog')||'{}')}catch(e){}
const save=()=>{try{LS.setItem('glog',JSON.stringify(LOG))}catch(e){}};

/* ===== 연습 기록: 항목별 세션, 개인 저장소(db) + 이 기기 사본 ===== */
const PL_PAL=['#2f6db5','#b4405e','#2c7a5d','#b67c18','#6a55a8','#1f8682','#c1532f','#5a6474','#8c5a3a','#4a8a33','#a04a9a','#3a7f9e'];
const PL_DEF=['스케일','하논','코드','곡 연습','재즈·즉흥','초견','청음','기타'];
let PL={items:PL_DEF.slice(),logs:{}},plCur=PL_DEF[0],plDb=null,plBase='',plKind='',plUnsub=null,plSt={s:'off',at:0},plPer='7',plEdit=false,plQ=Promise.resolve(),plDel=null;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const hm=v=>{v=Math.round(v);const h=Math.floor(v/3600),m=Math.round(v%3600/60);return h?h+'시간'+(m?' '+m+'분':''):v>=60?Math.round(v/60)+'분':v<1?'0분':v+'초'};
const mKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const plCol=i=>{const k=PL.items.indexOf(i);return PL_PAL[(k<0?PL.items.length+i.length:k)%PL_PAL.length]};
function plSaveLocal(){try{LS.setItem('gpl2',JSON.stringify(PL))}catch(e){}}
function plAll(){return Object.values(PL.logs).flat().sort((a,b)=>b.t-a.t)}
function plToday(){const d0=new Date();d0.setHours(0,0,0,0);return plAll().filter(x=>x.t>=d0.getTime()).reduce((a,x)=>a+x.d,0)}
function plNote(x){const e=$('#plnote');if(e)e.textContent=x}
function plWrite(id,data){if(!plDb||!plBase)return;const ref=plDb.doc(plBase+'/'+id),bad=e=>plNote(e&&e.code=='quota_exceeded'?'저장 공간이 가득 찼어요. 오래된 기록을 지워 주세요.':'기록을 서버에 저장하지 못했어요. 이 기기에는 남아 있어요.');
 if(plKind=='fb'){try{ref.set(data).catch(bad)}catch(e){bad(e)}return}plQ=plQ.then(()=>ref.set(data)).catch(e=>plNote(e&&e.code=='quota_exceeded'?'저장 공간이 가득 찼어요. 오래된 기록을 지워 주세요.':'기록을 서버에 저장하지 못했어요. 이 기기에는 남아 있어요.'))}
const plWM=k=>plWrite('log-'+k,{s:PL.logs[k]||[]}),plWI=()=>plWrite('items',{list:PL.items});
function plPush(x){const k=mKey(x.t);(PL.logs[k]=PL.logs[k]||[]).push(x);PL.logs[k].sort((a,b)=>a.t-b.t);plSaveLocal();plWM(k);try{if(typeof acPush=='function'&&ACS)acPush(x)}catch(e){}}
function plAdd(sec){if(sec<1)return;const me=$('#plmemo');plPush({t:Date.now()-Math.round(sec)*1000,i:plCur,d:Math.round(sec),m:((me&&me.value)||'').trim().slice(0,80)});if(me)me.value='';plRender()}
function plLoad(){try{const j=JSON.parse(LS.getItem('gpl2')||'null');if(j&&j.logs&&Array.isArray(j.items))PL=j}catch(e){}
 try{if(!LS.getItem('gplmig')){Object.keys(LOG).forEach(k=>{const v=+LOG[k],t=new Date(k+'T12:00:00').getTime();if(v>=30&&!isNaN(t)){const mk=mKey(t);(PL.logs[mk]=PL.logs[mk]||[]).push({t,i:'이전 기록',d:Math.round(v),m:''})}});if(plAll().some(x=>x.i=='이전 기록')&&!PL.items.includes('이전 기록'))PL.items.push('이전 기록');LS.setItem('gplmig','1');plSaveLocal()}}catch(e){}
 if(!PL.items.includes(plCur))plCur=PL.items[0]||'기타';try{$('#pladdd').value=day(new Date())}catch(e){}}
/* 기록 서버에 붙이기: Claude 안에서는 내 계정 저장소, 밖에서는 로그인한 계정(Firebase).
   처음 붙을 때 이 기기의 기록을 합치고, 그 뒤로는 서버 기록을 따라가요. 다른 계정이 쓰던 기기면 합치지 않아요. */
/* 연습 펫 기록도 같은 저장소의 pet 문서에 둬요(js/pet.js) */
var pRemote=null,pSnapSeen=false,pDbOk=false,pDbT=0,pFresh=false;
function plDetach(){if(plUnsub)try{plUnsub()}catch(e){}plUnsub=null;plDb=null;plBase='';plKind='';plSt={s:'off',at:0};pDbOk=false;pRemote=null}
function plAttach(db,base,kind,owner){plDetach();plDb=db;plBase=base;plKind=kind;plSt={s:'wait',at:0};
 let own=null;try{own=LS.getItem('gplOwner')}catch(e){}const fresh=!!own&&own!=owner;
 let first=true;const tmr=setTimeout(()=>{if(plBase==base&&first)plNote('기록 서버에 연결하는 중이에요. 이 기기의 기록을 먼저 보여 드려요.')},10000);
 plUnsub=db.collection(base).onSnapshot(snap=>{if(snap.metadata&&snap.metadata.fromCache||plBase!=base)return;clearTimeout(tmr);plNote('');
  const logs={};let items=null,setD=null;snap.docs.forEach(d=>{const v=d.data()||{};if(d.id=='pet'&&typeof v.j=='string')pRemote=v;else if(d.id=='set')setD=v;else if(d.id=='items'&&Array.isArray(v.list))items=v.list.filter(x=>typeof x=='string').slice(0,30);else if(/^log-\d{4}-\d{2}$/.test(d.id)&&Array.isArray(v.s))logs[d.id.slice(4)]=v.s.filter(x=>x&&typeof x.t=='number'&&typeof x.d=='number').map(x=>Object.assign({t:x.t,i:String(x.i||'기타'),d:x.d,m:String(x.m||'')},x.man?{man:1}:{}))});
  const wasFirst=first;
  if(first){first=false;const toW=[];let wI=false;
   if(fresh){if(!items)items=PL_DEF.slice()}
   else{new Set([...Object.keys(logs),...Object.keys(PL.logs)]).forEach(k=>{const a=logs[k]||[],ks=new Set(a.map(x=>x.t+'|'+x.i)),add=(PL.logs[k]||[]).filter(x=>!ks.has(x.t+'|'+x.i));if(add.length){logs[k]=a.concat(add).sort((x,y)=>x.t-y.t);toW.push(k)}});
    if(!items){items=PL.items.slice();wI=true}else PL.items.forEach(x=>{if(!items.includes(x)&&Object.values(logs).flat().some(y=>y.i==x))items.push(x)})}
   setTimeout(()=>{toW.forEach(k=>plWrite('log-'+k,{s:logs[k]}));if(wI)plWI()},0);try{LS.setItem('gplOwner',owner)}catch(e){}}
  pSnapSeen=true;if(wasFirst)pFresh=fresh;try{if(PET){if(pRemote||!pDbOk||wasFirst&&fresh)pDbMerge(pRemote,wasFirst&&fresh);pRemote=null}}catch(e){}
  PL.logs=logs;PL.items=items&&items.length?items:PL.items;if(!PL.items.includes(plCur))plCur=PL.items[0]||'기타';plSaveLocal();plRender();
  plSt={s:'ok',at:Date.now()};try{if(kind=='fb'&&typeof csMerge=='function')csMerge(setD,wasFirst&&fresh,wasFirst)}catch(e){}try{if(typeof acSyncChanged=='function')acSyncChanged(wasFirst)}catch(e){}},
 e=>{clearTimeout(tmr);if(plBase!=base)return;plNote('기록 서버에 연결할 수 없어 이 기기에만 저장해요.');plDb=null;plSt={s:'err',at:0};try{if(typeof acSyncChanged=='function')acSyncChanged(false)}catch(x){}})}
(async()=>{try{const c=window.claude;if(!c||!c.use)return;const db=await c.use('db'),user=await c.use('user');if(!db||!user)return;const uid=await user.id();if(!uid)return;plAttach(db,'data/users/'+uid,'claude','c:'+uid)}catch(e){}})();
function plRender(){const ch=$('#plitems');if(!ch)return;
 ch.innerHTML=PL.items.map(x=>`<button class="plc${x==plCur&&!plEdit?' on':''}" data-n="${esc(x)}"><i style="background:${plCol(x)}"></i>${esc(x)}${plEdit?`<b class="plx" data-x="${esc(x)}">×</b>`:''}</button>`).join('')+(plEdit?'<button class="plc add" id="pldone">완료</button>':'<button class="plc add" id="pled">편집</button>');
 const now=new Date(),d0=new Date(now);d0.setHours(0,0,0,0);const T0=d0.getTime(),nd=plPer=='1'?1:plPer=='7'?7:plPer=='30'?30:0,from=nd?T0-(nd-1)*864e5:0,all=plAll(),ss=all.filter(x=>x.t>=from),tot=ss.reduce((a,x)=>a+x.d,0);
 const firstDay=all.length?new Date(all[all.length-1].t).setHours(0,0,0,0):T0,span=nd||Math.max(1,Math.round((T0-firstDay)/864e5)+1),act=new Set(ss.map(x=>day(new Date(x.t)))).size;
 $('#pltot').innerHTML=`<div class="big1"><b>${tot?hm(tot):'0분'}</b><span>${plPer=='1'?'오늘':plPer=='all'?'전체':'최근 '+nd+'일'} 연습</span></div><div><b>${ss.length}</b><span>세션</span></div><div><b>${nd==1?(ss.length?hm(tot/ss.length):'–'):(tot?hm(tot/span):'–')}</b><span>${nd==1?'세션 평균':'하루 평균'}</span></div><div><b>${act}</b><span>연습한 날</span></div>`;
 const by={};ss.forEach(x=>by[x.i]=(by[x.i]||0)+x.d);const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]),mx=rows.length?rows[0][1]:1;
 $('#plbars').innerHTML=rows.length?rows.map(([i,d])=>`<div class="plr"><span class="pln"><i style="background:${plCol(i)}"></i>${esc(i)}</span><span class="plb"><b style="width:${(d/mx*100).toFixed(1)}%;background:${plCol(i)}"></b></span><span class="plv">${hm(d)}</span><span class="plp">${Math.round(d/tot*100)}%</span></div>`).join('')+(rows.length>1?`<div class="plr pltr"><span class="pln"><span>통합</span></span><span></span><span class="plv">${hm(tot)}</span><span class="plp">100%</span></div>`:''):'<p class="plempty">이 기간에 기록이 없어요. 위 타이머로 연습하고 저장해 보세요.</p>';
 if(nd==7||nd==30){const cols=[];for(let k=nd-1;k>=0;k--){const ds=T0-k*864e5,de=ds+864e5,seg={};all.forEach(x=>{if(x.t>=ds&&x.t<de)seg[x.i]=(seg[x.i]||0)+x.d});cols.push({ds,seg,tot:Object.values(seg).reduce((a,b)=>a+b,0)})}
  const cm=Math.max(...cols.map(c=>c.tot),1800);
  $('#plcols').innerHTML=`<div class="pcg n${nd}">`+cols.map((c,j)=>{const d=new Date(c.ds),lab=nd==7?['일','월','화','수','목','금','토'][d.getDay()]:((nd-1-j)%5==0?d.getDate():'');return `<div class="pc${j==nd-1?' td':''}"><div class="pcb">${Object.entries(c.seg).map(([i,v])=>`<i style="height:${(v/cm*100).toFixed(2)}%;background:${plCol(i)}"></i>`).join('')}</div><span>${lab}</span></div>`}).join('')+`</div><div class="pcm">최대 ${hm(cm)}</div>`}else $('#plcols').innerHTML='';
 const rec=ss.slice(0,15);
 $('#pllist').innerHTML=rec.length?rec.map(x=>{const d=new Date(x.t),k=x.t+'|'+x.i,dl=plDel==k;return `<div class="plrow"><span class="plt">${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span class="pln"><i style="background:${plCol(x.i)}"></i><span>${esc(x.i)}${x.m?`<small>${esc(x.m)}</small>`:''}</span></span><span class="plv">${hm(x.d)}</span><button class="pld${dl?' on':''}" data-k="${esc(k)}" aria-label="삭제">${dl?'삭제':'×'}</button></div>`}).join(''):'<p class="plempty">아직 기록이 없어요.</p>';
 const sel=$('#pladdi');if(sel){const v=sel.value;sel.innerHTML=PL.items.map(x=>`<option>${esc(x)}</option>`).join('');sel.value=PL.items.includes(v)?v:plCur}}
$('#plitems').onclick=e=>{const x=e.target.closest('.plx');if(x){const n=x.dataset.x;PL.items=PL.items.filter(y=>y!=n);if(!PL.items.length)PL.items=['기타'];if(plCur==n){plCur=PL.items[0];tkSwitch(plCur)}plSaveLocal();plWI();plRender();return}
 const b=e.target.closest('.plc');if(!b)return;if(b.id=='pled'){plEdit=true;$('#plnewrow').hidden=false;plRender();return}if(b.id=='pldone'){plEdit=false;$('#plnewrow').hidden=true;plRender();return}if(!plEdit){plCur=b.dataset.n;tkSwitch(plCur);plRender();tkDraw()}};
$('#plnewb').onclick=()=>{const v=$('#plnewin').value.trim().slice(0,12);if(!v||PL.items.includes(v)||PL.items.length>=20)return;PL.items.push(v);plCur=v;tkSwitch(v);$('#plnewin').value='';plSaveLocal();plWI();plRender()};
$('#plper').onclick=e=>{const b=e.target.closest('button');if(!b)return;plPer=b.dataset.p;$$('#plper button').forEach(x=>x.classList.toggle('on',x==b));plDel=null;plRender()};
$('#pllist').onclick=e=>{const b=e.target.closest('.pld');if(!b)return;const k=b.dataset.k;if(plDel!=k){plDel=k;plRender();return}const ix=k.indexOf('|'),t=+k.slice(0,ix),i=k.slice(ix+1),mk=mKey(t);PL.logs[mk]=(PL.logs[mk]||[]).filter(x=>!(x.t==t&&x.i==i));try{if(typeof acDelLog=='function'&&ACS)acDelLog(t,i)}catch(e){}plDel=null;plSaveLocal();plWM(mk);plRender()};
$('#pladdb').onclick=()=>{const v=$('#pladdd').value,mn=Math.max(0,Math.min(600,Math.round(+$('#pladdm').value||0))),i=$('#pladdi').value;if(!v||!mn||!i)return;const t=new Date(v+'T20:00:00').getTime()+Math.floor(Math.random()*60000);if(isNaN(t)||t>Date.now()+864e5){plNote('미래 날짜는 추가할 수 없어요');return}plPush({t,i,d:mn*60,m:'직접 추가',man:1});plNote(v.slice(5).replace('-','/')+' · '+i+' '+mn+'분 추가됨');plRender()};
function addLog(s){plAdd(s)}
function showLog(){plRender()}
function oldShowLog(){let h='';for(let i=0;i<7;i++){const d=new Date(Date.now()-i*864e5),m=Math.round((LOG[day(d)]||0)/60);h+=`<div class="lr"><span>${i?(d.getMonth()+1)+'/'+d.getDate():'오늘'}</span><b style="width:${Math.min(70,m*2)}%"></b><em>${m}분</em></div>`}$('#log').innerHTML=h}
const fmt=x=>{x=Math.max(0,Math.floor(x));const h=Math.floor(x/3600),m=Math.floor(x%3600/60),sc=x%60;return(h?h+':':'')+String(m).padStart(2,'0')+':'+String(sc).padStart(2,'0')};
let TK={mode:'up',run:false,acc:0,st:0,goal:600,msg:''},WL=null;
const tkE=()=>TK.run?TK.acc+(Date.now()-TK.st)/1000:TK.acc;
/* 항목별로 나눠 재기: 연습 중에 다른 항목을 누르면 그때부터 그 항목 시간으로 쌓여요 */
function tkSegs(){if(!TK.segs||!TK.segs.length)TK.segs=[{c:plCur,a:0}];return TK.segs}
function tkCatsAt(E){const sg=tkSegs(),o={};sg.forEach((x,i)=>{const b=i+1<sg.length?sg[i+1].a:E,d=Math.min(b,E)-Math.min(x.a,E);if(d>0)o[x.c]=(o[x.c]||0)+d});return o}
const tkCats=()=>tkCatsAt(tkE());
function tkFirst(){const f={};tkSegs().forEach(x=>{if(f[x.c]==null)f[x.c]=x.a});return f}
function tkSwitch(c){const sg=tkSegs(),E=tkE(),l=sg[sg.length-1];if(l.c==c)return;if(E-l.a<1){l.c=c;if(sg.length>1&&sg[sg.length-2].c==c)sg.pop()}else sg.push({c,a:E})}
function tkTrim(){const E=TK.acc;TK.segs=tkSegs().filter((x,i)=>i==0||x.a<E);if(TK.segs[TK.segs.length-1].c!=plCur)TK.segs.push({c:plCur,a:E})}
function tkCommit(E){E=Math.round(E);if(E<1)return '';const C=tkCatsAt(E),f=tkFirst(),me=$('#plmemo'),m=((me&&me.value)||'').trim().slice(0,80),now=Date.now();
 const parts=Object.entries(C).filter(([,d])=>d>=1).sort((a,b)=>f[a[0]]-f[b[0]]);
 parts.forEach(([c,d])=>plPush({t:now-Math.round((E-f[c])*1000),i:c,d:Math.round(d),m}));if(me)me.value='';TK.segs=null;plRender();
 return parts.map(([c,d])=>c+' '+hm(d)).join(' · ')+(parts.length>1?' (통합 '+hm(E)+')':'')}
function tkCatDraw(){const box=$('#tkcat');if(!box)return;const E=tkE(),C=tkCatsAt(E),ks=Object.keys(C).filter(k=>C[k]>=1);let h='';
 if(ks.length){const f=tkFirst();ks.sort((a,b)=>f[a]-f[b]);
  h=ks.map(k=>`<div class="tkcr${k==plCur?' on':''}"><span class="pln"><i style="background:${plCol(k)}"></i><span>${esc(k)}</span></span><span class="tkcb"><b style="width:${Math.min(100,C[k]/Math.max(E,1)*100).toFixed(1)}%;background:${plCol(k)}"></b></span><span class="tkcv">${fmt(C[k])}</span></div>`).join('')+(ks.length>1?`<div class="tkcr tot"><span class="pln"><span>통합</span></span><span></span><span class="tkcv">${fmt(E)}</span></div>`:'')}
 if(box._h!==h){box.innerHTML=h;box._h=h}box.hidden=!h;
 $$('#plitems .plc[data-n]').forEach(b=>{const v=C[b.dataset.n]||0;let em=b.querySelector('em.plct');if(v>=1&&!plEdit){if(!em){em=document.createElement('em');em.className='plct';b.appendChild(em)}const t=fmt(v);if(em.textContent!=t)em.textContent=t}else if(em)em.remove()})}
function trk(){if(TK.run){const e=tkE();$('#trks').textContent='타이머 '+fmt(TK.mode=='down'?Math.ceil(TK.goal-e):e)}else{$('#trks').textContent='오늘 '+hm(plToday())+' 연습'}}
function tkWake(on){try{if(on&&navigator.wakeLock){navigator.wakeLock.request('screen').then(l=>{WL=l}).catch(()=>{})}else if(WL){WL.release();WL=null}}catch(e){}}
function tkDraw(){const e=tkE(),dn=TK.mode=='down';
 $('#tkd').textContent=fmt(dn?Math.ceil(TK.goal-e):e);
 $('#tkp').style.width=dn?Math.min(100,e/TK.goal*100)+'%':'0%';
 $('#tkgo').textContent=TK.run?'일시정지':e>0?'계속':'시작';tkCatDraw();
 $('#tki').textContent=TK.msg||(plCur+(TK.run?' 재는 중':' 선택됨')+' · 오늘 총 '+hm(plToday())+(e>=1?' · 다른 항목을 누르면 거기서부터 그 항목으로 나눠 재요':' · 연습하다가 항목을 바꾸면 항목별로 나눠 재요'));
 if(TK.run&&dn&&e>=TK.goal)tkDone()}
function tkDone(){const g=TK.goal;TK.run=false;TK.acc=0;tkWake(false);const r=tkCommit(g);TK.msg='완료 · '+(r||plCur+' '+hm(g))+' 기록됨';try{const c=ac(),t=c.currentTime+.05;[0,.32,.64].forEach((o,i)=>tone(i==2?1175:880,t+o,.28,'sine',.5))}catch(e){}tkDraw();trk()}
$('#tkgo').onclick=()=>{try{ac()}catch(e){}if(TK.run){TK.acc=tkE();TK.run=false;tkWake(false)}else{if(TK.mode=='down'&&TK.acc>=TK.goal)TK.acc=0;TK.msg='';TK.st=Date.now();TK.run=true;tkWake(true)}tkDraw();trk()};
$('#tksv').onclick=()=>{const e=tkE();if(e<1)return;TK.run=false;TK.acc=0;tkWake(false);const r=tkCommit(e);TK.msg=(r||plCur+' '+hm(e))+' 기록됨';tkDraw();trk()};
$('#tkrs').onclick=()=>{TK.run=false;TK.acc=0;TK.msg='';TK.segs=null;tkWake(false);tkDraw();trk()};
const tkMode=m=>{if(TK.run||TK.acc>0){TK.msg='저장하거나 리셋한 뒤에 바꿀 수 있어요';tkDraw();return}TK.mode=m;$('#tkU').classList.toggle('on',m=='up');$('#tkD').classList.toggle('on',m=='down');$('#tkg').hidden=m!='down';TK.msg='';tkDraw()};
$('#tkU').onclick=()=>tkMode('up');$('#tkD').onclick=()=>tkMode('down');
const tkSet=v=>{const m=Math.max(1,Math.min(600,Math.round(+v)||10));TK.goal=m*60;$('#tkm').value=m;tkDraw()};
$('#tkm').onchange=e=>tkSet(e.target.value);
$$('#tkg .qb button').forEach(b=>b.onclick=()=>{if(!TK.run)tkSet(b.dataset.m)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&TK.run)tkWake(true)});
setInterval(()=>{tkDraw();trk()},250);
$('#mgo').onclick=()=>{if(M.on){M.stop();if(MT.st)MT.sec+=(Date.now()-MT.st)/1000;MT.st=0;$('#mgo').innerHTML=IPLAY;$('#mdisp').classList.remove('run','mute');$$('#dots .mb').forEach(d=>d.classList.remove('on'));$$('#msub i').forEach(d=>d.classList.remove('on'));mWake(false)}else{try{ac()}catch(e){}MT.st=Date.now();M.start();$('#mgo').innerHTML=IPAUSE;$('#mdisp').classList.add('run');if(MS.mode=='l')mWake(true)}mTrk()};
$('#mgo').innerHTML=IPLAY;setBpm(80);drawDots();chipIcons();autoS();plLoad();plRender();mInit();

/* 공용 악기: 초견·기초·연습·코드표에서 써요 */
function pluck(m,t,d,v,out){const c=ac();if(!SMP.off){try{const b=ksNote(m,'g'),src=c.createBufferSource(),lp=c.createBiquadFilter(),pk=c.createBiquadFilter(),g=c.createGain(),a=v*SMP.K.g;src.buffer=b;pk.type='peaking';pk.frequency.value=110;pk.Q.value=1;pk.gain.value=3;lp.type='lowpass';lp.frequency.value=2600+6000*Math.min(1,v/.2);g.gain.setValueAtTime(a,t);g.gain.setValueAtTime(a,t+Math.max(.05,d-.08));g.gain.linearRampToValueAtTime(.0001,t+d);src.connect(pk);pk.connect(lp);lp.connect(g);g.connect(out||D('iv'));src.start(t);src.stop(t+d+.05);return}catch(e){}}
 const f=440*2**((m-69)/12),fl=c.createBiquadFilter();out=out||D('iv');
 fl.type='lowpass';fl.frequency.setValueAtTime(Math.min(7000,f*12),t);fl.frequency.exponentialRampToValueAtTime(Math.max(400,f*2.5),t+d*.6);fl.connect(out);
 [[1,1,1],[2,.6,1.5],[3,.4,2],[4,.25,2.6],[5,.16,3.2],[6,.1,4]].forEach(([h,a,k])=>{if(f*h>9000)return;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*h*(1+.0002*h*h);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a,t+.003);g.gain.setTargetAtTime(0,t+.003,d/(3.2*k));o.connect(g);g.connect(fl);o.start(t);o.stop(t+d+.1)})}

const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FLT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
function piano(m,t,d,v,sh){if(INST.pn=='ep')return epiano(m,t,d,v,sh);if(SMP.pn&&!SMP.off)return pianoS(m,t,d,v*(EXT?.72:1),sh);
 const c=ac(),f=440*2**((m-69)/12),out=D('pn'),fl=c.createBiquadFilter(),mg=c.createGain();v*=EXT?.72:1;
 const L=sh?Math.max(.18,d*1.1):Math.max(.5,d),pf=Math.max(.7,Math.min(2.2,Math.sqrt(f/200)));
 fl.type='lowpass';fl.frequency.value=2000+Math.min(1,v/.09)*2400;fl.connect(out);
 mg.gain.setValueAtTime(1,t);mg.gain.setValueAtTime(1,t+Math.max(.02,L-.16));mg.gain.linearRampToValueAtTime(.0001,t+L);mg.connect(fl);
 [[1,1,4.2,0],[1,.45,4.6,.35],[2,.9,4.5,0],[3,.7,12,0],[4,.6,16,0],[5,.46,18,0],[6,.3,20,0],[7,.2,22,0],[8,.13,24,0]].forEach(([h,a,r,dt])=>{if(f*h>9000)return;const o=c.createOscillator(),g=c.createGain(),amp=v*a*Math.pow(Math.min(1,520/f),(h-1)*.4)*.4,F=f*h,tau=8.686/(Math.min(18,Math.max(3.5,3.5+(F-165)*.075))*(dt?1.1:1));o.type='sine';o.frequency.value=f*h*Math.sqrt(1+.0003*h*h)+dt;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.004);g.gain.setTargetAtTime(amp*.0003,t+.004,tau);o.connect(g);g.connect(mg);o.start(t);o.stop(t+L+.05)});
 const s=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();s.buffer=nbuf();nf.type='bandpass';nf.frequency.value=Math.min(2600,Math.max(900,f*4));nf.Q.value=.8;ng.gain.setValueAtTime(v*2.8,t);ng.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(nf);nf.connect(ng);ng.connect(out);s.start(t);s.stop(t+.06)}
function epiano(m,t,d,v,sh){const c=ac(),f=440*2**((m-69)/12),fl=c.createBiquadFilter(),L=sh?Math.max(.16,d*1.2):Math.min(2.6,d*1.2+.4);fl.type='lowpass';fl.frequency.value=1300;fl.connect(D('pn'));[[1,1,L],[2,.3,L*.5],[3,.1,.25],[4.01,.12,.12]].forEach(([h,a,l])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*h;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a*.5,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g);g.connect(fl);o.start(t);o.stop(t+l+.05)})}
function chick(t,v){if(SMP.dr&&!SMP.off){playD('chick',t,v*SMP.KD.chick);return}const c=ac(),sr=c.createBufferSource(),bp=c.createBiquadFilter(),lp=c.createBiquadFilter(),g=c.createGain();sr.buffer=nbuf();bp.type='bandpass';bp.frequency.value=3600;bp.Q.value=.8;lp.type='lowpass';lp.frequency.value=9000;g.gain.setValueAtTime(v*.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);sr.connect(bp);bp.connect(lp);lp.connect(g);g.connect(D('dr'));sr.start(t);sr.stop(t+.22);tone(180,t,.04,'sine',v*.5,D('dr'))}
function snare(t,v){if(SMP.dr&&!SMP.off){playD(INST.dr=='br'?'btap':'snare',t,v*SMP.KD[INST.dr=='br'?'btap':'snare']);return}if(INST.dr=='br'){hit(t,.22,.3*v,2500);return}hit(t,.16,.4*v,1200);tone(190,t,.09,'triangle',.3*v,D('dr'))}
function bass(m,t,d,v){if(!SMP.off){try{return bassS(m,t,d,v)}catch(e){}}const c=ac(),f=440*2**((m-69)/12),out=D('bs');
 if(INST.bs=='ub'){const L=Math.max(.25,d),mg=c.createGain();
  mg.gain.setValueAtTime(.0001,t);mg.gain.linearRampToValueAtTime(1,t+.02);mg.gain.setValueAtTime(1,t+Math.max(.03,L-.12));mg.gain.linearRampToValueAtTime(.0001,t+L);mg.connect(out);
  [[1,1,9],[2,0,9],[3,-18,6],[4,-15,11],[5,-13.4,8],[6,-15,35],[7,-26,15],[8,-28,8]].forEach(([h,db,r])=>{if(f*h>2600)return;const o=c.createOscillator(),g=c.createGain(),a=v*Math.pow(10,db/20)*.32*(h<4&&h>1?Math.min(1,95/f):1);o.type='sine';o.frequency.value=f*h;g.gain.setValueAtTime(a,t);g.gain.setTargetAtTime(a*.0005,t+.03,8.686/r);o.connect(g);g.connect(mg);o.start(t);o.stop(t+L+.05)});
  const sn=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();sn.buffer=nbuf();nf.type='bandpass';nf.frequency.value=600;nf.Q.value=.8;ng.gain.setValueAtTime(v*.12,t);ng.gain.exponentialRampToValueAtTime(.001,t+.04);sn.connect(nf);nf.connect(ng);ng.connect(out);sn.start(t);sn.stop(t+.05);return}
 const o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type='triangle';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(420,t);fl.frequency.exponentialRampToValueAtTime(160,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(fl);fl.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05);tone(f*2,t,d,'sine',v*.5,out)}
const GRVB=[[[[0,'r',1,.7],[3,'l',.65,.22],[4,'l',.9,.85],[8,'r',1,.7],[11,'l',.65,.22],[12,'l',.9,.7],[15,'a',.55,.2]],1.2],
 [[[0,'r',1,.7],[3,'r',.6,.25],[6,'r',.75,.45],[8,'f',.85,.7],[11,'o',.6,.25],[12,'r',.8,.45],[14,'o',.65,.3],[15,'a',.6,.2]],1.4],
 [[[0,'r',1,.45],[2,'o',.6,.2],[3,'r',.6,.2],[6,'o',.7,.3],[8,'r',.9,.45],[10,'o',.6,.2],[11,'r',.6,.2],[14,'o',.7,.25],[15,'a',.55,.2]],1],
 [[[0,'r',1,.7],[3,'f',.7,.3],[6,'r',.8,.45],[8,'r',.9,.7],[11,'f',.65,.25],[12,'o',.8,.5],[15,'a',.6,.25]],1.2],
 [[[0,'r',1,.45],[2,'r',.6,.2],[4,'f',.8,.45],[7,'o',.7,.25],[8,'r',.9,.45],[10,'t',.65,.2],[12,'f',.8,.45],[14,'a',.7,.3]],1]];
const mb=pc=>35+((((pc%12)+12)%12)+1)%12;
let BUS=null,EXT=true,RV=.15;const INST={pn:'gp',bs:'ub',dr:'br'},VOL={pn:1,bs:1,dr:1,ct:1,iv:.9};
function mkBus(){const c=ac(),m=c.createGain(),cp=c.createDynamicsCompressor();m.gain.value=.75;cp.threshold.value=-16;cp.knee.value=12;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.25;m.connect(cp);cp.connect(c.destination);const cv=c.createConvolver(),n=Math.floor(c.sampleRate*1.8),ib=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}cv.buffer=ib;const rw=c.createGain();rw.gain.value=RV*1.4;cv.connect(rw);rw.connect(m);BUS={rw};['pn','bs','dr','ct','iv'].forEach(k=>{const g=c.createGain();g.gain.value=VOL[k];g.connect(m);if(k!='ct')g.connect(cv);BUS[k]=g})}
function D(n){if(!BUS)mkBus();return BUS[n]}

/* ===== 반주: 코드 차트 + 밴드 반주 + 그 진행에 연결한 반주 파일 ===== */
const NM={C:0,D:2,E:4,F:5,G:7,A:9,B:11},pcOf=x=>NM[x[0]]+(x[1]=='#'?1:x[1]=='b'?-1:0);
const RG=(a,b)=>Array.from({length:b-a},(_,i)=>a+i);
const AFA='EΔ7 G#7/D#|C#-7 B7|Bb7|EbΔ7 Eb-7:2 Ab7:3|DbΔ7 F7/C|Bb-7 Ab7|G7|CΔ7';
const PR={
'12마디 블루스':{eng:'bl',bpm:120,c:'C7|C7|C7|C7|F7|F7|C7|C7|G7|F7|C7|G7'},
'I–V–vi–IV':{c:'C|G|A-|F'},
'ii–V–I':{c:'D-7|G7|CΔ7|CΔ7'},
'마이너 i–VII–VI–V':{c:'C-|Bb|Ab|G'},
'모달: I–♭VII–IV–I':{c:'C|Bb|F|C'},
'모달: I–IV–iv–I':{c:'CΔ7|F|F-|CΔ7'},
'모달: I–♭VI–♭VII–I':{c:'C|Ab|Bb|C'},
'모달: I–♭III–♭VI–V':{c:'C|Eb|Ab|G'},
'모달: IV–iv–I–V':{c:'F|F-|C|G7'},
'펑크: Dorian 바운스 i9–IV9':{g:'f',c:'C-9|C-9|F9|F9'},
'펑크: 도미넌트 I7♯9–IV9–V9':{g:'f',c:'C7#9|F9|C7#9|G9'},
'펑크: i9–♭VII9–IV9':{g:'f',c:'C-9|Bb9|F9|C-9'},
'펑크: 8마디 i–iv–V':{g:'f',c:'C-7|C-7|F-7|F-7|C-7|C-7|G7#9|G7#9'},
'시티팝: 왕도 진행 IV–V–iii–vi':{g:'c',c:'FΔ9|G7|E-7|A-9'},
'시티팝: IV–III7–vi–V7':{g:'c',c:'FΔ7|E7|A-9|G7'},
'시티팝: I–vi–ii–V':{g:'c',c:'CΔ9 A-9|D-9 G7|CΔ9 A-9|D-9 G7'},
'시티팝: ii–V–I–IV':{g:'c',c:'D-9|G7|CΔ9|FΔ9'},
'MI 예시 1: I–♯ivø7–IV–♭VI ♭VII7':{g:'m',c:'CΔ7|F#ø7|FΔ7|AbΔ7 Bb7'},
'MI 예시 2: I–♭VII–♭VI–I':{g:'m',c:'CΔ7|Bb|AbΔ7|CΔ7'},
'MI 예시 2 리하모니: ♭VII–♭vii7 ♭III7':{g:'m',c:'CΔ7|Bb Bb-7:2 Eb7:3|AbΔ7|CΔ7'},
'MI 예시 3: I–♭VI–iv–♭II':{g:'m',c:'CΔ7|AbΔ7|F-7|DbΔ7'},
'MI 예시 3 리하모니: ii–V 연결':{g:'m',c:'CΔ7|AbΔ7 Gø7:2 C7:3|F-7 Eo7 Eb-7 Ab7|DbΔ7'},
'MI 예시 4: I–iv ♭VII7–I/3 i/♭3–iiø V7♭9':{g:'m',c:'CΔ7|F-7 Bb7|C/E C-/Eb|Dø7 G7♭9'},
'MI 예시 5: I–♭VII–IV–iv':{g:'m',c:'CΔ7|BbΔ7|FΔ7|F-7'},
'MI 예시 6: I–♭III–♭VI–♭II':{g:'m',c:'CΔ7|EbΔ7|AbΔ7|DbΔ7'},
'2024 정시 진행 (E♭)':{g:'u',sw:'.7',bpm:120,c:'EbΔ7|DbΔ7|EbΔ7|Bb- Eb7|AbΔ7|Ab-|G-7 C7|F-7|Bb7|Db7|%|%'},
'2024 정시 진행 (B♭)':{g:'u',sw:'.7',bpm:120,c:'BbΔ7|AbΔ7|BbΔ7|F-7 Bb7|EbΔ7|Eb-|D-7 G7|C-7|F7|Ab7|%|%'},
'Gm9–C11–FΔ7 / D♭m9–A♭Δ7 (16마디)':{g:'u',sw:'0',bpm:84,c:'G-9|C11|FΔ7|Eb7 D7|G-9|C11|FΔ7|B7#11|Db-9|%|AbΔ7|%|Db-9|%|AbΔ7|F(#11) Ab7alt',sec:{0:'A',8:'B'}},
'12/8 발라드: C–F/C–Dm7 G♯°7–Am7':{g:'u',sw:'1',bpm:70,c:'C|F/C|D-7 G#o7|A-7|FΔ7|G/F E-7|D-7 G7sus4|C F/G'},
'D/F♯–G/F–Em7–D':{g:'u',sw:'0',bpm:130,c:'D/F#|G/F|E-7|D'},
'파워코드: A5 F5 | G5 E5':{g:'u',sw:'0',bpm:72,c:'A5 F5|G5 E5'},
'펑크: Gm7 4마디 – D7♯9 4마디':{g:'u',eng:'f',bpm:100,c:'G-7|%|%|%|D7#9|%|%|%'},
'F–C7–Am–D7–Gm–C7':{g:'u',sw:'0',bpm:110,c:'F|C7|A-|D7|G-|C7|A- D7|G-7 C7'},
'펑크: C7 원코드':{g:'u',eng:'f',bpm:100,c:'C7|%|%|%'},
'Fm–B♭m7–D♭m':{g:'u',sw:'0',bpm:80,c:'F-|%|%|%|Bb-7|%|Db-|%'},
'Em–Em♯5–Em9–Am9–B7♭9':{g:'u',sw:'0',bpm:80,c:'E-|%|E-#5|%|E-9|%|A-9|B7♭9'},
'펑크: E♭7 원코드 – B♭7♯9':{g:'u',eng:'f',bpm:100,c:'Eb7|%|%|%|%|%|%|Eb7 Bb7#9'},
'Em9–AΔ7':{g:'u',eng:'c',bpm:96,c:'E-9|%|AΔ7|%'},
'펑크: D♭7 원코드':{g:'u',eng:'f',bpm:100,c:'Db7|%|%|%'},
'CΔ7–B♭Δ7–Fm9–F/G–G9':{g:'u',eng:'c',bpm:100,c:'CΔ7|%|BbΔ7|%|F-9|%|F/G|G9'},
'D♭Δ7–G♭sus4 G♭7–BΔ7–A♭sus4 A♭7':{g:'u',eng:'c',bpm:92,c:'DbΔ7|Gbsus4 Gb7|BΔ7|Absus4 Ab7|DbΔ7|Gbsus4 Gb7|BΔ7|Absus4 Ab7|Ebadd9|Absus4 Ab7|B7#11'},
'발라드: 캐논 진행':{g:'bd',c:'C|G/B|A-7|E-/G|FΔ7|C/E|D-7|G7sus4 G7'},
'발라드: 왕도 진행 IV–V–iii–vi':{g:'bd',c:'FΔ7|G|E-7|A-7|FΔ7|G|E-7 A7|D-7 G7sus4'},
'발라드: I–V–vi–IV':{g:'bd',c:'C|G/B|A-7|FΔ7|C/E|FΔ7|D-7|G7sus4 G7'},
'발라드: vi–IV–I–V':{g:'bd',c:'A-7|FΔ7|C|G|A-7|FΔ7|C/E|G7sus4'},
'발라드: I–vi–ii–V (1625)':{g:'bd',c:'CΔ7|A-7|D-7|G7|E-7|A-7|D-7|G7sus4 G7'},
'발라드: I–iii–IV–V':{g:'bd',c:'C|E-7|FΔ7|G7sus4 G7'},
'발라드: Just the Two of Us':{g:'bd',c:'FΔ7|E7|A-7|G-7 C7|FΔ7|E7|A-7|A-7'},
'발라드: 베이스 하행 (라인 클리셰)':{g:'bd',c:'C|C/B|A-7|A-7/G|FΔ7|C/E|D-7|G7sus4 G7'},
'발라드: IV–iv–I 차용 화음':{g:'bd',c:'FΔ7|F-6|C/E|A-7|D-7|G7sus4|C|C'},
'발라드: 가스펠 경과 화음':{g:'bd',c:'C|C7/E|F|F#o7|C/G|A7|D-7 G7|C'},
'발라드: I–I7–IV–iv':{g:'bd',c:'CΔ7|C7|FΔ7|F-6|E-7|A7|D-7 G7|CΔ7'},
'발라드: 역순환 VI7–II7–V7–I':{g:'bd',c:'A7|D7|G7|CΔ7|A7|D7|G7sus4 G7|C'},
'발라드: 후렴 진행 I–V/7–vi–I/5–IV–I/3–ii–V':{g:'bd',c:'C|G/B|A-|C/G|F|C/E|D-7|G7sus4 G7'},
'발라드: 엔딩 ♭VI–♭VII–I':{g:'bd',c:'FΔ7|G|E-7 A-7|D-7 G7sus4|AbΔ7|Bb|C|C'},
'발라드: 세컨더리 도미넌트':{g:'bd',c:'CΔ7|E7/G#|A-7|C7/G|FΔ7|D7/F#|G7sus4|G7'},
'발라드: 마이너 i–VI–III–VII':{g:'bd',c:'A-|F|C|G|A-|F|E7sus4|E7'},
'발라드: 마이너 라인 클리셰':{g:'bd',c:'A-|A-/G#|A-/G|A-/F#|FΔ7|C/E|D-7|E7sus4 E7'},
'발라드: 6–4–1–5 + 2–3–4–5':{g:'bd',c:'A-7|FΔ7|C/E|G|D-7|E-7|FΔ7 G7sus4|C'},
'발라드: 알앤비 IVΔ7–iii7–ii7–I':{g:'bd',c:'FΔ7|E-7|D-7|CΔ7|FΔ7|E-7 A7|D-9|G7sus4 G7'},
'발라드: 키 체인지 (반음 위로)':{g:'bd',c:'C|G/B|A-7|FΔ7|D-7|G7sus4|Ab7sus4|Ab7|Db|Ab/C|Bb-7|GbΔ7|Eb-7|Ab7sus4|Db|Db'},
'Afro 1':{bpm:60,c:AFA+'|Cø7|F7♭9|F#-7|B7|EΔ7|%|F-7|Bb7|'+AFA,sec:{0:'A',8:'B',16:'A'},rep:[0,7],play:[...RG(0,8),...RG(0,8),...RG(8,16),...RG(16,24)]}
};
function parse(txt){const bars=[];txt.split('|').forEach(x=>{x=x.trim();if(x=='%'){bars.push({rep:1,ev:bars.length?bars[bars.length-1].ev:[]});return}const tk=x.split(/\s+/),df=[[0],[0,2],[0,2,3],[0,1,2,3]][Math.min(tk.length,4)-1];bars.push({ev:tk.map((tt,i)=>{let bt=df[i];const m=tt.match(/:(\d)$/);if(m){bt=+m[1];tt=tt.slice(0,-2)}const sp=tt.split('/'),r=sp[0].match(/^([A-G][#b]?)(.*)$/);return{b:bt,rn:r[1],r:pcOf(r[1]),q:r[2],bn:sp[1]||null,bp:sp[1]?pcOf(sp[1]):null}})})});return bars}
let CB=[];
PR['재즈 발라드 2 (D 단조)']={g:'u',sw:'b',bpm:60,c:'D- D-Δ7|D-7 D-6|G- G-Δ7|G-7 G-7 A7|D-|D9#5|G-7 C7♭9|F6 Eø7 A7|F6 Eb-7 Ab7|DbΔ7 Bb-7|Eb-7 Ab7|Db6 Bb7#5|Eb-7 Ab7|DbΔ7 Bb-7|Eb-7 Ab7|G-7|C7|D- D-Δ7|D-7 D-6|G- G-Δ7|G-7 G-7 A7|D-|D9#5|G-7 C7♭9|F6 Eø7 A7',sec:{0:'A',7:'1.',8:'2.',9:'B',17:'A'},rep:[0,7],play:[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24],t:[2,1]};
/* 진행마다의 으뜸음 [음, 마이너?] — 적지 않은 건 C (첫 코드가 Cm이면 C 마이너) */
Object.entries({'발라드: 마이너 i–VI–III–VII':[9,1],'발라드: 마이너 라인 클리셰':[9,1],'2024 정시 진행 (E♭)':[3,0],'2024 정시 진행 (B♭)':[10,0],'Gm9–C11–FΔ7 / D♭m9–A♭Δ7 (16마디)':[5,0],'D/F♯–G/F–Em7–D':[2,0],'파워코드: A5 F5 | G5 E5':[9,1],'펑크: Gm7 4마디 – D7♯9 4마디':[7,1],'F–C7–Am–D7–Gm–C7':[5,0],'Fm–B♭m7–D♭m':[5,1],'Em–Em♯5–Em9–Am9–B7♭9':[4,1],'펑크: E♭7 원코드 – B♭7♯9':[3,0],'Em9–AΔ7':[4,1],'펑크: D♭7 원코드':[1,0],'D♭Δ7–G♭sus4 G♭7–BΔ7–A♭sus4 A♭7':[1,0],'Afro 1':[4,0]}).forEach(([n,t])=>{if(PR[n])PR[n].t=t});
const prT=nm=>{const P=PR[nm]||{};if(P.t)return P.t;const b=parse(P.c||'C')[0],c=b&&b.ev[0];return c&&c.r==0&&/^-/.test(c.q||'')?[0,1]:[0,0]};
const KMAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],KMIN=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
const keyName=(pc,mi)=>(mi?KMIN:KMAJ)[((pc%12)+12)%12];
const keyLab=(pc,mi)=>keyName(pc,mi).replace('#','♯').replace(/^([A-G])b/,'$1♭')+(mi?' 마이너':'');
const prKeyLab=(nm,k)=>{const t=prT(nm);return keyLab(t[0]+k,t[1])};
const GBPM={0:90,bd:70,m:90,u:90,f:100,c:112};
const fillBp=()=>{const g=$('#gn').value;$('#bp').innerHTML=Object.keys(PR).filter(k=>(PR[k].g||'0')==g).map(k=>`<option>${esc(k)}</option>`).join('')};
function bkKeyOpts(){const v=$('#bk').value||'0',nm=$('#bp').value;$('#bk').innerHTML=RG(0,12).map(i=>`<option value="${i}">${prKeyLab(nm,i)} 키</option>`).join('');$('#bk').value=v}
let SPF=null,BKKEY=0;const useFlat=(nm,k)=>{const t=prT(nm),pc=(t[0]+k)%12;return t[1]?[0,2,3,5,7,10].includes(pc):[0,1,3,5,6,8,10].includes(pc)};
const spell=(pc,orig,k)=>k?((SPF!=null?SPF:[1,3,5,6,8,10].includes(k))?FLT:SH)[(pc+k)%12]:orig;
const SIM='<svg class="sim" viewBox="0 0 40 40"><path d="M10 32L30 8" stroke="#fff" stroke-width="4" fill="none"/><circle cx="12" cy="13" r="3.5" fill="#fff"/><circle cx="28" cy="27" r="3.5" fill="#fff"/></svg>';
function chTxt(e,k){const rt=spell(e.r,e.rn,k),a=rt[1]?'<sup>'+(rt[1]=='#'?'♯':'♭')+'</sup>':'',q=e.q?'<sub>'+e.q.replace('-','−').replace(/#/g,'♯').replace(/^o/,'°')+'</sub>':'',sl=e.bn?spell(e.bp,e.bn,k):'',bs=sl?'<i class="sl">/'+sl[0]+(sl[1]?(sl[1]=='#'?'♯':'♭'):'')+'</i>':'';return '<b>'+rt[0]+'</b>'+a+q+bs}
function drawChart(){const nm=$('#bp').value,p=PR[nm],k=+$('#bk').value;SPF=useFlat(nm,k);BKKEY=(prT(nm)[0]+k)%12;BKCH=null;BKLM='-';
 $('#chart').innerHTML=chartHTML(nm,p,k,/12\/8/.test(nm)?'12/8':'4/4','Key '+prKeyLab(nm,k))}
function chartHTML(nm,p,k,ts,kt){CB=parse(p.c);
 let h=`<div class="ct">${esc(nm)}</div><div class="cm"><span>${ts}</span><span>${esc(kt)}</span></div>`;
 CB.forEach((b,i)=>{if(i%4==0)h+='<div class="cr">';
  const sc=p.sec&&p.sec[i],cls=['cb',sc?'sec':'',p.rep&&p.rep[0]==i?'rl':'',p.rep&&p.rep[1]==i?'rr':'',i==CB.length-1?'fin':''].join(' ');
  h+=`<div class="${cls}" data-i="${i}">${sc?`<span class="tag">${sc}</span>`:''}`;
  if(b.rep)h+=SIM;else b.ev.forEach((e,j)=>{const L=b.ev.length>3?e.b*25+3:b.ev.length>2?[3,40,68][j]:e.b*25+4;h+=`<div class="chd${b.ev.length>2?' sm':''}" data-j="${j}" style="left:${L}%">${chTxt(e,k)}</div>`});
  h+='</div>';if(i%4==3||i==CB.length-1)h+='</div>'});
 return h}
/* ===== 반주 파일에 코드 차트 붙이기 ===== */
let BKCH=null,BKLM='-';
/* 흔히 쓰는 코드 표기(Am7, Cmaj7, F#m7b5, Bb7/D …)를 차트 형식으로 바꿔요 */
function bkTok(t){t=t.replace(/♯/g,'#').replace(/♭/g,'b').replace(/△/g,'Δ').replace(/°/g,'o');const m=t.match(/^([A-Ga-g])([#b]?)([^/]*)(?:\/([A-Ga-g])([#b]?))?$/);if(!m)return null;
 let q=m[3].replace(/[()]/g,'');const R=m[1].toUpperCase()+m[2];
 if(/^(m7b5|m7-5|min7b5|-7b5|ø7?)$/.test(q))q='ø7';else if(/^(dim7|o7)$/.test(q))q='o7';else if(/^(dim|o)$/.test(q))q='o';
 else if(/^(maj|ma|M|Δ)$/.test(q))q='Δ7';else if(/^(mM|m\(?maj|minmaj|-Δ|-maj|mΔ)/.test(q))q='-Δ'+(q.match(/\d+$/)||['7'])[0];
 else{q=q.replace(/^(maj|ma|M)(?=\d)/,'Δ').replace(/^(min|mi|m)(?!aj)/,'-')}
 q=q.replace(/(\d|\()b(?=\d)/g,'$1♭').replace(/^aug$/,'+');return R+q+(m[4]?'/'+m[4].toUpperCase()+m[5]:'')}
function bkChordConv(txt){const bars=[],bad=[];String(txt||'').replace(/\n+/g,'|').split('|').forEach(x=>{x=x.trim();if(!x)return;if(x=='%'){if(bars.length)bars.push('%');return}
  const tk=x.split(/\s+/).map(t=>{const v=bkTok(t);if(!v)bad.push(t);return v}).filter(Boolean).slice(0,4);if(tk.length)bars.push(tk.join(' '))});return{txt:bars.join('|'),n:bars.length,bad}}
function drawCustom(o){const cv=bkChordConv(o.ch);if(!cv.n)return false;SPF=null;$('#chart').innerHTML=chartHTML(o.name||'내 코드 차트',{c:cv.txt},0,'4/4',o.key?'Key '+o.key:'내 코드 차트');BKCH=o;BKLM='-';return true}
function bkChartFor(o){if(o&&o.ch&&drawCustom(o))return;if(BKCH)drawChart()}
/* 재생 위치에 맞춰 차트의 마디·코드를 밝혀요 (BPM과 1마디 시작 위치가 있을 때) */
function bkSyncChart(){if(B&&B.on)return;const o=BK.cur,a=BK.a;let key='',txt='';
 if(o&&a&&a.getAttribute('src')&&+o.bpm>0&&(o.ch?BKCH===o:(!BKCH&&bkHere(o)))&&CB.length){const bp=60/(+o.bpm),pos=a.currentTime-(+o.start||0),ord=!o.ch&&PR[$('#bp').value]&&PR[$('#bp').value].play||CB.map((_,i)=>i),n=ord.length;
  if(pos<0){if(pos>-4*bp-.05){key='cin';txt='카운트 인'}}
  else{const bi=Math.floor(pos/(4*bp)),ch=Math.floor(bi/n);if(!(+o.choruses)||ch<+o.choruses){const ci=ord[bi%n],beat=Math.floor((pos-bi*4*bp)/bp),ev=(CB[ci]||{}).ev||[];let j=0;ev.forEach((e,x)=>{if(e.b<=beat)j=x});key=ci+':'+j+':'+(bi%n);txt=`${(+o.choruses)!==1?'코러스 '+(ch+1)+((+o.choruses)?' / '+o.choruses:'')+' · ':''}${bi%n+1}마디`}}}
 if(key===BKLM)return;BKLM=key;$('#bkPos').textContent=txt;
 $$('#chart .cb.on').forEach(e=>e.classList.remove('on'));$$('#chart .chd.cur').forEach(e=>e.classList.remove('cur'));
 if(key&&key!='cin'){const[ci,j]=key.split(':').map(Number),cb=$(`#chart .cb[data-i="${ci}"]`);if(cb){cb.classList.add('on');const d=cb.querySelector(`.chd[data-j="${j}"]`);if(d)d.classList.add('cur')}}}
/* --- 코드 자동 찾기 (실험): 박자마다 크로마를 구해 코드 모양과 맞춰 봐요 --- */
function bkFFT(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,b=a+len/2,tr=re[b]*cr-im[b]*ci,ti=re[b]*ci+im[b]*cr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}}
const BKQ=[['',[0,4,7],[1,1,.7]],['-',[0,3,7],[1,1,.7]],['7',[0,4,7,10],[1,1,.6,.8]],['Δ7',[0,4,7,11],[1,1,.6,.8]],['-7',[0,3,7,10],[1,1,.6,.8]],['ø7',[0,3,6,10],[1,1,.8,.8]],['o7',[0,3,6,9],[1,1,.8,.8]],['sus4',[0,5,7],[1,1,.7]]];
async function bkDetect(o,msg){let blob=o.blob;if(!blob&&o.src){const r=await fetch(o.src);blob=await r.blob();o.blob=blob}if(!blob)throw new Error('nofile');
 const idle=()=>new Promise(r=>setTimeout(r,0));
 msg('소리를 읽는 중…');const ab=await blob.arrayBuffer(),c=ac(),buf=await new Promise((res,rej)=>{const q=c.decodeAudioData(ab,res,rej);if(q&&q.then)q.then(res,rej)});
 const ds=Math.max(1,Math.round(buf.sampleRate/11025)),sr=buf.sampleRate/ds,n=Math.floor(buf.length/ds),x=new Float32Array(n),nc=buf.numberOfChannels;
 for(let ch=0;ch<nc;ch++){const d=buf.getChannelData(ch);for(let i=0;i<n;i++){let s=0;for(let k=0;k<ds;k++)s+=d[i*ds+k]||0;x[i]+=s/ds/nc}}
 await idle();let bpm=+o.bpm,start=o.start!=null&&o.start!==''?+o.start:null,beatPh=null;
 /* 박자: 스펙트럼 변화(onset)로 템포와 박의 위치를 찾아요 */
 if(!(bpm>0)||start==null){msg('박자를 찾는 중…');const FN=1024,H=256,F=Math.max(0,Math.floor((n-FN)/H)),fl=new Float32Array(F),r1=new Float64Array(FN),i1=new Float64Array(FN),w1=new Float64Array(FN);for(let i=0;i<FN;i++)w1[i]=.5-.5*Math.cos(2*Math.PI*i/(FN-1));
  const prev=new Float64Array(FN/2);for(let f=0;f<F;f++){for(let i=0;i<FN;i++){r1[i]=x[f*H+i]*w1[i];i1[i]=0}bkFFT(r1,i1);let s=0;for(let k=1;k<FN/2;k++){const m=Math.log(1+100*Math.hypot(r1[k],i1[k]));if(m>prev[k])s+=m-prev[k];prev[k]=m}fl[f]=s;if(f%600==0)await idle()}
  const fps=sr/H,A=Math.round(fps*.4),on=new Float32Array(F);for(let f=0;f<F;f++){const lo=Math.max(0,f-A),hi=Math.min(F-1,f+A);let m=0,c2=0;for(let g=lo;g<=hi;g+=4){m+=fl[g];c2++}on[f]=Math.max(0,fl[f]-m/c2)}
  const acr=l=>{const l0=Math.floor(l),fr=l-l0;let s=0;for(let f=0;f+l0+1<F;f++)s+=on[f]*(on[f+l0]*(1-fr)+on[f+l0+1]*fr);return s};
  if(!(bpm>0)){let best=-1,bl=100;for(let b=50;b<=200;b+=.5){const L=fps*60/b;let s=0;for(let m=1;m<=4;m++)s+=acr(m*L)/(m==3?2:1);s*=Math.exp(-.5*Math.pow(Math.log2(b/105),2));if(s>best){best=s;bl=b}}bpm=Math.round(bl)}
  if(start==null){const L=fps*60/bpm;let b0=0,bsc=-1;for(let ph=0;ph<L;ph+=.5){let s=0;for(let t=ph;t<F;t+=L)s+=on[Math.round(t)]||0;if(s>bsc){bsc=s;b0=ph}}beatPh=b0/fps;start=beatPh}}
 /* 박마다 크로마: 위쪽(300–2000Hz)은 화음, 아래쪽은 배음까지 본 베이스 음 */
 msg('코드를 찾는 중…');const bs=60/bpm,N=4096,re=new Float64Array(N),im=new Float64Array(N),win=new Float64Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));
 const bins=[];for(let k=1;k<N/2;k++){const f=k*sr/N;if(f>=300&&f<2000)bins.push([k,((Math.round(12*Math.log2(f/440))+69)%12+12)%12])}
 const MB=f=>{const k0=Math.round(f*N/sr);let v=0;for(let j=k0-1;j<=k0+1;j++)if(j>0)v=Math.max(v,Math.hypot(re[j],im[j]));return v};
 const beats=[];for(let t=start;t+bs<=n/sr&&beats.length<72*4;t+=bs){const c0=Math.floor((t+bs/2)*sr-N/2);for(let i=0;i<N;i++){const v=x[c0+i]||0;re[i]=v*win[i];im[i]=0}bkFFT(re,im);
  const ch=new Float64Array(12),bc=new Float64Array(12);bins.forEach(([k,pc])=>{ch[pc]+=Math.hypot(re[k],im[k])});
  for(let m=28;m<=55;m++){const f=440*Math.pow(2,(m-69)/12),sal=Math.cbrt(MB(f)*MB(2*f)*MB(3*f));bc[m%12]+=sal*sal}beats.push([ch,bc]);if(beats.length%32==0)await idle()}
 /* 1마디 찾기: 화음이 가장 크게 바뀌는 박 · 카운트 인처럼 화음 없는 앞 마디는 건너뛰기 */
 if(beatPh!=null&&beats.length>8){const sumb=(a,b)=>{const u=[new Float64Array(12),new Float64Array(12)];for(let i=a;i<b;i++)for(let q=0;q<12;q++){u[0][q]+=beats[i][0][q];u[1][q]+=beats[i][1][q]*(i==a?2:.5)}return u},
   cs=(a,b)=>{let d=0,na=0,nb=0;for(let q=0;q<12;q++){const u=a[0][q]+a[1][q]*2,v=b[0][q]+b[1][q]*2;d+=u*v;na+=u*u;nb+=v*v}return d/Math.sqrt(na*nb||1)};
  let bo=0,bsc=-1;for(let o2=0;o2<4;o2++){let s=0;for(let i=o2+4;i+1<beats.length;i+=4)s+=1-cs(sumb(i-2,i),sumb(i,i+2));if(s>bsc){bsc=s;bo=o2}}if(bo){beats.splice(0,bo);start+=bo*bs}
  const E=[];for(let b=0;b*4+3<beats.length;b++){let e=0;for(let i=b*4;i<b*4+4;i++)for(let q=0;q<12;q++)e+=beats[i][0][q]+beats[i][1][q];E.push(e)}const md=E.slice().sort((a,b)=>a-b)[E.length>>1]||0;let sk=0;while(sk<4&&sk<E.length-1&&E[sk]<md*.35)sk++;if(sk){beats.splice(0,sk*4);start+=sk*4*bs}}
 beats.splice(64*4);
 /* 코드 틀 (배음 포함)과 맞춰 보기: 마디 전체로 보고, 3박에서 화음이 확실히 바뀔 때만 둘로 나눠요 */
 const TPL=[];for(let r=0;r<12;r++)BKQ.forEach(([q,iv,w])=>{const t=new Float64Array(12);iv.forEach((s2,i)=>{t[(r+s2)%12]+=w[i];t[(r+s2+7)%12]+=w[i]*.33;t[(r+s2+4)%12]+=w[i]*.2});TPL.push({nm:['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'][r]+q,r,t,tn:Math.hypot(...t),pen:(iv.length>3?.025:0)+(/o|ø/.test(q)?.08:0)})});
 const score=(lo,hi,bw)=>{const ch=new Float64Array(12),bc=new Float64Array(12);for(let i=lo;i<hi&&i<beats.length;i++){const wb=i==lo?2:.5;for(let p=0;p<12;p++){ch[p]+=beats[i][0][p];bc[p]+=beats[i][1][p]*wb}}const nm=Math.hypot(...ch)||1,bm=Math.max(...bc)||1;return TPL.map(T=>{let d=0;for(let p=0;p<12;p++)d+=ch[p]*T.t[p];return d/nm/T.tn+bw*bc[T.r]/bm-T.pen})};
 const arg=a=>{let b=0;a.forEach((v,i)=>{if(v>a[b])b=i});return b};
 const bars=[];for(let b=0;b*4<beats.length;b++){const lo=b*4,w=arg(score(lo,lo+4,.8));if(lo+2>=beats.length){bars.push(TPL[w].nm);continue}
  const a=arg(score(lo,lo+2,.8)),c2=arg(score(lo+2,lo+4,.8));let sp=false;if(a!=c2&&TPL[a].r!=TPL[c2].r){const TA=score(lo,lo+2,0),TB=score(lo+2,lo+4,0);sp=a==w?TB[c2]-TB[w]>.1:c2==w?TA[a]-TA[w]>.1:(TA[a]-TA[w]>.05&&TB[c2]-TB[w]>.05)}
  bars.push(sp?TPL[a].nm+' '+TPL[c2].nm:TPL[w].nm)}
 return{ch:bars.reduce((s2,v,i)=>s2+(i?(i%4?' | ':' |\n'):'')+v,''),bpm,start:Math.round(start*100)/100,n:bars.length}}
const BK={db:null,ok:false,mine:[],shared:[],cur:null,url:null,a:null,A:null,B:null,ab:0,rate:1,raf:0,edit:null,tok:0};
const BKX=/\.(mp3|m4a|aac|wav|ogg|oga|flac|mp4)$/i;
const bkT=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const bkName=f=>(f.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim()||'반주').slice(0,60);
const BKIPAUSE='<svg viewBox="0 0 24 24" width="34" height="34"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg>',BKIPLAY='<svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" fill="currentColor"/></svg>';
function bkAudio(){if(!BK.a){const a=new Audio();a.preload='auto';a.setAttribute('playsinline','');try{a.preservesPitch=true}catch(e){}try{a.webkitPreservesPitch=true}catch(e){}
 a.addEventListener('loadedmetadata',()=>{if(BK.cur&&isFinite(a.duration)&&a.duration>0){BK.cur.dur=a.duration;if(!BK.cur.sh)bkPut(BK.cur)}a.playbackRate=BK.rate;bkUi()});
 a.addEventListener('play',()=>{bkUi();bkLoop()});a.addEventListener('pause',()=>{bkUi();bkMiniUi()});a.addEventListener('ended',()=>{bkUi();bkMiniUi()});
 a.addEventListener('error',()=>{if(BK.cur&&a.getAttribute('src'))bkMsg('이 파일은 재생할 수 없어요. MP3나 M4A 파일인지 확인해 주세요.')});BK.a=a}return BK.a}
const bkPlaying=()=>!!(BK.a&&!BK.a.paused&&!BK.a.ended);
function bkMsg(x){const e=$('#bkMsg');e.textContent=x||'';e.hidden=!x}
function bkdbOpen(){return new Promise(res=>{try{const r=indexedDB.open('pno-backing',1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('t'))d.createObjectStore('t',{keyPath:'id'})};r.onsuccess=()=>{BK.db=r.result;BK.ok=true;res(true)};r.onerror=()=>res(false);r.onblocked=()=>res(false)}catch(e){res(false)}})}
const bkSt=m=>BK.db.transaction('t',m||'readonly').objectStore('t');
function bkPut(o){if(!BK.ok||o.sh)return;try{bkSt('readwrite').put(o)}catch(e){}}
function bkDel(id){if(!BK.ok)return;try{bkSt('readwrite').delete(id)}catch(e){}}
function bkAll(){return new Promise(res=>{try{const q=bkSt().getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}})}
function bkFind(id){return BK.mine.concat(BK.shared).find(o=>String(o.id)===String(id))}
const bkSel=()=>({p:$('#bp').value,k:+$('#bk').value});
const bkHere=o=>{const s2=bkSel();return !!o.p&&o.p==s2.p&&(+o.k||0)==s2.k};
function bkLinked(){return BK.mine.filter(bkHere).concat(BK.shared.filter(bkHere))}
const bkLinkLab=o=>o.ch?'내 코드 차트':o.p&&PR[o.p]?o.p+' · '+prKeyLab(o.p,+o.k||0):'진행 연결 안 됨';
/* 차트 바꾸기 (반주 목록에서 고를 때) */
function bkSetChart(nm,k){if(!PR[nm])return;if(B&&(B.on||BPAUSE!=null))bandStop();const g=PR[nm].g||'0';if($('#gn').value!=g){$('#gn').value=g;fillBp()}$('#bp').value=nm;bkKeyOpts();$('#bk').value=String(k||0);$('#bbpm').value=String(PR[nm].bpm||GBPM[g]||90);drawChart();bandReps();autoInst();bandLab()}
function bkChartChanged(newProg){if(BKCH&&BK.cur===BKCH){bkPause();BK.cur=null}if(newProg){if(B&&(B.on||BPAUSE!=null))bandStop();bkKeyOpts();$('#bk').value=String(((BKKEY-prT($('#bp').value)[0])%12+12)%12);$('#bbpm').value=String(PR[$('#bp').value].bpm||GBPM[$('#gn').value]||90)}drawChart();if(newProg){bandReps();autoInst()}bandLab();bkSync()}
function bkSync(){const L=bkLinked();if(BK.cur&&(L.includes(BK.cur)||BKCH===BK.cur)){bkRender();return}if(bkPlaying())bkPause();
 if(L.length)bkLoad(L[0],false,true);else{BK.tok++;BK.cur=null;BK.A=BK.B=null;BK.ab=0;if(BK.a){BK.a.removeAttribute('src');try{BK.a.load()}catch(e){}}bkMsg('');bkRender()}}
async function bkLoad(o,play,keepChart){const a=bkAudio(),tok=++BK.tok;try{a.pause()}catch(e){}bkMsg('');
 if(!keepChart&&!o.ch&&o.p&&PR[o.p]&&!bkHere(o))bkSetChart(o.p,+o.k||0);
 BK.cur=o;BK.A=BK.B=null;BK.ab=0;bkChartFor(o);bkRender();
 let blob=o.blob;if(!blob&&o.src){bkMsg('반주를 불러오는 중…');try{const r=await fetch(o.src);if(!r.ok)throw 0;blob=await r.blob();o.blob=blob}catch(e){if(tok==BK.tok)bkMsg('반주 파일을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');return}if(tok!=BK.tok)return;bkMsg('')}
 if(!blob)return;if(BK.url){try{URL.revokeObjectURL(BK.url)}catch(e){}}BK.url=URL.createObjectURL(blob);a.src=BK.url;try{a.load()}catch(e){}a.playbackRate=BK.rate;bkUi();if(play)bkPlay()}
function bkPlay(){if(B&&B.on)bandPause();if(!BK.cur){const L=bkLinked();if(L.length)bkLoad(L[0],true,true);else bkMsg('이 진행에 연결된 반주 파일이 없어요.');return}
 const a=bkAudio();if(!a.getAttribute('src'))return;try{ac()}catch(e){}
 if(BK.A!=null&&BK.B!=null&&(a.currentTime<BK.A||a.currentTime>=BK.B-.05))a.currentTime=BK.A;else if(a.ended)a.currentTime=0;
 a.playbackRate=BK.rate;a.loop=BK.B==null;const pr=a.play();if(pr&&pr.catch)pr.catch(e=>{if(e&&e.name=='NotAllowedError')bkMsg('재생 버튼을 한 번 더 눌러 주세요.');else if(e&&e.name!='AbortError')bkMsg('이 파일은 재생할 수 없어요. MP3나 M4A 파일인지 확인해 주세요.')})}
function bkPause(){if(BK.a&&!BK.a.paused)BK.a.pause()}
function bkLoop(){cancelAnimationFrame(BK.raf);const st=()=>{const a=BK.a;if(!a||a.paused){bkProg();return}
  if(BK.B!=null&&a.currentTime>=BK.B)a.currentTime=BK.A||0;bkProg();BK.raf=requestAnimationFrame(st)};BK.raf=requestAnimationFrame(st)}
function bkProg(){bkSyncChart();const a=BK.a,on=!!(BK.cur&&a&&a.getAttribute('src')),d=on&&isFinite(a.duration)?a.duration:0,c=on?a.currentTime:0;$('#bkCur').textContent=bkT(c);$('#bkDur').textContent=bkT(d);if(!BK.seeking)$('#bkSeek').value=d?Math.round(c/d*1000):0;
 const z=$('#bkABz');if(d&&BK.A!=null){z.hidden=false;const b=BK.B!=null?BK.B:c;z.style.left=(BK.A/d*100)+'%';z.style.width=Math.max(.6,(Math.max(b,BK.A)-BK.A)/d*100)+'%'}else z.hidden=true}
function bkUi(){const o=BK.cur,p=bkPlaying();$('#bkgo').innerHTML=p?BKIPAUSE:BKIPLAY;$('#bkgo').classList.toggle('on',p);$('#bkcard').classList.toggle('none',!o);$('#bkcard').hidden=!o;
 $('#bkTitle').textContent=o?o.name:'이 진행의 반주가 아직 없어요';
 $('#bkMeta').textContent=o?[o.dur?bkT(o.dur):'',o.bpm?o.bpm+' BPM':'',o.sh?'앱에 들어 있는 반주':'',bkHere(o)?'':bkLinkLab(o)].filter(Boolean).join(' · ')||'내 반주':'';
 const m=$('#bkMemo');m.textContent=o&&o.memo?o.memo:'';m.hidden=!(o&&o.memo);
 $('#bkAB').textContent=BK.ab==0?'구간 반복: A 지점 찍기':BK.ab==1?'구간 반복: B 지점 찍기':'구간 반복 풀기 ('+bkT(BK.A)+'–'+bkT(BK.B)+')';$('#bkAB').classList.toggle('on',BK.ab>0);
 $$('#bkList .bki,#bkShared .bki').forEach(el=>{const on=o&&el.dataset.id===String(o.id);el.classList.toggle('on',!!on);const b=el.querySelector('.bkpl');if(b)b.innerHTML=on&&p?'❚❚':'▶'});bkProg();bkMiniUi()}
function bkMiniUi(){const el=$('#bkmini');if(!el)return;let onBk=false;try{onBk=S[curTab].id=='backing'}catch(e){}const bo=!!(B&&B.on),show=(bkPlaying()||bo)&&!onBk;el.hidden=!show;if(show)$('#bkmt').textContent=bo?$('#bp').value:(BK.cur?BK.cur.name:'')}
function bkKeySel(o){const nm=o.p&&PR[o.p]?o.p:null;return RG(0,12).map(i=>`<option value="${i}"${(+o.k||0)==i?' selected':''}>${nm?prKeyLab(nm,i):N[i]} 키</option>`).join('')}
function bkItem(o){const here=bkHere(o),meta=[here?'':bkLinkLab(o),o.dur?bkT(o.dur):'',o.bpm?o.bpm+' BPM':'',o.memo||''].filter(Boolean).join(' · ');
 return `<div class="bki${here?' here':''}" data-id="${esc(o.id)}"><button class="bkpl" data-a="play" aria-label="${esc(o.name)} 재생">▶</button><button class="bkn" data-a="play"><b>${here?'<i class="bkbadge">이 진행</i>':''}${esc(o.name)}</b><small>${esc(meta||(o.sh?'눌러서 재생':'길이 확인 중'))}</small></button>${o.sh?'':`<button class="bked" data-a="edit" aria-label="${esc(o.name)} 수정">✎</button>`}</div>`+
 (!o.sh&&BK.edit===String(o.id)?`<div class="bkedit" data-id="${esc(o.id)}"><label class="fl"><span>이름</span><input data-f="name" maxlength="60" value="${esc(o.name)}"></label><label class="fl"><span>연결할 코드 진행</span><select data-f="p"><option value="">연결 안 함</option>${Object.keys(PR).map(n=>`<option${n==o.p?' selected':''}>${esc(n)}</option>`).join('')}</select></label><div class="bkeg"><label class="fl"><span>키</span><select data-f="k"${o.p?'':' disabled'}>${bkKeySel(o)}</select></label><label class="fl"><span>BPM</span><input data-f="bpm" type="number" min="30" max="260" inputmode="numeric" value="${esc(o.bpm||'')}"></label></div><label class="fl"><span>코드 차트 (선택) · 마디는 | 로 나눠요. 쓰면 이 반주를 틀 때 이 차트가 떠요</span><textarea data-f="ch" maxlength="2000" rows="3" placeholder="예: Am7 | D7 | Gmaj7 | Cmaj7&#10;F#m7b5 B7 | Em | %">${esc(o.ch||'')}</textarea></label><div class="row bkdet"><button class="sc2" data-a="detect">코드 자동 찾기 (실험)</button><small class="bkdm"></small></div><div class="bkeg"><label class="fl"><span>1마디 시작 (초)</span><input data-f="start" type="number" min="0" step=".01" inputmode="decimal" value="${esc(o.start!=null?o.start:'')}"></label><button class="sc2 bkst" data-a="setstart">지금 위치를 1마디로</button></div><label class="fl"><span>메모 (선택)</span><textarea data-f="memo" maxlength="300" rows="2" placeholder="예: 2번째 버전, 인트로 4마디">${esc(o.memo||'')}</textarea></label><div class="row"><button class="sc2" data-a="done">완료</button><button class="sc2 bkdel" data-a="del">삭제</button></div></div>`:'')}
function bkRender(){const mine=BK.mine.filter(bkHere).concat(BK.mine.filter(o=>!bkHere(o)));
 $('#bkList').innerHTML=mine.length?mine.map(bkItem).join(''):'';
 const sh=BK.shared.filter(bkHere).concat(BK.shared.filter(o=>!bkHere(o)));$('#bkShWrap').hidden=!sh.length;$('#bkShared').innerHTML=sh.map(bkItem).join('');bkUi()}
async function bkAdd(files){let n=0,first=null;const s2=bkSel(),bpm=$('#bbpm').value||'';for(const f of files){if(!(/^audio\//.test(f.type||'')||BKX.test(f.name||'')))continue;
  let blob=f;try{blob=new Blob([await f.arrayBuffer()],{type:f.type||'audio/mpeg'})}catch(e){}
  const o={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:bkName(f.name||''),file:(f.name||'').slice(0,120),p:s2.p,k:s2.k,memo:'',bpm,blob,t:Date.now(),dur:0};BK.mine.unshift(o);bkPut(o);n++;if(!first)first=o}
 if(!n){bkMsg('오디오 파일(MP3, M4A, WAV)만 넣을 수 있어요.');return}
 bkMsg(BK.ok?'':'이 화면에서는 반주를 저장할 수 없어서 페이지를 닫으면 사라져요.');bkRender();if(!bkPlaying()||!bkHere(BK.cur||{}))bkLoad(first,false,true)}
$('#bkFile').onchange=e=>{const fs=[...(e.target.files||[])];e.target.value='';if(fs.length)bkAdd(fs)};
$('#bkgo').onclick=()=>{if(bkPlaying())bkPause();else bkPlay()};
$('#bkBack').onclick=()=>{const a=BK.a;if(a&&BK.cur&&a.getAttribute('src'))a.currentTime=Math.max(BK.B!=null?BK.A:0,a.currentTime-5);bkProg()};
$('#bkFwd').onclick=()=>{const a=BK.a;if(a&&BK.cur&&a.getAttribute('src')&&isFinite(a.duration))a.currentTime=Math.min(a.duration-.2,a.currentTime+5);bkProg()};
$('#bkSeek').addEventListener('input',()=>{BK.seeking=true;const a=BK.a;if(a&&BK.cur&&isFinite(a.duration)){a.currentTime=+$('#bkSeek').value/1000*a.duration;$('#bkCur').textContent=bkT(a.currentTime)}});
$('#bkSeek').addEventListener('change',()=>{BK.seeking=false;bkProg()});
$('#bkRate').onclick=e=>{const b=e.target.closest('button');if(!b)return;BK.rate=+b.dataset.r;$$('#bkRate button').forEach(x=>x.classList.toggle('on',x==b));if(BK.a)BK.a.playbackRate=BK.rate};
$('#bkAB').onclick=()=>{const a=BK.a;if(!a||!BK.cur||!a.getAttribute('src')){bkMsg('먼저 반주를 재생해 주세요.');return}
 if(BK.ab==0){BK.A=a.currentTime;BK.B=null;BK.ab=1}else if(BK.ab==1){if(a.currentTime<=BK.A+.5){bkMsg('B 지점은 A 지점보다 뒤여야 해요.');return}BK.B=a.currentTime;BK.ab=2;a.loop=false;a.currentTime=BK.A;bkMsg('')}else{BK.A=BK.B=null;BK.ab=0;a.loop=true}bkUi()};
function bkListClick(e){const b=e.target.closest('[data-a]');if(!b)return;const box=b.closest('[data-id]'),o=box&&bkFind(box.dataset.id);if(!o)return;const a=b.dataset.a;
 if(a=='play'){if(BK.cur===o){if(bkPlaying())bkPause();else bkPlay()}else bkLoad(o,true);return}
 if(a=='edit'){BK.edit=BK.edit===String(o.id)?null:String(o.id);bkRender();return}
 if(a=='done'){BK.edit=null;bkRender();if(BK.cur===o&&!o.ch&&!bkHere(o)&&o.p)bkSetChart(o.p,+o.k||0);bkRender();return}
 if(a=='setstart'){if(BK.cur!==o||!BK.a){bkMsg('이 반주를 재생하다가 1마디가 시작할 때 눌러 주세요.');return}o.start=Math.round(BK.a.currentTime*100)/100;bkPut(o);const inp=b.closest('.bkedit').querySelector('[data-f=start]');if(inp)inp.value=o.start;BKLM='-';return}
 if(a=='detect'){const box2=b.closest('.bkedit'),m=box2.querySelector('.bkdm'),say=t=>{m.textContent=t};b.disabled=true;
  bkDetect(o,say).then(r=>{o.ch=r.ch;if(!(+o.bpm>0))o.bpm=String(r.bpm);if(o.start==null)o.start=r.start;bkPut(o);BK.edit=String(o.id);bkRender();if(BK.cur===o)bkChartFor(o);
   const m2=$('#bkList').querySelector('.bkedit .bkdm');if(m2)m2.textContent=`${r.n}마디 · ${o.bpm} BPM으로 찾았어요. 틀린 코드는 고쳐 주세요.`}).catch(()=>{say('이 파일은 분석하지 못했어요.');b.disabled=false});return}
 if(a=='del'){if(!b.classList.contains('on')){b.classList.add('on');b.textContent='정말 삭제';setTimeout(()=>{b.classList.remove('on');b.textContent='삭제'},3000);return}
  if(BK.cur===o){bkPause();BK.cur=null;if(BK.a){BK.a.removeAttribute('src');try{BK.a.load()}catch(x){}}}BK.mine=BK.mine.filter(x=>x!==o);bkDel(o.id);BK.edit=null;bkSync()}}
$('#bkList').onclick=bkListClick;$('#bkShared').onclick=bkListClick;
let bkEdT=null;
$('#bkList').addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.f;if(!f||e.target.tagName=='SELECT')return;const box=e.target.closest('.bkedit'),o=box&&bkFind(box.dataset.id);if(!o)return;
 o[f]=f=='bpm'?(e.target.value?String(Math.max(30,Math.min(260,Math.round(+e.target.value)||0))||''):''):f=='start'?(e.target.value===''?null:Math.max(0,+e.target.value||0)):e.target.value.slice(0,f=='memo'?300:f=='ch'?2000:60);
 if(f=='ch'||f=='start'||f=='bpm'){clearTimeout(o._cht);o._cht=setTimeout(()=>{if(BK.cur===o){bkChartFor(o);BKLM='-'}},350)}
 const row=$('#bkList').querySelector(`.bki[data-id="${CSS.escape(String(o.id))}"]`);if(row){row.querySelector('.bkn b').lastChild.textContent=o.name||'반주'}
 if(BK.cur===o)bkUi();clearTimeout(bkEdT);bkEdT=setTimeout(()=>bkPut(o),400)});
$('#bkList').addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(e.target.tagName!='SELECT'||!f)return;const box=e.target.closest('.bkedit'),o=box&&bkFind(box.dataset.id);if(!o)return;
 if(f=='p'){o.p=e.target.value||null;if(!o.p)o.k=0}else o.k=+e.target.value;bkPut(o);bkRender()});
$('#bkmp').onclick=()=>{bkPause();if(B&&B.on)bandPause()};$('#bkmg').onclick=()=>show(TABI('backing'));
/* 앱에 들어 있는 반주: GitHub 저장소의 backing 폴더 (backing/list.json 이 있으면 그 정보로 진행·키에 연결해요) */
function bkKeyIdx(nm,key){if(typeof key=='number')return((key%12)+12)%12;const m=String(key||'').trim().match(/^([A-G])([#b♯♭]?)/);if(!m||!nm)return 0;const pc=NM[m[1]]+(/[#♯]/.test(m[2])?1:/[b♭]/.test(m[2])?-1:0);return((pc-prT(nm)[0])%12+12)%12}
async function bkSharedLoad(){if(window.claude&&window.claude.use)return;if(!/^https?:$/.test(location.protocol))return;let list=null;
 try{const r=await fetch('backing/list.json',{cache:'no-cache'});if(r.ok){const j=await r.json();if(Array.isArray(j))list=j.map(x=>typeof x=='string'?{file:x}:x).filter(x=>x&&typeof x.file=='string'&&BKX.test(x.file))}}catch(e){}
 if(!list&&/\.github\.io$/i.test(location.hostname)){const own=location.hostname.split('.')[0],seg=location.pathname.split('/').filter(Boolean)[0],repo=seg&&!/\.html?$/i.test(seg)?seg:location.hostname;
  try{const r=await fetch('https://api.github.com/repos/'+encodeURIComponent(own)+'/'+encodeURIComponent(repo)+'/contents/backing');if(r.ok){const j=await r.json();if(Array.isArray(j))list=j.filter(x=>x&&x.type=='file'&&BKX.test(x.name)).map(x=>({file:x.name}))}else if(r.status==404)list=[]}catch(e){}}
 if(list)try{LS.setItem('bkShared',JSON.stringify(list))}catch(e){}else try{list=JSON.parse(LS.getItem('bkShared')||'null')}catch(e){}
 if(!Array.isArray(list))return;const S2=v=>typeof v=='string'||typeof v=='number'?String(v).slice(0,300):'';
 BK.shared=list.map(x=>{const nm=typeof x.preset=='string'&&PR[x.preset]?x.preset:null;return{id:'s:'+x.file,name:S2(x.title)||bkName(x.file),memo:S2(x.memo),bpm:S2(x.bpm),start:isFinite(+x.start)?+x.start:null,choruses:+x.choruses||0,ch:typeof x.chart=='string'?x.chart.slice(0,2000):'',p:nm,k:nm?bkKeyIdx(nm,x.key):0,src:'backing/'+x.file.split('/').map(encodeURIComponent).join('/'),sh:true}});bkSync()}
/* list.json 만들기 (내 반주를 모두에게 공유할 때) */
async function gmCopyText(t,b,lab){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
 if(!ok){try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){}}
 b.textContent=ok?'복사했어요 ✓':'길게 눌러 복사해 주세요';setTimeout(()=>b.textContent=lab,2200)}
/* ===== 반주 엔진: 브러시, 보이싱, 스타일별 연주 ===== */
const rnd=Math.random;
function brush(t,d,v,f0,f1){if(SMP.dr&&!SMP.off){playD(f0<f1?'swishU':'swishD',t,v*SMP.KD.sw,{rate:Math.max(.75,Math.min(1.6,.72/d)),len:d});return}const c=ac(),sr=c.createBufferSource(),bp=c.createBiquadFilter(),lp=c.createBiquadFilter(),g=c.createGain();sr.buffer=nbuf();sr.loop=true;bp.type='bandpass';bp.Q.value=.6;bp.frequency.setValueAtTime(f0*.7,t);bp.frequency.linearRampToValueAtTime(f1*.7,t+d);lp.type='lowpass';lp.frequency.value=9000;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.7,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d);sr.connect(bp);bp.connect(lp);lp.connect(g);g.connect(D('dr'));sr.start(t);sr.stop(t+d+.02)}
const PA=[[[0,1.5,.9],[6,.4,.6],[10,.4,.75]],[[0,1.2,.9],[3,.3,.45],[8,.8,.7],[14,.3,.5]],[[0,2.6,.85],[10,.4,.7]],[[0,.5,.85],[6,.4,.6],[8,.5,.7],[12,.4,.6]],[[0,1,.85],[6,.4,.6],[10,.4,.7],[14,.3,.7,1]]];
const SEL=[[0,2],[1,3],[0,1,3],[4]];
const VC={'Δ7':[[4,7,11,14],[11,14,16,19]],'-7':[[3,7,10,14],[10,14,15,19]],'7':[[4,7,10,14],[10,14,16,19]],'ø7':[[3,6,10,14],[10,14,15,18]],'7♭9':[[4,7,10,13],[10,13,16,19]],'7#9':[[4,7,10,15],[10,15,16,19]],'Δ9':[[4,7,11,14],[11,14,16,19]],'-9':[[3,7,10,14],[10,14,15,19]],'9':[[4,7,10,14],[10,14,16,19]],'':[[0,4,7],[4,7,12],[7,12,16]],'-':[[0,3,7],[3,7,12],[7,12,15]]};
let CP=[],PV=[],LP=-1;
const WV={'Δ7':[0,21,14,4,7,11],'-7':[0,17,14,3,7,10],'7':[0,21,14,4,7,10],'ø7':[0,17,3,6,10],'7♭9':[0,21,13,4,7,10],'7#9':[0,21,15,4,7,10],'Δ9':[0,21,14,4,7,11],'-9':[0,17,14,3,7,10],'9':[0,21,14,4,7,10],'':[0,14,4,7],'-':[0,14,3,7],'sus4':[0,14,5,7],'7sus4':[0,14,5,7,10],'11':[0,14,5,7,10],'7#11':[0,14,4,6,10],'7alt':[0,15,4,8,10],'add9':[0,14,4,7],'-#5':[0,3,8],'5':[0,7],'o7':[0,3,6,9],'6':[0,14,4,7,9],'-6':[0,14,3,7,9],'(#11)':[0,14,4,6,7],'Δ7#11':[0,14,4,6,11]};
function voiceW(r,q,sl){const iv=(WV[q]||WV['']).map(x=>x%12),b0=sl==null?r:sl,bot=46+(((b0-46)%12)+12)%12,th=Math.max(58,bot+8),up=[...new Set(iv.filter(x=>x!=0).map(x=>(r+x)%12))].map(pc=>th+(((pc-th)%12)+12)%12).sort((a,b)=>a-b).map(m=>m>84?m-12:m);return[bot,...up]}
const JV={'-Δ7':{s:[3,11],u:[[2,7],[7,2],[2,5]]},'9#5':{s:[4,10],u:[[2,8],[8,2]]},'7#5':{s:[4,10],u:[[8,0],[8,2],[0,8]]},'Δ7':{s:[4,11],u:[[2,7],[2,9],[9,2],[2,4,9],[7,9,2]]},'Δ9':{s:[4,11],u:[[2,7],[2,9],[2,4,9]]},'-7':{s:[3,10],u:[[2,5],[5,7],[2,7],[5,10,2],[7,10,2]]},'-9':{s:[3,10],u:[[2,5],[2,7],[5,10,2]]},
 '7':{s:[4,10],u:[[2,9],[2,7],[9,2,4]],a:[[1,8],[3,8],[1,9]]},'9':{s:[4,10],u:[[2,9],[2,7],[9,2,4]]},'7♭9':{s:[4,10],u:[[1,8],[1,9],[1,7]]},'7#9':{s:[4,10],u:[[3,8],[3,7]]},
 'ø7':{s:[3,10],u:[[6,2],[6,5],[6,0]]},'':{s:[4,7],u:[[0,2],[2,7],[0,7]]},'-':{s:[3,7],u:[[0,2],[2,7],[0,7]]},
 'sus4':{s:[0,7],u:[[5,0],[2,5],[5,7,0]]},'7sus4':{s:[5,10],u:[[0,2],[2,7],[7,0]]},'11':{s:[5,10],u:[[2,7],[0,2],[2,9]]},'7#11':{s:[4,10],u:[[2,6],[6,9],[2,6,9]]},'7alt':{s:[4,10],u:[[3,8],[1,8],[3,8,1]]},
 'add9':{s:[4,7],u:[[0,2],[2,7]]},'-#5':{s:[3,8],u:[[0,3],[0,8],[3,8,0]]},'5':{s:[0,7],u:[[0,7],[7,0]]},'o7':{s:[3,9],u:[[6,0],[0,6],[6,9,0]]},'6':{s:[4,9],u:[[7,2],[2,7],[0,7]]},'-6':{s:[3,9],u:[[7,2],[2,7]]},'(#11)':{s:[4,7],u:[[6,0],[2,6],[0,6]]},'Δ7#11':{s:[4,11],u:[[2,6],[6,9],[2,6,9]]}};
function jv(r,q,alt,avoid){const J=JV[q]||JV[q.replace(/9$/,'7')]||JV[/^-/.test(q)?'-':''],opts=alt&&J.a?J.a:J.u,C=[];
 for(const lo of[0,1]){const pa=(r+J.s[lo])%12,pb=(r+J.s[1-lo])%12;for(let b=50;b<=58;b++){if(b%12!=pa)continue;const h=b+(((pb-b)%12)+12)%12||12;if(h-b<3||h>64)continue;
  for(const u of opts)for(let rot=0;rot<u.length;rot++){const pcs=u.slice(rot).concat(u.slice(0,rot)).map(x=>(r+x)%12);for(const lift of[0,12]){let cur=h+1+lift-12,ns=[];if(lift==0)cur=h+1;else cur=h+5;
   const out=[b,h];let last=h;for(const pc of pcs){let m=last+1;while(m%12!=pc)m++;if(m<cur){m+=12*Math.ceil((cur-m)/12)}out.push(m);last=m;cur=m+1}
   const top=out[out.length-1];if(top>81||top<64)continue;C.push(out)}}}}
 const sm=a=>a.slice().sort((x,y)=>x-y),pv=PV&&PV.length?sm(PV):null,tgt=pv?pv[pv.length-1]:71;
 const cost=a=>{let c=0;const s2=sm(a);if(pv){const n=Math.max(s2.length,pv.length);for(let i=0;i<n;i++)c+=Math.abs(s2[Math.min(i,s2.length-1)]-pv[Math.min(i,pv.length-1)])*.55}
  c+=Math.abs(s2[s2.length-1]-tgt)*.25+Math.abs(s2[s2.length-1]-71)*.35+Math.abs(s2[0]-54)*.3;
  for(let i=1;i<s2.length;i++){const d=s2[i]-s2[i-1];if(d==1&&s2[i-1]<63)c+=6;if(d==1)c+=1.2;if(d>7)c+=(d-7)*1.4}
  if(avoid&&s2.join()==avoid.join())c+=12;return c};
 C.sort((x,y)=>cost(x)-cost(y));if(!C.length)return voiceW(r,q,null);const k=rnd()<.7?0:Math.min(C.length-1,1+Math.floor(rnd()*2));return sm(C[k])}
function voice(r,q,sl){if(EXT)return jv(r,q,false);const cs=[];(VB[BAS[q]||q]||VB['']).forEach(o=>{for(let k=0;k<3;k++){const base=36+r+12*k,ns=o.map(x=>base+x);if(ns[0]>=52&&ns[ns.length-1]<=76)cs.push(ns)}});const av=a=>a.reduce((s,x)=>s+x,0)/a.length,ref=PV.length?av(PV):64,rm=PV.length?PV[0]:60,cost=a=>Math.abs(av(a)-ref)+.5*Math.abs(a[0]-rm);cs.sort((a,b)=>cost(a)-cost(b));return cs[0]||PV}
const endCh=()=>{let f=null;for(let i=CB.length-1;i>=0&&!f;i--){if(CB[i].rep)continue;for(let j=CB[i].ev.length-1;j>=0;j--)if(CB[i].ev[j].r==0){f=CB[i].ev[j];break}}for(let i=CB.length-1;i>=0&&!f;i--){if(CB[i].rep)continue;for(let j=CB[i].ev.length-1;j>=0;j--)if(CB[i].ev[j].r==9){f=CB[i].ev[j];break}}return f||CB[0].ev[0]};
let GB=[],GK=[];
const PFB=[[[0,'r',1,.35],[3,'r',.6,.15],[6,'o',.8,.2],[8,'r',.9,.3],[10,'s',.7,.15],[11,'r',.7,.15],[14,'f',.7,.2]],[[0,'r',1,.4],[2,'r',.5,.12],[4,'o',.7,.2],[7,'s',.65,.15],[8,'r',.9,.3],[11,'r',.6,.15],[13,'t',.6,.15],[14,'f',.7,.2]]];
const PCB=[[[0,'r',1,.4],[4,'o',.75,.25],[7,'r',.65,.2],[8,'r',.9,.4],[10,'o',.65,.2],[12,'r',.85,.3],[13,'o',.6,.15],[14,'f',.65,.25]],[[0,'r',1,.3],[2,'o',.6,.15],[3,'r',.55,.15],[6,'o',.7,.2],[8,'r',.9,.3],[10,'o',.65,.15],[11,'r',.55,.15],[14,'o',.7,.2]],[[0,'r',1,.5],[3,'r',.6,.25],[6,'o',.75,.3],[8,'r',.9,.5],[11,'f',.65,.25],[14,'o',.7,.3]],[[0,'r',1,.6],[4,'r',.6,.3],[6,'o',.7,.3],[8,'f',.8,.4],[10,'r',.7,.3],[13,'t',.6,.25],[14,'f',.7,.3]]];
const PFK=[[[0,.2,.9],[3,.2,.6],[6,.2,.7],[10,.2,.8],[11,.15,.55],[14,.2,.65]],[[0,.25,.9],[2,.2,.55],[7,.2,.7],[10,.25,.75],[13,.2,.6]],[[0,.2,.9],[6,.2,.7],[8,.2,.75],[11,.2,.6]]];
let GRV=null,GCUT=null;
function GT(){const b=D('pn');if(!BUS.gt){const c=ac(),hp=c.createBiquadFilter(),pk=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=220;hp.Q.value=.7;pk.type='peaking';pk.frequency.value=2700;pk.Q.value=.9;pk.gain.value=9;hp.connect(pk);pk.connect(b);BUS.gt=hp}return BUS.gt}
function bnote(code,c,start,nxt,rt,bs,f5,mn){const R=rt(c);if(code=='r')return mb(start?bs(c):R);if(code=='o')return mb(R)+12;if(code=='f')return mb(R)+f5;if(code=='t')return mb(R)+(mn?3:4);
 if(code=='l'){const m=mb(R)+f5-12;return m<28?m+12:m}const nn=nxt(4);return mb(rt(nn))+(rnd()<.55?-1:1)}
function blues(x){const{t,st,bar,n,bp,V,c,ev,k,rt,ord}=x,s4=st%4,beat=st>>2;if(s4%2)return;const tt=t+(s4==2?bp/6:0);
 if(s4==0){hit(tt,.05,(beat%2?.26:.21)*V(),8000);kick(tt,(beat==0?.9:beat==2?.72:.4)*V());if(beat%2)snare(tt,.95*V())}
 else{hit(tt,.04,.09*V(),8000);if(beat==1&&rnd()<.55)kick(tt,.5*V());if(rnd()<.2)snare(tt,.16*V())}
 if(bar==0&&st==0)hit(t,.9,.3,5000);
 if(bar==n-1&&beat==3)snare(tt,s4?.5:.42);
 const same=(a,b2)=>a&&b2&&a.r==b2.r&&a.q==b2.q,R=rt(c);
 let run=0;for(let j=1;j<n;j++){if(same(CB[ord[(bar-j+n)%n]].ev[0],ev[0]))run++;else break}
 const up=ev.length>1||run%2==0;
 if(s4==0){let base=mb(R);if(base>=40)base-=12;const iv=ev.length>1?[0,4,7,9][(beat-c.b+4)%4]:up?[0,4,7,9][beat]:[10,9,7,4][beat];bass(base+iv,t,bp*.92,.45*(beat==0?1.1:.92)*V())}
 const g=40+((R-4)%12+12)%12,top=beat%2==0?7:(beat==3&&!up?10:9);[g,g+top].forEach((m,i)=>pluck(m,tt+i*.006,s4==0?.2:.13,(s4==0?.048:.034)*V(),GT()));
 if(s4==2&&beat%2==1){const ns=voice((c.r+k)%12,c.q);ns.slice(-3).forEach((m,i)=>piano(m,tt+i*.005,bp*.3,.035*V(),true));PV=ns}}
function latin(sty,x){const{t,st,bar,n,bp,V,c,ev,nxt,k,rt,bs,mb:_m,mn,f5}=x,cs=ev.find(e=>e.b>0&&e.b*4==st),s4=st%4;
 if(sty=='p')return pballad(x,cs);
 if(sty=='s'){if(st==4||st==12)kick(t,.9*V());else if(st==0||st==8)kick(t,.5*V());else if((st==3||st==11)&&rnd()<.6)kick(t,.35*V());
  hit(t,.03,(s4==3?.2:s4==0?.13:.08)*V(),8000);if((bar%2?[2,6,9,12,14]:[0,3,6,10,12]).includes(st))rim(t,.75*V());if(st==4||st==12)snare(t,.22*V())}
 else{if(st==0||st==8)kick(t,.7*V());else if(st==6||st==14)kick(t,.45*V());if(st%2==0)hit(t,.03,(s4==0?.12:.08)*V(),8000);if((bar%2?[4,10]:[0,6,12]).includes(st))rim(t,.9*V())}
 const pat=sty=='s'?[[0,'r',1,.7],[3,'l',.65,.22],[4,'l',.9,.85],[8,'r',1,.7],[11,'l',.65,.22],[12,'l',.9,.7],[15,'a',.55,.2]]:[[0,'r',1,1.4],[6,'l',.8,.45],[8,'l',.9,1.4],[14,'r',.7,.45]];
 let hb=pat.find(y=>y[0]==st);if(!hb&&cs)hb=[st,'r',.9,.6];if(hb)bass(bnote(hb[1],c,st==0||!!cs,nxt,rt,bs,f5,mn),t,bp*hb[3],.5*hb[2]*V());
 const cpat=sty=='s'?[[3,.3,.7],[6,.45,.8],[10,.3,.7],[12,.45,.75],[15,.25,.55]]:[[0,.7,.8],[3,.35,.55],[6,.5,.7],[10,.4,.65],[12,.6,.7]];
 let cp=cpat.find(y=>y[0]==st);if(!cp&&cs)cp=[st,.5,.7];
 if(cp){const ns=voice((c.r+k)%12,c.q),pv=.09*cp[2]*V();ns.forEach((m,i,a)=>piano(m,t+i*.006,cp[1]*bp*1.4,pv*(i==a.length-1?1.1:.85)));PV=ns}}
function pballad(x,cs){const{t,st,bar,n,bp,V,c,ev,nxt,k,rt,bs,mn,f5}=x,last=bar==n-1;
 if(st%2==0&&!(last&&st>=12))hit(t,.04,(st%4==0?.16:.1)*V(),8000);else if(st==15&&rnd()<.3)hit(t,.03,.07*V(),8000);
 if(st==0)kick(t,.78*V());else if(st==10)kick(t,.5*V());else if(st==7&&rnd()<.25)kick(t,.38*V());
 if(st==4||st==12){if(!(last&&st==12))snare(t,.55*V())}
 if(last&&st>=12)snare(t,(.22+(st-12)*.1)*V());
 if(st==0&&bar==0)hit(t,.9,.24,5000);else if(st==0&&bar%4==0)hit(t,.9,.15,5000);
 const nc=nxt(4),chg=st==0||!!cs;
 if(chg)bass(mb(bs(c)),t,bp*(cs&&cs.b==2||ev.length>1&&st==0?1.9:2.9),.52*V());
 else if(st==8&&ev.length==1)bass(mb(rt(c))+(rnd()<.5?f5:0)-(rnd()<.5&&f5?12:0),t,bp*1.4,.4*V());
 if(st==14&&rnd()<.55&&!ev.find(e=>e.b>3)){bass(mb(rt(nc))+(rnd()<.5?-1:1),t,bp*.45,.36*V())}
 if(chg||st==8){const ns=voice((c.r+k)%12,c.q);PB=ns;ns.forEach((m,i,a)=>piano(m,t+i*.012+rnd()*.006,bp*(chg?2.2:1.6),(chg?.072:.048)*V()*(i==a.length-1?1.12:.9)));PV=ns}
 else if(st%2==0&&PB){const up=PB.slice(-3),seq=[0,1,2,1],m=up[seq[(st>>1)%4]%up.length]+(st%8==6?12:0);piano(m,t,bp*.9,.04*V(),true)}}
let PB=null;
function autoInst(){const S=bandSty(),e=S.g,sw=S.sw,set=e=='c'||e=='f'?['ep','eb','ac']:e=='bl'?['gp','eb','ac']:(sw=='b'||sw=='.7')?['gp','ub','br']:['gp','eb','ac'];
 [['#mxInP','pn'],['#mxInB','bs'],['#mxInD','dr']].forEach(([id,kk],i)=>{INST[kk]=set[i];const el=$(id);if(el)el.value=set[i]})}
const PCK=[[[0,1.6,.9],[6,.5,.6],[10,.45,.75],[14,.3,.55]],[[0,1.2,.9],[3,.4,.5],[8,1,.75],[14,.3,.5]],[[0,2.4,.85],[8,.5,.65],[11,.4,.6]]];
function hlt(t,st,bi,ev,c){if(st%4==0){const j=ev.indexOf(c);later(t,()=>{if(!B||!B.on)return;if(st==0)$$('#chart .cb').forEach(e=>e.classList.toggle('on',+e.dataset.i==bi));$$('#chart .chd').forEach(e=>e.classList.toggle('cur',+e.parentNode.dataset.i==bi&&+e.dataset.j==j));if(st==0)bandFollow()})}}
function gen(g,x){const{t,st,bar,n,bp,V,c,ev,nxt,k,rt,bs,mb,mn,f5,q}=x,fn=g=='f',tt=t+(st%2?(fn?.14:.05)*bp/4:0);
 if(fn){
  if(st==0||st==7||st==10||(st==14&&rnd()<.35)||(st==3&&rnd()<.3))kick(tt,(st==0?.85:.65)*V());
  if(st==4||st==12)snare(tt,.85*V());else if([3,6,9,11,15].includes(st)&&rnd()<.38)snare(tt,.2+rnd()*.08);
  hit(tt,st==14?.1:.03,(st%4==0?.22:st%2==0?.15:.08)*V(),7500)
 }else{
  if(st%4==0)kick(tt,(st==0?.85:st==8?.75:.48)*V());else if((st==3&&rnd()<.45)||(st==10&&rnd()<.55)||(st==13&&rnd()<.3))kick(tt,.45*V());
  if(st==4||st==12)snare(tt,.85*V());else if(st==15&&rnd()<.25)snare(tt,.18);
  if(st!=5&&st!=13)hit(tt,st==14&&rnd()<.35?.12:.03,(st%4==0?.3:st%2==0?.21:.13)*V(),8000);
  if(st==4||st==12||([6,7,14,15].includes(st)&&rnd()<.35)){const key=c.r+c.q+k;if(!GCUT||GCUT.k!=key)GCUT={k:key,ns:voice((c.r+k)%12,c.q).slice(-3)};const bb=st==4||st==12;GCUT.ns.forEach((m,i)=>pluck(m,tt+i*.007,bb?.12:.07,(bb?.065:.038)*V(),GT()))}
 }
 if(bar==n-1&&st>12&&rnd()<.6)snare(tt,.3+(st-12)*.1);
 if(st==0){const L=fn?PFK:PCK,B2=fn?PFB:PCB;GK=L[Math.floor(rnd()*L.length)];GB=B2[Math.floor(rnd()*B2.length)]}
 const cs=ev.find(e=>e.b>0&&e.b*4==st),hb=GB.find(y=>y[0]==st);
 if(hb||cs){const code=hb?hb[1]:'r',base=(st==0||cs)?bs(c):rt(c),iv={r:0,o:0,s:/Δ/.test(q)?11:10,f:f5,t:mn?3:4}[code];let pc=(base+iv)%12;
  if(!fn&&st==14&&rnd()<.5){const nn=nxt(4);pc=(rt(nn)+(rnd()<.6?11:1))%12}
  bass(mb(pc)+(code=='o'?12:0),tt,bp*(hb?hb[3]:.2)*(fn?1:1.1),.55*(hb?hb[2]:.7)*V())}
 let cp=GK.find(y=>y[0]==st);if(!cp&&cs&&!fn)cp=[st,.5,.7];
 if(cp){const ns=voice((c.r+k)%12,c.q),pv=(fn?.085:.06)*cp[2]*V();(fn?ns.slice(-4):ns).forEach((m,i,a)=>piano(m,tt+i*(fn?.002:.004+rnd()*.012),cp[1]*bp*(fn?1:1.6),pv*(i==a.length-1?1.15:.8)*(.9+rnd()*.2),fn));PV=ns}}
function ballad(x){const{t,st,bp,V,ev,k,rt,bs,f5,nb1}=x,i8=st>>1;
 if(st%2==0){const up=i8&1;brush(t,bp*.62,(up?.045:.065)*V(),up?4800:2600,up?2600:4800)}
 if(st==4||st==12)chick(t,.2*V());else if((st==6||st==14)&&rnd()<.2)brush(t,.09,.06*V(),3500,3500);
 const e=ev.find(y=>y.b*4==st);if(!e)return;
 const ix=ev.indexOf(e),ne=ix+1<ev.length?ev[ix+1]:nb1,span=(ix+1<ev.length?ev[ix+1].b:4)-e.b,nb=span*bp,pass=span>=2&&rnd()<.4,nr=rt(ne);
 bass(mb(bs(e)),t,pass?bp*(span-1)+.05:nb*1.02,.8*V());
 if(pass){bass(mb((rt(e)+f5)%12),t+bp*(span-1),bp*.45,.6*V());bass(mb((nr+(rnd()<.5?11:1))%12),t+bp*(span-.5),bp*.5,.6*V())}
 const nq=ne&&ne.q||'',alt=/^7/.test(e.q)&&e.q=='7'&&(/^[-ø]/.test(nq)||rnd()<.3),r0=(e.r+k)%12,ns=jv(r0,e.q,alt);PV=ns;
 const vb=V(),rv=span>=4&&rnd()<.55,L1=rv?2*bp+.12:nb+.18;
 const strike=(vs,tt,dur,g)=>vs.forEach((m,i)=>{const lh=i<2,dt=lh?rnd()*.006:.012+(i-2)*.005+rnd()*.008;piano(m,tt+dt,dur,(lh?.074:.07)*(i==vs.length-1?1.22:1)*g*(.92+rnd()*.16))});
 strike(ns,t,L1,vb);
 if(rv){const n2=jv(r0,e.q,alt,ns);PV=n2;strike(n2,t+2*bp,nb-2*bp+.18,vb*.78)}
 else if(span>=2&&rnd()<.2){const tt=t+bp*(span>=3?2:1),top=ns.slice(-1);piano(top[0],tt,nb-(tt-t)+.15,.045*vb)}}
const VB={'Δ7':[[0,4,7,11],[4,7,11,12],[7,11,12,16],[11,12,16,19]],'-7':[[0,3,7,10],[3,7,10,12],[7,10,12,15],[10,12,15,19]],'7':[[0,4,7,10],[4,7,10,12],[7,10,12,16],[10,12,16,19]],'ø7':[[0,3,6,10],[3,6,10,12],[6,10,12,15],[10,12,15,18]],'':[[0,4,7],[4,7,12],[7,12,16]],'-':[[0,3,7],[3,7,12],[7,12,15]],'sus4':[[0,5,7],[5,7,12],[7,12,17]],'7sus4':[[0,5,7,10],[5,7,10,12],[7,10,12,17],[10,12,17,19]],'o7':[[0,3,6,9],[3,6,9,12],[6,9,12,15],[9,12,15,18]],'6':[[0,4,7,9],[4,7,9,12],[7,9,12,16],[9,12,16,19]],'-6':[[0,3,7,9],[3,7,9,12],[7,9,12,15],[9,12,15,19]],'-#5':[[0,3,8],[3,8,12],[8,12,15]],'5':[[0,7,12],[7,12,19]]},BAS={'9':'7','-9':'-7','Δ9':'Δ7','7♭9':'7','7#9':'7','11':'7sus4','7#11':'7','7alt':'7','add9':'','(#11)':'','Δ7#11':'Δ7'};

/* ===== 밴드 반주: 드럼 · 베이스 · 피아노를 앱이 직접 연주해요 (키·템포·반복·스타일 자유) ===== */
var B=null;
let BOFF=0,BPAUSE=null,BPOS=0,BDONE=0,VCI=1;
const STYN={'0':'팝 (스트레이트)','.7':'스윙','1':'셔플','p':'팝 발라드','b':'재즈 발라드 스윙','s':'삼바','n':'보사노바','f':'펑크','c':'시티팝','bl':'블루스 셔플'};
function bandSty(){const nm=$('#bp').value,P=PR[nm]||{},g=$('#gn').value;let sw=$('#sw').value;
 if(sw=='f'||sw=='c')return{g:sw,sw:'0',k:sw};
 if(sw=='a'){if(P.eng)return{g:P.eng,sw:'0',k:P.eng};if(g=='f'||g=='c')return{g,sw:'0',k:g};sw=P.sw||(P.g=='bd'?'p':/Afro/.test(nm)?'b':/블루스|ii–V/.test(nm)?'1':'0')}
 else if(P.eng=='bl'&&sw=='1')return{g:'bl',sw:'0',k:'bl'};
 return{g:'0',sw,k:sw}}
const BIPLAY='<svg viewBox="0 0 24 24" width="46" height="46"><path d="M7 4.6v14.8a.9.9 0 0 0 1.4.76l11.5-7.4a.9.9 0 0 0 0-1.52L8.4 3.84A.9.9 0 0 0 7 4.6z" fill="currentColor"/></svg>',BIPAUSE='<svg viewBox="0 0 24 24" width="42" height="42"><rect x="5.5" y="4.5" width="4.6" height="15" rx="1.3" fill="currentColor"/><rect x="13.9" y="4.5" width="4.6" height="15" rx="1.3" fill="currentColor"/></svg>';
B=Transport(()=>+$('#bbpm').value||90,(b0,t0)=>{const b=b0+BOFF;
 const p=PR[$('#bp').value],R=+$('#bn').value||0,ord=p.play||CB.map((_,i)=>i),n=ord.length,L=R*n;if(L&&b>L*16)return;
 const k=+$('#bk').value,bar=Math.floor(b/16)%n,bi=ord[bar],ev=CB[bi].ev,st=b%16,beat=st>>2,bp=60/(+$('#bbpm').value||90);
 const S=bandSty(),gn=S.g;let sw=S.sw;const bal=sw=='b'&&gn=='0',lat=(sw=='s'||sw=='n'||sw=='p')&&gn=='0'?sw:null;sw=bal||lat?0:+sw;if(gn!='0')sw=0;
 const t=t0+(st%4>=2?sw*bp/6:0)+(rnd()-.5)*.02,V=()=>(.9+.1*Math.sin(b/37))*(.76+(rnd()+rnd()+rnd())/3*.46);
 const cur=x=>{let c=ev[0];ev.forEach(e=>{if(e.b<=x)c=e});return c},nxt=x=>x>3?CB[ord[(bar+1)%n]].ev[0]:ev.find(e=>e.b==x),rt=e=>(e.r+k)%12,bs=e=>((e.bp==null?e.r:e.bp)+k)%12;
 const c=cur(beat),q=c.q,mn=/^[-øo]/.test(q),f5=/^[øo]/.test(q)?6:/#5|alt/.test(q)?8:7;
 if(L&&b==L*16){const ec=endCh(),er=(ec.r+k)%12;kick(t,.9);hit(t,.9,.4,5000);bass(mb(er),t,bp*3.5,.6);voice(er,ec.q).forEach((m,i)=>piano(m,t+i*.012,bp*3,.1));B.stop();BOFF=0;BPAUSE=null;BDONE=R;later(t+bp*3.5,()=>{if(!B.on){bandHl();bandUi()}});return}
 if(st==0){const tot=Math.floor(b/16),ch=Math.floor(tot/n)+1;BPOS=tot;later(t,()=>{if(B.on)$('#bndSt').textContent=(R?'코러스 '+ch+' / '+R:'코러스 '+ch)+' · '+(tot%n+1)+'마디'})}
 if(bal){ballad({t,st,bp,V,ev,k,rt,bs,f5,nb1:CB[ord[(bar+1)%n]].ev[0]});hlt(t,st,bi,ev,c);return}
 if(lat){latin(lat,{t,st,bar,n,bp,V,c,ev,nxt,k,rt,bs,mb,mn,f5,q});hlt(t,st,bi,ev,c);return}
 if(gn=='bl'){blues({t,st,bar,n,bp,V,c,ev,k,rt,ord});hlt(t,st,bi,ev,c);return}
 if(gn!='0'){gen(gn,{t,st,bar,n,bp,V,c,ev,nxt,k,rt,bs,mb,mn,f5,q});hlt(t,st,bi,ev,c);return}
 if(st==0||st==8)kick(t,.8*V());else if(st==6&&rnd()<.7)kick(t,.6*V());else if(st==14&&rnd()<.3)kick(t,.5);
 if(st==4||st==12)snare(t,.8*V());else if((st==7||st==10||st==15)&&rnd()<.25)snare(t,.25);
 if(bar==n-1&&st>12&&rnd()<.7)snare(t,.3+(st-12)*.12);
 if(st%2==0)hit(t,st==14&&rnd()<.3?.12:.03,st%4==0?.2*V():.11*V(),7500);else if(!sw&&rnd()<.5)hit(t,.03,.06,7500);
 const cs=ev.find(e=>e.b>0&&e.b*4==st);
 if(sw){if(st%4==0){const nc=nxt(beat+1),cl=beat-c.b;let pc;if(c.b==beat)pc=bs(c);else if(nc)pc=(rt(nc)+(rnd()<.5?11:1))%12;else pc=(rt(c)+[/sus|11/.test(q)?5:mn?3:4,f5,mn?10:9][(cl-1)%3])%12;bass(mb(pc),t,bp*1.5,.5*V()*(beat==0?1.1:.9))}}
 else{if(st==0&&(bar%2==0||!GRV))GRV=wpick(GRVB);let hb=GRV.find(x=>x[0]==st);if(!hb&&cs)hb=[st,'r',.9,.6];if(hb)bass(bnote(hb[1],c,st==0||!!cs,nxt,rt,bs,f5,mn),t,bp*hb[3],.5*hb[2]*V())}
 if(st==0){const sl=SEL[bar%4];let pi;do{pi=sl[Math.floor(rnd()*sl.length)]}while(pi==LP&&sl.length>1);LP=pi;CP=PA[pi]}
 let cp=CP.find(x=>x[0]==st);if(!cp&&cs)cp=[st,.5,.7];
 if(cp){const pc=cp[3]?nxt(4):cur(beat),ns=voice((pc.r+k)%12,pc.q),pv=.1*cp[2]*V();ns.forEach((m,i,a)=>piano(m,t+i*(.004+rnd()*.012),cp[1]*bp*1.6,pv*(i==a.length-1?1.15:.8)*(.9+rnd()*.2)));PV=ns}
 hlt(t,st,bi,ev,c)},4);
/* 카운트 인: 스틱 4번 */
function bandCount(bpS){if(VCI<.01)return 0;const t0=ac().currentTime+.1;for(let i=0;i<4;i++){const t=t0+i*bpS;tone(i?1550:1850,t,.035,'triangle',(i?.22:.3)*VCI,D('ct'));hit(t,.03,(i?.16:.22)*VCI,3200);later(t,()=>{if(B.on)$('#bndSt').textContent='카운트 인 '+(i+1)})}return 4*bpS}
function bandHl(){$$('#chart .cb.on').forEach(e=>e.classList.remove('on'));$$('#chart .chd.cur').forEach(e=>e.classList.remove('cur'));BKLM='-'}
function bandPlay(){try{ac()}catch(e){}if(bkPlaying())bkPause();if(BKCH)drawChart();if(typeof M!='undefined'&&M.on)$('#mgo').click();
 try{if(BPAUSE==null&&S[curTab].id=='backing'){const r=$('#chart').getBoundingClientRect();if(r.top>14||r.bottom<80)window.scrollBy({top:r.top-10,behavior:'smooth'})}}catch(e){}
 const bpS=60/(+$('#bbpm').value||90);BOFF=BPAUSE!=null?BPAUSE*16:0;BPAUSE=null;BDONE=0;PV=[];const dl=bandCount(bpS);if(!dl)$('#bndSt').textContent='';B.start(dl);bandUi()}
function bandPause(){if(!B||!B.on)return;B.stop();BPAUSE=BPOS;bandHl();bandUi()}
function bandStop(){if(B&&B.on)B.stop();BOFF=0;BPAUSE=null;BDONE=0;bandHl();bandUi()}
const bandFmt=x=>{x=Math.round(x);const m=Math.floor(x/60);return(m?m+'분 ':'')+(x%60)+'초'};
function bandLen(){const p=PR[$('#bp').value];return(p.play||parse(p.c)).length}
function bandInfo(){const n=bandLen(),bp=60/(+$('#bbpm').value||90),R=+$('#bn').value||0,f=n*4*bp;return n+'마디 · 한 바퀴 '+bandFmt(f)+(R?' · '+R+'번이면 '+bandFmt(f*R+4*bp):' · 멈출 때까지 반복')}
function bandUi(){const on=!!(B&&B.on),g=$('#bgo');g.innerHTML=on?BIPAUSE:BIPLAY;g.classList.toggle('on',on);g.setAttribute('aria-label',on?'일시정지':'재생');
 if(!on)$('#bndSt').textContent=BPAUSE!=null?'일시정지 · ▶를 누르면 '+(BPAUSE%bandLen()+1)+'마디부터 이어서':BDONE?BDONE+'코러스 끝 · ▶로 다시 시작':bandInfo();bkMiniUi()}
function bandLab(){const nm=$('#bp').value,t=prT(nm),k=+$('#bk').value,R=+$('#bn').value||0,S=bandSty();
 $('#bbpmL').textContent=($('#bbpm').value||90)+' bpm';$('#bnL').textContent=R?R+'x':'∞';
 $('#bkL').textContent=keyName(t[0]+k,t[1]).replace('#','♯').replace(/^([A-G])b/,'$1♭')+(t[1]?' 마이너':' 메이저');
 $('#swL').textContent=(STYN[S.k]||'')+($('#sw').value=='a'?' · 자동':'');if(!B||!B.on)bandUi()}
function bandReps(){const bp=60/(+$('#bbpm').value||90),f=bandLen()*4*bp;$('#bn').value=String(f>=60?3:Math.max(3,Math.min(16,Math.round(150/f))))}
/* 연주 중인 마디가 화면 밖으로 나가면 따라 내려가요 */
function bandFollow(){try{if(S[curTab].id!='backing')return}catch(e){return}const el=$('#chart .cb.on');if(!el)return;
 const r=el.getBoundingClientRect(),ch=$('#chart').getBoundingClientRect(),pn=$('#bnd').getBoundingClientRect(),H=innerHeight;if(ch.bottom<0||ch.top>H)return;
 const lim=Math.min(H-80,pn.top)-10;if(r.bottom>lim)window.scrollBy({top:r.bottom-lim+r.height*.3,behavior:'smooth'});else if(r.top<10)window.scrollBy({top:r.top-10-r.height*.3,behavior:'smooth'})}
/* 설정 연결 */
$('#gn').onchange=()=>{fillBp();bkChartChanged(true)};$('#bp').onchange=()=>bkChartChanged(true);$('#bk').onchange=()=>bkChartChanged(false);
$('#bbpm').innerHTML=RG(40,241).map(i=>`<option value="${i}">${i} bpm</option>`).join('');
$('#bn').innerHTML=RG(1,17).map(i=>`<option value="${i}">${i}x · ${i}번 반복</option>`).join('')+'<option value="0">∞ · 멈출 때까지</option>';
$('#sw').onchange=()=>{autoInst();bandLab()};$('#bbpm').onchange=()=>{BDONE=0;bandLab()};$('#bn').onchange=()=>{BDONE=0;bandLab()};
$('#bgo').onclick=()=>{if(B.on)bandPause();else bandPlay()};$('#bstop').onclick=bandStop;
$('#bmxb').onclick=()=>{const m=$('#bmx');m.hidden=!m.hidden;$('#bmxb').setAttribute('aria-expanded',String(!m.hidden));$('#bmxb').classList.toggle('on',!m.hidden)};
[['mxVP','pn'],['mxVB','bs'],['mxVD','dr']].forEach(([id,kk])=>{$('#'+id).oninput=()=>{VOL[kk]=+$('#'+id).value;if(BUS)BUS[kk].gain.value=VOL[kk]}});
$('#mxRV').oninput=()=>{RV=+$('#mxRV').value;if(BUS)BUS.rw.gain.value=RV*1.4};$('#mxCT').oninput=()=>{VCI=+$('#mxCT').value};
$('#mxInP').onchange=()=>{INST.pn=$('#mxInP').value};$('#mxInB').onchange=()=>{INST.bs=$('#mxInB').value};$('#mxInD').onchange=()=>{INST.dr=$('#mxInD').value};
$('#mxExt').onchange=()=>{EXT=$('#mxExt').checked};$('#mxReset').onclick=()=>{autoInst();['mxVP','mxVB','mxVD'].forEach(id=>{$('#'+id).value=1;$('#'+id).oninput()})};
fillBp();bkKeyOpts();$('#bbpm').value=String(PR[$('#bp').value].bpm||GBPM[$('#gn').value]||90);bandReps();drawChart();autoInst();bandLab();bkRender();
(async()=>{const ok=await bkdbOpen();if(ok){const all=await bkAll();BK.mine=all.filter(o=>o&&o.blob).sort((a,b)=>b.t-a.t)}bkSync()})();

/* ===== 초견: 공통 음이름/조성 ===== */
const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11],SHO=[3,0,4,1,5,2,6],FLO=[6,2,5,1,4,0,3];
const accT=a=>a==1?'♯':a==-1?'♭':a==2?'𝄪':a==-2?'♭♭':'';
const wpick=a=>{let s=0;a.forEach(x=>s+=x[1]);let r=Math.random()*s;for(const x of a){r-=x[1];if(r<=0)return x[0]}return a[a.length-1][0]};
const rpick=a=>a[Math.floor(Math.random()*a.length)];
function keySig(n){const k=[0,0,0,0,0,0,0];if(n>0)SHO.slice(0,n).forEach(l=>k[l]=1);if(n<0)FLO.slice(0,-n).forEach(l=>k[l]=-1);return k}
const MAJK=[['C',0],['G',1],['D',2],['A',3],['E',4],['B',5],['F♯',6],['F',-1],['B♭',-2],['E♭',-3],['A♭',-4],['D♭',-5],['G♭',-6]];
const MINK=[['A',0],['E',1],['B',2],['F♯',3],['C♯',4],['G♯',5],['D♯',6],['D',-1],['G',-2],['C',-3],['F',-4],['B♭',-5],['E♭',-6]];
function mkKey(e,minor){const nm=e[0],tl=LET.indexOf(nm[0]);return{name:nm,n:e[1],minor,ks:keySig(e[1]),tl,tpc:(LPC[tl]+(nm[1]=='♯'?1:nm[1]=='♭'?-1:0)+12)%12}}
function pickKey(maxAcc,minorP,not){const minor=Math.random()<minorP,L=(minor?MINK:MAJK).filter(k=>Math.abs(k[1])<=maxAcc&&!(not&&k[0]==not.name&&minor==not.minor));return mkKey(rpick(L),minor)}
function altFor(l,pc){let a=((pc-LPC[l])%12+12)%12;if(a>6)a-=12;return a}
const pcLA=(l,a)=>((LPC[l]+a)%12+12)%12;

/* ===== 코드 초견 ===== */
const SGQ={'':[[0,0],[4,2],[7,4]],'-':[[0,0],[3,2],[7,4]],'°':[[0,0],[3,2],[6,4]],'+':[[0,0],[4,2],[8,4]],'sus4':[[0,0],[5,3],[7,4]],'sus2':[[0,0],[2,1],[7,4]],
 '6':[[0,0],[4,2],[7,4],[9,5]],'-6':[[0,0],[3,2],[7,4],[9,5]],'6/9':[[0,0],[4,2],[7,4],[9,5],[14,1]],
 'Δ7':[[0,0],[4,2],[7,4],[11,6]],'Δ9':[[0,0],[4,2],[7,4],[11,6],[14,1]],'Δ7♯11':[[0,0],[4,2],[7,4],[11,6],[18,3]],'Δ7♯5':[[0,0],[4,2],[8,4],[11,6]],
 '-7':[[0,0],[3,2],[7,4],[10,6]],'-9':[[0,0],[3,2],[7,4],[10,6],[14,1]],'-11':[[0,0],[3,2],[7,4],[10,6],[14,1],[17,3]],'-Δ7':[[0,0],[3,2],[7,4],[11,6]],
 'ø7':[[0,0],[3,2],[6,4],[10,6]],'°7':[[0,0],[3,2],[6,4],[9,6]],
 '7':[[0,0],[4,2],[7,4],[10,6]],'9':[[0,0],[4,2],[7,4],[10,6],[14,1]],'13':[[0,0],[4,2],[7,4],[10,6],[14,1],[21,5]],'7♭9':[[0,0],[4,2],[7,4],[10,6],[13,1]],'7♯9':[[0,0],[4,2],[7,4],[10,6],[15,1]],
 '7♯11':[[0,0],[4,2],[7,4],[10,6],[18,3]],'7alt':[[0,0],[4,2],[10,6],[13,1],[15,1],[20,5]],'13♭9':[[0,0],[4,2],[10,6],[13,1],[21,5]],'7sus4':[[0,0],[5,3],[7,4],[10,6]],'9sus4':[[0,0],[5,3],[7,4],[10,6],[14,1]],'7♭13':[[0,0],[4,2],[10,6],[20,5]],'7♯5':[[0,0],[4,2],[8,4],[10,6]]};
const DGM={1:{t:'',s:'Δ7',x:['Δ9','6/9','6','Δ7']},2:{t:'-',s:'-7',x:['-9','-11','-7']},3:{t:'-',s:'-7',x:['-7','-9']},4:{t:'',s:'Δ7',x:['Δ9','Δ7♯11','6']},5:{t:'',s:'7',x:['9','13','7sus4','13']},6:{t:'-',s:'-7',x:['-9','-7','-11']},7:{t:'°',s:'ø7',x:['ø7']}};
const DGm={1:{t:'-',s:'-7',x:['-6','-Δ7','-9','-7']},2:{t:'°',s:'ø7',x:['ø7']},3:{t:'',s:'Δ7',x:['Δ7','Δ7♯5','Δ9']},4:{t:'-',s:'-7',x:['-9','-7','-11']},5:{t:'',s:'7',x:['7♭9','7alt','7♭13','7♯9']},6:{t:'',s:'Δ7',x:['Δ7','Δ7♯11']},7:{t:'',s:'7',x:['7','9','13']}};
const TRM={1:[[2,2],[3,1],[4,3],[5,3],[6,3]],2:[[5,6],[7,1],[4,.5]],3:[[6,4],[4,2],[2,2]],4:[[5,4],[2,2],[1,2],[7,.5]],5:[[1,6],[6,2],[3,.7]],6:[[2,4],[4,3],[5,2],[3,.7]],7:[[1,3],[3,2]]};
const TRm={1:[[4,3],[6,3],[2,2],[7,2],[3,1],[5,2]],2:[[5,6]],3:[[6,3],[4,3]],4:[[5,3],[7,2],[2,3]],5:[[1,6],[6,2]],6:[[2,3],[4,2],[5,2],[7,2]],7:[[3,4],[1,3]]};
const SGRH={1:[[[4],5],[[2,2],1]],2:[[[4],2],[[2,2],2]],3:[[[4],1.2],[[2,2],2],[[3,1],.6],[[1,3],.3],[[2,1,1],.6],[[1,1,2],.4]],4:[[[4],.8],[[2,2],2],[[3,1],.7],[[1,3],.6],[[2,1,1],.8],[[1,1,2],.8],[[1,2,1],.5],[[1,1,1,1],.6]]};
function nSp(l,a){if(Math.abs(a)>1){const pc=pcLA(l,a);for(const d of [1,-1]){const l2=(l+d+7)%7,a2=altFor(l2,pc);if(Math.abs(a2)<=1)return[l2,a2]}}return[l,a]}
const mkC=(l,a,q)=>{[l,a]=nSp(l,a);return{L:l,A:a,q}};
const degL=(K,d)=>(K.tl+d-1)%7;
const degC=(K,d,q)=>{const l=degL(K,d);return mkC(l,K.ks[l],q)};
const degPc=(K,d)=>{const l=degL(K,d);return pcLA(l,K.ks[l])};
const isMinQ=q=>/^-|^ø|^°/.test(q);
function qFor(K,d,Lv){const e=(K.minor?DGm:DGM)[d];return Lv==1?e.t:Lv==2?e.s:(Math.random()<.55?rpick(e.x):e.s)}
function secDom(K,x,Lv,mt){const l=(degL(K,x)+4)%7,pc=(degPc(K,x)+7)%12;return mkC(l,altFor(l,pc),Lv<3?'7':rpick(mt?['7♭9','7alt','7♭13','7♯9','7']:['7','9','13','13','7♯11','7sus4']))}
function iiOf(K,x,mt){const l=(degL(K,x)+1)%7,pc=(degPc(K,x)+2)%12;return mkC(l,altFor(l,pc),mt?'ø7':rpick(['-7','-9','-7']))}
function triSub(K,x){const l=(degL(K,x)+1)%7,pc=(degPc(K,x)+1)%12;return mkC(l,altFor(l,pc),rpick(['7','7♯11','9','13']))}
function chromC(K,d,semi,q){const l=degL(K,d);return mkC(l,altFor(l,(K.tpc+semi)%12),q)}
function randChord(){const l=Math.floor(Math.random()*7);let a=rpick([-1,0,0,1]);if((a==1&&(l==2||l==6))||(a==-1&&(l==0||l==3)))a=0;const c=mkC(l,a,rpick(Object.keys(SGQ).filter(k=>k!='sus2')));
 const r=Math.random();if(r<.15){const tn=rpick(SGQ[c.q].filter(x=>x[0]!=0&&x[0]<12)),bl=(c.L+tn[1])%7;[c.bL,c.bA]=nSp(bl,altFor(bl,(pcLA(c.L,c.A)+tn[0])%12))}else if(r<.23){const bl=Math.floor(Math.random()*7);c.bL=bl;c.bA=rpick([-1,0,0,1]);if((c.bA==1&&(bl==2||bl==6))||(c.bA==-1&&(bl==0||bl==3)))c.bA=0;if(pcLA(bl,c.bA)==pcLA(l,a)){delete c.bL;delete c.bA}}return c}
const sameC=(a,b)=>a.L==b.L&&a.A==b.A&&a.q==b.q&&a.bL==b.bL&&a.bA==b.bA;
function genChart(Lv,nb){if($('#sgk')&&$('#sgk').value=='b')return genBallad(Lv,nb);const K0=pickKey(Lv==1?2:Lv==2?4:6,Lv==1?0:Lv==2?.25:.35);let K=K0,K2=null,modBar=-1;
 const slots=[];for(let i=0;i<nb;i++){let b=0;wpick(SGRH[Lv]).forEach(d=>{slots.push({bar:i,b,d});b+=d})}
 const out=[];
 if(Lv==4)slots.forEach(()=>out.push(randChord()));
 else{const modAt=(Lv>=3&&nb>=8&&Math.random()<.35)?Math.floor(nb/2):-1,push=c=>out.push(c);let deg=1;
  push(Lv>=3?(d=>degC(K,d,qFor(K,d,Lv)))(wpick([[1,3],[2,1],[6,1],[4,1]])):degC(K,1,qFor(K,1,Lv)));
  while(out.length<slots.length){const sb=slots[out.length].bar;
   if(modAt>=0&&sb>=modAt&&!K2){K2=pickKey(6,.3,K);K=K2;modBar=sb;const tm=K.minor;push(iiOf(K,1,tm));push(secDom(K,1,Lv,tm));push(degC(K,1,qFor(K,1,Lv)));deg=1;continue}
   const x=wpick((K.minor?TRm:TRM)[deg]),xq=qFor(K,x,Lv),xm=isMinQ(xq),r=Math.random();
   if(Lv>=2&&x!=7&&!(K.minor&&x==2)&&r<.2){push(secDom(K,x,Lv,xm));push(degC(K,x,xq))}
   else if(Lv>=3&&x!=7&&r<.36){push(iiOf(K,x,xm));push(secDom(K,x,Lv,xm));push(degC(K,x,xq))}
   else if(Lv>=3&&r<.44){push(triSub(K,x));push(degC(K,x,xq))}
   else if(Lv>=3&&!K.minor&&x==1&&r<.54){push(chromC(K,4,5,rpick(['-7','-6'])));push(chromC(K,7,10,rpick(['7','9','13'])));push(degC(K,1,xq))}
   else if(Lv>=3&&!K.minor&&x==2&&r<.62){push(chromC(K,1,1,'°7'));push(degC(K,2,xq))}
   else if(Lv>=3&&!K.minor&&r<.68){push(rpick([chromC(K,6,8,rpick(['Δ7','Δ7♯11'])),chromC(K,3,3,'Δ7'),chromC(K,7,10,'7')]));push(degC(K,x,xq))}
   else push(degC(K,x,xq));
   deg=x}
  out.length=slots.length;const n=slots.length,tm=K.minor;
  out[n-1]=degC(K,1,Lv>=3?(K.minor?rpick(['-6','-Δ7','-9']):rpick(['Δ7','6/9','Δ9'])):qFor(K,1,Lv));
  if(n>=2)out[n-2]=Lv==1?degC(K,5,''):secDom(K,1,Lv,tm);
  if(n>=3&&Lv>=2&&slots[n-3].bar>=nb-2&&(modBar<0||slots[n-3].bar>=modBar))out[n-3]=iiOf(K,1,tm);
  if(Lv>=3)out.forEach((c,i)=>{if(i<n-1&&Math.random()<.1&&!c.bL){const tn=rpick(SGQ[c.q].filter(x=>x[0]==3||x[0]==4||x[0]==7||x[0]==10)),bl=(c.L+tn[1])%7;[c.bL,c.bA]=nSp(bl,altFor(bl,(pcLA(c.L,c.A)+tn[0])%12))}})}
 const bars=[];for(let i=0;i<nb;i++)bars.push({ev:[]});
 slots.forEach((s,i)=>{const c=out[i],bb=bars[s.bar],pv=bb.ev[bb.ev.length-1];if(pv&&sameC(pv.c,c))return;bb.ev.push({b:s.b,c})});
 if(modBar>=0)bars[modBar].mod=K2.name+(K2.minor?'m':'');
 return{Lv,nb,bars,title:'코드 초견 · 난이도 '+Lv,meta:Lv==4?'무조성 · 랜덤':'Key '+K0.name+(K0.minor?'m':'')}}
const cPc=c=>pcLA(c.L,c.A);
/* 발라드 진행 초견: C장조 / A단조로 적은 진행을 랜덤 키로 옮겨요 */
const BTPL=[['C|G/B|A-7|E-/G|FΔ7|C/E|D-7|G7sus4 G7'],['FΔ7|G|E-7|A-7|FΔ7|G|E-7 A7|D-7 G7sus4'],['C|G/B|A-7|FΔ7|C/E|FΔ7|D-7|G7sus4 G7'],['A-7|FΔ7|C|G|A-7|FΔ7|C/E|G7sus4'],
 ['CΔ7|A-7|D-7|G7|E-7|A-7|D-7|G7sus4 G7'],['C|E-7|FΔ7|G7sus4 G7'],['FΔ7|E7|A-7|G-7 C7|FΔ7|E7|A-7|A-7'],['C|C/B|A-7|A-7/G|FΔ7|C/E|D-7|G7sus4 G7'],['FΔ7|F-6|C/E|A-7|D-7|G7sus4|C|C'],
 ['C|C7/E|F|F#o7|C/G|A7|D-7 G7|C'],['CΔ7|C7|FΔ7|F-6|E-7|A7|D-7 G7|CΔ7'],['A7|D7|G7|CΔ7|A7|D7|G7sus4 G7|C'],['C|G/B|A-|C/G|F|C/E|D-7|G7sus4 G7'],['FΔ7|G|E-7 A-7|D-7 G7sus4|AbΔ7|Bb|C|C'],
 ['CΔ7|E7/G#|A-7|C7/G|FΔ7|D7/F#|G7sus4|G7'],['A-7|FΔ7|C/E|G|D-7|E-7|FΔ7 G7sus4|C'],['FΔ7|E-7|D-7|CΔ7|FΔ7|E-7 A7|D-9|G7sus4 G7'],['FΔ7|G7sus4|E-7|A-7|D-7|G7sus4 G7|CΔ7|CΔ7'],
 ['A-|F|C|G|A-|F|E7sus4|E7',1],['A-|A-/G#|A-/G|A-/F#|FΔ7|C/E|D-7|E7sus4 E7',1],['A-7|D-7|G7|CΔ7|FΔ7|Bø7|E7sus4|E7',1],['A-|G|F|E7|A-|G|FΔ7|E7sus4 E7',1]];
function genBallad(Lv,nb){const minor=Math.random()<.25,pool=BTPL.filter(x=>!!x[1]==minor),toks=[];while(toks.length<nb)toks.push(...rpick(pool)[0].split('|'));toks.length=nb;
 const K=pickKey(Lv<=1?2:Lv==2?4:6,minor?1:0),tl0=minor?5:0,tp0=minor?9:0;
 const conv=(lt,acc)=>{const l0=LET.indexOf(lt),pc=(LPC[l0]+acc+12)%12;return{d:((l0-tl0)+7)%7+1,semi:(pc-tp0+12)%12}};
 const QM={'o7':'°7'},L1={'Δ7':'','-7':'-','7sus4':'sus4','-6':'-','6':'','°7':'°','-9':'-','Δ9':'','9':'7','ø7':'°'},UP={'Δ7':['Δ9','6/9'],'-7':['-9','-11'],'7':['9','13'],'':['sus2']};
 const bars=toks.map(tk=>{const cs=tk.trim().split(/\s+/),df=[[0],[0,2],[0,2,3],[0,1,2,3]][Math.min(cs.length,4)-1];
  return{ev:cs.map((x,i)=>{const m=x.match(/^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/),acc=m[2]=='#'?1:m[2]=='b'?-1:0;let q=QM[m[3]]||m[3];
   if(Lv<=1)q=L1[q]!=null?L1[q]:q;else if(Lv>=3&&UP[q]&&Math.random()<.35)q=rpick(UP[q]);if(!SGQ[q])q='';
   const r=conv(m[1],acc),c=chromC(K,r.d,r.semi,q);
   if(m[4]&&Lv>=2){const b=conv(m[4],m[5]=='#'?1:m[5]=='b'?-1:0),bl=degL(K,b.d);[c.bL,c.bA]=nSp(bl,altFor(bl,(K.tpc+b.semi)%12))}
   return{b:df[i],c}})}});
 return{Lv,nb,bars,title:'코드 초견 · 발라드 · 난이도 '+Lv,meta:'Key '+K.name+(minor?'m':'')}}
const qDisp=q=>q.replace(/^-/,'−');
function sgSym(c){return '<b>'+LET[c.L]+'</b>'+(c.A?'<sup>'+accT(c.A)+'</sup>':'')+(c.q?'<sub>'+qDisp(c.q)+'</sub>':'')+(c.bL!=null?'<i class="sl">/'+LET[c.bL]+accT(c.bA)+'</i>':'')}
function sgName(c){return LET[c.L]+accT(c.A)+qDisp(c.q)+(c.bL!=null?'/'+LET[c.bL]+accT(c.bA):'')}
function cNotes(c){const r=cPc(c);return SGQ[c.q].map(([s,st])=>{const l=(c.L+st)%7;return LET[l]+accT(altFor(l,(r+s)%12))})}
function cVoice(c){const r=cPc(c),bp=c.bL!=null?pcLA(c.bL,c.bA):r,bot=40+((bp-40)%12+12)%12;let iv=SGQ[c.q].map(x=>x[0]).filter(s=>s!=0);if(iv.length>=5)iv=iv.filter(s=>s!=7);
 const th=Math.max(55,bot+10),up=[...new Set(iv.map(s=>(r+s)%12))].map(pc=>th+((pc-th)%12+12)%12).map(m=>m>81?m-12:m);return{bass:bp,up:[...new Set(up)].sort((a,b)=>a-b)}}
function cPlay(c,t,dur,nb){const v=cVoice(c);if(!nb)bass(mb(v.bass),t,dur,.6);v.up.forEach((m,i)=>piano(m,t+i*.008,dur,.085))}
function sgChartHTML(ch){const per=4,nar=($('#sgchart').clientWidth||0)<520;let h=`<div class="ct">${ch.title}</div><div class="cm"><span>4/4</span><span>${ch.meta}</span></div>`;
 ch.bars.forEach((b,i)=>{if(i%per==0)h+='<div class="cr r'+per+'">';h+=`<div class="${['cb',i==ch.bars.length-1?'fin':'',b.mod?'sec':''].join(' ')}" data-i="${i}">${b.mod?`<span class="tag">${b.mod}</span>`:''}`;
  b.ev.forEach((e,j)=>{const L=b.ev.length>3?e.b*25+3:b.ev.length>2?[3,40,68][j]:e.b*25+4;h+=`<div class="chd${b.ev.length>2?(nar?' xs':' sm'):b.ev.length>1&&nar?' sm':''}" data-j="${j}" style="left:${L}%">${sgSym(e.c)}</div>`});
  if(ch.sx&&b.sx)h+=`<span class="sxl">${b.sx.lab}</span>`;h+=sxSVG(b,ch);
  h+='</div>';if(i%per==per-1||i==ch.bars.length-1)h+='</div>'});return h}
function sgRender(){$('#sgchart').classList.toggle('sxon',!!(SGC&&SGC.sx));if(SGC)$('#sgchart').innerHTML=sgChartHTML(SGC)}
/* ===== 코드 초견: 박자 표시 + 섹션 연습 ===== */
/* 8분음표 칸 기준 [종류 s=빗금(그루브) h=히트 r=쉼, 시작, 길이, 악센트, 붙임줄/늘임표] */
const SXP=[
 {L:1,lab:'STOP',it:[['h',0,2,1],['r',2,2],['r',4,4]]},
 {L:1,lab:'HITS',it:[['h',0,2,1],['h',2,2,1],['h',4,2,1],['h',6,2,1]]},
 {L:1,lab:'HITS',it:[['h',0,4,1],['h',4,4,1]]},
 {L:2,lab:'2 · 4',it:[['s',0,2],['h',2,2,1],['s',4,2],['h',6,2,1]]},
 {L:2,lab:'PUSH',it:[['s',0,2],['s',2,2],['s',4,2],['r',6,1],['h',7,1,1,'tie']],push:1},
 {L:2,lab:'STOP',it:[['h',0,2],['h',2,2],['h',4,2,1],['r',6,2]]},
 {L:2,lab:'Dr. FILL',it:[['r',0,8]],fill:1},
 {L:3,lab:'3-3-2',it:[['h',0,3,1],['h',3,3,1],['h',6,2,1]]},
 {L:3,lab:'HITS',it:[['h',0,1],['h',1,1],['h',2,2,1],['r',4,4]]},
 {L:3,lab:'HITS',it:[['h',0,2,1],['r',2,1],['h',3,1,1],['r',4,4]]},
 {L:3,lab:'HITS',it:[['s',0,2],['s',2,2],['h',4,1],['h',5,1],['h',6,2,1]]},
 {L:4,lab:'HITS',it:[['h',0,1,1],['h',1,2],['h',3,2,1],['h',5,3,1]]},
 {L:4,lab:'PUSH',it:[['s',0,2],['r',2,1],['h',3,1,1],['s',4,2],['r',6,1],['h',7,1,1,'tie']],push:1}];
const SXF={lab:'HOLD',it:[['h',0,8,1,'ferm']]};
let SGX=0;try{SGX=LS.getItem('sgx')=='1'?1:0}catch(e){}
const sxOk=(x,b)=>x.fill||b.ev.every(e=>x.it.some(it=>it[1]==e.b*2&&it[0]!='r'));
function sxAdd(C,Lv){const n=C.bars.length,P=SXP.filter(x=>x.L<=Lv);let prev=false;C.sxGen=true;
 C.bars.forEach((b,i)=>{b.sx=null;b.pin=prev;prev=false;if(b.pin)return;const last=i==n-1,pr=last?.7:i%4==3?.75:Lv<=1?.12:Lv==2?.2:.28;if(Math.random()>pr)return;
  let cand=P.filter(x=>sxOk(x,b)&&!(x.push&&last));if(last&&$('#sgce').value=='s')cand=[SXF];if(!cand.length)return;const x=rpick(cand);b.sx=x;if(x.push)prev=true});return C}
function sgGen(){const Lv=+$('#sgl').value,C=genChart(Lv,+$('#sgb').value);if(SGX)sxAdd(C,Lv);C.sx=!!SGX;return C}
function sxRest(cx,y,d){if(d==1)return `<circle cx="${cx+.6}" cy="${y-3}" r="1.2" fill="#fff"/><path d="M${cx+1.8} ${y-3.4}L${cx-.6} ${y+4.5}" stroke="#fff" stroke-width="1"/>`;
 if(d==2)return `<path transform="translate(${cx} ${y+.5}) scale(3.1)" d="M-.2,-1.55L.45,-.75C.2,-.45 .15,-.1 .5,.25L.05,.8C-.05,.65-.4,.75-.15,1.3C-.6,.95-.55,.45-.05,.55L-.45,0C-.15,-.3-.1,-.65-.5,-1.05Z" fill="#fff"/>`;
 if(d==4)return `<rect x="${cx-3.2}" y="${y-2.4}" width="6.4" height="2.4" fill="#fff"/>`;
 return `<rect x="46.8" y="${y}" width="6.4" height="2.4" fill="#fff"/>`}
function sxSVG(b,ch){const X=p=>6+p*11;
 if(!(ch.sx&&b.sx)){if(!ch.sx&&!$('#sgbt').checked)return '';let g='';
  for(let k=0;k<4;k++){const on=b.ev.some(e=>e.b==k),cx=X(k*2)+3;g+=`<path d="M${cx-2} ${ch.sx?17:9}L${cx+2} ${ch.sx?11:3}" stroke="${on?'#d4d7dd':'#70757d'}" stroke-width="${on?1.9:1.3}" stroke-linecap="round"/>`}
  return `<svg class="bts${ch.sx?' tall':''}" viewBox="0 0 100 ${ch.sx?26:12}">${g}</svg>`}
 const y=15,it=b.sx.it;let g=`<line x1="1" x2="99" y1="${y}" y2="${y}" stroke="#7a7f88" stroke-width=".6"/>`,beamTo=-1;
 it.forEach((q,ii)=>{const[ty,p,d,acc,ex]=q,cx=X(p)+3;
  if(ty=='s'){g+=`<path d="M${cx-2.6} ${y+4}L${cx+2.6} ${y-4}" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/>`;return}
  if(ty=='r'){g+=sxRest(cx,y,d);return}
  const hol=d>=4,sx=cx+2.7;g+=`<ellipse cx="${cx}" cy="${y}" rx="3" ry="2.1" transform="rotate(-25 ${cx} ${y})" fill="${hol?'#000':'#fff'}" stroke="#fff" stroke-width="${hol?1.1:0}"/>`;
  if(d<8)g+=`<line x1="${sx}" y1="${y-.8}" x2="${sx}" y2="${y-13}" stroke="#fff" stroke-width="1"/>`;
  if(d==3)g+=`<circle cx="${cx+5.6}" cy="${y-.6}" r=".95" fill="#fff"/>`;
  if(d==1){const nx=it[ii+1];if(ii===beamTo){}else if(nx&&nx[0]=='h'&&nx[2]==1&&p%2==0&&nx[1]==p+1){const nsx=X(nx[1])+3+2.7;g+=`<path d="M${sx} ${y-13}L${nsx} ${y-13}" stroke="#fff" stroke-width="2.2"/>`;beamTo=ii+1}else g+=`<path d="M${sx} ${y-13}q3.2 2.6 2.6 7" fill="none" stroke="#fff" stroke-width="1.1"/>`}
  if(acc)g+=`<path d="M${cx-2.6} ${y+5.2}L${cx+2.6} ${y+6.9}L${cx-2.6} ${y+8.6}" fill="none" stroke="#fff" stroke-width=".9"/>`;
  if(ex=='tie')g+=`<path d="M${cx+1.5} ${y+3.6}Q${(cx+100)/2} ${y+9.5} 100 ${y+3.6}" fill="none" stroke="#fff" stroke-width="1"/>`;
  if(ex=='ferm')g+=`<path d="M${cx-5} ${y-14}Q${cx} ${y-22} ${cx+5} ${y-14}" fill="none" stroke="#fff" stroke-width="1.1"/><circle cx="${cx}" cy="${y-15.4}" r=".9" fill="#fff"/>`});
 if(b.pin)g+=`<path d="M0 ${y+3.6}Q8 ${y+8} 14 ${y+3.6}" fill="none" stroke="#fff" stroke-width="1"/>`;
 return `<svg class="bts tall" viewBox="0 0 100 26">${g}</svg>`}
/* 섹션 마디 연주: 히트는 드럼·베이스(·코드 소리)가 같이, 쉼은 다 같이 쉬어요 */
function sxPlay(x,bb,bar,st,t,bp){const dr=$('#sgcd').checked,bo=$('#sgcb').checked;
 if(x.fill){if(dr&&(st>=8||st%2==0)){snare(t,.3+st/15*.6);if(st==0)kick(t,.8);if(st>=12)kick(t,.45)}return}
 const it=x.it.find(i=>st>=i[1]*2&&st<(i[1]+i[2])*2);if(!it)return;const[ty,p,d,acc,ex]=it;
 if(ty=='s'){sgBand(st,st>>2,bb,bar,t,bp);return}
 if(ty!='h'||st!=p*2)return;
 let cur=bb.ev[0];bb.ev.forEach(e=>{if(e.b*2<=p)cur=e});let c=cur.c;if(ex=='tie')c=SGC.bars[(bar+1)%SGC.bars.length].ev[0].c;
 const len=ex=='ferm'?bp*4.6:Math.max(.14,d*bp/2*(acc?.82:.9));
 if(dr){kick(t,acc?1:.8);if(p==0||ex)hit(t,ex=='ferm'?2.4:1.2,acc?.5:.36,6000);else snare(t,acc?.9:.6)}
 if(bo)bass(sgBn('r',c),t,len,.56);if($('#sgcs').checked)cPlay(c,t,len,bo)}
let SGC=null,sgOn=false,sgOff=0;
const sgBpm=()=>Math.max(30,Math.min(220,+$('#sgt').value||70));
function sgMark(bi,j){$$('#sgchart .cb').forEach(e=>e.classList.toggle('on',+e.dataset.i==bi));$$('#sgchart .chd').forEach(e=>e.classList.toggle('cur',+e.parentNode.dataset.i==bi&&+e.dataset.j==j))}
function sgStop(){if(SGT.on)SGT.stop();sgOn=false;if(sgKit!=null){INST.dr=sgKit;sgKit=null}sgG=null;$('#sgcgo').textContent='▶ 따라 치기';$('#sgst').textContent='';sgMark(-1,-1)}
function sgNew(){if(sgOn)sgStop();SGC=sgGen();sgRender();$('#sgci').textContent=SGX?'섹션(STOP · HITS · PUSH…)은 마디 아래 리듬대로 밴드와 같이 쳐요':'코드를 누르면 구성음과 소리를 확인할 수 있어요'}
let sgKit=null,sgG=null;
const sgIv=(c,st)=>{const x=SGQ[c.q].find(y=>y[1]==st);return x?x[0]:st==4?7:st==2?4:0};
function sgBn(code,c,nc){const r=cPc(c),R=mb(r);if(code=='r')return mb(c.bL!=null?pcLA(c.bL,c.bA):r);if(code=='o')return R+12;if(code=='f')return R+sgIv(c,4);if(code=='t')return R+sgIv(c,2);
 if(code=='l'){const m=R+sgIv(c,4)-12;return m<28?m+12:m}return mb(cPc(nc))+(Math.random()<.55?-1:1)}
function sgBand(st,beat,bb,bar,t,bp){const g=$('#sgg').value,dr=$('#sgcd').checked,bo=$('#sgcb').checked;if(!dr&&!bo)return;
 const swg=g=='swing'||g=='shuf',s4=st%4;if(swg&&s4%2)return;const tt=swg&&s4==2?t+bp/6:t;
 if(dr){if(sgKit==null&&RKIT[g]){sgKit=INST.dr;INST.dr=RKIT[g]}rhDrum(g,TSS['4/4'],beat*12+(swg&&s4==2?8:s4*3),bar,tt)}
 if(!bo)return;let cur=bb.ev[0];bb.ev.forEach(e=>{if(e.b<=beat)cur=e});const j=bb.ev.indexOf(cur),nb=SGC.bars[(bar+1)%SGC.bars.length],nx=bb.ev[j+1]||nb.ev[0],chg=bb.ev.some(e=>e.b*4==st);
 if(swg){if(s4)return;const c=cur.c,r=cPc(c);let m;if(chg||beat==0)m=sgBn('r',c);else if(nx&&nx.b==beat+1&&nx!==nb.ev[0]||beat==3)m=sgBn('a',c,nx.c);else m=mb(r)+[0,sgIv(c,2),sgIv(c,4),sgIv(c,2)+12>14?sgIv(c,4)-12+12:sgIv(c,2)][beat];bass(m,t,bp*.95,.5*(beat==0?1.1:.9));return}
 if(st==0&&(bar%2==0||!sgG))sgG=g=='bossa'?[[0,'r',1,1.4],[6,'l',.8,.45],[8,'l',.9,1.4],[14,'r',.7,.45]]:g=='ballad'?[[0,'r',1,1.9],[8,'r',.75,1.4],[14,'a',.5,.4]]:wpick(GRVB);
 let hb=sgG.find(y=>y[0]==st);if(!hb&&chg)hb=[st,'r',.9,.6];if(hb)bass(sgBn(hb[1],cur.c,nx&&nx.c),t,bp*hb[3],.5*hb[2]*(.88+Math.random()*.2))}
const SGT=Transport(sgBpm,(b,t)=>{const bp=60/sgBpm(),s4=b%4;
 if(b<16){if(s4==0){const n=b/4;ctone(n?1000:1400,t,.04,'square',.16,D('ct'));later(t,()=>{if(sgOn)$('#sgst').textContent='카운트 인 '+(n+1)})}return}
 let k=b-16-sgOff,bar=Math.floor(k/16);
 if(bar>=SGC.bars.length){const e=$('#sgce').value;if(e=='s'){if(k%16==0)later(t,sgStop);return}
  if(e=='n'){SGC=sgGen();later(t-.05,()=>{if(sgOn)sgRender()})}
  sgOff=b-16;k=0;bar=0}
 const st=k%16,beat=st>>2,bb=SGC.bars[bar],sx=SGC.sx?bb.sx:null,pin=SGC.sx&&bb.pin;
 if(sx)sxPlay(sx,bb,bar,st,t,bp);else if(!(pin&&st==0))sgBand(st,beat,bb,bar,t,bp);if(s4)return;
 if($('#sgcc').checked)ctone(beat?1000:1400,t,.03,'square',.11,D('ct'));
 const ev=bb.ev.find(e=>e.b==beat);
 if(ev&&$('#sgcs').checked&&!sx&&!(pin&&beat==0)){const j=bb.ev.indexOf(ev),nx=bb.ev[j+1];cPlay(ev.c,t,((nx?nx.b:4)-ev.b)*bp+.05,$('#sgcb').checked)}
 if(ev||beat==0){let cur=bb.ev[0];bb.ev.forEach(e=>{if(e.b<=beat)cur=e});const j=bb.ev.indexOf(cur),n=SGC.bars.length;later(t,()=>{if(sgOn){sgMark(bar,j);$('#sgst').textContent=(bar+1)+' / '+n+'마디'}})}},4);

/* ===== 멜로디 초견 ===== */
const SPx=9;
const TSS={'4/4':{n:4,d:4,bt:12,beats:4},'3/4':{n:3,d:4,bt:12,beats:3},'2/4':{n:2,d:4,bt:12,beats:2},'5/4':{n:5,d:4,bt:12,beats:5},'6/8':{n:6,d:8,bt:18,beats:2}};
const MRNG={1:[28,39],2:[26,40],3:[24,42],4:[23,44]};
const TSL={1:['4/4','4/4','3/4'],2:['4/4','3/4','2/4'],3:['4/4','3/4','6/8'],4:['4/4','3/4','6/8','5/4']};
const STEPD={1:[[1,.6],[2,.25],[0,.08],[3,.05],[4,.02]],2:[[1,.45],[2,.25],[3,.12],[4,.1],[0,.05],[5,.03]],3:[[1,.35],[2,.2],[3,.14],[4,.12],[5,.07],[7,.07],[0,.05]],4:[[1,.25],[2,.18],[3,.14],[4,.12],[5,.1],[6,.06],[7,.08],[9,.04],[0,.03]]};
const CHRP={1:0,2:.04,3:.12,4:.22};
const CELL4={1:[[[12],4],[[6,6],3],[[24],1.6],[[-12],.4],[[36],.4]],
 2:[[[12],3],[[6,6],3],[[9,3],1.4],[[6,3,3],1],[[3,3,6],1],[[3,3,3,3],.8],[[18,6],1.2],[[6,12,6],.8],[[24],1],[[-6,6],.6],[[-12],.4]],
 3:[[[12],2],[[6,6],2.4],[[9,3],1.4],[[6,3,3],1],[[3,3,6],1],[[3,3,3,3],1],[[3,6,3],.9],[['t',4,4,4],1.4],[[18,6],1],[[6,12,6],.9],[[24],.6],[[-6,6],.7],[[-3,3,6],.5],[[6,-6],.4],[[-12],.4]],
 4:[[[12],1],[[6,6],1.6],[[9,3],1.2],[[6,3,3],1],[[3,3,6],1],[[3,3,3,3],1],[[3,6,3],1],[['t',4,4,4],1.3],[['t',-4,4,4],.6],[[18,6],.8],[[6,12,6],.9],[[-6,6],.7],[[-3,3,3,3],.6],[[3,3,-3,3],.5],[[6,-3,3],.5],[[24],.4],[[-12],.3]]};
const CELL8={3:[[[6,6,6],3],[[12,6],2],[[6,12],1],[[18],1.4],[[9,3,6],1],[[3,3,6,6],.8],[[6,3,3,6],.8],[[-6,6,6],.6],[[36],.5]],
 4:[[[6,6,6],2],[[12,6],1.5],[[6,12],1],[[18],.8],[[9,3,6],1],[[3,3,6,6],.9],[[6,3,3,6],.9],[[3,3,3,3,6],.8],[[6,-6,6],.5],[[-6,6,6],.6],[[6,6,3,3],.8],[[-18],.3]]};
const cellBeats=(c,bt)=>c.filter(x=>x!='t').reduce((s,x)=>s+Math.abs(x),0)/bt;
let MEL=null;
function genMelody(Lv,nb,tsSel){const K=pickKey(Lv==1?1:Lv==2?3:Lv==3?5:6,Lv==1?.2:.35),tsN=tsSel=='a'?rpick(TSL[Lv]):tsSel,ts=TSS[tsN],cells=ts.d==8?CELL8[Math.max(3,Lv)]:CELL4[Lv];
 const bars=[];let k=0;
 for(let bi=0;bi<nb;bi++){const ev=[];let pos=0;
  while(pos<ts.beats-1e-9){const rem=ts.beats-pos,cand=cells.filter(([c])=>{const n=cellBeats(c,ts.bt);if(n>rem+1e-9)return false;if(n>=2&&ts.n==4&&ts.d==4&&pos%2)return false;return true});
   const c=wpick(cand.length?cand:[[[ts.bt],1]]),tri=c[0]=='t',ds=tri?c.slice(1):c;let st=Math.round(pos*ts.bt);
   ds.forEach(d=>{const dur=Math.abs(d);ev.push({k:k++,bar:bi,st,dur,rest:d<0,tri,gid:tri?'t'+bi+'_'+pos:bi+'_'+Math.floor(st/ts.bt)});st+=dur});pos+=cellBeats(c,ts.bt)}
  bars.push(ev)}
 const all=bars.flat();if(all[0].rest)all[0].rest=false;
 const notes=all.filter(e=>!e.rest),[lo,hi]=MRNG[Lv],tl=K.tl,mid=(lo+hi)/2;let cur=tl;while(cur<mid-3)cur+=7;if(Lv>=2)cur+=rpick([0,0,2,4]);let pl=0;
 notes.forEach((e,i)=>{if(i>0){const p=notes[i-1];if(p.tie){e.step=p.step;e.alt=p.alt;e.tieFrom=true;return}
   const iv=wpick(STEPD[Lv]);let dir=Math.random()<.5?-1:1;if(Math.abs(pl)>=3&&Math.random()<.7)dir=-Math.sign(pl);
   let ns=cur+dir*iv;if(ns<lo||ns>hi)ns=cur-dir*iv;ns=Math.max(lo,Math.min(hi,ns));pl=ns-cur;cur=ns}
  e.step=cur;const l=((cur%7)+7)%7;let alt=K.ks[l];
  if(K.minor){if(l==(tl+6)%7&&Math.random()<.7)alt=K.ks[l]+1;else if(l==(tl+5)%7&&Math.random()<.25)alt=K.ks[l]+1}
  if(Math.random()<CHRP[Lv]){const na=K.ks[l]+(Math.random()<.5?1:-1);if(na>=-1&&na<=1&&!((na==1&&(l==2||l==6))||(na==-1&&(l==0||l==3))))alt=na}
  e.alt=alt;
  if(Lv>=3&&i<notes.length-1&&!e.tri&&Math.random()<(Lv==3?.07:.12)){const nx=notes[i+1];if(!nx.tri&&all[all.indexOf(e)+1]===nx)e.tie=true}});
 if(Lv<=2){const last=notes[notes.length-1];if(!last.tieFrom){let best=null;for(let d=-3;d<=3;d++){const s=last.step+d;if(((s%7)+7)%7==tl&&s>=lo&&s<=hi&&(best==null||Math.abs(d)<Math.abs(best-last.step)))best=s}if(best!=null){last.step=best;last.alt=K.ks[tl]}}}
 notes.forEach(e=>{e.l=((e.step%7)+7)%7;e.midi=12*(Math.floor(e.step/7)+1)+LPC[e.l]+e.alt});
 return{Lv,K,tsN,ts,bars,nb}}
/* --- 악보 그리기 (SVG) --- */
const KSP_S=[38,35,39,36,33,37,34],KSP_F=[34,37,33,36,32,35,31];
const flagsOf=d=>d==3?2:(d==4||d==6||d==9)?1:0,dotted=d=>d==9||d==18||d==36;
const CLEF='M.15,.25C-.25,.3-.4,-.2-.05,-.45C.45,-.75 1.05,-.35 .95,.25C.85,.9-.05,1.1-.6,.65C-1.15,.2-1,-.75-.35,-1.5C.25,-2.2 .75,-2.9 .75,-3.7C.75,-4.5 .3,-4.9 .05,-4.55C-.35,-4 -.35,-3-.1,-2L.55,2.2C.65,2.9 .2,3.2-.25,3';
function drawScore(M0,el0){const el=el0||$('#score'),M=M0||MEL;if(!M){el.innerHTML='';return}const RH=!!M.rhythm;
 let W=Math.max(M.perLine?200:280,el.clientWidth||330);const NB=M.perLine||4,tab=false,names=!RH&&(M.names!=null?M.names:$('#sgnm').checked),all=M.bars.flat();
 M.bars.forEach(ev=>{const st={};ev.forEach((e,i)=>{if(e.rest)return;const cur=e.step in st?st[e.step]:M.K.ks[e.l];e.acc=null;if(e.tieFrom&&i==0){st[e.step]=e.alt;return}if(e.alt!==cur){e.acc=e.alt;st[e.step]=e.alt}})});
 const ew1=e=>(e.rest?11:12)+5*Math.sqrt(e.dur)+(e.acc!=null?9:0)+(dotted(e.dur)?5:0),bw1=M.bars.map(ev=>14+ev.reduce((s,e)=>s+ew1(e),0)),H1=60+Math.abs(M.K.n)*9,B1=Math.max(...bw1);
 const kS=Math.max(.42,Math.min(1,(W-4)/(H1+NB*.55*B1))),S=SPx*kS,ew=e=>ew1(e)*kS,bw=bw1.map(x=>x*kS);
 const ksW=Math.abs(M.K.n)*9*kS,head0=(34+4)*kS+ksW,tsW=22*kS,HD=head0+tsW,colW=Math.max((W-4-HD)/NB,...bw.map(x=>x*.55)),lines=[];
 for(let i=0;i<bw.length;i+=NB)lines.push({bars:bw.slice(i,i+NB).map((_,j)=>i+j),hd:HD});W=Math.ceil(HD+colW*NB+4);
 const top=RH?3.6:5,below=RH?3:names?10.6:8.4,sysH=(top+4+below+(tab?9.5:0)+1.5)*S;let g='',Y=0;
 const yS=(sy,s)=>sy+(38-s)*S/2;
 lines.forEach((ln,li)=>{const sy=Y+top*S;g+=`<g data-sys="${li}">`;
  for(let i=0;i<5;i++)g+=`<line x1="3" x2="${W-2}" y1="${sy+i*S}" y2="${sy+i*S}" stroke="var(--mut)" stroke-width="1"/>`;
  g+=RH?`<rect x="13" y="${sy+S}" width="${.5*S}" height="${2*S}" fill="var(--fg)"/><rect x="${13+S}" y="${sy+S}" width="${.5*S}" height="${2*S}" fill="var(--fg)"/>`:`<g transform="translate(17 ${sy+3*S}) scale(${S})"><path d="${CLEF}" fill="none" stroke="var(--fg)" stroke-width=".3" stroke-linecap="round"/><circle cx="-.28" cy="2.78" r=".33" fill="var(--fg)"/></g>`;
  const kp=M.K.n>0?KSP_S:KSP_F;for(let i=0;i<Math.abs(M.K.n);i++)g+=acG((36+i*9)*kS,yS(sy,kp[i]),M.K.n>0?1:-1,S);
  if(li==0){const tx=head0+tsW/2-2;g+=`<text x="${tx}" y="${sy+S}" font-size="${2.3*S}" font-weight="700" font-family="Georgia,'Times New Roman',serif" text-anchor="middle" dominant-baseline="central" fill="var(--fg)">${M.ts.n}</text><text x="${tx}" y="${sy+3*S}" font-size="${2.3*S}" font-weight="700" font-family="Georgia,'Times New Roman',serif" text-anchor="middle" dominant-baseline="central" fill="var(--fg)">${M.ts.d}</text>`}
  let bx=ln.hd;
  ln.bars.forEach(bi=>{const ev=M.bars[bi],sc=colW/bw[bi],bW=colW;let ex=bx+8*Math.min(sc,1.4);
   ev.forEach(e=>{e.x=ex+(e.acc!=null?9*kS*sc:0)+6*kS;e.sy=sy;e.li=li;ex+=ew(e)*sc});
   ev.forEach(e=>{if(e.rest){g+=restG(e,sy,S);return}const y=yS(sy,e.step);
    if(e.step>=40)for(let s=40;s<=e.step;s+=2)g+=`<line x1="${e.x-1.1*S}" x2="${e.x+1.1*S}" y1="${yS(sy,s)}" y2="${yS(sy,s)}" stroke="var(--fg)" stroke-width="1.1"/>`;
    if(e.step<=28)for(let s=28;s>=e.step;s-=2)g+=`<line x1="${e.x-1.1*S}" x2="${e.x+1.1*S}" y1="${yS(sy,s)}" y2="${yS(sy,s)}" stroke="var(--fg)" stroke-width="1.1"/>`;
    if(e.acc!=null)g+=acG(e.x-1.75*S,y,e.acc==0?0:e.acc,S);
    const ho=e.dur>=24;g+=`<ellipse class="nh${ho?' ho':''}" data-k="${e.k}" cx="${e.x}" cy="${y}" rx="${S*.62}" ry="${S*.44}" transform="rotate(-20 ${e.x} ${y})" ${ho?`fill="none" stroke="var(--fg)" stroke-width="${S*.18}"`:'fill="var(--fg)"'}/>`;
    if(dotted(e.dur))g+=`<circle cx="${e.x+1.15*S}" cy="${(e.step%2==0)?y-S/2:y}" r="${S*.16}" fill="var(--fg)"/>`;
    if(names)g+=`<text x="${e.x}" y="${sy+9.2*S}" font-size="${1.25*S}" text-anchor="middle" fill="var(--mut)">${LET[e.l]+accT(e.alt)}</text>`;
    if(tab&&e.tp){const ty=sy+(4+below)*S+S*.6+e.tp.s*1.5*S,txt=e.tieFrom?'('+e.tp.f+')':e.tp.f;g+=`<rect x="${e.x-(String(txt).length*.38+.2)*S}" y="${ty-.7*S}" width="${(String(txt).length*.76+.4)*S}" height="${1.4*S}" fill="var(--card)"/><text x="${e.x}" y="${ty}" font-size="${1.3*S}" font-weight="600" text-anchor="middle" dominant-baseline="central" fill="var(--fg)">${txt}</text>`}});
   const groups={};ev.forEach(e=>{if(!e.rest&&flagsOf(e.dur)){(groups[e.gid]=groups[e.gid]||[]).push(e)}});
   const beamed=new Set();
   Object.values(groups).forEach(gr=>{if(gr.length<2)return;gr.forEach(e=>beamed.add(e));g+=beamG(gr,sy,S,yS)});
   ev.forEach(e=>{if(e.rest||beamed.has(e)||e.dur>=48)return;g+=stemG(e,sy,S,yS)});
   const tg={};ev.forEach(e=>{if(e.tri)(tg[e.gid]=tg[e.gid]||[]).push(e)});
   Object.values(tg).forEach(gr=>{const ns=gr.filter(e=>!e.rest),x1=gr[0].x,x2=gr[gr.length-1].x,top=Math.min(sy-1.4*S,...ns.map(e=>(e.stemEnd!=null&&e.up?e.stemEnd:yS(sy,e.step)-1.6*S)))-1.1*S;
    g+=`<path d="M${x1-4} ${top+4}V${top}H${(x1+x2)/2-6}M${(x1+x2)/2+6} ${top}H${x2+4}V${top+4}" fill="none" stroke="var(--fg)" stroke-width="1"/><text x="${(x1+x2)/2}" y="${top}" font-size="${1.35*S}" font-style="italic" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="var(--fg)">3</text>`});
   bx+=bW;const last=bi==M.bars.length-1;
   g+=last?`<line x1="${bx-6}" x2="${bx-6}" y1="${sy}" y2="${sy+4*S}" stroke="var(--fg)" stroke-width="1"/><rect x="${bx-4}" y="${sy}" width="3.2" height="${4*S}" fill="var(--fg)"/>`:`<line x1="${bx-1}" x2="${bx-1}" y1="${sy}" y2="${sy+4*S}" stroke="var(--fg)" stroke-width="1"/>`});
  if(tab){const ty=sy+(4+below)*S+S*.6;for(let i=0;i<6;i++)g+=`<line x1="3" x2="${W-2}" y1="${ty+i*1.5*S}" y2="${ty+i*1.5*S}" stroke="var(--mut)" stroke-width=".8"/>`;
   if(li==0)['T','A','B'].forEach((c,i)=>g+=`<text x="12" y="${ty+(1.4+i*1.9)*S}" font-size="${1.5*S}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="var(--mut)">${c}</text>`)}
  g+='</g>';Y+=sysH});
 all.forEach((e,i)=>{if(!e.tie||e.rest)return;const n=all[i+1];if(!n)return;const y=yS(e.sy,e.step),up=!(e.up===false),dy=up?.75*S:-.75*S,x1=e.x+.6*S,x2=n.li==e.li?n.x-.6*S:Math.min(W-4,x1+2*S),cy=y+dy+(up?.9*S:-.9*S);
  g+=`<path d="M${x1} ${y+dy}Q${(x1+x2)/2} ${cy} ${x2} ${y+dy}" fill="none" stroke="var(--fg)" stroke-width="1.3"/>`});
 el.innerHTML=`<svg viewBox="0 0 ${W} ${Y}" width="${W}" height="${Y}">${g}</svg>`;const wide=W>el.clientWidth+4;el.classList.toggle('wide',wide);el.scrollLeft=0;
 if(!RH&&!M.ear)$('#sgmi').textContent=`난이도 ${M.Lv} · ${M.tsN} · ${M.nb}마디`+(names?` · ${M.K.name} ${M.K.minor?'단조':'장조'}`:'')}
function acG(x,y,a,S){if(a==2)return `<path d="M${x-.42*S} ${y-.42*S}L${x+.42*S} ${y+.42*S}M${x+.42*S} ${y-.42*S}L${x-.42*S} ${y+.42*S}" stroke="var(--fg)" stroke-width="${.3*S}" stroke-linecap="square"/>`;const ch=a==1?'♯':a==-1?'♭':a==2?'𝄪':a==-2?'♭♭':'♮',dy=a==-1||a==-2?-.32*S:0;return `<text x="${x}" y="${y+dy}" font-size="${2.15*S}" text-anchor="middle" dominant-baseline="central" fill="var(--fg)">${ch}</text>`}
function restG(e,sy,S){const x=e.x,m=sy+2*S;let s='';const d=e.dur;
 if(d>=48)s=`<rect x="${x-.6*S}" y="${sy+S}" width="${1.2*S}" height="${.5*S}" fill="var(--fg)"/>`;
 else if(d>=24)s=`<rect x="${x-.6*S}" y="${m-.5*S}" width="${1.2*S}" height="${.5*S}" fill="var(--fg)"/>`;
 else if(d>=12)s=`<path transform="translate(${x} ${m}) scale(${S})" d="M-.2,-1.55L.45,-.75C.2,-.45 .15,-.1 .5,.25L.05,.8C-.05,.65-.4,.75-.15,1.3C-.6,.95-.55,.45-.05,.55L-.45,0C-.15,-.3-.1,-.65-.5,-1.05Z" fill="var(--fg)"/>`;
 else{const n=d<=3?2:1;s+=`<path d="M${x+.45*S} ${m-.7*S}L${x-.25*S} ${m+(n==2?2:1.3)*S}" stroke="var(--fg)" stroke-width="${.17*S}"/>`;for(let i=0;i<n;i++){const yy=m-.75*S+i*.85*S;s+=`<circle cx="${x-.25*S}" cy="${yy}" r="${.24*S}" fill="var(--fg)"/><path d="M${x-.25*S} ${yy+.1*S}Q${x+.1*S} ${yy+.35*S} ${x+.45*S-i*.12*S} ${yy-.1*S}" fill="none" stroke="var(--fg)" stroke-width="${.13*S}"/>`}}
 if(dotted(d))s+=`<circle cx="${x+.9*S}" cy="${m-.5*S}" r="${S*.16}" fill="var(--fg)"/>`;
 return `<g class="rs" data-k="${e.k}">${s}</g>`}
function flagG(x,y,n,up,S){let s='';for(let i=0;i<n;i++){const o=i*.8*S*(up?1:-1),yy=y+o;s+=up?`<path d="M${x} ${yy}c${.1*S} ${1*S} ${1.05*S} ${1.2*S} ${.85*S} ${2.5*S}c${-.05*S} ${-.9*S} ${-.55*S} ${-1.3*S} ${-.85*S} ${-1.5*S}z" fill="var(--fg)"/>`:`<path d="M${x} ${yy}c${.1*S} ${-1*S} ${1.05*S} ${-1.2*S} ${.85*S} ${-2.5*S}c${-.05*S} ${.9*S} ${-.55*S} ${1.3*S} ${-.85*S} ${1.5*S}z" fill="var(--fg)"/>`}return s}
function stemG(e,sy,S,yS){const y=yS(sy,e.step),up=e.step<34||!!e.su,mid=yS(sy,34),sx=up?e.x+.58*S:e.x-.58*S,end=up?Math.min(y-3.4*S,mid):Math.max(y+3.4*S,mid);e.up=up;e.stemEnd=end;
 return `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${end}" stroke="var(--fg)" stroke-width="1.2"/>`+flagG(sx,end,flagsOf(e.dur),up,S)}
function beamG(gr,sy,S,yS){const avg=gr.reduce((s,e)=>s+e.step,0)/gr.length,up=avg<34||!!gr[0].su,ys=gr.map(e=>yS(sy,e.step)),xs=gr.map(e=>up?e.x+.58*S:e.x-.58*S);
 const e1=up?ys[0]-3.3*S:ys[0]+3.3*S,e2=up?ys[ys.length-1]-3.3*S:ys[ys.length-1]+3.3*S,x1=xs[0],x2=xs[xs.length-1];let sl=(e2-e1)/Math.max(1,x2-x1);sl=Math.max(-.12,Math.min(.12,sl));
 let by=x=>e1+sl*(x-x1),sh=0;gr.forEach((e,i)=>{const lim=up?ys[i]-2.6*S:ys[i]+2.6*S,b=by(xs[i]);if(up&&b>lim)sh=Math.max(sh,b-lim);if(!up&&b<lim)sh=Math.max(sh,lim-b)});
 const B=x=>by(x)+(up?-sh:sh),t=.48*S,o=up?.78*S:-.78*S;let s='';
 gr.forEach((e,i)=>{e.up=up;e.stemEnd=B(xs[i]);s+=`<line x1="${xs[i]}" x2="${xs[i]}" y1="${ys[i]}" y2="${B(xs[i])}" stroke="var(--fg)" stroke-width="1.2"/>`});
 const poly=(xa,xb,off)=>{const ya=B(xa)+off,yb=B(xb)+off;return up?`<polygon points="${xa},${ya} ${xb},${yb} ${xb},${yb+t} ${xa},${ya+t}" fill="var(--fg)"/>`:`<polygon points="${xa},${ya-t} ${xb},${yb-t} ${xb},${yb} ${xa},${ya}" fill="var(--fg)"/>`};
 s+=poly(x1,x2,0);
 gr.forEach((e,i)=>{if(flagsOf(e.dur)<2)return;const nx=gr[i+1],pv=gr[i-1];if(nx&&flagsOf(nx.dur)>=2)s+=poly(xs[i],xs[i+1],o);else if(!(pv&&flagsOf(pv.dur)>=2)){const stub=1.1*S;s+=nx?poly(xs[i],xs[i]+stub,o):poly(xs[i]-stub,xs[i],o)}});
 return s}
/* --- 멜로디 재생 --- */
let MG=null,mTm=[],mOn=false;
function melStop(){mOn=false;mTm.forEach(clearTimeout);mTm=[];if(MG){try{MG.gain.cancelScheduledValues(0);MG.gain.setValueAtTime(0,ac().currentTime);MG.disconnect()}catch(e){}MG=null}
 $$('#score .cur').forEach(e=>e.classList.remove('cur'));$('#sgmplay').textContent='▶ 정답 듣기';$('#sgmgo').textContent='▶ 따라 치기';$('#sgst').textContent=''}
function melNew(){if(mOn)melStop();MEL=genMelody(+$('#sgl').value,Math.min(16,+$('#sgb').value),$('#sgts').value);drawScore()}
function melPlay(snd){if(mOn){melStop();return}const c=ac();mOn=true;MG=c.createGain();MG.gain.value=1;MG.connect(D('iv'));
 const M=MEL,ts=M.ts,tick=(60/sgBpm())/(ts.d==8?18:12),beatS=ts.bt*tick,barT=ts.beats*ts.bt,t0=c.currentTime+.15,s0=t0+ts.beats*beatS,all=M.bars.flat(),clk=(t,a)=>ctone(a?1400:1000,t,.03,'square',.11,MG);
 (snd?$('#sgmplay'):$('#sgmgo')).textContent='■ 정지';
 for(let i=0;i<ts.beats;i++){clk(t0+i*beatS,i==0);const n=i+1;mTm.push(setTimeout(()=>{if(mOn)$('#sgst').textContent='카운트 인 '+n},(t0+i*beatS-c.currentTime)*1000))}
 if($('#sgmc').checked)for(let b=0;b<M.bars.length*ts.beats;b++)clk(s0+b*beatS,b%ts.beats==0);
 let lastLi=-1;
 all.forEach((e,i)=>{const t=s0+(e.bar*barT+e.st)*tick;
  if(!e.rest&&!e.tieFrom&&snd){let d=e.dur,j=i;while(all[j].tie&&all[j+1]){j++;d+=all[j].dur}piano(e.midi,t,Math.max(.15,d*tick*.95),.2,MG)}
  mTm.push(setTimeout(()=>{if(!mOn)return;$$('#score .cur').forEach(x=>x.classList.remove('cur'));const h=$(`#score [data-k="${e.k}"]`);if(h){h.classList.add('cur');if(e.li!==lastLi){lastLi=e.li;try{h.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}}}$('#sgst').textContent=(e.bar+1)+' / '+M.bars.length+'마디'},Math.max(0,(t-c.currentTime)*1000)))});
 const end=s0+M.bars.length*barT*tick;
 mTm.push(setTimeout(()=>{if(!mOn)return;const auto=$('#sgma').checked;melStop();if(auto){melNew();melPlay(snd)}},(end-c.currentTime)*1000+250))}
/* --- 리듬 초견: 랜덤 리듬 + 드럼 루프 --- */
let RHY=null,rOn=false,RGN=null,rKit=null,rT=null;
function genRhythm(Lv,nb,tsSel){const M=genMelody(Lv,nb,tsSel);M.rhythm=true;M.K={n:0,ks:[0,0,0,0,0,0,0],tl:6,name:'',minor:false};
 M.bars.flat().forEach(e=>{e.su=true;if(e.rest)return;e.step=34;e.alt=0;e.l=6;e.midi=71});return M}
function rhMeta(){const M=RHY;if(M)$('#rmi').textContent=`난이도 ${M.Lv} · ${M.tsN} · ${M.nb}마디 · ${$('#rgv').selectedOptions[0].textContent.replace('드럼: ','')}`}
function rhNew(){if(rOn)rhStop();RHY=genRhythm(+$('#sgl').value,Math.min(16,+$('#sgb').value),$('#rts').value);drawScore(RHY,$('#rscore'));rhMeta()}
const RKIT={rock:'ac',funk:'ac',shuf:'ac',bossa:'ac',swing:'br',ballad:'ac',click:null};
function rim(t,v){tone(1750,t,.035,'triangle',.22*v,D('dr'));hit(t,.03,.2*v,3000)}
function rhSnd(t){tone(1480,t,.08,'triangle',.42,RGN);tone(740,t,.05,'sine',.3,RGN)}
function rhDrum(g,ts,tb,bar,t){const B=ts.bt,bt=Math.floor(tb/B),s=tb%B,n=ts.beats,R=Math.random,ev=bt%2==0,od=!ev;
 if(g=='click'){if(s==0)ctone(bt==0?1400:1000,t,.03,'square',.1,RGN);return}
 if(ts.d==8){if(s%6==0)hit(t,.05,s==0?.3:.18,8000);if(s==0&&ev)kick(t,.9);if(s==0&&od)snare(t,.8);if(g=='funk'&&s==12&&R()<.4)snare(t,.15);return}
 if(g=='rock'){if(s%6==0)hit(t,.05,s==0?.32:.22,8000);if(s==0&&ev)kick(t,.95);if(n>=4&&bt==2&&s==6)kick(t,.6);if(s==0&&od)snare(t,.85)}
 else if(g=='funk'){if(s%3==0)hit(t,.04,s==0?.28:s==6?.2:.12,8000);if(s==0&&ev)kick(t,.95);if(od&&s==9&&bt<n-1)kick(t,.55);if(s==0&&od)snare(t,.9);if(ev&&(s==3||s==9)&&R()<.35)snare(t,.14)}
 else if(g=='shuf'){if(s==0||s==8)hit(t,.05,s==0?.3:.2,8000);if(s==0&&ev)kick(t,.9);if(bt==n-1&&s==8&&R()<.4)kick(t,.5);if(s==0&&od)snare(t,.8)}
 else if(g=='bossa'){if(s%6==0)hit(t,.04,.15,8000);if((ev&&s==0)||(od&&s==6))kick(t,ev?.75:.5);const e8=(bt*12+s)/6;if(s%6==0&&n==4&&(bar%2==0?[0,3,6]:[2,5]).includes(e8))rim(t,1);if(n!=4&&s==0&&od)rim(t,1)}
 else if(g=='ballad'){if(s%6==0)hit(t,.04,s==0?.17:.1,8000);if(s==0&&bt==0)kick(t,.8);if(bt==2&&s==6)kick(t,.5);if(s==0&&od)snare(t,.55);if(s==0&&bt==0&&bar%4==0)hit(t,.9,.14,5000)}
 else if(g=='swing'){if(s==0)hit(t,.14,.26,7000);if(s==8&&od)hit(t,.08,.16,7000);if(s==0&&od)chick(t,.55);if(s==0)kick(t,.16)}}
function rhStop(){rOn=false;if(rT&&rT.on)rT.stop();rT=null;if(RGN){const g=RGN;RGN=null;try{g.gain.setValueAtTime(0,ac().currentTime);setTimeout(()=>{try{g.disconnect()}catch(e){}},400)}catch(e){}}
 if(rKit!=null){INST.dr=rKit;rKit=null}$$('#rscore .cur').forEach(e=>e.classList.remove('cur'));$('#rhplay').textContent='▶ 정답 듣기';$('#rhgo').textContent='▶ 따라 치기';$('#sgst').textContent=''}
function rhPlay(snd){if(rOn){rhStop();return}if(!RHY)rhNew();const c=ac();rOn=true;RGN=c.createGain();RGN.gain.value=1;RGN.connect(D('iv'));
 (snd?$('#rhplay'):$('#rhgo')).textContent='■ 정지';
 const g=$('#rgv').value;if(RKIT[g]){rKit=INST.dr;INST.dr=RKIT[g]}
 let M=RHY,ts=M.ts,B=ts.bt,barT=ts.beats*B,map=null,lastLi=-1;const cin=barT;let st0=cin;
 const build=()=>{const swg=(g=='swing'||g=='shuf')&&ts.d==4;map=new Map();M.bars.forEach((ev,bi)=>ev.forEach(e=>{let k=bi*barT+e.st;if(swg&&!e.tri&&e.st%12==6)k+=2;if(!map.has(k))map.set(k,e)}))};build();
 rT=Transport(sgBpm,(b,t)=>{if(!rOn)return;
  if(b<cin){if(b%B==0){ctone(b==0?1400:1000,t,.03,'square',.12,RGN);const n=b/B+1;later(t,()=>{if(rOn)$('#sgst').textContent='카운트 인 '+n})}return}
  let p=b-st0;
  if(p>=M.bars.length*barT){const mode=$('#rend').value;if(mode=='s'){rT.stop();later(t,()=>{if(rOn)rhStop()});return}
   if(mode=='n'){RHY=genRhythm(+$('#sgl').value,Math.min(16,+$('#sgb').value),$('#rts').value);M=RHY;ts=M.ts;B=ts.bt;barT=ts.beats*B;build();const M2=M;later(t,()=>{if(rOn){drawScore(M2,$('#rscore'));rhMeta()}})}
   st0=b;p=0}
  const bar=Math.floor(p/barT),tb=p%barT;
  if($('#rdr').checked)rhDrum(g,ts,tb,bar,t);else if(tb%B==0)ctone(tb==0?1400:1000,t,.03,'square',.09,RGN);
  const e=map.get(p);
  if(e){if(snd&&!e.rest&&!e.tieFrom)rhSnd(t);later(t,()=>{if(!rOn)return;$$('#rscore .cur').forEach(x=>x.classList.remove('cur'));const h=$(`#rscore [data-k="${e.k}"]`);if(h){h.classList.add('cur');if(e.li!==lastLi){lastLi=e.li;try{h.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}}}$('#sgst').textContent=(e.bar+1)+' / '+M.bars.length+'마디'})}
 },()=>B);rT.start()}
$('#rhplay').onclick=()=>rhPlay(true);$('#rhgo').onclick=()=>rhPlay(false);
$('#rts').onchange=rhNew;$('#rgv').onchange=()=>{rhMeta();if(rOn){rhStop()}};
/* --- 초견 화면 연결 --- */
$('#sgm').onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.m;$$('#sgm button').forEach(x=>x.classList.toggle('on',x==b));$('#scp').hidden=m!='c';$('#smp').hidden=m!='m';$('#srp').hidden=m!='r';if(sgOn)sgStop();if(mOn)melStop();if(rOn)rhStop();if(m=='m')melNew();if(m=='r')rhNew()};
const sgRe=()=>{if(!$('#srp').hidden)rhNew();else if($('#smp').hidden)sgNew();else melNew()};
$('#sgnew').onclick=sgRe;
['#sgl','#sgb'].forEach(q=>$(q).onchange=sgRe);
$('#sgts').onchange=melNew;
$('#sgnm').onchange=()=>drawScore();
$('#sgk').onchange=()=>{if($('#sgk').value=='b')$('#sgg').value='ballad';sgNew()};
$('#sgcgo').onclick=()=>{if(sgOn){sgStop();return}ac();sgOff=0;sgOn=true;SGT.start(.1);$('#sgcgo').textContent='■ 정지'};
$$('#sgx button').forEach(b=>b.classList.toggle('on',+b.dataset.x==SGX));
$('#sgx').onclick=e=>{const b=e.target.closest('button');if(!b)return;SGX=+b.dataset.x;try{LS.setItem('sgx',SGX)}catch(x){}$$('#sgx button').forEach(x=>x.classList.toggle('on',x==b));
 if(SGC){if(SGX&&!SGC.sxGen)sxAdd(SGC,+$('#sgl').value);SGC.sx=!!SGX;sgRender()}$('#sgci').textContent=SGX?'섹션(STOP · HITS · PUSH…)은 마디 아래 리듬대로 밴드와 같이 쳐요':'코드를 누르면 구성음과 소리를 확인할 수 있어요'};
$('#sgbt').onchange=sgRender;
$('#sgchart').onclick=e=>{const d=e.target.closest('.chd');if(!d||!SGC)return;const c=SGC.bars[+d.parentNode.dataset.i].ev[+d.dataset.j].c;$('#sgci').innerHTML=`<b>${sgName(c)}</b> · ${cNotes(c).join(' · ')}`;cPlay(c,ac().currentTime+.03,1.6)};
$('#sgmplay').onclick=()=>{if(mOn&&$('#sgmplay').textContent.startsWith('■')){melStop();return}if(mOn)melStop();melPlay(true)};
$('#sgmgo').onclick=()=>{if(mOn&&$('#sgmgo').textContent.startsWith('■')){melStop();return}if(mOn)melStop();melPlay(false)};
let sgRz=0;window.addEventListener('resize',()=>{clearTimeout(sgRz);sgRz=setTimeout(()=>{if(!$('#smp').hidden&&!mOn)drawScore();if(!$('#srp').hidden&&!rOn&&RHY)drawScore(RHY,$('#rscore'));if($('#smp').hidden&&!sgOn&&SGC)$('#sgchart').classList.toggle('sxon',!!SGC.sx),$('#sgchart').innerHTML=sgChartHTML(SGC)},200)});
sgNew();

/* 파일 저장 (Claude 안에서는 downloads 기능으로) */
let DLS=null;(async()=>{try{const c=window.claude;if(c&&c.use)DLS=await c.use('downloads')}catch(e){}})();

$('#snd').onclick=()=>{const c=ac();tone(440,c.currentTime+.05,.5,'sine',.6);$('#snd').title=c.state};
/* ===== 청음: 멜로디 · 리듬 ===== */
const EAR={on:false,iv:null,q:[],end:0,g:null,mode:'m',m:null,inp:[],given:0,done:false,r:null,opts:[],pick:-1,st:{m:[0,0],r:[0,0]}};
try{const v=JSON.parse(LS.getItem('earStat')||'null');if(v&&Array.isArray(v.m)&&Array.isArray(v.r))EAR.st=v}catch(e){}
const earSave=()=>{try{LS.setItem('earStat',JSON.stringify(EAR.st))}catch(e){}};
const earStatTxt=k=>{const[a,n]=EAR.st[k];if(!n)return '아직 푼 문제 없음';const rb=k=='r'&&EAR.st.rb&&EAR.st.rb[1]?` · 마디 ${Math.round(EAR.st.rb[0]/EAR.st.rb[1]*100)}%`:'';return `맞힘 ${a} / ${n}`+(rb||` · ${Math.round(a/n*100)}%`)};
function earBtns(){$('#emPlay').textContent=EAR.on&&EAR.what=='m'?'■ 정지':'▶ 문제 듣기';$('#emChord').textContent=EAR.on&&EAR.what=='c'?'■ 정지':'기준 화음';
 $$('#erOpts .eopt').forEach((x,i)=>x.classList.toggle('play',EAR.on&&EAR.what=='o'+i));$('#erBarPlay').textContent=EAR.on&&EAR.what=='b'?'■ 정지':'▶ 이 마디만';$('#erPlay').textContent=EAR.on&&EAR.what=='r'?'■ 정지':'▶ 전체 듣기'}
function earStop(){EAR.on=false;clearInterval(EAR.iv);EAR.iv=null;EAR.q=[];if(EAR.g){const g=EAR.g;EAR.g=null;try{g.gain.setValueAtTime(0,ac().currentTime);setTimeout(()=>{try{g.disconnect()}catch(e){}},400)}catch(e){}}earBtns()}
/* 짧게 미리 예약하면서 재생해요 (정지 버튼이 바로 먹게) */
function earRun(what,evs,len){earStop();const c=ac();EAR.on=true;EAR.what=what;EAR.g=c.createGain();EAR.g.gain.value=1;EAR.g.connect(D('iv'));
 const t0=c.currentTime+.15;EAR.q=evs.map(e=>({t:t0+e.t,f:e.f})).sort((a,b)=>a.t-b.t);EAR.end=t0+len;
 EAR.iv=setInterval(()=>{const now=c.currentTime;while(EAR.q.length&&EAR.q[0].t<now+.2){const e=EAR.q.shift();try{e.f(e.t)}catch(x){}}if(!EAR.q.length&&now>EAR.end)earStop()},25);earBtns()}
const earNote=(m,t,d)=>{if(EAR.g)piano(m,t,Math.max(.25,d),.62)};
const earClick=(t,acc)=>{if(EAR.g)ctone(acc?1400:1000,t,.03,'square',.11,EAR.g)};
const earBlock=t=>{if(EAR.g){tone(1480,t,.08,'triangle',.42,EAR.g);tone(740,t,.05,'sine',.3,EAR.g)}};
/* --- 멜로디 청음 --- */
const emNotes=M=>M.bars.flat().filter(e=>!e.rest&&!e.tieFrom);
const emName=(pc,K)=>((K&&K.n<0)?FLT:SH)[((pc%12)+12)%12].replace('#','♯').replace(/^([A-G])b$/,'$1♭');
function emNew(){earStop();const Lv=+$('#emLv').value,nb=+$('#emNb').value,ts=$('#emTs').value;let M,k=0;do{M=genMelody(Lv,nb,ts)}while(++k<30&&(emNotes(M).length<3||emNotes(M).length>(nb==1?7:12)));
 M.ear=true;M.noTab=true;M.names=true;M.perLine=nb;EAR.m=M;EAR.done=false;const N0=emNotes(M);EAR.given=$('#emFirst').checked?1:0;EAR.inp=EAR.given?[N0[0].midi%12]:[];
 $('#emRes').textContent='';$('#emScore').hidden=true;$('#emScore').innerHTML='';$('#emAnsRow').hidden=true;emDraw()}
function emDraw(){const M=EAR.m;if(!M)return;const K=M.K,N0=emNotes(M);
 $('#emKey').textContent=`${K.name} ${K.minor?'단조':'장조'} · ${M.tsN} · ${N0.length}음`;$('#emStat').textContent=earStatTxt('m');
 $('#emSlots').innerHTML=N0.map((e,i)=>{const v=EAR.inp[i],ok=EAR.done&&v!=null&&v==e.midi%12,bad=EAR.done&&!ok;return `<span class="eslot${i<EAR.given?' given':''}${ok?' ok':''}${bad?' bad':''}${!EAR.done&&i==EAR.inp.length?' cur':''}">${v!=null?emName(v,K):''}</span>`}).join('');
 const ar=$('#emAnsRow');if(EAR.done){ar.hidden=false;ar.innerHTML=N0.map(e=>`<span>${emName(e.midi%12,K)}</span>`).join('')}else ar.hidden=true;
 $('#emCheck').disabled=EAR.done||EAR.inp.length<N0.length;$('#emDel').disabled=EAR.done||EAR.inp.length<=EAR.given;$('#emGive').disabled=EAR.done}
function emPlay(onlyChord){if(EAR.on&&EAR.what==(onlyChord?'c':'m')){earStop();return}const M=EAR.m;if(!M)return;try{ac()}catch(e){}
 const ts=M.ts,bpm=Math.max(40,Math.min(160,+$('#emBpm').value||80)),tick=(60/bpm)/(ts.d==8?18:12),beatS=ts.bt*tick,barT=ts.beats*ts.bt,K=M.K,ev=[];
 const tp=K.tpc,root=48+tp,ch=[root,root+(K.minor?3:4),root+7];ch.forEach(m=>ev.push({t:0,f:t=>earNote(m,t,1.4)}));
 if(onlyChord){earRun('c',ev,1.6);return}
 let t=1.7;if($('#emCi').checked){for(let b=0;b<ts.beats;b++)ev.push({t:t+b*beatS,f:(x=>tt=>earClick(tt,x==0))(b)});t+=ts.beats*beatS}
 const all=M.bars.flat();all.forEach((e,i)=>{if(e.rest||e.tieFrom)return;let d=e.dur;for(let j=i;all[j]&&all[j].tie&&all[j+1];j++)d+=all[j+1].dur;const st=t+(e.bar*barT+e.st)*tick;ev.push({t:st,f:tt=>earNote(e.midi,tt,d*tick*.95)})});
 earRun('m',ev,t+M.bars.length*barT*tick+.6)}
function emCheck(give){const M=EAR.m;if(!M||EAR.done)return;const N0=emNotes(M);EAR.done=true;earStop();
 const right=N0.filter((e,i)=>EAR.inp[i]==e.midi%12).length,all=right==N0.length&&!give;EAR.st.m[1]++;if(all)EAR.st.m[0]++;earSave();
 $('#emRes').textContent=give?'정답을 확인해 보세요. 악보를 보며 한 번 더 들어 보면 좋아요.':all?'모두 맞았어요! 👏':`${N0.length}음 중 ${right}음 맞았어요. 빨간 칸 아래가 정답이에요.`;
 $('#emRes').className='eres '+(all?'ok':'bad');$('#emScore').hidden=false;emDraw();drawScore(M,$('#emScore'))}
/* 한 옥타브 건반 (누르면 소리 + 입력) */
(function(){const W=[0,2,4,5,7,9,11],Bk=[[1,1],[3,2],[6,4],[8,5],[10,6]],SO=['도','레','미','파','솔','라','시'];
 $('#emKb').innerHTML=W.map((pc,i)=>`<button class="ew" data-pc="${pc}" type="button"><small>${SO[i]}</small><b>${'CDEFGAB'[i]}</b></button>`).join('')+Bk.map(([pc,pos])=>`<button class="eb" data-pc="${pc}" type="button" style="left:calc(${pos}*100%/7 - 6.2%)"><b>${SH[pc].replace('#','♯')}</b></button>`).join('')})();
$('#emKb').addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-pc]');if(!b)return;e.preventDefault();const pc=+b.dataset.pc;try{const c=ac();piano(60+pc,c.currentTime+.01,.7,.6)}catch(x){}
 b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),160);const M=EAR.m;if(!M||EAR.done)return;if(EAR.inp.length<emNotes(M).length){EAR.inp.push(pc);emDraw()}});
$('#emKb').addEventListener('click',e=>{if(e.detail!==0)return;const b=e.target.closest('button[data-pc]');if(!b)return;b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))});
$('#emDel').onclick=()=>{if(EAR.done||EAR.inp.length<=EAR.given)return;EAR.inp.pop();emDraw()};
$('#emCheck').onclick=()=>emCheck(false);$('#emGive').onclick=()=>emCheck(true);$('#emNext').onclick=emNew;
$('#emPlay').onclick=()=>emPlay(false);$('#emChord').onclick=()=>emPlay(true);
['#emLv','#emNb','#emTs'].forEach(q=>$(q).onchange=emNew);$('#emFirst').onchange=()=>{if(!EAR.done&&EAR.m){const N0=emNotes(EAR.m);EAR.given=$('#emFirst').checked?1:0;if(EAR.given&&!EAR.inp.length)EAR.inp=[N0[0].midi%12];emDraw()}};
/* --- 리듬 청음: 마디마다 고르기 (1~16마디) --- */
const erOn=M=>{const o=[];M.bars.forEach((b,bi)=>b.forEach(e=>{if(!e.rest&&!e.tieFrom)o.push(bi*1000+e.st)}));return o};
const erKey=ev=>ev.filter(e=>!e.rest&&!e.tieFrom).map(e=>e.st).join(',');
/* 마디를 넘어가는 붙임줄은 끊어요 (마디마다 따로 고를 수 있게) */
function erCut(M){M.bars.forEach((ev,bi)=>{const l=ev[ev.length-1],nx=M.bars[bi+1];if(l&&l.tie){l.tie=false;if(nx&&nx[0])nx[0].tieFrom=false}});if(M.bars[0]&&M.bars[0][0])M.bars[0][0].tieFrom=false;return M}
const erBarM=(A,ev)=>({Lv:A.Lv,K:A.K,tsN:A.tsN,ts:A.ts,nb:1,rhythm:true,ear:true,perLine:1,bars:[ev.map(e=>Object.assign({},e,{bar:0}))]});
function erPool(Lv,tsN,n){const P=[];for(let k=0;k<n;k++){const B=erCut(genRhythm(Lv,4,tsN));B.bars.forEach((ev,i)=>{if(i>0||Math.random()<.35)P.push(ev)})}return P}
function erOptsFor(A,ev,pool){const ka=erKey(ev),sa=new Set(ka?ka.split(','):[]),seen=new Set([ka]),C=[];
 pool.forEach(e2=>{const k=erKey(e2);if(seen.has(k))return;seen.add(k);const sb=k?k.split(','):[];let x=0;sb.forEach(v=>{if(sa.has(v))x++});C.push([x/((sa.size+sb.length-x)||1)+Math.random()*.1,e2])});
 C.sort((a,b)=>b[0]-a[0]);const o=[ev,...C.slice(0,3).map(c=>c[1])].map(e=>erBarM(A,e)),ans=o[0];
 for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return{o,ans}}
function erNew(){earStop();const Lv=+$('#erLv').value,nb=+$('#erNb').value,tsS=$('#erTs').value,A=erCut(genRhythm(Lv,nb,tsS)),pool=erPool(Lv,A.tsN,Math.min(60,14+nb*3));A.ear=true;
 EAR.r=A;EAR.rb=A.bars.map(ev=>{const x=erOptsFor(A,ev,pool);return{o:x.o,ans:x.ans,pick:-1}});EAR.rsel=0;EAR.rdone=false;$('#erRes').textContent='';$('#erRes').className='eres';erDraw()}
function erDraw(){$('#erStat').textContent=earStatTxt('r');if(!EAR.rb)return;const vis=!$('#erp').hidden,R=EAR.rb,i=EAR.rsel,cur=R[i];
 $('#erPickH').textContent=`${i+1}마디${R.length>1?' / '+R.length:''} · ${EAR.rdone?'보기를 눌러 소리를 비교해 보세요':'들은 리듬을 골라요'}`;
 const po=$('#erOpts');po.innerHTML=cur.o.map((M,j)=>{const isA=M===cur.ans,ok=EAR.rdone&&isA,bad=EAR.rdone&&cur.pick==j&&!isA,on=!EAR.rdone&&cur.pick==j;return `<button class="eopt${ok?' ok':''}${bad?' bad':''}${on?' sel':''}" data-j="${j}" type="button"><span class="eol">${'ABCD'[j]}${EAR.rdone?' <i>▶ 들어보기</i>':''}</span><div class="score"></div></button>`}).join('');
 if(vis)po.querySelectorAll('.eopt').forEach((b,j)=>drawScore(cur.o[j],b.querySelector('.score')));
 const sh=$('#erSheet');sh.innerHTML=R.map((x,k)=>{const ok=EAR.rdone&&x.pick>=0&&x.o[x.pick]===x.ans,bad=EAR.rdone&&!ok;return `<button class="ebar${k==i?' cur':''}${ok?' ok':''}${bad?' bad':''}${x.pick<0?' empty':''}" data-k="${k}" type="button" aria-label="${k+1}마디"><span>${k+1}</span><div class="score"></div></button>`}).join('');
 if(vis)sh.querySelectorAll('.ebar').forEach((b,k)=>{const x=R[k],el=b.querySelector('.score');if(x.pick>=0)drawScore(x.o[x.pick],el);else el.innerHTML='<i>?</i>'});
 const filled=R.filter(x=>x.pick>=0).length;$('#erCheck').disabled=EAR.rdone||filled<R.length;$('#erGive').disabled=EAR.rdone;$('#erFill').textContent=EAR.rdone?'':`${filled} / ${R.length}마디 골랐어요`}
function erPlay(M,what){if(EAR.on&&EAR.what==what){earStop();return}if(!M)return;try{ac()}catch(e){}const ts=M.ts,bpm=Math.max(40,Math.min(160,+$('#erBpm').value||80)),tick=(60/bpm)/(ts.d==8?18:12),beatS=ts.bt*tick,barT=ts.beats*ts.bt,ev=[],beat=$('#erBeat').checked;
 for(let b=0;b<ts.beats;b++)ev.push({t:b*beatS,f:(x=>tt=>earClick(tt,x==0))(b)});const t=ts.beats*beatS;
 if(beat)for(let bar=0;bar<M.bars.length;bar++)for(let b=0;b<ts.beats;b++)ev.push({t:t+(bar*barT+b*ts.bt)*tick,f:(x=>tt=>{if(EAR.g)ctone(x?1250:950,tt,.025,'square',.05,EAR.g)})(b==0)});
 erOn(M).forEach(v=>ev.push({t:t+(Math.floor(v/1000)*barT+v%1000)*tick,f:earBlock}));earRun(what,ev,t+M.bars.length*barT*tick+.4)}
function erCheck(give){if(!EAR.rb||EAR.rdone)return;earStop();EAR.rdone=true;const R=EAR.rb,n=R.filter(x=>x.pick>=0&&x.o[x.pick]===x.ans).length,all=n==R.length&&!give;
 EAR.st.r[1]++;if(all)EAR.st.r[0]++;if(!EAR.st.rb)EAR.st.rb=[0,0];if(!give){EAR.st.rb[0]+=n;EAR.st.rb[1]+=R.length}earSave();
 const w=R.findIndex(x=>!(x.pick>=0&&x.o[x.pick]===x.ans));EAR.rsel=w>=0?w:0;
 $('#erRes').textContent=give?'정답을 확인해 보세요. 마디를 누르면 그 마디의 보기를 비교할 수 있어요.':all?`${R.length}마디 모두 맞았어요! 👏`:`${R.length}마디 중 ${n}마디 맞았어요. 빨간 마디를 눌러 정답과 비교해 보세요.`;
 $('#erRes').className='eres '+(all?'ok':'bad');if(give)R.forEach(x=>{if(x.pick<0)x.pick=x.o.indexOf(x.ans)});erDraw()}
$('#erPlay').onclick=()=>erPlay(EAR.r,'r');
$('#erBarPlay').onclick=()=>{if(!EAR.r)return;erPlay(erBarM(EAR.r,EAR.r.bars[EAR.rsel]),'b')};
$('#erNext').onclick=erNew;$('#erCheck').onclick=()=>erCheck(false);$('#erGive').onclick=()=>erCheck(true);
['#erLv','#erNb','#erTs'].forEach(q=>$(q).onchange=erNew);
$('#erOpts').onclick=e=>{const b=e.target.closest('.eopt');if(!b||!EAR.rb)return;const j=+b.dataset.j,R=EAR.rb,cur=R[EAR.rsel];
 if(EAR.rdone){erPlay(cur.o[j],'o'+j);return}
 cur.pick=j;let nx=-1;for(let k=1;k<=R.length;k++){const q=(EAR.rsel+k)%R.length;if(R[q].pick<0){nx=q;break}}if(nx>=0)EAR.rsel=nx;erDraw()};
$('#erSheet').onclick=e=>{const b=e.target.closest('.ebar');if(!b||!EAR.rb)return;EAR.rsel=+b.dataset.k;erDraw();const pk=$('.epick');if(pk){const r=pk.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)try{pk.scrollIntoView({behavior:'smooth',block:'start'})}catch(x){pk.scrollIntoView()}}};
/* --- 모드 전환 --- */
function earMode(m){EAR.mode=m;$$('#erm button').forEach(b=>b.classList.toggle('on',b.dataset.m==m));earStop();$('#emp').hidden=m!='m';$('#erp').hidden=m!='r';try{LS.setItem('earMode',m)}catch(e){}if(m=='r'){if(!EAR.r)erNew();else erDraw()}else if(!EAR.m)emNew();else emDraw()}
$('#erm').onclick=e=>{const b=e.target.closest('button');if(b)earMode(b.dataset.m)};
function earShow(){let m='m';try{m=LS.getItem('earMode')=='r'?'r':'m'}catch(e){}earMode(m);if(EAR.m&&!$('#emScore').hidden)drawScore(EAR.m,$('#emScore'))}

/* 기초: 음이름 · 음표 · 박자 */
const BXW=[['도','C','다',60],['레','D','라',62],['미','E','마',64],['파','F','바',65],['솔','G','사',67],['라','A','가',69],['시','B','나',71],['도','C','다',72]],BXB=[[0,61,'C♯','D♭'],[1,63,'D♯','E♭'],[3,66,'F♯','G♭'],[4,68,'G♯','A♭'],[5,70,'A♯','B♭']];
function bxPiano(){const KW=44,top=62,H=150;let g='';
 for(let i=0;i<7;i++){const hf=i==2||i==6,x1=i*KW+KW/2,x2=x1+KW,ym=top-8;g+=`<path d="M${x1+5} ${ym}Q${(x1+x2)/2} ${ym-26} ${x2-5} ${ym}" fill="none" class="${hf?'arh':'arw'}"/><text x="${(x1+x2)/2}" y="${ym-21}" text-anchor="middle" class="${hf?'alh':'alw'}">${hf?'반':'온'}</text>`}
 BXW.forEach(([so,en,ko,m],i)=>{g+=`<g class="bxk" data-m="${m}"><rect x="${i*KW+1}" y="${top}" width="${KW-2}" height="${H}" rx="5" class="wk"/><text x="${i*KW+KW/2}" y="${top+H-30}" text-anchor="middle" class="wl">${so}</text><text x="${i*KW+KW/2}" y="${top+H-12}" text-anchor="middle" class="wl2">${en}</text></g>`});
 BXB.forEach(([i,m,a,b])=>{const x=(i+1)*KW-14;g+=`<g class="bxk bk" data-m="${m}"><rect x="${x}" y="${top}" width="28" height="94" rx="3" class="bkr"/><text x="${x+14}" y="${top+66}" text-anchor="middle" class="bl">${a}</text><text x="${x+14}" y="${top+80}" text-anchor="middle" class="bl">${b}</text></g>`});
 return `<svg viewBox="0 0 ${KW*8} ${top+H+4}" class="bxsvg">${g}</svg>`}
function nIcon(d,rest){const S=6,W=44,sy=10,x=19;let g='';for(let i=0;i<5;i++)g+=`<line x1="2" x2="${W-2}" y1="${sy+i*S}" y2="${sy+i*S}" stroke="var(--bd)" stroke-width="1"/>`;
 if(rest)g+=restG({x,dur:d},sy,S);
 else{const y=sy+2.5*S,ho=d>=24,base=dotted(d)?d/1.5:d;g+=`<ellipse cx="${x}" cy="${y}" rx="${S*.64}" ry="${S*.46}" transform="rotate(-20 ${x} ${y})" ${ho?`fill="none" stroke="var(--fg)" stroke-width="${S*.2}"`:'fill="var(--fg)"'}/>`;
  if(base<48){const sx=x+.6*S,ey=y-3.5*S;g+=`<line x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}" stroke="var(--fg)" stroke-width="1.2"/>`+flagG(sx,ey,flagsOf(base),true,S)}
  if(dotted(d))g+=`<circle cx="${x+1.3*S}" cy="${y-S*.15}" r="${S*.19}" fill="var(--fg)"/>`}
 return `<svg viewBox="0 0 ${W} 40" class="nic">${g}</svg>`}
function noteTree(){const W=344,L=86,BW=W-L-6,RH=38,rows=[[1,48,'온음표 1개'],[2,24,'2분음표 2개'],[4,12,'4분음표 4개'],[8,6,'8분음표 8개'],[16,3,'16분음표 16개']],S=5;let g='';
 for(let b=0;b<=4;b++){const x=L+BW*b/4;g+=`<line x1="${x}" x2="${x}" y1="4" y2="${rows.length*RH+4}" stroke="var(--bd)" stroke-dasharray="${b%4?'2 3':'0'}"/>`;if(b<4)g+=`<text x="${x+BW/8}" y="${rows.length*RH+18}" text-anchor="middle" font-size="11" fill="var(--mut)">${b+1}박</text>`}
 rows.forEach(([n,d,lab],ri)=>{const y=ri*RH+RH-10,xs=Array.from({length:n},(_,i)=>L+BW*(i+.5)/n-2);g+=`<text x="0" y="${y-4}" font-size="12" fill="var(--fg2)">${lab}</text>`;
  xs.forEach(x=>{const ho=d>=24;g+=`<ellipse cx="${x}" cy="${y}" rx="${S*.64}" ry="${S*.46}" transform="rotate(-20 ${x} ${y})" ${ho?`fill="none" stroke="var(--fg)" stroke-width="${S*.2}"`:'fill="var(--fg)"'}/>`;if(d<48)g+=`<line x1="${x+.6*S}" x2="${x+.6*S}" y1="${y}" y2="${y-3.6*S}" stroke="var(--fg)" stroke-width="1.1"/>`});
  if(d<=6){const gp=d==6?2:4;for(let i=0;i<n;i+=gp){const a=xs[i]+.6*S,b=xs[i+gp-1]+.6*S,ty=y-3.6*S;g+=`<rect x="${a-.5}" y="${ty}" width="${b-a+1.1}" height="${.55*S}" fill="var(--fg)"/>`;if(d==3)g+=`<rect x="${a-.5}" y="${ty+.95*S}" width="${b-a+1.1}" height="${.55*S}" fill="var(--fg)"/>`}}});
 return `<svg viewBox="0 0 ${W} ${rows.length*RH+24}" class="bxsvg">${g}</svg>`}
const BXV=[['온음표','온쉼표',48,'4박'],['2분음표','2분쉼표',24,'2박'],['4분음표','4분쉼표',12,'1박'],['8분음표','8분쉼표',6,'½박'],['16분음표','16분쉼표',3,'¼박']];
const BXD=[['점2분음표',36,24,12,'2 + 1 = 3박'],['점4분음표',18,12,6,'1 + ½ = 1½박'],['점8분음표',9,6,3,'½ + ¼ = ¾박']];
const BXT=[[4,4,'4분음표 4개','강 · 약 · 중강 · 약',[2,0,1,0],.6,'C'],[3,4,'4분음표 3개','강 · 약 · 약 (왈츠)',[2,0,0],.6,''],[2,4,'4분음표 2개','강 · 약 (행진곡)',[2,0],.6,''],[2,2,'2분음표 2개','강 · 약 (알라 브레베)',[2,0],.8,'₵'],[6,8,'8분음표 6개 = 점4분 2박','강 약 약 · 중강 약 약',[2,0,0,1,0,0],.24,''],[12,8,'8분음표 12개 = 점4분 4박','셋씩 묶어 4박 (셔플·발라드)',[2,0,0,1,0,0,1,0,0,1,0,0],.2,'']];
function bxDraw(){
 $('#bxn').innerHTML=[['계이름',0],['영어',1],['한국 음이름',2]].map(([h,j])=>`<div class="bxr"><span class="bxl">${h}</span>${BXW.map(w=>`<span${j==0?' class="b"':''}>${w[j]}</span>`).join('')}</div>`).join('');
 $('#bxp').innerHTML=bxPiano();
 $('#bxv').innerHTML='<div class="bxrow bxhd"><span>이름</span><span>음표</span><span>쉼표</span><span>길이</span></div>'+BXV.map(([a,b,d,l])=>`<div class="bxrow"><span>${a}<small>${b}</small></span><span>${nIcon(d)}</span><span>${nIcon(d,1)}</span><span class="bxb">${l}</span></div>`).join('');
 $('#bxtree').innerHTML=noteTree();
 $('#bxd').innerHTML=BXD.map(([a,d,b1,b2,l])=>`<div class="bxrow bxdot"><span>${a}</span><span class="bxeq">${nIcon(d)}<i>=</i>${nIcon(b1)}<i>+</i>${nIcon(b2)}</span><span class="bxb">${l}</span></div>`).join('');
 $('#bxts').innerHTML=BXT.map(([n,d,m,c,acc,iv,sym],i)=>`<div class="bxrow bxtsr" data-i="${i}"><span class="bxtsi">${tsSVG(n,d)}${sym?`<b>${sym}</b>`:''}</span><span>${m}<small>${c}</small></span><button class="bxplay" data-i="${i}" aria-label="${n}/${d} 들어보기">▶</button></div>`).join('')}
let bxT=[];
function bxKey(m,t,on){const c=ac();piano(m,t,1.1,.12);const el=document.querySelector(`#bxp .bxk[data-m="${m}"]`);if(el)bxT.push(setTimeout(()=>{el.classList.add('on');bxT.push(setTimeout(()=>el.classList.remove('on'),on||320))},Math.max(0,(t-c.currentTime)*1000)))}
$('#bxp').onclick=e=>{const k=e.target.closest('.bxk');if(!k)return;bxKey(+k.dataset.m,ac().currentTime+.02)};
$('#bxpl').onclick=()=>{const c=ac();bxT.forEach(clearTimeout);bxT=[];const t0=c.currentTime+.05;BXW.forEach((w,i)=>bxKey(w[3],t0+i*.42,380))};
$('#bxbk').onchange=()=>$('#bxp').classList.toggle('nobl',!$('#bxbk').checked);
$('#bxts').onclick=e=>{const b=e.target.closest('.bxplay');if(!b)return;const T=BXT[+b.dataset.i],c=ac(),t0=c.currentTime+.08,acc=T[4],iv=T[5],row=b.closest('.bxrow');
 for(let r=0;r<2;r++)acc.forEach((a,j)=>{const t=t0+(r*acc.length+j)*iv;tone(a==2?1500:a==1?1200:950,t,.05,'square',a==2?.26:a==1?.19:.12)});
 row.classList.add('on');setTimeout(()=>row.classList.remove('on'),(2*acc.length*iv)*1000+200)};
bxDraw();
