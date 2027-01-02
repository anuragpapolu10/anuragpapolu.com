/* The work itself, in 3D: one frame per project, standing along a timeline.
   Point at a frame to pull it out, click to open it, drag to turn the view. Still unless touched. Canvas 2D, no libraries. */
const TW=512,TH=320;
export default function holo(cv,{projects,go,reduced}){
 const cx=cv.getContext('2d'),root=document.documentElement,box=cv.parentElement,tag=box.querySelector('.htag'),n=projects.length;
 let W=0,H=0,dpr=1,raf=0,last=0,open=reduced?1:0,sel=0,play=0,yaw=.6,pit=.2,ty=.6,tp=.2,h=0,w=0,gap=0,ox=0,oy=0,drag=null,moved=0,vis=true;
 const lift=projects.map(()=>0),pic=projects.map((p,i)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d'),s=Math.max(TW/im.naturalWidth,TH/im.naturalHeight),a=im.naturalWidth*s,b=im.naturalHeight*s;g.imageSmoothingQuality='high';g.drawImage(im,(TW-a)/2,(TH-b)*.4,a,b);pic[i]=c;wake()};im.src='media/'+(p.reel||p.home.v||p.home.i)+'.jpg';return null});
 const size=()=>{const r=box.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;F=parseFloat(getComputedStyle(box).getPropertyValue('--foot'))||0;h=Math.min((H-F)*.42,W*.3);w=h*TW/TH;place()};
 /* section labels: each hangs on a line from the first frame of its section. Placed for the resting view; only the lines follow a turn.
    Wide: labels sit right of their lines, last section highest. Narrow: left of their lines, last section lowest. Either way no line crosses a label. */
 let F=0,marks=[];const btns=[...box.querySelectorAll('.jump button')],first=btns.map(b=>Math.max(0,projects.findIndex(p=>p.g===b.dataset.sec)));
 const place=()=>{const y0=yaw,p0=pit;yaw=.6;pit=.2;const R=cam(),left=F>80,m=btns.length;
  marks=btns.map((b,j)=>{const i=first[j],x=R.P(i*gap,0,w+h*.1)[0],bw=b.offsetWidth;
   const top=left?(j?H-44*(m-j):H-F-4):H-36-(j?38*(j-1):0),want=left?x-8-bw:x+8,lx=Math.max(0,Math.min(W-bw,want));
   b.style.left=lx.toFixed(1)+'px';b.style.top=top.toFixed(1)+'px';
   return {i,x,y:lx<x&&lx+bw>x?top-2:top+16}});
  yaw=y0;pit=p0;box.classList.add('ready')};
 const cam=()=>{const c=Math.cos(yaw),s=Math.sin(yaw),q=Math.sin(pit),k=Math.cos(pit),pad=Math.max(6,W*.03);
  gap=(W-pad*2-w*s)/(n-1)/c;const rise=(n-1)*gap*s*q;ox=pad;oy=H-F-24-w*c*q;const e=1-Math.pow(1-open,3);
  return {P:(X,Y,Z)=>[ox+X*c+Z*s,oy-Y*k-X*s*q+Z*c*q],c,s,q,k,e,rise,step:gap*c}};
 /* how far a frame can rise and still leave room for its name */
 const up=i=>Math.max(h*.2,Math.min(h*.62,(C.P(i*gap,h,0)[1]-30)/C.k));
 let C=null;const css=v=>getComputedStyle(root).getPropertyValue(v).trim();
 const draw=()=>{if(!W)return;C=cam();const {P,c,s,q,k,e}=C,ink=css('--ink'),soft=css('--soft'),bg=css('--bg'),pin=css('--hi'),route=css('--drop'),acc=css('--hi2'),night=root.hasAttribute('data-night'),X=i=>i*gap*e;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineJoin='round';cx.imageSmoothingQuality='high';
  const line=(a,b,col,lw,al=1,d=[])=>{cx.globalAlpha=al;cx.strokeStyle=col;cx.lineWidth=lw;cx.setLineDash(d);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1};
  /* the timeline: a graduated rail along the front of the frames */
  const Z=w+h*.1,sub=5;line(P(0,0,Z),P(X(n-1),0,Z),soft,1,.8);
  for(let i=0;i<=(n-1)*sub;i++){const x=i/sub*gap*e,m=i%sub===0;line(P(x,0,Z),P(x,0,Z+h*(m?.085:.045)),soft,1,m?.9:.5)}
  /* lines down to the section labels */
  {const al=Math.max(0,(open-.7)/.3)*.8;if(al)for(const m of marks)line(P(X(m.i),0,Z),[m.x,m.y],soft,1,al)}
  /* frames, far to near */
  for(let i=n-1;i>=0;i--){const L=lift[i]*up(i),x=X(i),a=P(x,L+h,0),on=lift[i];
   const path=(o=0)=>{const A=P(x,L+h,0),B=P(x,L+h,w),D=P(x,L,w),E=P(x,L,0);cx.beginPath();[A,B,D,E].forEach((p,j)=>j?cx.lineTo(p[0]+o,p[1]):cx.moveTo(p[0]+o,p[1]));cx.closePath()};
   if(on>.02){const f=[P(x,0,0),P(x,0,w),P(x,L,0),P(x,L,w)];line(f[0],f[1],route,1.2,on,[4,4]);line(f[0],f[2],route,1.2,on,[4,4]);line(f[1],f[3],route,1.2,on,[4,4])}
   cx.fillStyle=bg;path();cx.fill();
   if(pic[i]){cx.save();cx.transform(w*s/TW,w*c*q/TW,0,h*k/TH,a[0],a[1]);cx.globalAlpha=.62+.38*on;cx.drawImage(pic[i],0,0);cx.restore()}
   if(on>.3){cx.globalAlpha=on*.9;cx.lineWidth=night?1.2:3.2;cx.strokeStyle=pin;path(-1.6);cx.stroke();cx.strokeStyle=acc;path(1.6);cx.stroke();cx.globalAlpha=1}
   cx.strokeStyle=ink;cx.lineWidth=on>.5?1.2:.8;cx.globalAlpha=.45+.55*on;path();cx.stroke();cx.globalAlpha=1}
  /* playhead under the frame that is out */
  {const x=play*gap*e,p=P(x,0,Z);line(p,P(x,0,Z-h*.1),night?pin:ink,1.5);cx.fillStyle=pin;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0]-5,p[1]+9);cx.lineTo(p[0]+5,p[1]+9);cx.closePath();cx.fill();if(!night){cx.strokeStyle=ink;cx.lineWidth=1;cx.stroke()}}
  /* name of that frame */
  {const t=projects[sel].t;if(tag.textContent!==t)tag.textContent=t;const tw=tag.offsetWidth,L=lift[sel]*up(sel),l=P(X(sel),L+h,0),lx=Math.max(2,Math.min(W-tw-2,l[0])),ly=l[1]-27;tag.style.transform=`translate(${lx.toFixed(1)}px,${Math.max(0,ly).toFixed(1)}px)`;tag.classList.toggle('on',open>.85)}};
 const tick=ts=>{raf=0;const dt=Math.min(.05,last?(ts-last)/1000:.016);last=ts;let busy=false;const go1=(v,t,r)=>{const d=t-v;if(Math.abs(d)<.0015)return t;busy=true;return v+d*(1-Math.exp(-dt*r))};
  if(open<1){open=Math.min(1,open+dt/1.3);busy=true}
  for(let i=0;i<n;i++)lift[i]=go1(lift[i],i===sel&&open>.7?1:0,11);play=go1(play,sel,11);yaw=go1(yaw,ty,8);pit=go1(pit,tp,8);
  draw();if(busy&&vis)raf=requestAnimationFrame(tick);else last=0};
 const wake=()=>{if(reduced){for(let i=0;i<n;i++)lift[i]=i===sel?1:0;play=sel;yaw=ty;pit=tp;draw();return}if(!raf&&vis)raf=requestAnimationFrame(tick)};
 const at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 /* each frame shows a strip at its right edge; pick by where that strip rests, so frames never flicker as they move */
 const pick=x=>{if(!C)return sel;return Math.max(0,Math.min(n-1,Math.ceil((x-(ox+w*C.s))/C.step)))};
 const onOut=(x,y)=>{if(!C)return false;const L=lift[sel]*up(sel),l=C.P(sel*gap,L,0),r=C.P(sel*gap,L+h,w);return x>=l[0]&&x<=r[0]&&y>=r[1]-20&&y<=l[1]+10};
 const set=i=>{if(i!==sel){sel=i;wake()}};
 cv.addEventListener('pointermove',e=>{const [x,y]=at(e);if(drag){const dx=x-drag.x,dy=y-drag.y;moved+=Math.abs(dx)+Math.abs(dy);drag.x=x;drag.y=y;if(e.pointerType==='touch')set(pick(x));else if(moved>5){ty=Math.max(.38,Math.min(.95,ty+dx*.003));tp=Math.max(.06,Math.min(.34,tp+dy*.002));wake()}return}
  if(e.pointerType==='touch')return;if(!onOut(x,y))set(pick(x))});
 cv.addEventListener('pointerdown',e=>{const [x,y]=at(e);drag={x,y,out:onOut(x,y)};moved=0;if(e.pointerType==='mouse'){try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
 cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||moved>8)return;const [x]=at(e);if(e.pointerType==='touch'&&!d.out){set(pick(x));return}go(projects[sel].id)});
 btns.forEach((b,j)=>{const f=()=>set(first[j]);b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')f()});b.addEventListener('focus',f)});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{size();draw()});
 cv.addEventListener('pointercancel',()=>{drag=null});
 cv.addEventListener('pointerleave',()=>{if(!drag){ty=.6;tp=.2;wake()}});
 new ResizeObserver(()=>{size();draw();wake()}).observe(box);new IntersectionObserver(r=>{vis=r[0].isIntersecting;if(vis)wake()}).observe(box);
 new MutationObserver(()=>draw()).observe(root,{attributes:true});size();wake()}
