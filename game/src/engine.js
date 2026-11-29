// Convex rigid bodies, separating axes, angular impulses and elastic constraints.
export const cross=(a,b)=>a.x*b.y-a.y*b.x;
export const rotate=(p,a)=>({x:p.x*Math.cos(a)-p.y*Math.sin(a),y:p.x*Math.sin(a)+p.y*Math.cos(a)});
const dot=(a,b)=>a.x*b.x+a.y*b.y;
let nextId=1;
export class Body {
 constructor(type,x,y,w=48,h=48,options={}) {
  Object.assign(this,{id:nextId++,type,x,y,w,h,a:0,vx:0,vy:0,av:0,fixed:false,color:'#e99447',trail:[],toppled:false},options);
  // Overrides must affect rendered geometry, inertia, and collision geometry together.
  w=this.w;h=this.h;
  this.radius=['ball','wheel','wreck'].includes(type)?w/2:0;
  this.local=type==='triangle'?[{x:-w/2,y:h/2},{x:w/2,y:h/2},{x:0,y:-h/2}]:[{x:-w/2,y:-h/2},{x:w/2,y:-h/2},{x:w/2,y:h/2},{x:-w/2,y:h/2}];
  this.mass=options.mass||w*h/1600;this.inv=this.fixed?0:1/this.mass;
  this.ii=this.fixed?0:1/(this.mass*(this.radius? w*w/8:(w*w+h*h)/12));this.startY=y;
 }
 vertices(){return this.local.map(p=>{const q=rotate(p,this.a);return{x:q.x+this.x,y:q.y+this.y}})}
}
function collision(a,b){
 const av=a.radius?[]:a.vertices(),bv=b.radius?[]:b.vertices();const axes=[];
 for(const v of [av,bv])for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy);axes.push({x:-dy/l,y:dx/l})}
 if(a.radius&&b.radius){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;axes.push({x:dx/l,y:dy/l})}
 else if(a.radius||b.radius){const c=a.radius?a:b,vs=a.radius?bv:av;let p=vs.reduce((u,v)=>Math.hypot(v.x-c.x,v.y-c.y)<Math.hypot(u.x-c.x,u.y-c.y)?v:u);let l=Math.hypot(p.x-c.x,p.y-c.y)||1;axes.push({x:(p.x-c.x)/l,y:(p.y-c.y)/l})}
 let depth=Infinity,n;
 const range=(body,vs,ax)=>body.radius?[dot(body,ax)-body.radius,dot(body,ax)+body.radius]:[Math.min(...vs.map(v=>dot(v,ax))),Math.max(...vs.map(v=>dot(v,ax)))];
 for(const ax of axes){const ar=range(a,av,ax),br=range(b,bv,ax),d=Math.min(ar[1],br[1])-Math.max(ar[0],br[0]);if(d<=0)return null;if(d<depth){depth=d;n=ax}}
 if(dot({x:b.x-a.x,y:b.y-a.y},n)<0)n={x:-n.x,y:-n.y};
 const support=(body,vs,dir)=>{if(body.radius)return{x:body.x+dir.x*body.radius,y:body.y+dir.y*body.radius};const max=Math.max(...vs.map(p=>dot(p,dir)));const ps=vs.filter(p=>max-dot(p,dir)<1);return{x:ps.reduce((s,p)=>s+p.x,0)/ps.length,y:ps.reduce((s,p)=>s+p.y,0)/ps.length}};
 const p=support(a,av,n),q=support(b,bv,{x:-n.x,y:-n.y});
 // A huge fixed floor's centre is not the contact point of a small crate.
 const contact=a.fixed?q:b.fixed?p:{x:(p.x+q.x)/2,y:(p.y+q.y)/2};
 return{n,depth,p:contact};
}
export class PhysicsWorld {
 constructor(){this.bodies=[];this.joints=[];this.gravity=680;this.impacts=[];this.score=0;this.time=0}
 add(type,x,y,w,h,o){const b=new Body(type,x,y,w,h,o);this.bodies.push(b);return b}
 join(a,b,pa={x:0,y:0},pb={x:0,y:0},length=0,stiffness=1,kind='axle'){const j={a,b,pa,pb,length,stiffness,kind};this.joints.push(j);return j}
 remove(b){this.bodies=this.bodies.filter(v=>v!==b);this.joints=this.joints.filter(j=>j.a!==b&&j.b!==b)}
 point(b,p){const q=rotate(p,b.a);return{x:b.x+q.x,y:b.y+q.y}}
 step(dt){
  this.time+=dt;this.impacts=[];
  for(const b of this.bodies){if(b.fixed||b.held)continue;b.vy+=this.gravity*dt;b.vx*=.999;b.av*=.998;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.av*dt;
   if(!b.toppled&&b.countable&&(Math.abs(b.a)>.55||b.y-b.startY>65)){b.toppled=true;this.score++}
   if(Math.hypot(b.vx,b.vy)>100){b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift()}else b.trail.shift();
  }
  for(let iteration=0;iteration<7;iteration++){
   for(const j of this.joints){const p=this.point(j.a,j.pa),q=this.point(j.b,j.pb),dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||.001,n={x:dx/l,y:dy/l},ra={x:p.x-j.a.x,y:p.y-j.a.y},rb={x:q.x-j.b.x,y:q.y-j.b.y};const mass=j.a.inv+j.b.inv+j.a.ii*cross(ra,n)**2+j.b.ii*cross(rb,n)**2;if(!mass)continue;const f=(l-j.length)*j.stiffness/mass*.55;
    const relative={x:j.b.vx-j.b.av*rb.y-j.a.vx+j.a.av*ra.y,y:j.b.vy+j.b.av*rb.x-j.a.vy-j.a.av*ra.x};
    const damping=dot(relative,n)*.35*j.stiffness/mass;
    for(const [b,r,s]of [[j.a,ra,1],[j.b,rb,-1]]){if(b.held)continue;b.x+=n.x*f*b.inv*s;b.y+=n.y*f*b.inv*s;b.a+=cross(r,n)*f*b.ii*s;b.vx+=n.x*damping*b.inv*s;b.vy+=n.y*damping*b.inv*s;b.av+=cross(r,n)*damping*b.ii*s}
   }
   for(let i=0;i<this.bodies.length;i++)for(let k=i+1;k<this.bodies.length;k++){
    const a=this.bodies[i],b=this.bodies[k];if(a.noCollision||b.noCollision||(!a.inv&&!b.inv)||a.held||b.held||Math.abs(a.x-b.x)>(a.w+a.h+b.w+b.h)/2||Math.abs(a.y-b.y)>(a.w+a.h+b.w+b.h)/2)continue;
    if(this.joints.some(j=>j.kind==='axle'&&((j.a===a&&j.b===b)||(j.a===b&&j.b===a))))continue;
    const c=collision(a,b);if(!c)continue;const{n,p,depth}=c,inv=a.inv+b.inv;if(!inv)continue;
    const correction=Math.max(0,depth-.3)*.55/inv;a.x-=n.x*correction*a.inv;a.y-=n.y*correction*a.inv;b.x+=n.x*correction*b.inv;b.y+=n.y*correction*b.inv;
    const ra={x:p.x-a.x,y:p.y-a.y},rb={x:p.x-b.x,y:p.y-b.y};
    const rv={x:b.vx-b.av*rb.y-a.vx+a.av*ra.y,y:b.vy+b.av*rb.x-a.vy-a.av*ra.x},speed=dot(rv,n);if(speed>0)continue;
    const denom=inv+cross(ra,n)**2*a.ii+cross(rb,n)**2*b.ii;const impulse=-(1+(speed<-80?.22:0))*speed/denom;
    const tangent={x:-n.y,y:n.x},td=inv+cross(ra,tangent)**2*a.ii+cross(rb,tangent)**2*b.ii,friction=Math.max(-impulse*.55,Math.min(impulse*.55,-dot(rv,tangent)/td));
    const force={x:n.x*impulse+tangent.x*friction,y:n.y*impulse+tangent.y*friction};
    for(const [body,r,s]of [[a,ra,-1],[b,rb,1]]){body.vx+=force.x*body.inv*s;body.vy+=force.y*body.inv*s;body.av+=cross(r,force)*body.ii*s}
    if(iteration===0&&speed<-95)this.impacts.push({x:p.x,y:p.y,power:-speed});
   }
  }
 }
 pop(x,y){for(const b of this.bodies){if(b.fixed)continue;const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1;if(d<240){const f=(1-d/240)*700;b.vx+=dx/d*f;b.vy+=dy/d*f-120;b.av+=dx*.015}}}
 hit(x,y){return [...this.bodies].reverse().find(b=>!b.fixed&&(b.radius?Math.hypot(x-b.x,y-b.y)<b.radius: (()=>{const p=rotate({x:x-b.x,y:y-b.y},-b.a);return Math.abs(p.x)<b.w/2&&Math.abs(p.y)<b.h/2})()))}
}
