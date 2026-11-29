export const ink='#263d3b',orange='#e48a43',teal='#4e9f98';
export const definitions=[['box','Crate','1'],['plank','Beam','2'],['ball','Ball','3'],['wheel','Wheel','4'],['triangle','Wedge','5'],['spring','Spring','6'],['pop','Pop!','7'],['erase','Erase','8']];
export function spawnPart(world,type,x,y,options={}){const sizes={box:[46,46],plank:[112,18],ball:[42,42],wheel:[44,44],triangle:[74,56]};const [w,h]=sizes[type]||sizes.box;return world.add(type,x,y,w,h,{color:['wheel'].includes(type)?ink:['plank','ball'].includes(type)?teal:orange,countable:true,...options})}
export function drawPart(ctx,b,ghost=false){
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.globalAlpha=ghost?.5:1;ctx.lineWidth=2;ctx.strokeStyle=ink;
 ctx.shadowColor='#263d3b24';ctx.shadowOffsetY=4;ctx.shadowBlur=0;ctx.fillStyle=b.color;
 ctx.beginPath();if(b.radius)ctx.arc(0,0,b.radius,0,Math.PI*2);else{b.local.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}ctx.fill();ctx.stroke();ctx.shadowOffsetY=0;
 if(b.fixed){ctx.restore();return}
 if(b.type==='wheel'||b.type==='wreck'){
  ctx.strokeStyle='#a4bbb0';ctx.beginPath();ctx.arc(0,0,b.radius-6,0,Math.PI*2);ctx.stroke();for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(b.radius-9,0);ctx.stroke()}ctx.fillStyle='#ede8d6';ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill();ctx.stroke();
 }else{
  ctx.strokeStyle='#ffffff60';ctx.beginPath();ctx.moveTo(-b.w/2+6,-b.h/2+6);ctx.lineTo(b.w/2-7,-b.h/2+6);ctx.stroke();
  if(b.type==='box'){ctx.strokeStyle='#a55c2e';ctx.lineWidth=1;ctx.strokeRect(-b.w/2+6,-b.h/2+6,b.w-12,b.h-12);for(const x of [-b.w/2+4,b.w/2-4])for(const y of [-b.h/2+4,b.h/2-4]){ctx.fillStyle=ink;ctx.fillRect(x-1,y-1,2,2)}}
  if(b.type==='plank'){ctx.fillStyle=ink;for(const x of [-b.w/2+9,b.w/2-9]){ctx.beginPath();ctx.arc(x,0,2,0,7);ctx.fill()}}
  if(b.h>24){ctx.fillStyle=ink;const fy=b.type==='triangle'?6:-3;ctx.beginPath();ctx.arc(-7,fy,2.2,0,7);ctx.arc(7,fy,2.2,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,fy+3,6,.2,Math.PI-.2);ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke()}
 }
 ctx.restore();
}
export function drawJoints(ctx,world){for(const j of world.joints){if(j.kind==='axle')continue;const p=world.point(j.a,j.pa),q=world.point(j.b,j.pb),dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(dy,dx));ctx.strokeStyle=ink;ctx.lineWidth=j.kind==='rope'?3:2;ctx.beginPath();ctx.moveTo(0,0);if(j.kind==='rope')ctx.lineTo(l,0);else{for(let i=1;i<18;i++)ctx.lineTo(l*i/18,(i%2?1:-1)*6);ctx.lineTo(l,0)}ctx.stroke();ctx.restore()}}
