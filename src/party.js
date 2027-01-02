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
 var el=document.createElement('div');
 el.className='tipShow';el.setAttribute('aria-hidden','true');
 el.innerHTML='<div class="tipSniff"><svg viewBox="0 0 310 170" fill="none">'+
 '<defs><linearGradient id="skinTip" x2=".28" y2="1"><stop stop-color="#ffe4ae"/><stop offset=".58" stop-color="#ffa480"/><stop offset="1" stop-color="#c54555"/></linearGradient><radialGradient id="blushTip"><stop stop-color="#ff5968"/><stop offset="1" stop-color="#ff5968" stop-opacity="0"/></radialGradient></defs>'+
 '<path d="M-5 5Q38 3 82 35C128 69 163 78 244 88Q263 91 250 103Q229 123 146 132Q121 149 79 141Q28 137 -5 167" fill="url(#skinTip)" stroke="#53222e" stroke-width="5"/>'+
 '<ellipse cx="213" cy="99" rx="39" ry="17" fill="url(#blushTip)"/><path d="M50 99Q73 58 125 94Q150 112 146 132Q127 149 88 140" fill="url(#skinTip)" stroke="#b95250" stroke-width="4"/>'+
 '<path d="M82 130Q91 104 121 125Q136 139 116 135Q92 126 82 130" fill="#642137"/><path d="M82 94Q99 86 113 99M165 87L216 95" stroke="#fff1d2" stroke-width="7" stroke-linecap="round"/>'+
 '<path d="M268 71L284 53M275 93L300 90M267 114L285 130" stroke="#ffc548" stroke-width="6" stroke-linecap="round"/></svg></div>'+
 '<b>'+tr('Špička!','¡Puntita!')+'</b>';
 document.body.appendChild(el);
 setTimeout(function(){el.remove()},2650)
}
