const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const core=require('../src/core'),ui=fs.readFileSync('src/ui.js','utf8');
const use=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b));
const ctx={...core,assert,tileClick(){},clatter(){}};
vm.runInNewContext(use('function turnEffects','function finishScene')+use('function hint()','function lickAndDraw'),ctx);
for(let count=2;count<=4;count++){
 const s=core.deal(core.seq(count).map(String),'local','test');
 for(let i=0;i<count*2;i++){
  s.t=i;
  const n=core.copy(s);
  n.t++;n.last=[0,1,2];n.players[i%count].open=true;
  const fx=ctx.turnEffects(s,n);
  assert.equal(fx.seat,i%count);assert.equal(fx.opening,i<count);
  s.players[i%count].open=true;assert(!ctx.turnEffects(s,n).opening);
  n.last=[];assert.equal(ctx.turnEffects(s,n),null);
 }
 ctx.s=s;ctx.hint(); // normal games must return before accessing the draft
}
const s=core.practice('Test','A','B'),d=core.draft(s);
let applied=false;
Object.assign(ctx,{s,d,apply:(next,fx)=>{assert(fx.hint);assert.equal(next.h.length,0);applied=true},toast(){},tr:a=>a});
ctx.hint();assert(applied);
const next=core.finish(s,core.suggest(s,d));
const timers=[],actions=[],game={isConnected:true,querySelectorAll:()=>stones,querySelector:()=>stones.at(-1)};
const stones=next.board.flat().map(()=>({scrollIntoView(){},animate:(frames,options)=>actions.push(options)}));
Object.assign(ctx,{s:next,rec:{seat:0},$:()=>game,motionOK:()=>true,render:(keep,fx)=>assert(fx.final),result:()=>actions.push('result'),setTimeout:(fn,ms)=>timers.push({fn,ms})});
vm.runInNewContext(use('function finishScene','function gleam'),ctx);
ctx.finishScene(ctx.turnEffects(s,next));assert(game.inert);
timers[0].fn();assert.equal(actions.length,stones.length+1);
assert(actions.at(-1).delay>actions[1].delay);
timers[1].fn();assert.equal(actions.at(-1),'result');
console.log('Seat, opening, hints and final wave OK');
