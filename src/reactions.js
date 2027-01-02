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
function rxSpider(){
 var limbs='';
 for(var i=0;i<4;i++){
  var x=17+i*2,y=39+i*9;
  for(var side=-1;side<=1;side+=2){
   limbs+='<g transform="scale('+side+' 1)"><path class="rxLeg" style="animation-delay:-'+(.12*i+.05*side)+'s" d="M18 '+y+' Q'+(x+26)+' '+(y+i*4-15)+' '+(x+32)+' '+(y+i*6-18)+' Q'+(x+40)+' '+(y+i*7-20)+' '+(x+42-i*3)+' '+(y+i*7-2)+'"/></g>'
  }
 }
 return '<svg class="rxLegs" viewBox="-50 0 100 100"><g stroke="#9756ec" stroke-width="5.6" fill="none" stroke-linecap="round">'+limbs+'</g></svg>'
}
function rxIcon(k,live){
 var art=rxPart(k);
 if(k==='web')art=rxSpider()+art+(live?rxPart('blink'):'');
 if(k==='rum'||k==='clap')art='<span class="rxPair">'+rxPart(k,'rxLeft')+rxPart(k,'rxRight')+'</span>';
 if(k==='eyes'&&live)art+=rxPart('right')+rxPart('shut');
 if(k==='tomato'&&live)art+=rxPart('splat');
 if(k==='lick')art+=rxPart('tongue');
 if(k==='clock'&&live)art+='<span class="rxSecond"></span>';
 if(k==='kiss'&&!live)art+=rxPart('heart');
 return '<span class="rxArt rxArt-'+k+'" aria-hidden="true">'+art+'</span>'
}
// Two kinds of silk, curved cross threads, and highlights on scattered droplets.
function webLines(){
 var warp='',weft='',dew='',rays=19,points=[];
 for(var i=0;i<rays;i++){
  var angle=i*Math.PI*2/rays+.046*Math.sin(7*i);
  points.push([Math.cos(angle)*840,Math.sin(angle)*840]);
  warp+='M0 0L'+points[i].join(' ')
 }
 function pos(p,n){return (n*p[0]).toFixed(2)+' '+(n*p[1]).toFixed(2)}
 for(var row=1;row<=10;row++){
  var r=.03*row+.006*row*row;
  weft+='M'+pos(points[0],r);
  for(var j=0;j<rays;j++){
   var a=points[j],b=points[(j+1)%rays];
   weft+='Q'+pos([a[0]+b[0],a[1]+b[1]],r*(.43+.03*Math.sin(row+j)))+' '+pos(b,r);
   if(row>2&&(row*7+j)%4===0)dew+='<circle cx="'+(a[0]*r).toFixed(2)+'" cy="'+(a[1]*r).toFixed(2)+'" r="'+(2+row%5)+'"/>'
  }
 }
 return '<svg class="rxWeb" viewBox="-500 -500 1000 1000" preserveAspectRatio="none"><defs><radialGradient id="kmSilk" cx=".49" cy=".48"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ded0ff"/><stop offset=".8" stop-color="#92eaff" stop-opacity=".55"/></radialGradient></defs><g stroke="url(#kmSilk)" fill="none"><path stroke-width="2.6" d="'+warp+'"/><path stroke-width="1.85" d="'+weft+'"/></g><g fill="#e1fbff">'+dew+'</g></svg>'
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
 if(k==='web')back=webLines()+'<div class="rxThread"></div>';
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
function reactionPlayer(allowed,sound){
 var seen=[],queue=[],active=null,timer;
 function run(){
  if(active||!queue.length)return;
  var item=queue.shift(),k=item.k;
  if(!allowed(item.room)||document.hidden){run();return}
  var stage=document.createElement('div');
  stage.className='rxStage rx-'+k;
  stage.innerHTML=rxScene(k)+'<div class="rxCaption"></div>';
  stage.lastElementChild.textContent=item.label;
  document.body.appendChild(stage);active=stage;
  if(sound)sound(k);
  timer=setTimeout(function(){stage.remove();active=null;run()},2600)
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

