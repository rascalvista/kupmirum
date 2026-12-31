const assert=require('node:assert/strict');
const {seq,copy,points,num,cost,suit,same,sum,shuffle,deal,practice,meld,ordered,choices,draft,current,finish,check,suggest,migrate,valid,encode,decode}=require('../src/core');
let seed=93277;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.equal(meld([0,1,2]),6);assert.equal(meld([0,13,26,39]),4);
assert.equal(meld([0,13,52]),0);assert.equal(meld([11,12,104]),0);
assert.equal(meld([104,0,1]),0);assert.equal(meld([9,104,11]),33);
assert.equal(meld([12,25,105]),39);assert.equal(meld([1,1,1]),0);
assert.equal(meld([26,27]),0);assert.equal(meld([0,1,2,4]),0);
assert.equal(meld([12,0,1]),0);assert.equal(meld([0,1,2,3,4,5,6,7,8,9,10,11,12]),91);
assert.equal(meld(ordered([5,4,104,2])),18);
let s=practice('Úkol','A','B'),d=draft(s);
assert(valid(s));assert.equal(suggest(s,d).h.length,0);
let solved=finish(s,suggest(s,d));assert(solved.end);assert(valid(solved));
let a=copy(d);a.board[0].push(a.h.splice(1,1)[0]);assert.equal(check(s,a),'');
a.board.splice(1,0,a.board[0].splice(3));assert.equal(check(s,a),'');
s.players[0].open=false;assert.equal(check(s,a),'locked');
let b=copy(d);b.board.push([39,40,41]);b.h=b.h.filter(x=>![39,40,41].includes(x));assert.equal(check(s,b),'need');
b.board.push([7,20,46]);b.h=b.h.filter(x=>![7,20,46].includes(x));assert.equal(check(s,b),'');
b.h[0]=b.h[1];assert.equal(check(s,b),'illegal');assert.throws(()=>finish(s,b));
s=deal(['Žába','José'],'mail','Praha × Madrid');assert.equal(s.bag.length,78);
let legacy=copy(s);legacy.post=legacy.bag.pop();
let restored=decode(encode(legacy));assert(valid(restored));assert.equal(restored.post,null);
assert.equal(restored.bag[0],legacy.post);assert.equal(restored.bag.at(-1),legacy.bag.at(-1));
let x=draft(s);x.post=x.h.pop();assert.equal(check(s,x),'illegal');
let n=finish(s,draft(s),true);assert(valid(n));assert.deepEqual(decode(encode(n)),n);
assert.throws(()=>decode(encode(n).slice(0,-4)));
s=deal(['A','B'],'local','T');while(s.bag.length)s=finish(s,draft(s),true);
assert(!s.end);s=finish(s,draft(s),true);assert(!s.end);s=finish(s,draft(s),true);assert(s.end&&valid(s));
let turns=0,passes=0,simulations=120,most=0;
for(let i=0;i<simulations;i++){
 let g=deal(['Ž','M','L','Ñ'].slice(0,2+i%3),'mail','Prueba');
 assert(g.players.every(p=>p.h.length===14));
 while(!g.end&&g.t<240){
  assert(valid(g));let plan=suggest(g,draft(g));let next=finish(g,plan||draft(g),!plan);
  assert(valid(next));let inbound=decode('Zpráva 🛸\n'+encode(next));assert.deepEqual(inbound,next);g=inbound;turns++;most=Math.max(most,g.board.flat().length)
 }
 assert(g.end);if(g.passes)passes++
}
console.log({simulations,turns,most,passes})
