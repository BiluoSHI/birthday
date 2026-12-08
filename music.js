/* Birthday City Lights — procedural instrumental arrangement.
   Locally synthesized electric piano, syncopated bass, drums and birthday melody.
   No remote audio, recording or third-party recording required. */
window.BirthdayMusic = (() => {
  let ctx, master, filter, timer, noise, next=0, step=0, playing=false, mutedByUser=false;
  const bpm=102, beat=60/bpm, steps=256;
  const chords=[[60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,65],
    [60,64,67,71],[64,67,71,74],[57,60,64,67],[55,59,62,65],
    [60,64,67,71],[60,64,67,71],[55,59,62,65],[55,59,62,65],
    [60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,65]];
  const phrase=[[[67,.5],[67,.5],[69,1],[67,1],[72,1],[71,2],[0,2]],
    [[67,.5],[67,.5],[69,1],[67,1],[74,1],[72,2],[0,2]],
    [[67,.5],[67,.5],[79,1],[76,1],[72,1],[71,1],[69,1],[0,2]],
    [[77,.5],[77,.5],[76,1],[72,1],[74,1],[72,2],[0,2]]];
  const melody=new Map();let cursor=8;
  for(const p of phrase)for(const [note,duration] of p){if(note)melody.set(Math.round(cursor*4),{note,duration});cursor+=duration}
  const freq=n=>440*2**((n-69)/12);
  function tone(note,time,duration,volume=.1,type='sine',dest=master){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq(note);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(volume,time+.012);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(dest);o.start(time);o.stop(time+duration+.03)}
  function piano(note,t,d,v){tone(note,t,d,v);tone(note+12,t,d*.45,v*.18);tone(note+19,t,d*.25,v*.05)}
  function drum(t,kind){if(kind==='kick'){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(master);o.start(t);o.stop(t+.23);return}const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;f.type='highpass';f.frequency.value=kind==='hat'?7500:1500;const dur=kind==='hat'?.045:.14;g.gain.setValueAtTime(kind==='hat'?.06:.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+dur);if(kind==='snare')tone(50,t,.09,.07,'triangle')}
  function schedule(s,t){const bar=Math.floor(s/16),p=s%16,c=chords[bar],root=c[0]-24;
    if([0,6,8,14].includes(p)){const n=p===14?root+7:p===6?root+12:root;tone(n,t,beat*.42,.24,'triangle')}
    if([0,7,10].includes(p))c.forEach((n,i)=>piano(n,t+i*.008,beat*1.3,p===0?.085:.065));
    if(p===0||p===8||p===11)drum(t,'kick');if(p===4||p===12)drum(t,'snare');if(p%2===0)drum(t,'hat');
    const m=melody.get(s);if(m){piano(m.note,t,m.duration*beat*.86,.23);tone(m.note,t,m.duration*beat*.8,.045,'triangle')}
    if(bar>=10&&p%4===2)tone(c[(p/2)%4|0]+12,t,beat*.32,.035,'sine');
  }
  function updateButton(){const b=document.querySelector('#sound');b.textContent=playing?'♫ CITY POP · ON':'♫ CITY POP · OFF';b.setAttribute('aria-pressed',String(playing))}
  function pump(){while(next<ctx.currentTime+.18){schedule(step,next);next+=beat/4;step=(step+1)%steps}}
  async function start(){try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.26;const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.ratio.value=4;master.connect(compressor);compressor.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}await ctx.resume();if(playing)return;playing=true;next=Math.max(next,ctx.currentTime+.06);pump();timer=setInterval(pump,40);updateButton()}catch{playing=false;updateButton();document.querySelector('#sound').textContent='♫ 点击开启音乐'}}
  async function stop(){playing=false;clearInterval(timer);if(ctx)await ctx.suspend();updateButton()}
  function toggle(){mutedByUser=true;return playing?stop():start()}
  function autoStart(){if(!mutedByUser)start()}
  function duck(on){if(master&&ctx)master.gain.setTargetAtTime(on?.025:.26,ctx.currentTime,.2)}
  document.addEventListener('visibilitychange',()=>{if(ctx&&playing){if(document.hidden){clearInterval(timer);ctx.suspend()}else ctx.resume().then(()=>{next=Math.max(next,ctx.currentTime+.08);timer=setInterval(pump,40)})}});
  window.addEventListener('pagehide',()=>{clearInterval(timer);ctx?.close()});
  return {start,stop,toggle,autoStart,duck};
})();
