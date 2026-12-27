const $=id=>document.getElementById(id),modal=$('modal'),board=$('board'),space=$('space')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ico=k=>k?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>':''
const btn=(action,icon,label='',cls='',title='',disabled=false)=>'<button type="button" data-do="'+action+'" class="'+cls+(label?'':' icon')+'" title="'+esc(title||label||icon)+'" aria-label="'+esc(title||label||icon)+'" '+(disabled?'disabled':'')+'>'+ico(icon)+esc(label)+'</button>'
const block=s=>'<div class="block">'+s+'</div>',row=s=>'<div class="row">'+s+'</div>',line=(l,r)=>'<div class="line">'+l+r+'</div>',stack=s=>'<div class="stack">'+s+'</div>',tip=s=>'<p>'+s+'</p>',h=s=>'<h3>'+s+'</h3>',gap='<span class="grow"></span>',sep='<span class="sep"></span>'
const opt=(names,value,offset=0)=>names.map((n,i)=>'<option value="'+(i+offset)+'" '+(value==i+offset?'selected':'')+'>'+esc(n)+'</option>').join('')
const field=(label,id,value,type='text',extra='')=>'<label class="grow">'+label+'<input '+extra+' id="'+id+'" type="'+type+'" value="'+esc(value)+'"></label>'
const select=(label,id,list,value,off=0)=>'<label class="grow">'+label+'<select id="'+id+'">'+opt(list,value,off)+'</select></label>'
const coord=(label,id,v,max)=>field(label,id,v,'number','min="0" max="'+max+'"')
const img=a=>'<img alt="" src="'+a.toDataURL()+'">'
const names=list=>list.map(x=>x.name),actorNames=()=>names(actors.concat(P.actors)),sceneNames=()=>names(P.scenes)
const clone=o=>JSON.parse(JSON.stringify(o))
const key='EngineBoyAdvance.editor.v1'
let current=0,mode='Paint',layer=0,pick=0,brush='Pencil',grid=false,zoom=0,historyBack=[],future=[],build,hover,drag,move=-1,timer,toastTimer,local=false,dirty=false,game=null
const S=()=>P.scenes[current]
const acts={}
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
function show(title,body,foot='',w=510){
 modal.style.width='min(93vw,'+w+'px)'
 modal.innerHTML='<div class="dialogHead line"><h2>'+esc(title)+'</h2>'+btn('close','X','','','Close')+'</div><div class="dialogBody stack">'+body+'<p class="bad" id="err"></p></div>'+(foot?'<div class="dialogFoot row">'+foot+'</div>':'')
 if(!modal.open)modal.showModal()
}
acts.close=()=>modal.close()
function message(s){if(modal.open&&$('err')){$('err').textContent=s;$('err').scrollIntoView({block:'nearest'})}else toast(s)}
function action(e){
 let b=e.target.closest('button[data-do]')
 if(!b||b.disabled)return
 let [id,n]=b.dataset.do.split(':')
 Promise.resolve().then(()=>acts[id](Number(n))).catch(err=>message(err.message))
}
document.addEventListener('click',action)
const state=()=>[clone({...P,audio:null}),P.audio,current]
function remember(){historyBack.push(state());if(historyBack.length>45)historyBack.shift();future=[]}
function persist(){
 try{
  if(P.audio.clips.reduce((n,c)=>n+c.pcm.length,0)>4500000)throw Error('Large project')
  localStorage.setItem(key,JSON.stringify(P));local=true
 }catch{local=false}
}
function refresh(change=true){
 clearTimeout(timer);drag=null;hover=null;move=-1
 if(change){dirty=true;persist()}
 build=compile()
 render()
}
function restore(from,to){
 if(!from.length)return
 to.push(state());let [p,a,i]=from.pop();P=p;P.audio=a;current=i;pick=layer?terrain:0;refresh()
}
acts.undo=()=>restore(historyBack,future)
acts.redo=()=>restore(future,historyBack)
function edit(fn){remember();fn();refresh()}
const mib=n=>(n/1048576).toFixed(3)
function meter(label,n,max,col='var(--green)',display){
 return '<div class="stat">'+line(label,'<span class="num">'+(display||n+' / '+max)+'</span>')+'<div class="meter"><div style="background:'+(n>max?'var(--red)':n>=max*.9?'#ffc278':col)+';width:'+Math.min(100,n*100/max)+'%"></div></div></div>'
}
function budgets(){
 let s=S(),b=build.stats[current]
 return h('Cartridge')+meter('ROM size',build.size,MAX,'var(--violet)',mib(build.size)+' / 32 MiB')+line('Audio · '+build.audio.count+' clips','<small>'+mib(build.audio.bytes)+' MiB</small>')+meter('Scenes',P.scenes.length,128,'var(--violet)')+h('Active scene')+
 meter('Sprites',b.used,32)+meter('Backgrounds',1,1)+meter('Parallaxes',+(s.sky>=0),1)+meter('Events',s.events.length,64)+meter('Unique tiles',b.count,736)+btn('report','CircuitBoard',build.errors.length?'Fix '+build.errors.length+' issue(s)':'Build details',build.errors.length?'outline bad':'outline')
}
function portableLink(){
 if(!/^https?:$/.test(window.location?.protocol||''))return ''
 return '<a class="portable" href="./EngineBoy-Advance.html" download="EngineBoy-Advance.html" title="Copy the downloaded HTML file to a USB drive. Save your project separately.">'+ico('Download')+'Download for USB</a>'+sep
}
function render(){
 let s=S()
 document.title=P.title+' · EngineBoy Advance'
 $('head').innerHTML='<svg style="width:34px;height:38px" viewBox="0 0 32 36"><path fill="#67e5c1" d="M3 1H29V27L21 35H3Z"/><path fill="#16292f" d="M7 5H25V18H7ZM10 22H13V25H16V28H13V31H10V28H7V25H10ZM20 25H23V28H20ZM24 21H27V24H24Z"/><path fill="#67e5c1" d="M10 8H22V10H10ZM10 12H18V14H10Z"/></svg><h1>EngineBoy Advance</h1>'+sep+
 '<button data-do="project" style="max-width:23vw"><span class="ell">'+esc(P.title)+'</span>'+ico('ChevronDown')+'</button><span class="tag optional">2.5D · Top-down</span>'+gap+
 btn('new','FilePlus','New')+btn('open','FolderOpen','Open')+btn('save','Save','Save','','Download project · Ctrl+S')+sep+btn('play','Play','Play','outline','Play from start · F5')+btn('export','Download','Export GBA','primary')+btn('help','CircleHelp','','','Quick guide')
 let parts=P.scenes.map((sc,i)=>'<button data-do="scene:'+i+'" class="scene '+(i==current?'selected':'')+'">'+img(build.maps[i].a)+'<span class="ell">'+esc(sc.name)+'<small>'+sc.w+' × '+sc.h+' tiles</small></span>'+gap+(P.start.scene==i?ico('Flag'):'')+'</button>').join('')
 let panel=block(line(h('Scenes · '+P.scenes.length),btn('addScene','Plus','','outline','New scene',P.scenes.length>=128))+'<div style="max-height:23vh;overflow:auto">'+parts+'</div>')
 if(mode=='Paint'){
  let ts=tiles.concat(P.tiles),items=ts.map((t,i)=>{
   if((i<tiles.length?+(i>=terrain):+t.layer)!=layer)return ''
   return '<button data-do="tile:'+i+'" title="'+esc(t.name)+'" aria-label="'+esc(t.name)+'" class="swatch '+(pick==i?'selected':'')+'">'+img(tileAt(i).a)+'</button>'
  }).join('')
  let t=tileAt(pick)
  panel+=block(line(h('Tile palette'),btn('importTile','Plus','','outline','Import PNG tiles'))+'<div class="tabs">'+['Ground','Props'].map((l,i)=>btn('layer:'+i,'',l,i==layer?'selected':'')).join('')+'</div><div class="palette">'+items+'</div>'+line('<b class="ell">'+esc(t.name)+'</b>','<small>'+t.w+' × '+t.h+'</small>')+tip((t.b?'Blocks movement. ':'')+(layer?'Click to stamp. Erase any part to remove it.':'Drag to paint. Right-click to erase.'))+btn('importTile','Import','Import tiles','outline'))
 }else if(mode=='Events'){
  panel+=block(line(h('Events'),'<small>'+s.events.length+' / 64</small>')+tip(move>=0?'Click an empty cell to move the event.':'Click the map to add or edit an event.')+stack(s.events.map((e,i)=>'<button data-do="event:'+i+'" class="scene outline">'+ico(e.step?'MapPin':'MessageSquare')+'<span class="ell">'+esc(e.name)+'</span>'+gap+'<small>'+e.x+', '+e.y+'</small></button>').join('')))
 }else if(mode=='Walls')panel+=block(h('Collision')+tip('Red blocks movement. Green overrides a blocked tile. Right-click restores the tile default.')+['Block','Allow','Auto'].map((v,i)=>btn('wall:'+i,['LockKeyhole','Check','RefreshCw'][i],v,brush==v?'selected':'outline')).join(''))
 else panel+=block(h('Player start')+tip('Click a walkable tile to set the starting scene and position.')+btn('project','UserRound','Player settings','outline')+btn('importActor','Import','Import walk sheet','outline'))
 $('left').innerHTML=panel
 $('tools').innerHTML=btn('undo','Undo2','','','Undo · Ctrl+Z',!historyBack.length)+btn('redo','Redo2','','','Redo · Ctrl+Y',!future.length)+sep+
 ['Paint','Walls','Events','Start'].map((v,i)=>btn('mode:'+i,['Pencil','LockKeyhole','MessageSquare','Flag'][i],v,mode==v?'selected':'')).join('')+gap+btn('grid','Grid2X2','',grid?'selected':'','Toggle grid · G')
 $('bottom').innerHTML=(mode=='Paint'?['Pencil','PaintBucket','Eraser'].map((v,i)=>btn('brush:'+i,v,['Brush','Fill','Erase'][i],brush==v?'selected':'',v,i==1&&!!layer)).join(''):'<b>'+mode+'</b>')+gap+'<span id="xy">— , —</span>'+sep+btn('minus','ZoomOut','','','Zoom out')+'<span id="zoom"></span>'+btn('plus','ZoomIn','','','Zoom in')+btn('fit','Maximize2','','','Fit map')
 $('right').innerHTML=block(line(h('Scene settings'),btn('settings','Settings2','','outline','Edit scene'))+line('<h2 class="ell">'+esc(s.name)+'</h2>','<small>'+s.w*16+' × '+s.h*16+'</small>')+btn('audio','Music2','Audio studio','selected')+(s.music?'<small class="ell">♫ '+esc(clipBy(s.music).name)+(s.loop===false?' · Once':' · Loop')+'</small>':'')+btn('bg','Image',s.bg?'Replace background':'Import background','outline')+btn('sky','Mountain',s.sky<0?'Add parallax':'Edit parallax','outline'))+block(budgets())+block(h('Project')+btn('project','UserRound','Player & switches','outline')+btn('importActor','Import','Import walk sheet','outline'))
 $('status').innerHTML='<span class="'+(build.errors.length?'bad':'ok')+'">'+ico(build.errors.length?'TriangleAlert':'Check')+' '+(build.errors.length?'Build needs attention':'Ready')+'</span>'+sep+'GBA · 240 × 160<span class="optional">16 px tiles</span>'+gap+portableLink()+'<span>'+(local?'Local draft saved':'Save a project copy to keep changes')+'</span>'+sep+'EngineBoy Advance 0.2.0'
 paintView();fit()
}
function fit(){
 let scale=zoom||Math.max(.5,Math.min((space.clientWidth-48)/board.width,(space.clientHeight-48)/board.height))
 board.style.width=Math.floor(board.width*scale)+'px';board.style.height=Math.floor(board.height*scale)+'px'
 $('zoom').textContent=zoom?zoom+'×':'Fit'
}
new ResizeObserver(()=>{if(build)fit()}).observe(space)
function sprite(g,id,x,y,d=0,f=0){
 if(id<0)return
 g.drawImage(actorAt(id).a,f*16,d*24,16,24,x,y-8,16,24)
}
function sceneArt(g,s,a,l=0,t=0,w=s.w*16,v=s.h*16){
 g.fillStyle='#000';g.fillRect(0,0,w,v)
 if(s.sky>=0){let sky=skyAt(s.sky).a;for(let y=-(t>>1)%128;y<v;y+=128)for(let x=-(l>>1)%128;x<w;x+=128)g.drawImage(sky,x,y)}
 g.drawImage(a,-l,-t)
}
function paintView(){
 let s=S(),data=drag?stampData(s):build.maps[current]
 // Draw the map natively. Overlay lines are rendered at higher resolution.
 let w=s.w*16,v=s.h*16
 if(board.width!=w*3||board.height!=v*3){board.width=w*3;board.height=v*3}
 let g=ctx(board);g.setTransform(3,0,0,3,0,0);g.imageSmoothingEnabled=false
 sceneArt(g,s,data.a)
 let arr=[...s.events]
 if(P.start.scene==current)arr.push(P.start)
 arr.sort((a,b)=>a.y-b.y).forEach(e=>sprite(g,e.actor,e.x*16,e.y*16,e.dir))
 if(grid||mode=='Walls'){
  g.fillStyle='#19233755'
  for(let x=0;x<w;x+=16)g.fillRect(x,0,1/3,v)
  for(let y=0;y<v;y+=16)g.fillRect(0,y,w,1/3)
 }
 if(mode=='Walls')data.wall.forEach((v,i)=>{g.fillStyle=v?'#ff365989':'#38ffbf66';if(v||s.walls[i]==0)g.fillRect(i%s.w*16,(i/s.w|0)*16,16,16)})
 function mark(x,y,color,w=1,h=1){g.strokeStyle=color;g.lineWidth=1;g.strokeRect(x*16+.5,y*16+.5,w*16-1,h*16-1)}
 if(mode=='Events'||mode=='Start')arr.forEach(e=>{mark(e.x,e.y,e==P.start?'#65ffda':e.step?'#e1aaff':'#ffdd60')})
 if(hover){
  let [x,y]=hover,t=tileAt(pick)
  if(mode=='Paint'&&brush=='Pencil'){g.globalAlpha=.72;g.drawImage(t.a,x*16,y*16);g.globalAlpha=1;mark(x,y,'white',t.w,t.h)}
  else mark(x,y,'white')
 }
}
Object.assign(acts,{
 scene:i=>{current=i;zoom=0;move=-1;render()},
 mode:i=>{mode=['Paint','Walls','Events','Start'][i];brush=i==1?'Block':'Pencil';move=-1;render()},
 grid:()=>{grid=!grid;render()},layer:i=>{layer=i;pick=i?terrain:0;brush='Pencil';render()},
 tile:i=>{pick=i;brush='Pencil';render()},brush:i=>{brush=['Pencil','PaintBucket','Eraser'][i];render()},
 wall:i=>{brush=['Block','Allow','Auto'][i];render()},
 minus:()=>{zoom=Math.max(.5,(zoom||board.clientWidth/(S().w*16))-.5);zoom=Math.round(zoom*2)/2;fit()},
 plus:()=>{zoom=Math.min(8,Math.round((zoom||board.clientWidth/(S().w*16))*2)/2+.5);fit()},
 fit:()=>{zoom=0;fit()}
})
function cell(e){let r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*S().w/r.width),y=Math.floor((e.clientY-r.top)*S().h/r.height);return x>=0&&y>=0&&x<S().w&&y<S().h?[x,y]:null}
function put(x,y){
 let s=S(),i=y*s.w+x,erase=drag.erase||brush=='Eraser'
 if(mode=='Walls')s.walls[i]=drag.erase||brush=='Auto'?-1:+(brush=='Block')
 else if(!layer){
  let old=s.ground[i],v=erase?(s.bg?8:0):pick
  if(old==v)return
  if(brush=='PaintBucket'&&!erase){
   let q=[i]
   while(q.length){let z=q.pop();if(s.ground[z]!=old)continue;s.ground[z]=v;q.push(z+s.w,z-s.w);if(z%s.w)q.push(z-1);if(z%s.w<s.w-1)q.push(z+1)}
  }else s.ground[i]=v
 }else{
  let t=tileAt(pick),w=erase?1:t.w,h=erase?1:t.h
  if(x+w>s.w||y+h>s.h)return
  s.props.forEach((id,j)=>{if(id<0)return;let p=tileAt(id),u=j%s.w,v=j/s.w|0;if(x<u+p.w&&x+w>u&&y<v+p.h&&y+h>v)s.props[j]=-1})
  if(!erase)s.props[i]=pick
 }
}
board.oncontextmenu=e=>e.preventDefault()
board.onpointerdown=e=>{
 let c=cell(e);if(!c||drag)return
 let [x,y]=c,s=S(),i=s.events.findIndex(a=>a.x==x&&a.y==y)
 if(mode=='Events'){
  if(move>=0){if(i>=0)return toast('Choose an empty cell.');edit(()=>Object.assign(s.events[move],{x,y}))}
  else eventDialog(i,x,y)
 }else if(mode=='Start'){
  if(build.maps[current].wall[y*s.w+x]||i>=0&&!s.events[i].step)return toast('Choose a walkable tile.')
  edit(()=>Object.assign(P.start,{scene:current,x,y}));toast('Starting point updated.')
 }else{
  remember();board.setPointerCapture(e.pointerId);drag={erase:e.button==2,last:c};put(x,y);paintView()
 }
}
board.onpointermove=e=>{
 let c=cell(e);if(!c)return
 if(hover&&String(hover)==String(c))return
 hover=c;$('xy').textContent=c.join(' , ')
 if(drag&&brush!='PaintBucket'){
  let [x,y]=drag.last,dx=c[0]-x,dy=c[1]-y,n=Math.max(Math.abs(dx),Math.abs(dy))
  if(layer&&!drag.erase&&brush=='Pencil'&&tileAt(pick).w>1)return
  for(let i=1;i<=n;i++)put(x+Math.round(dx*i/n),y+Math.round(dy*i/n))
  drag.last=c
 }
 paintView()
}
board.onpointerleave=()=>{hover=null;paintView()}
board.onlostpointercapture=()=>{if(drag)refresh()}

