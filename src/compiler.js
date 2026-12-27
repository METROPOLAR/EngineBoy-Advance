const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 a:'00000e010f110f',b:'10101e1111111e',c:'00000f1010100f',d:'01010f1111110f',e:'00000e111f100e',f:'0608081e080808',g:'00000f110f010e',h:'10101e11111111',i:'04000c0404040e',j:'0200060202120c',k:'10101214181412',l:'0c04040404040e',m:'00001a15151515',n:'00001e11111111',o:'00000e1111110e',p:'00001e111e1010',q:'00000f110f0101',r:'00001619101010',s:'00000f100e011e',t:'08081e08080906',u:'0000111111110f',v:'00001111110a04',w:'0000111115150a',x:'0000110a040a11',y:'000011110f010e',z:'00001f0204081f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 ' ':'','?':'0e110102040004','!':'04040404040004','>':'00100804081000','<':'00010204020100','-':'0000001f000000','+':'0004041f040400','=':'00001f001f0000','.':'00000000000606',',':'00000000060408',':':'00040400040400',';':'00040400060408',"'":'04040800000000','"':'0a0a0000000000','(':'02040808080402',')':'08040202020408','/':'01010204081010','%':'19190204081313','*':'000a041f040a00','&':'0c120c1512120d','#':'0a0a1f0a1f0a0a','_':'0000000000001f','$':'040f140e051e04','@':'0e11171517100e','[':'0e08080808080e',']':'0e02020202020e','^':'040a1100000000','~':'00000815020000','|':'04040404040404','{':'03040408040403','}':'18040402040418','`':'08040200000000','\\':'10100804020101'
}
const font=new Uint8Array(6144)
for(let i=1;i<=95;i++){
 let g=glyphs[String.fromCharCode(i+31)]??glyphs['?']
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)font[64*i+y*8+x]=parseInt(g.slice(y*2,y*2+2),16)&(32>>x)?255:254
}
let images=new Map(),P
const tileAt=i=>i<tiles.length?tiles[i]:custom(P.tiles[i-tiles.length])
const actorAt=i=>i<actors.length?actors[i]:custom(P.actors[i-actors.length])
const skyAt=i=>i<skies.length?skies[i]:custom(P.skies[i-skies.length])
function custom(obj){return {...obj,a:images.get(obj.url)}}
function stampData(s){
 let a=cv(s.w*16,s.h*16),g=ctx(a),wall=new Uint8Array(s.w*s.h)
 if(s.bg)g.drawImage(images.get(s.bg),0,0)
 for(let layer of ['ground','props'])s[layer].forEach((id,i)=>{
  if(id<0)return
  let t=tileAt(id),x=i%s.w,y=i/s.w|0
  g.drawImage(t.a,x*16,y*16)
  for(let v=y;v<Math.min(s.h,y+t.h);v++)for(let u=x;u<Math.min(s.w,x+t.w);u++)wall[v*s.w+u]=layer=='ground'?t.b:wall[v*s.w+u]||t.b
 })
 s.walls.forEach((v,i)=>{if(v>=0)wall[i]=v})
 return {a,wall}
}
function lines(text){
 let out=[]
 for(let paragraph of text.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').split('\n')){
  let row=''
  for(let word of paragraph.split(/\s+/)){
   if(row&&row.length+word.length>27){out.push(row);row=''}
   while(word.length>28){out.push(word.slice(0,28));word=word.slice(28)}
   row+=(row?' ':'')+word
  }
  out.push(row)
 }
 return out
}
function commands(actions){
 let list=[]
 for(let a of actions){
  if(a.type=='code'){
   for(let line of a.text.split('\n')){
    let [cmd,v,k]=line.trim().split(/\s+/)
    if(!cmd)continue
    if(cmd=='say')list.push(say(line.trim().slice(4)))
    else if(cmd=='tone')list.push({type:'tone',note:+v})
    else if(['set','if'].includes(cmd))list.push({type:cmd,flag:+v-1,value:+k})
    else throw Error('Unknown command: '+cmd)
   }
  }else list.push(a)
 }
 let result=[]
 for(let a of list){
  if(a.type=='say'){
   if(!a.text.trim()||/[^ -~\n‘’“”–—]/.test(a.text))throw Error('Use printable English characters in dialogue.')
   let rows=lines(a.text)
   while(rows.length)result.push({...say(rows.splice(0,3).join('\n')),voice:a.voice??-1})
  }else if(['set','if'].includes(a.type)){if(!P.flags[a.flag]||![0,1].includes(a.value))throw Error('Check switch number and value.');result.push(a)}
  else if(['sound','music'].includes(a.type)&&validClip(P.audio,a.clip))result.push(a)
  else if(a.type=='tone'&&Number.isInteger(a.note)&&a.note>=0&&a.note<=4||a.type=='warp')result.push(a)
  else throw Error('Check action or chime number.')
 }
 result.forEach((a,i)=>{if(a.type=='if'&&(!result[i+1]||result[i+1].type=='if'))throw Error('Place a single action after each condition.')})
 return result
}
function pal(){
 const colors=[0],idx=new Map()
 function pixel(data,i){
  if(data[i+3]<128)return 0
  let c=(data[i]>>3)|((data[i+1]>>3)<<5)|((data[i+2]>>3)<<10)
  if(idx.has(c))return idx.get(c)
  let k=colors.length
  if(k<254)colors.push(c)
  else{
   let best=Infinity
   for(let j=1;j<254;j++){
    let b=colors[j],d=((b&31)-(c&31))**2+((b>>5&31)-(c>>5&31))**2+((b>>10)-(c>>10))**2
    if(d<best){best=d;k=j}
   }
  }
  idx.set(c,k);return k
 }
 function pack(){let p=new Uint16Array(256);p.set(colors);p[254]=0x28a3;p[255]=0x7fff;return p}
 return {pixel,pack,count:()=>idx.size}
}
const MAX=33554432
function compile(){
 const chunks=[],errors=[],stats=[],warn=[]
 let pos=0
 function add(data){
  let bytes=data instanceof Uint8Array?data:new Uint8Array(data.buffer)
  let offset=pos;chunks.push([offset,bytes]);pos+=Math.ceil(bytes.length/4)*4;return offset
 }
 const head=new Uint8Array(16384+520),dv=new DataView(head.buffer)
 head.set(Uint8Array.from(atob(binary),c=>c.charCodeAt(0)))
 let title=P.title.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,12).padEnd(12,' ')
 for(let i=0;i<12;i++)head[160+i]=title.charCodeAt(i)
 let checksum=-25;for(let i=160;i<=188;i++)checksum-=head[i];head[189]=checksum
 let hash=5381;for(let c of JSON.stringify({...P,audio:audioDigest(P.audio)}))hash=(Math.imul(hash,33)^c.charCodeAt(0))>>>0
 dv.setUint32(16384,hash,true);head.set([P.start.scene,P.start.x,P.start.y,P.scenes.length],16388)
 add(head);add(font);const audio=packAudio(add)
 const maps=P.scenes.map(stampData)
 function check(v,label){
  let s=P.scenes[v.scene]
  if(!s||!Number.isInteger(v.x)||!Number.isInteger(v.y)||v.x<0||v.y<0||v.x>=s.w||v.y>=s.h||maps[v.scene].wall[v.y*s.w+v.x]||s.events.some(e=>!e.step&&e.x==v.x&&e.y==v.y))errors.push(label+' needs a walkable destination.')
 }
 check(P.start,'Player start')
 for(let [index,s] of P.scenes.entries()){
  let base=pos,mp=maps[index],bg=pal(),obj=pal(),dict=new Map(),gfx=[],sprites=new Map()
  function bake(a,sky){
   let pixels=ctx(a).getImageData(0,0,a.width,a.height).data
   let out=new Uint16Array(sky?1024:4096)
   for(let y=0;y<(sky?32:a.height/8);y++)for(let x=0;x<(sky?32:a.width/8);x++){
    let bytes=new Uint8Array(64)
    for(let i=0;i<64;i++)bytes[i]=bg.pixel(pixels,4*((y*8+(i>>3))%a.height*a.width+(x*8+(i&7))%a.width))
    let key=String.fromCharCode(...bytes)
    if(!dict.has(key)){dict.set(key,96+dict.size);gfx.push(...bytes)}
    out[sky?y*32+x:(y>>5)*2048+(x>>5)*1024+(y&31)*32+(x&31)]=dict.get(key)
   }
   return add(out)
  }
  let map=bake(mp.a,false),sky=s.sky<0?add(new Uint16Array(1024)):bake(skyAt(s.sky).a,true)
  let tilesAt=add(new Uint8Array(gfx)),collision=add(mp.wall)
  function sprite(id){
   if(id<0)return 0
   if(!sprites.has(id)){
    let a=actorAt(id).a,pixels=ctx(a).getImageData(0,0,48,96).data,out=new Uint8Array(6144)
    for(let f=0;f<12;f++)for(let y=0;y<24;y++)for(let x=0;x<16;x++)
     out[f*512+128+(y>>3)*128+(x>>3)*64+(y&7)*8+(x&7)]=obj.pixel(pixels,4*((Math.floor(f/3)*24+y)*48+f%3*16+x))
    sprites.set(id,add(out))
   }
   return sprites.get(id)
  }
  let hero=sprite(P.start.actor),ev=new Uint32Array(s.events.length*3)
  let used=1
  ;[...s.events].sort((a,b)=>b.y-a.y).forEach((e,i)=>{
   let label=s.name+' / '+e.name
   if(e.step&&mp.wall[e.y*s.w+e.x])errors.push(label+' is on a blocked tile.')
   if(e.actor>=0)used++
   ev[i*3]=e.x|e.y<<8|Number(e.step)<<16|e.dir<<24
   ev[i*3+1]=sprite(e.actor);ev[i*3+2]=pos
   try{
    let seq=commands(e.actions)
    for(let [j,a] of seq.entries()){
     let op=new Uint8Array(4)
     if(a.type=='say'){op=new Uint8Array(92);op.set([1,a.voice<0?P.audio.voice:a.voice,P.audio.speed,P.audio.every]);op.set([...a.text].map(c=>c.charCodeAt(0)),4)}
     if(a.type=='warp'){check(a,label);op.set([2,a.scene,a.x,a.y])}
     if(a.type=='set')op.set([3,a.flag,a.value,0])
     if(a.type=='if')op.set([4,a.flag,a.value,seq[j+1].type=='say'?23:1])
     if(a.type=='sound')op.set([6,a.clip,0,0])
     if(a.type=='music')op.set([7,a.clip,+a.loop,0])
     if(a.type=='tone')op.set([5,a.note,0,0])
     add(op)
    }
   }catch(err){errors.push(label+': '+err.message)}
   add(new Uint8Array(4))
  })
  let events=add(ev),palette=add(bg.pack());add(obj.pack())
  let addr=add(new Uint32Array([s.w|s.h<<8|s.events.length<<16|Number(s.sky>=0)<<24,palette,tilesAt,gfx.length,map,sky,collision,events,hero,(s.music||0)|Number(s.loop!==false)<<8]))
  dv.setUint32(16392+index*4,addr,true)
  if(used>32)errors.push(s.name+' exceeds 32 sprites.')
  if(dict.size>736)errors.push(s.name+': simplify artwork or remove parallax ('+dict.size+' / 736 tiles).')
  if(bg.count()>253||obj.count()>253)warn.push(s.name+' uses nearest palette colors on GBA.')
  stats.push({used,count:dict.size,bytes:pos-base,colors:bg.count(),spriteColors:obj.count()})
 }
 if(pos>MAX)errors.push('ROM exceeds 32 MiB.')
 return {size:pos,audio,errors,stats,warn,maps,hash,rom(){if(errors.length)throw Error(errors[0]);let out=new Uint8Array(pos);for(let [off,data] of chunks)out.set(data,off);return out}}
}
