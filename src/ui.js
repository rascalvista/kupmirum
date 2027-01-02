const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),notice=$('#notice');
let db={lang:navigator.language.startsWith('es')?'es':'cs',games:[],sound:true},persist=true;
try{let data=JSON.parse(localStorage.getItem('kmr-01'));if(data&&Array.isArray(data.games)){db=data;db.games=db.games.filter(r=>r.s?.mode==="net"?r.key&&r.s.players?.[r.seat]:valid(r.s)).map(r=>{if(r.d&&r.d.post!==r.s.post)delete r.d;migrate(r.s);if(r.d)r.d.post=null;return r})}}catch{persist=false}
const tr=(a,b)=>db.lang==='es'?b:a, esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let rec=null,s=null,d=null,sel=[],historySteps=[],zoom=false,timeout,botTimer,drag=null,soundCtx;
const icons={plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19L19 5',more:'M4 12h.2M12 12h.2M20 12h.2',menu:'M3 6h18M3 12h18M3 18h18',undo:'M9 5l-6 6 6 6M4 11h10q7 0 7 8',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',shrink:'M9 4v5H4M15 4v5h5M15 20v-5h5M4 15h5v5',on:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',off:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M16 15l6-6',hint:'M9 17h6M10 21h4M9 14C0 5 10 0 15 4q6 4 0 10',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',join:'M10 5h10v14H10M3 12h11M10 8l4 4-4 4',split:'M12 3v18M3 8h5v8H3ZM16 8h5v8h-5Z'};
function ic(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const btn=(a,txt,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+a+'" '+attrs+'>'+txt+'</button>';
const icon=(a,k,title)=>btn(a,ic(k),'icon','aria-label="'+title+'" title="'+title+'"');
function save(){
 try{localStorage.setItem('kmr-01',JSON.stringify(db));persist=true}catch{persist=false;toast(tr('Ukládání v tomto prohlížeči není dostupné.','Este navegador no permite guardar.'))}
}
function toast(txt){clearTimeout(timeout);notice.textContent=txt;timeout=setTimeout(()=>notice.textContent='',3200)}
function dialog(title,content){
 modal.innerHTML='<header class="line spread"><h2>'+title+'</h2>'+icon('close','close',tr('Zavřít','Cerrar'))+'</header>'+content;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
var replaySession;
function closeBox(){if(replaySession)replaySession.stop();replaySession=null;modal.close();modal.innerHTML=''}
function finishBtns(content){return '<div class="line end">'+content+'</div>'}
function help(){
 dialog(tr('Jak hrát','Cómo jugar'),tr(
 '<p>Vyhraje, kdo první vyloží všech 14 kamenů i všechny další, které si lízl.</p><h3>Řady a skupiny</h3><p>Poskládej alespoň tři po sobě jdoucí čísla stejné barvy (1 až 13), nebo tři až čtyři stejná čísla různých barev. Fialový žolík nahrazuje libovolný kámen.</p><h3>První vyložení</h3><p>Vylož ze svého stojánku aspoň 30 bodů najednou. Žolík se počítá za číslo, které zastupuje. Od příštího tahu můžeš rozpojovat i cizí řady. Musíš přidat aspoň jeden vlastní kámen a na stole nechat jen platné kombinace.</p><h3>Ovládání</h3><p>Klepnutím vyber kameny ve stojánku a klepni na stůl nebo na cílovou řadu. Kámen můžeš i přetáhnout. Mezi vlastními kameny měň pořadí tažením. Dlouhý stojánek posouvej do stran, pro přesun kamene začni tahem nahoru. Na stole klepni na kámen a zvol Rozdělit, pokud chceš tímto kamenem začít novou řadu. Dvojklepnutím na stůl přiblížíš detail. Při zvětšení posouvej stůl za volné místo.</p><h3>Konec tahu</h3><p>Potvrď vyložení, nebo si lízni jeden kámen. Když dojde zásoba a všichni po sobě pasují, vyhrává nejnižší součet v ruce. Žolík v ruce má 30 bodů.</p><h3>Online</h3><p>Založ partii a pošli odkaz všem spoluhráčům. Po připojení posledního hráče začíná zakladatel. Odeslat i Ližba předají tah automaticky. Hru můžeš zavřít. Vrať se ve stejném prohlížeči přes Moje partie. Po 90 dnech bez tahu přístup vyprší. Staré zprávy KMR1 otevřeš přes Připojit se.</p>',
 '<p>Gana quien se quede sin fichas. Empiezas con 14.</p><h3>Escaleras y grupos</h3><p>Forma una escalera de tres o más números consecutivos del mismo color (del 1 al 13), o junta tres o cuatro fichas del mismo número y distinto color. El comodín violeta sustituye a cualquier ficha.</p><h3>Primera jugada</h3><p>Baja al menos 30 puntos de tu mano en un turno. El comodín vale lo que representa. A partir del siguiente turno puedes reorganizar la mesa. Debes añadir al menos una ficha tuya y dejar todas las combinaciones válidas.</p><h3>Controles</h3><p>Toca las fichas del atril y después la mesa o un grupo. También puedes arrastrar fichas y reordenarlas en el atril. Si el atril está lleno, desliza en horizontal para desplazarte y hacia arriba para mover una ficha. Para dividir un grupo, toca la primera ficha de la nueva serie y pulsa Dividir. Toca dos veces la mesa para ampliar. Desliza desde un hueco para desplazarte.</p><h3>Fin del turno</h3><p>Confirma la jugada o roba una ficha. Si no quedan fichas y todos pasan seguidos, gana quien tenga menos puntos en la mano. Cada comodín vale 30.</p><h3>Online</h3><p>Crea una partida y comparte el enlace. Cuando estéis todos, empieza quien la creó. Enviar y Chupanza pasan el turno automáticamente. Puedes cerrar la partida y volver desde Mis partidas en el mismo navegador. Caduca tras 90 días sin jugar. Usa Unirme para mensajes KMR1 anteriores.</p>')+finishBtns(btn('close',tr('Rozumím','Entendido'),'primary')))
}
const mark='<span class="mark" aria-hidden="true"><b></b><b></b><b></b></span>';
function versionLabel(){
 return '<span class="version">'+tr('Verze ','Versión ')+'APP_VERSION</span>'
}
function menu(){
 mobileFx.clear();settle();
 clearTimeout(timeout);notice.textContent='';lastTap=null;
 clearTimeout(botTimer);closeBox();rec=s=d=null;sel=[];historySteps=[];zoom=false;
 document.documentElement.lang=db.lang;
 let games=db.games.map(({s:g,seat,ready},i)=>{
 let turn=g.t%g.players.length,me=g.mode==='local'||seat===turn,tag=g.mode==='net'&&!ready?tr('Čekáme na hráče','Esperando jugadores')+' · '+g.players.filter(p=>p.n).length+'/'+g.players.length:g.end?tr('Dohráno','Terminada'):me?tr('Na tahu · ','Turno de ')+esc(current(g).n):tr('Čekáš na tah · ','Esperando a ')+esc(current(g).n);
 return '<div class="match">'+btn('open:'+i,mark+'<span class="fill"><strong>'+esc(g.title)+'</strong><small class="'+(me&&!g.end?'red':'')+'">'+tag+'</small></span>','fill')+icon('options:'+i,'more',tr('Správa partie','Opciones'))+'</div>'
 }).join('');
 const start=(a,name,detail)=>'<div class="match">'+btn(a,mark+'<span class="fill"><strong>'+name+'</strong><small>'+detail+'</small></span>','fill')+'</div>';
 app.innerHTML='<div id="home"><div class="mast"><div class="line lang">'+btn('cs','CZ','','aria-pressed="'+(db.lang==='cs')+'"')+'<span>/</span>'+btn('es','ES','','aria-pressed="'+(db.lang==='es')+'"')+'</div>'+versionLabel()+icon('audio',db.sound?'on':'off',tr('Zvuk','Sonido'))+'</div><div class="hero"><div class="identity"><div class="print" aria-hidden="true"><b>1</b><b>2</b><b>3</b></div><h1 style="width:100%;line-height:0;margin-top:3cqw">LOGOMARK</h1></div><section class="hub"><h2 class="eyebrow">'+(games?tr('Moje partie','Mis partidas'):tr('Rychlý start','Partida rápida'))+'</h2>'+(games||start('quick',tr('Proti počítači','Contra la máquina'),tr('Nová partie se 14 kameny','Empieza con 14 fichas'))+start('demo',tr('Na jeden tah','En una jugada'),tr('Výzva · Vylož všech 14 kamenů','Reto · Juega las 14 fichas'))) +'<div class="actions">'+btn('new',ic('plus')+tr('Nová hra','Nueva partida'),'primary')+btn('join',tr('Připojit se','Unirme'))+'</div></section></div><div class="foot">'+btn('help',tr('Jak hrát','Cómo jugar'))+btn('tv','TV')+(games?btn('demo',tr('Výzva','Reto')):'')+'</div></div>';
 if(!persist)toast(tr('Hry se uloží jen do zavření stránky.','Las partidas se perderán al cerrar.'))
}
const player=i=>tr('Hráč ','Jugador ')+(i+1),you=()=>tr('Ty','Tú'),cpu=()=>tr('Počítač','Máquina');
function setup(){
 dialog(tr('Nová hra','Nueva partida'),'<form id="setup"><label>'+tr('Režim','Modo')+'<select id="mode"><option value="net">'+tr('Online · na dálku','Online · a distancia')+'</option><option value="local">'+tr('Na jednom zařízení','En un dispositivo')+'</option><option value="bot">'+tr('Proti počítači','Contra la máquina')+'</option></select></label><p id="detail"></p><label>'+tr('Název partie','Nombre de la partida')+'<input id="title" maxlength="32"></label><label id="countLabel">'+tr('Počet hráčů','Jugadores')+'<select id="count"><option>2</option><option>3</option><option>4</option></select></label><div id="names">'+seq(4).map(i=>'<label>'+player(i)+'<input autocomplete="off" id="p'+i+'" maxlength="16" placeholder="'+player(i)+'"></label>').join('')+'</div>'+finishBtns('<button class="primary">'+tr('Rozdat','Repartir')+'</button>')+'</form>');
 function toggle(){
  let mode=$('#mode').value,bot=mode==='bot';
  $('#countLabel').hidden=bot;
  $('#detail').textContent=mode==='net'?tr('Sdílej PIN nebo odkaz s celou partou. Tahy se pak přenášejí samy.','Comparte un PIN o enlace con el grupo. Los turnos se envían automáticamente.'):bot?tr('Začínáš ty.','Empiezas tú.'):tr('Po každém tahu si předejte zařízení.','Pasad el dispositivo al acabar el turno.');
  seq(4).forEach(i=>$('#p'+i).parentElement.hidden=i>=(bot||mode==='net'?1:Number($('#count').value)));
  $('#p0').parentElement.firstChild.textContent=mode==='net'?tr('Tvoje přezdívka','Tu apodo'):player(0);
  $('#setup button').textContent=mode==='net'?tr('Vytvořit pozvánku','Crear invitación'):tr('Rozdat','Repartir')
 }
 $('#mode').onchange=$('#count').onchange=toggle;toggle();
 $('#setup').onsubmit=e=>{
  e.preventDefault();let mode=$('#mode').value,names=mode==='bot'?[$('#p0').value.trim()||you(),cpu()]:seq(+$('#count').value).map(i=>$('#p'+i).value.trim()||player(i));
  if(mode==='net')return enter('create',{name:names[0],count:names.length,title:$('#title').value.trim()});
  if(new Set(names.map(x=>x.toLowerCase())).size!==names.length){$('#detail').textContent=tr('Každý potřebuje jiné jméno.','Usad nombres distintos.');return}
  startGame(deal(names,mode,$('#title').value.trim()||names.join(' × ').slice(0,55)))
 }
}
function startGame(g,seat=0){
 let r={s:g,seat};db.games.unshift(r);save();openGame(r,true)
}
function openGame(r,fresh=false,turn=null){
 const dealing=fresh&&!r.s.t&&(!network(r)||r.ready)&&!r.s.end&&(!r.d||rec!==r);
 closeBox();rec=r;s=r.s;zoom=false;historySteps=[];sel=[];d=r.d||draft(s);
 if(network(r)){
  if(!fresh)refreshRoom(r);
  if(!r.ready)return lobby(r);
 }
 if(s.end)return finishScene(turn);
 if(s.mode==='mail'&&s.t%s.players.length!==r.seat)return mail();
 if(s.mode==='local'&&!fresh)return curtain();
 if(!turn&&network(r)&&s.last?.length&&s.t&&!$('#game')){
  const seat=(s.t-1)%s.players.length;
  if(seat!==r.seat)turn={seat,ids:s.last}
 }
 render(false,{turn,replay:!!turn});
 if(dealing){
  playCue('mix');tileClick(.94,.74);
  if(motionOK()){
   const stones=Array.from(document.querySelectorAll('#rack .tile'));
   stones.forEach((stone,i)=>{
    const late=i===stones.length-1;
    stone.animate(late?[
     {transform:'translateY(-28%) rotate(18deg)',opacity:0},
     {transform:'rotate(12deg)',opacity:1,offset:.34},
     {transform:'rotate(12deg)',offset:.68},{transform:'rotate(-4deg)',offset:.88},{transform:'none'}
    ]:[{transform:'translateY(-25%) rotate(-7deg)',opacity:0},{transform:'none',opacity:1}],
    {duration:late?470:210,delay:late?580:i*35,fill:'backwards',easing:'ease-out'})
   })
  }
 }
 if(s.mode==='bot'&&s.t%2)botPlay()
}
function join(){
 dialog(tr('Připojit se','Unirme'),'<form id="pinForm"><label>PIN<input id="pinCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></label><label>'+tr('Tvoje přezdívka','Tu apodo')+'<input id="pinName" maxlength="16" required autocomplete="nickname"></label><p class="red" id="detail"></p>'+finishBtns('<button class="primary">'+tr('Připojit se','Unirme')+'</button>')+'</form><details id="byLink"><summary>'+tr('Mám odkaz nebo kód KMR1','Tengo un enlace o código KMR1')+'</summary><p>'+tr('Vlož odkaz z pozvánky nebo starý kód KMR1.','Pega el enlace de invitación o el código KMR1 anterior.')+'</p><textarea id="code" aria-label="KMR1" spellcheck="false" placeholder="https://…"></textarea><p class="red" id="bad"></p>'+finishBtns(btn('read',tr('Pokračovat','Continuar'),'primary'))+'</details>');
 $('#pinCode').onpaste=e=>{const digits=e.clipboardData.getData('text').replace(/\s/g,'');if(/^[0-9]{6}$/.test(digits)){e.preventDefault();e.target.value=digits}};
 $('#pinForm').onsubmit=e=>{e.preventDefault();enter('pinJoin',{pin:$('#pinCode').value,name:$('#pinName').value.trim()})}
}
function readTurn(){
 if(parseInvite($('#code').value))return;
 let g;
 try{g=decode($('#code').value)}catch{$('#bad').textContent=tr('Kód je neúplný nebo poškozený.','Código incompleto o dañado.');return}
 let old=db.games.find(r=>r.s.id===g.id),seat=g.t%g.players.length;
 if(old&&(old.s.t>=g.t||old.s.end||!g.end&&old.seat!==seat||!same(old.s.players.map(p=>p.n),g.players.map(p=>p.n)))){
 $('#bad').textContent=tr('Starší tah, duplicita nebo tah pro jiného hráče.','Turno antiguo, repetido o para otro jugador.');return}
 dialog(esc(g.title),'<p>'+(g.end?tr('Konečný výsledek','Resultado final'):tr('Hraješ jako ','Juegas como ')+esc(current(g).n))+'</p>'+finishBtns(btn('accept',tr('Otevřít','Abrir'),'primary')));
 $('[data-act=accept]').onclick=()=>{if(old){trackOpening(old,g);old.history=extendHistory(old.history,old.s,g);old.review=rememberPlay(old.s,g,old.review);old.s=g;delete old.d;save();openGame(old)}else startGame(g,seat)}
}
function mail(){
 settle();
 app.innerHTML='<section id="curtain"><p class="eyebrow">'+tr('Další hráč','Siguiente jugador')+'</p><h1>'+esc(current(s).n)+'</h1><p class="muted">'+tr('Pošli kód a počkej na svůj další tah.','Envía el código y espera tu turno.')+'</p>'+btn('share',tr('Předat tah','Enviar turno'),'primary')+btn('home','Menu')+'</section>';share()
}
function share(){
 let text='kupmirum · '+(s.end?tr('Výsledek','Resultado'):tr('Na tahu ','Turno de ')+current(s).n.replaceAll('KMR1.', 'KMR1 '))+'\n'+encode(s);
 dialog(s.end?tr('Poslat výsledek','Enviar resultado'):tr('Předat tah','Enviar turno'),'<p>'+(s.end?tr('Pošli výsledek ostatním hráčům.','Envía el resultado a los demás.'):tr('Příjemce vloží kód přes „Přijmout tah“.','El destinatario pega el código en «Recibir turno».'))+'</p><textarea readonly id="out" aria-label="KMR1"></textarea><small>'+tr('Kód obsahuje celou partii. Sdílej ho jen se spoluhráči.','El código contiene toda la partida. Compártelo solo con los jugadores.')+'</small><p id="copymsg"></p>'+finishBtns(btn('copy',tr('Kopírovat','Copiar'),'primary')+(navigator.share?btn('send',tr('Sdílet','Compartir'),'gold'):'')));
 $('#out').value=text;
 $('[data-act=copy]').onclick=async()=>{let msg=$('#copymsg');try{await navigator.clipboard.writeText(text);msg.textContent=tr('Zkopírováno.','Copiado.')}catch{$('#out').select();msg.textContent=tr('Zkopíruj označený text.','Copia el texto seleccionado.')}};
 if(navigator.share)$('[data-act=send]').onclick=()=>navigator.share({text}).catch(()=>{})
}
function curtain(){
 settle();
 app.innerHTML='<section id="curtain"><p class="eyebrow">'+tr('Předej zařízení','Pasa el dispositivo a')+'</p><h1>'+esc(current(s).n)+'</h1>'+btn('reveal',tr('Ukázat moje kameny','Ver mis fichas'),'primary')+btn('home','Menu')+'</section>'
}
function result(){
 mobileFx.clear();settle();
 const rank=s.players.slice().sort((a,b)=>points(a.h)-points(b.h));
 const winners=rank.filter(p=>points(p.h)===points(rank[0].h)),tie=winners.length>1;
 const mine=s.mode==='local'||winners.includes(s.players[rec.seat]);
 const win=mine&&!tie;
 const crown='<svg class="crown" viewBox="0 0 100 72" aria-hidden="true"><path fill="currentColor" d="M12 19L35 35 50 6 65 35 88 19 80 55H20ZM21 60H79V66H21Z"/><circle cx="50" cy="43" r="5" fill="#141414"/></svg>';
 const confetti=win?'<div class="confetti" aria-hidden="true">'+seq(36).map(i=>'<i class="c'+(i%4)+'" style="left:'+((i*37)%100)+'%;animation-delay:'+(i%9)*.055+'s;--drift:'+((i%7-3)*22)+'px"></i>').join('')+'</div>':'';
 let label=tie?tr('Remíza','Empate'):win?tr('Špička!','¡Puntita!'):tr('Vítěz','Ganador');
 let title=winners.map(p=>esc(p.n)).join(' · ');
 if(win&&s.mode==='bot'&&winners[0].n===you())title=tr('Vyhráváš!','¡Has ganado!');
 app.innerHTML='<section id="curtain" class="final">'+confetti+'<div class="podium">'+
  '<div class="salute">'+(tie?'':crown)+'<p class="eyebrow">'+label+'</p><h1>'+title+'</h1></div>'+
  '<div class="standings"><small>'+tr('Body v ruce','Puntos en la mano')+'</small>'+
  rank.map(p=>'<div class="score line spread '+(winners.includes(p)?'leader':'')+'"><b>'+esc(p.n)+'</b><strong>'+points(p.h)+'</strong></div>').join('')+
  (network(rec)||s.mode==='local'?'<div id="voteBox"></div>':'')+
  '<div class="line replay">'+reviewButton()+(network(rec)||s.mode==='local'?'':btn('again',tr('Odveta','Revancha'),'gold'))+(s.mode==='mail'?btn('share',tr('Výsledek','Resultado'),'soft'):'')+btn('home',tr('Menu','Menú'))+'</div></div></div></section>';
 showVotes();
 if(win)tipCelebration(tr)
}

const msg=k=>({
 locked:tr('Nejdřív vylož ze svého alespoň 30 bodů.','Primero baja 30 puntos de tu mano.'),
 invalid:tr('Oprav červeně označené řady.','Corrige los grupos marcados en rojo.'),
 empty:tr('Přidej svůj kámen nebo si lízni.','Añade una ficha tuya o roba.'),
 need:tr('Na první vyložení potřebuješ 30 bodů.','Necesitas 30 puntos para empezar.'),
 illegal:tr('Cizí kameny musí zůstat na stole.','Las fichas de la mesa deben quedarse en ella.'),
 busy:tr('Počítač přemýšlí…','La máquina está pensando…'),
 none:tr('Nenašel jsem jednoduchý tah. Zkus přeskládat stůl nebo si lízni.','No veo una jugada sencilla. Reorganiza la mesa o roba.')
})[k];
const busy=()=>network(rec)?waiting(rec)||sending.has(rec):s?.mode==='bot'&&s.t%2===1;
function tile(x,extra='',sample=false){
 let label=[tr('červená','rojo'),tr('modrá','azul'),tr('žlutá','amarillo'),tr('bílá','blanco'),tr('žolík','comodín')][suit(x)]+' '+(num(x)||'');
 return sample?'<span class="tile c'+suit(x)+'">'+'<span class="well">'+(num(x)||'JOKERMARK')+'</span>'+'</span>':'<button class="tile c'+suit(x)+' '+extra+(sel.includes(x)?' sel':'')+'" data-x="'+x+'" aria-pressed="'+sel.includes(x)+'" aria-label="'+label+'">'+'<span class="well">'+(num(x)||'JOKERMARK')+'</span>'+'</button>'
}
// Record screen coordinates before a reflow. Detached copies can cross
// both scrolling viewports without getting clipped by the rack or table.
let flights=new Map(),released=null,frameId=0;
function settle(){
 for(const f of flights.values())f.stop();
 flights.clear()
}
function positions(){
 let map=new Map();
 for(let node of document.querySelectorAll('#game [data-x]')){
  let key=node.dataset.x;
  map.set(key,flights.get(key)?.copy.getBoundingClientRect()||node.getBoundingClientRect())
 }
 return map
}
const motionOK=()=>typeof Element!=='undefined'&&Element.prototype.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function turnEffects(previous,next){
 if(!next?.last?.length||next.t<=previous.t)return null;
 const seat=(next.t-1)%next.players.length;
 return {seat,opening:!previous.players[seat].open&&next.players[seat].open,ids:next.last}
}
// Keep the notice for the first turn when this seat can rearrange the table.
function trackOpening(record,next){
 const old=record.s,n=next.players.length;
 if(next.t<old.t||next.end){delete record.unlockAt;return}
 const turns=record.unlockAt||{};
 next.players.forEach((p,i)=>{
  if(!p.open||turns[i]<next.t)delete turns[i];
  if(p.open&&!old.players[i].open){
   const opening=old.t+(i-old.t%n+n)%n;
   if(opening<next.t&&next.t<=opening+n)turns[i]=opening+n
  }
 });
 record.unlockAt=turns
}
function finishScene(turn){
 if(!turn||!$('#game')||!motionOK())return result();
 // The final board is public. Never render the next player's rack.
 render(false,{turn,final:true});
 const game=$('#game'),state=s;
 game.inert=true;
 const stones=Array.from(game.querySelectorAll('#mat [data-x]'));
 const last=game.querySelector('#mat [data-x="'+turn.ids.at(-1)+'"]');
 last?.scrollIntoView({block:'nearest',inline:'nearest'});
 const start=(s.mode==='local'||turn.seat===rec.seat)?120:900;
 setTimeout(()=>{
  if(!game.isConnected||s!==state)return;
  tileClick(.20,1.12);clatter(5,.49);
  last?.animate([{transform:'translateY(-28%) scale(1.24)'},{transform:'scale(1.08,.91)',offset:.64},{transform:'none'}],{duration:320,easing:'ease-in'});
  stones.forEach((stone,i)=>stone.animate([
   {transform:'none'},{transform:'translateY(-21%) rotate(-4deg)',offset:.43},{transform:'none'}
  ],{delay:310+640*i/stones.length,duration:320,easing:'ease-in-out'}))
 },start);
 setTimeout(()=>{if(game.isConnected&&s===state)result()},start+1310)
}
function gleam(turn,delay=0){
 if(!turn?.ids?.length||!motionOK())return;
 turn.ids.forEach((x,i)=>{
  const tile=$('#mat [data-x="'+x+'"]');
  if(!tile)return;
  tile.style.setProperty('--sweep',(delay+Math.min(i*65,330))+'ms');
  tile.classList.add('gleam');
  tile.addEventListener('animationend',e=>{if(e.animationName==='goldSweep')tile.classList.remove('gleam')})
 })
}
function animateLayout(before,fx={}){
 if((!before.size&&!fx.replay)||!motionOK())return;
 const table=$('#table').getBoundingClientRect(),rack=$('#rackScroll').getBoundingClientRect();
 const draw=$('[data-act=draw]').getBoundingClientRect(),opponent=(document.querySelectorAll('.player')[fx.turn?.seat]||$('.player:last-child')).getBoundingClientRect();
 let arrivals=0,plans=[];
 for(let node of document.querySelectorAll('#game [data-x]')){
  const key=node.dataset.x,to=node.getBoundingClientRect(),inHand=!!node.closest('#rack'),area=inHand?rack:table;
  if(to.right<=area.left||to.left>=area.right||to.bottom<=area.top||to.top>=area.bottom)continue;
  if(!before.size&&(inHand||!fx.turn?.ids.includes(+key)))continue;
  const from=before.get(key),src=from||(inHand?draw:opponent);
  let dx=src.left+src.width/2-to.left-to.width/2,dy=src.top+src.height/2-to.top-to.height/2;
  let scale=from?from.width/to.width:.58;
  const sort=fx.sort&&inHand,land=fx.drop?.includes(+key),side=fx.split?.get(+key);
  if(!sort&&!land&&!side&&Math.abs(dx)+Math.abs(dy)<1&&Math.abs(scale-1)<.01)continue;
  plans.push({key,node,to,dx,dy,scale,fresh:!from,sort,land,side})
 }
 for(const {key,node,to,dx,dy,scale,fresh,sort,land,side} of plans){
  let copy=node.cloneNode(true);
  copy.classList.remove('gleam');copy.removeAttribute('data-x');copy.setAttribute('aria-hidden','true');copy.tabIndex=-1;
  copy.style.cssText='position:fixed;pointer-events:none;z-index:8;--s:'+to.width+'px;left:'+to.left+'px;top:'+to.top+'px';
  document.body.append(copy);node.style.opacity='0';
  const frames=[
   {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:fresh?0:1},
  ];
  if(sort)frames.push({transform:'translate('+dx*.58+'px,'+(dy*.58-6)+'px) rotate(-8deg)',offset:.38});
  if(side)frames.push({transform:'translateX('+side*9+'%)',offset:.72});
  if(land||fresh)frames.push({transform:'translateY(3%) scale(1.035,.95)',offset:.75},{transform:'translateY(-4%)',offset:.87});
  frames.push({transform:'none',opacity:1});
  const animation=copy.animate(frames,{duration:sort?365:fresh?510:Math.min(460,245+Math.hypot(dx,dy)*.34),
   delay:sort?Math.min(330,arrivals++*26):fresh?Math.min(360,arrivals++*70):0,
   easing:land||fresh||sort?'ease-in-out':'cubic-bezier(.22,.68,.22,1)',fill:'both'});
  function stop(){
   if(flights.get(key)?.copy!==copy)return;
   flights.delete(key);node.style.opacity='';copy.remove();animation.cancel()
  }
  flights.set(key,{copy,stop});animation.onfinish=stop
 }
}
function beginMotion(fx={}){
 const before=positions(),id=++frameId;
 settle();
 if(released)for(let [key,r] of released)before.set(key,r);
 released=null;
 queueMicrotask(()=>{if(id===frameId&&$('#game'))animateLayout(before,fx)})
}
const drawEmblem='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="12" height="17" rx="2.5" transform="rotate(-16 9 12)"/><rect x="9" y="3" width="12" height="17" rx="2.5" fill="#163832" transform="rotate(9 15 11)"/><path fill="currentColor" stroke="none" d="M15 6Q15.6 10.8 19 11.5Q15.6 12 15 17Q14.4 12 11 11.5Q14.4 10.8 15 6"/></svg>';
const tongue=replayTongue;
function drawButton(){
 return s.bag.length?btn('draw',drawEmblem+tr('Ližba','Chupanza')+tongue,'drawAction'):btn('draw',tr('Pas','Paso'))
}
function ownSeat(){
 return s.mode==='local'?s.t%s.players.length:s.mode==='bot'?0:rec.seat
}
function playerStrip(){
 const mine=ownSeat();
 return s.players.map((p,i)=>{
  const own=i===mine,active=p===current(s);
  const count=own?'<strong>'+(active?d.h.length:p.h.length)+'</strong>':'';
  const opened=p.open?'<span class="opened" aria-label="'+tr('Vyloženo','Apertura hecha')+'">✓</span>':'';
  const content=opened+'<b>'+esc(p.n)+'</b>'+count,cls='player '+(active?'active':'');
  if(!own&&!s.end&&s.mode!=='mail'&&db.effects!==false)
   return '<button class="'+cls+'" data-act="react:'+i+'" aria-label="'+tr('Reakce pro ','Reacción para ')+esc(p.n)+'">'+content+'</button>';
  return '<div class="'+cls+'">'+content+'</div>'
 }).join('')
}
function turnNotice(delay=0){
 if(s?.end)return;
 playCue('turn',delay);
 const badge=$('#turnBadge');
 if(badge&&motionOK())badge.classList.add('peek')
}
function turnStatus(){
 const mine=s.players[ownSeat()],active=mine===current(s),sendingNow=sending.has(rec);
 const label=sendingNow?tr('Odesílám…','Enviando…'):active?tr('Jsi na tahu','Tu turno'):tr('Hraje ','Turno de ')+current(s).n;
 const opened=mine.open;
 const firstUnlocked=active&&rec.unlockAt?.[ownSeat()]===s.t;
 const right=!opened?tr('Nevyloženo · potřebuješ 30+','Sin abrir · necesitas 30+'):
  firstUnlocked?tr('✓ Vyloženo · stůl odemčen','✓ Ya abriste · mesa libre'):'';
 return {label,right,opened,mine:active&&!sendingNow}
}
function render(keep=false,fx={}){
 beginMotion(fx);
 closeBox();let old=$('#table'),left=keep&&old?old.scrollLeft:0,top=keep&&old?old.scrollTop:0,rx=keep&&$('#rackScroll')?$('#rackScroll').scrollLeft:0;
 const me=current(s),bot=busy(),hand=fx.final?[]:waiting(rec)?s.players[rec.seat].h:(bot&&!network(rec)?s.players[0].h:d.h);
 const heads=playerStrip(),state=turnStatus();
 let by=tr('Seřadit podle barvy','Por color'),bn=tr('Seřadit podle čísla','Por número');
 app.innerHTML='<section id="game"><nav data-title="'+esc(s.title)+'">'+icon('tools','menu','Menu')+'<div id="players">'+heads+'</div>'+(s.demo?icon('hint','hint',tr('Nápověda','Pista')):'')+icon('zoom',zoom?'shrink':'expand',tr('Změnit přiblížení','Cambiar zoom'))+'</nav><div id="turnStrip" role="status"><b id="turnBadge" class="'+(state.mine?'mine':'')+'"><i aria-hidden="true"></i><span>'+esc(state.label)+'</span></b>'+(state.right?'<span class="'+(state.opened?'unlocked':'')+'">'+state.right+'</span>':'')+'</div><div id="stage"><div id="table"><div id="mat"></div></div><div id="bar"><span id="info"></span><span id="context" class="line"></span>'+'<span class="line" title="'+tr('Zbývá v zásobě','Reserva')+'"><svg width="17" height="19" viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="6" width="10" height="12" rx="1"/><path d="M5 3h10v12M8 1h9v12"/></svg>'+s.bag.length+'</span></div></div><footer id="controls"><div class="tools">'+btn('color','123','sort','title="'+by+'" aria-label="'+by+'"')+btn('number','111','sort','title="'+bn+'" aria-label="'+bn+'"')+'</div><div id="rackScroll"><div id="rack">'+hand.map(x=>tile(x)).join('')+'</div></div><div class="tools">'+icon('undo','undo',tr('Zpět','Deshacer'))+drawButton()+btn('play',(s.mode==='mail'||network(rec))?tr('Odeslat','Enviar'):tr('Hotovo','Listo'),'gold')+'</div></footer></section>';
 if(bot)document.querySelectorAll('#controls button,[data-act=hint]').forEach(x=>x.disabled=true);
 $('[data-act=undo]').disabled=bot||!historySteps.length;
 layout();statusLine();$('#table').scrollTo(left,top);$('#rackScroll').scrollLeft=rx;
 if(fx.final)$('#game').classList.add('finishing');
 if(fx.undo)$('[data-act=undo] svg').classList.add('rewind');
 if(fx.hint)$('[data-act=hint] svg')?.classList.add('bulb');
 gleam(fx.turn,s.mode==='local'||fx.turn?.seat===rec.seat?0:680);
 idleRack();
 if(!s.end)wakeJokers()
}
let idleTimer,lastNudge;
function nudgeRack(rack){
 if(s.end||busy()||!same(d.board,s.board))return;
 const advice=suggest(s,d);
 if(!advice)return;
 const view=$('#rackScroll').getBoundingClientRect();
 const tiles=Array.from(rack.children).filter(el=>{
  const id=Number(el.dataset.x);
  if(!d.h.includes(id)||advice.h.includes(id))return false;
  const r=el.getBoundingClientRect();
  return r.left>=view.left&&r.right<=view.right
 });
 if(!tiles.length)return;
 const choices=tiles.length>1?tiles.filter(el=>el.dataset.x!==lastNudge):tiles;
 const stone=choices[Math.floor(Math.random()*choices.length)];
 lastNudge=stone.dataset.x;
 stone.animate([
  {transform:'none'},{transform:'translateY(3%) rotate(9deg)',offset:.53},
  {transform:'translateY(3%) rotate(9deg)',offset:.76},{transform:'rotate(-3deg)',offset:.9},{transform:'none'}
 ],{duration:1550,easing:'ease-in-out'})
}
function idleRack(){
 clearTimeout(idleTimer);
 if(!motionOK()||!$('#game'))return;
 idleTimer=setTimeout(()=>{
  const rack=$('#rack');
  if(!rack)return;
  if(!document.hidden&&!drag&&!modal.open&&!sel.length&&rack.childElementCount)nudgeRack(rack);
  idleRack()
 },19000)
}
function layout(){
 if(!$('#game'))return;
 const view=$('#table'),mat=$('#mat'),rack=$('#rack'),scroll=$('#rackScroll'),foot=$('#controls'),small=matchMedia('(orientation:portrait),(max-width:640px)').matches;
 let available=foot.clientWidth-parseFloat(getComputedStyle(foot).paddingLeft)*2-12;
 if(!small)available-=Array.from(document.querySelectorAll('.tools')).reduce((n,e)=>n+e.offsetWidth,0)+2*parseFloat(getComputedStyle(foot).gap);
 const css=getComputedStyle(mat),heightRatio=parseFloat(css.getPropertyValue('--tile-height')),rowGap=parseFloat(css.getPropertyValue('--row-gap'));
 const cols=Math.max(7,Math.ceil(rack.childElementCount/2));
 let size=Math.max(29,Math.min(61,Math.floor(innerHeight*(small?.15:.23)/(2*heightRatio+.08)),Math.floor(available/(Math.min(10,cols)*1.08))));
 rack.style='--cols:'+cols+';--s:'+size+'px';scroll.style.maxWidth=available+8+'px';
 scroll.classList.toggle('long',scroll.scrollWidth>scroll.clientWidth+1);
 const W=view.clientWidth-2*parseFloat(getComputedStyle(mat).paddingLeft)-3,H=view.clientHeight-19;
 let b=d.board;
 if(!b.length){
 if(waiting(rec)||sending.has(rec)){
 mat.innerHTML='<div id="blank"><strong>'+(sending.has(rec)?tr('Odesílám…','Enviando…'):tr('Na tahu · ','Turno de ')+esc(current(s).n))+'</strong><span>'+(sending.has(rec)?'':tr('Můžeš hru zavřít. Po návratu se tah načte automaticky.','Puedes cerrar la partida. Al volver se cargará el turno.'))+'</span></div>';return
 }
 mat.style='--s:40px';mat.innerHTML='<div id="blank"><div class="group">'+[9,10,11].map(x=>tile(x,'',true)).join('')+'</div><strong>'+tr('První vyložení · 30 bodů','Primera jugada · 30 puntos')+'</strong><span>'+tr('Vyber kameny dole a klepni sem.','Elige fichas del atril y toca aquí.')+'</span></div>';return
 }
 let rows,tw;
 function pack(w,limit){
  let a=[],len=0,y=[];
  for(let i=0;i<=b.length;i++){
   let n=b[i]?.length||1,l=n*w+(n-1)*.06*w;
   if(y.length&&len+.62*w+l>limit){a.push(y);y=[];len=0}
   if(y.length)len+=.62*w;
   len+=l;y.push(i)
  }
  a.push(y);return a
 }
 const min=22;
 for(tw=66;tw>=min;tw--){
  rows=pack(tw,W);
  if((rows.length*heightRatio+(rows.length-1)*rowGap)*tw<=H&&b.every(g=>(g.length*1.06-.06)*tw<=W))break
 }
 tw=Math.max(min,tw);if(zoom)tw=Math.round(tw*1.85);
 rows=pack(tw,W*(zoom?1.85:1));
 mat.style='--s:'+tw+'px';
 let before=s.board.flat();
 function pile(i){
  if(i===b.length)return btn('drop','+','slot','aria-label="'+tr('Nová řada','Nuevo grupo')+'"');
  let locked=!current(s).open&&i<s.board.length;
  return '<div class="group '+(locked?'locked ':'')+(!meld(b[i])?'invalid':'')+'" data-g="'+i+'">'+b[i].map(x=>tile(x,!before.includes(x)?'mine':s.last.includes(x)?'last':'')).join('')+'</div>'
 }
 mat.innerHTML=rows.map(row=>'<div class="row">'+row.map(pile).join('')+'</div>').join('')
}
function statusLine(){
 let txt='',context='',open=current(s).open,i=d.board.findIndex(a=>a.includes(sel[0]));
 if(sending.has(rec))txt=tr('Odesílám…','Enviando…');
 else if(offline.has(rec))txt=tr('Bez spojení · zkouším znovu','Sin conexión · reintentando');
 else if(waiting(rec))txt=tr('Čekáš na soupeře','Esperando al rival');
 else if(busy())txt=msg('busy');
 else if(sel.length){
  txt=tr('Vybráno · ','Elegidas · ')+sel.length;
  if(i>=0&&d.board[i].indexOf(sel[0])>0)context+=btn('split',ic('split')+tr('Rozdělit','Dividir'),'accent');
  context+=btn('drop',ic('plus')+tr('Řada','Grupo'),'accent');
 }else if(d.board.some(a=>!meld(a)))txt=tr('Neplatná řada','Grupo no válido');
 else if(!open)txt=tr('Vyloženo ','En mesa ')+sum(d.board.slice(s.board.length).map(meld))+' / 30';
 else if(d.h.length<current(s).h.length)txt=tr('Vyloženo · ','Jugadas · ')+(current(s).h.length-d.h.length);
 else txt=tr('Přidej kámen nebo lízni.','Añade una ficha o roba.');
 $('#info').textContent=txt;
 if(s.mode==='bot'&&busy())$('#info').innerHTML=msg('busy').replace('…','<span class="thinking"><i>.</i><i>.</i><i>.</i></span>');
 $('#context').innerHTML=context||reviewButton();
 let error=busy()||check(s,d);
 $('[data-act=play]').style.opacity=error?'.56':'1';
 document.querySelectorAll('[data-x]').forEach(e=>{let chosen=sel.includes(+e.dataset.x);e.classList.toggle('sel',chosen);e.setAttribute('aria-pressed',chosen)})
}
function persistDraft(){
 rec.d=d;save()
}
function apply(next,fx={}){
 if(same(d,next)){sel=[];statusLine();return}
 historySteps.push(d);if(historySteps.length>80)historySteps.shift();
 d=next;sel=[];
 if(fx.sort){playCue('slide',0,.76);clatter(5,.25)}
 else if(fx.split){playCue('slide',0,.9,1.15);clatter(2,.24)}
 else clatter(fx.drop?.length||1,.18);
 persistDraft();render(true,fx)
}
function choose(x){
 let onTable=!d.h.includes(x);
 if(sel.includes(x)){sel=sel.filter(y=>y!==x);statusLine();return}
 if(onTable&&!current(s).open&&s.board.flat().includes(x))return toast(msg('locked'));
 if(sel.length&&(onTable||!d.h.includes(sel[0]))){move(sel,onTable?'board':'rack',x);return}
 sel.push(x);tileClick(0,.4);statusLine()
}
function propose(xs,where,target=null,right=true,dragged=false){
 if(!xs.length)return toast(tr('Nejdřív vyber kámen.','Primero elige una ficha.'));
 if(xs.includes(target))return null;
 let a=copy(d),src=s.board.flat(),locked=!current(s).open;
 if(locked&&(xs.some(x=>src.includes(x))||src.includes(target)))return 'locked';
 if(where==='rack'&&xs.some(x=>src.includes(x)))return 'illegal';
 let dest=a.board.find(g=>g.includes(target));
 a.h=a.h.filter(x=>!xs.includes(x));
 for(let g of a.board)for(let x of xs)if(g.includes(x))g.splice(g.indexOf(x),1);
 a.board=a.board.filter(g=>g.length);
 if(where==='rack'){
  let idx=target===null?a.h.length:a.h.indexOf(target)+(right?1:0);
  a.h.splice(idx,0,...xs)
 }else if(dest){
  let at=dest.indexOf(target)+(right?1:0),options=[dest.slice(0,at).concat(xs,dest.slice(at)),[...dest,...xs],[...xs,...dest],ordered([...dest,...xs])];
  let out=options.find(meld)||(dragged?options[0]:options[1]);
  dest.splice(0,dest.length,...out)
 }else a.board.push(ordered(xs));
 return a
}
function move(...args){
 let a=propose(...args);
 if(!a)return;
 if(typeof a==='string')return toast(msg(a));
 const xs=args[0];
 apply(a,{drop:xs});
 let node=$('[data-x="'+xs[0]+'"]');if(node)node.scrollIntoView({block:'nearest',inline:'nearest'})
}
function split(){
 let a=copy(d),i=a.board.findIndex(g=>g.includes(sel[0]));if(i<0)return;
 let cut=a.board[i].indexOf(sel[0]);if(cut<1)return;
 a.board.splice(i+1,0,a.board[i].splice(cut));
 const split=new Map(a.board[i].map(x=>[x,-1]));
 a.board[i+1].forEach(x=>split.set(x,1));
 apply(a,{split})
}
function reset(){apply(draft(s))}
function hint(){
 if(!s.demo)return;
 if(!same(d.board,s.board)){toast(tr('Nejdřív vrať rozehraný tah v menu.','Primero restablece el turno en el menú.'));return}
 let advice=suggest(s,d);if(!advice)return toast(msg('none'));
 apply(advice,{hint:true});toast(tr('Návrh můžeš upravit nebo vrátit.','Puedes cambiar o deshacer la sugerencia.'))
}
function lickAndDraw(){
 if(!s.bag.length||!same(d.board,s.board))return commit(true);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){playCue('lick',0,.83);return commit(true)}
 const game=$('#game'),button=$('.drawAction'),turn=s;
 if(!button||game.inert)return;
 game.inert=true;
 button.classList.add('licking');playCue('lick',.09,1,.87);
 setTimeout(()=>{
  game.inert=false;
  button.classList.remove('licking');
  if(game.isConnected&&s===turn&&!busy())commit(true)
 },620)
}
function commit(draw){
 if(!draw){let err=check(s,d);if(err)return toast(msg(err))}
 if(draw&&!same(d.board,s.board)){
  dialog(tr('Vrátit vyložení?','¿Deshacer la jugada?'),'<p>'+tr('Všechny změny tahu se vrátí a tah skončí.','Se desharán los cambios y terminará tu turno.')+'</p>'+finishBtns(btn('close',tr('Zrušit','Cancelar'))+btn('discard',s.bag.length?tr('Vrátit a líznout','Deshacer y robar'):tr('Vrátit a pasovat','Deshacer y pasar'),'primary')));return
 }
 if(network(rec))return sendTurn(draw);
 const drawn=draw?s.bag[s.bag.length-1]:undefined;
 if(!draw&&!s.end)tileClick();
 advance(finish(s,d,draw));
 if(drawn!==undefined)showDraw(drawn)
}
function showDraw(x){
 const manual=s.mode==='local'||s.mode==='mail';
 tileClick(.36,.88);
 const title=tr('Ližba','Chupanza');
 const content='<p class="eyebrow">'+drawEmblem+title+'</p>'+
  '<span class="drawStage"><span class="drawFlip'+(suit(x)===4?' acrobat':'')+'">'+
  '<span class="drawBack" aria-hidden="true"><svg viewBox="0 0 60 90" fill="none" stroke="currentColor"><path d="M30 4 56 45 30 86 4 45Z M30 12 51 45 30 78 9 45Z"/><circle cx="30" cy="45" r="15"/><path fill="currentColor" d="M30 24Q31 43 43 45Q31 47 30 66Q29 47 17 45Q29 43 30 24Z"/></svg></span>'+
  tile(x,'',true)+'</span></span>';
 if(s.mode==='mail'){
  // Keep the existing share dialog and show the tile above the code.
  modal.insertAdjacentHTML('afterbegin','<div class="drawPreview">'+content+'</div>');
  modal.scrollTop=0;return
 }
 modal.innerHTML='<div class="drawPreview">'+content+btn('close',manual?tr('Skrýt kámen','Ocultar ficha'):tr('Pokračovat','Continuar'),'primary')+'</div>';

 modal.showModal();
 const preview=modal.firstElementChild;
 if(!manual)setTimeout(()=>{if(modal.firstElementChild===preview)closeBox()},2400)

}
function advance(next){
 clearTimeout(timeout);notice.textContent='';lastTap=null;
 if(!valid(next))throw Error('invalid state');
 const turn=turnEffects(s,next);
 trackOpening(rec,next);
 rec.history=extendHistory(rec.history,s,next);
 rec.review=rememberPlay(s,next,rec.review);
 closeBox();s=next;rec.s=s;delete rec.d;save();sel=[];historySteps=[];d=draft(s);
 if(s.end)return finishScene(turn);
 if(s.mode==='local'||s.mode==='mail'){
  const pass=()=>{if(s.mode==='local'){curtain();playCue('turn',.12)}else mail()};
  if(!turn?.ids?.length||!motionOK())return pass();
  const game=$('#game'),state=s;
  game.inert=true;gleam(turn);
  return setTimeout(()=>{if(game.isConnected&&s===state)pass()},850)
 }
 render(false,{turn});if(busy())botPlay()
}
function botPlay(){
 clearTimeout(botTimer);
 botTimer=setTimeout(()=>{
  if(!busy())return;
  if(modal.open){botPlay();return}
  let next=suggest(s,d),n=next?d.h.length-next.h.length:0,pass=!s.bag.length;
  advance(finish(s,next||d,!next));
  if(!s.end)turnNotice(next ? .78 : .48);
  if(!s.end&&next)clatter(n,.37);
  if(!s.end&&!next&&!pass)opponentDraw(1);
  if(!s.end)toast(next?tr('Počítač vyložil ','La máquina ha jugado ')+n:pass?tr('Počítač pasoval.','La máquina ha pasado.'):tr('Počítač si lízl.','La máquina ha robado.'))
 },750)
}
function opponentDraw(seat){
 playCue('lick',.06,.53,1.15);
 if(!motionOK())return;
 const label=document.querySelectorAll('.player')[seat];
 if(!label)return;
 const face=document.createElement('span');
 face.className='raspberry';face.setAttribute('aria-hidden','true');
 face.innerHTML=tongue;label.append(face);
 setTimeout(()=>face.remove(),900)
}
function magnify(cx,cy){
 let table=$('#table'),r=table.getBoundingClientRect(),x=(cx??(r.x+r.width/2))-r.x,y=(cy??(r.y+r.height/2))-r.y;
 let fx=(table.scrollLeft+x)/table.scrollWidth,fy=(table.scrollTop+y)/table.scrollHeight;
 zoom=!zoom;render(true);table=$('#table');table.scrollTo(fx*table.scrollWidth-x,fy*table.scrollHeight-y)
}
function toolsMenu(){
 dialog(esc(s.title),versionLabel()+'<p>'+tr('Tah ','Turno ')+(s.t+1)+' · '+esc(current(s).n)+'</p><div style="display:grid;gap:8px">'+btn('home',tr('Uložit a do menu','Guardar y salir'),'primary')+btn('reset',tr('Vrátit celý tah','Restablecer turno'),'soft')+btn('help',tr('Jak hrát','Cómo jugar'),'soft')+btn('language',db.lang==='cs'?'Español':'Česky','soft')+btn('audio',ic(db.sound?'on':'off')+tr('Zvuk','Sonido'),'soft')+btn('effects',tr('Reakce · ','Reacciones · ')+(db.effects===false?tr('vypnuté','desactivadas'):tr('zapnuté','activadas')),'soft')+'</div>')
}
function reviewLabel(){return tr('Cos udělal?','¿Qué hiciste?')}
function reviewButton(){
 return rec.history?.length||rec.review||s.t&&s.last.length?btn('review','↶ '+reviewLabel()):''
}
function showReview(){
 const frames=roundFrames(rec.history,s,ownSeat(),rec.review);
 if(!frames.length)return;
 dialog(reviewLabel(),replayShell());
 replaySession=startReplay(modal,frames,s,tr,esc,false)
}
function act(a){
 let [key,id]=a.split(':');
 if($('#game')?.inert)return;
 if(busy()&&['drop','draw','undo','play','hint','color','number','reset'].includes(key))return;
 switch(key){
  case 'cs':case 'es':db.lang=a;save();menu();break;
  case 'language':db.lang=tr('es','cs');document.documentElement.lang=db.lang;save();render(true);break;
  case 'effects':db.effects=db.effects===false;save();mobileFx.clear();render(true);toolsMenu();break;
  case 'preview':previewEffect(id);break;
  case 'react':reactionMenu(Number(id));break;
  case 'fx':sendReaction(Number(id),a.split(':')[2]);break;
  case 'audio':toggleAudio();if($('#game'))toolsMenu();else menu();break;
  case 'help':help();break;
  case 'review':showReview();break;

  case 'close':closeBox();break;
  case 'home':menu();break;
  case 'tools':toolsMenu();break;
  case 'quick':startGame(deal([you(),cpu()],'bot',tr('Proti počítači','Contra la máquina')));break;
  case 'demo':startGame(practice(tr('Na jeden tah','En una jugada'),you(),cpu()));break;
  case 'tv':location.href='./tv/';break;
  case 'new':setup();break;
  case 'copyLink':copyInvite();break;
  case 'invite':navigator.share({url:invitation(rec)}).catch(e=>{if(e.name!=='AbortError')copyInvite()});break;
  case 'join':join();break;
  case 'read':readTurn();break;
  case 'open':openGame(db.games[id]);break;
  case 'options':dialog(esc(db.games[id].s.title),'<p>'+esc(db.games[id].s.players.map(p=>p.n).join(' · '))+'</p>'+finishBtns(btn('remove:'+id,tr('Smazat partii','Borrar partida'),'red')+btn('open:'+id,tr('Pokračovat','Continuar'),'primary')));break;
  case 'remove':if(network(db.games[id])&&!db.games[id].s.end){dialog(tr('Opustit partii?','¿Salir de la partida?'),'<p>'+tr('Tím ztratíš přístup a ostatní nebudou moci dohrát.','Perderás el acceso y los demás no podrán terminar.')+'</p>'+finishBtns(btn('close',tr('Zrušit','Cancelar'))+btn('delete:'+id,tr('Opustit','Salir'),'red')));break}dialog(tr('Smazat partii?','¿Borrar la partida?'),'<p>'+esc(db.games[id].s.title)+'</p>'+finishBtns(btn('close',tr('Zrušit','Cancelar'))+btn('delete:'+id,tr('Smazat','Borrar'),'soft red')));break;
  case 'delete':if(network(db.games[id]))localStorage.removeItem('kmr-seat-'+db.games[id].s.id);db.games.splice(Number(id),1);save();menu();break;
  case 'reveal':render(false,s.last?.length?{replay:true,turn:{seat:(s.t-1)%s.players.length,ids:s.last}}:{});break;
  case 'share':share();break;
  case 'yes':case 'no':voteAgain(key==='yes',Number(id));break;
  case 'again':if(rec.winTest){startWinTest();break}if(network(rec)){let count=s.players.length,name=s.players[rec.seat].n;setup();$('#count').value=count;$('#p0').value=name;$('#title').value=s.title;break}startGame(s.demo?practice(s.title,you(),cpu()):deal(s.players.map(p=>p.n),s.mode,s.title));break;
  case 'hint':hint();break;
  case 'drop':move(sel,'new');break;
  case 'split':split();break;

  case 'reset':closeBox();reset();break;
  case 'undo':if(historySteps.length){playCue('slide',0,.7,1.32);d=historySteps.pop();sel=[];persistDraft();render(true,{undo:true})}break;
  case 'zoom':magnify();break;
  case 'number':case 'color':{
   let next=copy(d);
   next.h.sort((x,y)=>a==='color'?suit(x)-suit(y)||cost(x)-cost(y):cost(x)-cost(y)||suit(x)-suit(y));
   apply(next,{sort:true});$('[data-act='+a+']').classList.add('sorted');break
  }
  case 'play':commit(false);break;
  case 'draw':lickAndDraw();break;
  case 'discard':closeBox();d=draft(s);lickAndDraw();break
 }
}
document.addEventListener('click',e=>{
 let button=e.target.closest('[data-act]');
 if(button)return act(button.dataset.act);
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox();return}
 if(!$('#game')||busy()||modal.open)return;
 let tileEl=e.target.closest('[data-x]');
 if(tileEl&&e.detail===0)choose(+tileEl.dataset.x)
});
let lastTap=null;
function clearDrop(){
 document.querySelectorAll('.before,.after,.over,.blocked,.makeLeft,.makeRight').forEach(el=>el.classList.remove('before','after','over','blocked','makeLeft','makeRight'))
}
function cancelDrag(){
 $('#ghost')?.remove();clearDrop();document.body.classList.remove('carrying');
 document.querySelectorAll('.lifted').forEach(el=>el.classList.remove('lifted'));drag=null
}
// Touch lifts the tile clear of the finger. Read the actual transformed
// rectangle, including any CSS rotation or scaling, for BOTH hit tests.
function ghostCenter(ghost){
 const r=ghost.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+r.height/2}
}
function destination(x,y){
 clearDrop();
 let el=document.elementFromPoint(x,y),rack=el?.closest('#rackScroll'),table=el?.closest('#table');
 if(!rack&&!table)return null;
 let t=el.closest('[data-x]');
 if(!t&&!el.closest('.slot')){
  let best=Infinity;
  for(let n of (rack||table).querySelectorAll('[data-x]')){
   let r=n.getBoundingClientRect(),dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom);
   if(dy<=r.height*.12&&dx<=Math.min(21,r.width*.45)&&dx+dy<best){best=dx+dy;t=n}
  }
 }
 let rect=t?.getBoundingClientRect();
 return {where:rack?'rack':t?'board':'new',target:t?+t.dataset.x:null,right:t?x>rect.x+rect.width/2:true,node:t||(rack?$('#rack'):$('.slot')||$('#blank'))}
}
function previewDrop(xs,hit){
 if(!hit)return;
 let a=propose(xs,hit.where,hit.target,hit.right,true);
 if(!a)return;
 if(typeof a==='string'){hit.node?.classList.add('blocked');return}
 if(hit.where==='new'){hit.node?.classList.add('over');return}
 let group=hit.where==='rack'?a.h:a.board.find(g=>g.includes(xs[0]));
 let i=group.findIndex(x=>xs.includes(x));
 let next=group.slice(i+1).find(x=>!xs.includes(x)),prev=group[i-1];
 let anchor=next??prev;
 if(anchor==null)return;
 const node=$('[data-x="'+anchor+'"]');
 node.classList.add(next!=null?'before':'after');
 const other=next!=null?node.previousElementSibling:node.nextElementSibling;
 if(other&&!other.classList.contains('lifted')&&other.offsetTop===node.offsetTop){
  node.classList.add(next!=null?'makeRight':'makeLeft');
  other.classList.add(next!=null?'makeLeft':'makeRight')
 }
}
app.addEventListener('pointerdown',e=>{
 idleRack();
 for(const tile of document.querySelectorAll('#rack .tile'))tile.getAnimations?.().filter(a=>!a.animationName).forEach(a=>a.cancel());
 if(!e.isPrimary||e.button!==0||!$('#game')||busy()||modal.open)return;
 let el=e.target.closest('[data-x]'),table=e.target.closest('#table');
 if(!el&&(!table||e.target.closest('[data-act]')))return;
 settle();cancelDrag();drag={id:e.pointerId,x:e.clientX,y:e.clientY,tile:el?+el.dataset.x:null,table:!!table,time:Date.now(),moving:false};
 if(el){drag.touch=e.pointerType==='touch';drag.width=el.offsetWidth;drag.scroll=el.closest('#rackScroll.long');drag.start=drag.scroll?.scrollLeft;app.setPointerCapture(e.pointerId)}
});
app.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let a=drag;
 if(!a.moving&&Math.hypot(e.clientX-a.x,e.clientY-a.y)>(a.touch?7:4)){
  a.moving=true;lastTap=null;
  if(a.touch&&a.scroll&&Math.abs(e.clientX-a.x)>Math.abs(e.clientY-a.y)*1.5){a.pan=true}
  if(a.tile===null)return;
  a.xs=sel.includes(a.tile)?sel.slice():[a.tile];
  if(a.pan)return;
  playCue('slide',0,.58,1.38);
  let ghost=document.createElement('div');ghost.id='ghost';ghost.style.setProperty('--s',Math.max(38,Math.min(74,a.width))+'px');
  if(!a.touch)ghost.style.transform='translate(-50%,-50%) rotate(-4deg)';
  document.body.classList.add('carrying');
  a.xs.forEach(id=>$('[data-x="'+id+'"]').classList.add('lifted'));ghost.innerHTML=a.xs.slice(0,4).map(x=>tile(x,'',true)).join('');document.body.append(ghost)
 }
 if(!a.moving||a.tile===null)return;
 if(a.pan){a.scroll.scrollLeft=a.start+a.x-e.clientX;return}
 let ghost=$('#ghost');ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
 const center=ghostCenter(ghost);
 a.center=center;

 for(let box of [$('#rackScroll'),$('#table')]){
  let r=box.getBoundingClientRect(),x=center.x-r.left,y=center.y-r.top;
  if(x>=0&&x<=r.width&&y>=0&&y<=r.height)box.scrollBy(x<24?-13:x>r.width-24?13:0,y<22?-10:y>r.height-22?10:0)
 }
 previewDrop(a.xs,destination(center.x,center.y));
});
app.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 let a=drag,ghost=$('#ghost');
 if(ghost&&a.xs){
  a.center=ghostCenter(ghost);
  released=new Map(Array.from(ghost.children,(el,i)=>[String(a.xs[i]),el.getBoundingClientRect()]))
 }
 cancelDrag();if(!$('#game')||busy()){released=null;return}
 if(a.moving){
  if(a.tile===null||a.pan)return;
  if(!a.center)return;
  let hit=destination(a.center.x,a.center.y);
  if(hit)move(a.xs,hit.where,hit.target,hit.right,true);
  // A cancelled or forbidden move glides back to its starting slot.
  if(released)beginMotion();
  return
 }
 if(a.table&&lastTap&&a.time-lastTap.time<300&&Math.hypot(a.x-lastTap.x,a.y-lastTap.y)<25){
  sel=lastTap.prev;lastTap=null;magnify(a.x,a.y);return
 }
 lastTap=a.table&&!sel.length?{...a,prev:sel.slice()}:null;
 if(a.tile!==null)choose(a.tile);
 else if(a.table&&sel.length)move(sel,'new')
});
app.addEventListener('pointercancel',cancelDrag);
window.addEventListener('blur',cancelDrag);
window.addEventListener('storage',e=>{
 if(e.key!=='kmr-01'||!e.newValue)return;
 let fresh;try{fresh=JSON.parse(e.newValue)}catch{return}
 if(!Array.isArray(fresh?.games))return;
 let previous=rec,updated=previous&&fresh.games.find(r=>r.s.id===previous.s.id);
 db=fresh;
 if(previous&&updated&&same(updated,previous)){db.games[db.games.indexOf(updated)]=previous;return}
 if(previous||$('#home')&&!modal.open){cancelDrag();menu();if(previous)toast(tr('Partie se změnila v jiné kartě.','La partida ha cambiado en otra pestaña.'))}
});
window.addEventListener('resize',()=>{settle();cancelDrag();requestAnimationFrame(layout)});
document.fonts.ready.then(layout);
document.addEventListener('keydown',e=>{
 if(modal.open&&modal.querySelector('.sequence')&&replaySession&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();replaySession.step(e.key==='ArrowLeft'?-1:1);return
 }
 if(modal.open||!$('#game')||$('#game').inert)return;
 if(e.key==='Escape'){if(sel.length){sel=[];statusLine()}else toolsMenu()}
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();act('undo')}
});
// iOS needs a user gesture before deferred sounds can play.
document.addEventListener('pointerup',enableAudio,true);
document.addEventListener('keydown',enableAudio,true);
document.addEventListener('click',enableAudio,true);
const mobileFx=reactionPlayer(room=>db.effects!==false&&s?.id===room&&!s.end&&$('#game')&&!modal.open,reactionSound,{wipe:true,before:cancelDrag});
function reactionMenu(to){
 if(!s||s.end||to===ownSeat()||db.effects===false)return;
 dialog(esc(s.players[to].n),'<div class="rxGrid">'+reactionList.map(([k,cz,es])=>
  btn('fx:'+to+':'+k,rxIcon(k)+tr(cz,es))).join('')+'</div>');
}
let reacting=false;
async function sendReaction(to,effect){
 const r=rec,from=ownSeat();
 if(reacting||db.effects===false||!r||s.end||to===from)return;
 closeBox();
 if(!network(r)){
  mobileFx.receive(s.id,[{at:Date.now(),from,to,effect}],s.players);return
 }
 const cooldown=ms=>toast(tr('Další reakce za ','Otra reacción en ')+Math.ceil(ms/1000)+' s');
 if(r.reactAfter>Date.now())return cooldown(r.reactAfter-Date.now());
 reacting=true;
 try{
  const result=await requestTurn('react',s.id,r.key,{round:r.round||1,to,effect});
  r.reactAfter=Date.now()+(result.cooldown||15000);
  if(rec!==r||r.s.end)return;
  if(result.cooldown)return cooldown(result.cooldown);
  if(result.sent){
   const item=reactionList.find(x=>x[0]===effect);
   toast(tr(item[1],item[2])+' → '+r.s.players[to].n)
  }
 }catch(e){if(rec===r)toast(netError(e))}
 finally{reacting=false}
}
const wakeJokers=jokerClock('#mat .jester,#rack .jester',()=>drag||sel.length||modal.open||s?.end||flights.size||$('#game')?.inert);
function previewPicker(){
 dialog(tr('Animace','Animaciones'),'<div class="rxGrid rxSamples">'+reactionList.concat([['win','Špička!','¡Puntita!']]).map(([k,cz,es])=>
  btn('preview:'+k,rxIcon(k)+tr(cz,es))).join('')+'</div>');
}
function previewEffect(k){
 if(!rec?.winTest||!modal.open)return;
 const game=$('#game'),r=rec;
 closeBox();
 function backToSamples(){
  game.inert=false;
  if(r===rec&&!s.end&&!modal.open)previewPicker()
 }
 const sample=reactionPlayer(()=>true,reactionSound,{wipe:true,finished:backToSamples});
 game.inert=true;
 if(k==='win'){tipCelebration(tr);setTimeout(backToSamples,3000)}
 else sample.receive(s.id,[{effect:k,from:0,to:1,at:0}],s.players)
}
function startWinTest(preview=false){
 const game=practice(tr('Test výhry','Prueba de victoria'),you(),cpu());
 // Keep this draft outside db.games so a reload never adds a saved game.
 openGame({s:game,seat:0,winTest:true,d:suggest(game,draft(game))});
 if(preview)return previewPicker();
 toast(tr('Pro výhru stačí stisknout Hotovo.','Pulsa Listo para ganar.'))
}
menu();
if(!location.hash){
 const test=new URLSearchParams(location.search).get('test');
 if(test==='win'||test==='effects')startWinTest(test==='effects')
}
startNetwork();
