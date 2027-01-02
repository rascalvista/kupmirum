const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const core=require('../src/core'),ui=fs.readFileSync('src/ui.js','utf8');
const rect=()=>({left:0,right:100});
const ctx={...core,busy:()=>false,$:()=>({getBoundingClientRect:rect})};
vm.runInNewContext(ui.slice(ui.indexOf('let idleTimer'),ui.indexOf('function idleRack')),ctx);
function tryRack(h,open=false,board=[]){
 const s=ctx.s={players:[{h,open}],t:0,board,post:null};
 ctx.d=core.draft(s);
 return ()=>{
  const moved=[],before=JSON.stringify(ctx.d);
  ctx.nudgeRack({children:h.map(x=>({dataset:{x:String(x)},getBoundingClientRect:rect,animate:()=>moved.push(x)}))});
  assert.equal(JSON.stringify(ctx.d),before);
  return moved
 }
}
assert.deepEqual(tryRack([0,1,2])(),[]);
const opening=tryRack([0,9,10,11]);
const [a]=opening(),[b]=opening();
assert([9,10,11].includes(a)&&[9,10,11].includes(b)&&a!==b);
assert.deepEqual(tryRack([3],false,[[0,1,2]])(),[]);
// A lone blue 12 stays still unless the solver can play it.
assert.deepEqual(tryRack([24],true,[[0,1,2]])(),[]);
assert.deepEqual(tryRack([24],true,[[21,22,23]])(),[24]);
assert.doesNotMatch(fs.readFileSync("src/style.css","utf8"),/nerves|#rack[^{}]*:only-child[^{}]*\{[^}]*animation/);
const extend=tryRack([3],true,[[0,1,2]]);
assert.deepEqual(extend(),[3]);
ctx.busy=()=>true;assert.deepEqual(extend(),[]);
ctx.busy=()=>false;ctx.d.board=[];assert.deepEqual(extend(),[]);
console.log('Idle hint OK');
