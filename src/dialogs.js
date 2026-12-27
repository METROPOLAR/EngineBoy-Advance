const val=id=>$(id).value.trim(),num=id=>Number(val(id)),cancel=btn('close','','Cancel'),done=(text='Apply')=>cancel+btn('apply','Check',text,'primary')
function commit(fn){edit(fn);modal.close()}
function yes(title,body,ok,fn){
 show(title,tip(body),done(ok))
 acts.apply=fn
}
acts.project=()=>{
 show('Project settings',field('Game title','title',P.title,'text','maxlength="60"')+select('Player walk sheet','hero',actorNames(),P.start.actor)+h('Story switches')+tip('Give each switch a name. All start off. Refer to them by name in events or by number in commands.')+'<div id="flags" class="stack">'+P.flags.map((f,i)=>field('Switch '+(i+1),'f'+i,f)).join('')+'</div>'+btn('flag','Plus','Add switch','outline')+tip('Renderer · Angled top-down, 16 px grid. One SRAM save slot.'),done())
 let n=P.flags.length
 acts.flag=()=>{if(n==32)return message('All 32 switches are in use.');$('flags').insertAdjacentHTML('beforeend',field('Switch '+(n+1),'f'+n,'Switch '+(n+1)));$('f'+n++).focus()}
 acts.apply=()=>commit(()=>{P.title=val('title')||'Untitled';P.start.actor=num('hero');P.flags=Array.from({length:n},(_,i)=>val('f'+i)||'Switch '+(i+1))})
}
function sceneDialog(fresh){
 let s=fresh?scene('Scene '+(P.scenes.length+1)):S()
 show(fresh?'Create scene':'Scene settings',field('Scene name','sn',s.name)+row(field('Width · 15–32 tiles','sw',s.w,'number')+field('Height · 10–32 tiles','sh',s.h,'number'))+tip('Maps larger than 15 × 10 scroll with the player. Shrinking crops the right and bottom edges.')+(fresh?select('Base terrain','ground',names(tiles.slice(0,terrain)),0):row(btn('duplicate','Copy','Duplicate','outline','',P.scenes.length>=128)+btn('deleteScene','Trash2','Delete','bad outline','',P.scenes.length==1||P.start.scene==current)))+(!fresh&&P.start.scene==current?tip('Move the player start to another scene before deleting this one.'):'')+(s.bg?btn('removeBg','Trash2','Remove background','outline'):''),done(fresh?'Create scene':'Apply'))
 acts.apply=()=>{
  let w=num('sw'),v=num('sh'),name=val('sn')||s.name
  if(!Number.isInteger(w)||!Number.isInteger(v)||w<15||w>32||v<10||v>32)return message('Choose whole numbers within the ranges.')
  if(!fresh&&s.bg&&(s.w!=w||s.h!=v))return message('Remove the background before resizing.')
  if(!fresh&&[...s.events,...(P.start.scene==current?[P.start]:[])].some(e=>e.x>=w||e.y>=v))return message('Move events and the start inside the new bounds first.')
  commit(()=>{
   if(fresh){current=P.scenes.push(scene(name,w,v,num('ground')))-1;zoom=0;return}
   let next=scene(name,w,v)
   for(let y=0;y<Math.min(s.h,v);y++)for(let x=0;x<Math.min(s.w,w);x++)for(let l of ['ground','walls','props'])next[l][y*w+x]=s[l][y*s.w+x]
   Object.assign(s,next,{events:s.events,sky:s.sky,bg:s.bg})
  })
 }
 acts.duplicate=()=>commit(()=>{let c=clone(s);c.name+=' copy';current=P.scenes.push(c)-1})
 acts.removeBg=()=>commit(()=>s.bg=null)
 acts.deleteScene=()=>{
  let warps=P.scenes.flatMap((c,i)=>i==current?[]:c.events.flatMap(e=>e.actions.filter(a=>a.type=='warp')))
  if(warps.some(a=>a.scene==current))return message('Remove transfers to this scene first.')
  yes('Delete scene?',s.name+' and all its events will be removed.','Delete',()=>commit(()=>{
   P.scenes.splice(current,1);if(P.start.scene>current)P.start.scene--
   warps.forEach(a=>{if(a.scene>current)a.scene--});current=0
  }))
 }
}
acts.settings=()=>sceneDialog(false);acts.addScene=()=>sceneDialog(true)
const types=['say','warp','set','if','tone','code','sound','music'],labels=['Show dialogue','Transfer player','Set switch','If switch → next page or action','Play chime','Custom commands','Play sound','Change music']
function freshAction(i){return [say(''),warp(current,1,1),{type:'set',flag:0,value:1},{type:'if',flag:0,value:1},{type:'tone',note:2},{type:'code',text:'tone 2\nsay Hello!'},{type:'sound',clip:P.audio.clips[0]?.id||0},{type:'music',clip:S().music||0,loop:true}][i]}
function eventDialog(i,x,y){
 let s=S(),fresh=i<0
 if(fresh&&s.events.length>=64)return toast('Scene event limit reached.')
 let e=fresh?{x,y,name:'Event '+(s.events.length+1),actor:-1,step:false,dir:0,actions:[say('Hello!')]}:clone(s.events[i])
 let a=e.actions
 show('Event · '+e.x+', '+e.y,field('Event name','en',e.name)+row(select('Trigger','trigger',['A · face and interact','Step on tile'],+e.step)+select('Sprite','who',['None · map object',...actorNames()],e.actor,-1)+select('Facing','face',['Down','Left','Right','Up'],e.dir))+
 tip('Interaction events block their cell. Step events need a walkable tile. Dialogue wraps at 28 characters, three lines per page.')+line(h('Action sequence'),'<small>Runs from top to bottom</small>')+'<div class="stack" id="seq"></div>'+row(select('Add action','kind',labels,0)+btn('append','Plus','Add','outline')),(!fresh?btn('deleteEvent','Trash2','Delete','bad')+btn('move','Move','Move','outline')+gap:'')+done('Save event'),610)
 function list(){
  $('seq').innerHTML=a.map((action,j)=>{
   const t=action.type
   let content=''
   if(t=='say'||t=='code')content='<textarea id="txt'+j+'" maxlength="2048">'+esc(action.text)+'</textarea>'+(t=='code'?tip('One command per line. Use say Hello, tone 0–4, set 1 1 or if 1 0. Switch numbers start at 1. No JavaScript runs.'):'')
   if(t=='warp')content=row(select('Destination','dest'+j,sceneNames(),action.scene)+coord('X','xx'+j,action.x,31)+coord('Y','yy'+j,action.y,31))+tip('Click a tile to choose the landing point. Red cells are blocked.')+'<canvas class="landing" id="landing'+j+'"></canvas>'
   if(t=='set'||t=='if')content=row(select('Switch','flag'+j,P.flags,action.flag)+select('Value','value'+j,['Off','On'],action.value))+(t=='if'?tip('Only the next action or single dialogue page is conditional.'):'')
   if(t=='say')content+=clipSelect('Typing sound','voice'+j,action.voice??-1,P.audio,true,'Silent')
   if(t=='sound'||t=='music')content=row(clipSelect(t=='sound'?'Sound effect':'Music clip','sound'+j,action.clip,P.audio,false,t=='sound'?'Stop effect':'Stop music')+(t=='music'?select('Playback','repeat'+j,['Once','Loop'],+action.loop):'')+btn('hear:'+j,'Play','','outline','Listen'))
   if(t=='tone')content=select('Pitch','note'+j,['Low','Soft','Middle','Bright','High'],action.note)
   return '<div class="card stack">'+row('<b>'+(j+1)+' · '+labels[types.indexOf(t)]+'</b>'+gap+btn('up:'+j,'ArrowUp','','','Move up',!j)+btn('down:'+j,'ArrowDown','','','Move down',j==a.length-1)+btn('del:'+j,'Trash2','','','Remove action'))+content+'</div>'
  }).join('')
  a.forEach((v,j)=>{
   if(v.type!='warp')return
   let el=$('landing'+j),dest=$('dest'+j),x=$('xx'+j),y=$('yy'+j)
   function preview(){
    let i=Number(dest.value),sc=P.scenes[i],map=build.maps[i]
    el.width=sc.w*16;el.height=sc.h*16
    let g=ctx(el);sceneArt(g,sc,map.a)
    for(let e of sc.events)sprite(g,e.actor,e.x*16,e.y*16,e.dir)
    g.fillStyle='#ff253756'
    map.wall.forEach((wall,z)=>{if(wall)g.fillRect(z%sc.w*16,(z/sc.w|0)*16,16,16)})
    for(let e of sc.events)if(!e.step)g.fillRect(e.x*16,e.y*16,16,16)
    g.lineWidth=2;g.strokeStyle='#fcfffa';g.strokeRect(+x.value*16+1,+y.value*16+1,14,14)
    g.strokeStyle='#18273d';g.lineWidth=1;g.strokeRect(+x.value*16+2.5,+y.value*16+2.5,11,11)
   }
   el.onclick=ev=>{let b=el.getBoundingClientRect();x.value=Math.floor((ev.clientX-b.left)/b.width*el.width/16);y.value=Math.floor((ev.clientY-b.top)/b.height*el.height/16);preview()}
   dest.onchange=x.oninput=y.oninput=preview;preview()
  })
 }
 function sync(){
  a.forEach((v,j)=>{
   if(v.type=='say'||v.type=='code')v.text=val('txt'+j)
   if(v.type=='warp')Object.assign(v,{scene:num('dest'+j),x:num('xx'+j),y:num('yy'+j)})
   if(v.type=='set'||v.type=='if')Object.assign(v,{flag:num('flag'+j),value:num('value'+j)})
   if(v.type=='say')v.voice=num('voice'+j)
   if(v.type=='music'||v.type=='sound')v.clip=num('sound'+j)
   if(v.type=='music')v.loop=!!num('repeat'+j)
   if(v.type=='tone')v.note=num('note'+j)
  })
 }
 list()
 acts.hear=j=>playClip('preview',num('sound'+j))
 acts.append=()=>{sync();if(a.length>=64)return message('Maximum 64 actions.');a.push(freshAction(num('kind')));list();$('kind').scrollIntoView({block:'center'})}
 acts.del=j=>{sync();a.splice(j,1);list()}
 function shift(j,d){sync();a.splice(j+d,0,a.splice(j,1)[0]);list()}
 acts.up=j=>shift(j,-1);acts.down=j=>shift(j,1)
 function accept(moving){
  sync();commands(a)
  if(a.some(t=>t.type=='warp'&&(!Number.isInteger(t.x)||!Number.isInteger(t.y)||t.x<0||t.y<0||t.x>31||t.y>31)))return message('Use whole coordinates from 0 to 31.')
  Object.assign(e,{name:val('en')||'Event',actor:num('who'),step:!!num('trigger'),dir:num('face')})
  if(e.actor>=0&&s.events.filter((v,j)=>j!=i&&v.actor>=0).length>=31)return message('All 31 event sprites are used.')
  commit(()=>{s.events[fresh?s.events.length:i]=e})
  if(moving){move=i;render();toast('Click an empty cell.')}
 }
 acts.apply=()=>accept(false);acts.move=()=>accept(true)
 acts.deleteEvent=()=>commit(()=>s.events.splice(i,1))
}
acts.event=i=>eventDialog(i)
function report(exporting){
 let b=build
 let rows=b.stats.map((r,i)=>'<div class="card stack">'+line('<b class="ell">'+esc(P.scenes[i].name)+'</b>',mib(r.bytes)+' MiB')+tip(r.used+'/32 sprites · '+r.count+'/736 tiles · '+P.scenes[i].events.length+'/64 events<br>'+r.colors+' background colors · '+r.spriteColors+' sprite colors')+'</div>').join('')
 show(exporting?'Export Game Boy Advance ROM':'Build details',meter('ROM · '+b.size.toLocaleString()+' bytes',b.size,MAX,'var(--violet)',mib(b.size)+' / 32 MiB')+tip('Audio · '+b.audio.count+' clips · '+b.audio.bytes.toLocaleString()+' bytes. Shared clips count once.')+tip('Engine, font and audio table · '+mib(25100)+' MiB. Includes all scenes and the sprites used in each. Unused library art stays in the project.')+
 (b.errors.map(t=>'<p class="bad">'+esc(t)+'</p>').join('')||'<strong>All build checks passed.</strong>')+b.warn.map(t=>'<p class="warn">'+esc(t)+'</p>').join('')+tip(P.scenes.length+' / 128 scenes · '+P.scenes.length+' / 128 map backgrounds · '+P.scenes.filter(s=>s.sky>=0).length+' / 128 parallax layers · '+P.flags.length+' / 32 switches')+rows+
 tip('These are EngineBoy Advance limits. Each scene uses one composed background, an optional half-speed parallax and a dialogue layer. Up to 253 opaque colors per palette. Player included in sprite count. A single SRAM slot saves the player and switches. A changed project starts a fresh game.'),cancel+btn('download','Download','Download .gba','primary','',!!b.errors.length),560)
}
acts.report=()=>report(false);acts.export=()=>report(true)
function download(data,ext){
 let a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}))
 a.href=u;a.download=(P.title.replace(/[^a-zA-Z0-9_-]+/g,'_')||'Game')+ext;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
acts.download=()=>{download(build.rom(),'.gba');modal.close();toast('ROM download requested.')}
acts.save=()=>{download(JSON.stringify(P),'.engineboyadvance');dirty=false;toast('Project download requested. Keep the .engineboyadvance file for editing.')}
function file(accept,fn){
 let input=$('file')
 if(modal.open){input=input.cloneNode();input.removeAttribute('id');modal.appendChild(input);input.oncancel=()=>input.remove()}
 input.value='';input.accept=accept
 input.onchange=async()=>{if(input.parentNode===modal)input.remove();try{let f=input.files[0];if(f)await fn(f)}catch(err){message('Could not open file. '+err.message)}}
 input.click()
}
function loadImage(url){
 return new Promise((ok,fail)=>{
  if(typeof url!='string'||!url.startsWith('data:image/png;base64,'))return fail(Error('Choose a PNG file.'))
  if(images.has(url))return ok(images.get(url))
  let a=new Image()
  a.onload=()=>{if(a.width>1024||a.height>1024)return fail(Error('Maximum import size is 1024 × 1024.'))
   let c=cv(a.width,a.height);ctx(c).drawImage(a,0,0);images.set(url,c);ok(c)}
  a.onerror=()=>fail(Error('Invalid PNG.'));a.src=url
 })
}
function png(fn){
 file('image/png',async f=>{
  let url=await new Promise((ok,fail)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(f)})
  let a=await loadImage(url)
  fn({name:f.name.replace(/\.png$/i,''),url},a)
 })
}
acts.importTile=()=>png((item,a)=>{
 if(a.width%16||a.height%16||a.width*a.height>256*256)throw Error('Use 16 px multiples and at most 256 tiles per import.')
 show('Import tiles',tip(a.width+' × '+a.height+' PNG. Tiles are sliced from left to right, then top to bottom.')+select('Layer','il',['Ground','Props'],layer)+select('Collision','ib',['Walkable','Blocked'],layer),done('Import'))
 acts.apply=()=>commit(()=>{
  layer=num('il');pick=tiles.length+P.tiles.length;brush='Pencil';mode='Paint'
  for(let y=0;y<a.height;y+=16)for(let x=0;x<a.width;x+=16){
   let c=cv(16,16);ctx(c).drawImage(a,-x,-y);let url=c.toDataURL();images.set(url,c)
   P.tiles.push({name:item.name+' '+(x/16+1)+','+(y/16+1),url,layer,w:1,h:1,b:num('ib')})
  }
 })
})
acts.bg=()=>png((item,a)=>{
 let s=S()
 if(a.width!=s.w*16||a.height!=s.h*16)throw Error('Use a '+s.w*16+' × '+s.h*16+' PNG matching this scene.')
 yes('Use this background?','This replaces the ground paint. Props, collision overrides and events stay in place. Undo restores the previous map.','Use background',()=>commit(()=>{s.bg=item.url;s.ground.fill(8)}))
})
acts.sky=()=>{
 show('Parallax',select('Repeating back layer','sky',['None',...names(skies.concat(P.skies))],S().sky,-1)+tip('Paint Open sky on the Ground layer to reveal the parallax beneath transparent areas. It scrolls at half camera speed on larger maps.')+btn('importSky','Import','Import 128 × 128 PNG','outline'),done())
 acts.apply=()=>commit(()=>S().sky=num('sky'))
}
acts.importSky=()=>png((item,a)=>{
 if(a.width!=128||a.height!=128)throw Error('Use a 128 × 128 PNG.')
 commit(()=>S().sky=skies.length+P.skies.push(item)-1)
})
acts.importActor=()=>{
 show('Import a character',tip('Use a transparent 48 × 96 PNG with twelve 16 × 24 frames. Rows are Down, Left, Right, Up. Columns are Idle, Left step, Right step.')+tip('You can assign this character to the player or to an event.'),cancel+btn('sheet','Import','Choose PNG','primary'))
}
acts.sheet=()=>png((item,a)=>{
 if(a.width!=48||a.height!=96)throw Error('Expected a 48 × 96 PNG.')
 show('Add character',field('Character name','an',item.name)+select('Use as','assignment',['Player','Event sprite library'],0),done('Add character'))
 acts.apply=()=>commit(()=>{item.name=val('an')||'Character';let id=actors.length+P.actors.push(item)-1;if(!num('assignment'))P.start.actor=id})
})
acts.help=()=>show('Getting started',h('1 · Explore Willow & Tide')+tip('Play, then press Z to talk to Fern. Walk around her to the chest by the river. Face it and press Z. Cross the bridge, face the inn door from below and press Z.')+h('2 · Draw your world')+tip('New starts a blank map. Choose Ground or Props, then paint. Right-click erases. Walls shows collision. Click Start to set the player. G toggles the grid. Ctrl+Z undoes changes.')+h('3 · Create a story')+tip('Click Events, then click a tile. Choose an interaction or step trigger. Add dialogue, chimes, conditions and transfers. Name switches in project settings. Coordinates start at 0,0 in the upper left.')+h('4 · Add sound')+tip('Open Audio studio on the right. Import music or design an effect, assign it to the scene or a game action, and apply. Add Play sound or Change music inside events. During dialogue, press Z once to reveal the rest and again to continue.')+h('5 · Take the editor offline')+tip('On the web, choose Download for USB in the bottom bar. Copy the HTML file to your drive and open it in a browser. Use Save to bring your project file along too.')+h('6 · Save & export')+tip('Save downloads an editable .engineboyadvance project including imported images. Open reloads it. The local draft is a convenience only. Export GBA checks each scene before creating the ROM.')+h('Controls')+tip('Arrows move, Z interacts, Z or X advances text. Enter saves. On GBA use the D-pad, A, B and Start. Hold Select at boot to ignore your save. See README for import sizes and limits.'),btn('close','Check','Got it','primary'))

