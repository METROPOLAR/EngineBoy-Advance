const assert=require('node:assert/strict'),fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas')
const store=new Map(),elements={}
global.Image=Image
global.window={}
global.document={
 getElementById(id){
 if(!elements[id]){
 let e=['screen','board'].includes(id)?createCanvas(240,160):{}
 Object.assign(e,{clientWidth:960,clientHeight:630,style:{},close(){this.open=false},showModal(){this.open=true},scrollIntoView(){}})
 elements[id]=e
 }
 return elements[id]
 },
 createElement:()=>createCanvas(1,1),
 addEventListener(){}
}
global.ResizeObserver=class{observe(){}}
global.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
let code=fs.readFileSync('EngineBoy-Advance.html','utf8').split('<script>')[1].split('</script>')[0]
eval(code+`
;(async()=>{
let old=project(false);delete old.audio;old.version=1;let legacy=await validate(old)
let full=P;P=legacy
assert.equal(P.audio.speed,0);assert.equal(compile().audio.bytes,0)
P=full
let samples=Float32Array.from({length:RATE},(_,i)=>Math.sin(i*Math.PI/32)*.5)
const encoded=convertPCM({duration:1,numberOfChannels:2,getChannelData(){return samples}})
let sound={id:6,name:'Test tone',pcm:encoded,volume:60}
assert.equal(pcm(sound).length,16384)
assert.equal(pcm(sound)[16],38);assert.equal(pcm(sound)[48],-38)
let base=compile().size
P.audio.clips.push(sound);assert.equal(compile().size,base)
P.scenes[0].music=6;P.scenes[0].loop=true
P.scenes[1].music=6;P.scenes[1].loop=true
let main=compile();assert.equal(main.size-base,16384)
let binaryData=main.rom(),dv=new DataView(binaryData.buffer)
let off=dv.getUint32(23048+6*8,true)
assert.equal(dv.getUint32(23048+6*8+4,true),RATE)
assert.equal(binaryData[off+16],38)
assert.equal(binaryData[off+48],218)
if(process.env.TEST_ROM)fs.writeFileSync(process.env.TEST_ROM,binaryData)
let copy=await validate(clone(P));assert.deepEqual(copy,P)
P.scenes[0].events[0].actions.unshift({type:'music',clip:0,loop:false},{type:'sound',clip:4})
assert.equal(compile().audio.bytes,main.audio.bytes)
game=initGame()
playKey('z');assert.equal(game.letter,1);tick(game);tick(game);assert.equal(game.letter,2);playKey('z');assert.equal(game.letter,game.text.length);playKey('z');assert.equal(game.text,'')
assert.equal(commands([{type:'say',text:'words '.repeat(60),voice:2}]).at(-1).voice,2)
assert.equal(compile().errors.length,0)
let bad=clone(P);bad.audio.clips.pop();await assert.rejects(validate(bad))
let calls=[]
global.AudioContext=class{
 createBuffer(c,n,f){assert.equal(f,16384);return {getChannelData:()=>new Float32Array(n)}}
 createGain(){return {connect(){},gain:{}}}
 createBufferSource(){return {connect(){},start(){calls.push('start')},stop(){calls.push('stop')}}}
}
musicFor(0);musicFor(1);assert.equal(calls.length,1);assert(sources.get('music').loop)
game=initGame();playKey('z');assert(!sources.has('music'));assert(sources.has('voice'));assert(sources.has('effect'))
silence();assert.equal(sources.size,0)
console.log('PASS migration, PCM, clip packing, validation, typing, voice, playback and actions')
})().catch(err=>{console.error(err);process.exitCode=1})
`)
