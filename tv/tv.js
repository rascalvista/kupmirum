(function(){
'use strict';
var $=function(id){return document.getElementById(id)},main=$('main'),es=false,room=null,data=null,timer,lock;
function tr(c,e){return es?e:c}
function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),function(n){return ('0'+n.toString(16)).slice(-2)}).join('')}
function wake(){if(navigator.wakeLock&&!document.hidden&&(!lock||lock.released))navigator.wakeLock.request('screen').then(function(l){lock=l}).catch(function(){})}
function drawQR(url){
 var q=new QRCode(0,0);q.addData(url);q.make();
 var n=q.getModuleCount(),c=$('code'),ctx=c.getContext('2d');c.width=c.height=(n+8)*12;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000';
 for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(q.isDark(y,x))ctx.fillRect((x+4)*12,(y+4)*12,12,12)
}
var allowFx=true;
try{allowFx=localStorage.getItem('kmr-tv-effects')!=='off'}catch(e){}
var tvFx=reactionPlayer(function(id){return allowFx&&room&&room.id===id&&data&&data.ready&&!data.end&&!reviewing});
function fxLabel(){
 $('fxToggle').textContent=tr('Reakce ','Reacciones ')+(allowFx?'✓':'×');
 $('fxToggle').setAttribute('aria-pressed',String(allowFx))
}
$('fxToggle').onclick=function(){
 allowFx=!allowFx;tvFx.clear();fxLabel();
 try{localStorage.setItem('kmr-tv-effects',allowFx?'on':'off')}catch(e){}
};
var review=null,reviewing=false,replaySession=null;
var wakeJokers=jokerClock('#board .jester',function(){return !data||data.end||reviewing});
function render(sweep){
 fxLabel();if(reviewing||!room||data&&data.end)tvFx.clear();
 if(replaySession)replaySession.stop();replaySession=null;
 main.className=reviewing?'reviewing':'';
 $('review').hidden=!review;
 $('review').textContent=reviewing?tr('Zpět ke stolu','Volver a la mesa'):tr('↶ Cos udělal?','↶ ¿Qué hiciste?');
 $('lang').textContent=es?'CZ':'ES';$('reset').textContent=tr('Nová hra','Nueva partida');$('full').textContent=tr('Celá obrazovka','Pantalla completa');
 $('turn').textContent=$('left').textContent='';
 if(!room){
  $('state').textContent='KupMiRum · 0.9.5';
  main.innerHTML='<h1>'+tr('Kolik vás hraje?','¿Cuántos vais a jugar?')+'</h1><p>'+tr('Každý hráč potřebuje svůj telefon.','Cada jugador necesita su móvil.')+'</p><div id="choose"><button>2</button><button>3</button><button>4</button></div>';
  var buttons=$('choose').children;
  for(var i=0;i<3;i++)buttons[i].onclick=function(){start(+this.textContent)};
  buttons[0].focus();return
 }
 if(!data||!data.ready){
  var names=data?data.players.filter(function(p){return p.n}).map(function(p){return esc(p.n)}):[];
  main.innerHTML='<div id="join"><canvas id="code"></canvas><article><h1>'+tr('Načti QR kód','Escanea el QR')+'</h1><p>'+tr('Nebo v KupMiRum zvol „Připojit se“ a zadej PIN.','O elige «Unirme» en KupMiRum e introduce el PIN.')+'</p><div class="roomPin">'+(data&&data.pin?'PIN '+pinText(data.pin):'…')+'</div><h2>'+tr('Hráči','Jugadores')+' · '+names.length+' / '+room.count+'</h2><p id="names">'+names.join(' · ')+'</p></article></div>';
  drawQR('https://rascalvista.github.io/kupmirum/?v=tv094#join='+room.id+'.'+room.key+'.tv'+room.count);
  return
 }
 if(reviewing&&review){
  main.innerHTML=replayShell();
  replaySession=startReplay(main,review,data,tr,esc,true);
  $('turn').textContent=tr('Záznam tahu','Repetición');
  return
 }
 var active=data.t%data.players.length;
 main.innerHTML='<div id="players">'+data.players.map(function(p,i){return '<div class="'+(!data.end&&active===i?'on':'')+'"><b>'+esc(p.n)+'</b></div>'}).join('')+'</div><div id="board"></div><div id="end"></div>';
 $('left').textContent=tr('V zásobě · ','Reserva · ')+data.left;
 if(data.end){
  var low=Math.min.apply(null,data.players.map(function(p){return p.points}));
  $('end').textContent=tr('Vyhrává ','Gana ')+data.players.filter(function(p){return p.points===low}).map(function(p){return p.n}).join(' · ');
  $('end').insertAdjacentHTML('beforeend',votesView(data.players,data.votes,tr,esc));
 }else $('turn').textContent=tr('Na tahu · ','Turno de ')+data.players[active].n;
 var b=$('board');
 if(!data.board.length){b.innerHTML='<div class="center"><h1>'+tr('První vyložení','Primera jugada')+'</h1><p>'+tr('Alespoň 30 bodů · hraj na mobilu','Mínimo 30 puntos · juega en tu móvil')+'</p></div>';return}
 b.innerHTML=data.board.map(function(g){return '<div class="group">'+g.map(function(x){return '<div class="tile c'+(x>=104?4:Math.floor(x%52/13))+(data.last.indexOf(x)>=0?' last':'')+'">'+(x>=104?$('jokerFace').innerHTML:'<b>'+(x%13+1)+'</b>')+'</div>'}).join('')+'</div>'}).join('');
 fit();
 if(sweep)Array.prototype.forEach.call(b.querySelectorAll('.last'),function(tile,i){
  tile.style.setProperty('--sweep',(470+Math.min(i*65,330))+'ms');
  tile.classList.add('gleam')
 });
 if(!data.end)wakeJokers()
}
function fit(){
 var b=$('board');if(!b||!data.board.length)return;
 var w=b.clientWidth,h=b.clientHeight;
 for(var size=Math.floor(h/4);size>8;size--){
  var rows=1,line=0,ok=true;
  data.board.forEach(function(g){var width=(g.length*1.05+.56)*size+2;if(width>w)ok=false;if(line+width>w){rows++;line=0}line+=width});
  if(ok&&rows*1.58*size<=h-2)break
 }
 b.style.fontSize=size+'px'
}
function start(count){
 wake();location.hash=token()+'.'+token()+'.'+count
}
function init(){
 clearTimeout(timer);var m=location.hash.match(/^#([a-f0-9]{32})\.([a-f0-9]{32})\.([234])$/);
 review=null;reviewing=false;data=null;room=m?{id:m[1],key:m[2],count:+m[3]}:null;
 $('state').textContent='…';render();if(room){wake();poll(room)}
}
function poll(r){
 if(r!==room)return;
 var xhr=new XMLHttpRequest();xhr.open('POST','https://kupmirum-tahy.bakedpigeon16.chatgpt.site/turn');xhr.timeout=8500;
 xhr.onloadend=function(){
  if(r!==room)return;
  var v;try{v=JSON.parse(xhr.responseText)}catch(e){}
  if(v&&v.rev){
   $('state').textContent=tr('Připojeno','En línea');
   if(v.players){
    var log=v.history||extendHistory(data&&data.history,data,v);
    var frames=roundFrames(log,v,null,rememberPlay(data,v,null));
    review=frames.length?frames:null;
    var finish=v.end&&(!data||!data.end);
    if(data&&v.round!==data.round)reviewing=false;
    var sweep=v.last.length&&(!data||v.t!==data.t||v.round!==data.round);
    data=v;
    if(!reviewing)render(sweep);
    if(finish){
     var scores=v.players.map(function(p){return p.points});
     if(scores.filter(function(n){return n===Math.min.apply(null,scores)}).length===1)tipCelebration(tr)
    }
   }
   if(data&&v.effects&&!reviewing)tvFx.receive(r.id,v.effects,data.players)
  }else if(v&&v.error==='missing'&&!data)$('state').textContent=tr('Čekáme na hráče','Esperando jugadores');
  else $('state').textContent=tr('Obnovuji spojení…','Reconectando…');
  timer=setTimeout(function(){poll(r)},document.hidden?6000:1600)
 };
 xhr.send(JSON.stringify({op:data?'watch':'screen',effects:allowFx,count:r.count,id:r.id,key:r.key,rev:data?data.rev:0}))
}
$('review').onclick=function(){if(review){reviewing=!reviewing;render()}};
document.addEventListener('keydown',function(e){
 if(reviewing&&replaySession&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
  e.preventDefault();replaySession.step(e.key==='ArrowLeft'?-1:1);return
 }
 if(reviewing&&(e.key==='Escape'||e.keyCode===461)){e.preventDefault();reviewing=false;render()}
});
$('reset').onclick=function(){if(!room||confirm(tr('Opustit stůl na TV? Partie v mobilech zůstane.','¿Salir de la mesa? La partida seguirá en los móviles.')))location.hash=''};
$('lang').onclick=function(){es=!es;render()};
$('full').onclick=function(){wake();var d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().catch(function(){});else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen()};
window.onresize=fit;window.onhashchange=init;document.addEventListener('visibilitychange',wake);init()
})();
