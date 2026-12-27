const assert=require('node:assert/strict'),fs=require('fs'),{createCanvas,Image}=require('@napi-rs/canvas')
const dir=fs.mkdtempSync(require('os').tmpdir()+'/engineboy-advance-')
console.log('Test exports',dir)
const store=new Map(),elements={}
global.Image=Image
global.window={}
global.document={
 getElementById(id){
 if(!elements[id]){if(id.startsWith('dest'))return {value:0};
 let e=(['screen','board'].includes(id)||id.startsWith('landing'))?createCanvas(240,160):{}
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
assert.equal(build.errors.length,0)
window.location={protocol:'https:'}
assert(portableLink().includes('download="EngineBoy-Advance.html"'))
assert(portableLink().includes('href="./EngineBoy-Advance.html"'))
window.location={protocol:'file:'}
assert.equal(portableLink(),'')
assert.equal(build.size,build.rom().length)
assert($('head').innerHTML.includes('EngineBoy Advance'))
assert(document.title.endsWith(' · EngineBoy Advance'))
localStorage.setItem('EngineBoy.game.'+build.hash, JSON.stringify({x:4}))
assert.equal(readSave().x,4)
store.delete('EngineBoy.game.'+build.hash)
if(process.env.LEGACY_PROJECT){
 const original=P
 P=await validate(JSON.parse(fs.readFileSync(process.env.LEGACY_PROJECT,'utf8')))
 assert.deepEqual(compile().rom(),build.rom())
 P=original
}
assert($('left').innerHTML.includes('Willowbank'))
assert.equal(JSON.stringify(await validate(clone(P))),JSON.stringify(P))
let rom=build.rom()
assert.equal((rom.slice(160,190).reduce((a,b)=>a+b)+25)&255,0)
fs.writeFileSync(dir+'/game.gba',rom)
fs.writeFileSync(dir+'/demo.engineboyadvance',JSON.stringify(P))
for(let fn of ['audio','help','project','settings','sky','report','export','new','importActor','addScene']){acts[fn]();assert(modal.open);modal.close()}
for(let i=0;i<5;i++){acts.event(i);assert(modal.open);modal.close()}
for(let i=0;i<4;i++)acts.mode(i)
acts.mode(0);acts.tile(2)
remember();drag={erase:false};put(7,6);refresh()
assert(build.errors.length);acts.undo();assert(!build.errors.length);acts.redo();assert(build.errors.length);acts.undo()
game=initGame()
drawPlay(game)
fs.writeFileSync(dir+'/play.png',$('screen').toBuffer('image/png'))
function go(str){
 for(let k of str){
  if(k=='a'){playKey('z');continue}
  let key='arrow'+({d:'down',r:'right',l:'left',u:'up'})[k];game.keys.add(key);tick(game);game.keys.clear();for(let i=0;i<8;i++)tick(game)
 }
}
go('a');assert(game.text.startsWith('A brass'));drawPlay(game)
fs.writeFileSync(dir+'/dialogue.png',$('screen').toBuffer('image/png'))
go('aardda');assert(game.text.startsWith('You found'))
go('aauurrrrrrrruua');assert.equal(game.scene,1)
go('uuua');assert(game.text.startsWith('You made it'))
go('aa');playKey('enter');assert.equal(JSON.parse(localStorage.getItem(saveKey())).scene,1)
go('addddd');assert.equal(game.scene,0)
game=initGame();go('rrrrrrrrruua');assert(game.text.startsWith('Locked'))
P=project(false);P.scenes[0]=scene('Large sky',32,32,8);S().sky=0;refresh()
assert(!build.errors.length)
assert.equal(commands([{type:'code',text:'set 1 1\\nif 1 1\\nsay Great'}]).length,3)
assert.throws(()=>commands([{type:'if',flag:0,value:1}]))
let url=actors[0].a.toDataURL();P.actors.push({name:'Tester',url});P.start.actor=actors.length
await validate(P);refresh();assert(!build.errors.length)
P.scenes=Array.from({length:128},()=>scene('Plain'));refresh();assert(!build.errors.length)
console.log('PASS - project, build, dialogs, paint, history, play, quest, switch, warp, custom actor, 128 scenes')
})().catch(err=>{console.error(err);process.exitCode=1})
`)
