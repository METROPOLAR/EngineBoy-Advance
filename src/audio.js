// Audio clips are immutable. Projects store signed 8-bit mono as base64.
const RATE=16384
const cueNames=['Footstep','Blocked move','Save game','Page advance']
function encodePCM(data){
 data=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
 let str=''
 for(let i=0;i<data.length;i+=8192)str+=String.fromCharCode(...data.subarray(i,i+8192))
 return btoa(str)
}
function decodePCM(str){
 let raw=atob(str),a=new Int8Array(raw.length)
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i)
 return a
}
function convertPCM(buffer){
 const n=Math.floor(buffer.duration*RATE/16)*16
 if(n<16||n>MAX)throw Error('Choose a clip between 1 ms and 32 MiB after conversion.')
 const out=new Int8Array(n),channels=[]
 for(let i=0;i<buffer.numberOfChannels;i++)channels.push(buffer.getChannelData(i))
 for(let i=0;i<n;i++){
  let sum=0
  for(let a of channels)sum+=a[i]
  out[i]=Math.max(-127,Math.min(127,Math.round(sum*127/channels.length)))
 }
 return encodePCM(out)
}
// Single-pulse effect designer. No note sequences or external soundfonts.
function pulse(wave,hz,end,ms){
 let out=new Int8Array(Math.max(16,Math.round(RATE*ms/16000)*16)),phase=0,seed=377
 for(let i=0;i<out.length;i++){
  let t=i/out.length
  phase=(phase+(hz+(end-hz)*t)/RATE)%1
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  let amp=[Math.sin(phase*Math.PI*2),phase<.5?.7:-.7,1-4*Math.abs(.5-phase),seed/2147483648-1][wave]
  out[i]=Math.round(115*amp*Math.min(1,i/16)*(1-t)**2)
 }
 return encodePCM(out)
}
function defaultsAudio(migrate=false){
 const clips=[['Soft blip',0,800,540,47,38],['Bright click',2,1340,1880,40,38],['Boot tap',3,90,90,54,30],['Thud',0,230,65,136,54],['Pickup',1,420,1450,166,43]].map(([name,w,h,e,t,volume],i)=>({id:i+1,name,volume,pcm:pulse(w,h,e,t)}))
 return {clips,voice:migrate?0:1,speed:migrate?0:2,every:2,cues:[0,0,0,0]}
}
function migrateAudio(p){
 if(p.version===1){p.version=2;p.audio=defaultsAudio(true)}
 return p
}
function validClip(audio,id){return id===0||audio.clips.some(c=>c.id===id)}
function validateAudio(p){
 let a=p.audio,ids=new Set()
 ensure(a&&Array.isArray(a.clips)&&a.clips.length<=255)
 for(let c of a.clips){
  ensure(between(c.id,1,255)&&!ids.has(c.id)&&typeof c.name=='string'&&between(c.volume,0,100)&&typeof c.pcm=='string')
  let len=atob(c.pcm).length
  ensure(len&&len%16===0&&len<=MAX)
  ids.add(c.id)
 }
 ensure(between(a.speed,0,4)&&between(a.every,1,5)&&validClip(a,a.voice)&&a.cues.length===4&&a.cues.every(i=>validClip(a,i)))
 for(let s of p.scenes){
  ensure(validClip(a,s.music??0)&&(s.loop===undefined||typeof s.loop=='boolean'))
  for(let e of s.events)for(let v of e.actions){
   if(['sound','music'].includes(v.type))ensure(validClip(a,v.clip)&&(v.type!='music'||typeof v.loop=='boolean'))
   if(v.type=='say')ensure(v.voice==null||v.voice===-1||validClip(a,v.voice))
  }
 }
}
const clipBy=(id,a=P.audio)=>a.clips.find(c=>c.id===id)
const duration=c=>(Math.floor(c.pcm.length*3/4)-(c.pcm.endsWith('==')?2:c.pcm.endsWith('=')?1:0))/RATE
let pcmCache=new WeakMap()
function pcm(c){
 if(!pcmCache.has(c)){
  let data=decodePCM(c.pcm)
  for(let i=0;i<data.length;i++)data[i]=Math.round(data[i]*c.volume/100)
  pcmCache.set(c,data)
 }
 return pcmCache.get(c)
}
function audioRefs(p){
 const used=new Set(p.audio.cues)
 if(p.audio.speed)used.add(p.audio.voice)
 for(let s of p.scenes){
  used.add(s.music||0)
  for(let e of s.events)for(let a of e.actions){
   if(a.type=='music'||a.type=='sound')used.add(a.clip)
   if(a.type=='say'&&a.voice>0&&p.audio.speed)used.add(a.voice)
  }
 }
 used.delete(0)
 return used
}
function packAudio(add){
 let table=new Uint32Array(512),bytes=0,used=audioRefs(P)
 add(table);add(new Uint8Array(P.audio.cues))
 for(let c of P.audio.clips)if(used.has(c.id)){
  let samples=pcm(c)
  table[2*c.id]=add(samples);table[2*c.id+1]=samples.length
  bytes+=samples.length
 }
 return {bytes,count:used.size}
}
const sources=new Map(),webBuffers=new WeakMap()
function stopChannel(slot){
 let prev=sources.get(slot)
 if(prev){prev.stop();sources.delete(slot)}
}
function silence(){for(let slot of [...sources.keys()])stopChannel(slot)}
function unlock(){
 if(typeof AudioContext=='undefined')return
 audioCtx??=new AudioContext()
 if(audioCtx.state=='suspended')audioCtx.resume().catch(()=>{})
}
function playClip(slot,id,loop=false,keep=false,a=P.audio){
 let c=clipBy(id,a),prev=sources.get(slot)
 if(keep&&prev&&prev.clip===c){prev.loop=loop;return}
 stopChannel(slot)
 if(!c||!c.volume||typeof AudioContext=='undefined')return
 try{
  unlock()
  if(!webBuffers.has(c)){
   let samples=pcm(c),buf=audioCtx.createBuffer(1,samples.length,RATE),f=buf.getChannelData(0)
   for(let i=0;i<samples.length;i++)f[i]=samples[i]/128
   webBuffers.set(c,buf)
  }
  let n=audioCtx.createBufferSource(),gain=audioCtx.createGain()
  gain.gain.value=.5;n.buffer=webBuffers.get(c);n.loop=loop;n.clip=c
  n.connect(gain);gain.connect(audioCtx.destination)
  n.onended=()=>{if(sources.get(slot)===n)sources.delete(slot);gain.disconnect()}
  sources.set(slot,n);n.start()
  if(slot=='voice')n.stop(audioCtx.currentTime+1280/RATE)
 }catch(err){message('Audio unavailable. '+err.message)}
}
function musicFor(scene,keep=true){let s=P.scenes[scene];playClip('music',s.music||0,s.loop!==false,keep)}
function cue(i){if(P.audio.cues[i])playClip('effect',P.audio.cues[i])}
function clipSelect(label,id,value,a=P.audio,inherit=false,zero='None'){
 let choices=[...(inherit?[[-1,'Project default']]:[]),[0,zero],...a.clips.map(c=>[c.id,c.name])]
 return '<label class="grow">'+label+'<select id="'+id+'">'+choices.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
}
function audioDialog(){
 let a={...P.audio,clips:[...P.audio.clips],cues:[...P.audio.cues]},s=S(),music=s.music||0,loop=s.loop!==false,selected=music||a.clips[0]?.id||0
 let busy=false
 function read(){
  music=num('track');loop=!!num('repeat')
  a.voice=num('chat');a.speed=num('delay');a.every=num('cadence')+1
  a.cues=cueNames.map((_,i)=>num('cue'+i))
 }
 function draw(){
  let c=clipBy(selected,a)
  let ref=audioRefs({...P,audio:a,scenes:P.scenes.map(r=>r===s?{...s,music}:r)})
  let bytes=a.clips.reduce((n,t)=>n+(ref.has(t.id)?duration(t)*RATE:0),0)
  let details=c?'<canvas id="waveform" width="1120" height="80" style="width:100%;height:40px;border-radius:4px" aria-label="Clip waveform"></canvas>'+row(field('Clip name','clipName',c.name,'text','maxlength="60"')+field('Volume · 0–100%','volume',c.volume,'number','min="0" max="100"'))+
   line('<small>'+duration(c).toFixed(3)+' seconds · '+(duration(c)*16).toFixed(2)+' KiB</small>',row(btn('previewClip','Play','Listen','outline')+btn('removeClip','Trash2','','bad','Delete unused clip'))):tip('Import an audio file or create an effect.')
  show('Audio studio',line(h('Clip library · '+a.clips.length+' / 255'),row(btn('makeFx','Sparkles','Create effect','outline')+btn('importAudio','Import','Import audio','primary')))+
   '<div class="stack card">'+clipSelect('Edit clip','chosen',selected,a,false,'Choose a clip')+details+'<div id="designer"></div><small id="importStatus">WAV, MP3 or other browser-supported audio. Converted locally to 16,384 Hz mono. Only assigned clips enter the ROM.</small></div>'+
   h('Music · '+esc(s.name))+row(clipSelect('Scene soundtrack','track',music,a,false,'Silence')+select('Playback','repeat',['Once','Loop'],+loop)+btn('listenMusic','Play','','outline','Preview music'))+
   line(h('Dialogue · all scenes'),btn('voicePreview','Play','Hear typing','outline'))+row(clipSelect('Typing sound','chat',a.voice,a)+select('Text speed','delay',['Instant','Fast','Normal','Relaxed','Slow'],a.speed)+select('Play sound','cadence',['Each letter','Every 2 letters','Every 3 letters','Every 4 letters','Every 5 letters'],a.every-1))+
   tip('Override the typing sound in any Show dialogue action. Blips use the first 78 ms of the clip. Instant text is silent.')+
   h('Action sounds · all scenes')+row(cueNames.slice(0,2).map((name,i)=>clipSelect(name,'cue'+i,a.cues[i],a)).join(''))+row(cueNames.slice(2).map((name,i)=>clipSelect(name,'cue'+(2+i),a.cues[2+i],a)).join(''))+
   tip('Use Play sound or Change music in an event to trigger a clip at a specific point.'),btn('stopPreview','Square','Stop')+'<small id="audioBytes">'+mib(bytes)+' MiB in ROM</small>'+gap+done('Apply audio'),650)
  $('chosen').onchange=()=>{read();selected=num('chosen');draw()}
  if(c){
   function waveform(){
    const canvas=$('waveform'),g=canvas.getContext?.('2d')
    if(!g)return
    let data=pcm(c),w=canvas.width,mid=canvas.height/2
    g.fillStyle='#192731';g.fillRect(0,0,w,2*mid)
    g.fillStyle='#67e5c1'
    for(let i=0;i<w;i++){
     let start=Math.floor(i*data.length/w),end=Math.ceil((i+1)*data.length/w),lo=0,hi=0
     for(let j=start;j<end;j++){lo=Math.min(lo,data[j]);hi=Math.max(hi,data[j])}
     g.fillRect(i,mid-hi*mid/128,1,1+(hi-lo)*mid/128)
    }
   }
   waveform()
   function update(){
    let vol=num('volume')
    if(!Number.isInteger(vol)||vol<0||vol>100){vol=Math.max(0,Math.min(100,Math.round(vol)||0));$('volume').value=vol}
    c={...c,name:val('clipName')||c.name,volume:vol}
    a.clips[a.clips.findIndex(k=>k.id==c.id)]=c
    waveform()
    for(let menu of modal.querySelectorAll('select'))if(['chosen','track','chat','cue0','cue1','cue2','cue3'].includes(menu.id))for(let o of menu.options)if(+o.value==selected)o.textContent=c.name
   }
   $('volume').onchange=$('clipName').onchange=update
  }
  for(let name of ['track','repeat','chat','delay','cadence','cue0','cue1','cue2','cue3'])$(name).onchange=()=>{read();draw()}
  acts.voicePreview=()=>{
   if(!a.speed||!a.voice)return message('Choose a typing sound and a text speed other than Instant.')
   let source=pcm(clipBy(a.voice,a)),stride=Math.round(RATE*a.speed*a.every/60)
   let length=Math.ceil(RATE*1.35/16)*16,sample=new Int8Array(length)
   for(let i=0;i<length;i+=stride)sample.set(source.subarray(0,Math.min(stride,1280,length-i)),i)
   playClip('preview',1,false,false,{clips:[{id:1,volume:100,pcm:encodePCM(sample)}]})
  }
  acts.previewClip=()=>playClip('preview',selected,false,false,a)
  acts.listenMusic=()=>playClip('preview',num('track'),!!num('repeat'),false,a)
  acts.stopPreview=()=>stopChannel('preview')
  acts.removeClip=()=>{
   read()
   let linked=ref.has(selected)||a.voice===selected||P.scenes.some(sc=>sc.events.some(e=>e.actions.some(v=>v.voice===selected)))
   if(linked)return message('Unassign this clip from scenes, dialogue and actions first.')
   a.clips=a.clips.filter(c=>c.id!==selected);selected=a.clips[0]?.id||0;stopChannel('preview');draw()
  }
  acts.apply=()=>{
   if(busy)return message('Wait for conversion to finish.')
   read();stopChannel('preview');commit(()=>{P.audio=a;Object.assign(s,{music,loop})})
  }
 }
 function insert(name,data,volume){
  if(a.clips.length>=255)throw Error('All 255 clip slots are in use.')
  let id=1;while(clipBy(id,a))id++
  let unique=name,j=2;while(a.clips.some(c=>c.name===unique))unique=name+' '+j++
  a.clips.push({name:unique,id,volume,pcm:data});selected=id;draw()
 }
 acts.importAudio=()=>{
  if(busy)return
  read()
  file('audio/*,.wav,.mp3,.ogg,.m4a,.flac',async f=>{
   if(f.size>100*1024*1024)throw Error('Use an audio file under 100 MiB.')
   busy=true
   try{
    $('importStatus').textContent='Converting '+f.name+'…'
    let decoder=new OfflineAudioContext(1,1,RATE)
    let data=await decoder.decodeAudioData(await f.arrayBuffer())
    if(modal.open&&acts.importAudio===importHandler){
     read();insert(f.name.replace(/\.[^.]+$/,''),convertPCM(data),data.duration>2?60:80)
     $('importStatus').textContent='Imported. Assign this clip below or use it in an event, then apply audio.'
    }
   }catch(err){throw Error('Conversion failed. Try a PCM WAV. '+err.message)}
   finally{busy=false}
  })
 }
 const importHandler=acts.importAudio
 acts.makeFx=()=>{
  read()
  $('designer').innerHTML=stack(h('Effect designer')+row(select('Wave','wave',['Sine','Square','Triangle','Noise'],2)+field('Start Hz','f1',480,'number')+field('End Hz','f2',900,'number')+field('Duration ms','ms',120,'number'))+row(btn('testFx','Play','Preview','outline')+btn('addFx','Plus','Add to clips','selected')))
 }
 function design(){
  let values=[num('f1'),num('f2'),num('ms')]
  if(!between(values[0],20,6000)||!between(values[1],20,6000)||!between(values[2],5,3000))throw Error('Use whole frequencies from 20–6000 Hz and a length of 5–3000 ms.')
  return pulse(num('wave'),...values)
 }
 acts.testFx=()=>playClip('preview',1,false,false,{clips:[{id:1,volume:60,pcm:design()}]})
 acts.addFx=()=>{read();insert('Effect',design(),60)}
 draw()
}
acts.audio=audioDialog

const digests=new WeakMap()
function audioDigest(a){
 return {...a,clips:a.clips.map(c=>{
  if(!digests.has(c)){
   let h=5381;for(let i=0;i<c.pcm.length;i++)h=(Math.imul(h,33)^c.pcm.charCodeAt(i))>>>0
   digests.set(c,h)
  }
  return {...c,pcm:digests.get(c)}
 })}
}
