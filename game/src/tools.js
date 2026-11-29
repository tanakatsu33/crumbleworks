import {PhysicsWorld} from './engine.js';
import {definitions,spawnPart,drawPart,ink,teal,orange} from './parts.js';
import {makeGround,addCrane,text,line,round} from './world.js';
export function buildPreset(state,name){
 state.dust.particles=[];state.dust.seed=1;
 const w=state.world=new PhysicsWorld();state.scene=name;state.crane=['Tower','Demolition'].includes(name);state.goal=name==='Bridge'?'Get the cart across your bridge.':name==='Vehicle'?'Land beyond the 8 metre mark.':'Topple 20 parts. Try a bigger impact.';state.notice='';state.paused=false;state.springStart=null;
 state.cart=null;state.drive=0;state.achieved=false;
 makeGround(w,name==='Bridge');
 if(name==='Tower'||name==='Demolition'){
  const floors=name==='Tower'?7:6,base=name==='Tower'?686:800;
  for(let level=0;level<floors;level++){
   const y=620-level*57;
   for(let col=0;col<3;col++)spawnPart(w,'box',base+(col-1)*49,y,{color:(level+col)%3===0?teal:orange});
   spawnPart(w,'plank',base,y-32,{w:164,color:'#4e9f98'});
  }
  spawnPart(w,'triangle',base,196,{color:'#e8b960'});
  state.ball=addCrane(w);state.ball.vx=-200;
  for(let i=0;i<3;i++)spawnPart(w,'box',355+i*48,621);
  spawnPart(w,'plank',402,585);spawnPart(w,'ball',402,550);
 }else if(name==='Vehicle'){
  w.add('ramp',441,575,390,24,{fixed:true,a:-.28,color:'#b9c6aa'});
  w.add('ramp',916,601,260,24,{fixed:true,a:.20,color:'#b9c6aa'});
  state.cart=buildCart(w,352,498);for(const b of state.cart)b.vx=245;
  for(let i=0;i<4;i++)spawnPart(w,'box',1115+(i%2)*47,621-Math.floor(i/2)*48);
 }else{
  // Each beam is linked at its ends: a flexible suspension span, not a painted road.
  const left=w.add('anchor',530,572,12,12,{fixed:true,color:ink}),right=w.add('anchor',990,572,12,12,{fixed:true,color:ink});let last=left;
  for(let i=0;i<8;i++){const p=spawnPart(w,'plank',559+i*57,574+Math.sin(i/7*Math.PI)*12,{w:60,h:18,color:i%2?teal:'#75aaa0'});w.join(last,p,{x:last===left?0:29,y:0},{x:-29,y:0},0,.95,'spring');last=p}
  w.join(last,right,{x:29,y:0},{x:0,y:0},0,.95,'spring');
  const roads=w.bodies.filter(b=>b.type==='plank');
  for(const x of [530,990]){w.add('support',x,608,24,76,{fixed:true,color:'#c8b482'});w.add('support',x,490,20,216,{fixed:true,noCollision:true,color:'#e2c68c'});const mast=w.add('anchor',x,385,8,8,{fixed:true,color:ink});
   for(const p of roads.filter(p=>x===530?p.x<760:p.x>=760)){w.join(mast,p,{x:0,y:0},{x:0,y:0},Math.hypot(p.x-x,p.y-385),.9,'rope');p.countable=false}
  }
  state.cart=buildCart(w,675,526);for(const b of state.cart)b.vx=70;
 }
}
export function buildCart(w,x,y){const body=spawnPart(w,'plank',x,y,{w:128,h:32,color:orange,mass:3});const wheels=[-43,43].map(dx=>{const b=spawnPart(w,'wheel',x+dx,y+24,{mass:1});w.join(body,b,{x:dx,y:24},{x:0,y:0},0,1,'axle');return b});const cargo=spawnPart(w,'box',x,y-39,{w:43,h:43,color:teal});return[body,...wheels,cargo]}
export class WorkshopTools {
 constructor(canvas,state,audio){this.state=state;this.audio=audio;this.tool='box';this.angle=0;this.pointer={x:450,y:400};this.buttons=[];this.drag=null;
 canvas.addEventListener('pointerdown',e=>this.down(e,canvas));canvas.addEventListener('pointermove',e=>this.move(e,canvas));window.addEventListener('pointerup',()=>this.up());canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();this.turn(e.deltaY>0?.15:-.15)},{passive:false});window.addEventListener('keydown',e=>this.key(e));window.addEventListener('keyup',e=>{if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))state.drive=0});
 }
 coords(e,c){const r=c.getBoundingClientRect(),s=Math.min(r.width/1280,r.height/800);return{x:(e.clientX-r.left-(r.width-1280*s)/2)/s,y:(e.clientY-r.top-(r.height-800*s)/2)/s}}
 down(e,c){this.audio.unlock();const p=this.pointer=this.coords(e,c);for(const b of this.buttons)if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){b.action();return}if(p.x<200||p.y<146||p.y>645)return;const s=this.state,w=s.world,hit=w.hit(p.x,p.y);
  if(e.button===2||this.tool==='erase'){if(hit)w.remove(hit);return}
  if(this.tool==='pop'){w.pop(p.x,p.y);s.dust.burst(p.x,p.y,400);this.audio.pop();return}
  if(this.tool==='spring'){if(hit){if(s.springStart&&s.springStart!==hit){const a=s.springStart;w.join(a,hit,{x:0,y:0},{x:0,y:0},Math.hypot(a.x-hit.x,a.y-hit.y),.14,'spring');s.springStart=null;this.audio.boing()}else s.springStart=hit}return}
  const b=hit||spawnPart(w,this.tool,p.x,p.y,{a:this.angle});this.drag=b;b.held=true;b.vx=b.vy=b.av=0;this.offset={x:b.x-p.x,y:b.y-p.y};
 }
 move(e,c){const prev=this.pointer;this.pointer=this.coords(e,c);if(this.drag){this.drag.x=this.pointer.x+this.offset.x;this.drag.y=this.pointer.y+this.offset.y;this.drag.vx=(this.pointer.x-prev.x)*15;this.drag.vy=(this.pointer.y-prev.y)*15}}
 up(){if(this.drag){this.drag.held=false;this.drag.startY=this.drag.y;this.drag=null}}
 turn(a){this.angle+=a;if(this.drag)this.drag.a+=a}
 key(e){if(e.repeat)return;this.audio.unlock();const k=e.key.toLowerCase();if(k===' '){e.preventDefault();this.state.paused=!this.state.paused}if(['a','d','arrowleft','arrowright'].includes(k)){e.preventDefault();this.state.drive=['d','arrowright'].includes(k)?1:-1}if(k==='r')this.turn(Math.PI/12);if(k==='m')this.audio.muted=!this.audio.muted;if(k==='s')this.state.slow=!this.state.slow;if(k==='g')this.state.world.gravity*=-1;if(k==='delete'&&this.drag){this.state.world.remove(this.drag);this.drag=null}const n=Number(k);if(n>=1&&n<=8)this.tool=definitions[n-1][0]}
 button(ctx,x,y,w,h,label,action,active=false){round(ctx,x,y,w,h,6,active?ink:'#f9f5e9',active?ink:'#bfc5b4');text(ctx,label,x+12,y+h/2+4,12,active?'#fff5de':ink);this.buttons.push({x,y,w,h,action})}
 draw(ctx){const s=this.state,w=s.world;this.buttons=[];
  ctx.fillStyle='#f4efdf';ctx.fillRect(0,0,1280,145);line(ctx,24,99,1256,99,'#b7bfac');
  round(ctx,24,23,42,47,7,orange,ink);text(ctx,'CW',29,55,21,ink,'Georgia');text(ctx,'CrumbleWorks',80,61,39,ink,'Georgia');text(ctx,'BUILD IT, BREAK IT.',83,83,10,'#7b897c');
  text(ctx,'A LITTLE ENGINE FOR BIG IDEAS',465,43,11,'#6c7e71');text(ctx,'Your imagination. Our questionable engineering.',465,65,12,ink,'Georgia');
  this.button(ctx,914,28,130,39,s.paused?'▶  Run physics':'Ⅱ  Pause',()=>s.paused=!s.paused,!s.paused);this.button(ctx,1053,28,88,39,'¼ speed',()=>s.slow=!s.slow,s.slow);this.button(ctx,1150,28,106,39,'↕ Gravity',()=>w.gravity*=-1,w.gravity<0);
  text(ctx,'EXPERIMENTS',25,127,10,'#748475');['Tower','Bridge','Vehicle','Demolition'].forEach((name,i)=>this.button(ctx,152+i*138,108,128,29,`${String(i+1).padStart(2,'0')}  ${name}`,()=>buildPreset(s,name),s.scene===name));
  text(ctx,`${w.bodies.filter(b=>!b.fixed).length} PARTS`,775,128,12);text(ctx,`${String(w.score).padStart(2,'0')} TOPPLED`,886,128,12,'#bd602e');this.button(ctx,1067,108,83,29,'Reset',()=>buildPreset(s,s.scene));this.button(ctx,1160,108,96,29,'Clear all',()=>{w.bodies=w.bodies.filter(b=>b.fixed);w.joints=[];w.score=0;s.crane=false});
  ctx.fillStyle='#e6e6d5';ctx.fillRect(0,146,198,563);line(ctx,198,146,198,709,'#b9c0ad');text(ctx,'PARTS & POSSIBILITIES',18,174,10,'#62776a');text(ctx,'Pick. Place. Cause trouble.',18,194,11,ink,'Georgia');
  definitions.forEach(([type,label,key],i)=>{const x=14+(i%2)*89,y=211+Math.floor(i/2)*93,selected=this.tool===type;round(ctx,x,y,81,83,7,selected?'#fff7e2':'#f1eedf',selected?orange:'#c5cbb9');if(selected){ctx.fillStyle=orange;ctx.fillRect(x+9,y+77,63,3)}
   if(['spring','pop','erase'].includes(type)){text(ctx,type==='spring'?'∿∿':type==='pop'?'✹':'⌫',x+24,y+38,28,type==='pop'?orange:ink)}else{const demo={type,x:x+40,y:y+30,w:type==='plank'?53:26,h:type==='plank'?10:26,a:type==='plank'?-.15:0,color:['plank','ball'].includes(type)?teal:orange,radius:['wheel','ball'].includes(type)?14:0,fixed:false};demo.local=type==='triangle'?[{x:-17,y:13},{x:17,y:13},{x:0,y:-14}]:[{x:-demo.w/2,y:-demo.h/2},{x:demo.w/2,y:-demo.h/2},{x:demo.w/2,y:demo.h/2},{x:-demo.w/2,y:demo.h/2}];drawPart(ctx,demo)}
   text(ctx,label,x+9,y+65,11);text(ctx,key,x+65,y+15,9,'#899281');this.buttons.push({x,y,w:81,h:83,action:()=>this.tool=type});
  });
  text(ctx,'WORKSHOP NOTES',18,610,10,'#6d7f6e');text(ctx,'R / wheel  rotate',18,632,10);text(ctx,'Right-click  erase',18,650,10);text(ctx,'Spring: link 2 parts',18,668,10);text(ctx,'M  sound '+(this.audio.muted?'off':'on'),18,689,10);
  round(ctx,222,706,1034,70,9,ink);text(ctx,'TODAY’S BRILLIANT IDEA',243,729,10,'#9dc1ab');text(ctx,s.goal,243,753,19,'#f8efda','Georgia');text(ctx,'SPACE  play / pause    S  slow motion',899,731,10,'#d0d8bd');text(ctx,s.cart?'A / D  drive cart · R  rotate part':'Drag a part · let curiosity do the rest',899,754,10,'#d0d8bd');
  text(ctx,'CRUMBLEWORKS  /  INDEPENDENT PHYSICS DEPARTMENT',24,791,9,'#7d8a78');text(ctx,'NO WRONG ANSWERS. JUST LOOSE PARTS.',1001,791,9,'#7d8a78');
  if(s.notice){round(ctx,229,222,266,70,6,'#faf5e4','#c7ccb8');text(ctx,s.notice,245,249,17,ink,'Georgia');text(ctx,s.subnotice||'A successful experiment in gravity.',245,272,10,'#6c8073')}
 }
}
