const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={};vm.runInNewContext(fs.readFileSync('src/review.js','utf8'),ctx);
const {rememberPlay,playSummary}=ctx;
const old={t:5,board:[[0,1,2,3,4],[13,14,15]]};
const next={t:6,board:[[13,14,15],[0,1,2],[54,3,4]],last:[54],players:[{n:'A'},{n:'B'}]};
const original=JSON.stringify(next),p=rememberPlay(old,next);
assert.deepEqual(p.before,[[0,1,2,3,4]]);
assert.deepEqual(p.after,[[0,1,2],[54,3,4]]);
const es=playSummary(p,next,(_,b)=>b,x=>x);
assert(es.includes('B · turno 6')&&es.includes('Antes')&&es.includes('Después'));
assert.equal(es.match(/ fresh/g).length,1);
assert(es.includes('data-stone="54" class="traceStone c0 fresh"'));
assert.equal(JSON.stringify(next),original);
assert.equal(rememberPlay(next,{...next,t:7,last:[]},p),p);
assert.equal(rememberPlay(null,next).before,null);
assert.equal(rememberPlay({...old,t:2},next).before,null);
assert.equal(rememberPlay(null,{t:0}),null);
console.log('Replay, duplicate faces, skipped states and draws OK');
const {roundFrames,extendHistory,startReplay}=ctx;
for(let n=2;n<=4;n++){
 const players=Array.from('ABCD'.slice(0,n),n=>({n}));
 let state={t:0,board:[],players,bag:[103]},log=[];
 for(let t=1;t<=n*2;t++){
  const next={...state,t,last:[]};
  if(t===n+1){next.last=[9,10,11];next.board=[next.last]}
  if(t===n+2){next.bag=[]}
  if(t===n+3){next.last=[12];next.board=[[9,10,11,12]]}
  log=extendHistory(log,state,next);
  state=next
 }
 const tv=roundFrames(log,state,null),mobile=roundFrames(log,state,0);
 assert.equal(tv.length,n);assert.equal(mobile.length,n-1);
 assert.equal(mobile[0].kind,'draw');
 assert(!JSON.stringify(log).includes('103'));
 if(n>2){assert.deepEqual(mobile[1].before,[[9,10,11]]);assert.deepEqual(mobile[1].after,[[9,10,11,12]])}
 if(n!==4)continue;
 assert.equal(mobile[2].kind,'pass');
 let tick,slots={};
 ctx.window={matchMedia:()=>({matches:false})};
 ctx.setTimeout=fn=>{tick=fn;return 1};ctx.clearTimeout=()=>{tick=null};
 const get=k=>slots[k]??={isConnected:true,querySelector:get,setAttribute(){}};
 const player=startReplay({querySelector:get,open:true},mobile,state,x=>x,x=>x,false);
 const html=()=>get('.scene').innerHTML;
 assert(html().includes('B · tah 6')&&html().includes('Ližba'));
 get('.toggle').onclick();assert(!tick);
 get('.toggle').onclick();assert(html().includes('C · tah 7'));
 tick();assert(html().includes('D · tah 8')&&html().includes('Pas'));assert(!tick);
 player.step(-1);assert(html().includes('C · tah 7'));assert(!tick);
 player.step(1);get('.toggle').onclick();assert(html().includes('B · tah 6'));player.stop();assert(!tick)
}
console.log('2–4 player history, draw privacy, pause, controls and restart OK');
