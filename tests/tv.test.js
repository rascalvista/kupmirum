const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('src/online.js','utf8');
for(const count of [2,3,4]){
 const id='a'.repeat(32),key='b'.repeat(32),link='https://rascalvista.github.io/kupmirum/?v=tv08#join='+id+'.'+key+'.tv'+count;
 const ctx={inviteForm:(...a)=>ctx.out=a};
 vm.runInNewContext(src.slice(src.indexOf('function parseInvite'),src.indexOf('async function enter')),ctx);
 assert(ctx.parseInvite(link));assert.deepEqual(ctx.out,[id,key,count]);
 assert(ctx.parseInvite(link.slice(0,-4)));assert.deepEqual(ctx.out,[id,key,0]);
 vm.runInNewContext(fs.readFileSync('tv/qr.js','utf8'),ctx);
 const q=new ctx.QRCode(0,0);q.addData(link);q.make();assert(q.getModuleCount()>20)
}
console.log('QR and join links OK')
