// EngineBoy Advance - mode 0, 8bpp. The exporter appends the world at file offset 0x4000.
#include <stdint.h>
typedef uint8_t u8;
typedef uint16_t u16;
typedef uint32_t u32;
#define REG(n) (*(volatile u16*)(0x04000000+(n)))
#define ROM ((const u8*)0x08000000)
#define ROOT (ROM+16384)
#define VR ((volatile u16*)0x06000000)
#define UI (VR+31*1024)
#define OBJ ((volatile u16*)0x07000000)
#define SAVE ((volatile u8*)0x0e000000)
const char saveType[] __attribute__((used))="SRAM_V113";
typedef struct {u8 x,y,step,dir; u32 sprite,script;} Event;
typedef struct {u8 w,h,n,par; u32 pal,tiles,length,map,sky,collision,events,hero; u8 music,loop,pad1,pad2;} Scene;
typedef struct {u32 id;u8 scene,x,y,dir,flags[32];u32 checksum;} State;
#include "mixer.h"
static State s;
static const Scene *room;
static const Event *events;
static const u8 *pc;
static int px,py,walking,foot,box;
static const int dx[]={0,-1,1,0},dy[]={1,0,0,-1};
static void copy(volatile u16 *dst,u32 offset,int bytes){
 const u16 *src=(const u16*)(ROM+offset);
 while(bytes>0){*dst++=*src++;bytes-=2;}
}
static u32 read32(const u8 *p){return *(const u32*)p;}
static int limit(int a,int hi){return a<0?0:a>hi?hi:a;}
static void clear(void){for(int i=0;i<32*20;i++)UI[i]=0;box=0;}
static const u8 *letters;
static int tx,ty,interval,countdown,voice,spacing,ticks;
static void reveal(int all){
 while(*letters&&ty<19){
  u8 c=*letters++;
  if(c==10){ty++;tx=1;continue;}
  if(tx<29)UI[ty*32+tx++]=c-31;
  if(!all&&voice&&c>32){
   if(!ticks)play(2,voice,0,0);
   if(++ticks>=spacing)ticks=0;
  }
  if(!all)break;
 }
 if(!*letters||ty>=19){letters=0;UI[19*32+28]='>'-31;}
 countdown=interval;
}
static void say(const u8 *t,int id,int delay,int every){
 for(int i=15*32;i<20*32;i++)UI[i]=1;
 tx=1;ty=16;box=1;letters=t;voice=id;interval=delay;spacing=every;ticks=0;
 reveal(!delay);
}
static void load(void){
 REG(0)=128;
 room=(const Scene*)(ROM+read32(ROOT+8+s.scene*4));
 play(0,room->music,room->loop,1);
 events=(const Event*)(ROM+room->events);
 copy((volatile u16*)0x05000000,room->pal,1024);
 copy(VR+96*32,room->tiles,room->length);
 copy(VR+26*1024,room->map,8192);
 copy(VR+30*1024,room->sky,2048);
 REG(8)=31<<8|128;
 REG(10)=26<<8|128|2|3<<14;
 REG(12)=30<<8|128|3;
 px=s.x*16;py=s.y*16;walking=0;
 clear();
}
static u32 cached[32];
static void actor(int slot,u32 offset,int frame,int x,int y,int z){
 offset+=frame*512;if(cached[slot]!=offset){copy(VR+32768+slot*256,offset,512);cached[slot]=offset;}
 OBJ[z*4]=(y&255)|0xa000;
 OBJ[z*4+1]=(x&511)|0x8000;
 OBJ[z*4+2]=slot*16|1024;
}
static void render(void){
 int l=limit(px-112,16*room->w-240),t=limit(py-72,16*room->h-160);
 REG(20)=l;REG(22)=t;REG(24)=l/2;REG(26)=t/2;
 int n=0,hero=0,slot=1;
 for(int i=0;i<room->n;i++){
  const Event *e=events+i;
  if(!e->sprite)continue;
  int x=e->x*16-l,y=e->y*16-t-16;
  if(x<=-16||x>=240||y<=-32||y>=160)continue;
  if(!hero&&py>=e->y*16){
   actor(0,room->hero,s.dir*3+(walking?foot:0),px-l,py-t-16,n++);hero=1;
  }
  actor(slot++, e->sprite,e->dir*3,x,y,n);n++;
 }
 if(!hero)actor(0,room->hero,s.dir*3+(walking?foot:0),px-l,py-t-16,n++);
 for(;n<128;n++)OBJ[n*4]=512;
 REG(0)=0x1340|(room->par?1024:0);
}
static const Event *at(int x,int y){
 for(int i=0;i<room->n;i++)if(events[i].x==x&&events[i].y==y)return &events[i];
 return 0;
}
static void run(void){
 while(pc){
  u8 op=pc[0],a=pc[1],b=pc[2],c=pc[3];pc+=4;
  if(!op){pc=0;return;}
  if(op==1){say(pc,a,b,c);pc+=88;return;}
  if(op==2){s.scene=a;s.x=b;s.y=c;pc=0;load();return;}
  if(op==3)s.flags[a]=b;
  if(op==4&&s.flags[a]!=b)pc+=4*c;
  if(op==6)play(1,a,0,0);
  if(op==7)play(0,a,b,0);
  if(op==5){REG(0x68)=0xc180;REG(0x6c)=0xc000|(1500+a*120);}
 }
}
static u32 sum(void){
 u32 h=57;for(int i=0;i<40;i++)h=h*33+((u8*)&s)[i];return h;
}
static void save(void){
 s.checksum=sum();
 for(int i=0;i<44;i++)SAVE[i]=((u8*)&s)[i];
 cue(2);say((const u8*)"Game saved.",0,0,1);
}
int main(void){
 REG(0)=128;startAudio();
 copy(VR,16384+8+128*4,96*64);
 for(int i=0;i<44;i++)((u8*)&s)[i]=SAVE[i];
 if(s.id!=read32(ROOT)||s.checksum!=sum()||s.scene>=ROOT[7]||s.dir>3||s.x>31||s.y>31||!(REG(304)&4)){
  s=(State){.id=read32(ROOT),.scene=ROOT[4],.x=ROOT[5],.y=ROOT[6]};
 }
 load();foot=1;int old=0;
 for(;;){
  while(REG(6)>=160){}while(REG(6)<160){}
  int k=(~REG(304))&1023,p=k&~old;old=k;
  if(box){
   if(p&3){
    play(2,0,0,0);
    if(letters)reveal(1);else{cue(3);clear();run();}
   }else if(letters&&!--countdown)reveal(0);
  }
  else if(walking){
   px+=dx[s.dir]*2;py+=dy[s.dir]*2;
   if(!--walking){
    cue(0);
    const Event *e=at(s.x,s.y);if(e&&e->step){pc=ROM+e->script;run();}
   }
  }else if(p&8)save();
  else if(p&1){
   const Event *e=at(s.x+dx[s.dir],s.y+dy[s.dir]);
   if(e&&!e->step){pc=ROM+e->script;run();}
  }else if(k&240){
   int d=s.dir=k&16?2:k&32?1:k&64?3:0;
   int x=s.x+dx[d],y=s.y+dy[d];const Event *e=at(x,y);
   if(x>=0&&y>=0&&x<room->w&&y<room->h&&!ROM[room->collision+y*room->w+x]&&(!e||e->step)){
    s.x=x;s.y=y;walking=8;foot=3-foot;
   }else if(p&240)cue(1);
  }
  render();
 }
}
