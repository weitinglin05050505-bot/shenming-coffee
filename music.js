// 配樂：全部即時合成。同一套廟埕樂器與五聲音階（風格一致），
// 每位神明各有自己的調、速度、主奏樂器、旋律與鑼鼓點
const godMusic=(()=>{
const SCALE={gong:[0,2,4,7,9],shang:[0,2,5,7,10],jue:[0,3,5,8,10],zhi:[0,2,5,7,9],yu:[0,3,5,7,10]};
// bar：每小節幾步；a、b：兩段旋律各 4 小節，數字為音階級數，- 延長，. 休止；bass：每小節低音級數
// drum：K 大鼓、k 輕大鼓、t 小鼓、w 木魚、v 低木魚、c 鈸、G 大鑼、b 磬、s 竹板
// acc：伴奏方式；sig：專屬音效；drone：持續低音量；wet：殘響多寡；swing：搖擺感
const SONG=[
// 玉皇大帝：天庭大典。編鐘、人聲合唱、大鑼
{root:146.8,scale:'gong',bpm:54,bar:8,lead:'bell',acc:'choir',bass:[0,3,4,0],drum:'G.......K...k...',drone:1,wet:1.3,a:'4---5---7-------9---8-7-5-------',b:'7---9---a-------9-8-7-5-7-------'},
// 媽祖：六八拍船歌。笛、豎琴般的琶音、海潮
{root:174.6,scale:'zhi',bpm:84,bar:6,lead:'flute',acc:'roll',bass:[0,3,2,0],drum:'............b...........',drone:.5,wet:1.1,sig:'sea',a:'5--7-88--7--5-7-3-5-----',b:'8--9-a9--8--7-8-5-7-----'},
// 文昌：書房小品。乾淨的短撥弦、木魚當節拍
{root:220,scale:'gong',bpm:104,bar:8,lead:'pizz',acc:'canon',bass:[0,4,3,0],drum:'w.v.w.vv',drone:0,wet:.45,a:'5.7.8.7.5.4.2...4.5.7.5.4.2.0...',b:'9.8.7.8.9.a.9...8.7.5.7.8.5.5...'},
// 財神：迎神陣頭。嗩吶、密集鑼鼓鈸
{root:130.8,scale:'gong',bpm:138,bar:8,lead:'suona',acc:'oompah',bass:[0,3,4,0],drum:'K.tcKttcK.tcKtcc',drone:0,wet:.6,a:'5-578-7-5-4-5---7-789-8-7-5-7---',b:'a-a-9-8-9-8-7---5-7-8-7-5-4-5---'},
// 月老：三拍子情歌。二胡、溫柔撥弦
{root:196,scale:'gong',bpm:78,bar:6,lead:'erhu',acc:'waltz',bass:[0,3,4,0],drum:'............b...........',drone:.6,wet:1,a:'2---4-5---4-7---5-4-----',b:'9---8-7---5-4-5-2-0-----'},
// 玄天上帝：夜戰。低沉簫聲、戰鼓連擊、不斷推進的低音
{root:110,scale:'yu',bpm:112,bar:8,lead:'xiao',acc:'pulse',bass:[0,0,3,2],drum:'K..kK.ttK..kKttG',drone:.8,wet:.9,sig:'steel',a:'5-------7---8---7-----5-4-------',b:'8-------a---9-8-7-------5-------'},
// 城隍爺：升堂。低音三弦重複句、驚堂木、搖擺步伐
{root:98,scale:'yu',bpm:92,bar:8,lead:'pluckLow',acc:'riff',bass:[0,0,3,0],drum:'K.s...v.K.ss..vc',swing:.3,drone:.2,wet:.7,a:'..5.7.5...4.5.....7.8.7...5.4...',b:'..8.7.8...5.7.....4.5.4...2.0...'},
// 觀世音：靜心。頌缽、長笛音、低吟、水滴，沒有鼓點
{root:130.8,scale:'gong',bpm:44,bar:8,lead:'flute',acc:'bowl',bass:[0,2,4,0],drum:'b...............',drone:1,wet:1.7,sig:'drop',a:'5-------7-------4-------5-------',b:'9-------7-------8-------5-------'},
// 西王母：瑤池宴。古箏刮奏、亮晶晶的小鐘、圓舞
{root:233.1,scale:'zhi',bpm:118,bar:6,lead:'zheng',acc:'gliss',bass:[0,3,2,0],drum:'b.....w.....',drone:.4,wet:1.1,a:'5-7-8-a---8-7-8-5-7-----',b:'a-9-8-7---5-8-7-4-5-----'},
// 關公：出征。號角、琵琶輪指、馬蹄節奏
{root:146.8,scale:'shang',bpm:126,bar:6,lead:'horn',acc:'gallop',bass:[0,0,3,4],drum:'K.kK.kK.kKtt',drone:.4,wet:.9,a:'0--3--5-----5-453-0-----',b:'5--7--8-----7-575-3-----'},
// 土地公：散步。短促口哨、木魚蹦跳、鳥叫
{root:196,scale:'zhi',bpm:112,bar:8,lead:'whistle',acc:'hop',bass:[0,3,2,0],drum:'v.w.v.ww',swing:.32,drone:0,wet:.5,sig:'bird',a:'5.5.7.8.7.5.3...5.7.8.a.8.7.5...',b:'a.8.7.8.5.7.3...3.5.7.5.3.2.0...'},
// 虎爺：調皮鼓陣。竹琴、切分低音、虎吼
{root:110,scale:'yu',bpm:132,bar:8,lead:'bamboo',acc:'funk',bass:[0,0,3,4],drum:'K.s.t.sKK.s.tsts',drone:0,wet:.4,sig:'growl',a:'5.57.5.8..7.5...4.45.4.7..5.3...',b:'a.a8.a.7..8.5...7.75.4.5..3.0...'}];
const LEVEL=[1.45,.63,2.4,1.1,1.15,.55,1.35,.57,1.85,.7,1.9,1.1]; // 各曲音量校正
let ctx,out,tap,master,wet,cur=null,noise,cache={};
const freq=(s,d,oct=0)=>s.root*Math.pow(2,(SCALE[s.scale][((d%5)+5)%5]+12*Math.floor(d/5)+12*oct)/12);
function setup(c){ctx=c;cache={};master=c.createGain();master.gain.value=.62;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;out=c.createGain();master.connect(comp);comp.connect(out);out.connect(c.destination);if(c.createMediaStreamDestination){tap=c.createMediaStreamDestination();comp.connect(tap)}
 noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
 // 廟裡的殘響
 const len=c.sampleRate*2.8|0,ir=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let y=0;for(let i=0;i<len;i++){y=y*.55+(Math.random()*2-1)*.45;d[i]=y*Math.pow(1-i/len,2.6)}}
 const cv=c.createConvolver();cv.buffer=ir;wet=c.createGain();wet.gain.value=.5;wet.connect(cv).connect(master)}
function env(out,t,a,peak,d,hold=0){const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);if(hold)g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(1e-4,t+a+hold+d);g.connect(out);return g}
function osc(type,f,t,end,to){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(end);return o}
// 撥弦（古箏、琵琶、三弦）：Karplus-Strong
function stringBuf(f,damp){const key=f.toFixed(1)+damp;if(cache[key])return cache[key];const sr=ctx.sampleRate,N=Math.max(2,Math.round(sr/f-.5)),len=sr*2.2|0,b=ctx.createBuffer(1,len,sr),x=b.getChannelData(0);
 let p=0;for(let i=0;i<N;i++){p=p*.35+(Math.random()*2-1)*.65;x[i]=p}for(let i=N;i<len;i++)x[i]=damp*.5*(x[i-N]+(i>N?x[i-N-1]:0));
 let m=0;for(let i=0;i<len;i++)m=Math.max(m,Math.abs(x[i]));for(let i=0;i<len;i++)x[i]*=Math.min(1,(len-i)/2000)/m;return cache[key]=b}
function pluck(o,f,t,v,damp=.9965){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=stringBuf(f,damp);g.gain.value=v;s.connect(g).connect(o);s.start(t)}
function bell(o,f,t,v,d=3.4){[[1,1,1],[2,.55,.7],[2.76,.32,.5],[5.4,.14,.25]].forEach(([r,a,k])=>osc('sine',f*r,t,t+d*k+.1,env(o,t,.004,v*a,d*k)))}
function wind(o,f,t,dur,v,kind,prev){ // 笛、二胡、嗩吶：帶滑音與顫音
 const g=env(o,t,kind==='erhu'?.09:.06,v,.22,Math.max(.05,dur-.12)),end=t+dur+.4,lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=kind==='flute'?2600:kind==='erhu'?Math.min(2400,f*4.5):3600;lp.Q.value=kind==='flute'?.3:1.4;lp.connect(g);
 const mix=ctx.createGain();mix.gain.value=1;mix.connect(lp);
 const os=kind==='flute'?[['sine',1,1],['triangle',1,.35],['sine',2,.18]]:kind==='erhu'?[['sawtooth',1,.42],['triangle',1,.3]]:[['sawtooth',1,.24],['square',1,.1]];
 const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=kind==='erhu'?5.6:5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*(kind==='erhu'?.012:.007),t+Math.min(.45,dur));lfo.connect(lg);lfo.start(t);lfo.stop(end);
 os.forEach(([ty,r,a])=>{const q=ctx.createGain();q.gain.value=a;q.connect(mix);const x=osc(ty,(prev||f)*r,t,end,q);x.frequency.exponentialRampToValueAtTime(f*r,t+(kind==='erhu'?.1:.045));lg.connect(x.frequency)});
 if(kind==='flute'){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),q=ctx.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.value=f*2;b.Q.value=2;q.gain.value=.09;s.connect(b).connect(q).connect(g);s.start(t);s.stop(end)}}
function hiss(o,t,d,v,type,fr,q=1){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter();s.buffer=noise;b.type=type;b.frequency.value=fr;b.Q.value=q;s.connect(b).connect(env(o,t,.002,v,d));s.start(t,Math.random());s.stop(t+d+.1)}
function drum(o,k,t){if(k==='K'){const x=osc('sine',150,t,t+.7,env(o,t,.003,.75,.55));x.frequency.exponentialRampToValueAtTime(62,t+.14);hiss(o,t,.05,.25,'lowpass',900)}
 else if(k==='t'){const x=osc('triangle',330,t,t+.25,env(o,t,.002,.26,.14));x.frequency.exponentialRampToValueAtTime(190,t+.08);hiss(o,t,.05,.12,'bandpass',1800)}
 else if(k==='w'){const x=osc('sine',720,t,t+.2,env(o,t,.001,.24,.09));x.frequency.exponentialRampToValueAtTime(560,t+.05)}
 else if(k==='c'){hiss(o,t,.5,.1,'highpass',6200);hiss(o,t,.22,.08,'bandpass',4100,4)}
 else if(k==='b')bell(o,1046,t,.07,3)}
// 人聲吟唱
function choir(o,f,t,dur,v){const g=env(o,t,dur*.3,v,dur*.5,dur*.35);[[520,5,1],[1050,7,.5],[2500,9,.12]].forEach(([fr,q,a])=>{const b=ctx.createBiquadFilter(),x=ctx.createGain();b.type='bandpass';b.frequency.value=fr;b.Q.value=q;x.gain.value=a*3;b.connect(x).connect(g);[.997,1,1.004].forEach(r=>osc('sawtooth',f*r,t,t+dur*1.3,b))})}
function drumX(o,k,t){if(k==='k'){const x=osc('sine',120,t,t+.4,env(o,t,.003,.34,.28));x.frequency.exponentialRampToValueAtTime(65,t+.1)}
 else if(k==='v'){const x=osc('sine',430,t,t+.2,env(o,t,.001,.26,.1));x.frequency.exponentialRampToValueAtTime(330,t+.05)}
 else if(k==='s'){hiss(o,t,.045,.3,'bandpass',2600,3);hiss(o,t+.018,.04,.18,'bandpass',3400,4)}
 else if(k==='G'){[1,1.48,1.93,2.57,3.3].forEach((r,i)=>osc('sine',92*r,t,t+4.6,env(o,t,.02+.05*i,.2/(i+1),3.6-i*.4)));hiss(o,t,1.6,.05,'bandpass',900,1)}
 else drum(o,k,t)}
const SIG={
sea(o,t,e,n){if(n%24)return;const x=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),d=e*23;x.buffer=noise;x.loop=true;f.type='lowpass';f.frequency.setValueAtTime(300,t);f.frequency.linearRampToValueAtTime(1700,t+d*.4);f.frequency.linearRampToValueAtTime(260,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+d*.4);g.gain.linearRampToValueAtTime(.001,t+d);x.connect(f).connect(g).connect(o);x.start(t);x.stop(t+d)},
steel(o,t,e,n){if(n%32!==24)return;[2310,3170,4420,5880].forEach((f,i)=>{const x=osc('sine',f,t,t+1.3,env(o,t,.003,.035/(i+1),1.1));x.frequency.linearRampToValueAtTime(f*1.03,t+.5)});hiss(o,t,.3,.07,'highpass',5000)},
drop(o,t,e,n){if(n%8!==5&&n%16!==10)return;const f=1150+(n*37%5)*160,x=osc('sine',f,t,t+.3,env(o,t,.002,.07,.2));x.frequency.exponentialRampToValueAtTime(f*1.7,t+.07)},
bird(o,t,e,n){if(n%32!==14&&n%32!==30)return;for(let i=0;i<4;i++){const u=t+i*.09,x=osc('sine',2900+i%2*500,u,u+.08,env(o,u,.008,.035,.05));x.frequency.exponentialRampToValueAtTime(3900,u+.05)}},
growl(o,t,e,n){if(n%64!==4)return;const f=ctx.createBiquadFilter(),g=env(o,t,.12,.5,.5,.35),am=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(780,t+.35);f.frequency.linearRampToValueAtTime(220,t+.95);am.gain.value=.5;l.frequency.value=27;lg.gain.value=.5;l.connect(lg).connect(am.gain);l.start(t);l.stop(t+1.1);f.connect(am).connect(g);osc('sawtooth',82,t,t+1.1,f).frequency.linearRampToValueAtTime(64,t+1);const z=ctx.createBufferSource(),q=ctx.createGain();z.buffer=noise;q.gain.value=.6;z.connect(q).connect(f);z.start(t);z.stop(t+1.1)}
};
// 十二種伴奏：i 為小節內第幾步，d 為這小節的低音級數
const ACC={
choir(o,s,i,d,t,e){if(i===0){[d,d+2,d+4].forEach(k=>choir(o,freq(s,k),t,e*8,.05));bell(o,freq(s,d,-1)*2,t,.12,4)}if(i===4)bell(o,freq(s,d+4),t,.06,3)},
roll(o,s,i,d,t){pluck(o,freq(s,d+[0,2,4,7,4,2][i]),t,i?.17:.3,.9975)},
canon(o,s,i,d,t){if(i%4===0)pluck(o,freq(s,d+(i?3:0),-1),t,.3,.985);if(i%4===2)pluck(o,freq(s,d+5+i/2),t,.07,.97)},
oompah(o,s,i,d,t){if(i%4===0)pluck(o,freq(s,d+(i?2:0),0),t,.4,.99);if(i%4===2)[2,4].forEach(k=>pluck(o,freq(s,d+k,1),t,.13,.98))},
waltz(o,s,i,d,t){if(i===0)pluck(o,freq(s,d,-1),t,.34,.998);if(i===2||i===4)[2,4].forEach((k,j)=>pluck(o,freq(s,d+k),t+j*.03,.12,.996))},
pulse(o,s,i,d,t){pluck(o,freq(s,d),t,i%4?.17:.34,.985);if(i===0)wind(o,freq(s,d,-1)*2,t,1.6,.05,'erhu')},
riff(o,s,i,d,t){const p=[0,null,null,1,2,null,1,null][i];if(p!==null)pluck(o,freq(s,d+p),t,.4,.99)},
bowl(o,s,i,d,t,e){if(i===0){const f=freq(s,d);[[1,.16],[1.006,.12],[2.7,.05],[5.1,.018]].forEach(([r,a])=>osc('sine',f*r,t,t+e*12,env(o,t,.25,a,e*9)));choir(o,f,t,e*8,.026)}},
gliss(o,s,i,d,t,e,n){if(i===0){pluck(o,freq(s,d,-1),t,.26,.998);bell(o,freq(s,d+5,1),t,.03,1)}if(i===3)pluck(o,freq(s,d+3),t,.12);if(n%12===6)for(let k=0;k<13;k++)pluck(o,freq(s,(n%24<12?k:12-k)+2),t+k*e*.4,.05+.006*k,.995);if(i%2)bell(o,freq(s,d+7+i,1),t,.012,.5)},
gallop(o,s,i,d,t){if(i%3!==1)pluck(o,freq(s,d),t,i%3?.2:.36,.988);if(i%3===0)for(let k=0;k<3;k++)pluck(o,freq(s,d+5),t+k*.07,.1,.985)},
hop(o,s,i,d,t){if(i%4===0){const f=freq(s,d+(i?3:0),-1),x=osc('triangle',f*.94,t,t+.4,env(o,t,.02,.34,.16,.05));x.frequency.linearRampToValueAtTime(f,t+.05)}if(i%4===2)[2,4].forEach(k=>pluck(o,freq(s,d+k),t,.1,.96))},
funk(o,s,i,d,t){const p=[0,null,null,0,null,3,2,null][i];if(p!==null){pluck(o,freq(s,d+p),t,.42,.98);osc('triangle',freq(s,d+p),t,t+.25,env(o,t,.004,.2,.14))}}
};
function lead(o,s,d,t,dur,prev){const f=freq(s,d);
 switch(s.lead){
 case'bell':bell(o,f,t,.17,3.2);bell(o,f*2,t+.01,.09,2.2);break;
 case'flute':wind(o,f*(s.root<150?2:1),t,dur,.2,'flute',prev&&prev*(s.root<150?2:1));break;
 case'xiao':wind(o,f*2,t,dur,.2,'flute',prev&&prev*2);wind(o,f,t,dur,.1,'flute',prev);break;
 case'erhu':wind(o,f,t,dur,.26,'erhu',prev);break;
 case'suona':wind(o,f*2,t,Math.max(.1,dur*.85),.5,'suona',prev&&prev*2);wind(o,f*2.012,t,Math.max(.1,dur*.85),.17,'suona');break;
 case'pizz':pluck(o,f,t,.38,.972);pluck(o,f*2,t,.1,.95);break;
 case'pluckLow':pluck(o,f*2,t,.4,.992);pluck(o,f*2,t+.09,.16,.985);break;
 case'zheng':pluck(o,f,t,.3,.998);pluck(o,f*2,t+.02,.15,.997);if(dur>.7)for(let i=1;i<7;i++)pluck(o,f*2,t+i*.09,.07,.99);break;
 case'horn':{const g=env(o,t,.07,.2,.3,Math.max(.05,dur-.15)),l=ctx.createBiquadFilter();l.type='lowpass';l.Q.value=1;l.frequency.setValueAtTime(350,t);l.frequency.linearRampToValueAtTime(1700,t+.14);l.frequency.linearRampToValueAtTime(900,t+dur);l.connect(g);[.997,1.003].forEach(r=>osc('sawtooth',f*r,t,t+dur+.5,l));osc('square',f/2,t,t+dur+.5,env(l,t,.05,.3,.3,dur));for(let i=0;i<Math.min(10,dur/.08);i++)pluck(o,f*2,t+i*.08,.08,.985);break}
 case'whistle':{const x=osc('sine',f*2*.93,t,t+.4,env(o,t,.02,.17,.12,.06));x.frequency.exponentialRampToValueAtTime(f*2,t+.045);hiss(o,t,.06,.03,'bandpass',f*4,3);break}
 case'bamboo':[[1,.42,.2],[3.9,.12,.06],[2,.12,.12]].forEach(([r,a,k])=>osc('sine',f*2*r,t,t+k+.1,env(o,t,.002,a,k)));hiss(o,t,.02,.12,'bandpass',1500,2);break}
 return f}
// 排一步
function step(s,o,w,n,t0){const e=30/s.bpm,B=s.bar,i=n%B,bar=Math.floor(n/B),d=s.bass[bar%4],intro=bar<1,t=t0+(s.swing&&n%2?e*s.swing:0);
 if(i===0&&s.drone)[1,1.5].forEach((r,k)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=650;const L=e*B;f.connect(env(w,t,L*.3,.05*s.drone/(k+1),L*.6,L*.4));const bd=freq(s,d,s.root>180?-1:0);osc('triangle',bd*r,t,t+L*1.4,f);osc('triangle',bd*r*1.004,t,t+L*1.4,f)});
 ACC[s.acc](o,s,i,d,t,e,n);if(s.sig)SIG[s.sig](o,t,e,n);
 const k=s.drum[n%s.drum.length];if(k!=='.')drumX(o,k,t);
 if(!intro){const L4=B*4,m=(n-B)%L4,q=Math.floor((n-B)/L4)%2?s.b:s.a,c=q[m];if(/[0-9a-e]/.test(c)){let L=1;while(m+L<L4&&q[m+L]==='-')L++;s.prev=lead(o,s,parseInt(c,16),t,L*e,s.prev)}}}
function start(i,at){stop(.6);const s={...SONG[i],prev:0},o=ctx.createGain(),w=ctx.createGain();o.gain.value=w.gain.value=LEVEL[i];o.connect(master);{const z=ctx.createGain();z.gain.value=s.wet;o.connect(z).connect(wet)}w.connect(o);
 const me=cur={s,o,n:0,t:at??ctx.currentTime+.08};const pump=()=>{while(me.t<ctx.currentTime+.35){if(me.t<ctx.currentTime-.2)me.t=ctx.currentTime+.05;step(s,o,w,me.n++,me.t);me.t+=30/s.bpm}};me.pump=pump;pump();me.id=setInterval(pump,90);return me}
function stop(fade=3){if(!cur)return;const c=cur;cur=null;clearInterval(c.id);const n=ctx.currentTime;c.o.gain.setValueAtTime(c.o.gain.value,n);c.o.gain.linearRampToValueAtTime(0,n+fade);setTimeout(()=>c.o.disconnect(),fade*1000+200)}
return{setup,start,stop,volume(v){if(out)out.gain.value=v},stream:()=>tap?.stream,gong(f=98,v=.4){bell(master,f,ctx.currentTime,v,6);bell(wet,f*1.5,ctx.currentTime,v*.4,4)},whoosh(d=4,v=.22){const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(140,t);f.frequency.linearRampToValueAtTime(900,t+d*.5);f.frequency.linearRampToValueAtTime(140,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+d)},
 // 測試用：離線算出一段
 async render(i,sec){const c=new OfflineAudioContext(1,44100*sec,44100);setup(c);const s={...SONG[i],prev:0},o=c.createGain(),w=c.createGain();o.gain.value=w.gain.value=LEVEL[i];o.connect(master);{const z=ctx.createGain();z.gain.value=s.wet;o.connect(z).connect(wet)}w.connect(o);let t=.05,n=0;while(t<sec){step(s,o,w,n++,t);t+=30/s.bpm}return(await c.startRendering()).getChannelData(0)}}
})();
