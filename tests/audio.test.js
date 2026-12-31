const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const samples=fs.readFileSync('src/foley.wav');
const calls=[];
class AudioContext{
 state='running';currentTime=1;
 createGain(){return {gain:{},connect(){return this}}}
 createBufferSource(){return {playbackRate:{},connect(n){return n},start:(...args)=>calls.push(args)}}
 async decodeAudioData(bytes){assert.deepEqual(Buffer.from(bytes),samples);return {}}
}
const ctx={db:{sound:true},soundCtx:null,save(){},atob,window:{AudioContext},document:{hidden:false}};
const js=fs.readFileSync('src/audio.js','utf8').replace('FOLEY_WAV',samples.toString('base64'));
vm.runInNewContext(js,ctx);
(async()=>{
 ctx.enableAudio();
 ctx.clatter(40);ctx.playCue('lick');ctx.playCue('mix');ctx.playCue('slide');
 await new Promise(setImmediate);
 assert.equal(calls.length,8);
 for(const [,offset,length] of calls)assert(offset+length<=(samples.length-44)/48000+.0001);
 ctx.toggleAudio();ctx.playCue('lick');ctx.tileClick();
 await new Promise(setImmediate);assert.equal(calls.length,8);
 console.log('Audio sprite, playback limits and mute OK')
})()
