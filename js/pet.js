/* ===== 연습 펫: 연습 시간으로 알을 키워요 · 일일 퀘스트 · 알 뽑기 · 스킨 · 도감 ===== */
const PRN=['노말','레어','영웅','희귀'],PRC=['#7c8a99','#2f7ff0','#8b5cf6','#e0a100'],PRM=[1,1.5,2,3];
const PSTG=['알','유아기','사춘기','성인','개쩌는 피아니스트'],PNEED=[30,90,210,390];/* 단계마다 필요한 누적 연습(분) · 등급 배수 곱해요 */
/* 피아니스트 50명 — 실제 인물이 아니라 장르·스타일로 만든 캐릭터예요
   [이름, 등급, 피부, 머리모양, 머리색, 옷, 옷색, 옷색2, 바지('skin'=맨다리), 모자, 안경, 건반(gr 그랜드·up 업라이트·syn 신시사이저·org 오르간·key 키타), 건반색('burst:가운데:가장자리'), 효과, 모자색] */
const SPC=[
['버스킹 피아니스트',0,1,8,'#6b4226','tee','#f2b134','#d9502f','#3d5a80','','','syn','#e3b072','note'],
['동요 반주 피아니스트',0,0,9,'#c98a4b','flannel','#5f8f4e','#f1e3c6','#4a6fa5','','','up','#d9a35f','petal'],
['블루스 피아니스트',0,4,0,'#2b2222','suit','#2f3e66','#c0392b','#2a2f45','fedora','','up','burst:#8a4a22:#5a1d0e','note','#3b3b46'],
['펑크 록 피아니스트',0,1,4,'#ff4f9a','leather','#23232b','#f4f4f4','#1d1d24','','','key','#c62828','bolt'],
['그런지 피아니스트',0,0,2,'#d9b45a','flannel','#a8322d','#2b2b2b','#5b6f8f','beanie','','syn','#7aa7d8','spark','#55555f'],
['인디 팝 피아니스트',0,2,6,'#4a2f1d','turtle','#e0a526','#2d6a4f','#3b3b46','','round','syn','#f3e5c0','petal'],
['시티팝 피아니스트',0,1,6,'#2b2222','suit','#f7b5c4','#7fb7e6','#f3f0ea','','shades','syn','#ff9ec4','star'],
['레게 피아니스트',0,5,3,'#2b2222','tee','#2e8b57','#f2c94c','#3b3b46','beanie','','org','#b5793f','note','#d63c3c'],
['클래식 피아니스트',0,2,7,'#4a2f1d','dress','#24345c','#e8d7a8','skin','','','gr','#1f1f26','petal'],
['캠프파이어 피아니스트',0,3,0,'#6b4226','flannel','#e07a2e','#3b2a20','#4a6fa5','cap','','key','#d39b5a','fire','#2f6b4f'],
['찬양팀 피아니스트',0,1,8,'#4a2f1d','hoodie','#8a94a6','#ffffff','#3d5a80','','round','syn','#4a5568','spark'],
['밴드부 피아니스트',0,0,1,'#2b2222','tee','#ffffff','#e63946','#59606e','','','syn','#e63946','star'],
['카페 라이브 피아니스트',0,2,5,'#6b4226','turtle','#d8c3a5','#8d6e63','#4e4a46','','','up','#c98d55','heart'],
['로큰롤 피아니스트',0,1,10,'#2b2222','tee','#f4f4f4','#c0392b','#2c4a7a','','','up','#e8742a','star'],
['하드록 피아니스트',0,2,2,'#2b2222','tank','#1f1f26','#d62828','#2a2a33','band','','org','#8a1c12','bolt','#d62828'],
['팝 펑크 피아니스트',0,0,1,'#3a7bd5','tee','#e63946','#ffffff','#22232b','cap','','key','#3a7bd5','star','#22232b'],
['이모 피아니스트',0,0,8,'#2b2222','hoodie','#25252e','#8e5bd6','#22232b','','','syn','#5b4a8a','heart'],
['글램 록 피아니스트',0,0,9,'#f0d78c','ruffle','#8e5bd6','#ffd23f','#2a2a33','','star','gr','#d9dde4','spark'],
['사이키델릭 피아니스트',0,1,3,'#e07a2e','hawaii','#7b2cbf','#ffd23f','#c75b39','','round','org','#e86a92','bubble'],
['모던 록 피아니스트',0,3,0,'#4a2f1d','leather','#7a4a2a','#d8d8d8','#2c3e50','','','syn','#3d5a80','note'],
['J-록 피아니스트',0,0,1,'#cfd4dc','leather','#b3202a','#22232b','#1d1d24','','','key','#b3202a','bolt'],
['발라드 피아니스트',0,1,6,'#4a2f1d','turtle','#f4f1ea','#c9a27e','#8a8f99','','','gr','#f4f1ea','heart'],
['싱어송라이터 피아니스트',0,2,5,'#c98a4b','flannel','#3a6ea5','#dfe7f1','#4a4a55','','round','up','#d6a066','petal'],
['로파이 피아니스트',0,3,7,'#2b2222','hoodie','#b9a6e0','#ffffff','#5b5e6b','beanie','','syn','#b9a6e0','bubble','#f2efe8'],
['스카 피아니스트',0,4,0,'#2b2222','suit','#1f1f26','#f4f4f4','#1f1f26','fedora','shades','org','#3b3b46','note','#1f1f26'],
['하와이안 피아니스트',0,3,9,'#2b2222','hawaii','#e63946','#ffffff','#f1e9da','straw','','up','#5fb7a8','petal'],
['라틴 피아니스트',0,3,10,'#2b2222','vest','#b3202a','#f4f4f4','#1f1f26','','','gr','#8e2b2b','heart'],
['가스펠 피아니스트',0,5,0,'#2b2222','suit','#6a3d9a','#ffd23f','#2a2a33','','','org','#7a3a10','spark'],
['R&B 피아니스트',0,4,3,'#2b2222','turtle','#7d1d3f','#d8b46a','#2a2a33','','shades','syn','#c9a27e','heart'],
['디스코 피아니스트',0,4,3,'#2b2222','ruffle','#ffffff','#ffcf33','#ffffff','','star','key','#ff8fb1','spark'],
['프로그레시브 피아니스트',0,0,2,'#4a2f1d','turtle','#22232b','#3a7bd5','#2a2a33','','round','org','#2f4fa8','star'],
['뉴웨이브 피아니스트',0,1,2,'#2b2222','tank','#1f1f26','#f4f4f4','#3b4a6b','band','','key','#3be0c0','bolt','#f4f4f4'],
['개러지 록 피아니스트',0,2,8,'#6b4226','denim','#4a6fa5','#f4f4f4','#2a2a33','','shades','org','#b3202a','note'],
['슈게이즈 피아니스트',0,0,6,'#c98a4b','hoodie','#f4b6c2','#ffffff','#6b7a99','','','syn','#bfe3d6','bubble'],
['탱고 피아니스트',1,2,7,'#2b2222','dress','#c62828','#1f1f26','skin','flower','','gr','#7d1d1d','petal','#ff4f6d'],
['펑키 클라비 피아니스트',1,4,3,'#2b2222','suit','#f08a24','#ffd23f','#7a3e12','','shades','syn','#f08a24','star'],
['홍키통크 피아니스트',1,1,0,'#6b4226','vest','#7a4a2a','#f4e8d0','#3d5a80','cowboy','','up','#c79a5b','spark','#c79a5b'],
['뉴에이지 피아니스트',1,2,8,'#4a2f1d','turtle','#355c4d','#d8c3a5','#3b3b46','','round','gr','#e9efe9','note'],
['부기우기 피아니스트',1,3,2,'#9aa0a8','vest','#4a6fa5','#e9e1d1','#2a2a33','fedora','shades','up','#7a4a2a','note','#3b3b46'],
['서프 오르간 피아니스트',1,1,1,'#f0d78c','hawaii','#2bb3c0','#ffffff','#f1e9da','','shades','org','#2bb3c0','bubble'],
['네오소울 피아니스트',1,4,3,'#2b2222','turtle','#d9a441','#6b4226','#3b3b46','beret','round','syn','#f2ede4','heart','#5a3d2b'],
['워십 리드 피아니스트',1,1,8,'#6b4226','denim','#4a6fa5','#f4f4f4','#2a2a33','','','gr','#f2f2f2','spark'],
['래그타임 피아니스트',1,2,10,'#2b2222','vest','#3b3b46','#f4f4f4','#3b3b46','beret','','up','#8a5a32','note','#2b2b33'],
['세션 피아니스트',1,0,0,'#4a2f1d','suit','#59606e','#3a7bd5','#2a2a33','','round','syn','#c62828','star'],
['블루스 마스터 피아니스트',2,5,0,'#cfd4dc','suit','#7d1d3f','#ffd23f','#2a2a33','fedora','round','gr','#6e0f12','note','#2b2b33'],
['재즈 마에스트로 피아니스트',2,2,10,'#2b2222','suit','#1f1f26','#d4a017','#1f1f26','beret','round','gr','#8a5a1c','star','#8e2b2b'],
['스타디움 록스타 피아니스트',2,1,9,'#2b2222','leather','#c0392b','#1f1f26','#1f1f26','','star','key','burst:#ffd77a:#b31b1b','fire'],
['파이프오르간 마왕 피아니스트',2,0,2,'#1f1f26','cape','#1f1f26','#7a0f1a','#1f1f26','band','','org','#2b2b33','fire','#c62828'],
['우주 신스 피아니스트',2,3,11,'#cfd4dc','cape','#2b2d6e','#64dfdf','#1f2340','','star','syn','#64dfdf','star'],
['전설의 황금손 피아니스트',3,2,9,'#ffcf33','cape','#fff3c4','#d4a017','#f4ecd0','','','gr','burst:#fff2a8:#d49a00','spark']];
/* 스킨: 건반 색 · 무대복 · 소품 */
const SKINS={base:{n:'기본',p:0},mint:{n:'민트 건반',p:100,g:'#8fd3bd'},sakura:{n:'체리우드 건반',p:120,g:'#a83a2a'},night:{n:'올블랙 무대복',p:150,out:['#22232b','#3a3b45','#1b1c22'],g:'#1f1f26'},gold:{n:'황금 피아노',p:250,g:'burst:#fff2a8:#c99400',spark:1},
 ribbon:{n:'메트로놈',p:120,acc:'metro'},beanie:{n:'비니',p:80,acc:'beanie'},shades:{n:'선글라스',p:90,acc:'shades'},scarf:{n:'반다나',p:80,acc:'bandana'},headset:{n:'헤드폰',p:110,acc:'headset'}};
const QS=[['hanon','하논 30분','하논',30],['chord','코드 초견 20분','코드 초견',20],['mel','멜로디 초견 20분','멜로디 초견',20],['rhy','리듬 초견 20분','리듬 초견',20]],QREW=30,QBONUS=40,EGGP=300;
function pShade(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=a<0?0:255,k=Math.abs(a);r=Math.round(r+(t-r)*k);g=Math.round(g+(t-g)*k);b=Math.round(b+(t-b)*k);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
/* --- 그림 --- */
function pStar(cx,cy,r,f){let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}return `<path d="${d}Z" fill="${f}"/>`}
const pHeart=(x,y,s,f)=>`<path d="M${x} ${y+s*.9}C${x-s*1.4} ${y} ${x-s*.7} ${y-s} ${x} ${y-s*.25}C${x+s*.7} ${y-s} ${x+s*1.4} ${y} ${x} ${y+s*.9}Z" fill="${f}"/>`;
function pEgg(r,p,uid){const f='#f7f0e3',a='#c9a46a',o='#9c7f55';let g=`<ellipse cx="100" cy="182" rx="38" ry="7" fill="#000" opacity=".12"/><g class="pegg${p>.75?' near':''}"><path d="M100 60C130 60 144 100 144 128C144 160 125 178 100 178C75 178 56 160 56 128C56 100 70 60 100 60Z" fill="${f}" stroke="${o}" stroke-width="3"/>`;
 g+=`<path d="M60 116L72 106L84 118L96 106L108 118L120 106L132 118L141 110" fill="none" stroke="${a}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
 [[80,86,6,'#7c8a99'],[118,92,5,'#2f7ff0'],[76,156,6,'#8b5cf6'],[126,150,5,'#e0a100'],[66,134,4,'#2f7ff0']].forEach(([x,y,s,c])=>{g+=`<circle cx="${x}" cy="${y}" r="${s}" fill="${c}" opacity=".32"/>`});
 g+=`<text x="102" y="160" text-anchor="middle" font-size="30" font-weight="800" fill="${o}" opacity=".5" font-family="system-ui,sans-serif">?</text><ellipse cx="84" cy="84" rx="8" ry="13" fill="#fff" opacity=".55" transform="rotate(-20 84 84)"/>`;
 if(p>.5)g+=`<path d="M100 62L94 74L102 80L96 90" fill="none" stroke="#5b4a33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(p>.75)g+=`<path d="M128 120L118 126L124 134L114 140" fill="none" stroke="#5b4a33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(p>.9)g+=`<path d="M62 132L74 128L70 140L80 146" fill="none" stroke="#5b4a33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 return g+'</g>'}
/* --- 피아니스트 그림: 유아기 → 사춘기 → 성인 → 개쩌는 피아니스트 --- */
const PSKN=['#ffe3cc','#f7cfb0','#e8b48e','#cf956b','#a46c47','#74472c'];
const PEFC={note:'#4f8ff7',fire:'#ff7a2f',bolt:'#f5c400',star:'#f5b700',heart:'#ff5d8f',petal:'#ff8fb8',bubble:'#2ec4d6',spark:'#b26cf0'};
const pFitVB=st=>{const z=200*[.86,.74,.88,1.02,1.04][st]*1.06;return `${(100-z/2).toFixed(1)} ${(194-z).toFixed(1)} ${z.toFixed(1)} ${z.toFixed(1)}`};
const pSolid=c=>c.startsWith('burst:')?c.split(':')[2]:c;
function pFill(c,id,defs){if(!c.startsWith('burst:'))return c;const[,a,b]=c.split(':');defs.push(`<radialGradient id="${id}" cx=".5" cy=".6" r=".62"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`);return `url(#${id})`}
function pFx(t,x,y,s,c){const f=v=>v.toFixed(1);
 if(t=='note')return `<g fill="${c}"><ellipse cx="${f(x-s*.3)}" cy="${f(y+s*.55)}" rx="${f(s*.42)}" ry="${f(s*.32)}" transform="rotate(-20 ${f(x-s*.3)} ${f(y+s*.55)})"/><rect x="${f(x)}" y="${f(y-s*.75)}" width="${f(s*.16)}" height="${f(s*1.3)}"/><path d="M${f(x+.1*s)} ${f(y-s*.75)}Q${f(x+s*.75)} ${f(y-s*.55)} ${f(x+s*.6)} ${f(y-s*.05)}" stroke="${c}" stroke-width="${f(s*.18)}" fill="none" stroke-linecap="round"/></g>`;
 if(t=='fire')return `<path d="M${f(x)} ${f(y+s)}C${f(x-s*.95)} ${f(y+s*.25)} ${f(x-s*.4)} ${f(y-s*.4)} ${f(x)} ${f(y-s*1.15)}C${f(x+s*.2)} ${f(y-s*.4)} ${f(x+s*.95)} ${f(y-s*.2)} ${f(x+s*.7)} ${f(y+s*.45)}C${f(x+s*.5)} ${f(y+s*.9)} ${f(x+s*.2)} ${f(y+s)} ${f(x)} ${f(y+s)}Z" fill="${c}"/><path d="M${f(x)} ${f(y+s*.85)}C${f(x-s*.45)} ${f(y+s*.4)} ${f(x-s*.1)} ${f(y)} ${f(x+s*.05)} ${f(y-s*.35)}C${f(x+s*.45)} ${f(y+s*.15)} ${f(x+s*.3)} ${f(y+s*.7)} ${f(x)} ${f(y+s*.85)}Z" fill="#ffe066"/>`;
 if(t=='bolt')return `<path d="M${f(x+s*.25)} ${f(y-s)}L${f(x-s*.55)} ${f(y+s*.15)}L${f(x-s*.02)} ${f(y+s*.15)}L${f(x-s*.28)} ${f(y+s)}L${f(x+s*.6)} ${f(y-s*.22)}L${f(x+s*.08)} ${f(y-s*.22)}Z" fill="${c}" stroke="#7a5a00" stroke-width="1" stroke-linejoin="round"/>`;
 if(t=='star')return pStar(x,y,s,c);
 if(t=='heart')return pHeart(x,y,s*.8,c);
 if(t=='petal'){let g='';for(let i=0;i<5;i++){const a=i*1.2566-1.5708;g+=`<circle cx="${f(x+Math.cos(a)*s*.45)}" cy="${f(y+Math.sin(a)*s*.45)}" r="${f(s*.4)}" fill="${c}"/>`}return g+`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s*.28)}" fill="#ffd23f"/>`}
 if(t=='bubble')return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s*.72)}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.6"/><circle cx="${f(x-s*.25)}" cy="${f(y-s*.25)}" r="${f(s*.16)}" fill="#fff" opacity=".85"/>`;
 return `<path d="M${f(x)} ${f(y-s)}Q${f(x+s*.16)} ${f(y-s*.16)} ${f(x+s)} ${f(y)}Q${f(x+s*.16)} ${f(y+s*.16)} ${f(x)} ${f(y+s)}Q${f(x-s*.16)} ${f(y+s*.16)} ${f(x-s)} ${f(y)}Q${f(x-s*.16)} ${f(y-s*.16)} ${f(x)} ${f(y-s)}Z" fill="${c}"/>`}
/* 건반: 가운데가 (0,0), 위쪽이 연주자 쪽. 흰건반 줄이 y -9~3 이에요 */
function pKeys(t,col,uid,defs){const f=pFill(col,'gb'+uid,defs),b=pSolid(col),ol=pShade(b,b=='#1f1f26'||b=='#2b2b33'?.28:-.5),dk=pShade(b,-.25),A=`stroke="${ol}" stroke-width="1.8" stroke-linejoin="round"`;
 const kb=(x,y,w,h)=>{const n=Math.round(w/6);let g=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#fdfcf7" stroke="#2a2533" stroke-width="1.4"/>`;for(let i=1;i<n;i++)g+=`<path d="M${(x+w*i/n).toFixed(1)} ${y}v${h}" stroke="#b9b4aa" stroke-width=".9"/>`;for(let i=1;i<n;i++)if(![0,3].includes(i%7))g+=`<rect x="${(x+w*i/n-1.7).toFixed(1)}" y="${y}" width="3.4" height="${(h*.6).toFixed(1)}" rx=".8" fill="#1f1c24"/>`;return g};
 if(t=='toy')return `<rect x="-30" y="-10" width="60" height="26" rx="6" fill="${f}" ${A}/>${kb(-25,-7,50,12)}<circle cx="-18" cy="10.5" r="2" fill="#ffd23f"/><circle cx="-10" cy="10.5" r="2" fill="#ff6f91"/><circle cx="-2" cy="10.5" r="2" fill="#3a86ff"/>`;
 if(t=='gr')return `<path d="M-46 -8C-50 -40 -58 -66 -44 -82C-34 -78 -34 -50 -30 -8Z" fill="${dk}" ${A}/><path d="M-41 -10L-38 -46" stroke="#d4a017" stroke-width="1.6"/><path d="M-40 14V44M40 14V44" stroke="${ol}" stroke-width="7" stroke-linecap="round"/><path d="M-40 14V44M40 14V44" stroke="${dk}" stroke-width="4" stroke-linecap="round"/><path d="M-50 -12H50Q54 -12 54 -6V12Q54 20 44 20H-44Q-54 20 -54 12V-6Q-54 -12 -50 -12Z" fill="${f}" ${A}/>${kb(-46,-9,92,13)}<path d="M-9 13H9" stroke="#d4a017" stroke-width="2.4" stroke-linecap="round"/>`;
 if(t=='up')return `<rect x="-50" y="-12" width="100" height="58" rx="4" fill="${f}" ${A}/><rect x="-43" y="12" width="38" height="24" rx="2" fill="${dk}" opacity=".7"/><rect x="5" y="12" width="38" height="24" rx="2" fill="${dk}" opacity=".7"/>${kb(-46,-9,92,13)}<path d="M-6 41h4M2 41h4" stroke="#e0b040" stroke-width="3" stroke-linecap="round"/>`;
 if(t=='org')return `${[-50,-42,-34,34,42,50].map((x,i)=>{const h=[62,74,54,54,74,62][i];return `<rect x="${x-3.4}" y="${-10-h}" width="6.8" height="${h}" rx="3" fill="#e2bd5c" stroke="#8a6a1c" stroke-width="1.2"/><path d="M${x-1.6} ${-20}h3.2" stroke="#5a420c" stroke-width="2"/>`}).join('')}<rect x="-54" y="-14" width="108" height="60" rx="4" fill="${f}" ${A}/>${kb(-46,-11,92,10)}${kb(-46,2,92,10)}${[-36,-24,-12,0,12,24,36].map((x,i)=>`<rect x="${x-3}" y="17" width="6" height="${[9,13,7,11,15,8,12][i]}" rx="1" fill="${['#fff','#e85d75','#fff','#ffd23f','#fff','#e85d75','#fff'][i]}" stroke="#2a2533" stroke-width=".8"/>`).join('')}`;
 if(t=='key')return `<g transform="rotate(-24)"><path d="M34 -7L62 -10Q66 -5 62 3L34 9Z" fill="${dk}" ${A}/><rect x="-46" y="-12" width="84" height="25" rx="7" fill="${f}" ${A}/>${kb(-36,-8,68,13)}<circle cx="-41" cy="-4" r="1.8" fill="#ffd23f"/><circle cx="-41" cy="3" r="1.8" fill="#ff6f91"/></g>`;
 return `<path d="M-30 14L30 46M30 14L-30 46" stroke="#1d1f27" stroke-width="4.4" stroke-linecap="round"/><rect x="-52" y="-13" width="104" height="28" rx="5" fill="${f}" ${A}/>${kb(-46,-10,92,13)}<rect x="-10" y="6.5" width="20" height="5" rx="1.2" fill="#8ff0d0" stroke="#1a3a30" stroke-width=".8"/>${[-40,-32,-24,20,28,36].map((x,i)=>`<circle cx="${x}" cy="9" r="2" fill="${i%2?'#ff6f91':'#ffd23f'}" stroke="#2a2533" stroke-width=".6"/>`).join('')}`}
/* 머리카락: 뒤쪽 / 앞쪽 */
function pHair(st,hx,hy,hr,hc,part,acc){const U=(a,b)=>(hx+a*hr).toFixed(1)+' '+(hy+b*hr).toFixed(1),ol=pShade(hc,-.42),sw=(hr*.06).toFixed(1),P=d=>`<path d="${d}" fill="${hc}" stroke="${ol}" stroke-width="${sw}" stroke-linejoin="round"/>`,C=(a,b,r)=>`<circle cx="${(hx+a*hr).toFixed(1)}" cy="${(hy+b*hr).toFixed(1)}" r="${(r*hr).toFixed(1)}" fill="${hc}" stroke="${ol}" stroke-width="${sw}"/>`;
 const F_CAP=`M${U(-1.04,.05)}C${U(-1.12,-1.2)} ${U(1.12,-1.2)} ${U(1.04,.05)}C${U(.86,-.42)} ${U(.45,-.52)} ${U(.08,-.42)}C${U(-.25,-.56)} ${U(-.8,-.5)} ${U(-1.04,.05)}Z`,
  F_SWEEP=`M${U(-1.05,.12)}C${U(-1.14,-1.2)} ${U(1.14,-1.2)} ${U(1.05,.12)}C${U(.95,-.25)} ${U(.7,-.5)} ${U(.35,-.55)}C${U(-.05,-.55)} ${U(-.55,-.3)} ${U(-1.05,.12)}Z`,
  F_BANGS=`M${U(-1.06,.18)}C${U(-1.16,-1.2)} ${U(1.16,-1.2)} ${U(1.06,.18)}L${U(.98,-.2)}L${U(-.98,-.2)}Z`,
  F_PART=`M${U(-1.06,.28)}C${U(-1.15,-1.2)} ${U(1.15,-1.2)} ${U(1.06,.28)}C${U(.9,-.3)} ${U(.4,-.7)} ${U(0,-.72)}C${U(-.4,-.7)} ${U(-.9,-.3)} ${U(-1.06,.28)}Z`,
  F_SMOOTH=`M${U(-1.04,.05)}C${U(-1.1,-1.18)} ${U(1.1,-1.18)} ${U(1.04,.05)}C${U(.75,-.5)} ${U(-.75,-.5)} ${U(-1.04,.05)}Z`,
  HL=`<path d="M${U(-.45,-.84)}Q${U(0,-1.02)} ${U(.42,-.86)}" stroke="${pShade(hc,.45)}" stroke-width="${(hr*.08).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".55"/>`;
 if(st==1){if(part=='back')return '';return P(`M${U(-.18,-.92)}Q${U(-.1,-1.38)} ${U(.32,-1.22)}Q${U(.08,-1.12)} ${U(.1,-.92)}Z`)}
 const s=acc;
 if(part=='back'){
  if(s==2)return P(`M${U(-1.12,-.3)}L${U(-1.18,1.45)}Q${U(-.9,1.55)} ${U(-.6,1.4)}L${U(-.55,.8)}L${U(.55,.8)}L${U(.6,1.4)}Q${U(.9,1.55)} ${U(1.18,1.45)}L${U(1.12,-.3)}Z`);
  if(s==3){let g=C(0,-.3,1.16);for(let i=0;i<9;i++){const a=i/9*6.283;g+=C(Math.cos(a)*1.12,-.3+Math.sin(a)*1.02,.4)}return g}
  if(s==5)return P(`M${U(.62,-.8)}C${U(1.5,-.95)} ${U(1.62,.25)} ${U(1.28,.95)}C${U(1.12,.35)} ${U(.98,-.15)} ${U(.72,-.3)}Z`)+`<circle cx="${(hx+.86*hr).toFixed(1)}" cy="${(hy-.68*hr).toFixed(1)}" r="${(hr*.11).toFixed(1)}" fill="#ff6f91"/>`;
  if(s==6)return P(`M${U(-1.13,-.1)}C${U(-1.22,-1.3)} ${U(1.22,-1.3)} ${U(1.13,-.1)}L${U(1.16,.78)}Q${U(.96,.9)} ${U(.74,.74)}L${U(-.74,.74)}Q${U(-.96,.9)} ${U(-1.16,.78)}Z`);
  if(s==7)return C(0,-1.1,.42);
  if(s==9)return P(`M${U(-1.1,-.3)}C${U(-1.5,.4)} ${U(-1.1,.9)} ${U(-1.45,1.5)}C${U(-.9,1.7)} ${U(-.6,1.2)} ${U(-.5,.9)}L${U(.5,.9)}C${U(.6,1.2)} ${U(.9,1.7)} ${U(1.45,1.5)}C${U(1.1,.9)} ${U(1.5,.4)} ${U(1.1,-.3)}Z`);
  if(s==11)return P(`M${U(-.8,-.6)}C${U(-1.7,-.65)} ${U(-1.78,.5)} ${U(-1.45,1.3)}C${U(-1.3,.6)} ${U(-1.15,.1)} ${U(-.92,-.12)}Z`)+P(`M${U(.8,-.6)}C${U(1.7,-.65)} ${U(1.78,.5)} ${U(1.45,1.3)}C${U(1.3,.6)} ${U(1.15,.1)} ${U(.92,-.12)}Z`)+[-.9,.9].map(a=>`<circle cx="${(hx+a*hr).toFixed(1)}" cy="${(hy-.5*hr).toFixed(1)}" r="${(hr*.11).toFixed(1)}" fill="#ff6f91"/>`).join('');
  return ''}
 if(s==1){const pt=[[-1.05,.05],[-1.28,-.48],[-.88,-.55],[-1,-1.12],[-.46,-.86],[-.32,-1.48],[.04,-.96],[.36,-1.48],[.5,-.86],[1,-1.12],[.88,-.55],[1.28,-.48],[1.05,.05],[.8,-.32],[.5,-.24],[.22,-.48],[-.12,-.3],[-.45,-.48],[-.78,-.3]];return P('M'+pt.map(([a,b])=>U(a,b)).join('L')+'Z')}
 if(s==2)return P(F_PART)+HL;
 if(s==3)return P(F_SMOOTH)+[[-.72,-.6],[-.34,-.8],[.06,-.86],[.46,-.78],[.8,-.55]].map(([a,b])=>C(a,b,.3)).join('');
 if(s==4)return `<path d="${F_SMOOTH}" fill="${hc}" opacity=".22"/>`+P(`M${U(-.28,-.72)}C${U(-.36,-1.5)} ${U(-.1,-1.86)} ${U(.06,-1.98)}C${U(.26,-1.72)} ${U(.42,-1.3)} ${U(.28,-.72)}Z`);
 if(s==5||s==9)return P(F_SWEEP)+HL;
 if(s==6||s==11)return P(F_BANGS)+HL;
 if(s==7)return P(F_SMOOTH)+HL;
 if(s==8)return P(`M${U(-1.06,.1)}C${U(-1.3,-.6)} ${U(-.9,-1.3)} ${U(-.3,-1.15)}C${U(-.1,-1.45)} ${U(.5,-1.4)} ${U(.6,-1.05)}C${U(1.2,-1.1)} ${U(1.3,-.4)} ${U(1.06,.1)}C${U(.95,-.2)} ${U(.8,-.3)} ${U(.7,-.25)}L${U(.55,-.5)}L${U(.3,-.28)}L${U(.05,-.55)}L${U(-.2,-.3)}L${U(-.5,-.52)}L${U(-.7,-.25)}C${U(-.85,-.3)} ${U(-.95,-.15)} ${U(-1.06,.1)}Z`)+HL;
 if(s==10)return P(`M${U(-1.04,0)}C${U(-1.15,-.9)} ${U(-.6,-1.25)} ${U(-.1,-1.2)}C${U(.3,-1.65)} ${U(1.2,-1.55)} ${U(1.1,-.85)}C${U(1.15,-.5)} ${U(1.1,-.2)} ${U(1.04,0)}C${U(.9,-.45)} ${U(.5,-.6)} ${U(.2,-.62)}C${U(-.3,-.65)} ${U(-.8,-.5)} ${U(-1.04,0)}Z`)+`<path d="M${U(.05,-1.25)}Q${U(.5,-1.5)} ${U(.9,-1.3)}" stroke="${pShade(hc,.45)}" stroke-width="${(hr*.08).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".6"/>`;
 return P(F_CAP)+HL}
function pHat(t,hx,hy,hr,c,c2){const U=(a,b)=>(hx+a*hr).toFixed(1)+' '+(hy+b*hr).toFixed(1),X=a=>(hx+a*hr).toFixed(1),Y=b=>(hy+b*hr).toFixed(1),R=v=>(v*hr).toFixed(1),ol=pShade(c,-.45),sw=(hr*.06).toFixed(1),A=`stroke="${ol}" stroke-width="${sw}" stroke-linejoin="round"`;
 if(t=='beanie')return `<path d="M${U(-1.1,-.22)}C${U(-1.12,-1.38)} ${U(1.12,-1.38)} ${U(1.1,-.22)}Z" fill="${c}" ${A}/><path d="M${U(-.5,-.3)}L${U(-.45,-1.05)}M${U(0,-.3)}L${U(0,-1.2)}M${U(.5,-.3)}L${U(.45,-1.05)}" stroke="${ol}" stroke-width="${sw}" opacity=".35"/><path d="M${U(-1.14,-.42)}Q${U(0,-.56)} ${U(1.14,-.42)}L${U(1.14,-.14)}Q${U(0,-.28)} ${U(-1.14,-.14)}Z" fill="${pShade(c,-.12)}" ${A}/><circle cx="${X(0)}" cy="${Y(-1.3)}" r="${R(.2)}" fill="${pShade(c,.25)}" ${A}/>`;
 if(t=='beret')return `<ellipse cx="${X(.14)}" cy="${Y(-.86)}" rx="${R(1.1)}" ry="${R(.42)}" transform="rotate(-10 ${X(.14)} ${Y(-.86)})" fill="${c}" ${A}/><rect x="${X(.12)}" y="${Y(-1.42)}" width="${R(.12)}" height="${R(.2)}" rx="${R(.05)}" fill="${c}"/>`;
 if(t=='cowboy')return `<ellipse cx="${X(0)}" cy="${Y(-.55)}" rx="${R(1.62)}" ry="${R(.3)}" fill="${c}" ${A}/><path d="M${U(-.72,-.6)}C${U(-.8,-1.42)} ${U(-.3,-1.3)} ${U(0,-1.15)}C${U(.3,-1.3)} ${U(.8,-1.42)} ${U(.72,-.6)}Z" fill="${c}" ${A}/><path d="M${U(-.74,-.74)}Q${U(0,-.66)} ${U(.74,-.74)}L${U(.72,-.6)}Q${U(0,-.52)} ${U(-.72,-.6)}Z" fill="${pShade(c,-.35)}"/>`;
 if(t=='cap')return `<path d="M${U(-1.06,-.28)}C${U(-1.06,-1.32)} ${U(1.06,-1.32)} ${U(1.06,-.28)}Z" fill="${c}" ${A}/><path d="M${U(-1.06,-.3)}Q${U(-1.75,-.24)} ${U(-1.62,-.06)}Q${U(-.8,-.14)} ${U(.3,-.3)}Z" fill="${pShade(c,-.12)}" ${A}/><circle cx="${X(0)}" cy="${Y(-1.08)}" r="${R(.1)}" fill="${pShade(c,-.2)}"/>`;
 if(t=='fedora'){const b=c2&&c2!=c?c2:pShade(c,-.4);return `<ellipse cx="${X(0)}" cy="${Y(-.62)}" rx="${R(1.42)}" ry="${R(.26)}" fill="${c}" ${A}/><path d="M${U(-.86,-.62)}L${U(-.76,-1.32)}Q${U(0,-1.08)} ${U(.76,-1.32)}L${U(.86,-.62)}Z" fill="${c}" ${A}/><path d="M${U(-.84,-.8)}L${U(.84,-.8)}L${U(.86,-.62)}L${U(-.86,-.62)}Z" fill="${b}"/>`}
 if(t=='band')return `<path d="M${U(-1.04,-.42)}Q${U(0,-.62)} ${U(1.04,-.42)}L${U(1.04,-.24)}Q${U(0,-.44)} ${U(-1.04,-.24)}Z" fill="${c}" ${A}/>`;
 if(t=='flower'){let g='';for(let i=0;i<5;i++){const a=i*1.2566;g+=`<circle cx="${X(.78+Math.cos(a)*.2)}" cy="${Y(-.72+Math.sin(a)*.2)}" r="${R(.17)}" fill="${c}" ${A}/>`}return g+`<circle cx="${X(.78)}" cy="${Y(-.72)}" r="${R(.11)}" fill="#ffd23f"/>`}
 if(t=='straw')return `<ellipse cx="${X(0)}" cy="${Y(-.6)}" rx="${R(1.52)}" ry="${R(.3)}" fill="#e8c77a" stroke="#a8823a" stroke-width="${sw}"/><path d="M${U(-.78,-.62)}C${U(-.8,-1.3)} ${U(.8,-1.3)} ${U(.78,-.62)}Z" fill="#e8c77a" stroke="#a8823a" stroke-width="${sw}"/><path d="M${U(-.8,-.78)}Q${U(0,-.72)} ${U(.8,-.78)}L${U(.78,-.62)}Q${U(0,-.56)} ${U(-.78,-.62)}Z" fill="${c}"/>`;
 if(t=='crown')return `<path d="M${U(-.75,-.72)}L${U(-.88,-1.5)}L${U(-.42,-1.1)}L${U(0,-1.62)}L${U(.42,-1.1)}L${U(.88,-1.5)}L${U(.75,-.72)}Z" fill="#ffd23f" stroke="#b37a00" stroke-width="${sw}" stroke-linejoin="round"/><circle cx="${X(0)}" cy="${Y(-.98)}" r="${R(.11)}" fill="#ff4f6d"/><circle cx="${X(-.45)}" cy="${Y(-.9)}" r="${R(.08)}" fill="#3a86ff"/><circle cx="${X(.45)}" cy="${Y(-.9)}" r="${R(.08)}" fill="#3a86ff"/>`;
 return ''}
let PUID=0;
function petVec(sp,st,skin,o){o=o||{};const S=SPC[sp]||SPC[0],uid=++PUID,K=SKINS[skin]||SKINS.base,r=S[1];
 let g=`<svg viewBox="${o.fit?pFitVB(st):'0 0 200 200'}" class="psvg" aria-hidden="true">`;
 if(st==0)return g+pEgg(r,o.p||0,uid)+'</svg>';
 const defs=[],f=v=>(+v).toFixed(1),skc=PSKN[S[2]]||PSKN[1],hc=S[4],leg=st==4,mood=o.mood||(leg?'rock':''),[o1,o2,pk]=K.out||[S[6],S[7],S[8]],
  pants=pk=='skin'?skc:pk,gcol=K.g||S[12],ot=st==2?(sp%3==0?'tee':'hoodie'):S[5],efc=r==3?'#f5b700':PEFC[S[13]]||'#4f8ff7',
  hat=K.acc=='beanie'?'beanie':st>=3?(r==3&&leg?'crown':S[9]):'',hatc=K.acc=='beanie'?'#e85d75':S[14]||o2,
  eye=K.acc=='shades'?'shades':st>=3?S[10]:st==2&&S[10]=='round'?'round':'',OL=c=>pShade(c,-.45);
 const L=st==1?{hx:100,hy:98,hr:38}:st==2?{hx:100,hy:72,hr:33,ty:104,tb:150,fy:182}:{hx:100,hy:62,hr:31,ty:94,tb:148,fy:184};
 const{hx,hy,hr}=L;
 /* 무대 배경 */
 let bg='';
 if(leg){defs.push(`<linearGradient id="sl${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${efc}" stop-opacity="0"/><stop offset=".3" stop-color="${efc}" stop-opacity=".26"/><stop offset="1" stop-color="${efc}" stop-opacity=".06"/></linearGradient>`);
  bg+=`<path d="M84 -12L116 -12L170 194L30 194Z" fill="url(#sl${uid})"/><ellipse cx="100" cy="189" rx="72" ry="9" fill="${efc}" opacity=".22"/>`;
  bg+=`<g><rect x="138" y="128" width="36" height="58" rx="4" fill="#26262e" stroke="#101014" stroke-width="2"/><rect x="142" y="140" width="28" height="42" rx="2" fill="#3a3a44"/><path d="M142 147H170M142 154H170M142 161H170M142 168H170M142 175H170" stroke="#2a2a32" stroke-width="1.5"/><rect x="141" y="131" width="30" height="5" rx="1.5" fill="#bfa36a"/><circle cx="146" cy="133.5" r="1.2" fill="#222"/><circle cx="151" cy="133.5" r="1.2" fill="#222"/><circle cx="156" cy="133.5" r="1.2" fill="#222"/></g>`}
 if(r==3&&st>=3||K.spark){defs.push(`<radialGradient id="pa${uid}"><stop offset="0" stop-color="#fff3a0" stop-opacity=".9"/><stop offset=".6" stop-color="#ffcf33" stop-opacity=".25"/><stop offset="1" stop-color="#ffcf33" stop-opacity="0"/></radialGradient>`);bg=`<circle class="paura" cx="100" cy="104" r="94" fill="url(#pa${uid})"/>`+bg;
  if(r==3&&leg){let ry='';for(let i=0;i<12;i++){const a=i*.5236,x1=100+Math.cos(a)*40,y1=100+Math.sin(a)*40,x2=100+Math.cos(a-.08)*110,y2=100+Math.sin(a-.08)*110,x3=100+Math.cos(a+.08)*110,y3=100+Math.sin(a+.08)*110;ry+=`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}Z`}bg=`<path d="${ry}" fill="#ffd23f" opacity=".22"/>`+bg}}
 else if(r==2&&st>=3){defs.push(`<radialGradient id="pa${uid}"><stop offset="0" stop-color="${efc}" stop-opacity=".42"/><stop offset="1" stop-color="${efc}" stop-opacity="0"/></radialGradient>`);bg=`<circle cx="100" cy="104" r="90" fill="url(#pa${uid})"/>`+bg}
 let b=`<ellipse cx="100" cy="188" rx="${st==1?30:38}" ry="6" fill="#000" opacity=".13"/><g class="pbd">`;
 const TP=st>=2?`M74 ${L.ty+12}Q76 ${L.ty} 100 ${L.ty-1}Q124 ${L.ty} 126 ${L.ty+12}L124 ${L.tb}Q100 ${L.tb+4} 76 ${L.tb}Z`:'';
 /* 망토 · 뒷머리 */
 if(st>=3&&ot=='cape')b+=`<path d="M78 ${L.ty+4}Q58 ${L.ty+40} 46 ${L.fy+2}L154 ${L.fy+2}Q142 ${L.ty+40} 122 ${L.ty+4}Z" fill="${o2}" stroke="${OL(o2)}" stroke-width="2.4" stroke-linejoin="round"/>`;
 b+=pHair(st,hx,hy,hr,hc,'back',S[3]);
 /* 몸 */
 let sleeve=o1;
 if(st==1){b+=`<ellipse cx="86" cy="177" rx="10" ry="7" fill="${o1}" stroke="${OL(o1)}" stroke-width="2.4"/><ellipse cx="114" cy="177" rx="10" ry="7" fill="${o1}" stroke="${OL(o1)}" stroke-width="2.4"/><ellipse cx="100" cy="152" rx="28" ry="25" fill="${o1}" stroke="${OL(o1)}" stroke-width="2.6"/><ellipse cx="100" cy="158" rx="15" ry="12" fill="${pShade(o1,.4)}" opacity=".9"/>`}
 else{const{ty,tb,fy}=L,lw=st==2?13:15,legs=leg?[[90,tb-2,80,fy-4],[110,tb-2,122,fy-4]]:[[91,tb-2,90,fy-4],[109,tb-2,110,fy-4]],shoe=pk=='skin'?'#7a2b2b':'#2b2b33';
  legs.forEach(([x1,y1,x2,y2])=>{b+=`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${OL(pants)}" stroke-width="${lw+3}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${pants}" stroke-width="${lw}" stroke-linecap="round"/>`});
  legs.forEach(([,,x2,y2],i)=>{b+=`<ellipse cx="${x2+(i?3:-3)}" cy="${y2+3}" rx="9.5" ry="5.2" fill="${shoe}"/>`});
  defs.push(`<clipPath id="tc${uid}"><path d="${TP}"/></clipPath>`);
  const base=ot=='vest'?o2:o1;b+=`<path d="${TP}" fill="${base}" stroke="${OL(base)}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const V=`<path d="M93 ${ty-.5}Q100 ${ty+8} 107 ${ty-.5}Z" fill="${skc}"/>`;let d='';
  if(ot=='tee')d=V+(st>=3?pStar(111,ty+22,6,o2):'');
  else if(ot=='tank'){d=`<path d="M86 ${ty}Q100 ${ty+15} 114 ${ty}Z" fill="${skc}"/>`+pFx('bolt',110,ty+26,6,o2);sleeve=skc}
  else if(ot=='leather'||ot=='denim')d=`<path d="M93 ${ty} L107 ${ty} L105 ${tb} L95 ${tb}Z" fill="${o2}"/><path d="M93 ${ty}L87 ${ty+18}L95 ${ty+22}ZM107 ${ty}L113 ${ty+18}L105 ${ty+22}Z" fill="${pShade(o1,.18)}" stroke="${OL(o1)}" stroke-width="1"/>`+(ot=='denim'?`<rect x="79" y="${ty+14}" width="11" height="6" rx="1.5" fill="none" stroke="${pShade(o1,.4)}" stroke-width="1.2"/><rect x="110" y="${ty+14}" width="11" height="6" rx="1.5" fill="none" stroke="${pShade(o1,.4)}" stroke-width="1.2"/>`:`<circle cx="80" cy="${ty+7}" r="1.4" fill="#d9dde3"/><circle cx="120" cy="${ty+7}" r="1.4" fill="#d9dde3"/>`);
  else if(ot=='flannel'){let l='';for(let x=78;x<=122;x+=8)l+=`M${x} ${ty-2}V${tb+4}`;for(let y=ty+5;y<=tb;y+=9)l+=`M72 ${y}H128`;d=`<g clip-path="url(#tc${uid})"><path d="${l}" stroke="${o2}" stroke-width="2.4" opacity=".55"/></g>`+V}
  else if(ot=='suit')d=`<path d="M91 ${ty}L109 ${ty}L100 ${ty+26}Z" fill="#f7f7f2"/><path d="M98.6 ${ty+3}L101.4 ${ty+3}L103 ${ty+22}L100 ${ty+27}L97 ${ty+22}Z" fill="${o2}"/><path d="M91 ${ty}L97 ${ty+26}M109 ${ty}L103 ${ty+26}" stroke="${OL(o1)}" stroke-width="1.4" fill="none"/>`;
  else if(ot=='hoodie')d=`<path d="M82 ${ty+2}Q100 ${ty+15} 118 ${ty+2}Q100 ${ty-8} 82 ${ty+2}Z" fill="${pShade(o1,-.15)}"/><path d="M95 ${ty+7}L94 ${ty+21}M105 ${ty+7}L106 ${ty+21}" stroke="${o2}" stroke-width="1.6" stroke-linecap="round"/><path d="M86 ${tb-16}H114L117 ${tb-2}H83Z" fill="${pShade(o1,-.08)}" stroke="${OL(o1)}" stroke-width="1"/>`;
  else if(ot=='hawaii'){let fl='';[[82,ty+10],[113,ty+8],[96,ty+24],[118,ty+30],[84,ty+36],[106,ty+44]].forEach(([x,y])=>{fl+=pFx('petal',x,y,4.4,o2)});d=`<g clip-path="url(#tc${uid})">${fl}</g>`+V}
  else if(ot=='ruffle'){for(let i=0;i<5;i++){const y=ty+4+i*7;d+=`<path d="M94 ${y}Q100 ${y+6} 106 ${y}" stroke="${o2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}d=V+d}
  else if(ot=='vest'){d=`<path d="M74 ${ty+12}Q76 ${ty} 92 ${ty}L99 ${tb}L76 ${tb}Z" fill="${o1}" stroke="${OL(o1)}" stroke-width="1.4"/><path d="M126 ${ty+12}Q124 ${ty} 108 ${ty}L101 ${tb}L124 ${tb}Z" fill="${o1}" stroke="${OL(o1)}" stroke-width="1.4"/><circle cx="104" cy="${ty+22}" r="1.3" fill="${OL(o1)}"/><circle cx="105" cy="${ty+32}" r="1.3" fill="${OL(o1)}"/>`+V;sleeve=o2}
  else if(ot=='turtle')d=`<rect x="89" y="${ty-7}" width="22" height="11" rx="4.5" fill="${pShade(o1,-.1)}" stroke="${OL(o1)}" stroke-width="1.2"/>`;
  else if(ot=='cape')d=`<path d="M100 ${ty}V${tb}" stroke="${o2}" stroke-width="3"/><path d="M78 ${ty+4}L92 ${ty-6}L94 ${ty+8}ZM122 ${ty+4}L108 ${ty-6}L106 ${ty+8}Z" fill="${o2}" stroke="${OL(o2)}" stroke-width="1"/>`;
  else if(ot=='dress')d=`<path d="M78 ${tb-10}L122 ${tb-10}L134 ${tb+16}Q100 ${tb+22} 66 ${tb+16}Z" fill="${o1}" stroke="${OL(o1)}" stroke-width="2.2" stroke-linejoin="round"/><rect x="77" y="${tb-13}" width="46" height="4.5" rx="2" fill="${o2}"/>`+V;
  b+=d;
  if(K.acc!='headset'&&st==2)b+=`<path d="M${hx-hr*.78} ${ty-2}Q${hx} ${ty+11} ${hx+hr*.78} ${ty-2}" stroke="#2a2d36" stroke-width="3.6" fill="none"/><circle cx="${f(hx-hr*.8)}" cy="${ty-3}" r="5" fill="${o2}" stroke="#2a2d36" stroke-width="2"/><circle cx="${f(hx+hr*.8)}" cy="${ty-3}" r="5" fill="${o2}" stroke="#2a2d36" stroke-width="2"/>`}
 if(K.acc=='bandana'){const ny=hy+hr*.86;b+=`<path d="M${f(hx-hr*.62)} ${f(ny)}Q${hx} ${f(ny+4)} ${f(hx+hr*.62)} ${f(ny)}L${hx} ${f(ny+hr*.6)}Z" fill="#d63c3c" stroke="#8a1f1f" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${f(hx-hr*.18)}" cy="${f(ny+hr*.16)}" r="1.4" fill="#fff"/><circle cx="${f(hx+hr*.16)}" cy="${f(ny+hr*.12)}" r="1.4" fill="#fff"/><circle cx="${hx}" cy="${f(ny+hr*.34)}" r="1.4" fill="#fff"/>`}
 /* 얼굴 */
 const ey=hy+hr*.16,ex=hr*.37,erx=hr*(st==1?.15:.125),ery=hr*(st==1?.19:.16),my=hy+hr*.52,sw=f(hr*.065);
 b+=[-1,1].map(s=>`<circle cx="${f(hx+s*hr*.97)}" cy="${f(hy+hr*.12)}" r="${f(hr*.17)}" fill="${skc}" stroke="${OL(skc)}" stroke-width="2"/>`).join('');
 b+=`<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${skc}" stroke="${OL(skc)}" stroke-width="2.4"/>`;
 b+=[-1,1].map(s=>`<ellipse cx="${f(hx+s*hr*.62)}" cy="${f(hy+hr*.5)}" rx="${f(hr*.16)}" ry="${f(hr*.1)}" fill="#ff8fab" opacity=".5"/>`).join('');
 const bc=pShade(hc,-.2);
 b+=[-1,1].map(s=>{const x=hx+s*ex;return leg?`<path d="M${f(x-s*erx*1.5)} ${f(ey-ery*2.2)}L${f(x+s*erx*1.2)} ${f(ey-ery*1.6)}" stroke="${bc}" stroke-width="${f(hr*.075)}" stroke-linecap="round"/>`:`<path d="M${f(x-erx*1.3)} ${f(ey-ery*1.85)}Q${f(x)} ${f(ey-ery*2.25)} ${f(x+erx*1.3)} ${f(ey-ery*1.85)}" stroke="${bc}" stroke-width="${f(hr*.06)}" fill="none" stroke-linecap="round"/>`}).join('');
 if(mood=='happy')b+=[-1,1].map(s=>{const x=hx+s*ex;return `<path d="M${f(x-erx*1.1)} ${f(ey+1)}Q${f(x)} ${f(ey-ery*1.1)} ${f(x+erx*1.1)} ${f(ey+1)}" stroke="#2a2533" stroke-width="${f(hr*.08)}" fill="none" stroke-linecap="round"/>`}).join('');
 else if(mood=='sleep')b+=[-1,1].map(s=>{const x=hx+s*ex;return `<path d="M${f(x-erx*1.1)} ${f(ey)}Q${f(x)} ${f(ey+ery*.8)} ${f(x+erx*1.1)} ${f(ey)}" stroke="#2a2533" stroke-width="${f(hr*.075)}" fill="none" stroke-linecap="round"/>`}).join('')+`<text x="${f(hx+hr*1.1)}" y="${f(hy-hr*.9)}" font-size="14" font-weight="700" fill="#8a94a6">z</text><text x="${f(hx+hr*1.4)}" y="${f(hy-hr*1.3)}" font-size="10" font-weight="700" fill="#8a94a6">z</text>`;
 else b+=`<g class="peye" style="transform-origin:${hx}px ${f(ey)}px">`+[-1,1].map(s=>{const x=hx+s*ex;return `<ellipse cx="${f(x)}" cy="${f(ey)}" rx="${f(erx)}" ry="${f(ery)}" fill="#2a2533"/><circle cx="${f(x-erx*.35)}" cy="${f(ey-ery*.42)}" r="${f(erx*.45)}" fill="#fff"/><circle cx="${f(x+erx*.35)}" cy="${f(ey+ery*.4)}" r="${f(erx*.2)}" fill="#fff"/>`}).join('')+'</g>';
 b+=mood=='rock'?`<path d="M${f(hx-hr*.2)} ${f(my-hr*.05)}Q${hx} ${f(my+hr*.42)} ${f(hx+hr*.2)} ${f(my-hr*.05)}Z" fill="#b83a52" stroke="${OL(skc)}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="${hx}" cy="${f(my+hr*.2)}" rx="${f(hr*.09)}" ry="${f(hr*.06)}" fill="#ff8a9a"/>`
  :mood=='happy'||mood=='prac'?`<path d="M${f(hx-hr*.16)} ${f(my-hr*.02)}Q${hx} ${f(my+hr*.3)} ${f(hx+hr*.16)} ${f(my-hr*.02)}Z" fill="#c94a5e" stroke="${OL(skc)}" stroke-width="1.5" stroke-linejoin="round"/>`
  :`<path d="M${f(hx-hr*.12)} ${f(my)}Q${hx} ${f(my+hr*.12)} ${f(hx+hr*.12)} ${f(my)}" stroke="${OL(skc)}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
 b+=pHair(st,hx,hy,hr,hc,'front',S[3]);
 if(hat)b+=pHat(hat,hx,hy,hr,hatc,o2);
 if(eye=='round')b+=[-1,1].map(s=>`<circle cx="${f(hx+s*ex)}" cy="${f(ey)}" r="${f(hr*.23)}" fill="#fff" fill-opacity=".14" stroke="#2a2533" stroke-width="${f(hr*.055)}"/>`).join('')+`<path d="M${f(hx-ex+hr*.23)} ${f(ey)}Q${hx} ${f(ey-hr*.07)} ${f(hx+ex-hr*.23)} ${f(ey)}" stroke="#2a2533" stroke-width="${f(hr*.05)}" fill="none"/>`;
 else if(eye=='shades')b+=[-1,1].map(s=>`<rect x="${f(hx+s*ex-hr*.27)}" y="${f(ey-hr*.17)}" width="${f(hr*.54)}" height="${f(hr*.34)}" rx="${f(hr*.12)}" fill="#1d1f27"/><path d="M${f(hx+s*ex-hr*.17)} ${f(ey-hr*.07)}L${f(hx+s*ex-hr*.05)} ${f(ey-hr*.1)}" stroke="#fff" stroke-width="${f(hr*.05)}" stroke-linecap="round" opacity=".65"/>`).join('')+`<path d="M${f(hx-ex+hr*.27)} ${f(ey-hr*.05)}H${f(hx+ex-hr*.27)}" stroke="#1d1f27" stroke-width="${f(hr*.07)}"/>`;
 else if(eye=='star')b+=[-1,1].map(s=>pStar(hx+s*ex,ey,hr*.28,'#ffd23f').replace('/>',` stroke="#2a2533" stroke-width="${f(hr*.04)}"/>`)).join('')+`<path d="M${f(hx-ex+hr*.2)} ${f(ey)}H${f(hx+ex-hr*.2)}" stroke="#2a2533" stroke-width="${f(hr*.05)}"/>`;
 if(K.acc=='headset')b+=`<path d="M${f(hx-hr*1.02)} ${f(hy+hr*.05)}Q${f(hx-hr*1.12)} ${f(hy-hr*1.38)} ${hx} ${f(hy-hr*1.34)}Q${f(hx+hr*1.12)} ${f(hy-hr*1.38)} ${f(hx+hr*1.02)} ${f(hy+hr*.05)}" stroke="#2a2d36" stroke-width="${f(hr*.14)}" fill="none"/>`+[-1,1].map(s=>`<rect x="${f(hx+s*hr*1.03-hr*.16)}" y="${f(hy-hr*.2)}" width="${f(hr*.32)}" height="${f(hr*.6)}" rx="${f(hr*.12)}" fill="#2a2d36"/><rect x="${f(hx+s*hr*1.03-hr*.07)}" y="${f(hy-hr*.1)}" width="${f(hr*.14)}" height="${f(hr*.4)}" rx="${f(hr*.06)}" fill="${o2}"/>`).join('');
 /* 건반 · 팔 */
 const kt=st==1?'toy':st==2?'syn':S[11],kx=100,ky=st==1?168:st==2?144:140,ks=st==1?1:st==2?.82:1,yh=ky-2*ks;
 b+=`<g transform="translate(${kx} ${ky}) scale(${ks})">${pKeys(kt,gcol,uid,defs)}</g>`;
 const aw=st==1?9:st==2?10:11,sy=st==1?146:L.ty+11,sx=st==1?22:st==2?22:24,arm=(x1,y1,cx,cy,x2,y2,c)=>`<path d="M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}" stroke="${OL(c)}" stroke-width="${aw+3}" fill="none" stroke-linecap="round"/><path d="M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}" stroke="${c}" stroke-width="${aw}" fill="none" stroke-linecap="round"/>`,hand=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(aw*.55)}" fill="${skc}" stroke="${OL(skc)}" stroke-width="1.6"/>`;
 [-1,1].forEach(s=>{const x1=100+s*sx,x2=100+s*(st==1?13:20),y2=yh-(kt=='key'?s*8:0);b+=`<g class="pstr" style="transform-origin:${x1}px ${sy}px${s>0?';animation-delay:-.17s':''}">${arm(x1,sy,x1+s*15,(sy+y2)/2+4,x2,y2,sleeve)}${hand(x2,y2)}</g>`});
 if(K.acc=='metro')b+=`<g><path d="M22 188L31 152H43L52 188Z" fill="#8a4a22" stroke="#4a2410" stroke-width="2" stroke-linejoin="round"/><path d="M29 180L34 159H40L45 180Z" fill="#f4ead2"/><path d="M37 179L45 156" stroke="#2a2533" stroke-width="1.8" stroke-linecap="round"/><circle cx="42.4" cy="163.5" r="2.6" fill="#e0b040" stroke="#2a2533" stroke-width="1"/></g>`;
 b+='</g>';
 let fx='';
 if(leg)[[26,56,10],[172,34,9],[180,110,8],[22,122,8],[52,20,7],[150,14,8]].forEach(([x,y,s],i)=>{fx+=`<g class="pspk" style="animation-delay:${i*.3}s">${pFx(S[13],x,y,s,efc)}</g>`});
 if(r==3&&st>=3||K.spark)[[34,70],[166,60],[170,150],[30,146]].forEach(([x,y],i)=>{fx+=`<g class="pspk" style="animation-delay:${i*.35}s">${pStar(x,y,6,'#fff6b0')}</g>`});
 return g+(defs.length?`<defs>${defs.join('')}</defs>`:'')+bg+b+fx+'</svg>'}

/* ===== 픽셀(도트) 피아니스트: 48×48 칸에 직접 찍어요 ===== */
const PXO='#2a2230';
function pMix(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),m=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return '#'+((1<<24)+(m(16)<<16)+(m(8)<<8)+m(0)).toString(16).slice(1)}
const PXFX={note:['..##.','..#.#','..#..','###..','##...'],fire:['..#..','.##..','.#y#.','#yyy#','.###.'],bolt:['..##','.##.','####','.##.','##..'],star:['..#..','.###.','#####','.###.','.#.#.'],
 heart:['.#.#.','#####','#####','.###.','..#..'],petal:['.#.','#y#','.#.'],bubble:['.##.','#w.#','#..#','.##.'],spark:['..#..','..#..','##y##','..#..','..#..']};
let PXC=new Map();
function petPix(sp,st,skin,o){o=o||{};const key=[sp,st,skin,o.mood||'',o.fit?1:0,st==0?Math.floor((o.p||0)*10):0].join('|');if(PXC.has(key))return PXC.get(key);
 const out=pxDraw(sp,st,skin,o);if(PXC.size>500)PXC=new Map();PXC.set(key,out);return out}
function pxDraw(sp,st,skin,o){const S=SPC[sp]||SPC[0],K=SKINS[skin]||SKINS.base,r=S[1],W=48,H=48,buf=new Array(W*H).fill(null);
 const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(c&&x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=c},R=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,c)},
  E=(cx,cy,rx,ry,c,cond,B)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!cond||cond(x,y)))(B||P)(x,y,c)}},
  Ln=(x0,y0,x1,y1,c,t,B)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);for(let j=0;j<(t||1);j++)for(let k=0;k<(t||1);k++)(B||P)(x+k,y+j,c)}},
  M=(rows,x0,y0,map,B)=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(map[ch])(B||P)(x0+i,y0+j,map[ch])})),get=(x,y)=>x>=0&&y>=0&&x<W&&y<H?buf[y*W+x]:null;
 const outline=(b,c)=>{const add=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!b[y*W+x]){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<W&&Y<H&&b[Y*W+X]&&b[Y*W+X]!==c});if(n)add.push(y*W+x)}add.forEach(i=>b[i]=c)};
 const runs=(b,cls,extra)=>{let s='';for(let y=0;y<H;y++){let x=0;while(x<W){const c=b[y*W+x];if(!c){x++;continue}let n=1;while(x+n<W&&b[y*W+x+n]===c)n++;s+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`;x+=n}}return cls?`<g class="${cls}"${extra||''}>${s}</g>`:s};
 let defs='',bg='',fx='',eyesO=[],eyesC=[],mood=o.mood||(st==4?'rock':'');
 const svgOpen=vb=>`<svg viewBox="${vb}" class="psvg" data-px="1" shape-rendering="crispEdges" aria-hidden="true">`;
 const fitVB=(b,pad)=>{let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(b[y*W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x0>x1)return `0 0 ${W} ${H}`;const z=Math.max(x1-x0,y1-y0)+1+pad*2,cx=(x0+x1+1)/2,cy=(y0+y1+1)/2;return `${(cx-z/2).toFixed(1)} ${(cy-z/2).toFixed(1)} ${z} ${z}`};
 /* 알 */
 if(st==0){const p=o.p||0;E(24,33.5,7.6,9.6,'#f7f0e3');for(let x=17;x<=31;x++)P(x,31+((x>>1)%2),'#c9a46a');for(let x=17;x<=31;x++)P(x,32-((x>>1)%2)+1,'#d9bb85');
  [[20,27,'#7c8a99'],[28,28,'#2f7ff0'],[19,38,'#8b5cf6'],[29,37,'#e0a100']].forEach(([x,y,c])=>{R(x,y,2,2,pMix('#f7f0e3',c,.45))});
  M(['###','..#','.##','...','.#.'],23,35,{'#':'#a88a5e'});P(20,26,'#ffffff');P(21,25,'#ffffff');
  if(p>.5)M(['#','.#','#.','.#'],24,24,{'#':'#5b4a33'});if(p>.75)M(['..#','.#.','#..'],28,33,{'#':'#5b4a33'});if(p>.9)M(['#..','.#.','..#'],18,34,{'#':'#5b4a33'});
  outline(buf,PXO);const vb=o.fit?fitVB(buf,3):`0 0 ${W} ${H}`;
  return svgOpen(vb)+`<ellipse cx="24" cy="44.2" rx="8" ry="1.6" fill="#000" opacity=".14"/>`+runs(buf,'pegg'+(p>.75?' near':''),' style="transform-origin:24px 44px"')+'</svg>'}
 const skc=PSKN[S[2]]||PSKN[1],hc=S[4],[o1,o2,pk]=K.out||[S[6],S[7],S[8]],pants=pk=='skin'?skc:pk,gcol=K.g||S[12],ot=st==2?(sp%3==0?'tee':'hoodie'):S[5],efc=r==3?'#f5b700':PEFC[S[13]]||'#4f8ff7',
  hat=K.acc=='beanie'?'beanie':st>=3?(r==3&&st==4?'crown':S[9]):'',hatc=K.acc=='beanie'?'#e85d75':S[14]||o2,eye=K.acc=='shades'?'shades':st>=3?S[10]:st==2&&S[10]=='round'?'round':'',leg=st==4,bb=st==1,tn=st==2,
  cx=24,L=bb?{hy:31,rx:7,ry:6.4}:tn?{hy:21,rx:7.2,ry:6.8,ty:28,tb:36,fy:43,tw:5}:{hy:18.6,rx:7.6,ry:7.2,ty:26,tb:36,fy:43,tw:6},
  hy=L.hy,top=Math.round(hy-L.ry),xl=Math.floor(cx-L.rx),xr=Math.ceil(cx+L.rx)-1,fh=Math.round(hy-2),ey=Math.round(hy+.6),light=pShade(hc,.42),sleeve=ot=='tank'?skc:ot=='vest'?o2:o1,shoe=pk=='skin'?'#7a2b2b':'#2b2b33';
 /* 망토 · 뒷머리 */
 if(st>=3&&ot=='cape')for(let y=L.ty+1;y<=L.fy;y++){const hw=6+Math.round((y-L.ty)*.45);R(cx-hw,y,hw*2,1,y==L.fy?pShade(o2,-.2):o2)}
 const s3=S[3],cap=c=>{E(cx,hy-.8,L.rx+.7,L.ry+.5,c,(x,y)=>y<=fh-1);for(let y=fh;y<=fh+2;y++){P(xl,y,c);P(xr,y,c)}};
 if(!bb){if(s3==2)for(let y=fh;y<=hy+9;y++){R(xl-1,y,2,1,hc);R(xr,y,2,1,hc)}
  if(s3==9)for(let y=fh;y<=hy+10;y++){const w=y%3==0?1:0;R(xl-1-w,y,3,1,hc);R(xr-1+w,y,3,1,hc)}
  if(s3==3)E(cx,hy-2,L.rx+3,L.ry+2.6,hc);
  if(s3==6){for(let y=fh;y<=hy+5;y++){R(xl-1,y,2,1,hc);R(xr,y,2,1,hc)}}
  if(s3==5){Ln(xr,hy-3,xr+3,hy+3,hc,2);P(xr+1,hy-3,'#ff6f91')}
  if(s3==11){Ln(xl-1,hy-2,xl-3,hy+6,hc,2);Ln(xr+1,hy-2,xr+3,hy+6,hc,2);P(xl-1,hy-2,'#ff6f91');P(xr+1,hy-2,'#ff6f91')}}
 /* 몸 */
 if(bb){R(19,42,4,2,o1);R(25,42,4,2,o1);E(cx,39.6,5.8,4.4,o1);E(cx,40.6,3,2.2,pShade(o1,.38))}
 else{const{ty,tb,fy,tw}=L,x0=cx-tw;
  for(let y=tb+1;y<fy;y++){const d=leg?Math.floor((y-tb)/3):0;R(20-d,y,3,1,pants);R(25+d,y,3,1,pants)}
  const d2=leg?Math.floor((fy-tb)/3):0;R(19-d2,fy,4,1,shoe);R(25+d2,fy,4,1,shoe);
  const base=ot=='vest'?o2:o1;R(x0+1,ty,tw*2-2,1,base);R(x0,ty+1,tw*2,tb-ty,base);
  const sh=pShade(o1,-.22);
  if(ot=='tee'){R(cx-1,ty,2,1,skc);if(st>=3)R(cx+2,ty+3,2,2,o2)}
  else if(ot=='tank'){R(cx-2,ty,4,1,skc);R(cx-1,ty+1,2,1,skc);R(cx+2,ty+4,2,2,o2)}
  else if(ot=='leather'||ot=='denim'){R(cx-1,ty,2,tb-ty+1,o2);[[cx-2,ty+1],[cx+1,ty+1],[cx-2,ty+2],[cx+1,ty+2]].forEach(([x,y])=>P(x,y,pShade(o1,.2)));if(ot=='denim'){R(x0+1,ty+3,2,1,pShade(o1,.35));R(cx+3,ty+3,2,1,pShade(o1,.35))}else{P(x0+1,ty+1,'#d9dde3');P(cx+tw-2,ty+1,'#d9dde3')}}
  else if(ot=='flannel'){for(let y=ty;y<=tb;y++)for(let x=x0;x<x0+tw*2;x++)if((x%3==0||y%3==0)&&get(x,y)==o1)P(x,y,pMix(o1,o2,.55));R(cx-1,ty,2,1,skc)}
  else if(ot=='suit'){R(cx-1,ty,2,1,'#f4f4f0');R(cx-1,ty+1,2,4,o2);[[cx-2,ty],[cx+1,ty],[cx-2,ty+1],[cx+1,ty+1],[cx-2,ty+2],[cx+1,ty+2]].forEach(([x,y])=>P(x,y,'#f4f4f0'))}
  else if(ot=='hoodie'){R(cx-3,ty,6,1,sh);P(cx-1,ty+1,o2);P(cx,ty+1,o2);R(cx-2,tb-2,4,2,pShade(o1,-.1))}
  else if(ot=='hawaii'){for(let y=ty;y<=tb;y++)for(let x=x0;x<x0+tw*2;x++)if((x+y*2)%5==0)P(x,y,o2);R(cx-1,ty,2,1,skc)}
  else if(ot=='ruffle'){R(cx-1,ty,2,1,skc);for(let y=ty+1;y<=tb;y++){P(cx-1+(y%2),y,o2);P(cx-((y+1)%2),y,pMix(o1,o2,.5))}}
  else if(ot=='vest'){for(let y=ty;y<=tb;y++){R(x0,y,tw-1,1,o1);R(cx+1,y,tw-1,1,o1)}R(cx-1,ty,2,1,skc)}
  else if(ot=='turtle')R(cx-3,ty,6,1,sh);
  else if(ot=='cape'){for(let y=ty;y<=tb;y++)P(cx-1,y,o2);R(x0,ty,2,2,o2);R(cx+tw-2,ty,2,2,o2)}
  else if(ot=='dress'){R(cx-1,ty,2,1,skc);R(x0,tb-2,tw*2,1,o2);for(let i=0;i<4;i++)R(x0-1-i,tb-1+i,tw*2+2+i*2,1,o1)}
  if(tn&&K.acc!='headset'){R(cx-6,ty,2,2,o2);R(cx+4,ty,2,2,o2);R(cx-4,ty+1,8,1,'#2a2d36')}}
 if(K.acc=='bandana'&&!bb){const t=L.ty;R(cx-3,t,6,1,'#d63c3c');R(cx-2,t+1,4,1,'#d63c3c');R(cx-1,t+2,2,1,'#d63c3c');P(cx-2,t,'#fff');P(cx+1,t,'#fff')}
 /* 머리 · 얼굴 */
 E(cx,hy,L.rx,L.ry,skc);
 const ex=[cx-3,cx+2];
 if(mood=='happy')ex.forEach(x=>{eyesC.push([x-1,ey+1],[x,ey],[x+1,ey+1])});
 else if(mood=='sleep')ex.forEach(x=>{eyesC.push([x-1,ey+1],[x,ey+1],[x+1,ey+1])});
 else{ex.forEach(x=>{if(bb){eyesO.push([x-1,ey,'#1e1a24'],[x,ey,'#1e1a24'],[x-1,ey+1,'#1e1a24'],[x,ey+1,'#1e1a24'],[x-1,ey,'#ffffff'])}else eyesO.push([x,ey,'#1e1a24'],[x,ey+1,'#1e1a24']);eyesC.push([x-1,ey+1],[x,ey+1],[x+1,ey+1])})}
 if(leg)ex.forEach((x,i)=>{const d=i?1:-1;P(x+d,ey-2,pShade(hc,-.3));P(x,ey-1,pShade(hc,-.3))});
 P(cx-6,ey+2,'#ff9db0');P(cx+5,ey+2,'#ff9db0');
 if(mood=='rock'){R(cx-1,ey+3,2,2,'#b83a52');P(cx-1,ey+4,'#ff8a9a')}else if(mood=='happy'||mood=='prac'){R(cx-1,ey+3,2,1,'#b83a52')}else{R(cx-1,ey+3,2,1,pShade(skc,-.38))}
 /* 앞머리 */
 if(bb){R(cx-2,top,5,1,hc);P(cx,top-1,hc);P(cx+1,top-2,hc);P(cx+2,top-2,hc)}
 else{
  if(s3==4){R(cx-1,top-4,3,fh-top+3,hc);P(cx,top-4,light)}
  else{cap(hc);P(cx-2,top+1,light);P(cx-1,top+1,light)}
  if(s3==0){for(let x=xl+1;x<=xr-1;x++)if((x-xl)%4)P(x,fh,hc);P(xl+2,fh+1,hc);P(xr-2,fh+1,hc)}
  else if(s3==1){for(let k=0;k<5;k++){const x=xl+1+k*3;P(x,top-1,hc);P(x+1,top-1,hc);P(x+1,top-2,hc)}for(let x=xl+1;x<=xr-1;x++)if((x-xl)%3!=1)P(x,fh,hc)}
  else if(s3==2||s3==9){for(let x=xl+1;x<=xr-1;x++)if(x<cx-1||x>cx)P(x,fh,hc);R(xl+1,fh+1,2,1,hc);R(xr-2,fh+1,2,1,hc)}
  else if(s3==3){for(let x=xl;x<=xr;x++)P(x,fh,hc);for(let x=xl;x<=xr;x+=2)P(x,fh+1,hc)}
  else if(s3==5){for(let x=xl;x<=cx+3;x++)P(x,fh,hc);R(xl,fh+1,3,1,hc)}
  else if(s3==6||s3==11){for(let x=xl;x<=xr;x++){P(x,fh,hc);if(x>xl&&x<xr&&x%2)P(x,fh+1,hc)}}
  else if(s3==7){E(cx,top-2.4,2.6,2.2,hc);R(cx-1,top-1,2,1,'#ff6f91');for(let x=xl+1;x<=xr-1;x++)if(Math.abs(x-cx+.5)>1.5)P(x,fh,hc)}
  else if(s3==8){P(xl+2,top-1,hc);P(cx,top-1,hc);P(xr-2,top-1,hc);for(let x=xl;x<=xr;x++)P(x,fh,hc);for(let x=xl+1;x<=xr-1;x+=2)P(x,fh+1,hc)}
  else if(s3==10){E(cx+1,top-.4,L.rx-1.5,2.6,hc,(x,y)=>y<top+1);P(cx+1,top-2,light);P(cx+2,top-2,light)}}
 /* 모자 · 안경 · 소품 */
 const hs=pShade(hatc,-.25);
 if(hat=='beanie'){E(cx,fh-1,L.rx+.8,L.ry*.78,hatc,(x,y)=>y<=fh);R(xl-1,fh,xr-xl+3,2,hs);R(cx-1,top-4,2,2,pShade(hatc,.3))}
 else if(hat=='beret'){E(cx+1,top+1,L.rx+1.2,2.4,hatc);P(cx+1,top-2,hatc)}
 else if(hat=='cowboy'){R(xl+2,top-1,xr-xl-3,fh-top,hatc);R(xl+3,top-2,3,1,hatc);R(xr-5,top-2,3,1,hatc);R(xl-4,fh-1,xr-xl+9,2,hatc);R(xl+2,fh-2,xr-xl-3,1,hs)}
 else if(hat=='cap'){E(cx,fh,L.rx+.6,L.ry*.8,hatc,(x,y)=>y<=fh);R(xl-3,fh,8,1,hs);P(cx,top-2,hs)}
 else if(hat=='fedora'){R(xl+2,top-1,xr-xl-3,fh-top,hatc);R(xl+3,top-2,xr-xl-5,1,hatc);R(xl-2,fh-1,xr-xl+5,2,hatc);R(xl+2,fh-2,xr-xl-3,1,o2&&o2!=hatc?o2:hs)}
 else if(hat=='band'){R(xl,fh-1,xr-xl+1,2,hatc);P(xr+1,fh,hatc);P(xr+2,fh+1,hatc)}
 else if(hat=='flower'){const x=xr-1,y=fh-2;[[0,0],[-1,0],[1,0],[0,-1],[0,1]].forEach(([a,b])=>P(x+a,y+b,hatc));P(x,y,'#ffd23f')}
 else if(hat=='straw'){R(xl+1,top-2,xr-xl-1,fh-top+1,'#e8c77a');R(xl-4,fh-1,xr-xl+9,2,'#e8c77a');R(xl+1,fh-2,xr-xl-1,1,hatc)}
 else if(hat=='crown'){R(xl+2,top-3,xr-xl-3,3,'#ffd23f');[xl+2,cx,xr-2].forEach(x=>P(x,top-4,'#ffd23f'));P(cx,top-2,'#ff4f6d');P(xl+4,top-2,'#3a86ff');P(xr-4,top-2,'#3a86ff')}
 if(eye=='round')ex.forEach(x=>{R(x-1,ey-1,3,1,'#2a2533');R(x-1,ey+2,3,1,'#2a2533');P(x-1,ey,'#2a2533');P(x-1,ey+1,'#2a2533');P(x+1,ey,'#2a2533');P(x+1,ey+1,'#2a2533')});
 if(eye=='shades'){ex.forEach(x=>{R(x-1,ey,3,2,'#1d1f27');P(x-1,ey,'#6b7280')});R(cx-1,ey,2,1,'#1d1f27');eyesO=[];eyesC=[]}
 if(eye=='star'){ex.forEach(x=>{[[0,-1],[-1,0],[0,0],[1,0],[0,1]].forEach(([a,b])=>P(x+a,ey+b,'#ffd23f'));P(x,ey+2,'#ffd23f')});eyesO=[];eyesC=[]}
 if(K.acc=='headset'){R(xl,top-1,xr-xl+1,1,'#2a2d36');R(xl-1,ey-1,2,3,'#2a2d36');R(xr,ey-1,2,3,'#2a2d36');P(xl-1,ey,o2);P(xr+1,ey,o2)}
 /* 건반: 위쪽 줄이 흰·검은건반, 아래가 몸통 */
 const G=new Array(W*H).fill(null),GP=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(c&&x>=0&&y>=0&&x<W&&y<H)G[y*W+x]=c},GR=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)GP(x+i,y+j,c)};
 const t=bb?'toy':tn?'syn':S[11],burst=gcol.startsWith('burst:'),[gc1,gc2]=burst?gcol.split(':').slice(1):[gcol,pShade(gcol,parseInt(gcol.slice(1,3),16)<60?.22:-.32)],
  KB=(x,y,w,h)=>{GR(x,y,w,h,'#fbfaf4');for(let i=0;i<w;i++){if(i%2)GP(x+i,y+h-1,'#cfcabf');if(i%2&&![5,11,19].includes(i))GR(x+i,y,1,h-1,'#26222c')}},body=(x,y,w,h)=>{GR(x,y,w,h,gc1);GR(x,y+h-1,w,1,gc2);GR(x,y,1,h,gc2);GR(x+w-1,y,1,h,gc2)};
 const kx=bb?17:tn?13:11,kw=bb?14:tn?22:26,ky=bb?39:34;
 if(t=='toy'){body(kx-1,ky,kw+2,5);KB(kx,ky,kw,3);GP(kx+2,ky+3,'#ffd23f');GP(kx+5,ky+3,'#ff6f91');GP(kx+8,ky+3,'#3a86ff')}
 else if(t=='gr'){for(let y=15;y<ky;y++){const w=Math.round(2+(y-15)*.3);GR(8-Math.round((ky-y)*.18),y,w,1,y%7==3?gc2:gc1)}Ln(11,24,12,ky-1,'#d4a017',1,GP);GR(11,40,2,5,gc2);GR(35,40,2,5,gc2);body(kx-2,ky,kw+4,7);KB(kx,ky,kw,4);GR(22,ky+5,4,1,'#d4a017')}
 else if(t=='up'){body(kx-2,ky,kw+4,11);KB(kx,ky,kw,4);GR(kx+1,ky+5,11,4,gc2);GR(kx+14,ky+5,11,4,gc2);GP(23,ky+9,'#ffd23f');GP(25,ky+9,'#ffd23f')}
 else if(t=='org'){[[8,18],[11,15],[36,15],[39,18]].forEach(([x,y])=>{GR(x-1,y,2,ky-y,'#e2bd5c');GR(x,y,1,ky-y,'#b98f2f');GP(x-1,ky-4,'#5a420c');GP(x,ky-4,'#5a420c')});body(kx-2,ky-1,kw+4,12);KB(kx,ky-1,kw,3);KB(kx,ky+3,kw,3);for(let i=0;i<8;i++)GR(kx+2+i*3,ky+7,1,1+i%3,['#ffffff','#ff6f91','#ffd23f'][i%3])}
 else if(t=='key'){for(let i=0;i<27;i++){const y=39-Math.round(i*.42),x=10+i;GR(x,y,1,6,i%26?gc1:gc2);GP(x,y+5,gc2);if(i>2&&i<23){GR(x,y,1,4,'#fbfaf4');if(i%2)GR(x,y,1,3,'#26222c')}}GP(11,41,'#ffd23f');GP(12,42,'#ff6f91');GR(37,28,4,3,gc2);GP(41,28,gc2)}
 else{const by=ky+7;for(let i=0;i<8;i++){GP(16+i*2,by+Math.floor(i*.6),'#1d1f27');GP(17+i*2,by+Math.floor(i*.6),'#1d1f27');GP(31-i*2,by+Math.floor(i*.6),'#1d1f27');GP(30-i*2,by+Math.floor(i*.6),'#1d1f27')}body(kx-1,ky,kw+2,7);KB(kx,ky,kw,4);GR(22,ky+4,4,2,'#8ff0d0');[3,5,7].forEach(i=>{GP(kx+i,ky+5,'#ffd23f');GP(kx+kw-1-i,ky+5,'#ff6f91')})}
 for(let i=0;i<W*H;i++)if(G[i])buf[i]=G[i];
 /* 팔 · 손: 두 손을 건반 위에 */
 if(bb){Ln(18,37,19,38,o1,2);Ln(28,37,27,38,o1,2);R(20,39,2,2,skc);R(26,39,2,2,skc)}
 else{const a=tn?29:27,k=t=='key'?2:0,y0=ky-(t=='org'?1:0);Ln(17,a,15,y0-3+k,sleeve,2);Ln(15,y0-3+k,17,y0-1+k,sleeve,2);Ln(29,a,31,y0-3-k,sleeve,2);Ln(31,y0-3-k,29,y0-1-k,sleeve,2);R(18,y0+k,3,2,skc);R(27,y0-k,3,2,skc)}
 if(K.acc=='metro'){for(let y=0;y<9;y++){const w=3+Math.floor(y/2);R(5-Math.floor(w/2),36+y,w,1,y==8?'#5a2c12':'#8a4a22')}Ln(5,42,6,38,'#f4ead2');P(6,38,'#ffd23f')}
 outline(buf,PXO);
 /* 앰프 · 무대 · 효과 */
 const AMP=new Array(W*H).fill(null);
 if(leg){const A=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(x+i<W&&y+j<H)AMP[(y+j)*W+x+i]=c};A(38,32,8,12,'#26262e');A(39,35,6,8,'#3a3a44');[37,39,41].forEach(y=>A(39,y,6,1,'#2a2a32'));A(39,33,6,1,'#bfa36a');outline(AMP,'#101014');
  defs+=`<linearGradient id="pxl${sp}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${efc}" stop-opacity="0"/><stop offset=".3" stop-color="${efc}" stop-opacity=".26"/><stop offset="1" stop-color="${efc}" stop-opacity=".06"/></linearGradient>`;
  bg+=`<path d="M20 -2L28 -2L45 48L3 48Z" fill="url(#pxl${sp})" shape-rendering="auto"/><ellipse cx="24" cy="45" rx="19" ry="2.4" fill="${efc}" opacity=".22" shape-rendering="auto"/>`;
  [[2,7],[41,4],[42,22],[1,25],[9,1],[33,0]].forEach(([x,y],i)=>{const m=PXFX[S[13]]||PXFX.spark,F=new Array(W*H).fill(null);M(m,x,y,{'#':efc,y:'#ffe066',w:'#ffffff'},(X,Y,c)=>{if(X>=0&&Y>=0&&X<W&&Y<H)F[Y*W+X]=c});fx+=runs(F,'pspk',` style="animation-delay:${i*.3}s"`)})}
 if(r==3&&st>=3||K.spark){defs+=`<radialGradient id="pxa${sp}g"><stop offset="0" stop-color="#fff3a0" stop-opacity=".9"/><stop offset=".6" stop-color="#ffcf33" stop-opacity=".25"/><stop offset="1" stop-color="#ffcf33" stop-opacity="0"/></radialGradient>`;bg=`<circle class="paura" cx="24" cy="26" r="23" fill="url(#pxa${sp}g)" shape-rendering="auto"/>`+bg;
  [[5,14],[41,12],[42,36],[4,36]].forEach(([x,y],i)=>{const F=new Array(W*H).fill(null);M(PXFX.spark,x,y,{'#':'#fff2a0',y:'#ffffff'},(X,Y,c)=>{if(X>=0&&Y>=0&&X<W&&Y<H)F[Y*W+X]=c});fx+=runs(F,'pspk',` style="animation-delay:${i*.35}s"`)})}
 else if(r==2&&st>=3){defs+=`<radialGradient id="pxa${sp}h"><stop offset="0" stop-color="${efc}" stop-opacity=".42"/><stop offset="1" stop-color="${efc}" stop-opacity="0"/></radialGradient>`;bg=`<circle cx="24" cy="26" r="22" fill="url(#pxa${sp}h)" shape-rendering="auto"/>`+bg}
 const vb=o.fit?(leg?`0 0 ${W} ${H}`:fitVB(buf,2)):`0 0 ${W} ${H}`;
 const er=(a,c)=>a.map(([x,y,cc])=>`<rect x="${x}" y="${y}" width="1" height="1" fill="${cc||c}"/>`).join('');
 const eyes=eyesO.length?`<g class="pxeo">${er(eyesO,'#1e1a24')}</g><g class="pxec">${er(eyesC,'#1e1a24')}</g>`:eyesC.length?er(eyesC,'#1e1a24'):'';
 return svgOpen(vb)+(defs?`<defs>${defs}</defs>`:'')+bg+`<ellipse cx="24" cy="44.4" rx="${bb?6:8.5}" ry="1.6" fill="#000" opacity=".15" shape-rendering="auto"/>`+runs(AMP)+`<g class="pbd">${runs(buf)}${eyes}</g>`+fx+'</svg>'}

function petSVG(sp,st,skin,o){return PET&&PET.art=='vec'?petVec(sp,st,skin,o):petPix(sp,st,skin,o)}
/* --- 상태 --- */
const pToday=()=>day(new Date()),pMonth=()=>pToday().slice(0,7);
let PET=null;
function pNew(sp,r){return{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),sp,r,xp:0,born:Date.now(),skin:'base',own:['base'],nick:''}}
function pLoad(){try{PET=JSON.parse(LS.getItem('gpet')||'null')}catch(e){PET=null}
 if(!PET||!Array.isArray(PET.pets)){const n=SPC.map((s,i)=>i).filter(i=>SPC[i][1]==0),e=pNew(n[Math.floor(Math.random()*n.length)],0);PET={v:1,coin:0,pets:[e],cur:e.id,dex:{},free:'',q:null,last:Date.now(),seen:{}}}
 PET.pets=PET.pets.filter(x=>x&&SPC[x.sp]);if(!PET.pets.length){const e=pNew(0,0);PET.pets=[e];PET.cur=e.id}if(!PET.pets.some(x=>x.id==PET.cur))PET.cur=PET.pets[0].id;PET.dex=PET.dex||{};PET.seen=PET.seen||{};PET.coin=Math.max(0,+PET.coin||0);PET.pets.forEach(x=>{x.own=Array.isArray(x.own)?x.own:['base'];if(!SKINS[x.skin])x.skin='base';if(pStage(x)>=1)PET.dex[x.sp]=1});pQDay();
 PET.log=PET.log&&typeof PET.log=='object'?PET.log:{};const lk=Object.keys(PET.log).sort();if(lk.length>400)lk.slice(0,lk.length-400).forEach(k=>delete PET.log[k]);PET.tot=+PET.tot||0;PET.fr=PET.fr&&typeof PET.fr=='object'?PET.fr:{};
 if(!PET.me||typeof PET.me.id!='string')PET.me={id:(Date.now().toString(36)+Math.random().toString(36).slice(2,8)).slice(0,16),n:''}}
let pDirty=false,pSvAt=0;const pSave=(now)=>{pDirty=true;if(now||Date.now()-pSvAt>5000){pDirty=false;pSvAt=Date.now();try{LS.setItem('gpet',JSON.stringify(PET))}catch(e){}pDbSave(now)}};
let pDbLater=0;/* 막 저장한 뒤의 변경은 잠시 뒤에 한 번 더 */
function pDbSave(force){if(!pDbOk||!plDb||!plBase||!PET)return;const now=Date.now();if(now-pDbT<(force?3000:30000)){if(force&&!pDbLater)pDbLater=setTimeout(()=>{pDbLater=0;pDbSave(true)},3100-(now-pDbT));return}pDbT=now;try{plWrite('pet',{j:JSON.stringify(PET),u:now})}catch(e){}try{if(plKind=='fb'&&typeof acPubSave=='function')acPubSave(force)}catch(e){}}
function pDbMerge(v,fresh){if(!PET)return;let R=null;try{R=v&&typeof v.j=='string'?JSON.parse(v.j):null}catch(e){}const lt=+PET.tot||0,rt=R&&Array.isArray(R.pets)?(+R.tot||0):-1;pDbOk=true;
 if(fresh&&rt<0){try{LS.removeItem('gpet')}catch(e){}const k=pLastE;pLoad();pLastE=k;pSvgKey='';try{pLive();pTabSet(pTab)}catch(e){}pDbT=0;pDbSave(true);return}
 if(rt>lt+30||fresh&&rt>=0){try{LS.setItem('gpet',v.j)}catch(e){}const k=pLastE;pLoad();pLastE=k;pSvgKey='';try{pLive();pTabSet(pTab)}catch(e){}return}
 if(rt<0||lt>rt+30)pDbSave(true)}
function pQDay(){const d=pToday();if(!PET.q||PET.q.day!=d)PET.q={day:d,t:{hanon:0,chord:0,mel:0,rhy:0},got:{},bonus:false}}
const pCur=()=>PET.pets.find(x=>x.id==PET.cur)||PET.pets[0];
const pStage=x=>{const m=x.xp/60/PRM[x.r];let s=0;PNEED.forEach((n,i)=>{if(m>=n)s=i+1});return s};
function pNext(x){const s=pStage(x);if(s>=4)return null;const need=PNEED[s]*PRM[x.r]*60,prev=s?PNEED[s-1]*PRM[x.r]*60:0;return{s,need,left:need-x.xp,frac:Math.max(0,Math.min(1,(x.xp-prev)/(need-prev)))}}
const pName=x=>x.nick||(pStage(x)?SPC[x.sp][0]:'수수께끼 알');
/* --- 연습 시간 쌓기: 스톱워치(어떤 항목이든) + 초견 탭에서 돌린 시간 --- */
let pLastE=0,pLastT=Date.now(),pAct=0;
/* 초견 탭에서 연습 중인지: 그 화면이 열려 있고, 재생 중이거나 2분 안에 화면을 만졌으면 */
function pSightKey(){try{if(S[curTab].id!='sight')return null;const k=!$('#scp').hidden?'chord':!$('#smp').hidden?'mel':!$('#srp').hidden?'rhy':null;if(!k)return null;const a=Date.now()-pAct;if(a<120000||(sgOn||mOn||rOn)&&a<1800000)return k}catch(x){}return null}
function pTick(){if(!PET)return;const now=Date.now();tkgTick(now);const dtw=Math.min(3,Math.max(0,(now-pLastT)/1000));pLastT=now;pQDay();let e=0;try{e=tkE()}catch(x){}let d=0;
 if(!TKG.chk){const ee=e;if(ee>=pLastE)d=ee-pLastE;pLastE=ee;if(d>TKG_WAIT+120)d=0}
 const qk=(QS.find(q=>q[2]==plCur)||[])[0];let add=d,au=false;
 if(d>0&&qk)PET.q.t[qk]+=d;
 if(!TK.run&&!document.hidden){const k=pSightKey();if(k){PET.q.t[k]+=dtw;add+=dtw;au=true}}
 if(add>0){const dk=pToday();PET.log[dk]=(PET.log[dk]||0)+add;PET.tot=(PET.tot||0)+add;const c=pCur(),s0=pStage(c);c.xp+=add;PET.last=now;const s1=pStage(c);if(s1>s0)for(let s=s0+1;s<=s1;s++)pEvolve(c,s);pSave()}else if(pDirty)pSave();
 pLive(TK.run&&!TKG.chk||au);if(pTab=='r'){const w=pHM(pWeek()),a=$('#prMyW'),b=$('#prMyT');if(a)a.textContent=w;if(b)b.textContent=w}
 try{if(pPend.length&&S[curTab].id=='timer'&&!document.hidden&&!TKG.chk)pShowPend()}catch(x){}}
/* --- 화면 --- */
let pTab='q',pMood='',pMoodT=0,pSvgKey='';
let pAct2=false;
function pLive(sw){if(sw==null)sw=pAct2;pAct2=sw;const c=pCur(),st=pStage(c),nx=pNext(c);if(!$('#petc'))return;
 const idle=Date.now()-(PET.last||0)>2*864e5,mood=pMoodT>Date.now()?pMood:sw?'prac':idle&&st?'sleep':'',key=(PET.art||'pix')+'|'+c.id+'|'+st+'|'+c.skin+'|'+mood+'|'+(st==0&&nx?Math.floor(nx.frac*10):0);
 if(key!=pSvgKey){pSvgKey=key;$('#petSvg').innerHTML=petSVG(c.sp,st,c.skin,{mood,p:nx?nx.frac:1})}
 $('#petV').classList.toggle('prac',!!sw);$('#petV').classList.toggle('pix',PET.art!='vec');$('#petTag').textContent=st?pName(c).replace(/ 피아니스트$/,''):'???';$('#petName').textContent=pName(c);const ra=$('#petRar');ra.textContent=st?PRN[c.r]:'등급 ?';ra.style.background=st?PRC[c.r]:'#9aa3ae';$('#petCoin').textContent='♪ '+PET.coin;
 $('#petStage').textContent=PSTG[st]+(st&&c.nick?' · '+SPC[c.sp][0]:'')+' · 누적 '+pHM(c.xp);$('#petNext').textContent=st==0&&nx?(nx.frac>.9?'곧 깨어날 것 같아요!':nx.frac>.75?'알이 흔들흔들해요':nx.frac>.5?'알에 금이 갔어요':'따뜻하게 품는 중이에요')+' · 연습한 시간은 날이 바뀌어도 계속 쌓여요':nx?`${PSTG[nx.s+1]}까지 연습 ${hm(Math.max(60,nx.left))}`:'개쩌는 피아니스트가 됐어요! 내 펫에서 새 알을 골라 키워 보세요';$('#petBar').style.width=(st==0?100:nx?nx.frac*100:100)+'%';$('#petBar').parentNode.classList.toggle('egg',st==0);
 if(pTab=='q')pQRender()}
function pSay(t,ms){const e=$('#petSay');if(!e)return;e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||2600)}
const PLINES=['오늘은 어떤 곡 칠까요?','오늘도 같이 연습해요!','하논 30분 어때요?','손목에 힘 풀었어요?','왼손만 따로 쳐 볼까요?','초견 20분이면 퀘스트 완료!','쓰담쓰담 좋아요','메트로놈 켜고 천천히!'];
function pPoke(){const c=pCur(),st=pStage(c);pMood='happy';pMoodT=Date.now()+1400;pLive();const v=$('#petV');v.classList.remove('hop');void v.offsetWidth;v.classList.add('hop');
 pSay(st?PLINES[Math.floor(Math.random()*PLINES.length)]:'똑똑… 연습하면 깨어날 거예요');try{const t=ac().currentTime+.02;tone(st?1320:880,t,.08,'sine',.18);tone(st?1760:1175,t+.08,.1,'sine',.15)}catch(e){}setTimeout(()=>pLive(),1500)}
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1),k=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:0;return w+(k&&!(a=='으로'&&k==8)?a:b)};
let pPend=[];
function pEvolve(c,s){if(s>=1)PET.dex[c.sp]=1;pPend.push([c.id,s]);pSave(true);pSay(s==1?'알이 깨졌어요!':jo(PSTG[s],'이','가')+' 됐어요!',3000)}
function pShowPend(){if(!pPend.length||!$('#petModal').hidden)return;const [id,s]=pPend.shift(),c=PET.pets.find(x=>x.id==id);if(!c)return;const sp=SPC[c.sp],nm=c.nick||sp[0];
 const msg=s==1?`알이 깨지고 ${jo(sp[0],'이','가')} 태어났어요!`:s==4?`${jo(nm,'이','가')} 드디어 개쩌는 피아니스트가 됐어요! 정말 오래 같이 연습했네요.`:`${jo(nm,'이','가')} ${jo(PSTG[s],'이','가')} 됐어요.`;
 pModal(`<div class="pmv${s==1&&c.r?' prr'+c.r:''}">${petSVG(c.sp,s,c.skin,{mood:'happy'})}</div><b${s==1&&c.r?` style="color:${PRC[c.r]}"`:''}>${s==1?['짜잔! 태어났어요','레어 피아니스트가 나왔어요!','영웅 피아니스트 등장!','0.01%의 전설이 태어났어요!!'][c.r]:s==4?'개쩌는 피아니스트 등극!':jo(PSTG[s],'으로','로')+' 자랐어요'}</b><p>${esc(msg)}<br><span class="prar" style="background:${PRC[c.r]}">${PRN[c.r]}</span> ${esc(sp[0])}</p><button class="p" data-pm="ok">좋아요</button>`,true)}
function pModal(h,fan){const m=$('#petModal');m.innerHTML=`<div class="pmbox" role="dialog" aria-modal="true">${h}</div>`;m.hidden=false;document.documentElement.classList.add('gnoscroll');setTimeout(()=>{const b=m.querySelector('button');if(b)b.focus()},40);
 if(fan&&AC&&AC.state=='running')try{const t=AC.currentTime+.05;[72,76,79,84].forEach((n,i)=>piano(n,t+i*.11,i==3?1.2:.35,.55))}catch(e){}}
function pModalClose(){$('#petModal').hidden=true;document.documentElement.classList.remove('gnoscroll');if(pPend.length)setTimeout(()=>{try{if(S[curTab].id=='timer')pShowPend()}catch(e){}},350)}
/* 퀘스트 */
let pQKey='';
function pQRender(force){const Q=PET.q,run=TK.run,qk=(QS.find(q=>q[2]==plCur)||[])[0],sk=pSightKey(),key=JSON.stringify([Q.day,Q.got,Q.bonus,QS.map(q=>Q.t[q[0]]>=q[3]*60)]);
 if(!force&&key==pQKey&&$('#petQ').firstChild){QS.forEach(([k,,,min],i)=>{const t=Q.t[k]||0,r=$('#petQ').children[i];if(!r)return;r.querySelector('.pqb i').style.width=Math.min(100,t/(min*60)*100).toFixed(1)+'%';r.querySelector('.pqf span').textContent=pQTxt(k,t,min,run,qk,sk)});return}
 pQKey=key;
 const rows=QS.map(([k,l,item,min])=>{const t=Q.t[k]||0,done=t>=min*60,got=Q.got[k];return `<div class="pq${got?' got':done?' done':''}"><div class="pqh"><b>${l}</b><span>${got?'받음 ✓':'♪ '+QREW}</span></div><div class="pqb"><i style="width:${Math.min(100,t/(min*60)*100).toFixed(1)}%"></i></div><div class="pqf"><span>${pQTxt(k,t,min,run,qk,sk)}</span>${got?'':done?`<button class="p" data-q="${k}">받기</button>`:(k=='hanon'?`<button class="sc2" data-go="${k}">타이머로 연습</button>`:`<span class="pqbt"><button class="sc2" data-go="${k}">타이머</button><button class="sc2" data-sg="${k}">초견 탭</button></span>`)}</div></div>`}).join('');
 const all=QS.every(q=>Q.got[q[0]]);
 $('#petQ').innerHTML=rows+`<div class="pq bonus${Q.bonus?' got':all?' done':''}"><div class="pqh"><b>4개 모두 완료 보너스</b><span>${Q.bonus?'받음 ✓':'♪ '+QBONUS}</span></div>${all&&!Q.bonus?'<div class="pqf"><span>오늘 퀘스트를 다 했어요!</span><button class="p" data-q="bonus">받기</button></div>':''}</div><p class="mnote">위 타이머에서 같은 이름의 항목(<b>하논</b>, <b>코드 초견</b>, <b>멜로디 초견</b>, <b>리듬 초견</b>)을 골라 연습한 시간이 쌓여요. 초견은 타이머 없이 <b>초견 탭</b>을 열어 두고 연습해도 쌓여요(2분 넘게 아무것도 안 누르면 멈춰요). 스톱워치는 이 앱을 켜 두고 있을 때만 시간이 쌓여요. 퀘스트는 매일 자정에 새로 바뀌어요.</p>`}
function pQTxt(k,t,min,run,qk,sk){return `${Math.min(min,Math.floor(t/60))} / ${min}분`+(run&&qk==k||!run&&sk==k?' · 지금 쌓는 중':'')}
function pClaim(k){const Q=PET.q;if(k=='bonus'){if(Q.bonus||!QS.every(q=>Q.got[q[0]]))return;Q.bonus=true;PET.coin+=QBONUS}else{const q=QS.find(x=>x[0]==k);if(!q||Q.got[k]||Q.t[k]<q[3]*60)return;Q.got[k]=true;PET.coin+=QREW}pSave(true);pCoinFx(k=='bonus'?QBONUS:QREW);pLive();pQRender(true)}
function pCoinFx(n,msg){const e=$('#petCoin');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');pSay(msg||'♪ '+n+' 받았어요!',1800);try{const t=ac().currentTime+.02;[1568,2093].forEach((f,i)=>tone(f,t+i*.07,.12,'sine',.2))}catch(x){}}
function pEnsure(){let ch=false;QS.forEach(q=>{if(!PL.items.includes(q[2])){PL.items.push(q[2]);ch=true}});if(ch){plSaveLocal();try{plWI()}catch(e){}plRender()}}
function pGo(k){const q=QS.find(x=>x[0]==k);if(!q)return;pEnsure();plCur=q[2];tkSwitch(plCur);plRender();tkDraw();const p=$('.tkp');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});pSay(q[2]+' 항목으로 바꿨어요. 시작을 눌러요!',3000)}
function pSight(k){const i=TABI('sight');if(i<0)return;show(i);const b=document.querySelector('#sgm button[data-m="'+{chord:'c',mel:'m',rhy:'r'}[k]+'"]');if(b)b.click();pAct=Date.now()}
/* 알 뽑기 */
function pRoll(){const x=Math.random()*100;return x<.01?3:x<10.01?2:x<30.01?1:0}
function pDRender(){const fr=PET.free!=pMonth(),eggs=PET.pets.filter(x=>pStage(x)==0).length;
 $('#petD').innerHTML=`<div class="pdraw"><div class="pdeg">${petSVG(0,0,'base',{p:0}).replace('class="psvg"','class="psvg pthumb"')}</div><div class="pdb"><button class="p" id="pFree"${fr?'':' disabled'}>${fr?'이번 달 무료 뽑기':'무료 뽑기는 다음 달에'}</button><button class="sc2" id="pBuy"${PET.coin>=EGGP?'':' disabled'}>♪ ${EGGP}으로 알 사기</button><small>가진 음표 ♪ ${PET.coin} · 보관 중인 알 ${eggs}개</small></div></div>
 <div class="podw"><table class="podds"><tr><th>등급</th><th>확률</th><th>종류</th><th>자라는 시간</th></tr>${[3,2,1,0].map(r=>`<tr><td><span class="prar" style="background:${PRC[r]}">${PRN[r]}</span></td><td>${['69.99%','20%','10%','0.01%'][r]}</td><td>${SPC.filter(s=>s[1]==r).length}명</td><td>×${PRM[r]}</td></tr>`).join('')}</table></div>
 <p class="mnote">한 달에 한 번 무료로 뽑고, 퀘스트로 모은 음표로 알을 더 살 수 있어요. 알은 모두 똑같이 생겨서 태어나야 등급을 알 수 있어요. 등급이 높을수록 다 자랄 때까지 연습 시간이 더 걸려요 (노말 6시간 30분 · 레어 9시간 45분 · 영웅 13시간 · 희귀 19시간 30분).</p>`;
 $('#pFree').onclick=()=>pDraw(true);$('#pBuy').onclick=()=>pDraw(false)}
function pDraw(free){try{ac()}catch(e){}if(free){if(PET.free==pMonth())return;PET.free=pMonth()}else{if(PET.coin<EGGP)return;PET.coin-=EGGP}
 const r=pRoll(),pool=SPC.map((s,i)=>i).filter(i=>SPC[i][1]==r),e=pNew(pool[Math.floor(Math.random()*pool.length)],r);PET.pets.push(e);pSave(true);
 pModal(`<div class="pmv shake">${petSVG(0,0,'base',{p:0})}</div><b>두근두근…</b><p>어떤 알이 나올까요?</p>`);
 setTimeout(()=>{pModal(`<div class="pmv">${petSVG(e.sp,0,'base',{p:0})}</div><b>알을 받았어요!</b><p>어떤 피아니스트가 들어 있을까요?<br>연습해서 깨우면 등급을 알 수 있어요.</p><div class="pmbt"><button class="p" data-pm="use" data-id="${e.id}">지금부터 이 알 키우기</button><button class="sc2" data-pm="ok">보관함에 두기</button></div>`,false)},1300);
 pLive();pDRender()}
/* 내 펫 · 스킨 */
function pMRender(){const c=pCur(),st=pStage(c),art=PET.art=='vec'?'vec':'pix';
 let h=`<div class="pstyle"><span>그림 스타일</span><div class="seg" id="pArt"><button type="button" data-a="pix"${art=='pix'?' class="on"':''}>도트</button><button type="button" data-a="vec"${art=='vec'?' class="on"':''}>일러스트</button></div></div><div class="pgrid">${PET.pets.map(x=>{const s=pStage(x);return `<button class="pcard${x.id==PET.cur?' on':''}" data-id="${x.id}"><span class="pth">${petSVG(x.sp,s,x.skin,{p:(pNext(x)||{frac:1}).frac,fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><b>${esc(pName(x))}</b><small><i style="background:${s?PRC[x.r]:'#b8bec8'}"></i>${s?PRN[x.r]+' · '+PSTG[s]:'등급 ? · 알'}</small>${x.id==PET.cur?'<em>같이 연습 중</em>':''}</button>`}).join('')}</div>`;
 h+=`<p class="mnote">카드를 누르면 그 펫과 같이 연습해요. 연습 시간은 고른 펫 하나에만 쌓여요.</p>`;
 if(st>=1){h+=`<h4 class="ph">${esc(pName(c))}의 이름</h4><div class="madd"><input id="pNick" maxlength="12" placeholder="${esc(SPC[c.sp][0])}" value="${esc(c.nick||'')}" aria-label="펫 이름"><button class="sc2" id="pNickB">이름 바꾸기</button></div>
  <h4 class="ph">스킨 <small>♪ ${PET.coin}</small></h4><div class="pskins">${Object.entries(SKINS).map(([k,v])=>{const own=c.own.includes(k),on=c.skin==k;return `<button class="pskin${on?' on':''}" data-sk="${k}"><span class="pth">${petSVG(c.sp,st,k,{fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><b>${v.n}</b><small>${on?'입는 중':own?'입기':'♪ '+v.p}</small></button>`}).join('')}</div>`}
 else h+=`<p class="mnote">스킨은 알에서 깨어난 뒤에 살 수 있어요.</p>`;
 $('#petM').innerHTML=h;const nb=$('#pNickB');if(nb)nb.onclick=()=>{c.nick=($('#pNick').value||'').trim().slice(0,12);pSave(true);pSvgKey='';pLive();pMRender()}}
function pSkin(k){const c=pCur(),v=SKINS[k];if(!v||pStage(c)<1)return;if(!c.own.includes(k)){if(PET.coin<v.p){pSay('음표가 '+(v.p-PET.coin)+'개 더 필요해요');return}PET.coin-=v.p;c.own.push(k);pCoinFx(0,v.n+' 스킨을 샀어요!')}c.skin=k;pSave(true);pSvgKey='';pLive();pMRender()}
/* 도감 */
function pBRender(){const cnt=[0,0,0,0],tot=[0,0,0,0];SPC.forEach((s,i)=>{tot[s[1]]++;if(PET.dex[i])cnt[s[1]]++});
 $('#petB').innerHTML=`<div class="pbsum">${[3,2,1,0].map(r=>`<span><i style="background:${PRC[r]}"></i>${PRN[r]} ${cnt[r]}/${tot[r]}</span>`).join('')}</div><div class="pdex">${SPC.map((s,i)=>PET.dex[i]?`<div class="pdx" style="--rc:${PRC[s[1]]}"><span class="pth">${petSVG(i,3,'base',{fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><b>${esc(s[0].replace(/ 피아니스트$/,''))}</b></div>`:`<div class="pdx no" style="--rc:${PRC[s[1]]}"><span class="pq2">?</span><b>${i+1}</b></div>`).join('')}</div><p class="mnote">알에서 태어난 피아니스트가 도감에 올라가요. 모두 50명이에요. 실제 인물이 아니라 장르와 스타일로 만든 캐릭터예요.</p>`}
function pTabSet(v){pTab=v;$$('#petSeg button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));[['q','#petQ'],['d','#petD'],['m','#petM'],['b','#petB'],['r','#petR']].forEach(([k,id])=>$(id).hidden=k!=v);
 if(v=='q')pQRender();else if(v=='d')pDRender();else if(v=='m')pMRender();else if(v=='r'){pDel='';pRRender('')}else pBRender()}
function petInit(){pLoad();const idle=Date.now()-(PET.last||Date.now());pEnsure();setTimeout(pEnsure,15000);document.body.appendChild($('#petModal'));
 ['pointerdown','keydown'].forEach(t=>document.addEventListener(t,()=>{pAct=Date.now()},{capture:true,passive:true}));
 $('#petSeg').onclick=e=>{const b=e.target.closest('button');if(b)pTabSet(b.dataset.v)};
 $('#petV').onclick=pPoke;$('#petV').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pPoke()}};
 $('#petQ').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q)pClaim(b.dataset.q);else if(b.dataset.go)pGo(b.dataset.go);else if(b.dataset.sg)pSight(b.dataset.sg)};
 $('#petM').onclick=e=>{const ab=e.target.closest('[data-a]');if(ab){PET.art=ab.dataset.a;pSave(true);pSvgKey='';pLive();pMRender();return}const c=e.target.closest('.pcard');if(c){PET.cur=c.dataset.id;pSave(true);pSvgKey='';pLive();pMRender();return}const s=e.target.closest('.pskin');if(s)pSkin(s.dataset.sk)};
 $('#petModal').onclick=e=>{const b=e.target.closest('[data-pm]');if(!b){if(e.target.id=='petModal'&&!$('#petModal .shake'))pModalClose();return}if(b.dataset.pm=='use'){PET.cur=b.dataset.id;pSave(true);pSvgKey='';pLive();if(pTab=='m')pMRender()}pModalClose()};
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#petModal').hidden)pModalClose()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&PET)pSave(true)});addEventListener('pagehide',()=>{if(PET)pSave(true)});
 try{pLastE=tkE()}catch(e){}tkgInit();pRInit();pTabSet('q');pLive(false);setInterval(pTick,1000);if(pSnapSeen&&!pDbOk)try{pDbMerge(pRemote,pFresh);pRemote=null}catch(e){}
 if(!PET.seen.intro){PET.seen.intro=1;pSave(true);setTimeout(()=>pSay('안녕! 연습하면 내가 깨어나요',3500),900)}else if(idle>2*864e5&&pStage(pCur()))setTimeout(()=>pSay('보고 싶었어요! 오늘도 같이 연습해요',3500),900)}
/* ===== 스톱워치 지킴이: 앱을 떠나면 멈추고, 20~30분마다 연습 중인지 물어봐요 ===== */
var TKG={next:0,chk:null,ring:0,toast:false};
const tkgGap=()=>1200+Math.random()*600,TKG_WAIT=180;
const pHM=s=>{const m=Math.floor(Math.max(0,s)/60),h=Math.floor(m/60);return h?h+'시간 '+(m%60)+'분':m+'분'};
function tkPauseAt(e,why){if(!TK.run)return;TK.acc=Math.max(0,Math.min(tkE(),e));tkTrim();TK.run=false;tkWake(false);TKG.next=0;tkgClose();pLastE=TK.acc;tkgAway(why);tkDraw();trk()}
function tkgAway(why){const b=$('#tkAway');if(!b)return;const n=why=='nochk';
 $('#tkAwT').textContent=n?'대답이 없어서 멈췄어요':'다른 앱으로 나가서 멈췄어요';
 $('#tkAwS').textContent=n?'확인 창이 뜬 뒤의 시간은 빼 두었어요. 계속 연습할 거면 눌러 주세요.':'스톱워치가 도는 동안은 이 앱을 켜 두고 있을 때만 시간이 쌓여요.';b.hidden=false}
function tkgHide(){const b=$('#tkAway');if(b)b.hidden=true}
function tkgToast(t){let e=$('#tkToast');if(!e){e=document.createElement('button');e.id='tkToast';e.className='tktoast';e.type='button';e.onclick=()=>{e.classList.remove('on');try{show(TABI('timer'))}catch(x){}};document.body.appendChild(e)}
 e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),6000)}
function tkgRing(){try{if(AC&&AC.state=='running'){const t=AC.currentTime+.03;[[988,0],[1319,.16],[988,.5],[1319,.66]].forEach(([f,o])=>tone(f,t+o,.22,'sine',.35))}}catch(e){}}
function tkgCount(){if(!TKG.chk)return 0;const l=Math.max(0,TKG_WAIT-(Date.now()-TKG.chk.at)/1000);$('#tkChC').textContent=Math.floor(l/60)+':'+String(Math.floor(l%60)).padStart(2,'0');return l}
function tkgAsk(){TKG.chk={at:Date.now(),e:tkE()};TKG.ring=0;const c=pCur();$('#tkChV').innerHTML=petSVG(c.sp,pStage(c),c.skin,{mood:'happy',p:(pNext(c)||{frac:1}).frac});
 $('#tkChk').hidden=false;document.documentElement.classList.add('gnoscroll');tkgCount();tkgRing();setTimeout(()=>{const b=$('#tkChY');if(b)b.focus()},40)}
function tkgClose(){TKG.chk=null;const o=$('#tkChk');if(o&&!o.hidden){o.hidden=true;if($('#petModal').hidden)document.documentElement.classList.remove('gnoscroll')}}
function tkgYes(){if(!TKG.chk)return;tkgClose();TKG.next=tkE()+tkgGap();pSay('좋아요! 계속 같이 해요',2200)}
function tkgLeave(){if(TK.run){tkPauseAt(TKG.chk?TKG.chk.e:tkE(),'leave');TKG.toast=true}}
/* 1초마다: 앱이 잠들었다 깨어난 틈(화면 꺼짐 등)을 잡고, 확인 창을 띄우고 기다려요 */
function tkgTick(now){
 if(TK.run&&now-pLastT>15000){tkPauseAt(TKG.chk?TKG.chk.e:Math.max(TK.acc,pLastE),'leave');TKG.toast=true;return}
 if(!TK.run){if(TKG.chk)tkgClose();return}
 if(TKG.chk){const l=tkgCount(),k=Math.floor((now-TKG.chk.at)/40000);if(k>TKG.ring){TKG.ring=k;tkgRing()}
  if(l<=0){tkPauseAt(TKG.chk.e,'nochk');try{if(S[curTab].id!='timer')tkgToast('대답이 없어서 멈췄어요 · 눌러서 타이머로')}catch(x){}}return}
 const e=tkE();if(!TKG.next)TKG.next=e+tkgGap();
 if(e>=TKG.next){tkgAsk()}}
function tkgInit(){const g=$('#tkgo').onclick,v=$('#tksv').onclick,r=$('#tkrs').onclick;
 $('#tkgo').onclick=e=>{const was=TK.run;g(e);tkgHide();if(!was&&TK.run){TKG.next=tkE()+tkgGap()}else if(!TK.run)tkgClose()};
 $('#tksv').onclick=e=>{v(e);tkgHide();TKG.next=0;tkgClose()};$('#tkrs').onclick=e=>{r(e);tkgHide();TKG.next=0;tkgClose()};
 $('#tkAwGo').onclick=()=>{if(!TK.run)$('#tkgo').click();tkgHide()};$('#tkChY').onclick=tkgYes;
 document.body.appendChild($('#tkChk'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)tkgLeave();else if(TKG.toast){TKG.toast=false;setTimeout(()=>{try{if(S[curTab].id!='timer')tkgToast('스톱워치가 멈췄어요 · 눌러서 타이머로')}catch(x){}pSay('기다렸어요! 계속할까요?',3000)},300)}});
 addEventListener('pagehide',tkgLeave);document.addEventListener('freeze',tkgLeave)}

/* ===== 순위: 기록 코드를 주고받아 이번 주 연습 시간을 겨뤄요 ===== */
const pWS=()=>{const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return day(x)};
function pWeek(){const ws=pWS(),td=pToday();let s=0;for(const k in PET.log)if(k>=ws&&k<=td)s+=PET.log[k];return s}
function pStreak(){const d=new Date();d.setHours(12,0,0,0);if(!((PET.log[day(d)]||0)>=600))d.setDate(d.getDate()-1);let n=0;while((PET.log[day(d)]||0)>=600&&n<999){n++;d.setDate(d.getDate()-1)}return n}
const pB64e=s=>{const b=new TextEncoder().encode(s);let x='';b.forEach(c=>x+=String.fromCharCode(c));return btoa(x).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const pB64d=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const x=atob(s),b=new Uint8Array(x.length);for(let i=0;i<x.length;i++)b[i]=x.charCodeAt(i);return new TextDecoder('utf-8',{fatal:true}).decode(b)};
function pHash(s){let h=0x811c9dc5;s='pnr|'+s;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36).padStart(6,'0').slice(-6)}
function pCard(){const c=pCur();return{i:PET.me.id,n:PET.me.n,w:pWS(),s:Math.round(pWeek()),t:Math.round(PET.tot||0),k:pStreak(),p:[c.sp,pStage(c),c.skin],x:Object.keys(PET.dex).length,u:Date.now()}}
function pCode(){const j=JSON.stringify(pCard());return 'PN1.'+pB64e(j)+'.'+pHash(j)}
function pParse(txt){const m=String(txt||'').match(/PN1\.([A-Za-z0-9_-]{10,3000})\.([0-9a-z]{6})/);if(!m)return{err:'코드를 찾지 못했어요. 친구가 보낸 메시지를 통째로 붙여 넣어도 돼요.'};
 let j,o;try{j=pB64d(m[1])}catch(e){return{err:'코드가 깨졌어요. 다시 복사해 주세요.'}}if(pHash(j)!==m[2])return{err:'코드가 바뀌었거나 잘렸어요. 친구에게 다시 받아 주세요.'};try{o=JSON.parse(j)}catch(e){return{err:'코드를 읽지 못했어요.'}}
 if(!o||typeof o.i!='string'||!/^[a-z0-9]{6,24}$/.test(o.i)||typeof o.w!='string'||!/^\d{4}-\d\d-\d\d$/.test(o.w))return{err:'이 앱의 기록 코드가 아니에요.'};
 const N=(v,mx)=>Math.max(0,Math.min(mx,Math.round(+v)||0)),p=Array.isArray(o.p)?o.p:[0,0,'base'];
 return{c:{i:o.i,n:String(o.n||'').trim().slice(0,12)||'친구',w:o.w,s:N(o.s,7*86400),t:N(o.t,1e8),k:N(o.k,9999),p:[N(p[0],49),N(p[1],4),typeof p[2]=='string'&&SKINS.hasOwnProperty(p[2])?p[2]:'base'],x:N(o.x,50),u:N(o.u,9e15)}}}
function pImport(txt){const r=pParse(txt);if(r.err)return{ok:false,msg:r.err};const c=r.c;if(c.i==PET.me.id)return{ok:false,msg:'내 코드예요. 친구가 보낸 코드를 넣어 주세요.'};
 const old=PET.fr[c.i];if(old&&old.u>c.u)return{ok:false,msg:c.n+'님의 더 새 기록이 이미 있어요.'};if(!old&&Object.keys(PET.fr).length>=50)return{ok:false,msg:'친구는 50명까지 넣을 수 있어요.'};
 PET.fr[c.i]=c;pSave(true);return{ok:true,msg:old?c.n+'님 기록을 새로 바꿨어요.':c.n+'님을 순위에 넣었어요.'}}
const pBase=()=>location.protocol=='https:'&&/github\.io$/.test(location.hostname)?location.origin+location.pathname:'https://seungbin9180.github.io/claude-code-project/';
const pAgo=u=>{const m=(Date.now()-u)/6e4;return m<60?'방금 받은 기록':m<1440?Math.floor(m/60)+'시간 전 기록':Math.floor(m/1440)+'일 전 기록'};
let pDel='',pRen=false,pRMsg='',pRk='f';
function pRRender(msg){if(msg!=null)pRMsg=msg;const me=PET.me,M=`<p class="mnote prmsg" id="prMsg" aria-live="polite">${esc(pRMsg)}</p>`;
 if(!me.n||pRen){$('#petR').innerHTML=`<div class="prset"><b>순위에 쓸 이름</b><p class="mnote">친구들에게 보이는 이름이에요. 언제든 바꿀 수 있어요.</p><div class="madd"><input id="prName" maxlength="12" placeholder="예: 건반이" value="${esc(me.n||'')}" aria-label="순위에 쓸 이름"><button class="sc2" id="prNameB">정하기</button></div></div>`+M;return}
 const ws=pWS(),mine=pCard(),c=pCur(),rows=[Object.assign({me:1},mine)].concat(pFriends()).map(x=>Object.assign({},x,{ws:x.w==ws?x.s:-1}));
 rows.sort((a,b)=>b.ws-a.ws||(b.me||0)-(a.me||0)||b.u-a.u);let rk=0;
 const li=rows.map(x=>{const cur=x.ws>=0;if(cur)rk++;const sub=`연속 ${x.k}일 · 도감 ${x.x}명`+(x.me?'':' · '+(cur?(x.cl?pAgoL(x.u):pAgo(x.u)):'지난주 기록이라 이번 주는 아직 몰라요'));
  return `<li class="prow${x.me?' me':''}"><span class="prk${cur&&rk<=3&&x.ws>0?' prk'+rk:''}">${cur?rk:'–'}</span><span class="pth">${petSVG(x.p[0],x.p[1],x.p[2],{fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><div class="prm"><b><span>${esc(x.n)}</span>${x.me?'<em>나</em>':''}</b><small>${esc(sub)}</small></div><div class="prt"${x.me?' id="prMyT"':''}>${cur?pHM(x.ws):'–'}</div>${x.me?'':`<button type="button" class="prx${pDel==(x.cl||x.i)?' on':''}" data-del="${esc(x.cl||x.i)}"${x.cl?' data-cl="1"':''} aria-label="${esc(x.n)} 순위에서 빼기">${pDel==(x.cl||x.i)?'빼기':'×'}</button>`}</li>`}).join('');
 const wd=new Date(ws+'T12:00:00');
 $('#petR').innerHTML=`<div class="prme"><span class="pth">${petSVG(c.sp,pStage(c),c.skin,{fit:1}).replace('class="psvg"','class="psvg pthumb"')}</span><div><small>이번 주 내 연습</small><b id="prMyW">${pHM(pWeek())}</b><span>연속 ${pStreak()}일 · ${esc(me.n)} <button type="button" class="prlink" id="prRen">이름 바꾸기</button></span></div></div>
 ${pFcBox()}<button type="button" class="p" id="prShare">내 기록 보내기</button><textarea id="prCode" class="prcode" readonly hidden aria-label="내 기록 코드"></textarea>
 <div class="madd prin"><input id="prIn" placeholder="${pFcOn()?'친구 코드 6자리나 기록 코드':'친구 코드나 메시지 붙여 넣기'}" aria-label="친구 코드" autocomplete="off"><button type="button" class="sc2" id="prAdd">넣기</button></div>${M}
 ${pRkSeg()}${pRk=='a'&&pRkOn()?acBoardHTML():`<h4 class="ph">친구 순위 <span class="prw">${wd.getMonth()+1}월 ${wd.getDate()}일(월)부터</span></h4><ol class="prl">${li}</ol>`}
 <p class="mnote">${pRk=='a'&&pRkOn()?'전체 순위는 로그인한 모든 사람의 이번 주 연습 시간을 보여 줘요. 상위 50명이 나오고, 1분마다 새로 불러와요.':pFcOn()?'로그인한 친구는 친구 코드를 한 번만 넣으면 순위가 저절로 바뀌어요. 로그인하지 않은 친구와는 기록 코드를 주고받아요.':'내 기록 보내기를 눌러 카톡 등으로 친구에게 보내고, 친구가 보낸 메시지를 위 칸에 붙여 넣으면 순위에 올라가요. 친구 순위는 친구가 새 기록을 보내 줘야 바뀌어요.'} 앱을 켜 두고 실제로 연습한 시간(스톱워치, 초견 탭)만 세고, 매주 월요일에 새로 시작해요.</p>`}
/* 순위에 넣을 친구: 기록 코드로 받은 친구 + 로그인 친구(같은 사람이면 새 기록) */
function pFriends(){const m={};Object.values(PET.fr).forEach(x=>m[x.i]=x);try{if(pFcOn())Object.entries(ACF.cards).forEach(([uid,c])=>{if(!c||c.i==PET.me.id)return;const o=m[c.i];if(!o||o.cl||o.u<=c.u)m[c.i]=Object.assign({},c,{cl:uid})})}catch(e){}return Object.values(m)}
const pAgoL=u=>{const m=(Date.now()-u)/6e4;return m<5?'실시간':m<60?Math.floor(m)+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const pRkOn=()=>{try{return typeof acAvail=='function'&&acAvail()}catch(e){return false}};
const pRkSeg=()=>pRkOn()?`<div class="prseg" role="tablist"><button type="button" data-rk="f"${pRk=='f'?' class="on"':''}>친구 순위</button><button type="button" data-rk="a"${pRk=='a'?' class="on"':''}>전체 순위</button></div>`:'';
const pFcOn=()=>{try{return typeof acFcOn=='function'&&acFcOn()}catch(e){return false}};
function pFcBox(){try{if(pFcOn())return `<div class="prfc"><div><small>내 친구 코드 · 친구에게 알려 주세요</small><b>${esc(ACF.fc||'······')}</b></div><button type="button" class="sc2" id="prFcCopy">복사</button></div>`;if(typeof acAvail=='function'&&acAvail())return `<button type="button" class="prlogin" id="prLogin">로그인하면 친구 순위가 저절로 바뀌어요 ›</button>`}catch(e){}return ''}
async function pShare(btn){const code=pCode(),link=pBase()+'#f='+code,fc=pFcOn()&&ACF.fc?`\n로그인했다면 친구 코드 ${ACF.fc} 를 넣으면 순위가 저절로 바뀌어요.`:'',txt=`${PET.me.n}의 이번 주 피아노 연습: ${pHM(pWeek())}\n피아노 연습실 앱 › 타이머 › 연습 펫 › 순위 칸에 이 메시지를 붙여 넣으면 같이 겨룰 수 있어요.${fc}\n${code}\n${link}`;
 const ta=$('#prCode');ta.value=txt;ta.hidden=false;let done=false;
 if(navigator.share&&!inClaude()){try{await navigator.share({text:txt});done=true}catch(e){if(e&&e.name=='AbortError')done=true}}
 if(!done)gmCopyText(txt,btn,'내 기록 보내기')}
function pRInit(){const R=$('#petR');
 R.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id=='prNameB'){const v=($('#prName').value||'').trim().slice(0,12);if(!v){$('#prName').focus();return}PET.me.n=v;pRen=false;pSave(true);pRRender('')}
  else if(b.id=='prRen'){pRen=true;pRRender('');setTimeout(()=>{const i=$('#prName');if(i){i.focus();i.select()}},30)}
  else if(b.id=='prShare')pShare(b);
  else if(b.id=='prAdd'){const v=($('#prIn').value||'').trim();if(pFcOn()&&/^[A-Za-z0-9]{6}$/.test(v)){b.disabled=true;acFriendAdd(v).then(t=>{pRRender(t)},e=>{b.disabled=false;$('#prMsg').textContent=e&&e.m||acMsgOf(e)});return}const r=pImport(v);if(r.ok)pRRender(r.msg);else $('#prMsg').textContent=r.msg}
  else if(b.dataset.rk){pRk=b.dataset.rk;pDel='';pRRender('')}
  else if(b.id=='prBdR'){acBoardLoad(true)}
  else if(b.id=='prFcCopy'){if(ACF.fc)gmCopyText(ACF.fc,b,'복사')}
  else if(b.id=='prLogin'||b.id=='prLogin2'){try{acOpen()}catch(e){}}
  else if(b.dataset.del){const id=b.dataset.del;if(pDel==id){pDel='';if(b.dataset.cl){acFriendDel(id).then(()=>pRRender('순위에서 뺐어요.'),e=>pRRender(acMsgOf(e)));return}delete PET.fr[id];pSave(true)}else pDel=id;pRRender()}};
 R.onchange=e=>{if(e.target.id=='prGb')acBoardSet(e.target.checked).then(()=>pRRender(e.target.checked?'전체 순위에 올렸어요.':'전체 순위에서 내렸어요.'),x=>pRRender(acMsgOf(x)))};
 R.onkeydown=e=>{if(e.key!='Enter')return;if(e.target.id=='prIn'){e.preventDefault();$('#prAdd').click()}else if(e.target.id=='prName'){e.preventDefault();$('#prNameB').click()}};
 const m=location.hash.match(/f=(PN1\.[A-Za-z0-9_-]+\.[0-9a-z]{6})/);
 if(m){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}setTimeout(()=>{const r=pImport(m[1]);let t=r.msg;
  try{if(r.ok&&/iPhone|iPad/.test(navigator.userAgent)&&!matchMedia('(display-mode: standalone)').matches)t+=' 홈 화면에 추가한 앱을 쓰고 있다면, 받은 메시지를 복사해서 그 앱의 순위 칸에도 붙여 넣어 주세요.'}catch(e){}
  try{show(TABI('timer'))}catch(e){}pTabSet('r');pRRender(t);setTimeout(()=>{const p=$('#petSeg');if(p)p.scrollIntoView({block:'start',behavior:'smooth'})},120)},450)}}

