const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ui=fs.readFileSync('src/ui.js','utf8'),online=fs.readFileSync('src/online.js','utf8');
const read=(src,a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const state={mode:'net',t:0,players:[{n:'A',h:Array(19),open:true},{n:'B',h:Array(12),open:false}],last:[],bag:[]};
const rec={s:state,seat:1,ready:true,rev:1};
let alerts=0;
const ctx={s:state,rec,d:{h:state.players[0].h},tr:a=>a,esc:a=>a,current:s=>s.players[s.t%2],db:{games:[rec]},cancelDrag(){},openGame(){},save(){},playCue:k=>{assert.equal(k,'turn');alerts++},$:()=>null};
vm.runInNewContext(fs.readFileSync('src/review.js','utf8'),ctx);
vm.runInNewContext(read(online,'const network','let nextPoll')+read(online,'function receive','async function refreshRoom')+read(ui,'function turnEffects','function finishScene')+read(ui,'function ownSeat','function render('),ctx);
assert(!ctx.playerStrip().includes('19'));assert(ctx.playerStrip().includes('12'));
assert.match(ctx.turnStatus().right,/Nevyloženo/);assert.equal(ctx.turnStatus().label,'Hraje A');
const after={...state,t:1};ctx.receive(rec,{rev:2,s:after});ctx.receive(rec,{rev:2,s:after});
assert.equal(alerts,1);
ctx.s=after;ctx.d.h=after.players[1].h;
assert.equal(ctx.turnStatus().label,'Jsi na tahu');
after.players[1].open=true;assert.equal(ctx.turnStatus().right,'');
assert(ctx.playerStrip().includes('✓'));
ctx.s.mode='local';ctx.s.t=0;ctx.d.h=ctx.s.players[0].h;
assert(!ctx.playerStrip().includes('12'));
assert(!fs.readFileSync('tv/tv.js','utf8').includes('p.count'));
console.log('Private counts, opening and single turn alerts OK');
for(const n of [2,3,4]){
 ctx.current=g=>g.players[g.t%n];
 for(const mode of ['net','local','bot','mail']){
  if(mode==='bot'&&n!==2)continue;
  const seat=mode==='bot'?0:n-1;
  const t=n*3+seat;
  const game={mode,t,players:Array.from({length:n},(_,i)=>({open:false,h:[],n:'P'+i}))};
  ctx.rec={s:game,seat};ctx.s=game;
  for(let k=1;k<=2*n;k++){
   let next=structuredClone(ctx.s);next.t++;
   next.players[seat].open=true;
   ctx.trackOpening(ctx.rec,next);
   ctx.s=next;ctx.rec=JSON.parse(JSON.stringify({...ctx.rec,s:next}));
   if(ctx.ownSeat()!==seat)continue;
   if(k===n){
    assert.match(ctx.turnStatus().right,/odemčen/);
    ctx.tr=(_,es)=>es;assert.match(ctx.turnStatus().right,/mesa libre/);ctx.tr=x=>x
   }else assert.equal(ctx.turnStatus().right,'');
   assert(ctx.playerStrip().includes('✓'))
  }
 }
}
console.log('First unlocked turn only, including after reload and later turns OK')
