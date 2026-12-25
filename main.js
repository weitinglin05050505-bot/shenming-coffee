// 請眾神喝咖啡：主程式（煙霧模擬、劇情、互動）
{
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('c'),fxCv=$('fx'),fx=fxCv.getContext('2d'),say=$('say'),who=$('who'),form=$('form'),wish=$('wish'),note=$('note'),back=$('back');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl2',{antialias:false,alpha:false});
const okFloat=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
let W=0,H=0,A=1,view=[0,0,1000,1700],res=1,T=0,phase='idle',pt=2,lastW=0,god=-1,godT=0,busy=false;
// 許願後的節奏（秒）。影片版總長 10 秒：願望與飛升 4.2＋神明回覆 2.5＋賀卡 3.3
const TIME_SLOW={hold:1.8,fly:2.5,spread:1.6,gap:.13,send:0,reply:6,fade:2.6,fadeLen:1.6,card:4.4},TIME_VIDEO={hold:1.7,fly:1.8,spread:.7,gap:.1,send:4.2,reply:2.5,fade:1.8,fadeLen:1.4,card:3.3};
let TIME=window.cardOnly?TIME_SLOW:TIME_VIDEO;
let received=null; // 從祝福連結打開時：{i 神明, r 回覆編號, w 願望}
let wantRecord=false,wishText='',caption='',capT=9,blob=null,clipUrl='',stopping=false;
let ptr=[0,0,0,0],tilt=[0,0],wishK=0,wishP=[0,0],pulse=0,flash=0,chars=[],answer='',replyAt=[],zones,moves,beard=[0,0,1,0];
let P=PACKS[0],G=GODS[0];
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k;

/* ---------- WebGL 基本工具 ---------- */
let prog={},vel,dyeT,prs,dv,tex={};
const VS='#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}';
function mk(id){const p=gl.createProgram();
 for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,$('common').textContent+$(id).textContent]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(id+gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i);u[n.name]=[gl.getUniformLocation(p,n.name),n.type]}
 return{p,u}}
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);par(gl.LINEAR);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}}
function par(m){for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,m],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x)}
const pair=(w,h)=>({a:target(w,h),b:target(w,h),swap(){[this.a,this.b]=[this.b,this.a]}});
let U={};
function pass(id,out,x){const g=prog[id];gl.useProgram(g.p);gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null);gl.viewport(0,0,out?out.w:cv.width,out?out.h:cv.height);
 const all={...U,...x};let n=0;for(const k in g.u){const[l,ty]=g.u[k],val=all[k];
  if(ty===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,val.t||val);gl.uniform1i(l,n++)}
  else if(ty===gl.FLOAT)gl.uniform1f(l,val);else if(ty===gl.FLOAT_VEC2)gl.uniform2fv(l,val);else if(ty===gl.FLOAT_VEC3)gl.uniform3fv(l,val);else gl.uniform4fv(l,val)}
 gl.drawArrays(gl.TRIANGLES,0,3)}


/* ---------- 版面 ---------- */
$('packs').innerHTML=GODS.map((g,i)=>`<button class="pack" data-i="${i}" aria-label="請${g.name}，${g.tag}"><span class="tag"><b>${g.name}</b>${g.tag}</span></button>`).join('');
const packBtn=[...document.querySelectorAll('.pack')];
function layout(){const w0=innerWidth;if(w0===lastW&&H)return;lastW=w0; // 只有寬度變才重排，避免鍵盤彈出時跳動
 H=Math.max(560,innerHeight);W=Math.min(w0,Math.round(H*.585));H=Math.min(H,Math.round(W*2.19));A=W/H;view=[0,0,1000,1000/A];
 stage.style.width=W+'px';stage.style.height=H+'px';const z=W/1000;
 packBtn.forEach((b,i)=>{const k=PACKS[i].box;b.style.cssText=`left:${Math.min(k[0],k[2])*z}px;top:${Math.min(k[1],k[3])*z}px;width:${Math.abs(k[2]-k[0])*z}px;height:${Math.abs(k[3]-k[1])*z}px`});
 size();if(okFloat){const n=144,m=448;vel=pair(Math.round(n*A),n);prs=pair(Math.round(n*A),n);dv=target(Math.round(n*A),n);dyeT=pair(Math.round(m*A),m)}}
function size(){const d=devicePixelRatio||1,r=Math.min(d,2)*res;cv.width=Math.round(W*r);cv.height=Math.round(H*r);const q=Math.min(d,2);fxCv.width=Math.round(W*q);fxCv.height=Math.round(H*q)}

/* ---------- 聲音 ---------- */
let ac,on=true;
function audio(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();godMusic.setup(ac);godMusic.volume(on?1:0)}ac.resume()}catch(e){ac=null}mediaMode()}
// iPhone 靜音開關預設會擋掉即時合成的聲音：宣告成「媒體播放」，並同時播一段無聲音檔，讓系統當成音樂處理
let silent;
function mediaMode(){try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch(e){}
 if(!silent){const n=8000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,x)=>[...x].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
  t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);
  silent=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...b)));silent.loop=true}
 if(on)silent.play().catch(()=>{});else silent.pause()}
// 切到別的 App 或鎖屏時停止聲音，回來再繼續
document.addEventListener('visibilitychange',()=>{blessingVideo.pause(document.hidden);if(!ac)return;if(document.hidden){ac.suspend();silent?.pause()}else{ac.resume();if(on)silent?.play().catch(()=>{})}});
$('sound').onclick=()=>{on=!on;audio();if(ac)godMusic.volume(on?1:0);$('sound').textContent='聲音：'+(on?'開':'關');$('sound').setAttribute('aria-pressed',on)};

/* ---------- 貼圖 ---------- */
async function load(src,mip){const i=new Image();i.src=src;await i.decode();const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);if(mip)gl.generateMipmap(gl.TEXTURE_2D);par(mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return x}
const godsReady=()=>new Promise(r=>{const f=()=>typeof GOD_TEX!=='undefined'?r():setTimeout(f,120);f()});
async function pick(i){await godsReady();const t=GOD_TEX[i],[a,b,c]=await Promise.all([load(t.col,1),load(t.nor),load(t.sdf)]);
 if(god>=0)[tex.col,tex.nor,tex.sdf].forEach(x=>gl.deleteTexture(x));Object.assign(tex,{col:a,nor:b,sdf:c});god=i;G=GODS[i];P=PACKS[i];
 const[x,y,w,h]=G.rect;zones=[];moves=[];G.zones.forEach(q=>{zones.push((q[0]-x)/w,(q[1]-y)/h,q[2]/w,0);moves.push(q[3]/w,q[4]/h,q[5],0)});
 beard=G.beard?[(G.beard[0]-x)/w,(G.beard[1]-y)/h,G.beard[2]/w,1]:[.5,.5,1,0];
 stage.style.setProperty('--g',`rgb(${G.glow.map(v=>Math.round(v*255))})`)}

/* ---------- 劇情 ---------- */
function speak(s){if(phase!=='idle')s=s.replace(/([。？！])(?=.)/g,'$1\n'); // 選單畫面的提示固定一行，才不會壓到標籤
 caption=s;capT=0;say.style.opacity=0;setTimeout(()=>{say.textContent=s;say.style.opacity=1},220)}
const noteText=note.textContent;
wish.addEventListener('input',()=>{note.textContent=noteText});
function go(p){phase=p;pt=0;note.textContent=noteText;form.hidden=note.hidden=back.hidden=p!=='ask';who.hidden=p==='idle';$('copyright').hidden=p!=='idle';$('panel').classList.toggle('idle',p==='idle');$('panel').hidden=p==='card'||p==='gift';$('gift').hidden=p!=='gift';$('sound').hidden=p==='gift';for(const b of packBtn)b.style.display=p==='idle'?'':'none'}
async function summon(i){if(phase!=='idle'||busy)return;busy=true;audio();speak('煙起，神明將至……');try{await pick(i)}catch(e){busy=false;speak('圖片沒有載入成功，請再點一次');return}
 busy=false;godT=0;who.textContent=G.name;wish.placeholder=G.hint;go('rise');try{document.fonts?.load(`700 40px ${blessingVideo.FONT}`,videoTitle()+blessingVideo.COVER);document.fonts?.load(`400 27px ${blessingVideo.FONT}`,blessingVideo.COVER)}catch(e){} // 標題字型先載好，封面第一格才不會是備用字體
 if(ac){godMusic.gong();godMusic.whoosh(5);godMusic.start(i,ac.currentTime+1.4)}}
$('packs').onclick=e=>{const b=e.target.closest('.pack');if(b)summon(+b.dataset.i)};
function leave(s){go('leave');speak(s);if(ac){godMusic.stop(3.5);godMusic.whoosh(4,.16)}}
back.onclick=()=>phase==='ask'&&leave('神明先回去喝咖啡了');
form.onsubmit=e=>{e.preventDefault();const s=wish.value.trim();if(phase!=='ask')return;if(!s){speak('先寫下心裡的願望吧');wish.focus();return}
 const issue=wishFilter.check(s);if(issue){ // 不合適就停在這裡，保留原文讓人修改；不記錄、不上傳
  speak(issue==='care'?'聽起來很不容易。你不用一個人撐著':issue==='contact'?'願望裡不能放網址或電話':'這句話不適合放進祝福，換個說法吧');
  if(issue==='care')note.textContent='24 小時都有人聽你說：\n安心專線 1925、生命線 1995';return}
 replyAt[god]=((replyAt[god]??Math.floor(Math.random()*2)-1)+1)%G.replies.length;audio();sendWish(s)};
// 送出願望（自己許的，或從祝福連結收到的）
function sendWish(s){wishText=s;
 // 願望先排成幾行讓人讀清楚，停一下再逐字飛向神明
 const L=[...s],per=Math.min(10,Math.floor((W-40)/36)),rows=Math.ceil(L.length/per),fly=Math.min(TIME.gap,TIME.spread/L.length);
 chars=L.map((c,i)=>{const el=document.createElement('span'),row=Math.floor(i/per),n=Math.min(per,L.length-row*per);el.className='ch';el.textContent=c;el.style.opacity=0;el.setAttribute('aria-hidden','true');stage.append(el);
  return{el,ch:c,x:W/2+(i%per-(n-1)/2)*36,y:H*.69+(row-(rows-1)/2)*44,i,d:TIME.hold+i*fly,s:i*.35,a:0,z:1,px:0,py:0}});
 wish.blur();wish.value='';answer=G.replies[replyAt[god]];
 try{document.fonts?.load(`700 40px ${blessingVideo.FONT}`,prayTitle()+s+answer+G.name+'的祝福請眾神喝咖啡印花樂爐鍋×願望正在上達…所有版權為神明圖像©2026');document.fonts?.load(`400 27px ${blessingVideo.FONT}`,answer+G.name+'請眾神喝咖啡印花樂爐鍋×所有版權為神明圖像©2026')}catch(e){}
 wantRecord=!window.cardOnly&&!received;go('send');speak('願望正在上達……')}

/* ---------- 祝福影片：預覽、傳送、儲存 ---------- */
let saver=null;(async()=>{try{saver=await window.claude?.use?.('downloads')??null}catch(e){}if(phase==='gift')giftButtons()})(); // 在 Claude 頁面內存檔用
const framed=window.self!==window.top;
let mode='clip',cardUrl='',cardBlob=null; // mode：目前看的是影片或賀卡
const giftFile=(m=mode)=>{const f=m==='clip'?blob:cardBlob,ext=m==='card'?'jpg':f.type.includes('mp4')?'mp4':'webm';return new File([f],`送您一份${G.name}的祝福.${ext}`,{type:f.type})};
const canShare=()=>{try{return!framed&&!!navigator.canShare?.({files:[giftFile()]})}catch(e){return false}};
// 依照所在環境決定按鈕：能直接分享、能存檔、或都不行
function giftButtons(){if(received){$('tabs').hidden=$('clip').hidden=$('send').hidden=$('link').hidden=$('video').hidden=true;$('cardImg').hidden=false;$('giftNote').textContent='';return}
 const card=mode==='card',share=canShare(),can=share||saver||!framed,what=card?'賀卡':'影片';
 $('tabClip').setAttribute('aria-pressed',!card);$('tabCard').setAttribute('aria-pressed',card);$('clip').hidden=card;$('cardImg').hidden=!card;$('tabs').hidden=$('video').hidden=!blob;
 $('send').hidden=!can;$('send').textContent=`下載${what}`;
 $('giftNote').textContent=card?(can?'祝福連結裡帶著願望，拿到的人都看得到':'長按賀卡，就能存到相簿或傳給想祝福的人（電腦請按右鍵另存圖片）'):can?'祝福連結裡帶著願望，拿到的人都看得到':'這個連結不能直接存影片。可以改存賀卡，或用手機的螢幕錄影錄下來'}
function setMode(m){mode=m;if(m==='card')$('clip').pause();else $('clip').play().catch(()=>{});giftButtons()}
$('tabClip').onclick=()=>setMode('clip');$('tabCard').onclick=()=>setMode('card');
// 把賀卡圖片的 data URL 轉成檔案
function toBlob(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:'image/jpeg'})}
async function finishVideo(){if(stopping)return;stopping=true;blob=await blessingVideo.stop();stopping=false;
 URL.revokeObjectURL(clipUrl);clipUrl=blob?URL.createObjectURL(blob):'';if(blob)$('clip').src=clipUrl;else $('clip').removeAttribute('src');
 cardBlob=toBlob(cardUrl);$('cardImg').src=cardUrl;$('cardImg').alt=`${G.name}的祝福：${wishText}。${answer}`;
 $('giftTitle').textContent=received?'這份祝福送給您':'祝福做好了';$('buy').textContent=received?'我也想要這盒咖啡':'帶一盒神明咖啡回家';$('gift').classList.toggle('recv',!!received);$('done').textContent=received?'也送一份祝福給別人':'請神明回去';
 go('gift');setMode(blob?'clip':'card')}
/* ---------- 祝福連結：把神明、回覆、願望寫進網址 # 後面，不會傳到伺服器 ---------- */
const encodeBlessing=b=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([b.i,b.r,b.w])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function decodeBlessing(h){try{const m=/^#b-([\w-]{4,400})$/.exec(h);if(!m)return null;const t=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),[i,r,w]=JSON.parse(new TextDecoder().decode(Uint8Array.from(t,c=>c.charCodeAt(0))));
 if(!Number.isInteger(i)||!GODS[i]||!Number.isInteger(r)||!GODS[i].replies[r]||typeof w!=='string')return null;const s=[...w.replace(/\s+/g,' ').trim()].slice(0,40).join('');return s&&!wishFilter.check(s)?{i,r,w:s}:null}catch(e){return null}}
const blessingUrl=()=>(framed||location.protocol==='file:'?LINKS.site:location.origin+location.pathname)+'#b-'+encodeBlessing({i:god,r:replyAt[god],w:wishText});
// 傳送祝福連結：一律先開手機內建的分享選單；瀏覽器不開放時（例如 Claude 頁面、部分 App 內建瀏覽器）改用頁面自己的分享選單
const isPhone=/iP(hone|ad|od)|Android/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const shareBox=$('shareBox');
function openShareBox(text,url){const t=encodeURIComponent(`${text}\n${url}`);
 $('toLine').href=isPhone?'https://line.me/R/share?text='+t:`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
 $('toThreads').href='https://www.threads.net/intent/post?text='+t;$('toMail').href=`mailto:?subject=${encodeURIComponent(prayTitle())}&body=${t}`;
 $('toCopy').onclick=async()=>{try{await navigator.clipboard.writeText(`${text}\n${url}`);giftMsg('連結已複製')}catch(e){giftMsg(url)}shareBox.close()};
 shareBox.showModal()}
shareBox.onclick=e=>{if(e.target===shareBox||e.target.closest('a,#shareClose'))shareBox.close()};
$('link').onclick=async()=>{const url=blessingUrl(),text=`${prayTitle()}\n這是印花樂「請眾神喝咖啡」的一段小動畫`;
 if(navigator.share){try{await navigator.share({text:`${text}\n${url}`});giftMsg('祝福連結送出去了');return}catch(e){if(e.name==='AbortError')return}}
 openShareBox(text,url)};
// 分享影片：只傳影片檔和一句話，不帶連結；不能直接傳檔案的環境改成先下載
$('video').onclick=async()=>{const f=giftFile('clip');let ok=false;try{ok=!!navigator.canShare?.({files:[f]})}catch(e){}
 if(ok){try{await navigator.share({files:[f],text:videoTitle()});giftMsg('影片送出去了');return}catch(e){if(e.name==='AbortError')return}}
 setMode('clip');await $('send').onclick();if($('giftNote').textContent==='影片已下載')giftMsg('這裡不能直接分享影片，已先幫您下載，再傳給朋友就可以')};
$('buy').href=LINKS.shop;
$('open').onclick=()=>{$('gate').hidden=true;TIME=TIME_SLOW;replyAt[received.i]=received.r;summon(received.i)};
addEventListener('hashchange',()=>{if(decodeBlessing(location.hash))location.reload()});
const isIos=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const giftMsg=t=>$('giftNote').textContent=t;
async function shareGift(done){try{await navigator.share({files:[giftFile()],title:prayTitle()});giftMsg(done)}catch(e){if(e.name!=='AbortError')giftMsg('這個瀏覽器不能直接傳送，請先下載再傳')}}
$('send').onclick=async()=>{const what=mode==='card'?'賀卡':'影片',f=giftFile();
 // iPhone 只有從分享選單才能存進「照片」，直接下載會跑到「檔案」
 if(isIos&&canShare()){giftMsg(`在選單裡按「儲存${mode==='card'?'影像':'影片'}」，就會存到照片`);return shareGift(`${what}處理好了`)}
 if(saver){try{await saver.save({filename:f.name,data:mode==='card'?cardBlob:blob});return giftMsg(`${what}已下載`)}catch(e){return giftMsg(e?.code==='declined'?'還沒下載，想存時再按一次':e?.code==='host_unavailable'?'這個 App 不能存檔，請改用手機瀏覽器開啟':`${what}沒有下載成功，再按一次試試`)}}
 if(!framed){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);giftMsg(`${what}已下載`)}};
$('done').onclick=()=>{$('clip').pause();if(ac&&ac.state!=='running')ac.resume();if(received){received=null;TIME=window.cardOnly?TIME_SLOW:TIME_VIDEO;try{history.replaceState(null,'',location.pathname)}catch(e){}}leave('眾神咖歡喜，有飲有保庇')};
stage.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)/W,y=1-(e.clientY-b.top)/H;
 const dx=(x-ptr[0])*A,dy=y-ptr[1];ptr[0]=x;ptr[1]=y;if(Math.hypot(dx,dy)<.2){ptr[2]+=dx*3.5;ptr[3]+=dy*3.5}tilt[0]=(x-.5)*.6;tilt[1]=(.5-y)*.4});

function tick(d){T+=d;capT+=d;godT+=d;const p0=pt;pt+=phase==='rise'?d*1.25:d;const hit=x=>p0<x&&pt>=x;
 let dark=0,rev=0,lift=0,kSeal=0,kArt=0,eye=0,kSp=0;
 if(phase==='rise'){dark=ss(0,1.8,pt);kSeal=ss(.3,1.2,pt)*(1-.75*ss(4.5,7,pt));kArt=ss(1.2,2,pt)*(1-ss(4,5.5,pt));lift=ss(2.1,6.4,pt);rev=ss(2,5.4,pt);kSp=ss(2.6,4,pt);eye=ss(6.2,6.8,pt);
  if(hit(2))flash=1;if(hit(6.3))pulse=1;if(hit(4.6)&&received)speak(`有人送您一份${G.name}的祝福`);if(hit(7)){if(received)sendWish(received.w);else{go('ask');speak(G.hello)}}}
 else if(['ask','send','reply','card','gift'].includes(phase)){dark=rev=lift=kSp=eye=1;kSeal=.5}
 else if(phase==='leave'){dark=1-ss(2.4,4.6,pt);rev=1-ss(.6,3.4,pt);lift=1-ss(.3,3.8,pt);eye=1-ss(0,.8,pt);kSp=(1-ss(2.2,3.6,pt))*1.8;kSeal=.3*(1-ss(0,3.4,pt));if(pt>5){go('idle');speak('還想請哪位神明？點一包咖啡')}}
 if(phase==='send'){const sx=W/2,sy=H*.4;let cx=0,cy=0,n=0;
  for(const c of chars){const k=ss(c.d,c.d+TIME.fly,pt),w=Math.sin(k*Math.PI);c.px=mix(c.x,sx,k*k)+Math.sin(pt*2.4+c.s)*22*w;c.py=mix(c.y,sy,k);const show=TIME===TIME_SLOW?ss(0,.4,pt-c.i*.04):1; // 影片版第一格就要看到完整願望
   c.z=(1-.65*k*k)*(1+.35*(1-show));c.a=show*(1-ss(.86,1,k));
   c.el.style.transform=`translate(${c.px}px,${c.py}px) translate(-50%,-50%) scale(${c.z})`;c.el.style.opacity=c.a;if(k<1){cx+=c.px;cy+=c.py;n++}}
  wishK=n&&pt>TIME.hold?1:0;if(n)wishP=[cx/n/W*view[2],cy/n/H*view[3]];
  if(!n&&pt>=TIME.send){chars.forEach(c=>c.el.remove());chars=[];pulse=1.6;if(ac)godMusic.gong(130,.35);go('reply');speak(answer)}}
 else wishK=0;
 if(phase==='reply'&&hit(TIME.reply))go('card');
 if(phase==='card'){if(hit(TIME.fade)&&ac)godMusic.stop(TIME.fadeLen);if(hit(TIME.card))finishVideo()}
 pulse*=Math.exp(-d*.9);flash*=Math.exp(-d*1.6);
 const hi=Math.floor(T/2.6)*5%12,hint=phase==='idle'?[PACKS[hi].art[0],PACKS[hi].art[1],170,calm?0:.4*Math.sin((T/2.6%1)*Math.PI)**2]:[0,0,1,0]; // 待機時，光在 12 包之間輪流走動，提示可以點
 if(restIdle()){ptr[2]=ptr[3]=0;pass('fIdle',null,{A,view,hint,tPhoto:tex.photo});return}
 const e=lift*lift*(3-2*lift)*.5+lift*.5,ar=G.rect[2]/G.rect[3],sh=Math.min(view[3]*.47,820/ar),mv=calm?godEffects.move('breath',0):godEffects.move(G.move,godT),k=lift*lift;
 const nod=phase==='reply'?Math.sin(Math.min(pt,1.6)/1.6*Math.PI)*.22:0,u=sh/800;
 const w=mix(P.art[2],sh*ar,e)*mix(1,mv.sx,k),h=mix(P.art[3],sh,e)*mix(1,mv.sy,k);
 const sp=[mix(P.art[0],500,e)+Math.sin(e*Math.PI)*40*(P.art[0]>500?-1:1)+mv.dx*k*u,mix(P.art[1],view[3]*.375,e)+mv.dy*k*u+(mix(P.art[3],sh,e)-h)/2,w,h];
 const q=(phase==='rise'?ss(.4,1.8,pt)*(1-ss(2.2,3,pt)):0)*(calm?0:2.6);
 U={t:T%600,dt:Math.min(d,.033),A,view,art:P.art,artRot:P.rot,sp,seal:P.seal,rot:mix(P.rot,mv.rot,k),glowC:G.glow,kSeal,kArt,kSp,kWish:wishK,wishP,tSdf:tex.sdf};
 const px=[1/vel.a.w,1/vel.a.h];
 pass('fAdv',vel.b,{tV:vel.a,tS:vel.a,fade:1,fade2:1});vel.swap();
 pass('fForce',vel.b,{tV:vel.a,tD:dyeT.a,px,ptr});vel.swap();ptr[2]=ptr[3]=0;
 pass('fDiv',dv,{tV:vel.a,px});
 for(let i=0;i<14;i++){pass('fJac',prs.b,{tP:prs.a,tQ:dv,px});prs.swap()}
 pass('fGrad',vel.b,{tP:prs.a,tV:vel.a,px});vel.swap();
 const gone=phase==='idle'||phase==='leave'&&pt>2.6;
 pass('fAdv',dyeT.b,{tV:vel.a,tS:dyeT.a,fade:Math.exp(-d*(gone?1.1:.3)),fade2:Math.exp(-d*1.1)});dyeT.swap();
 pass('fSrc',dyeT.b,{tD:dyeT.a});dyeT.swap();
 const b=P.box;
 pass('fShow',null,{tD:dyeT.a,tPhoto:tex.photo,tCol:tex.col,tNor:tex.nor,dark,rev,eye,pulse,flash,hollow:ss(.1,.6,rev),hint,tail:G.tail,beard,'z[0]':zones,'m[0]':moves,
  tilt:[tilt[0]+(calm?0:Math.sin(T*.7)*.5),tilt[1]+nod],shake:[Math.sin(T*71)*q,Math.sin(T*83)*q],pack:[Math.min(b[0],b[2])-3,Math.min(b[1],b[3])-3,Math.max(b[0],b[2])+3,Math.max(b[1],b[3])+3]});
 // 專屬特效
 const z=fxCv.width/1000;fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,fxCv.width,fxCv.height);
 const amt=phase==='idle'?0:phase==='rise'?ss(5,7,pt):phase==='leave'?1-ss(0,1.6,pt):1;
 if(amt>.03){fx.setTransform(z,0,0,z,0,0);godEffects.draw(fx,G.fx,calm?2:godT,{x:500,y:view[3]*.375,w:sh*ar,h:sh},amt,pulse)}}
const prayTitle=()=>`送您一份${G.name}的祝福`;
const videoTitle=()=>`送您一份來自${G.name}的祝福`; // 影片封面與分享影片時附的文字
const cardInfo=()=>({god:G.name,wish:wishText,reply:answer,qr:LINKS.qr});
// 畫面畫完後，同一格合成到影片，再把賀卡疊到螢幕上
function afterTick(){const a=phase==='card'?ss(0,.7,pt):0;
 const shot={title:videoTitle(),titleA:phase==='send'?1-ss(TIME.hold-.3,TIME.hold+.2,pt):0, // 標題只出現在封面，願望起飛就淡出
  W,H,chars,god:G.name,caption,captionA:phase==='card'?1-ss(0,.4,pt):ss(.1,.6,capT),glow:stage.style.getPropertyValue('--g'),card:a,info:a?cardInfo():null};
 if(phase==='send')cardUrl='';
 if(wantRecord&&phase==='send'){wantRecord=false;blessingVideo.start(ac&&godMusic.stream(),[cv,fxCv,shot])}
 blessingVideo.frame(cv,fxCv,shot);if(phase==='card'&&pt>1.4&&!cardUrl)cardUrl=blessingVideo.snapshot(cv,fxCv,shot);
 if(a){fx.setTransform(1,0,0,1,0,0);blessingVideo.drawCard(fx,fxCv.width,fxCv.height,a,cardInfo())}}

/* ---------- 啟動 ---------- */
let prev=0,slow=0,cnt=0,fxRes=1,lastAvg=0,lock=false;
const restIdle=()=>phase==='idle'&&pt>1.5; // 選神明畫面（煙已散盡）：只畫清晰的靜態底圖
function loop(n){const d=Math.min(.12,(n-prev)/1000||.016),raw=n-prev;prev=n;
 // 解析度只在神明出現、真的跑不動（低於約 28 格／秒）時才調低；選神明畫面一律用最清晰
 // 要先調大小再畫：改畫布大小會清空畫面，若畫完才改，那一格會變全黑而閃爍
 if(restIdle()||phase==='gift')cnt=slow=0;
 else if(raw<200&&!lock){slow+=raw;if(++cnt===45){const avg=slow/45;
  if(lastAvg&&avg>lastAvg*.92){fxRes=Math.min(1,fxRes/.8);lock=true} // 調低也沒變快（例如省電模式），就調回來不再試
  else if(avg>36&&fxRes>.7){lastAvg=avg;fxRes*=.8}else lastAvg=0;cnt=slow=0}}
 const want=restIdle()?1:fxRes;if(want!==res){res=want;size()}
 if(phase!=='gift'){tick(d);afterTick()} // 看影片時停止運算，省電
 requestAnimationFrame(loop)}
async function start(s){
 layout();
 if(!okFloat){stage.style.background=`url(${BOARD}) top/100% auto`;say.textContent='這個瀏覽器不支援煙霧動畫，請換一個瀏覽器開啟';$('packs').hidden=true;return}
 for(const k of['fAdv','fForce','fSrc','fDiv','fJac','fGrad','fShow','fIdle'])prog[k]=mk(k);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));par(gl.LINEAR);
 tex={photo:await load(BOARD,1),col:blank,nor:blank,sdf:blank};zones=Array(12).fill(1);moves=Array(12).fill(0);
 addEventListener('resize',layout);cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload()); // 等系統恢復後才重載，避免連續重整
 if(s&&s.ask&&GODS[s.i]){await pick(s.i);who.textContent=G.name;wish.placeholder=G.hint;go('ask');speak(G.hello);wish.value=s.w||''}
 received=decodeBlessing(location.hash);if(received&&phase==='idle'){$('gateTitle').textContent='有一份祝福\n等您打開';$('gateText').textContent=`點開，看看${GODS[received.i].name}帶了什麼給您`;$('gate').hidden=false}
 window.stepAnimation=tick;if(!window.MANUAL)requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({ask:phase==='ask',i:god,w:wish.value}));
hot?.ready?hot.ready(start):start(hot?.data);
}
