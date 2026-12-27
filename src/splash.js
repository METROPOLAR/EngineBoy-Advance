// The editor boots behind this modal. No project data or ROM bytes are involved.
;(() => {
 const panel = document.getElementById('startup')
 const art = document.getElementById('startup-art')
 if (typeof panel.showModal !== 'function') return
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
 let timer, closing = false
 function close() {
  clearTimeout(timer)
  window.removeEventListener('keydown', onKey, true)
  if (panel.open) panel.close()
  panel.remove()
 }
 function dismiss() {
  if (closing) return
  closing = true
  clearTimeout(timer)
  if (reduced) return close()
  panel.classList.add('leaving')
  timer = setTimeout(close, 200)
 }
 function onKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.key === 'Tab' || e.key.length > 1 && !['Enter','Escape'].includes(e.key)) return
  e.preventDefault()
  e.stopImmediatePropagation()
  dismiss()
 }
 function ready() {
  if (closing || !panel.open) return
  if (!art.naturalWidth) return close()
  clearTimeout(timer)
  panel.classList.add('ready')
  timer = setTimeout(dismiss, 3200)
 }
 panel.addEventListener('click', dismiss)
 panel.addEventListener('cancel', e => { e.preventDefault(); dismiss() })
 panel.showModal()
 window.addEventListener('keydown', onKey, true)
 timer = setTimeout(close, 8000)
 if (art.complete) ready()
 else {
  art.addEventListener('load', ready, {once:true})
  art.addEventListener('error', close, {once:true})
 }
})()
