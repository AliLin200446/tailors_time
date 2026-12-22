// Only schedule frames while a spring is moving.
const tag=document.querySelector('.tag'),link=tag.querySelector('a');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pointer=null,origin,dragged=false,frame=0,last=0;
let x=0,y=0,vx=0,vy=0,tx=0,ty=0;
export function labelMoving(){return pointer!==null||frame!==0}
function target(dx,dy){
 tx=dx;ty=dy;
 if(!frame&&!reduced.matches){last=performance.now();frame=requestAnimationFrame(step)}
}
function step(now){
 const dt=Math.max(0,Math.min(.032,(now-last)/1000));last=now;
 vx+=((tx-x)*230-vx*15)*dt;
 vy+=((ty-y)*230-vy*15)*dt;
 x+=vx*dt;y+=vy*dt;
 frame=0;
 if(reduced.matches||Math.hypot(tx-x,ty-y,vx,vy)<.02){
  x=reduced.matches?0:tx;y=reduced.matches?0:ty;vx=vy=0;
 }else frame=requestAnimationFrame(step);
 tag.style.setProperty('--lean',x+'deg');
 tag.style.setProperty('--lift',y+'deg');
 tag.style.setProperty('--curl',Math.abs(y)*.68+'px');
}
reduced.onchange=()=>{if(reduced.matches){cancelAnimationFrame(frame);tx=ty=0;step(performance.now())}};
tag.onpointerenter=e=>{if(pointer===null&&e.pointerType==='mouse')target(-1.4,-9)};
tag.onpointerleave=()=>{if(pointer===null)target(0,0)};
tag.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return;
 dragged=false;pointer=e.pointerId;origin=e;
 e.target.setPointerCapture(pointer);
 target(0,-13);
};
tag.onpointermove=e=>{
 if(pointer!==e.pointerId)return;
 const dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY;
 if(Math.hypot(dx,dy)>5)dragged=true;
 target(19*Math.tanh(dx/65),-8+28*Math.tanh(dy/55));
};
tag.onlostpointercapture=tag.onpointercancel=tag.onpointerup=e=>{
 if(e.pointerId!==pointer)return;
 if(!dragged&&origin.pointerType==="touch"&&!reduced.matches){vx=48;vy=-125}
 pointer=null;target(0,0);
};
link.draggable=false;
link.onclick=e=>{if(dragged&&e.detail!==0)e.preventDefault()};
