const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync('EngineBoy-Advance.html','utf8')
const controller = html.split('<script id="startup-controller">')[1].split('</script>')[0]
const art = Buffer.from(html.match(/id="startup-art" src="data:image\/png;base64,([^"]+)"/)[1],'base64')
assert.deepEqual(art,fs.readFileSync('assets/EngineBoy-Advance-Splash.png'))
const home=fs.readFileSync('index.html','utf8')
assert(!home.includes('http-equiv="refresh"'))
assert(home.includes('href="./EngineBoy-Advance.html"'))
assert(home.includes('download="EngineBoy-Advance.html"'))
assert(home.includes('href="make-a-gba-game.html"'))
assert(home.includes('id="demo"'))
assert(home.includes('href="site/pad.svg"'))
assert(home.includes('src="site/demo.js"'))
assert(fs.existsSync('site/demo.js'))
function run(mode, reduced=false) {
 const listeners={},timeouts=new Map(),classes=new Set()
 const on=(key,fn)=>listeners[key]=fn
 const panel={showModal(){this.open=true},close(){this.open=false},remove(){this.removed=true},classList:{add(c){classes.add(c)}},addEventListener:on}
 const image={complete:mode!=='failure',naturalWidth:1672,addEventListener:on}
 const context={
  document:{getElementById:id=>id==='startup'?panel:image},
  window:{matchMedia:()=>({matches:reduced}),addEventListener:on,removeEventListener(k){delete listeners[k]}},
  setTimeout(fn,delay){timeouts.set(delay,fn);return delay},clearTimeout(delay){timeouts.delete(delay)}
 }
 vm.runInNewContext(controller,context)
 assert(panel.open)
 if(mode==='failure')listeners.error()
 else {
  assert(classes.has('ready'))
  if(mode==='auto')timeouts.get(3200)()
  else if(mode==='click')listeners.click()
  else listeners.keydown({key:mode,preventDefault(){},stopImmediatePropagation(){}})
  if(!reduced){assert(classes.has('leaving'));timeouts.get(200)()}
 }
 assert(!panel.open&&panel.removed&&!listeners.keydown)
}
for(const mode of ['auto','click','Escape','Enter',' ','failure']){run(mode);run(mode,true)}
console.log('PASS embedded art, web entry, auto-dismissal, clicks, keys, reduced motion and error recovery')
