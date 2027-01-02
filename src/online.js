// Server owns the deal. The invitation opens a seat, never an existing hand.
const endpoint='https://kupmirum-tahy.bakedpigeon16.chatgpt.site/turn';
const token32=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const network=r=>r?.s.mode==='net';
const waiting=r=>network(r)&&(!r.ready||r.s.t%r.s.players.length!==r.seat);
const syncing=new Set(),sending=new Set(),offline=new Set();
let nextPoll=0;
function netError(e){
 return ({
  limit:tr('Příliš mnoho pokusů. Zkus to za minutu.','Demasiados intentos. Prueba en un minuto.'),
  pin:tr('PIN neplatí nebo je stůl plný. Zkontroluj PIN v čekárně.','El PIN no es válido o la mesa está llena. Revisa el PIN en la sala.'),
  name:tr('Zvol jiné jméno.','Elige otro nombre.'),
  full:tr('Partie je plná. Vrať se v původním prohlížeči.','Partida completa. Usa el navegador con el que entraste.'),
  denied:tr('Neplatná pozvánka nebo klíč hráče.','Invitación o clave incorrecta.'),
  missing:tr('Partie neexistuje nebo vypršela.','La partida no existe o ha caducado.'),
  invalid:tr('Tah nelze potvrdit. Zkontroluj řady.','No se puede confirmar. Revisa las combinaciones.'),
  wait:tr('Teď je na tahu jiný hráč.','Le toca a otro jugador.'),
  storage:tr('Povol ukládání dat pro tuto stránku.','Permite el almacenamiento local.')
 })[e.message]||tr('Spojení se nezdařilo. Zkus to znovu.','Sin conexión. Inténtalo de nuevo.')
}
async function requestTurn(op,id,key,args={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,body:JSON.stringify({op,id,key,...args})});
  const data=await res.json();
  if(!res.ok||data.error||!Number.isInteger(data.rev))throw Error(data.error||'network');
  return data
 }finally{clearTimeout(timer)}
}
function invitation(r){return 'https://rascalvista.github.io/kupmirum/#join='+r.s.id+'.'+r.invite}
function lobby(r){
 settle();
 const members=r.s.players.filter(p=>p.n);
 const pin=r.pin?'<div class="roomPin">PIN '+pinText(r.pin)+'</div>':'';
 if(!r.invite){
  app.innerHTML='<section id="curtain"><div class="room"><p class="eyebrow">'+tr('Čekáme na hráče','Esperando jugadores')+' · '+members.length+' / '+r.s.players.length+'</p>'+pin+'<p>'+members.map(p=>esc(p.n)).join(' · ')+'</p><small id="syncState"></small>'+btn('home','Menu')+'</div></section>';showConnection(r);return
 }
 app.innerHTML='<section id="curtain"><div class="room"><p class="eyebrow">'+tr('Čekáme na hráče','Esperando jugadores')+' · '+members.length+' / '+r.s.players.length+'</p><h2>'+esc(r.s.title)+'</h2><p>'+members.map(p=>esc(p.n)).join(' · ')+'</p>'+pin+'<p class="muted">'+tr('Sdílej PIN nebo odkaz. Až se všichni připojí, hra začne sama.','Comparte el PIN o el enlace. La partida empieza cuando estéis todos.')+'</p><div class="line">'+(navigator.share?btn('invite',tr('Pozvat','Invitar'),'gold'):'')+btn('copyLink',tr('Kopírovat odkaz','Copiar enlace'),navigator.share?'soft':'gold')+'</div><input id="roomLink" aria-label="'+tr('Pozvánka','Invitación')+'" readonly><small id="syncState"></small>'+btn('home','Menu')+'</div></section>';
 $('#roomLink').value=invitation(r);$('#roomLink').onclick=e=>e.target.select();showConnection(r)
}
function showConnection(r){
 if(rec!==r)return;
 if($('#syncState'))$('#syncState').textContent=offline.has(r)?tr('Bez spojení · zkouším znovu','Sin conexión · reintentando'):'';
 if($('#game'))statusLine()
}
async function copyInvite(){
 const link=invitation(rec);
 try{await navigator.clipboard.writeText(link);toast(tr('Pozvánka zkopírována','Invitación copiada'))}
 catch{$('#roomLink')?.select();toast(tr('Zkopíruj označený odkaz.','Copia el enlace seleccionado.'))}
}
function inviteForm(id,invite,count=0){
 const known=db.games.find(g=>g.s.id===id);
 if(known){clearInvite();openGame(known);return}
 dialog(tr('Pozvánka do hry','Invitación a jugar'),'<form id="enterRoom"><label>'+tr('Tvoje přezdívka','Tu apodo')+'<input id="nickname" maxlength="16" required autocomplete="nickname"></label><p>'+tr('Tvoje místo si zapamatuje tento prohlížeč. Vracej se sem ve stejném prohlížeči.','Tu plaza se guarda en este navegador. Vuelve a abrir la partida aquí.')+'</p><p id="detail" class="red"></p>'+finishBtns('<button class="primary">'+tr('Připojit se','Unirme')+'</button>')+'</form>');
 $('#enterRoom').onsubmit=e=>{e.preventDefault();enter(count?'tvjoin':'join',{id,invite,count,name:$('#nickname').value.trim()})}
}
function clearInvite(){
 if(location.hash.startsWith('#join='))history.replaceState(null,'',location.pathname+location.search)
}
function parseInvite(value){
 let match=value.match(/#join=([a-f0-9]{32})\.([a-f0-9]{32})(?:\.tv([234]))?/);
 if(!match)return false;
 inviteForm(match[1],match[2],Number(match[3])||0);return true
}
async function enter(op,options){
 const form=modal.querySelector('form'),submit=form.querySelector('button'),detail=$('#detail');
 if(submit.disabled)return;
 if(!options.name){detail.textContent=tr('Napiš svoji přezdívku.','Escribe tu apodo.');return}
 submit.disabled=true;detail.textContent=tr('Připojuji…','Conectando…');
 try{
  const byPin=op==='pinJoin';
  if(byPin){
   const found=await requestTurn('locate',null,token32(),{pin:options.pin});
   if(!form.isConnected)return;
   options.id=found.id;
   const known=db.games.find(g=>g.s.id===found.id);
   if(known)return openGame(known)
  }
  const id=options.id||(form.dataset.id??=token32()),invite=options.invite||(form.dataset.invite??=token32());
  const slot='kmr-seat-'+id;
  let key;
  try{key=localStorage.getItem(slot)||token32();localStorage.setItem(slot,key)}catch{throw Error('storage')}
  const data=await requestTurn(op,id,key,byPin?options:{...options,invite});
  const r={...data,key,invite:byPin?null:invite};
  db.games=db.games.filter(g=>g.s.id!==id);db.games.unshift(r);save();clearInvite();
  if(form.isConnected)openGame(r,true);else if(!rec&&!modal.open)menu()
 }catch(e){detail.textContent=netError(e);submit.disabled=false}
}
function receive(r,data){
 if(!db.games.includes(r)||!data.s||data.rev<=r.rev)return;
 if(r.s.end&&data.s.end&&(r.round||1)===(data.round||1)){
  Object.assign(r,data);save();
  if(rec===r){s=r.s;showVotes()}
  return
 }
 const restarted=r.s.end&&!data.s.end;
 // Compare physical IDs, including duplicate faces and reordered racks.
 const hand=r.s.players[r.seat]?.h, next=data.s.players[r.seat]?.h;
 const drawn=!restarted&&r.ready&&!waiting(r)&&hand&&next?.length===hand.length+1
  ?next.find(x=>!hand.includes(x)):undefined;
 const wasWaiting=waiting(r);
 const turn=turnEffects(r.s,data.s);
 trackOpening(r,data.s);
 const seat=r.s.t%r.s.players.length;
 const rivalDraw=r.ready&&seat!==r.seat&&data.s.t===r.s.t+1&&data.s.bag.length<r.s.bag.length;
 if(!data.history)r.history=extendHistory(r.history,r.s,data.s);
 r.review=rememberPlay(r.s,data.s,r.review);
 Object.assign(r,data);delete r.d;save();
 if(rec===r){
  cancelDrag();openGame(r,true,turn);
  if(drawn!==undefined)showDraw(drawn);
  if(!r.s.end&&rivalDraw)opponentDraw(seat);
  else if(turn&&turn.seat!==r.seat&&!r.s.end)clatter(turn.ids.length,.37);
  if(wasWaiting&&!waiting(r)&&!r.s.end)turnNotice(rivalDraw ? .48 : turn ? .78 : 0)
 }else if(!rec&&!modal.open){
  menu();if(wasWaiting&&!waiting(r)&&!r.s.end)playCue('turn')
 }
}
async function refreshRoom(r){
 if(!network(r)||sending.has(r)||syncing.has(r))return;
 syncing.add(r);
 try{
  const data=await requestTurn('sync',r.s.id,r.key,{rev:r.rev,effects:rec===r&&db.effects!==false});
  offline.delete(r);
  if(!sending.has(r))receive(r,data);
  if(rec===r&&data.effects&&!r.s.end&&!modal.open)mobileFx.receive(r.s.id,data.effects,r.s.players)
 }catch(e){offline.add(r);if(rec===r&&['missing','denied'].includes(e.message))toast(netError(e))}
 finally{syncing.delete(r);showConnection(r)}
}
function pollRooms(force=false){
 if(document.hidden||!force&&Date.now()<nextPoll)return;
 nextPoll=Date.now()+(rec?rec.ready&&!rec.s.end&&db.effects!==false?2000:4000:15000);
 if(rec){if(network(rec)&&(force||db.effects!==false||rec.s.end||waiting(rec)||offline.has(rec)))refreshRoom(rec)}
 else if(!modal.open)db.games.filter(network).filter(r=>!r.s.end||r.votes?.[r.seat]===true).forEach(refreshRoom)
}
async function sendTurn(draw){
 const r=rec;
 if(waiting(r)||sending.has(r))return;
 sending.add(r);r.d=copy(d);save();render(true);
 try{
  const data=await requestTurn('play',r.s.id,r.key,{rev:r.rev,draw,d:r.d});
  sending.delete(r);offline.delete(r);receive(r,data);if(!draw)tileClick()
 }catch(e){
  sending.delete(r);offline.add(r);
  if(rec===r){render(true);toast(netError(e))}
  refreshRoom(r)
 }
}
function startNetwork(){
 window.addEventListener('hashchange',()=>parseInvite(location.hash));
 window.addEventListener('online',()=>pollRooms(true));
 document.addEventListener('visibilitychange',()=>pollRooms(true));
 window.addEventListener('pageshow',()=>pollRooms(true));
 setInterval(pollRooms,1000);
 if(!parseInvite(location.hash))pollRooms(true)
}

function showVotes(){
 const box=$('#voteBox');
 if(!box||!s.end)return;
 const votes=rec.votes||[];
 function buttons(i){
  const flags=val=>'aria-pressed="'+(votes[i]===val)+'"'+(sending.has(rec)?' disabled':'');
  return '<div class="voteBtns">'+btn('yes:'+i,tr('Ano','Sí'),'yes',flags(true))+btn('no:'+i,tr('Ne','No'),'no',flags(false))+'</div>'
 }
 box.innerHTML=votesView(s.players,votes,tr,esc)+(network(rec)?buttons(rec.seat):
  s.players.map((p,i)=>'<div class="localVote"><span>'+esc(p.n)+'</span>'+buttons(i)+'</div>').join(''))+
  '<small>'+tr('Nová hra začne, až všichni řeknou ano.','La partida empieza cuando todos digan que sí.')+'</small>'
}
async function voteAgain(yes,i){
 const r=rec;
 if(!s.end||sending.has(r))return;
 if(s.mode==='local'){
  if(!r.votes)r.votes=Array(s.players.length).fill(null);
  r.votes[i]=yes;
  if(r.votes.every(v=>v===true)){
   r.votes=[];startGame(deal(s.players.map(p=>p.n),'local',s.title))
  }else{save();showVotes()}
  return
 }
 if(!network(r)||i!==r.seat)return;
 sending.add(r);showVotes();
 try{
  const data=await requestTurn('vote',r.s.id,r.key,{round:r.round||1,yes});
  sending.delete(r);offline.delete(r);receive(r,data)
 }catch(e){if(rec===r)toast(netError(e))}
 finally{sending.delete(r);if(rec===r&&r.s.end)showVotes()}
}
