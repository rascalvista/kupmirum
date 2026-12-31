const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync('src/'+name+'.js','utf8');
const ui=read('ui');
assert(!ui.includes('Praha × Madrid'));
const code=read('core')+'\n'+read('online')+'\n'+ui.slice(0,ui.indexOf('function botPlay()'));
for(const mode of ['local','bot','net']){
 const app={},modal={showModal(){this.open=true},close(){this.open=false}},timers=[];
 const ctx={lastTap:null,crypto:require('node:crypto').webcrypto,assert,mode,appNode:app,box:modal,navigator:{language:'cs'},document:{querySelector:q=>q==='#app'?app:q==='#modal'?modal:{}},setTimeout:(fn,ms)=>timers.push({fn,ms}),clearTimeout(){}};
 vm.runInNewContext(code+`
 tone=save=render=settle=botPlay=cancelDrag=()=>{};
 s=deal(['A','B'],mode,'Game');d=draft(s);
 rec={s,ready:true,seat:0,rev:1};db.games=[rec];
 const x=s.bag.at(-1);
 if(mode==='net'){
  const next=finish(s,d,true);next.players[0].h.reverse();
  receive(rec,{s:next,rev:2})
 }else commit(true);
 assert(box.open && box.innerHTML.includes(tile(x,'',true)));
 assert.equal(s.t,1);
 if(mode==='local')assert(appNode.innerHTML.includes('Předej zařízení')&&!appNode.innerHTML.includes('class="tile'));
 `,ctx);
 const timer=timers.find(t=>t.ms===2400);
 assert.equal(!!timer,mode!=='local');
 if(timer){timer.fn();assert(!modal.open)}
}
console.log('Draw previews OK');
