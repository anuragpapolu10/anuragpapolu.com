/* An exploded bike wheel drawn as line work: every part is one of the projects.
   8-speed cassette = the eight SRL projects. Canvas 2D, no libraries. Original drawing for anuragpapolu.com. */
const TAU=Math.PI*2;
const ring=(r,n=96)=>Array.from({length:n+1},(_,i)=>[r*Math.cos(i/n*TAU),r*Math.sin(i/n*TAU)]);
const arc=(r,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*Math.cos(t),r*Math.sin(t)]});
const gear=(r,teeth,h)=>{const o=[];for(let i=0;i<teeth;i++)for(const [f,d] of [[0,-h],[.26,-h],[.42,h],[.62,h],[.8,-h]]){const t=(i+f)/teeth*TAU;o.push([(r+d)*Math.cos(t),(r+d)*Math.sin(t)])}o.push(o[0]);return o};
/* a small island: smooth random height, cut into contour levels */
const island=()=>{const G=64,F=[],pk=[[-.26,.2,.95,.34],[.3,-.16,.78,.27],[.12,.46,.5,.2],[-.3,-.42,.46,.2],[.5,.24,.34,.16]];
 const hh=(x,y)=>{let v=-.1;for(const [a,b,k,s] of pk)v+=k*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));const w=Math.min(1,Math.max(0,v+.1)*4);return v+w*(.055*Math.sin(x*9+y*4)+.045*Math.sin(y*12-x*7+1)+.03*Math.sin(x*17+y*15+2))};
 for(let j=0;j<=G;j++)for(let i=0;i<=G;i++)F.push(hh(i/G*2-1,j/G*2-1));
 const lev=[];for(let k=0;k<12;k++){const L=.03+k*.083,seg=[];
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const a=F[j*(G+1)+i],b=F[j*(G+1)+i+1],d=F[(j+1)*(G+1)+i],e=F[(j+1)*(G+1)+i+1],x=i/G*2-1,y=j/G*2-1,s=2/G,p=[];
   if((a<L)!==(b<L))p.push([x+s*(L-a)/(b-a),y]);if((b<L)!==(e<L))p.push([x+s,y+s*(L-b)/(e-b)]);if((d<L)!==(e<L))p.push([x+s*(L-d)/(e-d),y+s]);if((a<L)!==(d<L))p.push([x,y+s*(L-a)/(d-a)]);
   for(let q=0;q+1<p.length;q+=2)seg.push([p[q],p[q+1]])}
  if(seg.length)lev.push({x:.2-k*.055,seg})}
 return lev};

export default function holo(cv,{projects,go,reduced}){
 const cx=cv.getContext('2d'),root=document.documentElement,box=cv.parentElement,tag=box.querySelector('.htag');
 const parts=[],by=g=>projects.map((p,i)=>[p,i]).filter(([p])=>p.g===g).map(([,i])=>i),id=n=>projects.findIndex(p=>p.id===n);
 /* part: x = place on the axle, w = spin speed, lines = flat polylines, pr = project index, hr = hit radius */
 const add=o=>{parts.push(Object.assign({w:1,a:0,lines:[],k:1},o));return parts[parts.length-1]};
 const spokes=[];for(let i=0;i<28;i++){const t=i/28*TAU,s=i%4<2?1:-1,h=t+s*.95,side=i%2?.2:-.2;spokes.push([[.17*Math.cos(h),.17*Math.sin(h),side],[1.13*Math.cos(t),1.13*Math.sin(t),0]])}
 add({x:0,w:1,pr:id('mile-prints'),hr:1.24,lines:[ring(1.27,120),ring(1.2,120),ring(1.14,120)]});
 add({x:0,w:1,k:.42,lines:[...spokes,ring(.17,28).map(p=>[...p,.2]),ring(.17,28).map(p=>[...p,-.2])]});
 const isl=island();add({x:-1.02,w:-.12,pr:id('map-studio'),hr:.62,k:.8,levels:isl});
 const ticks=[];for(let i=0;i<72;i++){const t=i/72*TAU,l=i%6?.035:.08;ticks.push([[.78*Math.cos(t),.78*Math.sin(t)],[(.78+l)*Math.cos(t),(.78+l)*Math.sin(t)]])}
 add({x:-1.95,w:.1,pr:id('explainers'),hr:.78,lines:[...ticks,ring(.78,90),...[0,1,2].map(i=>arc(.68,i*TAU/3,i*TAU/3+1.2,24))]});
 const slots=[];for(let i=0;i<18;i++){const t=i/18*TAU;slots.push([[.36*Math.cos(t),.36*Math.sin(t)],[.47*Math.cos(t+.16),.47*Math.sin(t+.16)]])}
 const arms=[];for(let i=0;i<6;i++){const t=i/6*TAU;arms.push([[.12*Math.cos(t),.12*Math.sin(t)],[.32*Math.cos(t+.5),.32*Math.sin(t+.5)]])}
 add({x:-2.6,w:1,pr:id('conversation'),hr:.5,lines:[ring(.51,64),ring(.32,48),ring(.12,24),...slots,...arms]});
 const srl=by('srl');srl.forEach((pi,i)=>{const r=.74-i*.052;add({x:.62+i*.135,w:1.6,pr:pi,hr:r,k:.95,lines:[gear(r,28-i*2,.018),ring(r-.09,48)]})});
 const bolts=[];for(let i=0;i<5;i++){const t=i/5*TAU,x=.42*Math.cos(t),y=.42*Math.sin(t);bolts.push(ring(.045,12).map(p=>[p[0]+x,p[1]+y]),[[.13*Math.cos(t),.13*Math.sin(t)],[.37*Math.cos(t),.37*Math.sin(t)]])}
 add({x:2.45,w:.62,pr:id('lede'),hr:.82,lines:[gear(.82,46,.018),ring(.7,72),ring(.5,60),ring(.13,24),...bolts]});
 parts.forEach(p=>{if(p.pr===-1||p.pr===undefined)p.pr=null});
 const order=parts.filter(p=>p.pr!==null).sort((a,b)=>a.x-b.x);
 let W=0,H=0,dpr=1,S=1,yaw=.5,vy=0,pit=.2,vp=0,spin=0,sv=0,t=0,last=0,vis=true,hov=null,auto=0,autoAt=2.2,drag=null,moved=0,mx=-1,my=-1,open=reduced?1:0,prog=0,pg=0,lastY=scrollY;
 const size=()=>{const r=box.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;S=Math.min(H*.312,W/6.3)};
 let P=null;const cam=()=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),D=7.2;
  P=(X,Y,Z)=>{const x=X*cy+Z*sy,z=-X*sy+Z*cy,y=Y*cp-z*sp,z2=Y*sp+z*cp,f=D/(D-z2);return [W/2+W*.02+x*f*S,H/2-y*f*S,z2]}};
 const draw=()=>{if(!W)return;cam();const night=root.hasAttribute('data-night'),ink=night?'236,234,242':'11,11,12',topo=night?'206,190,224':'11,11,12';
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineJoin='round';cx.lineCap='round';
  const act=hov!==null?hov:order[auto%order.length],e=1-Math.pow(1-open,3);
  /* axle */
  {const a=P(-2.95*e,0,0),b=P(2.95*e,0,0);cx.strokeStyle=`rgba(${ink},.3)`;cx.lineWidth=.8;cx.setLineDash([2,5]);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();cx.setLineDash([])}
  const B=[[],[],[],[],[]],hot=[];
  for(const p of parts){const X=p.x*e,ca=Math.cos(p.a),sa=Math.sin(p.a),on=p===act;p.bb=null;
   const put=(q,dx)=>P(X+(q[2]||0)+dx,q[0]*sa+q[1]*ca,q[0]*ca-q[1]*sa);
   if(p.levels){p.levels.forEach((l,li)=>{for(const s of l.seg){const a=put(s[0],l.x*e),b=put(s[1],l.x*e);if(on)hot.push([a,b]);else B[Math.max(0,Math.min(4,Math.round((a[2]+2.6)/5.2*4)))].push([[a,b],li%5===0?1.1:.7,1])}});}
   else for(const ln of p.lines){const pts=ln.map(q=>put(q,0));if(on){hot.push(pts);continue}
    for(let i=0;i<pts.length-1;i+=10){const c=pts.slice(i,i+11);B[Math.max(0,Math.min(4,Math.round((c[c.length>>1][2]+2.6)/5.2*4)))].push([c,p.k,0])}}
  }
  /* depth: near lines are crisp, far ones go soft and faint, like a shallow lens */
  B.forEach((L,d)=>{const near=d/4,al=.16+.62*near,soft=(1-near)*2.2;for(const kind of [0,1]){for(const pass of soft>.6?[0,1]:[1]){const g=new Map();for(const [c,k,tk] of L){if(tk!==kind)continue;if(!g.has(k))g.set(k,new Path2D());const q=g.get(k);q.moveTo(c[0][0],c[0][1]);for(let i=1;i<c.length;i++)q.lineTo(c[i][0],c[i][1])}
    for(const [k,q] of g){cx.strokeStyle=`rgba(${kind?topo:ink},${(pass?al*k:al*k*.2).toFixed(3)})`;cx.lineWidth=pass?.55+.6*near:1+soft*1.6;cx.stroke(q)}}}});
  /* the lit part: ink line with a red/blue lens fringe either side */
  {const q=new Path2D();let mxx=-1e9,top=null;for(const c of hot){q.moveTo(c[0][0],c[0][1]);for(let i=1;i<c.length;i++)q.lineTo(c[i][0],c[i][1]);for(const s of c)if(!top||s[1]<top[1])top=s}
   const fr=1.1+Math.min(3,Math.abs(sv)*.35+Math.abs(vy)*2);cx.globalCompositeOperation=night?'screen':'multiply';cx.lineWidth=1.3;
   cx.save();cx.translate(-fr,0);cx.strokeStyle=night?'rgba(255,70,70,.75)':'rgba(255,80,60,.6)';cx.stroke(q);cx.restore();cx.save();cx.translate(fr,0);cx.strokeStyle=night?'rgba(70,130,255,.85)':'rgba(40,130,255,.6)';cx.stroke(q);cx.restore();
   cx.globalCompositeOperation='source-over';cx.strokeStyle=night?'#fff':'#0b0b0c';cx.lineWidth=1.5;cx.stroke(q);
   /* label with a leader line */
   if(top&&open>.9){const w=tag.offsetWidth,lx=Math.max(4,Math.min(W-w-4,top[0]+(top[0]<W*.62?26:-26-w))),ly=Math.max(4,Math.min(top[1]-26,H-40)),ex=top[0]<W*.62?lx:lx+w;
    cx.strokeStyle=night?'rgba(255,226,77,.8)':'rgba(11,11,12,.75)';cx.lineWidth=1;cx.setLineDash([3,3]);cx.beginPath();cx.moveTo(top[0],top[1]);cx.lineTo(ex,ly+11);cx.stroke();cx.setLineDash([]);
    tag.style.transform=`translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;const n=projects[act.pr].t;if(tag.textContent!==n)tag.textContent=n;tag.classList.add('on')}}
  /* the bright arc: how far down the page you are */
  {const n=64,R=1.42,a0=Math.PI*.5,c=[];const m=Math.max(1,Math.round(n*(.06+.94*pg)));for(let i=0;i<=m;i++){const th=a0-i/n*TAU;c.push(P(0,R*Math.sin(th),R*Math.cos(th)))}
   const q=new Path2D();c.forEach((s,i)=>i?q.lineTo(s[0],s[1]):q.moveTo(s[0],s[1]));const full=new Path2D();for(let i=0;i<=n;i++){const th=i/n*TAU,s=P(0,R*Math.sin(th),R*Math.cos(th));i?full.lineTo(s[0],s[1]):full.moveTo(s[0],s[1])}
   cx.strokeStyle=`rgba(${ink},.22)`;cx.lineWidth=.8;cx.stroke(full);cx.lineCap='butt';if(night){cx.strokeStyle='rgba(255,255,255,.14)';cx.lineWidth=11;cx.stroke(q)}
   cx.globalCompositeOperation=night?'screen':'multiply';cx.lineWidth=3.4;for(const [o,k] of [[-1.3,'rgba(255,70,60,.8)'],[1.3,'rgba(50,120,255,.8)']]){cx.save();cx.translate(o,0);cx.strokeStyle=k;cx.stroke(q);cx.restore()}
   cx.globalCompositeOperation='source-over';cx.strokeStyle=night?'#fff':'#0b0b0c';cx.lineWidth=3.4;cx.stroke(q)}
 };
 const hit=(x,y)=>{if(!P)return null;let best=null,bd=14;const e=1-Math.pow(1-open,3);for(const p of order){for(let i=0;i<48;i++){const th=i/48*TAU,s=P(p.x*e,p.hr*Math.sin(th),p.hr*Math.cos(th)),d=Math.hypot(s[0]-x,s[1]-y)-s[2]*.8;if(d<bd){bd=d;best=p}}if(p.levels){const c=P(p.x*e,0,0);if(Math.hypot(c[0]-x,c[1]-y)<S*.3&&bd>6){best=p;bd=6}}}return best};
 const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{const [x,y]=pos(e);drag={x,y,t:performance.now()};moved=0;hov=hit(x,y);if(e.pointerType==='mouse'){try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
 cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);if(drag){const dx=x-drag.x,dy=y-drag.y;moved+=Math.abs(dx)+Math.abs(dy);vy=dx*.0052;yaw+=vy;pit=Math.max(-.5,Math.min(.75,pit+dy*.003));drag.x=x;drag.y=y;if(reduced)draw()}else{hov=hit(x,y);cv.style.cursor=hov?'pointer':'grab';if(reduced)draw()}});
 const up=e=>{if(!drag)return;const q=drag;drag=null;if(e.type==='pointerup'&&moved<7&&performance.now()-q.t<500&&hov)go(projects[hov.pr].id)};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!drag)hov=null});
 addEventListener('scroll',()=>{const d=scrollY-lastY;lastY=scrollY;sv+=d*.012;sv=Math.max(-9,Math.min(9,sv));const m=document.documentElement.scrollHeight-innerHeight;prog=m>0?Math.min(1,scrollY/m):0},{passive:true});
 new ResizeObserver(()=>{size();draw()}).observe(box);new IntersectionObserver(r=>{vis=r[0].isIntersecting}).observe(box);
 size();if(reduced){draw();new MutationObserver(draw).observe(root,{attributes:true});return}
 const loop=ts=>{requestAnimationFrame(loop);if(!vis||document.hidden||!cv.offsetParent){last=ts;return}
  const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;t+=dt;open=Math.min(1,open+dt/1.5);pg+=(prog-pg)*(1-Math.exp(-dt*6));
  if(!drag){yaw+=vy;vy*=Math.exp(-dt*2.6);const rest=(W>600?.5:.66)+.26*Math.sin(t*.21);let d=((rest-yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;yaw+=d*(1-Math.exp(-dt*.5));pit+=(.2+.07*Math.sin(t*.17)-pit)*(1-Math.exp(-dt*.5))}
  sv*=Math.exp(-dt*1.6);for(const p of parts)p.a-=(.22+sv)*p.w*dt;
  if(hov===null&&t>autoAt){auto++;autoAt=t+2.6}
  draw()};
 requestAnimationFrame(loop)}
