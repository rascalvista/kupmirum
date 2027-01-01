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
