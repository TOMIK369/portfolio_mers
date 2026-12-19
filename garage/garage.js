import * as T from './three.module.min.js';

const mount=document.querySelector('#mount');
const $=(s)=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const hero=new URLSearchParams(location.search).get('hero')==='1';
const bodyPaint=mat=>['burgundy','silver','paint'].includes(mat?.userData?.surface);
const cabinColor=mat=>['leather','ivory','carpet'].includes(mat?.userData?.surface);
if(hero)document.documentElement.classList.add('hero-mode');
let renderer,lite=false;
try{
 renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
}catch(e){
 try{
   renderer=new SoftwareRenderer();
   lite=true;
   document.querySelector('.screen-caption').setAttribute('title','Программный 3D-режим');
 }catch(e){
   $('#fallback').hidden=false;$('#model-status').hidden=true;mount.setAttribute('aria-busy','false');
   $('#tip').hidden=true;
   document.querySelectorAll('button').forEach(b=>b.disabled=true);
 }
}
if(renderer) launch().catch(error=>{
 console.error('300 SL загрузка:',error);
 $('#fallback').textContent='Не удалось загрузить модель 300 SL. Обновите страницу.';
 $('#fallback').hidden=false;$('#model-status').hidden=true;$('#tip').hidden=true;mount.setAttribute('aria-busy','false');
 document.querySelectorAll('button').forEach(b=>b.disabled=true);
 if(parent!==window&&location.origin!=='null')parent.postMessage({type:'noir:load-error'},location.origin);
});

function SoftwareRenderer(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)throw Error('Canvas 2D недоступен');
 this.domElement=canvas;
 this.setPixelRatio=()=>{};this.setClearColor=()=>{};
 let width=1,height=1,last=-Infinity,pixels,depth,frame;
 this.setSize=(w,h)=>{
   const scale=Math.min(w<580?1.23:1.03,1035/Math.max(w,h));
   width=canvas.width=Math.max(1,Math.round(w*scale));height=canvas.height=Math.max(1,Math.round(h*scale));
   frame=ctx.createImageData(width,height);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(width*height);
 };
 const viewProj=new T.Matrix4(),mvp=new T.Matrix4(),normMat=new T.Matrix3(),norm=new T.Vector3(),cache=new WeakMap();
 const eye=new T.Vector3(),ground=new T.Vector3();
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 // Color buffer and reciprocal-depth buffer: triangle coverage is composited once, with no alpha seams.
 function triangle(v,a,b,c,invert,backs,color){
   const ia=v[a+2],ib=v[b+2],ic=v[c+2];if(Math.min(ia,ib,ic)<=0)return;
   let x0=v[a],y0=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1];
   const signed=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);
   if(Math.abs(signed)<.023||(!backs&&(invert?signed<0:signed>0)))return;
   const xmin=Math.max(0,Math.floor(Math.min(x0,x1,x2))), xmax=Math.min(width-1,Math.ceil(Math.max(x0,x1,x2)));
   const ymin=Math.max(0,Math.floor(Math.min(y0,y1,y2))), ymax=Math.min(height-1,Math.ceil(Math.max(y0,y1,y2)));
   if(xmin>xmax||ymin>ymax)return;
   const inv=1/signed, uX=(y2-y0)*inv, uY=-(x2-x0)*inv, vX=-(y1-y0)*inv, vY=(x1-x0)*inv;
   const ud=ib-ia,vd=ic-ia;
   const l0=v[a+3],ul=v[b+3]-l0,vl=v[c+3]-l0;
   const g0=v[a+4],ug=v[b+4]-g0,vg=v[c+4]-g0,b0=v[a+5],ub=v[b+5]-b0,vb=v[c+5]-b0;
   let u0=uX*(xmin+.5-x0)+uY*(ymin+.5-y0),v0=vX*(xmin+.5-x0)+vY*(ymin+.5-y0);
   for(let y=ymin;y<=ymax;y++,u0+=uY,v0+=vY){
    let u=u0,w=v0,j=y*width+xmin;
    for(let x=xmin;x<=xmax;x++,u+=uX,w+=vX,j++){
      if(u<-.00001||w<-.00001||u+w>1.00001)continue;
      const d=ia+u*ud+w*vd;
      if(d<depth[j])continue;
      depth[j]=d;
      const r=clamp(Math.round(l0+u*ul+w*vl),0,255);
      if(color){
        const g=clamp(Math.round(g0+u*ug+w*vg),0,255),b=clamp(Math.round(b0+u*ub+w*vb),0,255);
        pixels[j]=0xff000000|(b<<16)|(g<<8)|r;
      }else pixels[j]=0xff000000|(r<<16)|(r<<8)|r;
    }
   }
 }
 this.render=(scene,camera,final=false)=>{
  const now=performance.now();
  if(!final&&now-last<32)return;
  last=now;if(!pixels)return;
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  depth.fill(0);pixels.fill(0);
  eye.copy(camera.position);viewProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  ground.set(0,.01,0).project(camera);
  const sx=(ground.x*.5+.5)*width,sy=(.5-ground.y*.5)*height;
  const rr=Math.min(width*.52,width*2.35/Math.max(3,eye.length()))+12,ry=rr*(.20+Math.abs(eye.y)/Math.max(3,eye.length())*.50);
  if(Number.isFinite(sx+sy))for(let y=Math.max(0,Math.floor(sy-ry));y<Math.min(height,sy+ry);y++)for(let x=Math.max(0,Math.floor(sx-rr));x<Math.min(width,sx+rr);x++){
    const d=((sx-x)/rr)**2+((sy-y)/ry)**2;
    if(d<1){const alpha=Math.round(204*(1-d)**2.1);pixels[y*width+x]=alpha<<24;}
  }
  for(const part of scene.children)if(part.isGroup)part.traverseVisible(m=>{
   if(!m.isMesh||Array.isArray(m.material))return;
   const geo=m.geometry,{position,normal}=geo.attributes,idx=geo.index;
   if(!position||!normal)return;
   let pf=cache.get(m);
   if(!pf){pf=new Float32Array(position.count*6);cache.set(m,pf);}
   mvp.multiplyMatrices(viewProj,m.matrixWorld);
   const p=mvp.elements,a=position.array,r=m.matrixWorld.elements;
   normMat.getNormalMatrix(m.matrixWorld);
   const mat=m.material,col=mat.color??new T.Color(0x5d5d5d);
   const base=255*Math.pow(Math.max(.001,.2126*col.r+.7152*col.g+.0722*col.b),1/2.2);
   const emissive=mat.emissiveIntensity?Math.max(mat.emissive?.r??0,mat.emissive?.g??0,mat.emissive?.b??0)*mat.emissiveIntensity*125:0;
   const isGlass=mat.userData.surface==='glass',isBody=bodyPaint(mat),isChrome=mat.userData.surface==='chrome';
   const chroma=cabinColor(mat)||isBody&&(Math.max(col.r,col.g,col.b)-Math.min(col.r,col.g,col.b)>.018);
   const toSRGB=c=>255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);
   const [red,green,blue]=chroma?[toSRGB(col.r),toSRGB(col.g),toSRGB(col.b)]:[base,base,base];
   for(let i=0,k=0,j=0;i<position.count;i++,k+=3,j+=6){
    const x=a[k],y=a[k+1],z=a[k+2],w=p[3]*x+p[7]*y+p[11]*z+p[15],qw=w>0.065?1/w:-1;
    pf[j]=(p[0]*x+p[4]*y+p[8]*z+p[12])*qw*width*.5+width*.5;
    pf[j+1]=height*.5-(p[1]*x+p[5]*y+p[9]*z+p[13])*qw*height*.5;
    pf[j+2]=qw;
    norm.fromBufferAttribute(normal,i).applyNormalMatrix(normMat);
    let nx=norm.x,ny=norm.y,nz=norm.z;
    let vx=eye.x-(r[0]*x+r[4]*y+r[8]*z+r[12]),vy=eye.y-(r[1]*x+r[5]*y+r[9]*z+r[13]),vz=eye.z-(r[2]*x+r[6]*y+r[10]*z+r[14]);
    const il=1/Math.max(.06,Math.hypot(vx,vy,vz));vx*=il;vy*=il;vz*=il;
    let nv=nx*vx+ny*vy+nz*vz;
    if(nv<0&&mat.side===T.DoubleSide){nv=-nv;nx=-nx;ny=-ny;nz=-nz;}
    if(isBody||isGlass){
      const rx=2*nv*nx-vx,ry=2*nv*ny-vy,rz=2*nv*nz-vz;
      // Reflections of two elongated studio softboxes, tapered softly at the strip ends.
      const strip1=Math.exp(-((ry-.57)**2)*22-((rx*.69+rz*.72+.14)**2)*8);
      const strip2=Math.exp(-((ry-.26)**2)*32-((rx*.95-rz*.31-.73)**2)*10);
      const strip3=Math.exp(-((ry-.68)**2)*9-((rx*.40+rz*.91+.36)**2)*4);
      const roofline=Math.exp(-((ry-.43)**2)*11-((rx*.70-rz*.715-.05)**2)*20)*(rx+rz<0?1:.18);
      const flank=Math.exp(-((ry-.29)**2)*18-((rx*.91-rz*.42-.72)**2)*9);
      const diff=clamp(.24*ny+.19*nx+.28*nz,0,.4);
      const f=clamp(1-nv,0,1)**2;
      if(isGlass)pf[j+3]=13+10*diff+23*strip1+15*strip3+10*f+9*strip2+22*roofline;
      else if(chroma){
        // Dark pigment supplies hue; softbox clearcoat is deliberately near neutral.
        const dif=.54+1.12*diff+.27*flank+.09*roofline;
        const coat=4+30*roofline+49*strip1+27*strip2+10*strip3+18*flank+13*f;
        pf[j+3]=Math.min(220,red*dif+coat*1.04);
        pf[j+4]=Math.min(188,green*dif+coat*.95);
        pf[j+5]=Math.min(198,blue*dif+coat*.99);
      }else pf[j+3]=24+Math.min(33,base*.22)+76*diff+75*roofline+91*strip1+46*strip2+27*strip3+37*flank+21*f;
    }else{
      const k1=Math.max(0,.37*nx+.82*ny+.42*nz),k2=Math.max(0,-.55*nx+.57*ny-.60*nz),k3=Math.max(0,-.77*nx+.36*ny+.47*nz);
      if(chroma){
        const light=.56+.46*k1+.26*k2+.22*k3;
        const sheen=5+9*(1-nv)**2;
        pf[j+3]=red*light+sheen;
        pf[j+4]=green*light+sheen;
        pf[j+5]=blue*light+sheen;
      }else pf[j+3]=Math.min(isChrome?226:255,Math.max(5,base*(.24+.69*k1+.39*k2+.33*k3)+emissive));
    }
   }
   const count=idx?.count??position.count,id=idx?.array;
   for(let i=0;i<count;i+=3)triangle(pf,6*(id?id[i]:i),6*(id?id[i+1]:i+1),6*(id?id[i+2]:i+2),mat.side===T.BackSide,mat.side===T.DoubleSide,chroma);
  });
  ctx.putImageData(frame,0,0);
 };
}

async function launch(){
 const scene=new T.Scene();
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.27;
 renderer.setClearColor(0x000000,0);
 mount.appendChild(renderer.domElement);
 renderer.domElement.setAttribute('aria-hidden','true');
 renderer.domElement.addEventListener('webglcontextlost',()=>{$('#fallback').hidden=false;});
 const camera=new T.PerspectiveCamera(33,1,.05,110);
 const hemi=new T.HemisphereLight(0xffffff,0x444444,2.1);
 scene.add(hemi);
 const light=(c,i,x,y,z)=>{let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)};
 light(0xffffff,3.8,1,6,6);light(0xffffff,2.6,-4,3,-4);light(0xffffff,1.8,-6,5,4);light(0xeeeeee,1.2,5,3,-3);
 if(!lite)makeEnvironment();
 const vehicle=new T.Group();
 scene.add(vehicle);
 const material=(color,metalness=.1,roughness=.45,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 const density=(v,min=3)=>lite?Math.max(min,Math.ceil(v*.67)):v;
 function mesh(geo,mat,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 const lerp=(a,b,t)=>a+(b-a)*t;
 function makeEnvironment(){
   const cn=document.createElement('canvas');cn.width=768;cn.height=384;
   const c=cn.getContext('2d'),g=c.createLinearGradient(0,0,0,384);g.addColorStop(0,'#444');g.addColorStop(.33,'#202020');g.addColorStop(.51,'#555');g.addColorStop(.68,'#111');g.addColorStop(1,'#080808');c.fillStyle=g;c.fillRect(0,0,768,384);
   function soft(x,y,w,h,opacity){const a=c.createRadialGradient(x,y,0,x,y,1);a.addColorStop(0,'rgba(255,255,255,'+opacity+')');a.addColorStop(.65,'rgba(255,255,255,'+(opacity*.7)+')');a.addColorStop(1,'transparent');c.save();c.translate(x,y);c.scale(w,h);const ag=c.createRadialGradient(0,0,0,0,0,1);ag.addColorStop(0,'rgba(255,255,255,'+opacity+')');ag.addColorStop(.65,'rgba(255,255,255,'+(opacity*.8)+')');ag.addColorStop(1,'transparent');c.fillStyle=ag;c.fillRect(-1,-1,2,2);c.restore()}
   soft(186,86,123,48,1);soft(610,78,135,58,.92);soft(448,133,109,20,.75);soft(32,162,100,29,.7);soft(332,177,22,44,.53);
   const env=new T.CanvasTexture(cn);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
   const p=new T.PMREMGenerator(renderer);scene.environment=p.fromEquirectangular(env).texture;
   p.dispose();env.dispose();
 }
 function makeShadow(){
   const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(64,128,5,64,128,64);g.addColorStop(0,'rgba(0,0,0,.68)');g.addColorStop(.58,'rgba(0,0,0,.43)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.scale(1,2);const h=x.createRadialGradient(64,64,3,64,64,64);h.addColorStop(0,'rgba(0,0,0,.9)');h.addColorStop(.67,'rgba(0,0,0,.55)');h.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=h;x.fillRect(0,0,128,128);x.restore();
   const sh=mesh(new T.PlaneGeometry(4.45,7.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),scene,0,.018,0);sh.rotation.x=-Math.PI/2;
 }
 if(!lite)makeShadow();
 const moves=[];
 function moving(g,dx,dy,dz){moves.push({g,base:g.position.clone(),offset:new T.Vector3(dx,dy,dz)});return g}
 const {build}=await import('../models/300sl.js');
 const spec=build(T,vehicle,{density,lite,material});
 if(!spec||!vehicle.children.length)throw Error('Модель 300 SL пуста');
 const neutral=new Set();
 vehicle.traverse(m=>{if(m.isMesh)for(const mat of [m.material].flat())if(!bodyPaint(mat)&&!cabinColor(mat))neutral.add(mat);});
 for(const mat of neutral){
  for(const col of [mat?.color,mat?.emissive])if(col?.isColor){
   const l=.2126*col.r+.7152*col.g+.0722*col.b;col.setRGB(l,l,l);
  }
 }
 for(const node of spec.parts??[])if(node?.object?.isObject3D&&Array.isArray(node.offset)&&node.offset.length===3&&node.offset.every(Number.isFinite))moving(node.object,...node.offset);
 const lid=spec.hood?.isObject3D?spec.hood:null;
 const axis=['x','y','z'].includes(spec.hingeAxis)?spec.hingeAxis:'x';
 const hinge=lid?.rotation[axis]??0;
 const angle=Number.isFinite(spec.hingeOpen)?spec.hingeOpen:-.92;
 const hingeAdjust=spec.explodedHingeAdjustment??0;
 const doorParts=(spec.doors??[]).filter(d=>d?.object?.isObject3D&&['x','y','z'].includes(d.axis)&&Number.isFinite(d.open)).map(d=>({...d,base:d.object.rotation[d.axis]}));
 const movableObjects=new Set([lid,...doorParts.map(d=>d.object),...moves.map(m=>m.g)]);
 $('#model-name').textContent=spec.name||'Мастерская';
 document.title=(spec.name||'Модель')+' · 3D-мастерская';
 $('#mount').setAttribute('aria-label','3D-модель '+(spec.name||'автомобиля')+': вращайте стрелками, приближайте кнопками плюс и минус');
 $('#hood').hidden=!lid;$('#doors').hidden=!doorParts.length;$('#parts').hidden=!moves.length;
 // Batch static geometry by material and part. Keep every independently animated group intact.
 function batchPart(parent){
   const list=[...parent.children];
   for(const c of list)if(c.isGroup)batchPart(c);
   const sets=new Map();
   for(const m of list)if(m.isMesh&&!m.isInstancedMesh&&!movableObjects.has(m)&&!Array.isArray(m.material)){
     if(!sets.has(m.material))sets.set(m.material,[]);
     sets.get(m.material).push(m);
   }
   for(const [mat,batch] of sets){
    if(batch.length<2)continue;
    const nv=batch.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
    const ni=batch.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
    const v=new Float32Array(nv*3),n=new Float32Array(nv*3);
    const indices=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    const a=new T.Vector3(),N=new T.Matrix3();let vo=0,io=0;
    for(const m of batch){
     m.updateMatrix();N.getNormalMatrix(m.matrix);
     if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
     const {position,normal}=m.geometry.attributes, ix=m.geometry.index;
     for(let i=0;i<position.count;i++){
       a.fromBufferAttribute(position,i).applyMatrix4(m.matrix).toArray(v,(vo+i)*3);
       a.fromBufferAttribute(normal,i).applyNormalMatrix(N).toArray(n,(vo+i)*3);
     }
     if(ix){for(let i=0;i<ix.count;i++)indices[io++]=vo+ix.getX(i);}
     else{for(let i=0;i<position.count;i++)indices[io++]=vo+i;}
     vo+=position.count;parent.remove(m);
    }
    const b=new T.BufferGeometry();
    b.setAttribute('position',new T.BufferAttribute(v,3));
    b.setAttribute('normal',new T.BufferAttribute(n,3));
    b.setIndex(new T.BufferAttribute(indices,1));b.computeBoundingSphere();mesh(b,mat,parent);
   }
 }
 batchPart(vehicle);
 const home={az:.62,el:.24,r:7.18,x:0,y:.69,z:.02,...spec.home};
 if(hero)home.r=Math.min(home.r,7.18);
 const cam={...home},wanted={...home};
 if(hero&&!reduced.matches){cam.az+=.15;cam.r*=1.08;cam.el+=.04;}
 let hood=false,doors=false,exploded=false,hoodNow=0,doorsNow=0,partsNow=0,needFrame=true,drag=null,thumbs=new Map(),basePinch=null,raf=0,inspected=null,mobileFit=.875;
 const setCam=(v)=>{Object.assign(wanted,v);requestFrame()};
 const showState=()=>{
   $('#hood').setAttribute('aria-pressed',String(hood));
   $('#parts').setAttribute('aria-pressed',String(exploded));
   $('#doors').setAttribute('aria-pressed',String(doors));
   $('#hood').textContent=hood?'Закрыть капот':'Открыть капот';
   $('#parts').textContent=exploded?'Собрать':'Разобрать';
   $('#doors').textContent=doors?'Закрыть двери':'Открыть двери';
   $('#state').textContent=inspected||(exploded?'Основные узлы разнесены':hood?'Капот открыт · моторный отсек':doors?'Двери «крыло чайки» открыты':'Осмотр автомобиля');
 };
 function returnCam(){
  return exploded?{az:.86,el:.40,r:9.55,x:0,y:.78,z:.04}:hood?{az:.65,el:.46,r:5.86,x:0,y:.88,z:.72}:doors?{az:1.04,el:.30,r:6.75,x:0,y:.88,z:-.05}:home;
 }
 $('#hood').addEventListener('click',()=>{inspected=null;hood=!hood;showState();setCam(returnCam());});
 $('#doors').addEventListener('click',()=>{inspected=null;doors=!doors;showState();setCam(returnCam());});
 $('#parts').addEventListener('click',()=>{inspected=null;exploded=!exploded;showState();setCam(returnCam());});
 $('#reset').addEventListener('click',()=>setCam(exploded?{...home,r:10}:home));
 const zoom=(d)=>{wanted.r=T.MathUtils.clamp(wanted.r*Math.exp(d),2.8,15.2);requestFrame()};
 $('#zi').addEventListener('click',()=>zoom(-.16));
 $('#zo').addEventListener('click',()=>zoom(.16));
 mount.addEventListener('wheel',e=>{if(hero&&document.activeElement!==mount&&!e.ctrlKey)return;e.preventDefault();zoom(T.MathUtils.clamp(e.deltaY*.0012,-.18,.18))},{passive:false});
 mount.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'&&e.button!==0)return;
   mount.setPointerCapture(e.pointerId);thumbs.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];basePinch=null;mount.classList.add('active');
 });
 mount.addEventListener('pointermove',e=>{
   if(!thumbs.has(e.pointerId))return;thumbs.set(e.pointerId,[e.clientX,e.clientY]);
   if(thumbs.size>=2){const [p,q]=thumbs.values();const dist=Math.hypot(p[0]-q[0],p[1]-q[1]);if(basePinch&&dist>0)zoom(Math.log(basePinch/dist));basePinch=dist;return;}
   if(drag){wanted.az-=(e.clientX-drag[0])*.009;wanted.el=T.MathUtils.clamp(wanted.el+(e.clientY-drag[1])*.007,.04,1.39);requestFrame()}
   drag=[e.clientX,e.clientY];
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])mount.addEventListener(k,e=>{
   thumbs.delete(e.pointerId);basePinch=null;drag=thumbs.size?[...thumbs.values()][0]:null;if(!thumbs.size)mount.classList.remove('active');
 });
 mount.addEventListener('keydown',e=>{
   switch(e.key){
    case 'ArrowLeft':wanted.az+=.15;break;
    case 'ArrowRight':wanted.az-=.15;break;
    case 'ArrowUp':wanted.el=Math.min(1.39,wanted.el+.11);break;
    case 'ArrowDown':wanted.el=Math.max(.04,wanted.el-.11);break;
    case '+':case '=':zoom(-.13);break;
    case '-':zoom(.13);break;
    case 'Home':setCam(home);break;
    default:return;
   }
   e.preventDefault();requestFrame();
 });
 function draw(){
  raf=0;let k=reduced.matches?1:.13;let remaining=needFrame?0.001:0;
  needFrame=false;
  for(const x of Object.keys(cam)){const dif=wanted[x]-cam[x];cam[x]+=dif*k;remaining+=Math.abs(dif);}
  const on=exploded?1:0,oh=hood?1:0,od=doors?1:0;
  remaining+=Math.abs(on-partsNow)+Math.abs(oh-hoodNow)+Math.abs(od-doorsNow);
  partsNow=lerp(partsNow,on,k);hoodNow=lerp(hoodNow,oh,k);doorsNow=lerp(doorsNow,od,k);
  for(const {g,base,offset} of moves)g.position.copy(base).addScaledVector(offset,partsNow);
  if(lid)lid.rotation[axis]=hinge+angle*hoodNow+hingeAdjust*partsNow;
  for(const d of doorParts)d.object.rotation[d.axis]=d.base+d.open*doorsNow;
  const closeMobile=(!exploded&&!doors&&!hood&&!inspected)?.875:1;
  const useMobileFit=hero&&mount.clientWidth<680&&camera.aspect<.94;
  remaining+=useMobileFit?Math.abs(closeMobile-mobileFit):0;
  mobileFit=lerp(mobileFit,closeMobile,k);
  const r=cam.r*(useMobileFit?mobileFit:1)*Math.min(2.75,Math.max(1,(camera.aspect<1?1.26:1.17)/camera.aspect));
  camera.position.set(cam.x+Math.sin(cam.az)*Math.cos(cam.el)*r,cam.y+Math.sin(cam.el)*r,cam.z+Math.cos(cam.az)*Math.cos(cam.el)*r);
  camera.lookAt(cam.x,cam.y,cam.z);
  renderer.render(scene,camera,remaining<.002||reduced.matches);
  if(remaining>.0009)requestFrame();
 }
 function requestFrame(){if(!raf)raf=requestAnimationFrame(draw)}
 const defaults={
  hood:{label:'Капот · петля и панель',hood:true,cam:{az:.65,el:.44,r:5.56,x:0,y:.94,z:.80}},
  engine:{label:'Двигатель · рядная шестёрка',hood:true,cam:{az:.58,el:.57,r:4.81,x:.02,y:.76,z:1.25}},
  body:{label:'Кузов · купе 300 SL',cam:{az:1.13,el:.24,r:6.48,x:0,y:.68,z:.14}},
  doors:{label:'Двери «крыло чайки» · верхние петли',doors:true,cam:{az:1.20,el:.26,r:6.36,x:0,y:.88,z:-.15}},
  cabin:{label:'Салон · кресла и приборная панель',doors:true,cam:{az:1.23,el:.46,r:5.46,x:0,y:.9,z:-.41}},
  wheels:{label:'Колёса · колесо и диск',cam:{az:1.27,el:.22,r:4.65,x:.74,y:.38,z:1.20}},
  brakes:{label:'Тормоза · барабан и ступица',explode:true,cam:{az:.60,el:.25,r:5.06,x:.96,y:.42,z:1.21}},
  lights:{label:'Оптика · передние фары',cam:{az:.26,el:.28,r:4.80,x:.04,y:.63,z:1.82}},
  chassis:{label:'Шасси · рама и трансмиссия',explode:true,cam:{az:1.22,el:.34,r:6.10,x:0,y:.38,z:.07}},
  suspension:{label:'Подвеска · рычаги и пружины',explode:true,cam:{az:1.04,el:.46,r:5.20,x:.67,y:.35,z:1.17}},
  exhaust:{label:'Выхлоп · трубы и насадка',cam:{az:2.84,el:.20,r:4.95,x:0,y:.36,z:-1.76}},
  reset:{cam:home}
 };
 const inspections=Object.freeze(Object.fromEntries(Object.entries(defaults).map(([id,fallback])=>{
  const custom=spec.inspections?.[id]??(id==='cabin'?spec.inspections?.interior:null);
  return[id,custom?{...fallback,...custom,cam:{...fallback.cam,...custom.cam}}:fallback];
 })));
 function reply(payload){if(parent!==window&&location.origin!=='null')parent.postMessage(payload,location.origin);}
 window.addEventListener('message',e=>{
   const d=e.data;
   if(e.source!==parent||e.origin!==location.origin||!d||d.type!=='noir:inspect')return;
   if(typeof d.part!=='string'||!Object.hasOwn(inspections,d.part)){
      reply({type:'noir:inspect-error',part:typeof d.part==='string'?d.part:null});return;
   }
   const next=inspections[d.part];
   hood=Boolean(next.hood&&lid);doors=Boolean(next.doors&&doorParts.length);exploded=Boolean(next.explode&&moves.length);inspected=next.label??null;
   showState();setCam(next.cam);reply({type:'noir:inspected',part:d.part});
 });
 const observer=new ResizeObserver(()=>{
  const {clientWidth:w,clientHeight:h}=mount;if(!w||!h)return;
  camera.aspect=w/h;
  if(hero){const mobile=w<680;camera.setViewOffset(w,h,mobile?-w*.014:-w*.145,mobile?h*.068:h*.055,w,h);}
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);requestFrame();
 });
 observer.observe(mount);requestFrame();
 document.querySelectorAll('button').forEach(button=>button.disabled=false);
 $('#model-status').hidden=true;mount.setAttribute('aria-busy','false');
 reply({type:'noir:ready'});
}
