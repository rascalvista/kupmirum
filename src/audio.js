// One mono WAV, embedded at build time. Cue positions are seconds.
const cues={tap:[0,.14,.53],knock:[.14,.16,.51],clack:[.30,.14,.33],
 slide:[.44,.40,.48],mix:[.84,.90,.38],lick:[1.74,.36,.56],turn:[2.10,.70,.78]};
let sounds,voiceBus,clickIndex=0;
function enableAudio(){
 if(!db.sound)return;
 try{
  if(!soundCtx){
   soundCtx=new (window.AudioContext||window.webkitAudioContext)();
   voiceBus=soundCtx.createGain();voiceBus.connect(soundCtx.destination);
   const bytes=Uint8Array.from(atob('FOLEY_WAV'),ch=>ch.charCodeAt(0));
   sounds=soundCtx.decodeAudioData(bytes.buffer).catch(()=>null)
  }
  if(soundCtx.state!=='running')soundCtx.resume().catch(()=>{});
  voiceBus.gain.value=1
 }catch{}
}
function playCue(name,delay=0,level=1,rate=1){
 if(!db.sound||document.hidden||!sounds)return;
 const time=soundCtx.currentTime;
 sounds.then(buffer=>{
  if(!buffer||!db.sound||document.hidden||soundCtx.state!=='running'||soundCtx.currentTime-time>delay+.25)return;
  const [offset,length,volume]=cues[name],source=soundCtx.createBufferSource(),gain=soundCtx.createGain();
  source.buffer=buffer;source.playbackRate.value=rate;
  gain.gain.value=level*volume;source.connect(gain).connect(voiceBus);
  source.start(Math.max(time+delay,soundCtx.currentTime),offset,length)
 }).catch(()=>{})
}
function tileClick(delay=0,level=1){
 clickIndex=(clickIndex+1+Math.floor(Math.random()*2))%3;
 playCue(['tap','knock','clack'][clickIndex],delay,level,.95+Math.random()*.1)
}
function clatter(count,delay=0){
 for(let i=0;i<Math.min(5,count);i++)tileClick(delay+i*.065,i?.52:.82)
}
function toggleAudio(){
 db.sound=!db.sound;save();
 if(db.sound){enableAudio();tileClick()}
 else if(voiceBus)voiceBus.gain.value=0
}

// Short non-musical foley, routed through the game's mute control.
function reactionSound(k){
 if(!db.sound||!voiceBus||!soundCtx||soundCtx.state!=='running')return;
 const ctx=soundCtx;
 function fx(delay,duration,from,to,type='sine',volume=.1){
  const at=ctx.currentTime+delay,end=at+duration,amp=ctx.createGain();
  let src;
  if(type==='noise'){
   src=ctx.createBufferSource();
   const buffer=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate),samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   src.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type='bandpass';
   filter.frequency.setValueAtTime(from,at);filter.frequency.exponentialRampToValueAtTime(to,end);
   src.connect(filter).connect(amp)
  }else{
   src=ctx.createOscillator();src.type=type;
   src.frequency.setValueAtTime(from,at);src.frequency.exponentialRampToValueAtTime(to,end);src.connect(amp)
  }
  amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(volume,at+.013);
  amp.gain.exponentialRampToValueAtTime(.0001,end);amp.connect(voiceBus);src.start(at);src.stop(end)
 }
 switch(k){
  case 'web':fx(.04,.54,750,5400,'noise',.32);fx(.54,.42,660,125);break;
  case 'poke':for(const t of [.45,1.1,1.74]){playCue('knock',t);fx(t,.18,380,78)}break;
  case 'tomato':fx(.43,.64,1200,120,'noise',.45);fx(.44,.35,300,42);playCue('lick',.46,.72,.7);break;
  case 'clock':for(let i=0;i<7;i++)fx(.32+i*.16,.18,1420,1390,'triangle',.064);break;
  case 'sleep':fx(.25,1.5,160,79,'triangle');fx(.22,1.7,480,240,'noise',.21);break;
  case 'eyes':fx(.56,.14,220,590);fx(1.19,.14,560,170);break;
  case 'clap':for(const t of [.36,1.01,1.66]){fx(t,.24,1750,700,'noise',.48);playCue('tap',t,.6)}break;
  case 'kiss':playCue('lick',.16,.52,1.4);fx(.43,.21,410,1030);break;
  case 'lick':playCue('lick',.15,1,.65);playCue('lick',.81,.8,.9);break;
  case 'gas':for(let i=0;i<11;i++)fx(.26+i*.065,.123,98-i*4,40,'sawtooth',.09);break;
  case 'rum':fx(.66,1.02,1912,1905,'sine',.075);fx(.66,.62,3450,3446,'sine',.035);playCue('lick',1.14,.65,.6)
 }
}
