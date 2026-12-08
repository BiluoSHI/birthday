'use strict';
const $=s=>document.querySelector(s), scene=$('#scene'), ui=$('#interaction'), hint=$('#hint');
const state={page:'cover',look:0,cake:{layers:0,cream:false,berries:false,candle:false},gifts:[],deck:[],photo:-1,seen:new Set(),blown:false};
let timers=new Set(), micStream=null,micCtx=null,micFrame=0,micToken=0,soundCtx=null,soundOn=false,printing=false,previousFocus=null;
const imageMap={cover:'cover',dress:'look1',menu:'menu',cake:'cake',gacha:'gacha',memory:'memory',wish:'wish',ending:'ending-clean',egg:'ending-clean'};
const names={cover:'生日派对封面',dress:'选择今天的生日穿搭',menu:'生日活动菜单',cake:'制作草莓生日蛋糕',gacha:'生日扭蛋机',memory:'打印六张生日回忆',wish:'许愿，吹灭生日蜡烛',ending:'Biluo 写给沈睿菡的生日祝福',egg:'彩蛋，一些小彩蛋'};
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function el(tag,cls='',text=''){const n=document.createElement(tag);n.className=cls;n.textContent=text;return n}
function position(n,x,y,w,h){Object.assign(n.style,{left:x+'%',top:y+'%',width:w+'%',...(h?{height:h+'%'}:{})});return n}
function button(label,x,y,w,h,fn,cls='hit'){const b=position(el('button',cls),x,y,w,h);b.setAttribute('aria-label',label);if(cls!=='hit')b.textContent=label;b.onclick=()=>{beep();fn()};ui.append(b);return b}
function badge(text,x,y,w,cls='badge'){const b=el('div',cls,text);position(b,x,y,w);ui.append(b);return b}
function setHint(s){hint.textContent=s}
function beep(freq=660){if(!soundOn)return;try{soundCtx ||= new (window.AudioContext||window.webkitAudioContext)();soundCtx.resume();const o=soundCtx.createOscillator(),g=soundCtx.createGain();o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(.025,soundCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,soundCtx.currentTime+.12);o.connect(g);g.connect(soundCtx.destination);o.start();o.stop(soundCtx.currentTime+.13)}catch{}}
$('#sound').onclick=()=>window.BirthdayMusic.toggle();
function stopMic(){window.BirthdayMusic?.duck(false);micToken++;cancelAnimationFrame(micFrame);micStream?.getTracks().forEach(t=>t.stop());micStream=null;micCtx?.close().catch(()=>{});micCtx=null}
function go(page){window.redrawBirthdayLetter=null;for(const t of timers)clearTimeout(t);timers.clear();stopMic();printing=false;state.page=page;$('#game').dataset.page=page;scene.src='assets/'+(page==='dress'?'look'+(state.look+1):imageMap[page])+'.png';scene.alt=names[page];ui.replaceChildren();ui.classList.remove('enter');void ui.offsetWidth;ui.classList.add('enter');$('#home').hidden=['cover','dress','menu','wish','ending','egg'].includes(page);const render={cover:cover,dress:dress,menu:menu,cake:cake,gacha:gacha,memory:memory,wish:wish,ending:ending,egg:egg};render[page]();later(()=>ui.querySelector('button')?.focus({preventScroll:true}),80)}
$('#home').onclick=()=>go('menu');
function restartGame(){Object.assign(state,{page:'cover',look:0,cake:{layers:0,cream:false,berries:false,candle:false},gifts:[],deck:[],photo:-1,seen:new Set(),blown:false});go('cover')}

function cover(){setHint('今天的主角，是你。点击 START 开始吧 ♡');button('START，开始生日派对',35.5,70.5,28,11,()=>{window.BirthdayMusic.autoStart();go('dress')})}
function dress(){setHint('左右滑动，或点击箭头选择三套穿搭。选好后点击 READY ♡');button('‹',35.5,65,4.5,8,()=>switchLook(-1),'pixel overlay look-nav');button('›',60,65,4.5,8,()=>switchLook(1),'pixel overlay look-nav');button('READY ♡',75.7,82.6,18.7,8,()=>go('menu'),'pixel overlay ready');let x=null;ui.onpointerdown=e=>{x=e.clientX};ui.onpointerup=e=>{if(x!==null&&Math.abs(e.clientX-x)>45)switchLook(e.clientX<x?1:-1);x=null};ui.onpointercancel=()=>{x=null}}
function switchLook(d){state.look=(state.look+d+3)%3;go('dress')}
function menu(){ui.onpointerdown=ui.onpointerup=ui.onpointercancel=null;setHint('四份生日限定，想先尝哪一份？完成后会回到这里 ♡');['cake','gacha','memory','wish'].forEach((p,i)=>button(names[p],50.8,[33.3,45.5,59.7,72.6][i],6.6,7.3,()=>go(p)));button('大厨烹饪，点击品鉴',70.7,54,22.5,10.5,()=>go('cake'));[cakeComplete(),state.gifts.length===3,state.seen.size===6,state.blown].forEach((done,i)=>{if(done)badge('✓',57.5,[34,46,60,73][i],2.7,'menu-tick')})}
function cakeComplete(){const c=state.cake;return c.layers===3&&c.cream&&c.berries&&c.candle}
function cakeSVG(){const c=state.cake;let s='<svg viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg" aria-label="'+c.layers+'层生日蛋糕" role="img"><ellipse cx="300" cy="301" rx="256" ry="31" fill="#fff9ef" stroke="#bd8bd5" stroke-width="4"/><ellipse cx="300" cy="299" rx="225" ry="22" fill="none" stroke="#e4bae7" stroke-dasharray="4 11" stroke-width="4"/>';
for(let i=0;i<c.layers;i++){const y=240-i*62;s+='<g class="layer-in"><path d="M124 '+y+' v44 c0 38 352 38 352 0 v-44" fill="#fbd286" stroke="#dc9d69" stroke-width="3"/><ellipse cx="300" cy="'+y+'" rx="176" ry="32" fill="#ffe7ae" stroke="#dc9d69" stroke-width="3"/><path d="M125 '+(y+24)+' Q300 '+(y+80)+' 475 '+(y+24)+'" fill="none" stroke="#fff4e7" stroke-width="12"/><path d="M128 '+(y+22)+' Q300 '+(y+73)+' 472 '+(y+22)+'" fill="none" stroke="#efabc7" stroke-width="3"/></g>'}
if(c.cream){s+='<g class="layer-in"><ellipse cx="300" cy="114" rx="175" ry="32" fill="#fff8e9" stroke="#efc2d4" stroke-width="3"/>';for(let i=0;i<11;i++){const x=142+i*31,y=115+Math.sin(i/10*Math.PI)*20;s+='<path d="M'+(x-16)+' '+y+' Q'+(x-22)+' '+(y-15)+' '+(x-4)+' '+(y-23)+' L'+x+' '+(y-36)+' Q'+(x+7)+' '+(y-25)+' '+(x+13)+' '+(y-18)+' Q'+(x+29)+' '+(y+7)+' '+(x-16)+' '+y+'" fill="#fffbed" stroke="#efcad6" stroke-width="2"/>'}s+='</g>'}
if(c.berries){s+='<g class="layer-in">';for(let i=0;i<7;i++){const x=170+i*43,y=110+Math.sin(i)*10;s+='<g transform="translate('+x+' '+y+') rotate('+(i%2?15:-12)+')"><path d="M-17 -7 C-26 -33 28 -36 19 -8 L5 17 Q0 22 -5 15Z" fill="#ed618b" stroke="#c83e6e" stroke-width="2"/><path d="M-13 -23 l7 -9 6 8 7 -9 6 11" fill="#85aa77" stroke="#648b60" stroke-width="2"/><path d="M-9 -10 l2 3 m10 -7 2 3 m-6 9 2 3 m9 -4 2 3" stroke="#fff2c8" stroke-width="2"/></g>'}s+='</g>'}
if(c.candle)s+='<g class="layer-in"><rect x="292" y="49" width="17" height="65" rx="3" fill="#ffd7ef" stroke="#bd5ba0" stroke-width="3"/><path d="M293 64l15-10m-15 27 15-10m-15 27 15-10" stroke="#e88abc" stroke-width="5"/><path d="M300 8 C281 32 288 47 300 47 C318 45 313 27 300 8" fill="#ffcc68" stroke="#eaa04c" stroke-width="2"/><ellipse cx="301" cy="36" rx="5" ry="9" fill="#fff9bc"/></g>';
return s+'</svg>'}
function cake(){const c=state.cake;const work=el('div','overlay cake-work');work.innerHTML=cakeSVG();ui.append(work);let text=c.layers<3?'点击蛋糕胚，叠好 '+c.layers+'/3 层':!c.cream?'挤上绵绵奶油':!c.berries?'放上甜甜草莓':!c.candle?'插上一支生日蜡烛':'你的草莓生日蛋糕完成啦 ♡';setHint(text);badge(text,33,30,36,'badge step-label');const actions=[()=>{if(c.layers<3){c.layers++;go('cake')}},()=>{if(c.layers===3){c.cream=true;go('cake')}else setHint('先把三层蛋糕胚叠起来 ♡')},()=>{if(c.cream){c.berries=true;go('cake')}else setHint('先给蛋糕铺上奶油 ♡')},()=>{if(c.berries){c.candle=true;go('cake');celebrate()}else setHint('放好奶油和草莓后，再插上蜡烛 ♡')}];['叠一层蛋糕胚','添加奶油','添加草莓','插上蜡烛'].forEach((t,i)=>button(t,[21.8,35.3,49,62.2][i],80.3,11.5,11.7,actions[i]));const done=button('完成蛋糕，返回菜单',78,80.5,17,11,()=>go('menu'));if(!cakeComplete()){done.style.background='#f8d9efaa';done.disabled=true;done.setAttribute('aria-label','请先完成蛋糕的三步制作')}}
function gacha(){setHint(state.gifts.length===3?'三份礼物都收集好了，祝你每天都有好运 ♡':'转动扭蛋机，收集三份不重复的生日礼物 ♡');badge('收集进度 '+state.gifts.length+'/3',73,67,20,'badge collection');state.gifts.forEach((g,i)=>badge('♡',74+i*6.5,53.6,4,'gift-mini'));if(state.gifts.length===3){button('DONE ▸',72,74.3,20,11.5,()=>go('menu'),'pixel overlay done').style.left='72%';return}const b=button('TURN，抽取生日礼物',71.8,73.8,21,12,()=>drawGift(b));button('转动扭蛋机把手',44,56,11,18,()=>drawGift(b))}
function drawGift(b){if(state.gifts.length===3||printing)return;printing=true;b.disabled=true;const spin=position(el('div','gacha-spin'),43.7,55.2,11,18);ui.append(spin);if(!state.deck.length)state.deck=[1,2,3].map(v=>({v,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.v);later(()=>{spin.remove();ui.append(el('div','capsule'));beep(880)},650);later(()=>{const gift=state.deck.shift();state.gifts.push(gift);previousFocus=b;$('#gift-img').src='assets/gift'+gift+'.png';$('#gift-img').alt=['马上见面券，有效期直到下一次见面','HUGHUG，有效期无限','健康常在券，直到我们成为时尚老奶奶也不终止'][gift-1];$('#gift-progress').textContent='收集进度 '+state.gifts.length+'/3';$('#gift-dialog').showModal();printing=false},1150)}
function closeGift(){$('#gift-dialog').close();go('gacha')}
$('#gift-close').onclick=$('#gift-accept').onclick=closeGift;$('#gift-dialog').addEventListener('cancel',e=>{e.preventDefault();closeGift()});
function emptyPhoto(i){const p=el('div','photo-empty');p.append(el('span','','♡\n回忆 '+String(i+1).padStart(2,'0')),el('small','','这里留给我们的照片'));return p}
function photoNode(i){const img=new Image();img.alt='第 '+(i+1)+' 张回忆照片';img.src=window.BIRTHDAY_PHOTOS[i];img.onerror=()=>img.replaceWith(emptyPhoto(i));return img}
function memory(){setHint(state.photo<0?'点击 PRINT，一张一张打印六段小回忆 ♡':'打印与翻看我们的六张照片。每一张，都想好好收藏 ♡');if(state.photo<0){button('PRINT，开始打印六张回忆',38.2,83.8,23.5,9,printMemories);return}renderMemory();if(state.seen.size<6){setHint('继续打印剩下的回忆 ♡');later(printMemories,2200)}}
function printMemories(){if(printing)return;printing=true;ui.querySelectorAll('button').forEach(b=>b.disabled=true);setHint('正在打印回忆，请稍等 ♡');const win=el('div','print-window'),paper=el('div','mini-print');paper.append(photoNode(state.photo+1));win.append(paper);ui.append(win);later(()=>{state.photo++;state.seen.add(state.photo);ui.replaceChildren();renderMemory();printing=false;if(state.photo<5){setHint('回忆 '+(state.photo+1)+'/6 · 下一张正在慢慢打印…');later(printMemories,3000)}else setHint('六段回忆打印完毕。可以用左右箭头再看一遍 ♡')},1700)}
function renderMemory(){const card=el('figure','overlay memory-view');card.append(photoNode(state.photo),el('figcaption','','OUR LITTLE MEMORY · '+String(state.photo+1).padStart(2,'0')));ui.append(card);badge((state.photo+1)+' / 6',35,82,30,'badge memory-counter');if(state.seen.size===6){button('‹',25,45,5,10,()=>{state.photo=(state.photo+5)%6;go('memory')},'pixel overlay memory-nav');button('›',70,45,5,10,()=>{state.photo=(state.photo+1)%6;go('memory')},'pixel overlay memory-nav');button('DONE ▸',79,82,15,9,()=>go('menu'),'pixel overlay done')}}
function wish(){
  setHint(state.blown?'愿望已经寄出 ♡ 可以返回菜单继续玩，或点击 NEXT 阅读生日来信。':'先在心里许个愿，开启麦克风后轻吹一下 ♡');
  const panel=el('div','mic-panel');panel.append(el('span','',state.blown?'HAPPY 21st BIRTHDAY ♡\n愿你永远幸福':'把愿望留在心里\n准备好后，轻轻吹一口气'));ui.append(panel);
  if(state.blown){ui.append(el('div','overlay flame-cover'))}
  else{
    const controls=el('div','overlay mic-controls');const mic=el('button','pixel','开启麦克风 ♡'),fallback=el('button','pixel','轻点吹灭');
    mic.onclick=()=>startMic(mic);fallback.onclick=extinguish;controls.append(mic,fallback);ui.append(controls);
    const meter=el('div','meter');meter.append(el('i'));ui.append(meter);
  }
  button('‹ 返回菜单',6.5,85,20,8,()=>go('menu'),'pixel overlay wish-back');
  button('NEXT ▸',75,85,19,8,()=>go('ending'),'pixel overlay wish-next');
}
// Millisecond-based detection stays equally responsive at 30, 60 and 120 fps.
function createBlowDetector(started){
  let floor=Infinity,noise=.008,last=started,held=0;
  return (rms,now)=>{
    const dt=Math.max(0,Math.min(60,now-last));last=now;
    if(now-started<140){floor=Math.min(floor,rms);return false}
    if(Number.isFinite(floor)){noise=Math.min(.02,floor);floor=Infinity}
    const threshold=Math.max(.018,Math.min(.042,noise*1.7+.006));
    if(rms>threshold)held+=dt;else{held=Math.max(0,held-dt*2);noise+=.025*(rms-noise)}
    return held>=(rms>Math.max(.08,threshold*2.3)?85:150);
  };
}
async function startMic(b){if(micStream)return;const token=++micToken;b.disabled=true;b.textContent='等待麦克风授权…';try{if(!navigator.mediaDevices?.getUserMedia)throw Error('unsupported');const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(token!==micToken||state.page!=='wish'){stream.getTracks().forEach(t=>t.stop());return}micStream=stream;window.BirthdayMusic.duck(true);micCtx=new(window.AudioContext||window.webkitAudioContext)();await micCtx.resume();if(token!==micToken)return;const analyser=micCtx.createAnalyser();analyser.fftSize=512;const highpass=micCtx.createBiquadFilter();highpass.type='highpass';highpass.frequency.value=180;micCtx.createMediaStreamSource(stream).connect(highpass);highpass.connect(analyser);const data=new Uint8Array(analyser.fftSize);const detectBlow=createBlowDetector(performance.now());b.textContent='正在听，轻轻吹气…';setHint('麦克风已开启，轻轻吹一下就好 ♡ 声音只在本机检测。');function listen(){if(token!==micToken||state.page!=='wish')return;analyser.getByteTimeDomainData(data);const rms=Math.sqrt(data.reduce((n,v)=>n+((v-128)/128)**2,0)/data.length);const meter=$('.meter i');if(meter)meter.style.width=Math.min(100,rms*450)+'%';if(detectBlow(rms,performance.now())){extinguish();return}micFrame=requestAnimationFrame(listen)}listen()}catch{stopMic();if(state.page==='wish'){b.disabled=false;b.textContent='重新开启麦克风';setHint('麦克风暂时无法使用。可以点击「轻点吹灭」完成许愿；分享时请使用 HTTPS 网站。')}}}
function extinguish(){if(state.blown)return;state.blown=true;beep(1047);go('wish');const smoke=el('div','overlay smoke','〰');ui.append(smoke);celebrate()}
function celebrate(){const c=el('div','confetti');for(let i=0;i<36;i++){const p=el('i');p.style.setProperty('--x',Math.random()*100+'%');p.style.setProperty('--c',['#ffb4d5','#e0c3ff','#fff6c3','#fff7ed'][i%4]);p.style.setProperty('--t',2+Math.random()*2+'s');p.style.setProperty('--d',Math.random()*.8+'s');c.append(p)}ui.append(c);later(()=>c.remove(),5000)}
function ending(){
  setHint('一封写给 21 岁的你的信 ♡');
  const text='祝最最最最最最亲爱的沈睿菡女士21岁生日快乐～\n希望你永远有探索世界的勇气，\n永远幸福，在每一个晴或雨天。\nBest,\nBiluo';
  const paper=el('div','ending-paper sr-only');paper.setAttribute('aria-label',text);paper.setAttribute('role','document');
  const ink=el('canvas','ending-ink');ink.width=600;ink.height=338;ink.setAttribute('aria-hidden','true');ui.append(paper,ink);
  const g=ink.getContext('2d'), glyph=el('canvas');glyph.width=20;glyph.height=22;const gg=glyph.getContext('2d',{willReadFrequently:true});
  let i=0,finished=false,cursorOn=true;
  function draw(){const portrait=matchMedia('(max-width: 760px) and (orientation: portrait)').matches;const W=portrait?360:600,H=portrait?480:338;if(ink.width!==W||ink.height!==H){ink.width=W;ink.height=H}g.clearRect(0,0,W,H);g.fillStyle='#86539f';const left=portrait?30:82,right=portrait?330:422;let x=left,y=portrait?70:76;
    for(const ch of Array.from(paper.textContent)){
      if(ch==='\n'){x=left;y+=portrait?34:28;continue}
      const width=/[\x00-\x7F]/.test(ch)?10:18;
      if(x+width>right){x=left;y+=portrait?34:28}
      gg.clearRect(0,0,20,22);gg.font='16px monospace';gg.textBaseline='top';gg.fillStyle='#000';gg.fillText(ch,0,0);
      const pixels=gg.getImageData(0,0,20,22).data;
      for(let py=0;py<22;py++)for(let px=0;px<20;px++)if(pixels[(py*20+px)*4+3]>100)g.fillRect(x+px,y+py,1,1);
      x+=width;
    }
    if(cursorOn)g.fillRect(x+2,y+2,1,17);
  }
  function blinkCursor(){cursorOn=!cursorOn;draw();later(blinkCursor,550)}
  window.redrawBirthdayLetter=draw;
  const chars=Array.from(text);
  function type(){paper.textContent=chars.slice(0,++i).join('');draw();if(i<chars.length)later(type,/[，。～\n]/.test(chars[i-1])?340:85);else{finished=true;setHint('生日快乐，沈睿菡。Best, Biluo ♡');button('一些小彩蛋 ♡',56,84,18,6,()=>go('egg'),'pixel overlay ending-extra');button('再玩一次 ♡',76,84,15,6,restartGame,'pixel overlay ending-replay')}}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){i=chars.length-1;type()}else{later(type,700);later(blinkCursor,550)}
}
const EGG_TEXT = `1.换装页参考了朋友圈的穿搭以及高中校服嘻嘻，

2.菜单名称设置：呃一些无人可get的小巧思（sorry呀我是巧思姐！）

第一个是橘子好酸嗯很沉迷于拿一拿的两位小姐姐呀，

第二个其实是因为想做一个扭蛋然后想到了高考前ywj发的lucky cookie，然后又想到了谐音梗呃“我去！奇怪了”和“我曲奇怪了”。。。感觉你之前很喜欢说我去吧！虽然不知道现在还是不是！

第三个是因为你咖啡因不耐受but主播很喜欢所以就这么设置了嘻嘻，感觉睡不着和回忆照片很相关呀！

非常不成熟的第一个小网页！希望rhjj不要嫌弃喵，爱你小宝～假期见！`;
function egg(){
  setHint('彩蛋 · 一些小彩蛋 ♡ 向下滑动，可以读完全部悄悄话。');
  const notes=el('section','egg-notes');notes.setAttribute('tabindex','0');notes.setAttribute('aria-label','彩蛋说明，可上下滚动');
  const accessible=el('div','sr-only',EGG_TEXT),ink=el('canvas','egg-ink');ink.setAttribute('aria-hidden','true');notes.append(accessible,ink);ui.append(notes);
  const glyph=el('canvas');glyph.width=22;glyph.height=24;const gg=glyph.getContext('2d',{willReadFrequently:true});
  function draw(){
    const maxScroll=notes.scrollHeight-notes.clientHeight,progress=maxScroll>0?notes.scrollTop/maxScroll:0;
    const W=matchMedia('(max-width: 760px) and (orientation: portrait)').matches?320:440;
    const glyphs=[];let x=0,y=2;
    for(const ch of Array.from(EGG_TEXT)){
      if(ch==='\n'){x=0;y+=28;continue}
      const advance=/[\x00-\x7F]/.test(ch)?10:18;
      if(x+advance>W-4){x=0;y+=28}
      glyphs.push({ch,x,y});x+=advance;
    }
    ink.width=W;ink.height=y+30;const g=ink.getContext('2d');g.fillStyle='#86539f';
    for(const entry of glyphs){
      gg.clearRect(0,0,22,24);gg.font='16px monospace';gg.textBaseline='top';gg.fillStyle='#000';gg.fillText(entry.ch,0,0);
      const pixels=gg.getImageData(0,0,22,24).data;
      for(let py=0;py<24;py++)for(let px=0;px<22;px++)if(pixels[(py*22+px)*4+3]>100)g.fillRect(entry.x+px,entry.y+py,1,1);
    }
    notes.scrollTop=progress*Math.max(0,notes.scrollHeight-notes.clientHeight);
  }
  draw();window.redrawBirthdayLetter=draw;
  button('‹ 返回祝福',56,84,18,6,()=>go('ending'),'pixel overlay ending-extra');
  button('再玩一次 ♡',76,84,15,6,restartGame,'pixel overlay ending-replay');
}
document.addEventListener('keydown',e=>{if(state.page==='dress'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();switchLook(e.key==='ArrowLeft'?-1:1)}});
window.addEventListener('pagehide',()=>{stopMic();soundCtx?.close()});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();if(state.page==='wish'&&!state.blown){const b=$('.mic-controls button');if(b){b.disabled=false;b.textContent='开启麦克风 ♡'}setHint('麦克风已暂停，回来后可以重新开启 ♡')}}});
// Preload the next scenes so transitions remain smooth without any external requests.
['look1','look2','look3','menu','cake','gacha','memory','wish','ending-clean','gift1','gift2','gift3'].forEach(name=>{const im=new Image();im.src='assets/'+name+'.png'});
go('cover');
