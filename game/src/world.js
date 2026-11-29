import {ink} from './parts.js';
export function text(ctx,str,x,y,size=12,color=ink,font='monospace'){ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(str,x,y)}
export function line(ctx,x,y,X,Y,color=ink,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
export function round(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
export function makeGround(world,gap=false){
 if(gap){world.add('ground',375,696,350,100,{fixed:true,color:'#c5c4a7'});world.add('ground',1125,696,310,100,{fixed:true,color:'#c5c4a7'})}
 else world.add('ground',740,696,1090,100,{fixed:true,color:'#c5c4a7'});
 world.add('ground',186,400,20,600,{fixed:true,color:'#c5c4a7'});world.add('ground',1298,400,40,600,{fixed:true,color:'#c5c4a7'});
}
export function addCrane(world){
 const anchor=world.add('anchor',1065,208,8,8,{fixed:true,color:ink});const ball=world.add('wreck',963,408,84,84,{mass:14,color:'#344f4b'});world.join(anchor,ball,{x:0,y:0},{x:0,y:0},225,1,'rope');return ball;
}
export function backdrop(ctx,state){
 ctx.fillStyle='#f4efdf';ctx.fillRect(0,0,1280,800);
 ctx.save();ctx.beginPath();ctx.rect(198,146,1082,536);ctx.clip();
 for(let x=210;x<1280;x+=24)line(ctx,x,146,x,680,'#dcdcc8',.5);for(let y=154;y<680;y+=24)line(ctx,198,y,1280,y,'#dcdcc8',.5);
 ctx.fillStyle='#edce7e';ctx.beginPath();ctx.arc(1128,237,47,0,7);ctx.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;line(ctx,1128+Math.cos(a)*57,237+Math.sin(a)*57,1128+Math.cos(a)*64,237+Math.sin(a)*64,'#d0b776')}
 for(const [x,y,s]of [[370,235,1],[842,188,.7],[1190,350,.65]]){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#faf7ec';ctx.beginPath();ctx.roundRect(-60,0,135,23,13);ctx.fill();ctx.beginPath();ctx.arc(-15,0,26,Math.PI,0);ctx.arc(28,0,34,Math.PI,0);ctx.fill();ctx.restore()}
 text(ctx,'THE EXPERIMENT YARD',226,180,10,'#88958a');text(ctx,'Nº 042  /  OPEN-ENDED MECHANICAL MISCHIEF',226,198,9,'#88958a');
 if(state.crane){
  ctx.fillStyle='#d3ae65';ctx.fillRect(1167,225,15,420);ctx.strokeStyle=ink;ctx.strokeRect(1167,225,15,420);
  for(let y=240;y<640;y+=35){line(ctx,1167,y,1182,y+30,'#687668');line(ctx,1182,y,1167,y+30,'#687668')}
  ctx.fillStyle='#e5bb6c';ctx.fillRect(1035,210,190,16);ctx.strokeRect(1035,210,190,16);for(let x=1040;x<1220;x+=25){line(ctx,x,211,x+15,225,'#687668')}
  line(ctx,1175,167,1042,210,'#687668',2);line(ctx,1175,167,1222,210,'#687668',2);line(ctx,1175,167,1175,210,ink,3);
  round(ctx,1140,610,78,36,3,'#d3ae65',ink);text(ctx,'CW',1161,634,15);text(ctx,'02 / IMPACT RIG',1040,154,10,'#738078');
 }
 ctx.restore();
}
export function drawGroundHatching(ctx,world){for(const b of world.bodies.filter(b=>b.type==='ground'&&b.w>100)){for(let x=b.x-b.w/2+8;x<b.x+b.w/2;x+=13)line(ctx,x,649,x-10,661,'#859182');line(ctx,b.x-b.w/2,646,b.x+b.w/2,646,ink,2)}
 text(ctx,'METRES',221,678,9,'#7b887b');for(let x=300;x<1260;x+=80){line(ctx,x,666,x,673,'#9aa18e');text(ctx,String((x-220)/80),x+5,678,9,'#879180')}
}
export class Dust {
 constructor(){this.particles=[];this.seed=1}
 random(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296}
 burst(x,y,power=150){for(let i=0;i<Math.min(16,power/15);i++)this.particles.push({x,y,vx:(this.random()-.5)*140,vy:-this.random()*90,life:.5+this.random()*.5,r:2+this.random()*6})}
 update(dt){for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;p.life-=dt}this.particles=this.particles.filter(p=>p.life>0)}
 draw(ctx){for(const p of this.particles){ctx.globalAlpha=Math.min(.5,p.life);ctx.fillStyle='#bb9a69';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1}
}
