// Fixed artwork and labels only. No user-provided HTML or free-form messages.
var reactionList=[
 ['web','Pavučina','Telaraña'],['poke','Šťouch','Toque'],['tomato','Rajče','Tomatazo'],
 ['clock','Dělej!','¡Vamos!'],['sleep','Zívnutí','Bostezo'],['eyes','Kontrola','Vigilancia'],
 ['clap','Potlesk','Aplausos'],['kiss','Pusa','Beso'],['lick','Olíznutí','Lametón'],
 ['gas','Prd','Pedo'],['rum','Na zdraví!','¡Salud!']
];
// Transparent Cycles passes. The DOM controls the individual moving pieces.
function rxPart(k,extra){
 return '<span class="kmPart km-'+k+' '+(extra||'')+'"></span>'
}
function rxIcon(k,live){
 var art=rxPart(k);
 if(k==='web')art=webLines(true);
 if(k==='rum'||k==='clap')art='<span class="rxPair">'+rxPart(k,'rxLeft')+rxPart(k,'rxRight')+'</span>';
 if(k==='eyes'&&live)art+=rxPart('right')+rxPart('shut');
 if(k==='tomato'&&live)art+=rxPart('splat');
 if(k==='lick')art+=rxPart('tongue');
 if(k==='clock'&&live)art+='<span class="rxSecond"></span>';
 if(k==='kiss'&&!live)art+=rxPart('heart');
 return '<span class="rxArt rxArt-'+k+'" aria-hidden="true">'+art+'</span>'
}
// Sheets of old silk grow out of the four corners. A mask removes both silk and dust.
function webLines(icon){
 var silk='',n=icon?7:12;
 function point(a,r){return [Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r)]}
 for(var c=0;c<(icon?1:4);c++){
  var rad=icon?1180:[955,715,658,890][c],warp='',weft='',dew='',angles=[];
  for(var i=0;i<=n;i++){
   var angle=(i+.18*Math.sin(i*8+c)*(i===0||i===n?0:1))*Math.PI/(2*n);
   angles.push(angle);
   warp+='M0 0L'+point(angle,rad*(1.01+.08*Math.sin(i*3+c)))
  }
  for(var row=1;row<=(icon?7:13);row++){
   var r=rad*Math.pow(row/(icon?7:13),1.44);
   weft+='M'+r+' 0';
   for(var j=1;j<=n;j++){
    var end=point(angles[j],r*(1+.022*Math.sin(row+j*4)));
    weft+='Q'+point((angles[j-1]+angles[j])/2,r*(.89+.033*Math.sin(j+row*3)))+' '+end;
    if(!icon&&row>4&&(j*3+row*7+c)%11===0)dew+='<circle cx="'+end[0]+'" cy="'+end[1]+'" r="3.3"/>'
   }
  }
  silk+='<g transform="translate('+(c%2?1000:0)+' '+(c>1?1000:0)+') scale('+(c%2?-1:1)+' '+(c>1?-1:1)+')"><g class="rxSilk"><g stroke="#e1edff" fill="none"><path stroke-width="'+(icon?17:2.5)+'" d="'+warp+'"/><path stroke-opacity=".78" stroke-width="'+(icon?14:1.75)+'" d="'+weft+'"/></g><g fill="#fff">'+dew+'</g></g></g>'
 }
 var mask=icon?'':'<defs><mask id="kmWipe" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect width="1000" height="1000" fill="white"/><g class="rxCuts" fill="none" stroke="black" stroke-linecap="round" stroke-linejoin="round"></g></mask></defs>';
 return '<svg class="rxWeb" viewBox="0 0 1000 1000" preserveAspectRatio="none">'+mask+(icon?silk:'<g mask="url(#kmWipe)"><rect width="1000" height="1000" fill="#171629" opacity=".58"/>'+silk+'</g>')+'</svg>'
}
// Track swept area on a coarse grid. Retracing a clean strip earns no extra progress.
function sweptCells(cells,x,y,u,v,r){
 var dx=u-x,dy=v-y,len=dx*dx+dy*dy;
 for(var j=0;j<40;j++)for(var i=0;i<40;i++){
  var a=(i+.5)/40-x,b=(j+.5)/40-y;
  var t=len?Math.max(0,Math.min(1,(a*dx+b*dy)/len)):0;
  if((a-t*dx)**2+(b-t*dy)**2<r*r)cells.add(j*40+i)
 }
 return cells.size/(40*40)
}
function wipeWeb(stage,done){
 var grid=new Set(),last=null,path,stroke,id,progress=0;
 var cuts=stage.querySelector('.rxCuts'),hint=stage.querySelector('.rxHint');
 var es=document.documentElement.lang==='es';
 hint.textContent=es?'¡Ya hay telarañas! Desliza para limpiar.':'Už tu rostou pavučiny! Setři je prstem.';
 stage.tabIndex=0;stage.focus({preventScroll:true});
 stage.onkeydown=function(e){
  e.stopPropagation();
  if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();done()}
 };
 function point(e){
  var box=stage.getBoundingClientRect();
  return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]
 }
 function xy(p){return Math.round(p[0]*1000)+' '+Math.round(p[1]*1000)}
 stage.onpointerdown=function(e){
  if(last||e.button!==0)return;
  e.preventDefault();id=e.pointerId;stage.setPointerCapture(id);last=point(e);stroke=null
 };
 stage.onpointermove=function(e){
  if(!last||e.pointerId!==id)return;
  var p=point(e);
  if(!stroke){
   if(Math.hypot(p[0]-last[0],p[1]-last[1])<.009)return;
   stroke=document.createElementNS('http://www.w3.org/2000/svg','path');
   stroke.setAttribute('stroke-width','250');cuts.appendChild(stroke);
   path='M'+xy(last);hint.style.opacity=0
  }
  path+='L'+xy(p);stroke.setAttribute('d',path);
  progress=sweptCells(grid,last[0],last[1],p[0],p[1],.125);last=p;
  if(progress>=.46)stage.classList.add('rxClean')
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=function(e){
  if(!last||e.pointerId!==id)return;
  last=null;
  if(progress>=.46)done()
 }
}
// Each burst follows a set of independent trajectories around a single impact.
function rxBurst(type,count,delay,range){
 var bits='';
 for(var i=0;i<count;i++){
  var theta=i*2.39996+.49,r=range*(.5+.5*(i*7%13)/13),x=Math.cos(theta)*r,y=Math.sin(theta)*r;
  var kind=type==='stars'?'kmPart km-star':type==='hearts'?'kmPart km-heart':'';
  var style='--x:'+x.toFixed(2)+'vmin;--y:'+y.toFixed(2)+'vmin;--size:'+(3+i%5)+'vmin;--twist:'+(i%2?1:-1)*(12+i*4)+'deg;animation-delay:'+(delay+(i%5)*.021).toFixed(3)+'s';
  bits+='<i class="rxBit '+kind+'" style="'+style+'"></i>'
 }
 return '<div class="rxBurst rxB-'+type+'">'+bits+'</div>'
}
function rxScene(k){
 var back='',front='';
 if(k==='web')return '<div class="rxArt">'+webLines(false)+'</div>';
 if(k==='poke'||k==='clap'){
  var times=k==='poke'?[.45,1.1,1.74]:[.36,1.01,1.66];
  times.forEach(function(t){front+='<div class="rxRipple" style="animation-delay:'+t+'s"></div>'+rxBurst('stars',6,t,31)})
 }
 if(k==='clock')back='<div class="rxRipple"></div><div class="rxRipple"></div>';
 if(k==='sleep')front='<div class="rxDream"><b>Z</b><b>Z</b><b>Z</b></div>';
 if(k==='kiss')front=rxBurst('hearts',13,.43,57)+rxPart('heart','rxBigHeart');
 if(k==='gas')back=rxBurst('mist',15,.28,66);
 if(k==='tomato')front=rxBurst('juice',23,.43,64);
 if(k==='rum')front=rxBurst('rum',14,.66,44)+rxBurst('stars',6,.66,28);
 if(k==='lick')back='<div class="rxTrail"></div>';
 return back+'<div class="rxActor">'+rxIcon(k,true)+'</div>'+front
}
function reactionPlayer(allowed,sound,options){
 options=options||{};
 var seen=[],queue=[],active=null,timer;
 function run(){
  if(active||!queue.length)return;
  var item=queue.shift(),k=item.k;
  if(!allowed(item.room)||document.hidden){run();return}
  var stage=document.createElement('div');
  stage.className='rxStage rx-'+k;
  var wipe=k==='web'&&options.wipe;
  if(wipe)stage.className+=' rxWipe';
  stage.innerHTML=rxScene(k)+(wipe?'<div class="rxHint"></div>':'')+'<div class="rxCaption"></div>';
  stage.lastElementChild.textContent=item.label;
  document.body.appendChild(stage);active=stage;
  if(sound)sound(k);
  function finish(){stage.remove();active=null;if(options.finished)options.finished();run()}
  if(wipe){
   if(options.before)options.before();
   wipeWeb(stage,function(){
    if(stage.classList.contains('rxDone'))return;
    stage.classList.add('rxDone');timer=setTimeout(finish,230)
   })
  }else timer=setTimeout(finish,2600)
 }
 function clear(){clearTimeout(timer);if(active)active.remove();active=null;queue=[]}
 function receive(room,events,players){
  (events||[]).forEach(function(e){
   var id=room+':'+e.at+':'+e.from;
   if(seen.indexOf(id)>=0||!players[e.from]||!players[e.to]||!reactionList.some(function(r){return r[0]===e.effect}))return;
   seen.push(id);if(seen.length>40)seen.shift();
   if(allowed(room)&&!document.hidden)queue.push({room:room,k:e.effect,label:players[e.from].n+' → '+players[e.to].n})
  });
  run()
 }
 return {receive:receive,clear:clear}
}

