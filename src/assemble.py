from pathlib import Path
import base64
d=Path(__file__).resolve().parent
def read(n):return (d/n).read_text()
setup="const binary='"+base64.b64encode((d/'runtime.gba').read_bytes()).decode()+"',icons="+read('icons.json')+";\n"
js=setup+'\n'.join(read(f+'.js') for f in ('art','compiler','editor','dialogs','audio','play'))
art=base64.b64encode((d.parent/'assets'/'EngineBoy-Advance-Splash.png').read_bytes()).decode('ascii')
(d.parent/'EngineBoy-Advance.html').write_text(read('shell.html').replace('/*STYLE*/',read('style.css')).replace('/*ENGINE*/',js).replace('/*LICENSE*/',read('lucide-LICENSE.txt')).replace('/*SPLASH*/',read('splash.js')).replace('/*ART*/',art))
