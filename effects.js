// 每位神明專屬的特效，畫在煙霧上層的 2D 畫布。座標單位與桌面照片相同（寬 1000）
const godEffects=(()=>{
const TAU=Math.PI*2,h=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)},ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let g,T,S,K,P; // 畫布、時間、神明位置、出現程度、光芒脈動
const at=(x,y,s,r,a,f)=>{if(a<=.01)return;g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.globalAlpha=Math.min(1,a*K);f();g.restore()};
const fill=(c,b)=>{g.fillStyle=c;g.beginPath();b();g.fill()},line=(c,w,b)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();b();g.stroke()};
const glow=(x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));g.globalAlpha=Math.min(1,a*K);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
// 神明身體範圍：在祂「背後」的東西要隱藏
const behind=(x,y)=>{const u=(x-S.x)/(S.w*.44),v=(y-S.y)/(S.h*.47);return ss(.75,1.15,Math.hypot(u,v*.95))};
const D={
coin(sp){const c=Math.cos(sp),w=Math.max(.12,Math.abs(c));g.scale(w,1);fill('#a8650f',()=>g.arc(1.5/w,1,14,0,TAU));fill(c>0?'#ffd257':'#f3b431',()=>g.arc(0,0,14,0,TAU));line('#c98512',1.8,()=>g.arc(0,0,11,0,TAU));fill('#8a4d08',()=>g.rect(-3.6,-3.6,7.2,7.2))},
ingot(){fill('#f0a81e',()=>{g.moveTo(-22,-6);g.quadraticCurveTo(-12,3,0,3);g.quadraticCurveTo(12,3,22,-6);g.quadraticCurveTo(19,13,9,14);g.lineTo(-9,14);g.quadraticCurveTo(-19,13,-22,-6)});fill('#ffd662',()=>g.ellipse(0,0,11,8,0,Math.PI,TAU));fill('#ffe9a3',()=>g.ellipse(-3,-3,4,2,-.3,0,TAU))},
petal(a,b){fill(a,()=>{g.moveTo(0,-13);g.bezierCurveTo(11,-6,9,9,0,13);g.bezierCurveTo(-9,9,-11,-6,0,-13)});line(b,1,()=>{g.moveTo(0,-8);g.lineTo(0,9)})},
blossom(a){for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);fill(a,()=>g.ellipse(0,-7.5,5,7,0,0,TAU));g.restore()}fill('#ffdf7a',()=>g.arc(0,0,3.4,0,TAU))},
heart(c){fill(c,()=>{g.moveTo(0,12);g.bezierCurveTo(-20,-3,-10,-17,0,-6);g.bezierCurveTo(10,-17,20,-3,0,12)});fill('#ffffff66',()=>g.ellipse(-6,-6,2.6,4,.6,0,TAU))},
star(c){fill(c,()=>{for(let i=0;i<8;i++){const r=i%2?3.2:15,a=i*TAU/8;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath()})},
paw(c){fill(c,()=>g.ellipse(0,6,11,9,0,0,TAU));[[-12,-5],[-4.5,-12],[4.5,-12],[12,-5]].forEach(([x,y])=>fill(c,()=>g.ellipse(x,y,4,5.4,x*.03,0,TAU)))},
leaf(c){fill(c,()=>{g.moveTo(0,0);g.bezierCurveTo(4,-14,18,-16,26,-10);g.bezierCurveTo(20,2,8,5,0,0)});line('#ffffff55',1,()=>{g.moveTo(2,-1);g.quadraticCurveTo(12,-8,21,-9)})},
peach(){fill('#4fa77c',()=>{g.moveTo(0,-15);g.quadraticCurveTo(15,-29,25,-15);g.quadraticCurveTo(12,-9,0,-15)});const q=g.createRadialGradient(-6,-4,2,0,2,24);q.addColorStop(0,'#ffe0cf');q.addColorStop(.6,'#fb9d96');q.addColorStop(1,'#e2596e');g.fillStyle=q;g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-28,8,-20,-20,0,-14);g.bezierCurveTo(20,-20,28,8,0,20);g.fill();line('#d9566a88',1.6,()=>{g.moveTo(0,-14);g.quadraticCurveTo(-7,2,0,18)})},
cloud(){const c='#fff3d6';fill('#f6dca3',()=>{g.moveTo(-60,16);g.bezierCurveTo(-74,-2,-46,-16,-36,-4);g.bezierCurveTo(-34,-32,6,-34,10,-8);g.bezierCurveTo(24,-24,52,-10,42,6);g.bezierCurveTo(62,4,72,16,60,18);g.closePath()});const sp=(x,y,r,d)=>line('#d99b2f',2.6,()=>{for(let i=0;i<=24;i++){const a=i/24*4.4*d,q=r*(1-i/28);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}});sp(-12,-8,17,1);sp(24,2,12,-1);sp(-46,6,10,1);line(c,2,()=>{g.moveTo(-56,13);g.lineTo(56,14)})},
lantern(ch){fill('#5b2a12',()=>g.rect(-13,-36,26,6));const q=g.createLinearGradient(-26,0,26,0);q.addColorStop(0,'#c9381f');q.addColorStop(.5,'#ff8b4a');q.addColorStop(1,'#b92c1b');g.fillStyle=q;g.beginPath();g.ellipse(0,0,27,31,0,0,TAU);g.fill();[-13,0,13].forEach(x=>line('#ffd08a55',1.4,()=>g.ellipse(0,0,Math.abs(x)+.1,31,0,x<0?Math.PI/2:-Math.PI/2,x<0?Math.PI*1.5:Math.PI/2)));fill('#5b2a12',()=>g.rect(-13,29,26,6));[-6,0,6].forEach(x=>line('#f1b53d',2,()=>{g.moveTo(x,35);g.lineTo(x+Math.sin(T*3+x)*2,54)}));g.fillStyle='#fff1c9';g.font='700 30px "LXGW WenKai TC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,0,2)}
};
// 飄落、上升、繞行三種共用動線
function fall(n,sp,f,size=1,o={}){for(let i=0;i<n;i++){const p=(h(i)+T*sp*(.7+.6*h(i+50)))%1,q=o.up?1-p:p,x=S.x+(h(i+9)-.5)*980+Math.sin(T*(.8+h(i))+i)*34,y=S.y-S.h*.78+q*S.h*1.55;const a=ss(0,.1,p)*(1-ss(.82,1,p))*(i%3?behind(x,y):.35+.65*behind(x,y));at(x,y,size*(.75+.6*h(i+20)),T*(h(i+3)-.5)*(o.spin??2.4)+i,a,()=>f(i))}}
function orbit(n,rx,ry,sp,dy,f,size=1,upright=1){for(let i=0;i<n;i++){const a=T*sp+i*TAU/n,x=S.x+Math.cos(a)*rx*S.w,y=S.y+dy*S.h+Math.sin(a)*ry*S.h,z=Math.sin(a);at(x,y,size*(1+.22*z),upright?Math.sin(T*2+i)*.1:T+i,(z<0?behind(x,y)*(.8+.2*z):1),()=>f(i,z))}}
const sparkle=(n,c)=>{g.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const k=T*.5+h(i),e=Math.floor(k),q=k-e,x=S.x+(h(i+e*7)-.5)*S.w*1.5,y=S.y+(h(i*3+e*5)-.5)*S.h*1.15;at(x,y,.5+h(i)*.7,0,Math.sin(q*Math.PI)*.9,()=>D.star(c))}g.globalCompositeOperation='source-over'};
const FX={
heaven(){ // 天光、祥雲
 g.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=S.x+(i-3)*140+Math.sin(T*.3+i)*30,a=.1+.07*Math.sin(T*.9+i*1.7)+P*.1;g.globalAlpha=Math.max(0,a*K);const q=g.createLinearGradient(0,S.y-S.h*.85,0,S.y+S.h*.5);q.addColorStop(0,'#ffe09a');q.addColorStop(1,'#ffe09a00');g.fillStyle=q;g.beginPath();g.moveTo(S.x+(x-S.x)*.5-16,S.y-S.h*.85);g.lineTo(S.x+(x-S.x)*.5+16,S.y-S.h*.85);g.lineTo(x+52,S.y+S.h*.5);g.lineTo(x-52,S.y+S.h*.5);g.fill()}g.globalCompositeOperation='source-over';
 [[-.62,.4,1.7,.5],[.6,.43,1.9,.42],[-.2,.5,2.1,.36],[.27,.53,1.7,.55],[-.7,-.16,1.1,.3],[.72,-.2,1.2,.34]].forEach(([x,y,s,v],i)=>at(S.x+x*S.w+Math.sin(T*v+i)*42,S.y+y*S.h+Math.sin(T*.7+i*2)*7,s,0,.92,()=>D.cloud()));sparkle(12,'#ffe6a6')},
sea(){ // 三層海浪與水花
 const L=S.y+S.h*.34;[['#0f5f78d0',0,26,.0062,.9],['#1b8b9ed0',34,22,.0078,-1.2],['#52bcc4d8',70,17,.0095,1.6]].forEach(([c,dy,amp,f,v],k)=>{const Y=x=>L+dy+Math.sin(x*f+T*v)*amp+Math.sin(x*f*2.3-T*v*1.4)*amp*.4,X=x=>ss(520,300,Math.abs(x-S.x));g.globalAlpha=K;const q=g.createLinearGradient(0,L+dy-20,0,L+dy+190);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.beginPath();g.moveTo(0,L+260);for(let x=0;x<=1000;x+=20)g.lineTo(x,Y(x)+(1-X(x))*60);g.lineTo(1000,L+260);g.fill();line('#eafcff',k===2?5:3,()=>{for(let x=0;x<=1000;x+=20)g.lineTo(x,Y(x)+(1-X(x))*60)})
  ;for(let i=0;i<7;i++){const p=(T*.8+h(i+k*9))%1,x=S.x+(h(i*3+k)-.5)*820;at(x,Y(x)-Math.sin(p*Math.PI)*46,1,0,1-p,()=>fill('#eafcff',()=>g.arc(0,0,4.6-p*2,0,TAU)))}});sparkle(8,'#bff4ff')},
ink(){ // 金字繞行、毛筆劃過
 const W='福慧文思學智';orbit(6,.74,.17,.55,.02,(i,z)=>{g.shadowColor='#7dffb8';g.shadowBlur=18;g.fillStyle=z<0?'#9fd9ae':'#f2ffd8';g.font='700 62px "LXGW WenKai TC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(W[i],0,0)});
 const p=(T*.22)%1,Q=u=>[S.x-S.w*.78+u*S.w*1.56,S.y+S.h*.45+Math.sin(u*7)*34];for(let i=0;i<150;i++){const u=i/149;if(u>p*1.5)break;const[x,y]=Q(u),w=(7*(.5+.5*Math.sin(u*9+1))+3)*ss(0,.06,u)*(.35+.65*ss(1,.8,u));at(x,y,1,0,(1-ss(.72,1,p))*.8,()=>fill('#d8f5c0',()=>g.ellipse(0,0,8,w,.5,0,TAU)))}fall(9,.05,()=>D.star('#d9ffd0'),.6,{up:1})},
gold(){ // 金幣與元寶雨
 fall(26,.17,i=>i%5?D.coin(T*4+i):D.ingot(),1.75,{spin:1.2});const p=(T*.55)%1;for(let i=0;i<8;i++){const a=-Math.PI*(.12+.76*i/7),r=p*320;at(S.x+Math.cos(a)*r,S.y+S.h*.08+Math.sin(a)*r+p*p*260,1.3,0,1-ss(.6,1,p),()=>D.coin(T*6+i))}sparkle(12,'#fff0a8')},
thread(){ // 紅線與愛心
 const x0=S.x,y0=S.y+S.h*.23,B=(s,k)=>()=>{g.moveTo(x0+s*30,y0);const a=Math.sin(T*1.1+k)*50,b=Math.cos(T*.9+k)*60;g.bezierCurveTo(x0+s*210,y0+120+a,x0+s*300,y0-260+b,x0+s*420,y0-60+a);g.bezierCurveTo(x0+s*500,y0+80,x0+s*330,y0+230+b,x0+s*250,y0+130+a)};
 g.globalAlpha=K;[-1,1].forEach(s=>{line('#ff335033',18,B(s,s));line('#e8203f',5.5,B(s,s));line('#ff8d9a',1.6,B(s,s))});at(x0,y0+4,1.5,0,1,()=>{line('#e8203f',5,()=>{g.ellipse(-15,-5,15,9,.4,0,TAU);g.moveTo(30,-5);g.ellipse(15,-5,15,9,-.4,0,TAU)});fill('#ff5a6e',()=>g.arc(0,0,6,0,TAU))});
 fall(15,.09,i=>D.heart(['#ff5f7a','#ff94a4','#e93a5b'][i%3]),1.35,{up:1,spin:.25})},
dipper(){ // 北斗七星與劍光
 const Q=[[-.72,-.5],[-.5,-.62],[-.27,-.6],[-.05,-.56],[.12,-.44],[.52,-.5],[.62,-.68]].map(([x,y])=>[S.x+x*S.w,S.y+y*S.h-10]),k=(T*.9)%10;line('#9fe6ff',2.4,()=>Q.forEach(([x,y],i)=>i<=k&&g.lineTo(x,y)));Q.forEach(([x,y],i)=>{const a=i<=k?1:.25;glow(x,y,46,'rgba(130,220,255,.7)',a);at(x,y,1.5+.3*Math.sin(T*4+i),0,a,()=>D.star('#f2fdff'))});
 const c=T%3.2;if(c<.55){const p=c/.55;g.globalCompositeOperation='lighter';for(let i=0;i<230;i++){const u=i/229;if(u>p*1.6||u<p*1.6-.8)continue;const a=2.6-u*3.4;at(S.x+Math.cos(a)*S.w*.72,S.y+Math.sin(a)*S.h*.46,1,a,(1-p)*.24,()=>fill('#8fe3ff',()=>g.ellipse(0,0,4+30*Math.sin(u*Math.PI),18,0,0,TAU)))}g.globalCompositeOperation='source-over'}
 for(let i=0;i<14;i++){const a=T*(.8+h(i)*.4)+i*TAU/14,r=S.w*(.56+.1*h(i+4)),x=S.x+Math.cos(a)*r,y=S.y+S.h*.4+Math.sin(a)*46;at(x,y,1,a,Math.sin(a)<0?behind(x,y):.8,()=>fill('#8fe3ff',()=>g.ellipse(0,0,3,11,0,0,TAU)))}},
lantern(){ // 燈籠巡行
 orbit(4,.74,.13,.42,-.02,i=>{g.globalAlpha*=1;D.lantern('明察秋毫'[i])},1.5);for(let i=0;i<4;i++){const a=T*.42+i*TAU/4,z=Math.sin(a),x=S.x+Math.cos(a)*.74*S.w,y=S.y-.02*S.h+z*.13*S.h;g.globalCompositeOperation='lighter';glow(x,y,130,'rgba(255,140,60,.42)',(z<0?behind(x,y):1)*(.8+.2*Math.sin(T*9+i)));g.globalCompositeOperation='source-over'}fall(12,.08,()=>fill('#ffc27a',()=>g.arc(0,0,3.4,0,TAU)),1,{up:1})},
lotus(){ // 漣漪、蓮瓣、甘露
 const y=S.y+S.h*.44;for(let i=0;i<4;i++){const p=(T*.2+i/4)%1;g.globalAlpha=K*(1-p)*.8;line('#d9f6ff',3,()=>g.ellipse(S.x,y,S.w*(.35+p*.5),(S.w*(.35+p*.5))*.2,0,0,TAU))}fall(17,.055,i=>D.petal(i%2?'#ffffff':'#bfe6ea','#8cc6cf'),1.35,{spin:1});sparkle(9,'#ffffff')},
peach(){ // 蟠桃與桃花
 orbit(5,.72,.15,.48,.1,()=>D.peach(),1.75);fall(20,.08,i=>D.blossom(i%2?'#ffb3bf':'#ff8fa5'),1.1,{spin:1.6})},
blade(){ // 青龍刀光、火星
 const c=T%2.8;if(c<.6){const p=c/.6;g.globalCompositeOperation='lighter';for(let i=0;i<230;i++){const u=i/229;if(u>p*1.7||u<p*1.7-.9)continue;const a=-2.5+u*3.3;at(S.x+Math.cos(a)*S.w*.7,S.y-10+Math.sin(a)*S.h*.45,1,a,(1-p)*.22,()=>{fill('#ff9b3d',()=>g.ellipse(0,0,8+26*Math.sin(u*Math.PI),17,0,0,TAU));fill('#fff0c4',()=>g.ellipse(5,0,3+8*Math.sin(u*Math.PI),15,0,0,TAU))})}g.globalCompositeOperation='source-over'}
 g.globalCompositeOperation='lighter';fall(24,.2,i=>fill(i%2?'#ffb04d':'#ff7430',()=>g.ellipse(0,0,2.6,5.5,0,0,TAU)),1,{up:1});g.globalCompositeOperation='source-over'},
sprout(){ // 腳邊發芽開花、金穀粒
 for(let i=0;i<9;i++){const p=(T*.13+h(i+2))%1,gr=ss(0,.35,p),a=1-ss(.86,1,p),x=S.x+(i-4)*S.w*.17,b=S.y+S.h*.5+Math.abs(i-4)*7+h(i)*16,H=(70+60*h(i+7))*gr,sw=Math.sin(T*1.6+i)*9*gr;g.globalAlpha=a*K;line('#5c9a3a',5,()=>{g.moveTo(x,b);g.quadraticCurveTo(x,b-H*.5,x+sw,b-H)});at(x+sw*.5,b-H*.5,gr*1.1,0,a,()=>D.leaf('#7cc04b'));g.save();g.translate(x+sw*.7,b-H*.68);g.scale(-1,1);at(0,0,gr,0,a,()=>D.leaf('#96d25c'));g.restore();const f=ss(.35,.55,p);at(x+sw,b-H,f*1.5,T*.2,a,()=>D.blossom(i%2?'#ffd75e':'#ff9f7a'))}
 fall(15,.09,()=>fill('#ffe07a',()=>g.ellipse(0,0,4,7,0,0,TAU)),1.1,{up:1})},
paw(){ // 腳印、咬錢
 for(let i=0;i<10;i++){const p=(T*.32+i/10)%1,a=i/10*TAU+.3,x=S.x+Math.cos(a)*S.w*.76,y=S.y+S.h*.1+Math.sin(a)*S.h*.43;at(x,y,2*(1.35-.35*ss(0,.1,p)),a+Math.PI/2,ss(0,.05,p)*(1-ss(.35,.8,p)),()=>D.paw('#ffb03a'))}
 fall(10,.16,i=>D.coin(T*4+i),1.6);const c=T%2.4;if(c<.7)for(let k=0;k<3;k++){const p=c/.7,r=S.w*(.3+p*.55+k*.08);g.globalAlpha=K*(1-p)*.8;line('#ffd48a',7-k*2,()=>g.arc(S.x-S.w*.1,S.y-S.h*.02,r,-2.6-.2,-.5+.2))}}
};
// 身體動作：回傳位移、旋轉、縮放
const MOVE={
majestic:t=>({dy:Math.sin(t*.9)*9,rot:Math.sin(t*.5)*.012}),
boat:t=>({dx:Math.sin(t*.8)*16,dy:Math.sin(t*1.6)*12,rot:Math.sin(t*.8+.8)*.055}),
scholar:t=>({dy:Math.sin(t*1.3)*8,rot:Math.sin(t*1.3)*.022+Math.max(0,Math.sin(t*.65))*.02}),
bounce:t=>{const b=Math.abs(Math.sin(t*3));return{dy:-b*24+10,rot:Math.sin(t*3)*.03,sy:.97+b*.045,sx:1.03-b*.04}},
gentle:t=>({dx:Math.sin(t*.9)*9,dy:Math.sin(t*1.5)*7,rot:Math.sin(t*.9)*.03}),
guard:t=>{const k=t%3.2,s=k<.55?Math.sin(k/.55*Math.PI):0;return{dy:Math.sin(t*1.2)*8-s*18,rot:Math.sin(t*1.1)*.016+s*.07,sx:1+s*.03,sy:1+s*.03}},
judge:t=>({dy:Math.sin(t)*6,rot:Math.sin(t*.7)*.014,sy:1+.012*Math.sin(t*2)}),
breath:t=>({dy:Math.sin(t*.8)*11,sx:1+.012*Math.sin(t*.8),sy:1+.014*Math.sin(t*.8)}),
dance:t=>({dx:Math.sin(t*1.2)*20,dy:-Math.abs(Math.sin(t*1.2))*9,rot:Math.sin(t*1.2+.5)*.05}),
warrior:t=>{const k=t%2.8,s=k<.6?Math.sin(k/.6*Math.PI):0;return{dx:s*22,dy:Math.sin(t*1.1)*8,rot:Math.sin(t*.9)*.018+s*.12}},
jolly:t=>{const b=Math.abs(Math.sin(t*2));return{dy:-b*13+6,rot:Math.sin(t*2)*.05,sx:1.015-b*.02,sy:.985+b*.025}},
pounce:t=>{const k=t%2.4,p=Math.min(1,k/.7),a=k<.7?Math.sin(p*Math.PI):0,q=k>.7&&k<1?Math.sin((k-.7)/.3*Math.PI):0;return{dy:-a*95+Math.sin(t*2)*3,dx:Math.sin(t*1.3)*12,rot:k<.7?Math.cos(p*Math.PI)*-.09:Math.sin(t*2)*.014,sx:1-a*.05+q*.07,sy:1+a*.07-q*.09}}
};
return{draw(ctx,name,t,s,k,p){g=ctx;T=t;S=s;K=k;P=p;if(k>.03){g.save();FX[name]();g.restore()}},move:(n,t)=>({dx:0,dy:0,rot:0,sx:1,sy:1,...MOVE[n](t)})}
})();
