from pathlib import Path
import base64
d=Path(__file__).resolve().parent
def read(n):return (d/n).read_text()
license_text = (d.parent / 'LICENSE').read_text(encoding='utf-8')
# Keep the runtime notice inside its existing 16 KiB slot, before the project data.
runtime = (d / 'runtime.gba').read_bytes() + b'\nEngineBoy Advance runtime\n' + license_text.encode('utf-8')
if len(runtime) > 16384:
    raise ValueError('Runtime and license exceed the 16 KiB ROM reservation')
setup="const binary='"+base64.b64encode(runtime).decode()+"',icons="+read('icons.json')+";\n"
js=setup+'\n'.join(read(f+'.js') for f in ('art','compiler','editor','dialogs','audio','play'))
art=base64.b64encode((d.parent/'assets'/'EngineBoy-Advance-Splash.png').read_bytes()).decode('ascii')
notices = 'EngineBoy Advance software\n' + license_text + '\nIcons\n' + read('lucide-LICENSE.txt')
(d.parent/'EngineBoy-Advance.html').write_text(read('shell.html').replace('/*STYLE*/',read('style.css')).replace('/*ENGINE*/',js).replace('/*LICENSE*/',notices).replace('/*SPLASH*/',read('splash.js')).replace('/*ART*/',art))
