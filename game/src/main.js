import {drawPart,drawJoints,ink} from './parts.js';
import {backdrop,drawGroundHatching,Dust,line,text} from './world.js';
import {WorkshopTools,buildPreset} from './tools.js';
import {WorkshopAudio} from './audio.js';
import {stageScreenshot} from './shots.js';
const canvas=document.getElementById('workshop'),ctx=canvas.getContext('2d');
const state={world:null,scene:'Tower',paused:false,slow:false,dust:new Dust(),snapshot:false};
const audio=new WorkshopAudio();buildPreset(state,'Tower');stageScreenshot(state,new URLSearchParams(location.search));
const tools=new WorkshopTools(canvas,state,audio);
canvas.addEventListener('pointerdown',()=>{state.snapshot=false});window.addEventListener('keydown',()=>{state.snapshot=false});
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=1280*dpr;canvas.height=800*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}window.addEventListener('resize',resize);resize();
function renderWorkshop(){
 backdrop(ctx,state);
 ctx.save();ctx.beginPath();ctx.rect(200,146,1080,552);ctx.clip();
 for(const b of state.world.bodies){if(b.trail.length>1){ctx.strokeStyle=b.color+'55';ctx.lineWidth=3;ctx.beginPath();b.trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(b.x,b.y);ctx.stroke()}}
 for(const b of state.world.bodies)if(b.type!=='anchor')drawPart(ctx,b);
 drawJoints(ctx,state.world);drawGroundHatching(ctx,state.world);state.dust.draw(ctx);
 if(state.crane&&state.ball&&Math.abs(state.ball.vx)>60){const b=state.ball,d=b.vx<0?-1:1;ctx.setLineDash([4,5]);ctx.strokeStyle='#a56d3d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(b.x-d*60,b.y+60);ctx.quadraticCurveTo(b.x,b.y+95,b.x+d*72,b.y+64);ctx.stroke();ctx.setLineDash([]);line(ctx,b.x+d*72,b.y+64,b.x+d*55,b.y+61,'#a56d3d',1.5);line(ctx,b.x+d*72,b.y+64,b.x+d*64,b.y+79,'#a56d3d',1.5);text(ctx,'SWING → IMPACT',b.x-60,b.y+112,10,'#9b754c')}

 if(state.scene==='Bridge'){
  line(ctx,550,648,550,705,'#8c9c8c');line(ctx,970,648,970,705,'#8c9c8c');text(ctx,'THE GAP  /  5.5 m',685,691,10,'#8a9786');
 }
 if(state.scene==='Vehicle'){ctx.setLineDash([5,7]);line(ctx,620,474,931,435,'#9aab92');ctx.setLineDash([]);text(ctx,'FLIGHT TEST →',850,409,11,'#799781')}
 if(state.springStart){ctx.strokeStyle='#d68a3c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(state.springStart.x,state.springStart.y,35,0,7);ctx.stroke();line(ctx,state.springStart.x,state.springStart.y,tools.pointer.x,tools.pointer.y,'#c9853c',2)}
 ctx.restore();tools.draw(ctx);
 if(state.paused){ctx.fillStyle=ink;ctx.fillRect(1122,163,132,27);text(ctx,'Ⅱ  BUILD MODE',1136,182,11,'#f5edd9')}
}
function driveAndCheckGoals(dt){
 const cart=state.cart,w=state.world;
 if(cart&&state.drive){for(const b of cart.slice(0,3)){if(!w.bodies.includes(b))continue;b.vx+=state.drive*230*dt;if(b.type==='wheel')b.av+=state.drive*22*dt}}
 if(state.achieved)return;
 const success=cart?(state.scene==='Bridge'?cart[0].x>1015:cart[0].x>860&&cart[0].y>540):w.score>=20;
 if(success){state.achieved=true;state.notice=cart?'Delivery complete. Nicely built!':'Twenty down. Beautifully broken.';state.subnotice='EXPERIMENT COMPLETE / reset, redesign, try again';state.goal='Success! Now build something even more ridiculous.';audio.boing()}
}
let previous=performance.now(),accumulator=0;
function frame(now){const elapsed=Math.min(.05,(now-previous)/1000);previous=now;if(!state.paused&&!state.snapshot){accumulator+=elapsed*(state.slow?.25:1);while(accumulator>=1/120){driveAndCheckGoals(1/120);state.world.step(1/120);for(const p of state.world.impacts){state.dust.burst(p.x,p.y,p.power);audio.impact(p.power)}state.dust.update(1/120);accumulator-=1/120}}else accumulator=0;renderWorkshop();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
// A small inspectable surface for automated offline play tests.
window.workshop={state,tools,buildPreset:(name)=>buildPreset(state,name),render:renderWorkshop};
