// 祝福影片：把煙霧、特效、願望、台詞合成到一張 720×1280 的畫布，連同配樂一起錄下來
const blessingVideo=(()=>{
const VW=720,VH=1280,FONT='"LXGW WenKai TC","Kaiti TC","BiauKai",serif';
const recCanvas=document.createElement('canvas');recCanvas.width=VW;recCanvas.height=VH;const r=recCanvas.getContext('2d',{alpha:false});
let recorder=null,chunks=[],mime='';
const pickMime=()=>['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
const supported=()=>typeof MediaRecorder!=='undefined'&&!!recCanvas.captureStream&&!!pickMime();
// 中文逐字換行，標點不放行首
function wrap(c,text,maxW){const out=[];for(const part of text.split('\n')){let line='';for(const ch of part){if(line&&c.measureText(line+ch).width>maxW&&!'，。？！、～…'.includes(ch)){out.push(line);line=ch}else line+=ch}out.push(line)}return out}
// 平均分配每行字數，避免最後一行只剩一兩個字
function balance(c,text,maxW){const n=wrap(c,text,maxW).length;if(n===1)return[text];
 // 能在標點後換行就優先，不把一個詞切成兩半
 const parts=text.split(/(?<=[，。？！、；,!?])/);if(parts.length>1){const out=[];for(const p of parts){const l=out.length-1;if(l>=0&&parts.length>n&&c.measureText(out[l]+p).width<=maxW)out[l]+=p;else out.push(p)}if(out.length<=n&&out.every(p=>c.measureText(p).width<=maxW))return out}
 let w=maxW;while(w>120&&wrap(c,text,w-12).length===n)w-=12;return wrap(c,text,w)}
function lines(c,arr,x,y,lh){arr.forEach((s,i)=>c.fillText(s,x,y+i*lh))}
// 影片封面：LINE 等聊天室只顯示影片中間一段（約上下各裁掉 150），正中央又有播放鍵，所以文字放在播放鍵下方的安全範圍
const COVER_TOP='印花樂 × 爐鍋咖啡　神明咖啡',COVER_END='10 秒祝福小動畫，有音樂';
function drawCover(c,text,a){c.save();
 // 整張提亮成溫暖的金紅色，避免縮圖看起來又暗又可怕
 c.globalCompositeOperation='screen';c.globalAlpha=a;const g=c.createRadialGradient(VW/2,430,60,VW/2,560,820);g.addColorStop(0,'#8a5a26');g.addColorStop(.55,'#7a2f18');g.addColorStop(1,'#5a1a10');c.fillStyle=g;c.fillRect(0,0,VW,VH);c.globalCompositeOperation='source-over';
 const x=50,y=786,w=VW-100,h=316,m=text.lastIndexOf('送您一份')+4,l1=text.slice(0,m),l2=text.slice(m);c.textAlign='center';c.textBaseline='middle';
 c.shadowColor='#0008';c.shadowBlur=30;c.fillStyle='#b5301f';c.beginPath();c.roundRect?c.roundRect(x,y,w,h,20):c.rect(x,y,w,h);c.fill();c.shadowBlur=0;
 c.strokeStyle='#f6d48c';c.lineWidth=4;c.strokeRect(x+12,y+12,w-24,h-24);c.lineWidth=1.5;c.strokeRect(x+20,y+20,w-40,h-40);
 c.fillStyle='#ffe3a6';c.font=`700 27px ${FONT}`;c.fillText(COVER_TOP,VW/2,y+56);
 c.fillStyle='#fff8e8';let f1=48;do{c.font=`700 ${f1}px ${FONT}`;f1-=2}while(c.measureText(l1).width>w-90);c.fillText(l1,VW/2,y+117);
 let fs=74;do{c.font=`700 ${fs}px ${FONT}`;fs-=2}while(c.measureText(l2).width>w-90);c.fillText(l2,VW/2,y+192);
 c.fillStyle='#ffe3a6';c.font=`400 27px ${FONT}`;c.fillText(COVER_END,VW/2,y+264);c.restore()}
// 結尾賀卡：畫面與影片共用，w、h 為畫布尺寸
function drawCard(c,w,h,a,info){if(a<=0)return;const u=w/720;c.save();c.globalAlpha=a;c.textAlign='center';c.textBaseline='middle';
 c.font=`700 ${44*u}px ${FONT}`;const wish=wrap(c,info.wish,560*u);const ws=wish.length>3?36:44;c.font=`700 ${ws*u}px ${FONT}`;const wl=balance(c,info.wish,570*u);
 c.font=`400 ${27*u}px ${FONT}`;const rl=info.reply.split(/(?<=[。？！])/).flatMap(s=>balance(c,s,570*u));
 const H=(70+44+wl.length*ws*1.35+26+rl.length*40+(info.qr?196:112))*u,x=40*u,W=w-80*u,y=h-H-44*u+(1-a)*40*u;
 c.shadowColor='#000a';c.shadowBlur=40*u;c.fillStyle='#8f2b20';c.beginPath();c.roundRect?c.roundRect(x,y,W,H,18*u):c.rect(x,y,W,H);c.fill();c.shadowBlur=0;
 c.strokeStyle='#f0c878';c.lineWidth=3*u;c.strokeRect(x+14*u,y+14*u,W-28*u,H-28*u);c.lineWidth=1.2*u;c.strokeRect(x+22*u,y+22*u,W-44*u,H-44*u);
 let q=y+66*u;c.fillStyle='#f6d48c';c.font=`700 ${31*u}px ${FONT}`;c.fillText(info.god+'的祝福',w/2,q);q+=(30+ws*.8)*u;
 c.fillStyle='#fff6e2';c.font=`700 ${ws*u}px ${FONT}`;lines(c,wl,w/2,q,ws*1.35*u);q+=(wl.length*ws*1.35+16)*u;
 c.fillStyle='#ffe3b8';c.font=`400 ${27*u}px ${FONT}`;lines(c,rl,w/2,q,40*u);
 if(info.qr){ // 下方：左邊落款，右邊 QR code 帶到購物頁
  const n=info.qr.length,Q=150*u,qx=x+W-44*u-Q,qy=y+H-40*u-Q,m=Q/(n+6);c.fillStyle='#fffaf0';c.fillRect(qx,qy,Q,Q);c.fillStyle='#2a0f08';
  info.qr.forEach((row,j)=>[...row].forEach((b,i)=>{if(b==='1')c.fillRect(qx+(i+3)*m-.15,qy+(j+3)*m-.15,m+.3,m+.3)}));
  c.textAlign='left';const tx=x+46*u;c.fillStyle='#ffe9b8';c.font=`700 ${25*u}px ${FONT}`;c.fillText('掃我，請眾神喝咖啡',tx,qy+34*u);c.fillStyle='#f0c878';c.font=`400 ${22*u}px ${FONT}`;c.fillText('印花樂 × 爐鍋咖啡',tx,qy+72*u);c.font=`400 ${16*u}px ${FONT}`;c.fillText('© 2026 印花樂　神明圖像版權為印花樂所有',tx,qy+128*u);
 }else{c.fillStyle='#f0c878';c.font=`400 ${22*u}px ${FONT}`;c.fillText('請眾神喝咖啡　印花樂 × 爐鍋咖啡',w/2,y+H-80*u);c.font=`400 ${16*u}px ${FONT}`;c.fillText('© 2026 印花樂　神明圖像版權為印花樂所有',w/2,y+H-49*u);}c.restore()}
// 每一格合成一次：src 為煙霧畫布，fx 為特效畫布，s 為目前畫面狀態
function frame(src,fx,s){if(recorder?.state==='recording')paint(r,src,fx,s)}
// 賀卡圖片：同一個畫面放大成 1080×1920 存成 JPEG
function snapshot(src,fx,s){const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d',{alpha:false});g.scale(1.5,1.5);g.imageSmoothingQuality='high';paint(g,src,fx,s);return c.toDataURL('image/jpeg',.92)}
function paint(r,src,fx,s){
 const k=Math.max(VW/s.W,VH/s.H),dw=s.W*k,dh=s.H*k,ox=(VW-dw)/2,oy=(VH-dh)*.35;
 r.globalAlpha=1;r.drawImage(src,ox,oy,dw,dh);r.drawImage(fx,ox,oy,dw,dh);
 r.textAlign='center';r.textBaseline='middle';const capA=s.captionA*(1-(s.titleA||0));
 for(const c of s.chars){const ca=c.a*(1-(s.titleA||0));if(ca<=.01)continue;r.save();r.globalAlpha=ca;r.translate(ox+c.px*k,oy+c.py*k);r.scale(c.z*k,c.z*k);r.font=`700 34px ${FONT}`;r.shadowColor=s.glow;r.shadowBlur=22*k;r.fillStyle='#fff3cf';r.fillText(c.ch,0,0);r.fillText(c.ch,0,0);r.restore()}
 if(capA>.01){const g=r.createLinearGradient(0,VH-330,0,VH);g.addColorStop(0,'#0000');g.addColorStop(.55,'#000b');r.globalAlpha=capA;r.fillStyle=g;r.fillRect(0,VH-330,VW,330);
  r.shadowColor='#000';r.shadowBlur=14;r.font=`700 38px ${FONT}`;const L=wrap(r,s.caption,650);r.fillStyle='#fff6e2';lines(r,L,VW/2,VH-70-(L.length-1)*54,54);r.font=`400 30px ${FONT}`;r.fillStyle='#f3cf86';r.fillText(s.god,VW/2,VH-70-L.length*54);r.shadowBlur=0;r.globalAlpha=1}
 if(s.titleA>.01)drawCover(r,s.title,s.titleA);
 if(s.card)drawCard(r,VW,VH,s.card,s.info)}
function start(audioStream,first){if(!supported())return false;try{cancel();chunks=[];mime=pickMime();first&&paint(r,...first); // 先畫好完整的第一格，當作分享時的封面，避免封面是黑的

 const st=recCanvas.captureStream(30);audioStream?.getAudioTracks().forEach(t=>st.addTrack(t.clone()));
 recorder=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:4500000,audioBitsPerSecond:128000});recorder.ondataavailable=e=>e.data.size&&chunks.push(e.data);recorder.start(1000);return true}catch(e){recorder=null;return false}}
function stop(){return new Promise(ok=>{const m=recorder;if(!m||m.state==='inactive')return ok(null);const end=setTimeout(()=>ok(null),6000);
 m.onstop=()=>{clearTimeout(end);m.stream.getTracks().forEach(t=>t.stop());recorder=null;const type=(m.mimeType||mime).split(';')[0];ok(chunks.length?new Blob(chunks,{type}):null);chunks=[]};m.stop()})}
function cancel(){if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;recorder.stop();recorder.stream.getTracks().forEach(t=>t.stop())}recorder=null;chunks=[]}
const pause=h=>{try{if(recorder)h?recorder.state==='recording'&&recorder.pause():recorder.state==='paused'&&recorder.resume()}catch(e){}};
return{COVER:COVER_TOP+COVER_END,snapshot,supported,start,stop,cancel,frame,pause,drawCard,FONT}
})();
