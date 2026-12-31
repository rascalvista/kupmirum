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
