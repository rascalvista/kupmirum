// Fixed artwork and labels only. No user-provided HTML or free-form messages.
var reactionList=[
 ['web','Pavučina','Telaraña'],['poke','Šťouch','Toque'],['tomato','Rajče','Tomatazo'],
 ['clock','Dělej!','¡Vamos!'],['sleep','Zívnutí','Bostezo'],['eyes','Kontrola','Vigilancia'],
 ['clap','Potlesk','Aplausos'],['kiss','Pusa','Beso'],['lick','Olíznutí','Lametón'],
 ['gas','Prd','Pedo'],['rum','Na zdraví!','¡Salud!']
];
function webLines(){
 var path='',rays=18,points=[];
 for(var i=0;i<rays;i++){
  var angle=i*Math.PI*2/rays+.046*Math.sin(7*i);
  points.push([Math.cos(angle)*80,Math.sin(angle)*80]);
  path+='M0 0L'+points[i].join(' ')
 }
 function pos(p,n){return (n*p[0]).toFixed(2)+' '+(n*p[1]).toFixed(2)}
 for(var row=1;row<=10;row++){
  var r=.033*row+.006*row*row;
  path+='M'+pos(points[0],r);
  for(var j=0;j<rays;j++){
   var a=points[j],b=points[(j+1)%rays];
   path+='Q'+pos([a[0]+b[0],a[1]+b[1]],r*.41)+' '+pos(b,r)
  }
 }
 return '<svg class="rxWeb" viewBox="-50 -50 100 100" preserveAspectRatio="none"><path fill="none" stroke="#f4fbff" stroke-width=".34" d="'+path+'"/></svg>'
}
function rxIcon(k){
 var eye='<ellipse rx="39" ry="54" fill="white"/><g class="rxPupil"><ellipse cy="6" rx="22" ry="31" fill="#171526"/><circle cx="-7" cy="-6" r="7" fill="white"/></g>';
 var glass='<path d="M-36 -50H36L28 47Q0 55 -28 47Z" fill="#a5eaff" fill-opacity=".29" stroke="#fff" stroke-width="5"/><path d="M-29 -6H29L24 36Q0 42 -24 36Z" fill="#f98a22"/><path d="M-25 -37L-17 26" stroke="#fff" stroke-width="5"/><rect x="-11" y="-17" width="27" height="27" rx="5" transform="rotate(22)" fill="#fff6ca" opacity=".8"/>';
 var hand='<path fill="#ffc36d" stroke="#743932" stroke-width="4" d="M-36 74Q-56 34 -49 5L-40 -47Q-35 -60 -27 -50L-29 -5L-20 -71Q-13 -83 -5 -72L-8 -7L2 -79Q12 -93 20 -77L13 -3L27 -64Q36 -76 42 -60L31 19Q55 -13 65 -1Q71 5 54 32L29 69Z"/>';
 var spider='<g fill="none" stroke="#a580fa" stroke-width="7" stroke-linecap="round">';
 for(var i=0;i<4;i++){var y=i*19-32;spider+='<path d="M-21 '+y+'l-42 '+(y*.74)+' -24 26 M21 '+y+'l42 '+(y*.74)+' 24 26"/>'}
 spider+='</g><circle r="49" fill="#231a37" stroke="#ac8bff" stroke-width="5"/><g transform="scale(.43)"><g transform="translate(-41 0)">'+eye+'</g><g transform="translate(41 0)">'+eye+'</g></g><path fill="white" d="M-16 29l6 13 3-13M7 29l4 13 5-13"/>';
 var art={
  web:spider,
  poke:'<path fill="#ffbe74" stroke="#743932" stroke-width="5" d="M-113 -46L-43 -60Q-10 -69 12 -46L76 -39C108 -34 104 -2 73 0H19Q31 14 15 23Q24 38 6 46Q8 65 -16 65H-55L-113 44Z"/><path d="M18 0H-16Q-36 6 -19 20L14 23M6 46L-22 40" fill="none" stroke="#bc653b" stroke-width="5"/>',
  tomato:'<path fill="#ff4036" stroke="#8c1920" stroke-width="5" d="M0 -46C-91 -87 -108 74 -8 78C90 93 111 -75 0 -46Z"/><path fill="#73ce64" d="M0 -55L-41 -76L-24 -54L-69 -38L-21 -37L-22 -8L4 -34L43 -17L26 -43L62 -55L13 -55L28 -87L9 -87Z"/><ellipse cx="-48" cy="-6" rx="10" ry="20" transform="rotate(26)" fill="#ffe1ce"/>',
  clock:'<path d="M-47 51L-64 77M47 51L64 77M0 -51V-85M-14 -85H14" stroke="#fff" stroke-width="10"/><path fill="#ff604c" d="M-93 -43Q-91 -104 -31 -84ZM93 -43Q91 -104 31 -84Z"/><circle cy="3" r="66" fill="#fff7df" stroke="#ff604c" stroke-width="12"/><path class="rxHand" d="M-30 3H0V-45" stroke="#2c2338" stroke-linecap="round" stroke-width="10" fill="none"/>',
  sleep:'<circle r="77" fill="#ffbd43"/><path d="M-54 -22q19 19 36 0M18 -22q17 19 36 0" fill="none" stroke="#412348" stroke-width="9"/><ellipse cy="31" rx="20" ry="32" fill="#492341"/><text x="32" y="-49" font-size="54" font-weight="bold" fill="#fff">Z</text>',
  eyes:'<g transform="translate(-42 0)">'+eye+'</g><g transform="translate(42 0)">'+eye+'</g>',
  clap:'<g class="rxLeft"><g transform="translate(-31 0) rotate(23)">'+hand+'</g></g><g class="rxRight"><g transform="translate(31 0) scale(-1 1) rotate(23)">'+hand+'</g></g>',
  kiss:'<path fill="#ff376a" d="M-98 -6Q-27 -80 0 -44Q25 -80 98 -6Q7 131 -98 -6"/><path fill="#6c1231" d="M-85 -4Q-32 -19 0 -9Q37 -18 85 -4Q-3 29 -85 -4"/><path d="M-46 17Q-27 31 5 30" fill="none" stroke="#ffabc1" stroke-width="9" stroke-linecap="round"/>',
  lick:'<path fill="#f7557a" stroke="#8c284b" stroke-width="6" d="M-68 113L-78 -17C-85 -129 81 -129 78 -17L68 113Z"/><path fill="#ae2457" d="M0 -54Q15 16 0 96Q-10 26 0 -54"/><path fill="none" stroke="#ffbdca" stroke-linecap="round" stroke-width="11" d="M-55 -17Q-55 -51 -30 -59"/>',
  gas:'<path fill="#9fd544" d="M-60 39C-120 12 -83 -57 -48 -40C-44 -95 46 -94 44 -42C112 -63 100 47 53 38Q21 76 -60 39"/><path d="M-42 2L-15 -4M42 2L15 -4M-16 18Q0 9 16 18" fill="none" stroke="#356336" stroke-width="8"/><circle cx="-72" cy="67" r="12" fill="#c7ed4b"/><circle cx="-89" cy="84" r="6" fill="#9fd544"/>',
  rum:'<g class="rxLeft"><g transform="translate(-45 0) rotate(12)">'+glass+'</g></g><g class="rxRight"><g transform="translate(45 0) rotate(-12)">'+glass+'</g></g>'
 };
 return '<svg aria-hidden="true" class="rxArt" viewBox="-100 -100 200 200">'+art[k]+'</svg>'
}
function reactionPlayer(allowed,sound){
 var seen=[],queue=[],active=null,timer;
 function run(){
  if(active||!queue.length)return;
  var item=queue.shift(),k=item.k;
  if(!allowed(item.room)||document.hidden){run();return}
  var stage=document.createElement('div'),bits='';
  stage.className='rxStage rx-'+k;
  if(k==='web')bits=webLines()+'<div class="rxThread"></div>';
  if(k==='tomato'||k==='gas'||k==='rum'||k==='kiss'||k==='sleep'){
   for(var i=0;i<16;i++){
    var deg=i*137.5,dist=12+i*2.7;
    bits+='<i style="left:'+(50+Math.cos(deg)*dist)+'%;top:'+(50+Math.sin(deg)*dist)+'%;animation-delay:'+(k==='rum' ? .92 : k==='tomato' ? .48 : i*.065)+'s">'+(k==='sleep'?'Z':k==='kiss'?'♥':'')+'</i>'
   }
  }
  stage.innerHTML=bits+'<div class="rxActor">'+rxIcon(k)+'</div><div class="rxCaption"></div>';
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
