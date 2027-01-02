const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=name=>fs.readFileSync('src/'+name,'utf8');
const timers=new Map(),events={},animations=[];
let id=0,blocked=false,reduce=false;
const rect=()=>({left:1,top:1,width:20,right:21,bottom:29});
const tile={style:{},classList:{contains:()=>false},getBoundingClientRect:rect};
const joker={closest:()=>tile,getBoundingClientRect:rect,classList:{add:k=>animations.push(k),remove:k=>events.removed=k}};
const ctx={setTimeout(fn,ms){timers.set(++id,{fn,ms});return id},clearTimeout(i){timers.delete(i)},
 matchMedia:()=>({matches:reduce}),document:{addEventListener:(k,fn)=>events[k]=fn,querySelector:()=>joker,querySelectorAll:()=>[joker,joker]}};
vm.runInNewContext(code('joker.js'),ctx);
const wake=ctx.jokerClock('svg',()=>blocked);
function advance(min,max){
 const [key,{fn,ms}]=timers.entries().next().value;
 assert(ms>=min&&ms<=max);timers.delete(key);fn()
}
reduce=true;wake();assert(!timers.size);
reduce=false;wake();wake();assert.equal(timers.size,1);
blocked=true;advance(12000,21000);assert(!animations.length);
blocked=false;advance(6000,9000);assert.equal(animations.length,1);
events.pointerdown();assert.equal(events.removed,animations[0]);
for(let i=0;i<30;i++){
 advance(27000,52000);assert.notEqual(animations.at(-1),animations.at(-2));
 advance(2150,2150);assert.equal(events.removed,animations.at(-1))
}
const ui=code('ui.js'),calls=[];
ctx.motionOK=()=>!reduce;
ctx.$=selector=>({style:{setProperty(){}},classList:{add:k=>calls.push([selector,k])},addEventListener(){}});
vm.runInNewContext(ui.slice(ui.indexOf('function gleam('),ui.indexOf('function animateLayout(')),ctx);
ctx.gleam({ids:[0,105],opening:false});ctx.gleam(null);reduce=true;ctx.gleam({ids:[5],opening:true});
assert.deepEqual(calls,[['#mat [data-x="0"]','gleam'],['#mat [data-x="105"]','gleam']]);
assert(fs.readFileSync('tv/index.html','utf8').includes(code('mark.svg').trim()));
console.log('Joker cooldown, interruption, reduced motion and later gold sweeps OK');
