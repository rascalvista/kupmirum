const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const core=require('../src/core');
const source=fs.readFileSync('src/ui.js','utf8');
const s=core.practice('Reto','A','B'),d=core.draft(s);
const context={...core,s,d};
vm.runInNewContext(source.slice(source.indexOf('function propose('),source.indexOf('function move(')),context);
const move=(xs,where,target,right)=>context.propose(xs,where,target,right,true);
const a=move([6],'board',5,true);
assert.equal(core.check(s,a),'');
assert.equal(a.board[0].at(-1),6);
assert.equal(move([6],'board',1,false).board[0].at(-1),6);
assert.equal(move([46],'rack',6,true).h[1],46);
assert.equal(move([0],'rack',6,true),'illegal');
assert.equal(move([46],'rack',46,true),null);
assert.equal(move([39,40,41],'new').board.at(-1).join(), '39,40,41');
assert.deepEqual(d,core.draft(s));
s.players[0].open=false;
assert.equal(move([6],'board',5,true),'locked');
console.log('Drag proposals OK');

// Simulate a touch held over row 2 with the lifted tile over row 1.
const events={},hits=[],box={getBoundingClientRect:()=>({left:0,top:0,width:500,height:300}),scrollBy(){}};
const ghost={style:{},children:[],getBoundingClientRect:()=>({left:180,top:60,width:40,height:40})};
const ui={app:{addEventListener:(name,fn)=>events[name]=fn},drag:{id:8,tile:6,moving:true,xs:[6]},
 $:q=>q==='#ghost'?ghost:box,busy:()=>false,cancelDrag(){},previewDrop(){},move(){ui.released=null},
 destination(x,y){hits.push([x,y]);return {where:'board',target:5,right:true}}};
vm.runInNewContext(source.slice(source.indexOf('function ghostCenter'),source.indexOf('function destination'))+
 source.slice(source.indexOf("app.addEventListener('pointermove'"),source.indexOf("app.addEventListener('pointercancel'")),ui);
events.pointermove({pointerId:8,clientX:200,clientY:130});
events.pointerup({pointerId:8,clientX:200,clientY:131});
assert.deepEqual(hits,[[200,80],[200,80]]);
console.log('Preview and release both use the visible tile center');
