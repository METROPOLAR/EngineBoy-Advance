// Original starter kit. All positions are in native pixels.
const cv=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
const ctx=a=>a.getContext('2d')
const tiles=[],actors=[],skies=[]
function draw(w,h,fn){
 const a=cv(w,h),g=ctx(a)
 let seed=711
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const rnd=n=>((seed=seed*16807%2147483647)%n)
 const oval=(x,y,w,h,c)=>{for(let i=-h;i<=h;i++){let b=Math.round(w*Math.sqrt(1-i*i/(h*h)));r(x-b,y+i,b*2+1,1,c)}}
 fn(r,rnd,oval,g);return a
}
const dark='#233348',leaf='#296754',gold='#ffd276',bark='#814a36',mint='#bdeb70',cream='#fff0bb'
function tile(name,b,fn,w=1,h=1){tiles.push({name,b,a:draw(w*16,h*16,fn),w,h})}
tile('Meadow',0,(r,n)=>{r(0,0,16,16,'#87c965');for(let i=0;i<15;i++)r(n(16),n(16),n(2)+1,1,i%3?'#7fc361':'#9bd56d')})
tile('Footpath',0,(r,n)=>{r(0,0,16,16,'#efc485');for(let i=0;i<13;i++)r(n(16),n(16),n(3)+1,1,i%3?'#e4b779':'#ffda96')})
tile('River',1,(r,n)=>{r(0,0,16,16,'#4499ba');for(let i=0;i<12;i++)r(n(16),n(16),n(6)+2,1,i%3?'#50aecc':'#3987ae');r(4,5,4,1,'#93e3df');r(8,4,2,1,'#93e3df')})
tile('Boardwalk',0,(r,n)=>{r(0,0,16,16,bark);for(let y=0;y<16;y+=4){r(0,y,16,3,'#da8853');r(0,y,16,1,gold);r(n(8),y+2,6,1,'#ba6b42');for(let x of [1,14])r(x,y+1,1,1,dark)}})
tile('Flagstone',0,(r,n)=>{r(0,0,16,16,'#8e8690');for(let y=0;y<16;y+=8)for(let x=0;x<16;x+=8){r(x,y,7,7,'#c7bbb0');r(x+1,y,5,1,'#f1debe');r(x+2,y+5,4,1,'#b2a7a5')}})
tile('Floor',0,(r,n)=>{r(0,0,16,16,'#874939');for(let x=0;x<16;x+=4){r(x,0,3,16,'#bc7149');r(x,n(8),1,7,'#ed9a62');r(x,n(16),3,1,bark)}})
tile('Rug',0,r=>{r(0,0,16,16,'#ac4349');for(let i=0;i<16;i++){r(i,i,1,1,'#d66554');r(15-i,i,1,1,'#d66554')}})
tile('Deep grass',0,(r,n)=>{r(0,0,16,16,'#539f5c');for(let i=0;i<20;i++)r(n(16),n(16),2,2,i%2?'#76ba5b':'#489358')})
tile('Open sky',0,()=>{})
const terrain=tiles.length
tile('Pine',1,(r,n,o)=>{
 o(15,28,14,3,'#376c50');r(11,14,10,17,dark);r(13,15,6,15,bark);r(14,15,2,14,'#ce8147')
 function clump(x,y,w,h){
 o(x,y,w,h,'#204853');o(x,y-1,w-1,h-1,'#28705a');o(x,y-3,w-2,h-2,'#35915b');o(x-1,y-4,w-4,h-3,'#66b755')
 for(let j=0;j<7;j++)r(x+n(w)-w/2|0,y-3-n(4),2,2,j%2?'#87ca54':'#a7d95a')
 }
 clump(15,15,15,11);clump(8,17,8,7);clump(23,16,8,7);clump(15,11,11,10);clump(15,18,8,7)
},2,2)
for(let [name,colors] of [['Cottage',['#833944','#c34d40','#ed7247','#ffab5b']],['Inn',['#374271','#496092','#598eb0','#88cada']]]){
 tile(name,1,(r,n,o)=>{
 r(3,27,58,21,dark);r(5,28,54,18,'#d79560');r(5,31,54,12,cream)
 for(let x of [5,27,35,56])r(x,28,3,18,bark)
 for(let x of [11,43]){
 r(x-1,31,12,11,bark);r(x,32,10,8,dark);r(x+1,33,8,5,'#61a0af');r(x+2,33,6,2,'#a4e6d3');r(x+4,32,2,8,bark);r(x-2,40,14,2,'#cb7346')
 }
 r(26,30,12,18,dark);r(28,32,8,15,bark);r(29,32,2,14,'#bd6c44');r(33,38,2,2,gold)
 r(0,24,64,5,dark)
 for(let y=1;y<26;y++){
 let x=12-Math.floor(y/2);r(x,y,64-2*x,1,dark);if(y<3)continue
 r(x+2,y,60-2*x,1,colors[[0,1,2,2,3][y%5]])
 for(let j=x+3+n(2);j<60-x;j+=7)r(j,y,1,1,colors[1])
 }
 r(10,2,44,2,colors[3]);r(46,0,7,12,dark);r(47,1,5,10,'#b66850');r(45,1,9,3,bark)
 for(let i=0;i<12;i++){r(32-i,18+i,i*2,1,dark);if(i>2)r(34-i,18+i,i*2-4,1,'#ffcb86')}
 r(30,24,4,4,bark)
 },4,3)
}
tile('Hedge',1,(r,n,o)=>{o(7,10,7,5,leaf);o(7,8,7,5,'#318853');for(let i=0;i<19;i++)r(2+n(11),4+n(6),3,2,i%2?'#61af52':'#a4d761')})
tile('Fence',1,(r)=>{r(0,7,16,5,bark);r(0,7,16,2,gold);for(let x of [1,11]){r(x,4,4,11,bark);r(x+1,4,2,9,'#dc9056');r(x,4,4,2,cream)}})
tile('Boulder',1,(r,n,o)=>{o(8,10,7,5,'#405560');o(7,9,6,5,'#7f8e98');o(6,7,4,3,'#b6beba');r(4,5,5,2,'#e0dbbd')})
tile('Daisies',0,(r,n)=>{for(let [x,y] of [[4,4],[12,7],[6,11]]){r(x,y,1,4,leaf);r(x-2,y+2,2,1,leaf);r(x-2,y-1,5,3,cream);r(x-1,y-2,3,5,cream);r(x,y,1,1,'#f57b34')}})
tile('Poppies',0,(r,n)=>{for(let i=0;i<7;i++){let x=n(13)+1,y=n(11)+2;r(x,y,2,4,leaf);r(x-1,y-1,4,3,'#d64948');r(x,y-1,2,1,'#ffa364')}})
tile('Tufts',0,(r,n)=>{for(let i=0;i<12;i++){let x=n(14),y=n(13);r(x,y,1,3,'#4c9656');r(x+1,y+1,1,2,mint)}})
tile('Sign',1,r=>{r(6,4,4,12,bark);r(1,2,14,9,dark);r(2,3,12,6,gold);r(4,5,8,1,bark);r(4,7,5,1,bark)})
tile('Chest',1,r=>{r(1,4,14,11,dark);r(2,5,12,9,'#be5438');r(2,6,12,2,gold);r(1,9,14,1,bark);r(6,8,4,4,gold);r(7,9,2,2,dark)})
tile('Wall',1,(r)=>{r(0,0,16,16,dark);for(let i=0;i<4;i++){r(0,i*4,16,3,'#716477');r(i%2*8,i*4,1,3,dark);r(1,i*4,14,1,'#a59690')}})
tile('Lantern',1,(r)=>{r(6,2,4,14,dark);r(3,1,10,10,dark);r(4,3,8,6,gold);r(6,3,4,6,cream)})
tile('Lilies',0,(r,n,o)=>{o(5,10,5,3,leaf);o(5,9,5,3,'#7bc860');o(11,4,4,2,'#72b755');r(4,6,4,3,'#ff9b9f');r(5,5,2,3,cream)})
for(let [name,hair,coat,light,skin] of [
 ['Rowan','#783a33','#21678a','#4dd9d0','#ffc390'],['Fern','#344153','#8c3555','#fa7365','#ffbf86'],['Sage','#e2c282','#446355','#9cca63','#ad6441'],['Ash','#c8c2c3','#54418c','#b195fa','#e99a5c'],['Ember','#973b32','#a44e28','#ffb332','#f5b879']]){
 let a=draw(48,96,(r,n,o,g)=>{
 for(let d=0;d<4;d++)for(let f=0;f<3;f++){
 g.save();g.translate(f*16,d*24)
 if(d==2){g.translate(16,0);g.scale(-1,1)}
 let side=d==1||d==2
 for(let j of [0,1]){let x=(side?5:3)+j*(side?2:6)+(side&&f?(j?-2:2):0),y=18+(f==j+1?-2:0);r(x,y,4,6,dark);r(x,y+3,3,2,bark)}
 if(f)g.translate(0,-1)
 o(7,15,side?4:6,5,dark);r(side?5:3,12,side?6:9,7,coat);r(4,13,7,2,light)
 r(3,12,10,2,'#e45238');r(5,13,5,2,'#ff9b48')
 for(let x of side?[7]:[2,11]){r(x,15,3,4,dark);r(x,15,2,3,light);r(x,18,2,2,skin)}
 o(7,7,7,6,dark);o(7,6,6,5,hair);r(3,2,8,2,hair);r(4,2,5,1,gold)
 if(d!=3){
 r(side?1:3,7,side?7:9,4,skin);r(side?2:4,10,side?5:7,2,skin)
 for(let x of side?[3]:[4,9]){r(x,7,2,3,dark);r(x,7,1,1,cream)}
 r(side?6:7,6,2,2,hair);r(side?7:11,6,2,3,hair)
 }
 r(1,4,13,2,coat);r(side?0:2,5,10,1,light);r(9,3,3,3,gold);g.restore()
 }
 });actors.push({a,name})
}
skies.push({name:'High clouds',a:draw(128,128,(r,n,o)=>{r(0,0,128,128,'#589ac0');for(let i=0;i<18;i++){let x=n(128),y=n(128);o(x,y,19,4,'#aadae3');o(x-4,y-3,10,5,'#fff3d8')}})})
function scene(name,w=15,h=10,fill=0){return {name,w,h,ground:Array(w*h).fill(fill),props:Array(w*h).fill(-1),walls:Array(w*h).fill(-1),events:[],sky:-1,bg:null}}
const say=text=>({type:'say',text}),warp=(scene,x,y)=>({type:'warp',scene,x,y})
function project(demo){
 let s=scene(demo?'Willowbank':'First scene',demo?21:15,demo?14:10)
 let p={version:2,audio:defaultsAudio(),title:demo?'Willow & Tide':'My Adventure',start:{scene:0,x:7,y:6,actor:0},scenes:[s],flags:['Brass key'],tiles:[],actors:[],skies:[]}
 if(!demo)return p
 p.audio.cues=[3,4,2,0]
 let h=scene('Beacon House',15,10,5)
 p.scenes.push(h)
 const put=(x,y,t)=>s.props[y*s.w+x]=t
 for(let y=0;y<14;y++)for(let x=0;x<21;x++){
 let i=y*21+x
 if(x==7||y==6||x==4&&y>=4&&y<=6||x==16&&y>=4&&y<=6)s.ground[i]=1
 else if((x*13+y*7)%11==1)put(x,y,17)
 else if((x*7+y*13)%17==0)put(x,y,15)
 if(x>=10&&x<=12){s.ground[i]=y==6?3:2;put(x,y,-1)}
 if((x==9||x==13)&&y!=6&&y%3==0)put(x,y,12)
 }
 for(let x of [0,2,4,6,8,13,15,17,19])for(let y of [0,12])put(x,y,9)
 for(let y of [2,4,7,9])for(let x of [0,19])put(x,y,9)
 for(let x of [2,3,5,6,14,15,17,18])put(x,5,13)
 put(2,2,10);put(14,2,11);put(5,4,16);put(8,5,18);put(11,3,22);put(12,9,22)
 for(let x of [2,4,14,16])put(x,8,9)
 for(let x of [3,5,6,8,14,16,18])put(x,11,16)
 put(8,9,19);put(17,7,14);put(9,7,15)
 for(let [i,id] of s.props.entries()){if(id==9||id==10||id==11){let t=tiles[id];for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++)if(x||y)s.props[i+y*21+x]=-1}}
 s.events=[
 {name:'Fern',x:7,y:7,actor:1,dir:3,step:false,actions:[say('A brass key washed ashore. Try the chest south of the sign!')]},
 {name:'Old sign',x:8,y:5,actor:-1,dir:0,step:false,actions:[say('Beacon House - across the bridge.')]},
 {name:'Key chest',x:8,y:9,actor:-1,dir:0,step:false,actions:[{type:'if',flag:0,value:1},say('The chest is empty.'),{type:'if',flag:0,value:0},{type:'sound',clip:5},{type:'if',flag:0,value:0},say('You found a brass key!'),{type:'set',flag:0,value:1}]},
 {name:'Beacon door',x:16,y:4,actor:-1,dir:0,step:false,actions:[{type:'if',flag:0,value:0},say('Locked. A brass key might fit.'),{type:'if',flag:0,value:1},warp(1,7,7)]},
 {name:'Sage',x:5,y:5,actor:2,dir:0,step:false,actions:[say('I keep the garden green.')]}
 ]
 for(let y=0;y<10;y++)for(let x=0;x<15;x++){
 let i=y*15+x
 if(x==0||x==14||y<2||y==9&&x!=7)h.props[i]=20
 else if(x>=5&&x<=9)h.ground[i]=6
 }
 for(let i of [32,42,107,117])h.props[i]=21
 h.events=[{name:'Return',x:7,y:9,actor:-1,dir:0,step:true,actions:[warp(0,16,5)]},{name:'Keeper',x:7,y:3,actor:3,dir:0,step:false,actions:[{...say('You made it! The beacon shines again. Thank you, friend.'),voice:2},{type:'tone',note:4}]}]
 return p
}
