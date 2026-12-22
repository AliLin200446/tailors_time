// A semantic, keyboard-accessible hit target with no conventional button styling.
export function addThreadStart({desk,wake,unlock}){
 const button=document.createElement('button');button.className='thread-start';button.type='button';
 const label=document.createElement('span');button.setAttribute('aria-label','PULL the thread to start');
 label.innerHTML=`<b><svg aria-hidden="true" viewBox="0 0 72 36"><path fill="#932b19" d="M0 0H72l-3 3 3 3 -3 3 3 3 -3 3 3 3 -3 3 3 3 -3 3 3 3 -3 3 3 3H0l3 -3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 -3 -3 -3 3 -3Z"/><path d="M6 4H66V32H6Z" fill="none" stroke="#f3eee1" stroke-width=".9" stroke-dasharray="3 2"/></svg>PULL</b> the thread to start`;button.append(label);document.body.append(button);
 const patch=label.querySelector('b');
 let lastX=0,lastY=0;
 desk.setTugListener((x,y)=>{
  if(x===lastX&&y===lastY)return;
  lastX=x;lastY=y;
  patch.style.setProperty('--x',Math.min(3,x*.5)+'px');
  patch.style.setProperty('--y',y*.5+'px');
 });
 let done=false,pointer=null,origin=null;
 const finish=()=>{if(!done)wake()};
 button.addEventListener('pointerenter',()=>desk.invite({hover:true}));
 button.addEventListener('pointerleave',()=>{if(pointer===null)desk.invite({hover:false})});
 button.addEventListener('focus',()=>desk.invite({hover:true}));
 button.addEventListener('blur',()=>desk.invite({hover:false}));
 button.addEventListener('pointerdown',e=>{
  if(done||e.button!==0)return;
  pointer=e.pointerId;origin={x:e.clientX,y:e.clientY};button.setPointerCapture(e.pointerId);
  unlock(); // Called within the trusted gesture; the opening still awaits click/pull.

 });
 button.addEventListener('pointermove',e=>{
  if(done||e.pointerId!==pointer)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y,length=Math.hypot(dx,dy),scale=Math.min(1,32/Math.max(1,length));
  desk.invite({hover:true,x:dx*scale,y:dy*scale});if(length>=18)finish();
 });
 button.addEventListener('pointerup',e=>{if(e.pointerId===pointer){pointer=null;finish()}});
 button.addEventListener('pointercancel',()=>{pointer=null;desk.invite({hover:false,x:0,y:0})});
 button.addEventListener('click',finish); // Includes Enter, Space and assistive technology.
 function layout(){if(done)return;const {end,top}=desk.invitationAnchor();
  const w=innerWidth,h=document.querySelector('#scene').clientHeight,portrait=h>w;
  const safe=parseFloat(getComputedStyle(document.body).paddingLeft);
  const minX=16+safe;
  label.style.fontSize='';
  if(!portrait&&w/2-(Math.min(w,h)-20)/2<190)label.style.fontSize='16px';
  const width=label.offsetWidth;
  const margin=12,limit=h-label.offsetHeight-margin-parseFloat(getComputedStyle(document.body).paddingBottom);
  let labelX=Math.max(minX,end.x-70),labelY=Math.min(limit,end.y+(w<=600?20:14));
  const r=(Math.min(w,h)-20)/2+8;
  const leftEdge=()=>w/2-Math.sqrt(Math.max(0,r*r-(labelY-h/2)**2));
  if(!portrait&&labelX+width>leftEdge()){
   labelX=minX;
   const dx=Math.max(0,w/2-labelX-width);
   labelY=Math.min(limit,Math.max(labelY,h/2+Math.sqrt(Math.max(0,r*r-dx*dx))));
  }
  const x=Math.max(0,labelX-10),y=Math.max(0,top-8);
  Object.assign(button.style,{left:x+'px',top:y+'px',width:width+20+'px',height:Math.max(44,labelY+label.offsetHeight+6-y)+'px'});
  label.style.left=labelX-x+'px';label.style.top=labelY-y+'px';
 }
 layout();document.fonts.ready.then(layout);
 return{layout,contains:target=>button.contains(target),activate(){if(done)return;done=true;desk.setTugListener(null);desk.activateInvitation();button.remove()}};
}
