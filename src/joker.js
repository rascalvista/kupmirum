// One clock for both jokers. Redrawing the board doesn't restart the wait.
function jokerClock(scope,blocked){
 var timer,active,cleanup,previous='',tricks=['pinball','scatter','spy','tumble'];
 function stop(){
  clearTimeout(cleanup);
  if(active)active.classList.remove(previous);
  active=null
 }
 function visible(svg){
  var tile=svg.closest('.tile'),clip=svg.closest('#rackScroll,#table,#board');
  if(!clip||!tile||tile.style.opacity==='0'||tile.classList.contains('gleam'))return false;
  if(tile.getAnimations&&tile.getAnimations().some(function(anim){return !anim.animationName}))return false;
  var a=svg.getBoundingClientRect(),b=clip.getBoundingClientRect();
  return a.width>0&&a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom
 }
 function tick(){
  timer=null;
  var all=document.querySelectorAll(scope);
  if(!all.length)return;
  if(document.hidden||blocked()||matchMedia('(prefers-reduced-motion: reduce)').matches)return schedule(6,9);
  var candidates=Array.prototype.filter.call(all,visible);
  if(!candidates.length)return schedule(6,9);
  var pool=tricks.filter(function(name){return name!==previous});
  previous=pool[Math.floor(Math.random()*pool.length)];
  active=candidates[Math.floor(Math.random()*candidates.length)];
  active.classList.add(previous);
  cleanup=setTimeout(stop,2150);
  schedule(27,52)
 }
 function schedule(lo,hi){timer=setTimeout(tick,(lo+Math.random()*(hi-lo))*1000)}
 document.addEventListener('pointerdown',stop,true);
 document.addEventListener('visibilitychange',stop);
 return function(){
  if(!timer&&document.querySelector(scope)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)schedule(12,21)
 }
}
