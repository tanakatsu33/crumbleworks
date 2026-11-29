import {buildPreset} from './tools.js';
export function stageScreenshot(state,query){
 const shot=query.get('shot');if(!['build','collapse','vehicle','bridge'].includes(shot))return false;
 state.dust.seed=Number(query.get('seed')||1)>>>0;
 buildPreset(state,shot==='vehicle'?'Vehicle':shot==='bridge'?'Bridge':'Tower');
 const w=state.world;
 if(shot==='build'){
  state.notice='A good day to defy gravity.';state.subnotice='28-piece tower · one very persuasive wrecking ball';
  state.ball.x=943;state.ball.y=390;state.ball.vx=-280;state.ball.vy=110;
  const cap=w.bodies.find(b=>b.type==='triangle');cap.vx=-55;cap.vy=-100;cap.av=-.7;
  for(let i=0;i<12;i++)w.step(1/120);
 }else if(shot==='collapse'){
  w.pop(720,466);
  for(const b of w.bodies)if(!b.fixed&&b.y<410){b.vy=Math.max(0,b.vy);b.vx-=60;b.av-=.4}
  for(let i=0;i<48;i++){w.step(1/120);for(const p of w.impacts)state.dust.burst(p.x,p.y,p.power);state.dust.update(1/120)}
  state.notice='That’s one way to renovate.';state.subnotice='IMPACT TEST / rebuild it stronger next time';state.dust.burst(705,620,360);
 }else if(shot==='vehicle'){
  // The same axle-linked cart, placed at the apex of its launch for a repeatable view.
  for(const b of state.cart){b.x+=365;b.y-=150;b.a=-.13;b.vx=310;b.vy=-70;for(let i=0;i<9;i++)b.trail.push({x:b.x-90+i*10,y:b.y+15-i*2})}
  state.notice='Special delivery: airborne.';state.subnotice='LAUNCH TEST / can you stick the landing?';
  state.dust.burst(615,513,240);
 }else{
  for(let i=0;i<20;i++)w.step(1/120);
  state.notice='Built to bend. Made to cross.';state.subnotice='8 linked beams · 2 anchors · one brave little cart';
 }
 state.snapshot=true;return true;
}
