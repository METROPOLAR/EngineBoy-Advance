// The demo has no access to editor drafts or cartridge saves.
const $=id=>document.getElementById(id)
const display=$('screen'), startButton=$('begin'), controls=$('controls')
let game, build, frame, last
function loop(now){
 if(!game)return
 last=Math.max(last,now-90)
 while(now-last>=1000/60){tick(game);last+=1000/60}
 drawPlay(game)
 const line=game.text||''
 if($('speech').textContent!==line)$('speech').textContent=line
 frame=requestAnimationFrame(loop)
}
function active(on){
 display.hidden=controls.hidden=!on
 startButton.hidden=$('still').hidden=on
 ;(on?display:startButton).focus({preventScroll:true})
}
startButton.hidden=false
startButton.onclick=()=>{
 P=project(true)
 build={maps:P.scenes.map(stampData)}
 game=initGame()
 try{unlock()}catch{}
 active(true)
 last=performance.now()
 loop(last)
}
$('end').onclick=()=>{
 cancelAnimationFrame(frame)
 game=null
 silence()
 $('speech').textContent=''
 active(false)
}
function press(k){
 if(!game)return
 if(k.startsWith('arrow')){
  game.keys.add(k)
  if(!game.walk&&!game.text)tick(game)
 }else playKey(k)
}
$('console').addEventListener('keydown',e=>{
 if(!game||e.altKey||e.ctrlKey||e.metaKey)return
 let k=e.key.toLowerCase()
 if(k==='escape')return $('end').click()
 if(k.startsWith('arrow')||['z','x'].includes(k)||(k===' '&&e.target===display)){
  e.preventDefault()
  if(!e.repeat)press(k)
 }
})
window.addEventListener('keyup',e=>game?.keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>game?.keys.clear())
$('console').addEventListener('focusout',()=>game?.keys.clear())
for(const button of controls.querySelectorAll('[data-key]')){
 const k=button.dataset.key
 button.onpointerdown=e=>{
  e.preventDefault()
  display.focus({preventScroll:true})
  button.setPointerCapture(e.pointerId)
  press(k)
 }
 button.onlostpointercapture=()=>game?.keys.delete(k)
 button.onclick=e=>{
  if(e.detail===0){press(k);game?.keys.delete(k)}
 }
}
