'use strict';
// Each physical tile has one stable id. A move rearranges ids, never faces.
const seq=n=>Array.from({length:n},(_,i)=>i), copy=o=>JSON.parse(JSON.stringify(o));
const suit=x=>x>=104?4:Math.floor(x%52/13), num=x=>x>=104?0:x%13+1, cost=x=>num(x)||30;
const sum=xs=>xs.reduce((a,b)=>a+b,0), points=h=>sum(h.map(cost));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
// Return the value of the strongest legal interpretation, including jokers.
function meld(a){
 if(a.length<3||a.length>13)return 0;
 let natural=a.filter(num),f=natural[0]; if(f==null)return 0;
 let set=a.length<=4&&natural.every(x=>num(x)==num(f))&&new Set(natural.map(suit)).size==natural.length;
 let start=num(f)-a.indexOf(f);
 let run=start>=1&&start+a.length<=14&&a.every((x,i)=>!num(x)||(suit(x)==suit(f)&&num(x)==start+i));
 return Math.max(set?a.length*num(f):0,run?a.length*(2*start+a.length-1)/2:0)
}
function ordered(g){
 if(meld(g))return g;
 let a=g.filter(num).sort((a,b)=>num(a)-num(b)),wild=g.filter(x=>!num(x));
 if(!a.length)return g;
 for(let j=0;j<=wild.length;j++){
  let b=[],w=wild.slice(),lo=num(a[0])-j;
  for(let i=0;i<g.length;i++)b.push(a.find(x=>num(x)==lo+i)??w.pop());
  if(!b.includes(undefined)&&new Set(b).size===g.length&&meld(b))return b
 }
 return g
}
function deal(names,mode,title,exchange=true){
 const bag=shuffle(seq(106)),players=names.map(n=>({n,h:bag.splice(0,14),open:false}));
 return {v:1,id:Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join(''),title,mode,players,bag,post:exchange?bag.pop():null,board:[],t:0,passes:0,end:false,last:[]}
}
const current=s=>s.players[s.t%s.players.length];
function practice(title,human,bot){
 const s=deal([human,bot],'bot',title);
 s.board=[[0,1,2,3,4,5],[19,32,45],[8,9,10],[26,27,28,29],[12,25,38],[42,43,44],[22,23,24],[33,34,35,36,37],[59,72,85],[91,92,93]];
 s.players[0].h=[46,6,30,7,18,51,39,20,11,40,41,21,31,104];
 s.players.forEach(p=>p.open=true);s.post=71;
 s.bag=shuffle(seq(106).filter(x=>![...s.board.flat(),...s.players[0].h,s.post].includes(x)));
 s.players[1].h=s.bag.splice(0,12);s.demo=true;return s
}
function draft(s){return {board:copy(s.board),h:current(s).h.slice(),post:s.post}}
function check(s,d){
 const p=current(s),pool=x=>[...x.h,...x.board.flat(),x.post].sort((a,b)=>a-b);
 if(!same(pool(d),pool(draft(s)))||d.h.some(x=>!p.h.includes(x)&&x!==s.post)||d.post!==s.post&&(!p.h.includes(d.post)||s.post===null))return 'illegal';
 if(!p.open&&!same(d.board.slice(0,s.board.length),s.board))return 'locked';
 if(d.board.some(g=>!meld(g)))return 'invalid';
 if(d.h.length>=p.h.length)return 'empty';
 if(!p.open&&sum(d.board.slice(s.board.length).map(meld))<30)return 'need';
 return ''
}
function finish(s,d,draw=false){
 if(s.end)throw Error('end');
 if(draw){
  if(!same(d.board,s.board)||check(s,d)!=='empty')throw Error('illegal draw')
 }else if(check(s,d))throw Error(check(s,d));
 const a=copy(s),p=current(a);
 a.post=d.post;a.board=copy(d.board);p.h=d.h.slice();
 a.last=d.board.flat().filter(x=>!s.board.flat().includes(x));
 a.passes=0;
 if(draw){if(a.bag.length)p.h.push(a.bag.pop());else a.passes=s.passes+1}
 else p.open=true;
 a.t++;a.end=!p.h.length||a.passes===s.players.length;
 return a
}
// Bounded search for disjoint melds, then extensions on either side of the table.
function choices(h){
 let wild=h.filter(x=>!num(x)),out=[],seen=new Set();
 function offer(a){
  if(!a.includes(undefined)&&meld(a)){
   let k=a.slice().sort((x,y)=>x-y).join('-'); if(!seen.has(k)){out.push(a);seen.add(k)}
  }
 }
 for(let n=1;n<=13;n++){
  let group=seq(4).map(c=>h.find(x=>x%52==c*13+n-1&&num(x))).filter(x=>x!=null);
  for(let mask=1;mask<(1<<group.length);mask++){
   let sub=group.filter((_,i)=>mask>>i&1);
   for(let j=Math.max(0,3-sub.length);j<=Math.min(wild.length,4-sub.length);j++)offer(sub.concat(wild.slice(0,j)))
  }
 }
 for(let c=0;c<4;c++)for(let n=1;n<=11;n++){
  let w=wild.slice(),a=[];
  for(let k=n;k<=13;k++){
   let x=h.find(x=>num(x)&&x%52==c*13+k-1)??w.shift();
   if(x==null)break;a.push(x);if(a.length>=3)offer(a.slice())
  }
 }
 return out.sort((a,b)=>meld(b)-meld(a)||b.length-a.length)
}
function suggest(s,d){
 let h=d.h.slice(),b=copy(s.board),p=current(s),best=[],score=0,steps=0;
 function visit(hand,groups,total){
  if(++steps>130)return;
  let merit=(h.length-hand.length)*1000+total;
  if((p.open||total>=30)&&merit>score){best=groups;score=merit}
  if(hand.length<3||steps>=130)return;
  for(let g of choices(hand).slice(0,9)){
   if(steps>=130)break;
   visit(hand.filter(x=>!g.includes(x)),groups.concat([g]),total+meld(g))
  }
 }
 visit(h,[],0);h=h.filter(x=>!best.flat().includes(x));b.push(...best);
 if(p.open){
  let more=true;
  while(more){
   more=false;
   outer:for(let x of h)for(let [i,g] of b.entries()){
    for(let a of [[...g,x],[x,...g]])if(meld(a)){b[i]=a;h.splice(h.indexOf(x),1);more=true;break outer}
   }
  }
 }
 // Try reclaiming up to two tiles without stranding a broken group.
 function remove(g,i){
  let a=g.slice(0,i),z=g.slice(i+1);
  if(meld(a.concat(z)))return [a.concat(z)];
  return meld(a)&&meld(z)?[a,z]:null
 }
 function improve(){
  let donors=[];
  for(let [i,g] of b.entries())for(let j=0;j<g.length;j++){
   let parts=remove(g,j);if(parts)donors.push({x:g[j],i,parts})
  }
  for(let x of h){
   // Duplicate an interior number to divide a long run.
   for(let [i,g] of b.entries())if(g.length>=5){
    for(let j=2;j<=g.length-3;j++){
     let a=g.slice(0,j+1),z=[x,...g.slice(j+1)];
     if(meld(a)&&meld(z)){b.splice(i,1,a,z);h.splice(h.indexOf(x),1);return true}
    }
   }
   for(let {x:y,i,parts} of donors){
    for(let z of h)if(z!==x){
     let a=ordered([x,y,z]);if(!meld(a))continue;
     b.splice(i,1,...parts);b.push(a);h=h.filter(k=>k!==x&&k!==z);return true
    }
    for(let {x:z,i:j,parts:rest} of donors){
     if(j<=i)continue;
     if(num(x)&&num(y)&&num(x)!==num(y)&&suit(x)!==suit(y))continue;
     let a=ordered([x,y,z]);if(!meld(a))continue;
     b.splice(j,1,...rest);b.splice(i,1,...parts);b.push(a);h.splice(h.indexOf(x),1);return true
    }
   }
   // Replace a joker only when it can be used again immediately.
   for(let [i,g] of b.entries())for(let j=0;j<g.length;j++)if(!num(g[j])){
    let natural=g.slice(),wild=g[j];natural[j]=x;if(!meld(natural))continue;
    for(let [k,u] of b.entries())if(k!==i){
     let ext=meld([...u,wild])?[...u,wild]:[wild,...u];
     if(meld(ext)){b[i]=natural;b[k]=ext;h.splice(h.indexOf(x),1);return true}
    }
   }
  }
  return false
 }
 if(p.open)while(h.length&&improve()){}
 let out={board:b,h,post:d.post}; return check(s,out)?null:out
}
function planBot(s,d){
 let plan=suggest(s,d);
 if(plan||s.post===null||d.post!==s.post||!d.h.length)return plan;
 let hand=d.h.concat(s.post);
 // Search for a use for the postal tile before choosing what to leave behind.
 let expanded={...s,players:s.players.map(p=>p===current(s)?{...p,h:hand}:p),post:null};
 let trial=suggest(expanded,draft(expanded));
 if(!trial||trial.h.includes(s.post)||trial.h.length<1)return null;
 trial.h.sort((x,y)=>cost(y)-cost(x));
 trial.post=trial.h.shift();
 return check(s,trial)?null:trial
}
function valid(s){
 if(!s||s.v!==1||!/^[a-f0-9]{16}$/.test(s.id)||!['mail','local','bot'].includes(s.mode)||typeof s.title!=='string'||s.title.length>60||!Number.isSafeInteger(s.t)||s.t<0||!Number.isInteger(s.passes)||s.passes<0||typeof s.end!=='boolean')return false;
 if(!Array.isArray(s.players)||s.players.length<2||s.players.length>4||!s.players.every(p=>p&&typeof p.n==='string'&&p.n.length>0&&p.n.length<=24&&Array.isArray(p.h)&&typeof p.open==='boolean'))return false;
 if(s.passes>s.players.length||s.passes>s.t||s.passes>0&&s.bag.length||!Array.isArray(s.bag)||!Array.isArray(s.board)||!s.board.every(g=>Array.isArray(g)&&meld(g))||!Array.isArray(s.last)||!s.last.every(x=>s.board.flat().includes(x)))return false;
 let ids=[...s.bag,...s.board.flat(),...s.players.flatMap(p=>p.h)];if(s.post!==null)ids.push(s.post);
 return ids.length===106&&ids.every(x=>Number.isInteger(x)&&x>=0&&x<106)&&new Set(ids).size===106&&s.end===(s.players.some(p=>!p.h.length)||s.passes===s.players.length)
}
// Compact turn envelope. Names are UTF-8. Tile ids fit in one byte.
// 255 ends the header, 254 separates groups, 253 starts the next section.
function encode(s){
 let head=[s.id,s.title,s.t,s.passes,s.end,s.post,s.players.map(p=>[p.n,p.open])];
 let pack=groups=>groups.flatMap(g=>[254,...g]);
 let bytes=[...new TextEncoder().encode(JSON.stringify(head)),255,...s.bag,253,...pack(s.players.map(p=>p.h)),253,...pack(s.board),253,...s.last];
 return 'KMR1.'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decode(code){
 let str=code.match(/KMR1\.([a-zA-Z0-9_-]+)/)?.[1];
 if(!str||str.length>2000)throw Error('bad');
 let raw=atob(str.replaceAll('-','+').replaceAll('_','/')),end=raw.indexOf('\xff');
 if(end<0)throw Error('bad header');
 let [id,title,t,passes,ended,post,names]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw.slice(0,end),c=>c.charCodeAt(0))));
 const ids=chunk=>Array.from(chunk,c=>c.charCodeAt(0));
 const groups=chunk=>chunk.split('\xfe').slice(1).map(ids);
 let parts=raw.slice(end+1).split('\xfd');
 if(parts.length!==4)throw Error('bad packet');
 let hands=groups(parts[1]);
 let s={v:1,id,title,mode:'mail',players:names.map(([n,open],i)=>({n,h:hands[i],open})),bag:ids(parts[0]),post,board:groups(parts[2]),t,passes,end:ended,last:ids(parts[3])};
 if(!valid(s)||encode(s)!=='KMR1.'+str)throw Error('bad');return s
}
if(typeof module!=='undefined')module.exports={seq,copy,points,num,cost,suit,same,sum,shuffle,deal,practice,meld,ordered,choices,draft,current,finish,check,suggest,planBot,valid,encode,decode}
