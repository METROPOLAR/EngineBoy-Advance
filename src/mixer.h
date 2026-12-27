// Signed 8-bit, 16,384 Hz. Timer 1 requests another 16 samples every
// 16 Timer 0 ticks. Music has its own FIFO. Effects and speech share B.
typedef struct {u32 offset, bytes;} Clip;
typedef struct {const int8_t *start;u32 cursor, length;int loop,id;} Voice;
#define CLIPS ((const Clip*)(ROM+23048))
#define CUES (ROM+23048+2048)
static volatile Voice voices[3];
static void play(int slot,int id,int loop,int keep){
 volatile Voice *v=&voices[slot];
 REG(0x208)=0;
 if(keep && v->id==id && v->length){v->loop=loop;}
 else{
  v->start=(const int8_t*)(ROM+CLIPS[id].offset);
  v->cursor=0;v->length=CLIPS[id].bytes;v->loop=loop;v->id=id;
  if(slot==2 && v->length>1280)v->length=1280;
 }
 REG(0x208)=1;
}
static void cue(int n){if(CUES[n])play(1,CUES[n],0,0);}
static inline __attribute__((always_inline)) const int8_t *block(volatile Voice *v){
 if(!v->length)return 0;
 const int8_t *p=v->start+v->cursor;
 u32 next=v->cursor+16;
 if(next>=v->length){next=0;if(!v->loop)v->length=0;}
 v->cursor=next;
 return p;
}
#define FIFO_A (*(volatile u32*)0x040000a0)
#define FIFO_B (*(volatile u32*)0x040000a4)
static void __attribute__((target("arm"),section(".iwram"),noinline)) feed(void){
 REG(0x202)=16;
 const u32 *m=(const u32*)block(voices);
 const int8_t *a=block(voices+1),*b=block(voices+2);
 for(int i=0;i<4;i++){
  FIFO_A=m?m[i]:0;
  u32 word=0;
  if(!a||!b){
   if(a||b)word=((const u32*)(a?a:b))[i];
  }else{
   for(int j=0;j<4;j++){
    int sample=a[i*4+j]+b[i*4+j];
    if(sample>127)sample=127;
    if(sample< -128)sample= -128;
    word|=(u32)(u8)sample<<(j*8);
   }
  }
  FIFO_B=word;
 }
}
static void startAudio(void){
 REG(0x208)=0;REG(0x102)=0;REG(0x106)=0;
 REG(0x84)=128;REG(0x80)=0x2277;REG(0x82)=0xbb0d;
 for(int i=0;i<8;i++){FIFO_A=0;FIFO_B=0;}
 *(void (*volatile *)(void))0x03007ffc=feed;
 REG(0x200)=16;REG(0x202)=16;
 REG(0x104)=65536-16;REG(0x106)=0xc4;
 REG(0x100)=65536-1024;REG(0x102)=0x80;
 REG(0x208)=1;
}
