const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('src/'+f+'.js','utf8');
let stages=[],sounds=[],timer,allowed=true;
const ctx={document:{createElement:()=>({lastElementChild:{},remove(){this.gone=true}}),body:{appendChild:x=>stages.push(x)}},setTimeout:f=>timer=f,clearTimeout:()=>timer=null};
vm.runInNewContext(read('reactions'),ctx);
const players=[{n:'<A>'},{n:'B'}];
const rx=ctx.reactionPlayer(()=>allowed,k=>sounds.push(k));
assert.equal(ctx.reactionList.length,11);
const events=ctx.reactionList.map(([effect],at)=>({effect,from:0,to:1,at}));
rx.receive('one',events,players);
assert.equal(stages.length,1);assert.match(stages[0].innerHTML,/rxWeb/);
assert.equal(stages[0].lastElementChild.textContent,'<A> → B');
assert(!stages[0].innerHTML.includes('<A>'));
for(let i=0;i<11;i++){assert(stages[i].innerHTML.includes('rxArt'));timer()}
rx.receive('one',events,players);
assert.equal(stages.length,11);assert.equal(sounds.length,11);
allowed=false;rx.receive('two',events,players);assert.equal(stages.length,11);
allowed=true;rx.receive('three',events,players);rx.clear();assert(stages.at(-1).gone);assert.equal(timer,null);
const ui=read('ui');
Object.assign(ctx,{s:{id:'game',players},rec:{},db:{},ownSeat:()=>0,tr:(a,b)=>b,esc:x=>x,dialog:(name,content)=>ctx.menu=content,btn:(a,b)=>a+b});
vm.runInNewContext(ui.slice(ui.indexOf('function reactionMenu'),ui.indexOf('let reacting')),ctx);
ctx.reactionMenu(1);assert(ctx.menu.includes('fx:1:web')&&ctx.menu.includes('Telaraña'));assert.equal(ctx.menu.match(/fx:1:/g).length,11);
new vm.Script(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
console.log('11 reactions, recipient menu, display queue, deduplication and mute OK')
const layers=fs.readFileSync('src/cast.css','utf8');
const frames=[...layers.matchAll(/\.km-([a-z]+)\{background-image:url\(data:image\/webp;base64,([^)]+)/g)];
assert.equal(frames.length,18);
for(const [_,k,encoded] of frames)assert.equal(Buffer.from(encoded,'base64').toString('ascii',8,12),'WEBP',k);
for(const [k] of ctx.reactionList){
 const html=ctx.rxScene(k);assert(html.includes(k==='web'?'rxWeb':'km-'+k));
 for(const [,part] of html.matchAll(/km-([a-z]+)/g))assert(frames.some(([,n])=>part===n),part);
}
ctx.document.createElement=()=>({setAttribute(){},remove(){}});
vm.runInNewContext(read('party'),ctx);
for(const spanish of [false,true]){
 ctx.tipCelebration((a,b)=>spanish?b:a);
 const html=stages.at(-1).innerHTML;
 assert(html.includes('km-wink')&&html.includes('km-win'));
 assert(html.includes(spanish?'¡PUNTITA!':'ŠPIČKA!'));
}
console.log('All 18 3D layers, 11 effects and both win titles verified')
let done=0,strokes=0;
const wipe={querySelector:()=>({style:{},appendChild:()=>strokes++}),focus(){},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:400,height:800}),classList:{add(){}}};
ctx.document.documentElement={lang:'cs'};
ctx.document.createElementNS=()=>({setAttribute(){}});
ctx.wipeWeb(wipe,()=>done++);
function swipe(x,y){
 const e={clientX:x,clientY:y,pointerId:1,button:0,preventDefault(){}};
 wipe.onpointerdown(e);wipe.onpointermove({...e,clientY:800-y});wipe.onpointerup(e)
}
swipe(100,400);assert.equal(strokes,0);
swipe(100,0);swipe(100,0);assert.equal(done,0);
swipe(300,0);assert.equal(done,1);
assert(!ctx.rxScene('web').includes('km-web'));
console.log('Tap, repeated stroke and two full wipes OK')
