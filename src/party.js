function pinText(pin){
 return pin.slice(0,3)+' '+pin.slice(3)
}
function votesView(players,votes,tr,esc){
 votes=votes||[];
 return '<div class="ballot"><strong>'+tr('Odveta?','¿Revancha?')+' · '+votes.filter(Boolean).length+' / '+players.length+'</strong><div class="ballotNames">'+players.map(function(p,i){
  var v=votes[i];
  return '<span class="'+(v===true?'agree':v===false?'decline':'')+'">'+esc(p.n)+' '+(v===true?'✓':v===false?'×':'…')+'</span>'
 }).join('')+'</div></div>'
}
function tipCelebration(tr){
 var el=document.createElement('div'),word=tr('ŠPIČKA!','¡PUNTITA!'),bits='';
 el.className='tipShow';el.setAttribute('aria-hidden','true');
 for(var i=0;i<34;i++){
  var x=Math.cos(i*2.39),y=Math.sin(i*2.39),r=28+(i*9%26);
  bits+='<i class="'+(i%4?'tipFoil':'kmPart km-star')+'" style="--dx:'+(x*r).toFixed(2)+'vw;--dy:'+(y*r).toFixed(2)+'vh;--tilt:'+(i*127%480)+'deg;animation-delay:'+(0.56+i%5*.028)+'s"></i>'
 }
 el.innerHTML='<div class="tipFlares"></div><div class="tipSpray">'+bits+'</div>'+
  '<div class="tipFrame"><div class="tipKing">'+rxPart('win')+rxPart('wink')+rxPart('star','tipSpark')+'</div>'+
  '<div class="tipWord"><b data-word="'+word+'">'+word+'</b>'+rxPart('star','tipGlint')+'</div></div>';
 document.body.appendChild(el);
 setTimeout(function(){el.remove()},2990)
}
