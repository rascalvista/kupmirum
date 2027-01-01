// Public table snapshots only. Keep the last play through draws and passes.
function rememberPlay(old,next,previous){
 if(!next.t||!next.board||!next.board.length)return null;
 var exact=old&&old.t+1===next.t;
 if(!next.last.length)return old&&JSON.stringify(old.board)===JSON.stringify(next.board)?previous:null;
 function changed(a,b){
  var keys=b.map(function(g){return g.join(',')});
  return a.filter(function(g){return keys.indexOf(g.join(','))<0})
 }
 return {turn:next.t,added:next.last.slice(),before:exact?changed(old.board,next.board):null,
  after:exact?changed(next.board,old.board):next.board.filter(function(g){return g.some(function(x){return next.last.indexOf(x)>=0})})}
}
function playSummary(play,state,tr,esc){
 function rows(groups){
  return '<div class="traceRows">'+groups.map(function(g){
   return '<div class="traceGroup" style="font-size:'+Math.min(100,100*9/g.length)+'%">'+g.map(function(x){
    return '<span data-stone="'+x+'" class="traceStone c'+(x>=104?4:Math.floor(x%52/13))+(play.added.indexOf(x)>=0?' fresh':'')+'"><b>'+(x>=104?'★':x%13+1)+'</b></span>'
   }).join('')+'</div>'
  }).join('')+'</div>'
 }
 var name=state.players[(play.turn-1)%state.players.length].n;
 return '<div class="trace"><div class="traceTitle">'+esc(name)+' · '+tr('tah ','turno ')+play.turn+'</div>'+
 (play.before&&play.before.length?'<div class="traceOld"><strong>'+tr('Před tahem','Antes')+'</strong>'+rows(play.before)+'</div>':'')+
 '<div class="traceNew"><strong>'+(play.before===null?tr('Poslední vyložení','Última jugada'):play.before.length?tr('Po tahu','Después'):tr('Nové řady','Grupos nuevos'))+'</strong>'+rows(play.after)+'</div>'+
 '<div class="traceKey">'+tr('Ze stojánku','Del atril')+' · +'+play.added.length+'</div></div>'
}
function animatePlay(root){
 if(!root.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var stones=root.querySelectorAll('.traceNew [data-stone]');
 for(var i=0;i<stones.length;i++){
  var el=stones[i],old=root.querySelector('.traceOld [data-stone="'+el.dataset.stone+'"]');
  if(el.getAnimations)el.getAnimations().forEach(function(a){a.cancel()});
  var from='translateY(-.5em) scale(.8)';
  if(old){
   var a=old.getBoundingClientRect(),b=el.getBoundingClientRect();
   from='translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+(a.width/b.width)+')'
  }
  el.animate([{transform:from,opacity:old ? .48 : 0},{transform:'none',opacity:1}],
   {duration:old?1050:520,delay:(old?260:780)+Math.min(i,15)*24,fill:'backwards',easing:'ease-in-out'})
 }
}

// Both clients use the same public history, oldest turn first.
function extendHistory(history,old,next){
 if(!old||old.t+1!==next.t||!old.board)return [];
 var kind=next.last.length?'play':(old.bag?old.bag.length:old.left)?'draw':'pass';
 return (history||[]).concat([{turn:next.t,before:old.board,kind:kind,added:next.last}]).slice(-next.players.length)
}
function roundFrames(history,state,seat,fallback){
 var log=history||[], count=state.players.length;
 if(!log.length||log[log.length-1].turn!==state.t){
  var last=fallback||rememberPlay(null,state,null);
  return last?[last]:[]
 }
 var frames=log.map(function(entry,i){
  if(entry.kind!=='play')return {turn:entry.turn,kind:entry.kind};
  return rememberPlay({t:entry.turn-1,board:entry.before},
   {t:entry.turn,last:entry.added,board:log[i+1]?log[i+1].before:state.board},null)
 });
 if(seat!=null){
  for(var i=frames.length-1;i>=0;i--){
   if((frames[i].turn-1)%count===seat)return frames.slice(Math.min(i+1,frames.length-1))
  }
 }
 return frames
}
function startReplay(root,frames,state,tr,esc,tv){
 var at=0,timer=null,auto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var frame=root.querySelector('.scene'),controls=root.querySelector('.sequence');
 function control(key,label,title){
  return '<button type="button" class="'+key+'" aria-label="'+title+'">'+label+'</button>'
 }
 controls.innerHTML=control('previous','←',tr('Předchozí tah','Turno anterior'))+
  '<span class="position"></span>'+control('toggle','','')+control('next','→',tr('Další tah','Turno siguiente'));
 var back=controls.querySelector('.previous'),forward=controls.querySelector('.next'),toggle=controls.querySelector('.toggle');
 function update(){
  back.disabled=at===0;forward.disabled=at===frames.length-1;
  controls.querySelector('.position').textContent=(at+1)+' / '+frames.length;
  toggle.textContent=auto?tr('Ⅱ Pauza','Ⅱ Pausa'):forward.disabled?tr('↶ Znovu','↶ Repetir'):tr('▶ Pokračovat','▶ Seguir');
  toggle.setAttribute('aria-label',toggle.textContent)
 }
 function stop(){clearTimeout(timer);auto=false}
 function show(){
  clearTimeout(timer);
  var play=frames[at],who=state.players[(play.turn-1)%state.players.length].n;
  var draw=play.kind==='draw';
  frame.innerHTML=play.kind?'<div class="trace"><div class="traceTitle">'+esc(who)+' · '+tr('tah ','turno ')+play.turn+
   '</div><div class="traceDraw">'+(draw?'<div class="lickClip">'+replayTongue+'</div>'+tr('Ližba','Chupanza'):tr('Pas','Paso'))+'</div></div>':playSummary(play,state,tr,esc);
  if(at===frames.length-1)auto=false;
  update();
  if(tv&&root.scrollHeight>root.clientHeight)frame.firstElementChild.className+=' dense';
  root.scrollTop=0;animatePlay(frame);
  if(auto)timer=setTimeout(function(){if(frame.isConnected&&(tv||root.open)){at++;show()}},play.kind?1800:4700)
 }
 function step(delta){
  if(at+delta<0||at+delta>=frames.length)return;
  stop();at+=delta;show()
 }
 back.onclick=function(){step(-1)};
 forward.onclick=function(){step(1)};
 toggle.onclick=function(){
  if(auto){stop();update();return}
  auto=true;at=forward.disabled?0:at+1;show()
 };
 show();
 return {stop:stop,step:step}
}
function replayShell(){
 return '<div class="scene" aria-live="polite"></div><div class="sequence"></div>'
}
var replayTongue='<svg class="tongue" aria-hidden="true" viewBox="0 0 42 60"><path fill="#fa6285" stroke="#73233e" stroke-width="1.6" d="M5 60C5 45 1 31 3 17Q5 1 21 1Q39 1 39 20L36 60Z"/><path fill="#bd3157" d="M21 13Q25 23 22 55Q17 30 21 13"/><path d="M9 18Q10 10 16 8" stroke="#ffbcc8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
