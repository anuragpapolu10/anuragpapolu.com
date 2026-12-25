/* tiny NYT-style 3D cyclist (design by Fable, see notes in index.tpl.html). Model space: +x forward, +y up, +z rider's right. */
import * as T from './three-lite.min.js';
export const CFG={S:128,OY:24,TILT:35*Math.PI/180,K:1,JUMP:.6};
const PALS={
 day:{body:'#3d3bf2',helmet:'#ff3c80',vent:'#c81f5e',frame:'#ff3c80',tyre:'#25233f',spoke:'#8a88a8',metal:'#25233f',shoe:'#f6f4fb',shadow:'#14123c',shA:.34,sky:'#ffffff',gnd:'#6460c8',hemi:1.9,dir:2.0},
 night:{body:'#8d8bff',helmet:'#ff5c95',vent:'#d63a74',frame:'#ff5c95',tyre:'#77719f',spoke:'#544a74',metal:'#77719f',shoe:'#f3eff8',shadow:'#05030f',shA:.55,sky:'#ffffff',gnd:'#4a4296',hemi:1.9,dir:1.8}};
export function makeRider(canvas,dpr){
 const {S,OY,TILT}=CFG,cT=Math.cos(TILT),sT=Math.sin(TILT);
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true});r.setPixelRatio(dpr);r.setSize(S,S,false);r.setClearColor(0,0);
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-S/2,S/2,S/2+OY,-S/2+OY,1,600);
 cam.position.set(0,300*cT,300*sT);cam.up.set(0,1,0);cam.lookAt(0,0,0);
 const hemi=new T.HemisphereLight('#fff','#999',2),sun=new T.DirectionalLight('#fff',1.5);sun.position.set(-.45,1,.55);scene.add(hemi,sun);
 const M={};for(const k of ['body','helmet','vent','frame','tyre','spoke','metal','shoe'])M[k]=new T.MeshLambertMaterial();
 const cyl=new T.CylinderGeometry(1,1,1,8),sph=new T.SphereGeometry(1,14,10),Y=new T.Vector3(0,1,0),d=new T.Vector3();
 const V=(x,y,z=0)=>new T.Vector3(x,y,z);
 const tube=(m,a,b,rad,geo=cyl)=>{d.subVectors(b,a);const len=d.length();m.position.addVectors(a,b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,d.divideScalar(len));if(geo===cyl)m.scale.set(rad,len,rad);else m.scale.set(m.userData.sx||1,len,m.userData.sz||1);return m};
 const root=new T.Group(),yaw=new T.Group(),air=new T.Group(),lean=new T.Group();scene.add(root);root.add(yaw);yaw.add(air);air.add(lean);
 const bike=new T.Group();lean.add(bike);let CUR=bike;
 const add=(geo,mat,par=CUR)=>{const m=new T.Mesh(geo,M[mat]);par.add(m);return m};
 const T_=(mat,a,b,rad)=>tube(add(cyl,mat),a,b,rad);
 const ball=(mat,p,sx,sy=sx,sz=sx,par=CUR)=>{const m=add(sph,mat,par);m.position.copy(p);m.scale.set(sx,sy,sz);return m};
 // shadow
 const sc=document.createElement('canvas');sc.width=sc.height=64;const g=sc.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const stex=new T.CanvasTexture(sc);stex.colorSpace=T.SRGBColorSpace;
 const smat=new T.MeshBasicMaterial({map:stex,transparent:true,depthWrite:false});
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),smat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.05;shadow.renderOrder=-1;
 const shYaw=new T.Group();root.add(shYaw);shYaw.add(shadow);
 // wheels
 const tor=new T.TorusGeometry(9,1.05,6,28);const wheels=[-15,15].map(x=>{const w=new T.Group();w.position.set(x,10,0);bike.add(w);add(tor,'tyre',w);const s=add(cyl,'spoke',w);s.scale.set(.32,17,.32);const s2=add(cyl,'spoke',w);s2.scale.set(.32,17,.32);s2.rotation.z=Math.PI/2;return w});
 // frame
 const BB=V(-2.8,8.2),RH=V(-15,10),FH=V(15,10),ST=V(-7.2,23.2),SAD=V(-8.9,28.6),HT=V(9.5,24.8),HB=V(10.6,21.0),BAR=V(12.8,25.6);
 T_('frame',ST,HT,.8);T_('frame',HB,BB,.85);T_('frame',BB,SAD,.8);T_('frame',BB,RH,.6);T_('frame',ST,RH,.55);T_('frame',FH,HT,.75);
 T_('metal',HT,BAR,.7);T_('metal',V(12.8,25.6,-5.6),V(12.8,25.6,5.6),.62);
 for(const s of [-1,1]){T_('metal',V(12.8,25.6,s*5.6),V(16,26.2,s*5.6),.62);T_('metal',V(16,26.2,s*5.6),V(14.8,21.6,s*5.6),.62)}
 ball('metal',V(-8.5,29.3),3.7,.75,1.5);
 const ring=add(new T.CylinderGeometry(2.6,2.6,.5,14),'metal');ring.rotation.x=Math.PI/2;ring.position.set(BB.x,BB.y,1.3);
 const crank=[add(cyl,'metal'),add(cyl,'metal')];
 // rider (stays upright while the bike sways under him)
 CUR=lean;
 const L1=13.2,L2=15.8,HIPZ=2.5,FOOTZ=3.6,KNEEZ=3.2,CR=5;
 const thighG=new T.CylinderGeometry(1.7,2.3,1,8),shinG=new T.CylinderGeometry(1.25,1.6,1,8),torsoG=new T.CylinderGeometry(3.5,3.0,1,12),armG=new T.CylinderGeometry(1.05,1.35,1,8);
 const torso=add(torsoG,'body');torso.userData.sz=1.4;const hipB=ball('body',V(0,0),3.0,3.0,4.2),shB=ball('body',V(0,0),3.5,3.5,4.9);
 const head=ball('body',V(0,0),3.2);
 const helG=new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI*.56);const hel=new T.Group();lean.add(hel);const hm=add(helG,'helmet',hel);hm.scale.set(4.9,3.9,3.9);
 for(const z of [-1.45,0,1.45]){const v=ball('vent',V(-.2,z?3.42:3.72,z),2.9,.34,.42,hel)}
 hel.rotation.z=-.3;
 const upA=[add(armG,'body'),add(armG,'body')],foA=[add(armG,'body'),add(armG,'body')],elb=[ball('body',V(0,0),1.25),ball('body',V(0,0),1.25)],hands=[ball('body',V(0,0),1.45),ball('body',V(0,0),1.45)];
 const thigh=[add(thighG,'body'),add(thighG,'body')],shin=[add(shinG,'body'),add(shinG,'body')],knee=[ball('body',V(0,0),1.7),ball('body',V(0,0),1.7)],shoe=[ball('shoe',V(0,0),2.7,1.15,1.35),ball('shoe',V(0,0),2.7,1.15,1.35)];
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e=new T.Vector3(),u=new T.Vector3(),f=new T.Vector3();
 /* two-bone IK: joint between A and B, bending toward pole */
 const ik=(A,B,l1,l2,pole,out)=>{u.subVectors(B,A);const D=u.length(),dd=Math.min(D,(l1+l2)*.995);u.divideScalar(D||1);f.copy(pole).addScaledVector(u,-pole.dot(u)).normalize();const al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd))));return out.copy(A).addScaledVector(u,l1*Math.cos(al)).addScaledVector(f,l1*Math.sin(al))};
 const FWD=V(1,0,0),PL=[V(-.25,.55,-.8).normalize(),V(-.25,.55,.8).normalize()];let night=null;
 const setPal=n=>{if(n===night)return;night=n;const P=PALS[n?'night':'day'];for(const k in M)M[k].color.set(P[k]);smat.color.set(P.shadow);smat.userData.a=P.shA;hemi.color.set(P.sky);hemi.groundColor.set(P.gnd);hemi.intensity=P.hemi;sun.intensity=P.dir};
 /* st: {ang, crank, dist, lean, z, vz, wob, bob(0..1 pedalling amount), night, rx, ry} */
 const update=st=>{setPal(!!st.night);const K=CFG.K,Yh=st.z*CFG.JUMP,w=st.wob>0?Math.sin(st.wob*40)*st.wob:0;
  const psi=-Math.atan2(Math.sin(st.ang)/cT,Math.cos(st.ang));
  root.position.set(st.rx||0,0,(st.ry||0)/cT);root.scale.setScalar(K);
  yaw.rotation.y=psi+w*.12;yaw.position.y=Yh;yaw.scale.setScalar(1+Yh*.003);
  /* bunny-hop pitch pivots on the rear tyre (front up) or the front tyre (nose down) */
  const pt=st.pitch!=null?st.pitch:(st.z>0?Math.max(-.2,Math.min(.24,st.vz*.0007)):0),pv=pt>=0?-15:15;air.rotation.z=pt;air.position.set(pv-pv*Math.cos(pt),-pv*Math.sin(pt),0);lean.rotation.x=st.lean+w*.5;
  shYaw.rotation.y=psi;shadow.scale.set(62*(1+Yh*.005),22*(1+Yh*.005),1);shadow.position.set(0,.05,0);shYaw.position.set(Yh*.22,0,Yh*.12);smat.opacity=smat.userData.a*(1-Math.min(.55,Yh/70));
  for(const wh of wheels)wh.rotation.z=-st.dist/10;
  const th=st.crank,dip=Math.max(st.wob>0?3*(st.wob/.5)**2:0,(st.crouch||0)*4.5),p=st.bob==null?1:st.bob;
  const sp=st.sprint||0,hipY=30.9-dip*.5+sp*3.8,hipX=-7.6+sp*4,SH=V(6.2+sp*3.2-dip*.3,38.9-dip-sp*1.9+(.4+sp*.8)*p*Math.sin(2*th+.6),(.5+sp*.2)*p*Math.sin(th)),HP=V(hipX+.2,hipY+1,0);
  /* sprint: bike rocks away from the pushing foot; body stays over it */
  const phi=-sp*.2*Math.cos(th)*p,cp=Math.cos(phi),spn=Math.sin(phi);bike.rotation.x=phi;
  const rx=v=>{const y=v.y*cp-v.z*spn;v.z=v.y*spn+v.z*cp;v.y=y;return v};
  tube(torso,HP,SH,0,torsoG);hipB.position.copy(HP);shB.position.copy(SH);
  head.position.set(SH.x+4.3+sp*.6,SH.y+3.1-sp*1.3,SH.z*.5);hel.position.set(SH.x+4.2+sp*.6,SH.y+3.5-sp*1.3,SH.z*.5);hel.rotation.z=-.3-sp*.22;
  for(let i=0;i<2;i++){const s=i?1:-1,ph=th+(i?0:Math.PI),px=BB.x+CR*Math.cos(-ph),py=BB.y+CR*Math.sin(-ph);
   tube(crank[i],a.set(BB.x,BB.y,s*1.9),b.set(px,py,s*1.9),.6);
   const F=rx(c.set(px+.3,py+1.3,s*FOOTZ)),H=a.set(hipX,hipY,s*HIPZ);ik(H,F,L1,L2,FWD,e);
   tube(thigh[i],H,e,0,thighG);tube(shin[i],e,F,0,shinG);knee[i].position.copy(e);
   rx(shoe[i].position.set(px+1.3,py+.8,s*FOOTZ));shoe[i].rotation.set(phi,0,-.12+.22*Math.sin(-ph+1.2));
   const LA=7.7+sp*.9,Sh=a.set(SH.x-.6,SH.y-.9,SH.z+s*4.7),Hd=rx(b.set(15.6-sp*.35,26.9-sp*4.1,s*5.6));ik(Sh,Hd,LA,LA,PL[i],e);
   tube(upA[i],Sh,e,0,armG);tube(foA[i],e,Hd,0,armG);elb[i].position.copy(e);hands[i].position.copy(Hd)}
  r.render(scene,cam)};
 const setDpr=v=>{if(r.getPixelRatio()!==v){r.setPixelRatio(v);r.setSize(S,S,false)}};
 return {update,setDpr,renderer:r,scene,cam};
}
