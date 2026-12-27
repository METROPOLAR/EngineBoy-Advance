import subprocess, re, pathlib
import tempfile, os, shutil
folder=tempfile.TemporaryDirectory()
rom=pathlib.Path(__file__).resolve().parents[1]/'Examples'/'Willow-and-Tide.gba'
assert rom.read_bytes()[0x7f6:0x7f8] == bytes([0xe4,0x43]), 'Update the input breakpoint after rebuilding the runtime'
shutil.copy(rom,folder.name+'/game.gba')
def run(actions):
 commands=['break 0x080007f6','continue']
 for act in actions:
  if act=='?':
   commands.extend(['x/1 0x03000268 5','x/2 0x0600fc02 28','x/2 0x07000000 12'])
   continue
  keys={'r':16,'l':32,'u':64,'d':128,'a':1,'s':8}
  commands.extend(['w/r r4 '+str(1023-keys[act]),'continue'])
  commands.extend(['continue']*(8 if act in 'udlr' else 1))
 commands.extend(['quit',''])
 raw=subprocess.check_output([os.environ.get('MGBA','mgba'),'-d','game.gba'],cwd=folder.name,timeout=25,env=dict(os.environ,SDL_VIDEODRIVER='dummy',SDL_AUDIODRIVER='dummy'),input='\n'.join(commands),text=True)
 lines=raw.splitlines()
 result=[]
 for i,line in enumerate(lines):
  if line.startswith('0x03000268:'):
   v=bytes.fromhex(line[11:])
   t=''.join(chr(int(x,16)+31) for l in lines[i+1:i+5] for x in l[11:].split()).strip()
   result.append((list(v),t))
 print(result)
 return result

a=run('?aa?arddaa?a?uurrrrrrrruua?uuuaa?as?')
assert a[1][1].startswith('A brass key')
assert a[2][1].startswith('You found')
assert a[3][0][4]==1 and a[4][0][:3]==[1,7,7]
assert a[5][1].startswith('You made it')
assert a[6][1].startswith('Game saved')
b=run('?ddddd?')
assert b[0][0][:3]==[1,7,4] and b[1][0][:3]==[0,16,5]
print('ROM TESTS OK')
