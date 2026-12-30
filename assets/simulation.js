"use strict";
// Two point masses, massless rods (1 m), equal masses, no damping.
// Absolute angles measured from downward vertical. Fixed-step RK4.
const {cos,sin,PI}=Math, hz=240;
function rhs([a,b,u,v]){
  const c=cos(a-b), s=sin(a-b);
  const A=-s*v*v-19.62*sin(a), B=s*u*u-9.81*sin(b);
  return [u,v,(A-c*B)/(2-c*c),(2*B-c*A)/(2-c*c)];
}
function step(q){
  const h=1/hz, inc=(k,w)=>[q[0]+k[0]*w,q[1]+k[1]*w,q[2]+k[2]*w,q[3]+k[3]*w];
  const a=rhs(q),b=rhs(inc(a,h/2)),c=rhs(inc(b,h/2)),d=rhs(inc(c,h));
  return q.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+d[j]));
}
function orbit(a,b,seconds){
  let q=[a,b,0,0], points=[];
  for(let k=0;k<=seconds*hz;k++){
    if(k%3===0) points.push([sin(q[0]),cos(q[0]),sin(q[0])+sin(q[1]),cos(q[0])+cos(q[1])]);
    q=step(q);
  }
  return points;
}

const $=id=>document.getElementById(id);

const modes=[[2.7,1.2,.12,3.45,0.38],[2.38,-.6,.14,4.4,.38],[2.48,-2.48,.25,4.1,.49]];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let config=0, active=!reduced.matches, visible=true, points, traces, tick=0, raf=0, prevTime=0, width,height,ox,oy,unit,ratio;
const guide=$('field').getContext('2d'), live=$('rod').getContext('2d');
function initConditions(index){
 config=index;
 const [a,b,span,t]=modes[config];
 traces=Array.from({length:77},(_,i)=>orbit(a+(i/76-.5)*span,b,t));
 points=traces[38];
 tick=0;
 document.querySelectorAll('[data-config]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.config===index)));
 redraw();
}
function segment(ctx,x,y,u,v,color,w){
 ctx.lineWidth=w;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
}
function disk(ctx,x,y,r,fill,line='',w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,2*PI);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.lineWidth=w;ctx.strokeStyle=line;ctx.stroke()}
}
function redraw(){
 const box=$('stage').getBoundingClientRect();
 if(!box.width||!box.height)return;
 width=box.width;height=box.height;ratio=Math.min(Math.max(1.5,window.devicePixelRatio||1),2.5);
 ox=width*.5;oy=height*modes[config][4];
 unit=Math.min(width/4.46,height*(config===2?.222:.273));
 for (const ctx of [guide,live]){
  ctx.canvas.width=Math.round(width*ratio);ctx.canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,ox*ratio,oy*ratio);
  ctx.lineCap='round';ctx.lineJoin='round';
 }
 const R=unit*2;
 guide.save();
 // Construction lines for the pivot, first mass and maximum reach.
 const line='#eaded732';
 segment(guide,-R*1.08,0,R*1.08,0,line,.75);
 segment(guide,0,-oy+22,0,R*1.08,line,.75);
 guide.setLineDash([2,5]);
 disk(guide,0,0,unit,null,'#fde6d44a',.85);
 guide.setLineDash([]);
 disk(guide,0,0,R,null,'#ffe4cb28',.85);
 for(let i=0;i<120;i++){
  const a=i*PI/60,u=cos(a),v=sin(a);
  let outer=R+(i%10?4:9);
  segment(guide,u*(R+1),v*(R+1),u*outer,v*outer,i%10?'#e4d3c548':'#ebd6c888',.85);
 }
 for(let i of [-1,1])for(let j of [-1,1]){
  const x=i*R*1.02, y=j>0?R*.88:-(oy-33);
  segment(guide,x-4,y,x+4,y,'#e7d7cc81',.85);
  segment(guide,x,y-4,x,y+4,'#e7d7cc81',.85)
 }
 guide.restore();
 const grad=guide.createLinearGradient(-R,-R*.5,R,R*.36);
 grad.addColorStop(0,'#ff5628');grad.addColorStop(.24,'#ff7541');grad.addColorStop(.50,'#ffaf73');grad.addColorStop(.73,'#ffddb1');grad.addColorStop(1,'#ff7f45');
 function drawTrace(data){
  guide.beginPath();
  for(let i=0;i<data.length;i++){
   let p=data[i];
   if(i)guide.lineTo(p[2]*unit,p[3]*unit);
   else guide.moveTo(p[2]*unit,p[3]*unit)
  }
  guide.stroke()
 }
 guide.save();guide.strokeStyle=grad;
 for(let i=0;i<traces.length;i++){
  guide.lineWidth=i%4===0?.98:.65;
  guide.globalAlpha=(.31+.42*Math.pow(sin(i/76*PI),2))*(i%4===0?1:.83);
  drawTrace(traces[i]);
 }
 guide.globalAlpha=.87;guide.strokeStyle='#fff0d9';guide.lineWidth=1.2;drawTrace(points);
 guide.restore();
 frame();
}
function frame(){
 if(!points||!width)return;
 live.clearRect(-ox,-oy,width,height);
 const n=points.length-1, t=Math.min(n,tick), index=Math.floor(t), frac=t-index;
 const q=points[index], next=points[Math.min(n,index+1)];
 const [x,y,X,Y]=q.map((v,k)=>unit*(v+(next[k]-v)*frac));
 live.save();
 live.globalAlpha=.42+.58*Math.max(0, Math.min(1,(n+24-tick)/16));
 for(let i=Math.max(1,index-48);i<=index;i++){
  const a=points[i-1],b=points[i];
  segment(live,a[2]*unit,a[3]*unit,b[2]*unit,b[3]*unit,'rgba(255,250,230,'+Math.pow(1-(index-i)/49,1.8)+')',2.2)
 }
 const sz=Math.max(.74,Math.min(1.22,unit/120));
 function arm(a,b,c,d){
  segment(live,a,b,c,d,'#22190f9c',5.3*sz);
  segment(live,a,b,c,d,'#fffaf6',2.65*sz)
 }
 arm(0,0,x,y);arm(x,y,X,Y);
 disk(live,0,0,11*sz,'#292d32','#ffd1ae',1.45);
 disk(live,0,0,4.5*sz,'white');
 disk(live,x,y,8*sz,'#24282c','#fff',2.8*sz);
 disk(live,x,y,3*sz,'#fffcf8');
 live.shadowColor='#ff4f14';live.shadowBlur=19*ratio;
 disk(live,X,Y,10*sz,'#ff5a2a','#fff6eb',2.2*sz);
 live.shadowBlur=0;
 disk(live,X,Y,18*sz,null,'#ffd0aa93',1.1);
 live.restore()
}
function animate(timestamp){
 raf=0;if(!visible||!active||document.hidden)return;
 const dt=prevTime?Math.min(56,timestamp-prevTime):0;prevTime=timestamp;
 tick+=dt*.022;
 if(tick>=points.length+24)tick=0;
 frame();
 raf=requestAnimationFrame(animate)
}
function label(id,txt){$(id).title=txt;$(id).setAttribute('aria-label',txt)}
function simLabels(){
 label('playtoggle',active?'Pause':'Play');
 $('play-icon').setAttribute('href',active?'#pause':'#play');
 label('restart','Restart');label('adjust','Initial angles');label('dismiss','Close');
 $('stage').setAttribute('aria-label','Simulated double pendulum. Curves show the paths of the second mass for nearby initial angles.')
}
function sync(){
 if(raf)cancelAnimationFrame(raf);
 raf=0;prevTime=0;
 if(active&&visible&&!document.hidden)raf=requestAnimationFrame(animate);
 simLabels()
}
function settings(show){
 $('conditions').hidden=!show;
 $('adjust').setAttribute('aria-expanded',String(show));
 if(show)$('dismiss').focus({preventScroll:true});
}
$('playtoggle').onclick=()=>{active=!active;sync()};
$('restart').onclick=()=>{tick=0;active=true;frame();sync()};
$('adjust').onclick=()=>settings($('conditions').hidden);
$('dismiss').onclick=()=>{settings(false);$('adjust').focus({preventScroll:true})};
document.querySelectorAll('[data-config]').forEach(btn=>btn.onclick=()=>{
 initConditions(+btn.dataset.config);settings(false);$('adjust').focus({preventScroll:true});sync()
});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',()=>{if(reduced.matches){active=false;sync()}});
initConditions(0);
new ResizeObserver(redraw).observe($('stage'));
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe($('stage'));
sync();

document.addEventListener('click',e=>{
  if(!e.target.closest('#conditions,#adjust')) settings(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('conditions').hidden){settings(false);$('adjust').focus()}
});
