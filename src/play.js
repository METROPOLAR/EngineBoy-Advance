function ensure(v){if(!v)throw Error('Invalid or incompatible EngineBoy Advance project.')}
const between=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
async function validate(p){
 migrateAudio(p)
 ensure(p.version===2&&typeof p.title=='string'&&between(p.scenes.length,1,128)&&between(p.flags.length,1,32)&&p.flags.every(f=>typeof f=='string'&&f.trim()))
 let spriteId=i=>between(i,0,actors.length+p.actors.length-1)
 ensure(spriteId(p.start.actor)&&between(p.start.scene,0,p.scenes.length-1))
 for(let a of [...p.actors,...p.skies,...p.tiles]){
  let im=await loadImage(a.url);ensure(typeof a.name=='string')
  if(p.actors.includes(a))ensure(im.width==48&&im.height==96)
  else if(p.skies.includes(a))ensure(im.width==128&&im.height==128)
  else ensure(im.width==16&&im.height==16&&a.w===1&&a.h===1&&between(a.layer,0,1)&&between(a.b,0,1))
 }
 for(let s of p.scenes){
  ensure(typeof s.name=='string'&&between(s.w,15,32)&&between(s.h,10,32)&&s.events.length<=64&&between(s.sky,-1,skies.length+p.skies.length-1))
  for(let l of ['ground','props','walls'])ensure(s[l].length==s.w*s.h&&s[l].every(i=>between(i,l=='ground'?0:-1,l=='walls'?1:tiles.length+p.tiles.length-1)))
  if(s.bg){let a=await loadImage(s.bg);ensure(a.width==16*s.w&&a.height==16*s.h)}
  let cells=new Set()
  for(let e of s.events){
   ensure(typeof e.name=='string'&&between(e.x,0,s.w-1)&&between(e.y,0,s.h-1)&&typeof e.step=='boolean'&&between(e.dir,0,3)&&(e.actor===-1||spriteId(e.actor))&&e.actions.length<=64)
   ensure(!cells.has(e.y*32+e.x));cells.add(e.y*32+e.x)
   for(let a of e.actions){
    ensure(types.includes(a.type))
    if(a.type=='warp')ensure(between(a.scene,0,p.scenes.length-1)&&between(a.x,0,31)&&between(a.y,0,31))
    if(a.type=='say'||a.type=='code')ensure(typeof a.text=='string'&&a.text.length<=2048)
    if(a.type=='set'||a.type=='if')ensure(between(a.flag,0,p.flags.length-1)&&between(a.value,0,1))
    if(a.type=='tone')ensure(between(a.note,0,4))
   }
  }
 }
 ensure(between(p.start.x,0,31)&&between(p.start.y,0,31))
 validateAudio(p)
 return p
}
function replace(p){
 P=p;current=0;mode='Paint';layer=pick=zoom=0;brush='Pencil';historyBack=[];future=[];refresh();dirty=false;modal.close()
}
acts.new=()=>{
 show('New project',field('Title','name','My Adventure')+select('Template','template',['Blank · 15 × 10','Willow & Tide · example quest'],0)+tip('This replaces the local draft. Download your current project first to keep a copy.'),btn('save','Save','Save current')+done('Create'))
 acts.apply=()=>{let p=project(!!num('template'));p.title=val('name')||p.title;replace(p)}
}
acts.open=()=>file('.engineboyadvance,.engineboy,.json',async f=>{
 let p=await validate(JSON.parse(await f.text()))
 show('Open project?',tip('Open '+esc(p.title)+' and replace the local draft? Save the current project first if needed.'),btn('save','Save','Save current')+done('Open project'))
 acts.apply=()=>replace(p)
})
let audioCtx
function chime(n){
 try{audioCtx??=new AudioContext();let o=audioCtx.createOscillator(),v=audioCtx.createGain();o.type='square';o.frequency.value=131072/(548-n*120);o.connect(v);v.connect(audioCtx.destination);v.gain.value=.045;v.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.22);o.start();o.stop(audioCtx.currentTime+.23)}catch{}
}
const dx=[0,-1,1,0],dy=[1,0,0,-1]
function eventAt(g,x,y){return P.scenes[g.scene].events.find(e=>e.x==x&&e.y==y)}
function nextAction(g){
 g.text=''
 while(g.q.length){
  let a=g.q.shift()
  if(a.type=='say'){
   g.text=a.text;g.voice=a.voice<0?P.audio.voice:a.voice
   g.letter=0;g.ticks=0;revealText(g,!P.audio.speed);return
  }
  if(a.type=='warp'){Object.assign(g,{scene:a.scene,x:a.x,y:a.y,q:[]});musicFor(a.scene);return}
  if(a.type=='set')g.flags[a.flag]=a.value
  if(a.type=='if'&&g.flags[a.flag]!=a.value)g.q.shift()
  if(a.type=='sound')playClip('effect',a.clip)
  if(a.type=='music')playClip('music',a.clip,a.loop)
  if(a.type=='tone')chime(a.note)
 }
}
function trigger(g,e){g.q=commands(e.actions);nextAction(g)}
const saveKey=()=> 'EngineBoyAdvance.game.'+build.hash
const readSave=()=>JSON.parse(localStorage.getItem(saveKey())??localStorage.getItem('EngineBoy.game.'+build.hash)??'null')
function revealText(g,all){
 while(g.letter<g.text.length){
  let c=g.text[g.letter++]
  if(c=='\n')continue
  if(!all&&g.voice&&c>' '&&g.ticks++%P.audio.every===0)playClip('voice',g.voice)
  if(!all)break
 }
 g.countdown=P.audio.speed
}
function playKey(k){
 let g=game;if(!g||g.walk)return
 if(g.text){
  if(['z','x',' '].includes(k)){
   stopChannel('voice')
   if(g.letter<g.text.length)revealText(g,true)
   else{cue(3);nextAction(g)}
  }
  return
 }
 if(k=='z'||k==' '){let e=eventAt(g,g.x+dx[g.d],g.y+dy[g.d]);if(e&&!e.step)trigger(g,e)}
 if(k=='enter'){
  try{localStorage.setItem(saveKey(),JSON.stringify({x:g.x,y:g.y,scene:g.scene,d:g.d,flags:g.flags}));cue(2);g.text='Game saved.'}catch{g.text='Local saves unavailable.'}g.letter=g.text.length
 }
}
function tick(g){
 if(g.text){if(g.letter<g.text.length&&!--g.countdown)revealText(g,false);return}
 if(g.walk){
  if(!--g.walk){cue(0);let e=eventAt(g,g.x,g.y);if(e&&e.step)trigger(g,e)}
  return
 }
 let d=[2,1,3,0].find(i=>g.keys.has(['arrowdown','arrowleft','arrowright','arrowup'][i]))
 if(d===undefined){g.bump=-1;return}
 g.d=d
 let x=g.x+dx[d],y=g.y+dy[d],s=P.scenes[g.scene],e=eventAt(g,x,y)
 if(x<0||x>=s.w||y<0||y>=s.h||build.maps[g.scene].wall[y*s.w+x]||e&&!e.step){if(g.bump!==d)cue(1);g.bump=d;return}
 g.bump=-1;g.x=x;g.y=y;g.walk=8;g.foot=3-g.foot
}
function drawPlay(g){
 let c=ctx($('screen')),s=P.scenes[g.scene],px=g.x*16-g.walk*2*dx[g.d],py=g.y*16-g.walk*2*dy[g.d]
 let l=Math.min(s.w*16-240,Math.max(0,px-112)),t=Math.min(s.h*16-160,Math.max(0,py-72))
 sceneArt(c,s,build.maps[g.scene].a,l,t,240,160)
 let all=[...s.events,{actor:P.start.actor,x:px/16,y:py/16,dir:g.d,f:g.walk?g.foot:0}]
 all.sort((a,b)=>a.y-b.y).forEach(e=>sprite(c,e.actor,e.x*16-l,e.y*16-t,e.dir,e.f))
 if(g.text){
  c.fillStyle='#182951';c.fillRect(0,120,240,40);c.fillStyle='white'
  function letter(ch,x,y){let i=(ch.charCodeAt(0)-31)*64;for(let j=0;j<64;j++)if(font[i+j]==255)c.fillRect(x+(j&7),y+(j>>3),1,1)}
  g.text.slice(0,g.letter).split('\n').forEach((r,j)=>[...r].forEach((ch,i)=>letter(ch,8+i*8,128+j*8)));if(g.letter>=g.text.length)letter('>',224,152)
 }
}
function initGame(){return {...P.start,d:0,walk:0,foot:1,q:[],keys:new Set(),flags:Array(32).fill(0),text:''}}
acts.play=()=>{
 if(build.errors.length)return report(false)
 silence();unlock();game=initGame();musicFor(game.scene,false)
 let saved=null
 try{saved=readSave()}catch{}
 show('Playtest · '+P.title,'<canvas id="screen" width="240" height="160"></canvas>'+tip('<kbd>Arrows</kbd> Move &nbsp; <kbd>Z</kbd> Talk / reveal / advance &nbsp; <kbd>X</kbd> Advance &nbsp; <kbd>Enter</kbd> Save &nbsp; <kbd>Esc</kbd> Exit'),btn('restart','RefreshCw','Restart','outline')+btn('resume','Save','Load save','outline','',!saved)+gap+btn('close','X','Stop playtest','primary'),768)
 acts.restart=()=>{silence();game=initGame();musicFor(game.scene,false)}
 acts.resume=()=>{let s=readSave();if(s){silence();game=Object.assign(initGame(),s);musicFor(game.scene,false)}}
 let time=performance.now()
 function loop(now){
  if(!game)return
  time=Math.max(time,now-90)
  while(now-time>=1000/60){tick(game);time+=1000/60}
  drawPlay(game);requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
modal.onclose=()=>{silence();game=null}
window.onblur=()=>game?.keys.clear()
window.onkeyup=e=>game?.keys.delete(e.key.toLowerCase())
window.onkeydown=e=>{
 let k=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey
 if(game){
  if(k=='escape')return
  if(k.startsWith('arrow')||['z','x',' ','enter'].includes(k)){
   e.preventDefault();game.keys.add(k);if(!e.repeat){playKey(k);if(k=='enter')modal.querySelector('[data-do="resume"]').disabled=false}
  }
  return
 }
 if(modal.open||!build||drag)return
 let act=ctrl?({s:'save',z:e.shiftKey?'redo':'undo',y:'redo',o:'open'})[k]:({g:'grid',f5:'play'})[k]
 if(act){e.preventDefault();acts[act]()}
}
window.onbeforeunload=e=>{if(dirty&&!local){e.preventDefault();e.returnValue=true}}
async function boot(){
 try{
  let saved=localStorage.getItem(key)??localStorage.getItem('EngineBoy.editor.v1')
  if(saved)P=await validate(JSON.parse(saved))
 }catch{toast('Draft unavailable. Open a saved .engineboyadvance project to restore it.')}
 P??=project(true);persist();refresh(false)
}
boot().catch(err=>{console.error(err);toast('Startup error: '+err.message)})
