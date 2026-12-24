/* ===== 3D 건반과 손 =====
   단위는 cm. 건반 앞 끝이 z=0, 안쪽이 -z, 위가 +y.
   손은 오른손 하나로 계산하고 왼손은 좌우로 뒤집어요. 손가락마다 역운동학(IK)으로 손끝이 건반에 닿게 관절을 구해요. */
const P3=(()=>{
const T3=window.THREE;if(T3&&T3.ColorManagement)T3.ColorManagement.legacyMode=false;
const WW=2.35,KL=15,BF=-5,PAD=.72;
const isBk=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
const LO=21,HI=108,KX={};{let w=0;for(let m=LO;m<=HI;m++){if(isBk(m))KX[m]=w*WW;else{KX[m]=(w+.5)*WW;w++}}const c=KX[60];for(const m in KX)KX[m]-=c}
const COL={rh:0x3f7df0,lh:0xf08a2c},CDK={0x3f7df0:0x1746b8,0xf08a2c:0xb84a08};
const V=(x,y,z)=>new T3.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
let ren,scene,cam,sun,el,ok=false,keys={},hands={},dirty=0,labels=null,rail,W=0,H=0;
let view={az:0,po:.8,di:40,tx:0,tz:-3},goal=null,preset='player',span=12,centerX=0,spt=.05,showHand=true,showNum=true,posture='good',onKey=()=>{};

/* ---- 재질 · 글자 ---- */
const texC={};
function textTex(t,o){const k=t+JSON.stringify(o);if(texC[k])return texC[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 if(o.bg){x.beginPath();x.arc(64,64,58,0,7);x.fillStyle=o.bg;x.fill();if(o.st){x.lineWidth=9;x.strokeStyle=o.st;x.stroke()}}
 x.fillStyle=o.fg;x.font=`700 ${o.s||(t.length>2?46:t.length>1?60:82)}px "IBM Plex Sans KR",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,68);
 const tx=new T3.CanvasTexture(c);tx.encoding=T3.sRGBEncoding;tx.anisotropy=4;return texC[k]=tx}
function envMap(){const s=new T3.Scene(),box=(x,y,z,w,h,d,c,i)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};
 const room=new T3.Mesh(new T3.BoxGeometry(60,40,60),new T3.MeshBasicMaterial({color:0x4a4640,side:T3.BackSide}));s.add(room);
 box(-14,17,-6,16,1,10,0xfff4e0,5);box(16,15,8,8,1,16,0xdfe9ff,3);box(0,4,-28,34,10,1,0xffe9cf,1.3);
 const g=new T3.PMREMGenerator(ren),t=g.fromScene(s,.03).texture;g.dispose();return t}

/* ---- 건반 ---- */
function profile(pts,width){const sh=new T3.Shape();pts.forEach((p,i)=>i?(p.length==4?sh.quadraticCurveTo(p[0],p[1],p[2],p[3]):sh.lineTo(p[0],p[1])):sh.moveTo(p[0],p[1]));
 const b=.06,g=new T3.ExtrudeGeometry(sh,{depth:width-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:5});
 g.translate(0,0,-(width-b*2)/2);g.rotateY(Math.PI/2);return g}/* 도형의 x축이 -z(안쪽)가 돼요 */
function mkKeys(){const wg=profile([[-KL,-2],[-KL,0],[-.35,0],[0,0,0,-.35],[0,-2]].map(p=>p.length==4?[-p[0]+0,p[1],-p[2],p[3]]:[-p[0],p[1]]),WW-.09);
 const bg=profile([[KL-.4,-.6],[KL-.4,1.15],[-BF+.75,1.15],[-BF+.1,1.1,-BF,.45],[-BF-.05,-.6]],1.22);
 for(let m=LO;m<=HI;m++){const bk=isBk(m),pv=new T3.Group();pv.position.set(KX[m],0,-KL);
  const mt=new T3.MeshStandardMaterial(bk?{color:0x17171a,roughness:.32,envMapIntensity:.9}:{color:0xf6f3ea,roughness:.22,envMapIntensity:.55});
  const me=new T3.Mesh(bk?bg:wg,mt);me.position.z=KL;me.castShadow=bk;me.receiveShadow=true;me.userData.m=m;pv.add(me);scene.add(pv);
  keys[m]={m,bk,pv,me,mt,base:mt.color.clone(),d:0,td:0,c:0,tc:0,hue:null,tap:0}}
 const bw=(KX[HI]-KX[LO])+WW,cx=(KX[HI]+KX[LO])/2,add=(w,h,d,x,y,z,o)=>{const q=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshStandardMaterial(o));q.position.set(x,y,z);q.receiveShadow=true;scene.add(q);return q};
 const lac={color:0x0d0d10,roughness:.12,metalness:.1,envMapIntensity:1.1};
 add(bw+30,3,3.4,cx,-2.3,2,lac);add(bw+30,.4,40,cx,-3.2,-8,{color:0x0b0b0d,roughness:.6});
 add(bw,.5,.5,cx,1.0,-KL-.1,{color:0x9c1f33,roughness:.95});
 const fb=add(bw+30,9,.8,cx,5,-KL-1.6,lac);fb.rotation.x=-.16;
 for(const s of[-1,1])add(15,4,18,cx+s*(bw/2+7.6),-.4,-7.2,lac);
 rail=new T3.Group();scene.add(rail);
 for(let m=24;m<=HI;m+=12){const p=new T3.Mesh(new T3.PlaneGeometry(1.5,1.5),new T3.MeshBasicMaterial({map:textTex('C'+(m/12-1),{fg:'#a09a8c',s:52}),transparent:true,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(0,.02,KL-1.05);keys[m].pv.add(p)}}

/* ---- 손 모델 ---- */
const b64=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
let HG=null,REST=null;const NX=.97,NS=1.05;
function handGeo(){const D=window.HAND_DATA,p=b64(D.p,Int16Array),n=b64(D.n,Int8Array),u=b64(D.u,Uint16Array),j=b64(D.j,Uint8Array),w=b64(D.w,Uint8Array),ix=b64(D.i,Uint16Array);
 REST=D.b.map(b=>({n:b[0],p:V(b[1]*NX,b[2]*NS,b[3]*NS),q:new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(V(b[4],b[5],b[6]),V(b[7],b[8],b[9]),V(b[10],b[11],b[12]))).normalize()}));
 let P=[],N=[],U=[],Wt=[];const cnt=p.length/3;
 for(let i=0;i<cnt;i++){P.push(V(p[i*3]/1000*NX,p[i*3+1]/1000*NS,p[i*3+2]/1000*NS));N.push(V(n[i*3],n[i*3+1],n[i*3+2]).normalize());U.push([u[i*2]/65535,u[i*2+1]/65535]);const o={};for(let k=0;k<4;k++)if(w[i*4+k])o[j[i*4+k]]=(o[j[i*4+k]]||0)+w[i*4+k]/255;Wt.push(o)}
 /* 한 번 더 잘게 나눠 윤곽을 둥글게 (Phong tessellation) */
 let I=Array.from(ix);const mid={},mk=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid[k]!=null)return mid[k];
  const m=P[a].clone().add(P[b]).multiplyScalar(.5),pr=(q,i)=>q.clone().sub(N[i].clone().multiplyScalar(q.clone().sub(P[i]).dot(N[i]))),c=pr(m,a).add(pr(m,b)).multiplyScalar(.5);
  P.push(m.lerp(c,.72));N.push(N[a].clone().add(N[b]).normalize());U.push([(U[a][0]+U[b][0])/2,(U[a][1]+U[b][1])/2]);const o={};for(const s of[Wt[a],Wt[b]])for(const q in s)o[q]=(o[q]||0)+s[q]/2;Wt.push(o);return mid[k]=P.length-1};
 const J=[];for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t],I[t+1],I[t+2]],x=mk(a,b),y=mk(b,c),z=mk(c,a);J.push(a,x,z,x,b,y,z,y,c,x,y,z)}
 const nV=P.length,fp=new Float32Array(nV*3),fn=new Float32Array(nV*3),fu=new Float32Array(nV*2),fj=new Uint16Array(nV*4),fw=new Float32Array(nV*4),fc=new Float32Array(nV*3);
 const at=n=>REST.find(r=>r.n==n).p,tips=['thumb-tip','index-finger-tip','middle-finger-tip','ring-finger-tip','pinky-finger-tip'].map(at),kn=REST.filter(r=>/proximal|intermediate/.test(r.n)&&!/thumb-phalanx-prox/.test(r.n)).map(r=>r.p),dj=REST.filter(r=>/distal/.test(r.n)).map(r=>r.p);
 const skin=new T3.Color(0xd99b76),pink=new T3.Color(0xd97f66),dark=new T3.Color(0xb4714f),c=new T3.Color();
 for(let i=0;i<nV;i++){P[i].toArray(fp,i*3);N[i].toArray(fn,i*3);fu[i*2]=U[i][0];fu[i*2+1]=U[i][1];
  const e=Object.entries(Wt[i]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=e.reduce((a,x)=>a+x[1],0);e.forEach(([k,v],q)=>{fj[i*4+q]=+k;fw[i*4+q]=v/s});
  let t=1e9,k=1e9,d=1e9;tips.forEach(q=>t=Math.min(t,q.distanceTo(P[i])));kn.forEach(q=>k=Math.min(k,q.distanceTo(P[i])));dj.forEach(q=>d=Math.min(d,q.distanceTo(P[i])));
  c.copy(skin);if(N[i].y<-.3)c.lerp(pink,.3);c.lerp(pink,.55*smooth(1-(t-.3)/1.5));if(N[i].y>.2){c.lerp(dark,.42*smooth(1-(k-.45)/.75));c.lerp(dark,.3*smooth(1-(d-.4)/.5))}c.toArray(fc,i*3)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(fp,3));g.setAttribute('normal',new T3.BufferAttribute(fn,3));g.setAttribute('uv',new T3.BufferAttribute(fu,2));g.setAttribute('color',new T3.BufferAttribute(fc,3));g.setAttribute('skinIndex',new T3.BufferAttribute(fj,4));g.setAttribute('skinWeight',new T3.BufferAttribute(fw,4));g.setIndex(J);HG=g}
function skinBump(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,512,512);
 for(let i=0;i<9000;i++){const v=100+Math.random()*60|0;x.strokeStyle=`rgba(${v},${v},${v},.35)`;x.lineWidth=.8;const a=Math.random()*512,b=Math.random()*512,t=Math.random()*6.3;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*5,b+Math.sin(t)*5);x.stroke()}
 const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(2,2);return t}
const FN=['thumb','index-finger','middle-finger','ring-finger','pinky-finger'];
let BUMP=null;
function mkHand(h){if(!HG)handGeo();if(!BUMP)BUMP=skinBump();
 const s=h=='rh'?1:-1,root=new T3.Group();root.scale.x=s;scene.add(root);
 const bones=REST.map(r=>{const b=new T3.Bone();b.name=r.n;return b}),bi=n=>REST.findIndex(r=>r.n==n),wr=bones[0];
 const link=(c,p)=>{const C=REST[c],Q=REST[p],iq=Q.q.clone().invert();bones[p].add(bones[c]);bones[c].position.copy(C.p.clone().sub(Q.p).applyQuaternion(iq));bones[c].quaternion.copy(iq.multiply(C.q));bones[c].userData.q0=bones[c].quaternion.clone()};
 const F=[null];
 FN.forEach((f,i)=>{const ch=[bi(f+'-metacarpal'),bi(f+'-phalanx-proximal')];if(i)ch.push(bi(f+'-phalanx-intermediate'));ch.push(bi(f+'-phalanx-distal'),bi(f+'-tip'));link(ch[0],0);for(let k=1;k<ch.length;k++)link(ch[k],ch[k-1]);
  /* 움직이는 세 관절: 엄지는 손바닥뼈부터, 나머지는 손가락 첫 마디부터 */
  const mv=i?ch.slice(1):ch,b0=mv[0];F.push({i:i+1,j:mv.slice(0,3).map(k=>bones[k]),tipB:bones[mv[3]],p0:REST[b0].p.clone(),q0:REST[b0].q.clone(),o:[1,2,3].map(k=>bones[mv[k]].position.clone()),l:[1,2].map(k=>bones[mv[k]].userData.q0.clone()),
   th:i?[0,.55,.75]:[0,.05,.2],rest:i?[0,.55,.8]:[0,.05,.25],lim:i?[[-.5,.5],[-.35,1.45],[.1,1.75]]:[[-1.2,.95],[-.9,.9],[-.2,1.15]],k:i?.62:.75,cur:null})});
 wr.quaternion.identity();root.add(wr);root.updateMatrixWorld(true);
 const inv=REST.map(r=>new T3.Matrix4().compose(r.p,r.q,V(1,1,1)).invert());
 const mat=new T3.MeshPhysicalMaterial({vertexColors:true,roughness:.52,bumpMap:BUMP,bumpScale:.012,sheen:.35,sheenRoughness:.5,sheenColor:new T3.Color(0xff9a7a),envMapIntensity:.55});
 const me=new T3.SkinnedMesh(HG,mat);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;root.add(me);me.bind(new T3.Skeleton(bones,inv),new T3.Matrix4());
 /* 손톱 */
 const nm=new T3.MeshPhysicalMaterial({color:new T3.Color(0xf3c3b0),roughness:.25,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.8});
 F.slice(1).forEach((f,i)=>{const g=new T3.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI*.42),n=new T3.Mesh(g,nm),sc=[.72,.56,.6,.54,.45][i];n.scale.set(sc,.3,sc*1.18);n.position.set(0,[.44,.36,.38,.36,.3][i],.12);n.rotation.x=-.1;f.nail=n;f.tipB.add(n)});
 /* 소매 */
 const sl=new T3.Group();root.add(sl);const prof=[[2.75,.2],[3.05,0],[3.2,.5],[3.2,2.6],[3.05,2.9],[3.35,3.4],[3.9,9],[4.6,20],[5,34]].map(p=>new T3.Vector2(p[0],p[1])),sg=new T3.LatheGeometry(prof,28);sg.rotateX(Math.PI/2);sg.scale(1,.8,1);
 const sm=new T3.Mesh(sg,new T3.MeshStandardMaterial({color:h=='rh'?0x2c4f8f:0xb05f22,roughness:.92,side:T3.DoubleSide,envMapIntensity:.4}));sm.castShadow=true;sm.receiveShadow=true;sl.add(sm);
 /* 손가락 번호 */
 const c=h=='rh'?'#2a63d6':'#cf5a08',num=[null];for(let i=1;i<=5;i++){const a=textTex(String(i),{bg:'#ffffff',fg:c,st:c}),b=textTex(String(i),{bg:c,fg:'#ffffff',st:'#ffffff'}),sp=new T3.Sprite(new T3.SpriteMaterial({map:a,depthTest:false,transparent:true}));sp.renderOrder=9;sp.scale.set(1.25,1.25,1);scene.add(sp);num.push({sp,a,b})}
 hands[h]={h,s,root,wr,F,sl,num,mat,me,kf:[],err:[],base:null,tip:[],act:new Set()}}

/* ---- IK ---- */
const X=V(1,0,0),Y=V(0,1,0),qa=new T3.Quaternion(),qb=new T3.Quaternion(),qc=new T3.Quaternion(),va=V(),vb=V();
function fk(f,th,out){/* 손목 좌표에서 손끝 위치 */
 qc.copy(f.q0).multiply(qa.setFromAxisAngle(Y,th[0])).multiply(qb.setFromAxisAngle(X,-th[1]));out.copy(f.p0).add(va.copy(f.o[0]).applyQuaternion(qc));
 qc.multiply(f.l[0]).multiply(qb.setFromAxisAngle(X,-th[2]));out.add(va.copy(f.o[1]).applyQuaternion(qc));
 qc.multiply(f.l[1]).multiply(qb.setFromAxisAngle(X,-th[2]*f.k));out.add(va.copy(f.o[2]).applyQuaternion(qc));return out}
function solve(f,tg,it){const th=f.th,p=V(),q=V(),J=[V(),V(),V()],reg=.012;
 for(let n=0;n<it;n++){fk(f,th,p);const e=tg.clone().sub(p);for(let k=0;k<3;k++){const t=th.slice();t[k]+=.001;fk(f,t,q);J[k].copy(q).sub(p).multiplyScalar(1000)}
  const A=[],b=[];for(let r=0;r<3;r++){A.push([0,1,2].map(c=>J[r].dot(J[c])+(r==c?reg*8+.02:0)));b.push(J[r].dot(e)+reg*(f.rest[r]-th[r]))}
  const d=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]),D=d(...A)||1e-9;
  for(let k=0;k<3;k++){const M=A.map((r,i)=>{const z=r.slice();z[k]=b[i];return z});th[k]=clamp(th[k]+clamp(d(...M)/D,-.35,.35),f.lim[k][0],f.lim[k][1])}}
 f.j[0].quaternion.copy(f.j[0].userData.q0).multiply(qa.setFromAxisAngle(Y,th[0])).multiply(qb.setFromAxisAngle(X,-th[1]));
 f.j[1].quaternion.copy(f.l[0]).multiply(qb.setFromAxisAngle(X,-th[2]));f.j[2].quaternion.copy(f.l[1]).multiply(qb.setFromAxisAngle(X,-th[2]*f.k));return fk(f,th,p).distanceTo(tg)}

/* 음 배치(누르는 손가락 위치)마다 손목을 어디에 두면 모든 손끝이 편하게 닿는지 찾아요 */
const BC={},_q=new T3.Quaternion(),_e=new T3.Euler();
function bestBase(H,k){const rel=[1,2,3,4,5].map(f=>[k.x[f]-k.mid,k.z[f],k.a[f]!=null?(isBk(k.a[f])?1.15:0)+PAD-.06-(k.a[f]!=null?.8:0):PAD+.9]),
  y0=clamp((k.mid-10)*-.006,-.14,.18),key=rel.map(r=>r.map(v=>v.toFixed(1)).join()).join('|')+Object.keys(k.a)+y0.toFixed(1);if(BC[key]){const B=BC[key];if(B.z)k.z=B.z.slice();return B}
 const d=[-.35+Math.sin(y0)*9,4.5-k.sh*.18-k.wd,10.4+k.sh*.95-k.wd*1.1,y0,.07],wt=[.02,.035,.03,1.6,2.2];const act=[1,2,3,4,5].filter(f=>k.a[f]!=null),g=V(),keep=H.F.map(f=>f&&f.th);
 let wk=1,mx=0;const cost=c=>{mx=0;_e.set(.13,c[3],c[4],'YXZ');_q.setFromEuler(_e).invert();let s=0;for(let i=0;i<5;i++)s+=wk*wt[i]*(c[i]-d[i])**2;for(let f=1;f<=5;f++){const F=H.F[f],r=rel[f-1];g.set(r[0]-c[0],r[2]-c[1],r[1]-c[2]).applyQuaternion(_q);F.th=F.rest.slice();const e=solve(F,g,9);if(act.includes(f)){s+=e*e*6;mx=Math.max(mx,e)}else s+=e*e*.12*wk}return s};
 const go=(b0,N)=>{let b=b0.slice(),st=[.9,.8,1,.16,.1],best=cost(b);for(let n=0;n<N&&st[0]>.04;n++){let up=false;for(let i=0;i<5;i++)for(const q of[1,-1]){const c=b.slice();c[i]+=q*st[i];const v=cost(c);if(v<best-1e-4){best=v;b=c;up=true;break}}if(!up)st=st.map(x=>x*.5)}cost(b);return{b,e:mx}};
 let R=go(d,26);/* 닿지 않는 손가락이 있으면 손목을 돌리거나 기울인 자리에서 다시 찾아요 */
 if(R.e>.15){wk=.15;for(const v of[[0,0,0,0,0],[0,-.6,-1.5,.25,0],[0,-.6,-1.5,-.25,0],[0,-1,-2.5,0,.15],[0,-.4,-2.5,0,-.15]]){const q=go(R.b.map((x,i)=>x+v[i]),30);if(q.e<R.e-.03)R=q;if(R.e<.08)break}}/* 그래도 모자라면 건반을 누르는 깊이(앞뒤)를 조금 바꿔요 */
 let zb=null;if(R.e>.15)for(const[zB,zW]of[[.9,0],[0,-1],[.9,-1],[.9,.8],[-1,0],[-1,-1]]){const z=k.z.slice();act.forEach(f=>z[f]=isBk(k.a[f])?clamp(z[f]+zB,-8.5,-5.7):clamp(z[f]+zW,-4.75,-.9));act.forEach(f=>rel[f-1][1]=z[f]);const q=go(R.b,30);if(q.e<R.e-.03){R=q;zb=z}if(R.e<.1)break}
 const b=R.b;b.e=R.e;if(zb){b.z=zb;k.z=zb.slice()}

 H.F.forEach((f,i)=>{if(f)f.th=keep[i]});return BC[key]=b}
/* ---- 연주 동작: 악보(키프레임)와 시각 → 손 자세 ---- */
const Z0=[0,-1.3,-3.7,-4.2,-3.6,-2.2],ZB=[0,-5.9,-6.6,-7,-6.7,-6];
const PO={good:{dy:0,dz:0,pi:.13},flat:{dy:-1.75,dz:2.75,pi:.02},low:{dy:-4.3,dz:.9,pi:.42},high:{dy:3.2,dz:-1.6,pi:-.22}};
function prep(kfs,h){const s=h=='rh'?1:-1;let pv=null;kfs.forEach(k=>{const a={};k.notes.forEach(n=>a[n.f]=n.m);k.a=a;const fs=Object.keys(a).map(Number).sort();
  k.x=[0];k.z=[0];k.mid=fs.reduce((t,f)=>t+s*KX[a[f]]+(3-f)*WW,0)/fs.length;const nb=fs.filter(f=>isBk(a[f])).length;k.sh=nb?-1.5-.9*nb/fs.length:0;if(a[1]!=null&&isBk(a[1]))k.sh-=1.2;
  for(let f=1;f<=5;f++){if(a[f]!=null){k.x[f]=s*KX[a[f]];k.z[f]=isBk(a[f])?ZB[f]:Math.max(-4.75,Z0[f]+k.sh*.55);continue}
   const lo=fs.filter(g=>g<f).pop(),hi=fs.find(g=>g>f),X=g=>s*KX[a[g]];k.x[f]=lo&&hi?X(lo)+(X(hi)-X(lo))*(f-lo)/(hi-lo):lo?X(lo)+(f-lo)*WW:X(hi)-(hi-f)*WW;k.z[f]=Z0[f]+k.sh*.8}
  k.wd=clamp(((Math.max(...fs.map(f=>k.x[f]))-Math.min(...fs.map(f=>k.x[f])))/WW-(fs[fs.length-1]-fs[0]))/3,0,1.2);k.cr=0;if(pv&&k.notes.length==1&&pv.notes.length==1){const p=pv.notes[0],c=k.notes[0],up=s*(KX[c.m]-KX[p.m]);if(c.f==1&&p.f>=2&&up>0)k.cr=1;else if(p.f==1&&c.f>=2&&up<0)k.cr=2}
  k.from=pv?pv.mid:k.mid;k.b=bestBase(hands[h],k);pv=k})}
function poseAt(H,T){/* → 손목 기준점과 손가락 목표 */
 const K=H.kf;if(!K.length)return null;let i=0;while(i+1<K.length&&K[i+1].t<=T+1e-6)i++;const k=K[i],n=K[i+1],
  crMid=q=>q.cr?q.from+(q.mid-q.from)*(q.cr==1?.6:.66):q.mid,since=(T-k.t)*spt,dt=n?(n.t-k.t)*spt:9;
 let mid=k.cr?crMid(k)+(k.mid-crMid(k))*smooth(since/Math.min(.26,dt*.7)):k.mid,sh=k.sh,yaw=k.cr?(k.cr==1?-.2:.16)*(1-smooth(since/Math.min(.26,dt*.7))):0,u=0;
 let b=k.b;if(n){const mv=Math.min(dt*.72,.16+.022*Math.abs(n.mid-k.mid));u=smooth(1-(n.t-T)*spt/mv);mid+=(crMid(n)-mid)*u;sh+=(n.sh-sh)*u;b=b.map((v,i)=>v+(n.b[i]-v)*u);if(n.cr)yaw+=((n.cr==1?-.2:.16)-yaw)*u}
 const down=T<k.t+k.d-1e-6&&T>=k.t-1e-6,F=[null];
 for(let f=1;f<=5;f++){const on=down&&k.a[f]!=null,nx=n&&n.a[f]!=null,left=n?(n.t-T)*spt:9;
  if(on){F.push({x:k.x[f],z:k.z[f],m:k.a[f],p:1});continue}
  const early=nx&&n.cr==1&&f==1?since>dt*.12:left<Math.min(.34,dt*.62);
  if(nx&&early)F.push({x:n.x[f],z:n.z[f],m:n.a[f],p:left<.035?1:0,h:f==1&&n.cr==1?.35:.75});
  else F.push({x:mid+(f-3)*WW+(k.x[f]-(k.mid+(f-3)*WW))*(1-u)*.8,z:Z0[f]+sh*.8,m:null,p:0,h:f==1?.65:.95})}
 return{mid,sh,b,yaw,F,k,i,down}}
const surf=(m,z)=>{const k=keys[m];return(k.bk?1.15:0)-Math.tan(k.d*.0667)*(z+KL)};
function drive(H,T,dt){const p=poseAt(H,T),first=!H.base;H.root.visible=showHand;const hid=Math.abs(view.az)>1&&H.s==-1&&hands.rh.kf.length;H.num.forEach(n=>{if(n)n.sp.visible=showHand&&showNum&&!hid});if(!p)return;
 const po=PO[posture]||PO.good,b=p.b,bt={x:p.mid+b[0],y:b[1]+po.dy,z:b[2]+po.dz,ya:b[3]+p.yaw,ro:b[4],pi:po.pi};
 if(first)H.base=Object.assign({},bt);const kb=first?1:1-Math.exp(-dt/.045);for(const q in bt)H.base[q]+=(bt[q]-H.base[q])*kb;
 const B=H.base,W0=H.wr;W0.position.set(B.x,B.y,B.z);W0.quaternion.setFromEuler(new T3.Euler(B.pi,B.ya,B.ro,'YXZ'));const iq=W0.quaternion.clone().invert();
 H.act=new Set();
 for(let f=1;f<=5;f++){const g=p.F[f];if(g.p)H.act.add(f);const t=H.tip[f]||(H.tip[f]=V(g.x,3,g.z)),far=Math.hypot(t.x-g.x,t.z-g.z);
  const gy=g.m!=null?surf(g.m,g.z)+PAD+(g.p?-.06:g.h+Math.min(1.1,far*.28)):PAD+g.h+Math.min(.7,far*.15)+(p.sh?.5:0);
  const k1=first?1:1-Math.exp(-dt/(g.p?.018:.036)),k2=first?1:1-Math.exp(-dt/(g.p?.014:.03));t.x+=(g.x-t.x)*k1;t.z+=(g.z-t.z)*k1;t.y+=(gy-t.y)*k2;
  const gl=vb.copy(t).sub(W0.position).applyQuaternion(iq).clone(),ff=H.F[f];let er=solve(ff,gl,first?30:5);
  if(er>.35){/* 잘못 접힌 해에 빠졌으면 기본 자세에서 다시 풀어 더 나은 쪽을 써요 */const old=ff.th.slice();ff.th=ff.rest.slice();const e2=solve(ff,gl,24);if(e2<er-.05)er=e2;else{ff.th=old;solve(ff,gl,0)}}
  H.err[f]=er}
 H.sl.position.copy(W0.position);const el=V(B.x+clamp((14-B.x)*.25,-7,9),B.y-1.2+(posture=='low'?1.5:0),B.z+26);H.sl.lookAt(el);H.root.updateMatrixWorld(true);
 /* lookAt은 월드 기준이라 뒤집힌 왼손은 직접 방향을 잡아요 */
 const dir=el.clone().sub(H.sl.position).normalize();H.sl.quaternion.setFromUnitVectors(V(0,0,1),dir);
 H.num.forEach((n,i)=>{if(!n)return;H.F[i].tipB.getWorldPosition(n.sp.position);n.sp.position.y+=i==1?1.0:1.25;n.sp.position.z+=.75;const on=H.act.has(i);n.sp.material.map=on?n.b:n.a;n.sp.material.opacity=on?1:.82;const z=on?1.6:1.15;n.sp.scale.set(z,z,1)});
 return p}

/* ---- 매 프레임 ---- */
let T=0,lastT=0,hint=true;
function tick(now){requestAnimationFrame(tick);if(!ok||!el.offsetParent||document.hidden)return;const dt=Math.min(.05,(now-lastT)/1000||.016);lastT=now;
 if(S3.time)T=S3.time(T);if(now>dirty&&!S3.live)return;
 for(const m in keys){keys[m].td=0;keys[m].tc=0}
 const ps=[];for(const h in hands){const H=hands[h];if(!H.kf.length){H.root.visible=false;H.num.forEach(n=>n&&(n.sp.visible=false));continue}const p=poseAt(H,T);if(p){ps.push(p);const nk=H.kf[p.i+1];
   if(hint&&nk)for(const f in nk.a){const k=keys[nk.a[f]];if(k.tc<.28){k.tc=.28;k.hue=COL[h]}}
   if(p.down)for(const f in p.k.a){const k=keys[p.k.a[f]];k.td=1;k.tc=k.bk?.9:.78;k.hue=COL[h]}}}
 const kk=1-Math.exp(-dt/.016),kc=1-Math.exp(-dt/.05);
 for(const m in keys){const k=keys[m];if(k.tap>now){k.td=1;k.tc=Math.max(k.tc,.3);if(k.hue==null)k.hue=0x888888}k.d+=(k.td-k.d)*kk;k.pv.rotation.x=k.d*.0667;if(Math.abs(k.c-k.tc)>.004||k.tc){k.c+=(k.tc-k.c)*kc;k.mt.color.copy(k.base).lerp(k._c||(k._c=new T3.Color()),0);if(k.hue!=null){k._c.set(k.bk&&CDK[k.hue]||k.hue);k.mt.color.lerp(k._c,k.c)}}}
 for(const h in hands)if(hands[h].kf.length)drive(hands[h],T,dt);
 camera(dt,ps);ren.render(scene,cam)}
/* ---- 카메라 ---- */
const VIEW={player:{az:0,po:.72},top:{az:0,po:.09},side:{az:1.28,po:1.38},corner:{az:.62,po:.98}};
function camera(dt){let cx=centerX;const mv=[];for(const h in hands){const H=hands[h];if(H.kf.length&&H.base)mv.push(H.base.x*H.s)}
 if(follow&&mv.length)cx=(Math.min(...mv)+Math.max(...mv))/2;
 const side=Math.abs(Math.sin(view.az)),asp=W/H||1.6;if(side>.8&&mv.length)cx=mv[0];
 const fv=cam.fov*Math.PI/360,wide=(side>.8?25:span*WW),dw=wide/2/Math.tan(fv)/asp,dh=(side>.8?17:12.5)/2/Math.tan(fv)*1.35,di=Math.max(dw+4,dh)*zoom,k=1-Math.exp(-dt/.18);
 if(goal){for(const q of['az','po'])view[q]+=(goal[q]-view[q])*(1-Math.exp(-dt/.12));if(Math.abs(goal.az-view.az)+Math.abs(goal.po-view.po)<.002)goal=null;else dirty=Math.max(dirty,performance.now()+200)}
 if(Math.abs(cx-view.tx)>.02||Math.abs(di-view.di)>.05)dirty=Math.max(dirty,performance.now()+200);
 view.tx+=(cx-view.tx)*k;view.di+=(di-view.di)*k;const tz=-3.4+5.6*side,ty=.6+2.4*side;
 cam.position.set(view.tx+view.di*Math.sin(view.po)*Math.sin(view.az),ty+view.di*Math.cos(view.po),tz+view.di*Math.sin(view.po)*Math.cos(view.az));cam.lookAt(view.tx,ty,tz);
 sun.position.set(view.tx-13,30,8);sun.target.position.set(view.tx,0,-3);sun.target.updateMatrixWorld()}
let zoom=1,follow=false;
function size(){if(!ok)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;W=w;H=h;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();S3.wake()}
/* ---- 손가락(터치) 입력 ---- */
function input(c){const pt=new Map();let mvd=0,pd=0;const ray=new T3.Raycaster();
 const pick=e=>{const r=c.getBoundingClientRect();ray.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=ray.intersectObjects(Object.values(keys).map(k=>k.me));return h.length?h[0].object.userData.m:null};
 c.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size==1)mvd=0;else{const a=[...pt.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);mvd=99}try{c.setPointerCapture(e.pointerId)}catch(x){}});
 c.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(pt.size==1){mvd+=Math.abs(dx)+Math.abs(dy);if(mvd>9){goal=null;preset='free';view.az=clamp(view.az-dx*.008,-1.5,1.5);view.po=clamp(view.po-dy*.007,.05,1.45);S3.onview&&S3.onview(null)}}
  p[0]=e.clientX;p[1]=e.clientY;if(pt.size==2){const a=[...pt.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);zoom=clamp(zoom*pd/(d||1),.45,2.2);pd=d}S3.wake()});
 const up=e=>{if(!pt.delete(e.pointerId))return;if(e.type=='pointerup'&&mvd<=9){const m=pick(e);if(m!=null){keys[m].tap=performance.now()+170;S3.wake();onKey(m)}}};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.002),.45,2.2);S3.wake()},{passive:false})}

const S3={KX,isBk,live:false,time:null,onview:null,
 init(box){el=box;if(!T3||!window.HAND_DATA)return false;try{ren=new T3.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  ren.outputEncoding=T3.sRGBEncoding;ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;box.appendChild(ren.domElement);
  scene=new T3.Scene();scene.background=new T3.Color(0x26282e);scene.environment=envMap();cam=new T3.PerspectiveCamera(30,1.6,1,400);
  scene.add(new T3.HemisphereLight(0xfff6ea,0x3a3430,.32));sun=new T3.DirectionalLight(0xfff1dc,1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-34;sc.right=34;sc.top=24;sc.bottom=-24;sc.near=5;sc.far=70;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=4;scene.add(sun,sun.target);
  const rim=new T3.DirectionalLight(0xbfd4ff,.45);rim.position.set(20,14,-24);scene.add(rim);
  mkKeys();mkHand('rh');mkHand('lh');ok=true;input(ren.domElement);new ResizeObserver(size).observe(box);size();requestAnimationFrame(tick);return true},
 get ok(){return ok},wake(ms){dirty=Math.max(dirty,performance.now()+(ms||1200))},
 set onKey(f){onKey=f},
 /* p={hands:{rh:[{t,d,notes:[{m,f}]}],lh:[…]},labels:{midi:이름},fing:{rh:Map,lh:Map}} */
 load(p){if(!ok)return;for(const h of['rh','lh']){const H=hands[h],k=(p.hands[h]||[]).map(x=>({t:x.t,d:x.d,notes:x.notes}));prep(k,h);const was=H.kf.length;H.kf=k;if(!was||!k.length||p.snap){H.base=null;H.tip=[]}}
  const all=[...hands.rh.kf,...hands.lh.kf].flatMap(k=>k.notes.map(n=>KX[n.m]));if(all.length){const a=Math.min(...all),b=Math.max(...all),n=(b-a)/WW+6.4;centerX=(a+b)/2;const both=hands.rh.kf.length&&hands.lh.kf.length;
   let need=n;if(both){let g=0;const f=(k,q)=>k.reduce((s,x)=>s+x.notes.reduce((u,y)=>u+KX[y.m],0)/x.notes.length,0)/k.length;g=(f(hands.rh.kf)-f(hands.lh.kf))/WW;need=g+9.6}else need=10.4;const cap=asp()<1.5?14:19;follow=n>cap&&n>need+2;span=follow?Math.max(need,Math.min(cap,n)):Math.max(n,11)}
  while(rail.children.length)rail.remove(rail.children[0]);
  for(const m in p.labels||{}){const pl=(t,y,s)=>{const q=new T3.Mesh(new T3.PlaneGeometry(s,s),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));q.position.set(KX[m],y,-KL-.85-(y-3)*.16);q.rotation.x=-.16;rail.add(q)};
   const L=p.labels[m];pl(textTex(L,{fg:'#ffffff',s:L.length>2?50:66}),3.0,1.9);let y=4.75;for(const h of['rh','lh']){const f=p.fing&&p.fing[h]&&p.fing[h].get(+m);if(f){pl(textTex(String(f),{bg:h=='rh'?'#2a63d6':'#cf5a08',fg:'#fff'}),y,1.5);y+=1.65}}}
  S3.wake(1800)},
 set t(v){T=v},get t(){return T},set spt(v){spt=v},
 view(n){preset=n;goal=VIEW[n]?Object.assign({},VIEW[n]):null;if(goal&&n!='top'&&n!='player'&&hands.rh.kf.length&&!hands.lh.kf.length)goal.az*=-1;zoom=1;S3.wake()},
 opt(o){if(o.hand!=null)showHand=o.hand;if(o.num!=null)showNum=o.num;if(o.hint!=null)hint=o.hint;if(o.posture)posture=o.posture;if(o.alpha!=null)for(const h in hands){const m=hands[h].mat;m.transparent=o.alpha<1;m.opacity=o.alpha;m.needsUpdate=true}S3.wake()},
 reach(notes,h){const k=[{t:0,d:1,notes}];prep(k,h);return k[0].b.e},get dbg(){return{hands,view,keys,cam,scene,ren,span,follow}}};
const asp=()=>W/H||1.6;
return S3})();
