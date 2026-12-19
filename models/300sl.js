/*
 * Independent hand-built Mercedes-Benz 300 SL Gullwing study.
 * Axes: +Z forward, +Y up, approximately one metre per scene unit.
 * Parametric body sections, hand-built trim and articulation; no downloaded mesh.
 */
export function build(T,root,{density=1,lite=false}={}) {
  const rad=Math.PI/180, V=(x,y,z)=>new T.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const ns=n=>Math.max(4,Math.round(n*(lite?.65:clamp(Number(density)||1,.55,1.3))));
  const m=(name,color,metalness,roughness,surface,extra={})=>{
    const a=new T.MeshPhysicalMaterial({color,metalness,roughness,side:T.DoubleSide,...extra});
    a.name=name;a.userData.surface=surface;return a;
  };
  const silver=m('Deep burgundy enamel',0x570f1d,.38,.225,'burgundy',{clearcoat:1,clearcoatRoughness:.16});
  const silverDark=m('Deep burgundy • shaded returns',0x390913,.36,.33,'burgundy',{clearcoat:.65});
  const chrome=m('Polished chrome',0xe8ecef,.94,.18,'chrome',{clearcoat:1});
  const metal=m('Cast and brushed metal',0x7d8184,.66,.36,'metal');
  const darkMetal=m('Satin mechanical steel',0x292c30,.40,.42,'metal');
  const rubber=m('Tyre / rubber',0x161719,.02,.72,'rubber');
  const tyreDetail=m('Sidewall and tread',0x222326,.03,.69,'rubber');
  const gasket=m('Seals & dark recess',0x161718,.04,.57,'rubber');
  const black=m('Recessed black',0x07080a,.10,.53,'dark');
  const glass=m('Smoke laminated glazing',0x31383e,.22,.115,'glass',{clearcoat:1,clearcoatRoughness:.09});
  const lamp=m('Ribbed clear headlamp',0xbfc6cd,.35,.24,'lamp',{clearcoat:1});
  const prism=m('Reflector facets',0x949da6,.63,.24,'chrome');
  const signal=m('Warm indicator glass',0xac783f,.31,.26,'lamp',{clearcoat:1});
  const rearTint=m('Red rear lens',0x733738,.30,.23,'lamp',{clearcoat:1});
  const leather=m('Cognac leather',0x803615,.02,.60,'leather');
  const piping=m('Seat piping',0xd79554,.01,.58,'leather');
  const ivory=m('Ivory steering rim',0xf6dda4,.10,.37,'ivory');
  const liner=m('Felt and woven carpet',0x252831,.02,.83,'carpet');
  const white=m('Dial markings',0xeae7d9,.08,.56,'lamp');
  const windowSeal=new T.MeshLambertMaterial({color:0x090909,side:T.DoubleSide});
  windowSeal.name='Matte window seal';windowSeal.userData.surface='rubber';
  const shelfFelt=new T.MeshLambertMaterial({color:0x1c1c1c,side:T.DoubleSide});
  shelfFelt.name='Charcoal parcel shelf';shelfFelt.userData.surface='dark';
  const dashHide=m('Dark saddle upper roll',0x522712,.01,.73,'leather');
  const all=[windowSeal,shelfFelt,dashHide,silver,silverDark,chrome,metal,darkMetal,rubber,tyreDetail,gasket,black,glass,lamp,prism,signal,rearTint,leather,piping,ivory,liner,white];

  const group=(parent,name)=>{const a=new T.Group();a.name=name;parent.add(a);return a;};
  const add=(parent,geo,mat,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,mat);a.position.set(x,y,z);parent.add(a);return a;};
  function surface(parent,nu,nv,fn,mat,flip=false,name=''){
    nu=ns(nu);nv=ns(nv);
    const p=[],ind=[];
    for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){
      const q=fn(j/nu,i/nv);p.push(q[0],q[1],q[2]);
    }
    for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){
      const a=i*(nu+1)+j,b=a+1,c=a+nu+1,d=c+1;
      if(flip)ind.push(a,c,b,b,c,d);else ind.push(a,b,c,b,d,c);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ind);geo.computeVertexNormals();
    const mesh=add(parent,geo,mat);mesh.name=name;return mesh;
  }
  function tube(parent,points,rr,mat,s=22,d=7){
    const pts=points.map(a=>Array.isArray(a)?V(...a):a);
    if(pts.length<2)return null;
    const c=pts.length===2?new T.LineCurve3(pts[0],pts[1]):new T.CatmullRomCurve3(pts);
    return add(parent,new T.TubeGeometry(c,pts.length===2?1:ns(s),rr,lite?5:d,false),mat);
  }
  const beam=(p,a,b,r,mt)=>tube(p,[a,b],r,mt,1,7);
  function ell(parent,mat,x,y,z,sx,sy,sz,a=0){
    const mesh=add(parent,new T.SphereGeometry(1,ns(24),ns(14)),mat,x,y,z);
    mesh.scale.set(sx,sy,sz);mesh.rotation.x=a;return mesh;
  }
  function cyl(parent,mat,x,y,z,r,h,axis='y',teeth=28,r2=r){
    const a=add(parent,new T.CylinderGeometry(r,r2,h,ns(teeth),1),mat,x,y,z);
    if(axis==='z')a.rotation.x=Math.PI/2;if(axis==='x')a.rotation.z=Math.PI/2;return a;
  }
  function ring(parent,mat,x,y,z,r,t,axis='z',segments=40){
    const a=add(parent,new T.TorusGeometry(r,t,lite?5:ns(8),ns(segments)),mat,x,y,z);
    if(axis==='x')a.rotation.y=Math.PI/2;if(axis==='y')a.rotation.x=Math.PI/2;return a;
  }
  function box(parent,mat,x,y,z,w,h,d){
    return add(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function softbox(parent,mat,x,y,z,w,h,d,r=.02){
    // True rounded boxes: smooth, coherent normals, without coincident decorative caps.
    const g=new T.BoxGeometry(w,h,d,5,5,5),a=g.getAttribute('position');
    const hx=w*.5,hy=h*.5,hz=d*.5;
    r=Math.min(r,hx*.9,hy*.9,hz*.9);
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),v=a.getY(i),z=a.getZ(i);
      const ix=clamp(u,-hx+r,hx-r),iy=clamp(v,-hy+r,hy-r),iz=clamp(z,-hz+r,hz-r);
      const dx=u-ix,dy=v-iy,dz=z-iz,l=Math.hypot(dx,dy,dz)||1;
      a.setXYZ(i,ix+dx/l*r,iy+dy/l*r,iz+dz/l*r);
    }
    g.computeVertexNormals();return add(parent,g,mat,x,y,z);
  }
  function pts(n,f){return Array.from({length:n+1},(_,i)=>f(i/n));}
  function interp(rows,k,z){
    let i=0;while(i<rows.length-2&&rows[i+1][0]<z)i++;
    const b=rows[i],c=rows[i+1],a=rows[Math.max(0,i-1)],d=rows[Math.min(rows.length-1,i+2)];
    const t=clamp((z-b[0])/(c[0]-b[0])),t2=t*t,t3=t2*t;
    const mb=(c[k]-a[k])/(c[0]-a[0])*(c[0]-b[0]);
    const mc=(d[k]-b[k])/(d[0]-b[0])*(c[0]-b[0]);
    return (2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*mb+(-2*t3+3*t2)*c[k]+(t3-t2)*mc;
  }

  // z, half-width at shoulder, crown elevation, lower sill elevation.
  const stations=[
    [-2.235,.604,.555,.312],[-2.189,.662,.615,.271],[-2.11,.734,.669,.226],[-1.95,.788,.720,.181],
    [-1.66,.848,.765,.157],[-1.30,.886,.787,.149],[-.98,.869,.799,.145],[-.66,.839,.809,.141],
    [-.25,.827,.825,.138],[.24,.829,.857,.137],[.55,.845,.873,.139],[.88,.881,.859,.141],
    [1.22,.892,.845,.146],[1.56,.874,.809,.153],[1.86,.828,.758,.165],[2.015,.791,.717,.182],
    [2.126,.755,.677,.208],[2.195,.726,.640,.244],[2.235,.704,.602,.273]
  ];
  const zRear=-2.235,zNose=2.235,frontWheel=1.20,rearWheel=-1.20,wheelR=.337,track=.704,wheelY=.337;
  const archRound=.404,archFall=.378,archEnd=.424;
  const BW=z=>interp(stations,1,z), crown=z=>interp(stations,2,z), sill=z=>interp(stations,3,z);
  const wrapped=(x,z)=>{
    const u=Math.min(1,Math.abs(x)/Math.max(BW(z),.001));
    return z-.159*smooth((z-1.6)/.635)*u*u+.138*smooth((-z-1.72)/.515)*u*u;
  };
  const G=(x,c,w)=>Math.exp(-((x-c)/w)*((x-c)/w));
  const fenderPeak=(u,z)=>.074*G(u,.72,.30)*G(z,1.28,.56)+.041*G(u,.77,.29)*G(z,-1.23,.50)+.086*G(u,.91,.27)*G(z,2.095,.35)+.051*G(u,.89,.26)*G(z,-2.083,.34);
  const upper=(x,z)=>{
    const u=clamp(Math.abs(x)/BW(z));
    const roll=.093*(1-Math.sqrt(Math.max(0,1-u**4.8)))+.016*u*u;
    return crown(z)-roll+fenderPeak(u,z);
  };
  const shoulder=z=>upper(BW(z),z);
  const doorA=-.93,doorB=.276;
  const doorDrop=z=>{
    if(z<doorA||z>doorB)return 0;
    return .205*smooth((z-doorA)/.105)*smooth((doorB-z)/.105);
  };
  const sideHigh=z=>shoulder(z)-doorDrop(z);
  const wheelCenter=z=>Math.abs(z-frontWheel)<Math.abs(z-rearWheel)?frontWheel:rearWheel;
  const archAt=z=>{
    const d=Math.abs(z-wheelCenter(z));
    if(d>=archEnd)return sill(z);
    const y=wheelY+Math.sqrt(archRound**2-Math.min(d,archFall)**2);
    return Math.max(sill(z),lerp(y,sill(z),smooth((d-archFall)/(archEnd-archFall))));
  };
  function sx(z,y){
    const t=clamp((y-sill(z))/(shoulder(z)-sill(z)));
    return BW(z)-.118*(1-t)**2.12;
  }
  function sp(s,z,y,pad=0){const x=s*(sx(z,y)+pad);return[x,y,wrapped(x,z)];}
  const top=(x,z)=>[x,upper(x,z),wrapped(x,z)];
  const sideBody=group(root,'Exterior · pressed shell with open wheel arches');
  for(const s of [-1,1]){
    // Segment boundaries match wheel opening and doors, so an arch is an actual silhouette.
    const segments=[
      [zRear,rearWheel-archEnd,false],[rearWheel-archEnd,rearWheel+archEnd,true],[rearWheel+archEnd,doorB,false],
      [doorB,frontWheel-archEnd,false],[frontWheel-archEnd,frontWheel+archEnd,true],
      [frontWheel+archEnd,zNose,false]
    ].filter(x=>x[1]-x[0]>.0001);
    for(const [a,b,arc] of segments){
      surface(sideBody,12,arc?54:Math.max(10,Math.round((b-a)*44)),(u,v)=>{
        // Side skin never crosses the opening radius when the sill overlaps an arch.
        const z=arc?lerp(a,b,(1-Math.cos(v*Math.PI))*.5):lerp(a,b,v);
        const low=archAt(z);
        const high=Math.max(low,sideHigh(z));
        return sp(s,z,lerp(low,high,u));
      },silver,s<0,'curved side skin');
    }
    // Black stitched liners behind the cut arch. Broad silver wheel brows taper into the fender.
    for(const zz of [rearWheel,frontWheel]){
      const isFront=zz>0;
      surface(sideBody,7,44,(u,v)=>{
        const z=zz+lerp(-archEnd+.001,archEnd-.001,(1-Math.cos(Math.PI*v))*.5);
        const y=archAt(z)-.001;
        const x=s*lerp(sx(z,y),.595,u);
        return[x,y+.008*u,wrapped(x,z)];
      },gasket,s>0,'inner wheel opening return');
      // Inner wheelhouse closes against the arch return, behind the tyre.
      surface(sideBody,6,54,(u,v)=>{
        const z=zz+(archEnd+.015)*(2*v-1);
        const y=lerp(sill(z)-.009,Math.max(.475,archAt(z)+.012),u);
        return [s*.595,y,z];
      },black,s<0,'wheelhouse inboard shield');
      for(const end of [-1,1])surface(sideBody,8,8,(u,v)=>{
        const z=zz+end*lerp(archEnd,archFall,v);
        const y=lerp(sill(z)-.002,archAt(z)+.004,v);
        return [s*lerp(.593,sx(z,y)-.008,u),y,z];
      },black,end*s<0,'wheelhouse end flange');
      surface(sideBody,10,46,(u,v)=>{
        const a=lerp(isFront?.40:.53,Math.PI-(isFront?.39:.57),v);
        const taper=Math.sin(v*Math.PI)**.62;
        const z=zz+(archRound+.024*u*taper)*Math.cos(a);
        const y=Math.max(archAt(z),wheelY+(archRound+.038*u*taper)*Math.sin(a))+.003;
        const x=s*(sx(z,y)+.023*Math.sin(u*Math.PI)*taper+.002);
        return[x,y,wrapped(x,z)];
      },silver,s>0,'flowing wheel eyebrow');
    }
  }
  // Body deck deliberately absent beneath cabin entry and under opening hood.
  const hoodBack=.47,hoodNose=2.043;
  const hoodW=z=>lerp(.536,.488,smooth((z-1.32)/.72))-.044*smooth((z-1.88)/.17)-.044*smooth((.59-z)/.13);
  function topzone(a,b,from,to,mat=silver,parent=sideBody,nx=21,nz=25){
    return surface(parent,nx,nz,(u,v)=>{
      const z=lerp(a,b,v);return top(lerp(from(z),to(z),u),z);
    },mat,true);
  }
  topzone(zRear,-1.47,z=>-BW(z),BW,silver,sideBody,37,35);
  for(const [a,b,depth] of [[-1.47,-1.075,.078],[.312,hoodBack,.074]]){
    surface(sideBody,54,15,(u,v)=>{
      const z=lerp(a,b,v),x=(2*u-1)*BW(z),p=top(x,z);
      const fade=smooth((.618-Math.abs(x))/.042)*smooth((z<0?z-a:b-z)/.049);
      p[1]-=depth*fade;
      return p;
    },silver,true,'recess under trimmed window base');
  }
  topzone(hoodNose,zNose,z=>-BW(z),BW,silver,sideBody,37,15);
  topzone(hoodBack,hoodNose,z=>-BW(z),z=>-hoodW(z)-.004,silver,sideBody,13,39);
  topzone(hoodBack,hoodNose,z=>hoodW(z)+.004,BW,silver,sideBody,13,39);
  // Sills below opened door are full depth with brushed closing edge and interior ledge.
  for(const s of [-1,1]) {
    surface(sideBody,12,38,(u,v)=>{
      const z=lerp(doorA,doorB,v),y=sideHigh(z);
      const x=s*(sx(z,y)-.114*u);
      return[x,y-.016*u,wrapped(x,z)];
    },silverDark,s===1,'body sill ledge');
    tube(sideBody,pts(30,t=>{
      const z=lerp(rearWheel+.383,frontWheel-.383,t);
      return sp(s,z,.392-.019*Math.cos(t*2*Math.PI),.0035);
    }),.009,chrome,28,5);
  }
  const wallZ=(x,y,z,sign)=>{
    const y0=sill(z)+.014,uy=upper(x,z),v=clamp((y-y0)/Math.max(.001,uy-y0));
    return wrapped(x,z)+sign*.020*Math.sin(v*Math.PI)*(1-(Math.abs(x)/BW(z))**6);
  };
  const cap=group(sideBody,'Rounded front and tail body closures');
  for(const [z,sign] of [[zNose,1],[zRear,-1]]){
    surface(cap,43,20,(u,v)=>{
      const x=lerp(-BW(z),BW(z),u),y=lerp(sill(z)+.014,upper(x,z),v);
      return[x,y,wallZ(x,y,z,sign)];
    },silver,sign===-1,'rolled valance');
  }

  // The hood is a real separate surface with a visible return and a hinge at the cowl.
  const hood=group(root,'Opening hood • rear hinge');
  hood.position.set(0,upper(0,hoodBack)-.002,hoodBack);
  function hp(x,z,drop=0){const q=top(x,z);return[q[0],q[1]-hood.position.y-drop,q[2]-hoodBack];}
  surface(hood,38,44,(u,v)=>{
    const z=lerp(hoodBack+.004,hoodNose-.005,v),x=(u*2-1)*hoodW(z);
    return hp(x,z);
  },silver,true,'curved bonnet exterior');
  surface(hood,23,26,(u,v)=>{
    const z=lerp(hoodBack+.013,hoodNose-.017,v),x=(u*2-1)*(hoodW(z)-.012);
    return hp(x,z,.023);
  },silverDark,false,'hood underside');
  for(const s of [-1,1]){
    const ze=pts(34,t=>{const z=lerp(hoodBack+.005,hoodNose-.006,t);return hp(s*hoodW(z),z,.005);});
    tube(hood,ze,.004,silverDark,38,5);
    const br=pts(12,t=>{const z=lerp(.66,1.91,t);return hp(s*(.29-.13*t),z,.031);});
    tube(hood,br,.010,silverDark,15,6);
  }
  const zl=hoodNose-.005;
  tube(hood,pts(24,t=>hp((2*t-1)*hoodW(zl),zl,.005)),.004,silverDark,25,5);
  // Low longitudinal power domes softly blend across the bonnet.
  for(const s of [-1,1])surface(hood,15,25,(u,v)=>{
    const z=lerp(.64,1.88,v),w=.079*(.36+.64*Math.sin(v*Math.PI)**.65);
    const x=s*(.267-.048*v)+(2*u-1)*w;
    const p=hp(x,z,.0015);
    p[1]+=.019*Math.sin(u*Math.PI)**2*Math.sin(v*Math.PI)**1.4;return p;
  },silver,true,'formed bonnet bulge');

  // Cabin contours: classic narrow dome, wrapped front/back glazing, independent gullwing shells.
  const cab=group(root,'Cabin surround');
  const cabRows=[
    [-1.545,.559,.794,.761],[-1.44,.604,.869,.785],[-1.255,.628,1.040,.798],
    [-1.06,.632,1.160,.810],[-.87,.639,1.240,.823],[-.63,.644,1.285,.833],
    [-.41,.647,1.300,.845],[-.20,.642,1.290,.853],[.025,.635,1.250,.861],
    [.19,.622,1.183,.866],[.34,.616,1.060,.870],[.474,.606,.877,.869]
  ];
  const cf=(z,t)=>{
    const e=interp(cabRows,3,z), h=interp(cabRows,2,z), b=interp(cabRows,1,z);
    return[b*Math.sin(t),e+(h-e)*Math.max(0,Math.cos(t))**.81,z+.022*Math.sin(t)**2*smooth((z-.03)/.40)];
  };
  const cabA=-.944,cabB=.257,thetaH=.358,thetaR=1.5705;
  function capstrip(p,za,zb,ta,tb,mt,no=35,nz=26){
    surface(p,no,nz,(u,v)=>cf(lerp(za,zb,v),lerp(ta,tb,u)),mt,true);
  }
  capstrip(cab,-1.545,cabA,-thetaR,thetaR,silver,42,37);
  capstrip(cab,cabB,.474,-thetaR,thetaR,silver,43,24);
  capstrip(cab,cabA,cabB,-thetaH,thetaH,silver,28,38);
  // Blend thick radii at windshield transitions and retain painted A-pillars on each side.
  for(const [za,zb,amax,kind] of [[.274,.452,1.365,'front'],[-1.502,-.963,1.310,'rear']]){
    const windowPt=(t,z,raise=.008)=>{
      const q=cf(z,t);q[0]+=Math.sign(t)*raise*.58*Math.sin(Math.abs(t));q[1]+=raise;
      q[2]+=(kind==='front'?1:-1)*raise*.85;return q;
    };
    function wz(t,v){return lerp(za+.018*Math.abs(t/amax)**4,zb-.021*Math.abs(t/amax)**4,v);}
    surface(cab,43,24,(u,v)=>{const t=lerp(-amax,amax,u);return windowPt(t,wz(t,v));},glass,true,kind+' windscreen');
    // The exterior glazing sits over the structural surround. Give the inside
    // its own smoke finish; the outer wiper arms must never pass through it.
    surface(cab,43,24,(u,v)=>{
      const t=lerp(-amax,amax,u);
      return windowPt(t,wz(t,v),-.007);
    },glass,false,kind+' interior glazing');
    for(const v of [0,1])tube(cab,pts(50,u=>{
      const t=lerp(-amax,amax,u);return windowPt(t,wz(t,v),-.010);
    }),.007,gasket,48,6);
    if(kind==='front')for(const side of [-1,1]){
      const blade=(u,offset)=>{
        const t=side*lerp(.112,.841,u);
        return windowPt(t,wz(t,.85-.037*Math.sin(u*Math.PI)),offset);
      };
      tube(cab,pts(22,u=>blade(u,.014)),.005,gasket,23,6);
      tube(cab,pts(22,u=>blade(u,.019)),.003,chrome,23,6);
      const base=top(side*.26,.488);base[1]+=.005;
      cyl(cab,darkMetal,...base,.011,.013,'y',18);
      tube(cab,[base,[side*.257,.899,.48],blade(.42,.024)],.0045,chrome,12,6);
    }
    const outline=[...pts(38,u=>{const t=lerp(-amax,amax,u);return windowPt(t,wz(t,0),.010);}),
      ...pts(10,v=>windowPt(amax,wz(amax,v),.010)).slice(1),
      ...pts(38,u=>{const t=lerp(amax,-amax,u);return windowPt(t,wz(t,1),.010);}).slice(1),
      ...pts(10,v=>windowPt(-amax,wz(-amax,1-v),.010)).slice(1)];
    tube(cab,outline,.012,gasket,94,5);tube(cab,outline.map(p=>[p[0],p[1]+.005,p[2]+(kind==='front'?.003:-.003)]),.006,chrome,94,5);
  }
  const mix3=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
  // Pressed quarter panels and scuttle cheeks follow the edge of each glass surround.
  for(const s of [-1,1]){
    for(const front of [false,true]){
      const edge=front?cabB:cabA, stop=front?.455:-1.48, sign=front?1:-1;
      const cheek=(u,v)=>{
        const z=lerp(edge,stop,v),a=cf(z,s*thetaR);
        const ze=z+(front?doorB-cabB:doorA-cabA)*(1-v)**2;
        const b=sp(s,ze,Math.max(shoulder(ze),archAt(ze)));
        const q=mix3(a,b,u);
        q[0]+=s*.034*Math.sin(u*Math.PI)*u;
        q[1]+=.035*Math.sin(u*Math.PI);
        // Fade the shoulder into the original deck outside the door opening.
        const blend=smooth((v-(front?.36:.3))/(front?.61:.64))*smooth(u/.38);
        q[1]=Math.max(archAt(q[2]),lerp(q[1],upper(q[0],ze)-.006,blend));
        return q;
      };
      surface(sideBody,17,24,cheek,silver,s*sign>0,'formed shoulder at door shut');
      // Folded edge into the cabin. The inner liner extends to the footwell / luggage shelf.
      const shut=(u,v)=>mix3(cheek(u,0),[s*.579,lerp(cf(edge,s*thetaR)[1]-.018,.537,u),edge+.044*sign],v);
      surface(sideBody,17,7,shut,silverDark,s<0,'door jamb return');
      tube(sideBody,pts(18,u=>shut(u,.08)),.006,gasket,20,6);
      surface(sideBody,18,6,(u,v)=>{
        const p=cf(lerp(edge,stop,u),s*thetaR);
        return mix3(p,[s*.575,front?.65:.695,p[2]],v);
      },leather,s<0,'quarter interior trim');
      // Fold the cut edge of each fixed pillar inward, following the glazing.
      const rebate=(t,u)=>{
        const p=cf(edge,s*t);
        return [p[0]-s*.023*Math.sin(t)*u,p[1]-.024*Math.cos(t)*u,p[2]+sign*.012*u];
      };
      surface(cab,22,5,(u,v)=>rebate(lerp(thetaH,thetaR,u),v),silverDark,s<0,'pillar flange');
      tube(cab,pts(26,u=>rebate(lerp(thetaH,thetaR,u),.7)),.006,gasket,28,6);
    }
    surface(cab,5,38,(u,v)=>{
      const p=cf(lerp(cabA,cabB,v),s*thetaH);
      return [p[0]-s*.005*u,p[1]-.025*u,p[2]];
    },silverDark,s<0,'roof hinge rail');
  }
  // Low shelf over the rear bulkhead. The leading edge rounds down into
  // the upholstery and follows both seat backs, then returns into the quarters.
  const shelfPt=(u,v)=>{
    const t=2*u-1,side=t*t;
    const x=t*lerp(.599,.588,v);
    const z=lerp(-.947-.063*side,-1.468+.012*side,v);
    const y=.742+.067*smooth(v)+.018*side-.013*(1-v)**7;
    return [x,y,z];
  };
  surface(sideBody,42,20,shelfPt,shelfFelt,false,'tailored rear shelf');
  surface(sideBody,42,8,(u,v)=>{
    const [x,y,z]=shelfPt(u,0);
    return [x,lerp(y,.684,v),z+.008*Math.sin(v*Math.PI*.8)];
  },leather,true,'rounded leather bulkhead return');
  // Wrap both shelf corners up to the curved window reveal.
  for(const edge of [0,1])surface(sideBody,22,6,(u,v)=>{
    const a=shelfPt(edge,u);
    const b=cf(lerp(cabA,-1.48,u),(edge?1:-1)*thetaR);
    return mix3(a,b,smooth(v));
  },shelfFelt,!!edge,'quarter shelf fillet');
  tube(sideBody,pts(44,u=>shelfPt(u,0)),.0035,dashHide,44,6);
  for(const [z,dir] of [[cabA,-1],[cabB,1]]){
    surface(cab,36,8,(u,v)=>{
      const p=cf(z+dir*(dir>0?.178:.539),lerp(-thetaR,thetaR,u));
      return [p[0],lerp(p[1],dir>0?.816:.738,v),p[2]-dir*.04*v];
    },windowSeal,dir>0,'glass base return');
  }
  for(const s of [-1,1]){
    // Seal beneath the hinge and alongside the door step.
    tube(sideBody,pts(52,t=>{
      const z=lerp(doorA,doorB,t),y=sideHigh(z);
      return [s*(sx(z,y)-.009),y+.002,z];
    }),.009,gasket,56,6);
  }
  // Cowl vents remain outside the glazing.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)tube(cab,[[s*(.071+i*.052),.884,.479],[s*(.077+i*.052),.882,.498]],.005,chrome,1,5);
  }
  const doors=[];
  const doorShells=[];
  for(const s of [-1,1]){
    const carrier=group(root,(s<0?'Left':'Right')+' removable door assembly');
    const d=group(carrier,(s<0?'Left':'Right')+' gullwing hinge');
    let zmid=(cabA+cabB)*.5;
    // One straight line through both pintles. The roof itself curves away at the ends.
    const hp0=cf(zmid,s*thetaH);
    d.position.set(hp0[0],hp0[1]+.007,zmid);
    const rel=(q)=>[q[0]-d.position.x,q[1]-d.position.y,q[2]-d.position.z];
    function fz(t,v) {
      // Keep a four millimetre reveal against each fixed pillar.
      return lerp(cabA+.004,cabB-.004,v);
    }
    const roofD=(t,v,pad=0)=>{
      const q=cf(fz(t,v),s*t);
      q[0]+=s*pad*Math.sin(t);q[1]+=pad*Math.cos(t);
      return rel(q);
    };
    // Fixed fork and pin on the roof, central knuckle and bent leaf on the door.
    // All door coordinates below are local to the pin axis. The two halves
    // therefore separate only when the entire door carrier is removed.
    const hinges=[];
    for(const z of [-.678,-.038]){
      const pinX=d.position.x, pinY=d.position.y, dz=z-zmid;
      const a=cf(z,s*(thetaH-.062)), b=cf(z,s*(thetaH+.11));
      const base=[a[0],a[1]-.006,z], shoe=rel([b[0],b[1]-.009,z]);
      const center=[pinX,pinY,z];
      const eye=[0,0,dz];
      hinges.push({center,eye,shoe});
      // Roof shoe and the two cheeks of the clevis.
      const plate=softbox(cab,silverDark,...base,.061,.014,.112,.006);
      plate.rotation.z=-s*.186;
      for(const offset of [-.039,.039]){
        const seat=[base[0],base[1]+.002,z+offset];
        const trunnion=[pinX,pinY,z+offset];
        beam(cab,seat,trunnion,.012,darkMetal);
        cyl(cab,metal,...trunnion,.015,.022,'z',20);
        cyl(cab,chrome,seat[0]-s*.016,seat[1]+.008,seat[2],.005,.005,'y',12);
      }
      cyl(cab,chrome,...center,.008,.112,'z',20);
      cyl(d,metal,...eye,.016,.055,'z',20);
      for(const k of [-1,1])ring(d,chrome,0,0,dz+k*.023,.016,.0018,'z',20);
      const elbow=[s*.031,-.009,dz];
      for(const offset of [-.011,.011]){
        const p=[0,0,dz+offset],q=[elbow[0],elbow[1],dz+offset],r=[shoe[0],shoe[1],dz+offset];
        beam(d,p,q,.0105,metal);beam(d,q,r,.0105,metal);
        ell(d,metal,...q,.0106,.0106,.0106);
      }
      // Inside cheek links the pin to the underside of the reinforced rail.
      // From the passenger side the outer strap is hidden by the raised door.
      const inner=[shoe[0]-s*.008,shoe[1]-.018,dz];
      const bend=[s*.017,inner[1]-.022,dz];
      beam(d,eye,bend,.013,metal);
      beam(d,bend,inner,.013,metal);
      cyl(d,metal,...bend,.013,.03,'z',18);
      cyl(d,chrome,...bend,.007,.034,'z',16);
      const backing=softbox(d,metal,...inner,.041,.012,.068,.005);
      backing.rotation.z=-s*.29;
      for(const offset of [-.04,.04]){
        const anchor=[pinX-s*.029,a[1]-.02,z+offset];
        beam(cab,anchor,[pinX,pinY,z+offset],.011,metal);
        beam(cab,anchor,[base[0],base[1],z+offset],.009,darkMetal);
      }
      const leaf=softbox(d,darkMetal,...shoe,.052,.015,.073,.005);
      leaf.rotation.z=-s*.29;
      for(const off of [-.023,.023])cyl(d,chrome,shoe[0],shoe[1]-.008,dz+off,.005,.004,'y',12);
    }
    // Turned lip behind the upper door skin, visible from the cabin.
    surface(d,6,31,(u,v)=>roofD(lerp(thetaH+.005,.523,u),v,-.018),silverDark,s<0,'inner hinge reinforcement');
    tube(d,pts(34,v=>roofD(.51,v,-.019)),.005,gasket,34,6);
    const tA=.531,tB=1.520, area=(t,v,offset)=>{
      // Silver window surround; center glazing is separate solid glass.
      const a=.075+.026*smooth((t-.97)/.42),b=.920-.081*smooth((t-1.20)/.33);
      return roofD(t,lerp(a,b,v),offset);
    };
    surface(d,24,31,(u,v)=>roofD(lerp(thetaH+.005,thetaR,u),v),silver,s===1,'gullwing roof press');
    surface(d,24,29,(u,v)=>area(lerp(tA,tB,u),v,.009),glass,s===1,'side glass');
    const line=[...pts(34,v=>area(tA,v,.012)),...pts(14,u=>area(lerp(tA,tB,u),1,.012)).slice(1),
      ...pts(34,v=>area(tB,1-v,.012)).slice(1),...pts(14,u=>area(lerp(tB,tA,u),0,.012)).slice(1)];
    tube(d,line,.010,gasket,94,5);tube(d,line.map(q=>[q[0]+s*.005,q[1]+.003,q[2]]),.0045,chrome,94,5);

    const lowD=(u,v,inside=0)=>{
      const z=fz(thetaR,v);
      const doorZ=lerp(doorA+.005,doorB-.005,v);
      const zBlend=lerp(z,doorZ,smooth(u));
      const topPoint=cf(z,s*thetaR);
      const base=sp(s,doorZ,sideHigh(doorZ)+.010,.0005);
      const c1=V(s*(BW(z)-.042),lerp(topPoint[1],base[1],.18)+.011,zBlend);
      const c2=V(s*(sx(doorZ,base[1])+.019),lerp(topPoint[1],base[1],.39),zBlend);
      const c0=V(...topPoint),c3=V(...base);const h=1-u;
      const q=c0.multiplyScalar(h**3).addScaledVector(c1,3*h*h*u).addScaledVector(c2,3*h*u*u).addScaledVector(c3,u**3);
      q.x-=s*inside;
      return rel([q.x,q.y,q.z]);
    };
    // Rolled door edges move with the hinge, fixed weatherstrips stay on the body.
    const absolute=p=>[p[0]+d.position.x,p[1]+d.position.y,p[2]+d.position.z];
    for(const v of [0,1]){
      const end=v?cabB:cabA,sign=v?1:-1;
      surface(d,24,5,(u,w)=>roofD(lerp(thetaH,thetaR,u),v,-.019*w),silverDark,s<0,'folded upper door rim');
      surface(cab,24,5,(u,w)=>{
        const t=lerp(thetaH,thetaR,u),p=cf(end,s*t);
        return [p[0]-s*.006*Math.sin(t),p[1]-.006*Math.cos(t),p[2]-sign*.016*w];
      },gasket,s<0,'upper shut seal');
      surface(d,20,5,(u,w)=>lowD(u,v,.024*w),silverDark,s<0,'door end cap');
      surface(sideBody,20,7,(u,w)=>{
        const p=absolute(lowD(u,v,.006));
        const z=v?doorB:doorA;
        const q=mix3(cf(end,s*thetaR),sp(s,z,shoulder(z)),u);
        q[0]+=s*.034*Math.sin(Math.PI*u)*u;
        q[1]+=.035*Math.sin(Math.PI*u);
        return mix3(q,p,w);
      },silver,s<0,'shaped shut face');
    }
    surface(d,6,37,(u,v)=>lowD(1,v,.024*u),silverDark,s<0,'lower door fold');
    surface(d,6,37,(u,v)=>lowD(0,v,.024*u),leather,s<0,'window ledge');
    surface(d,5,31,(u,v)=>roofD(thetaH+.005,v,-.018*u),gasket,s<0,'hinge edge');
    surface(d,20,37,(u,v)=>lowD(u,v),silver,s>0,'outer aluminium lower door');
    surface(d,14,25,(u,v)=>lowD(u,v,.024),leather,s<0,'interior door card');
    tube(d,pts(22,v=>lowD(.99,v,.001)),.006,gasket,27,6);
    for(const v of [.005,.995])tube(d,pts(14,u=>lowD(u,v,.001)),.005,gasket,16,6);
    const handle=lowD(.67,.37,-.007),ha=handle.slice(),hb=handle.slice();ha[2]-=.05;hb[2]+=.045;
    tube(d,[ha,handle,hb],.009,chrome,13,7);
    const handrail=lowD(.29,.50,.042);
    tube(d,[[handrail[0],handrail[1]-.016,handrail[2]-.10],handrail,[handrail[0],handrail[1]-.017,handrail[2]+.086]],.011,chrome,13,6);
    doors.push({object:d,axis:'z',open:s*1.43,hinges});
    doorShells.push(carrier);
  }

  // Distinct grille, inset wire, thick bright trim and 3D lenses.
  const face=group(root,'Face • chrome mouth and lighting');
  function star(p,x,y,z,r,mt=chrome){
    ring(p,mt,x,y,z,r,.0045,'z',34);
    for(let j=0;j<3;j++){
      const a=Math.PI/2+j*2*Math.PI/3;
      beam(p,[x,y,z+.004],[x+r*.86*Math.cos(a),y+r*.86*Math.sin(a),z+.003],r*.052,mt);
    }
  }
  const frontF=(x,y)=>wallZ(x,y,zNose,1)+.008;
  const lampFit=[];
  const grilleLoop=pts(80,t=>{
    const a=t*2*Math.PI,c=Math.cos(a),sn=Math.sin(a);
    const x=.465*Math.sign(c)*Math.abs(c)**.58;
    const y=.465+.115*Math.sign(sn)*Math.abs(sn)**.64+.009*Math.abs(c);
    return[x,y,frontF(x,y)+.014];
  });
  const shell=new T.BufferGeometry(),fpos=[0,.470,frontF(0,.470)+.014],fi=[];
  for (const p of grilleLoop.slice(0,-1))fpos.push(...p);
  for(let i=1;i<=80;i++)fi.push(0,i,i===80?1:i+1);
  shell.setAttribute('position',new T.Float32BufferAttribute(fpos,3));shell.setIndex(fi);shell.computeVertexNormals();add(face,shell,black);
  tube(face,grilleLoop,.016,chrome,88,8);
  tube(face,pts(32,t=>{const x=lerp(-.462,.462,t),y=.469+.01*Math.abs(x);return[x,y,frontF(x,y)+.036];}),.010,chrome,36,7);
  for(let i=-13;i<=13;i++){
    const x=i*.031, l=.083*(1-.38*(Math.abs(x)/.41)**3);
    const y=.469;
    beam(face,[x,y-l,frontF(x,y-l)+.020],[x,y+l,frontF(x,y+l)+.020],.0016,darkMetal);
  }
  star(face,0,.47,frontF(0,.470)+.059,.110);

  for(const s of [-1,1]){
    const x=s*.621,y=.602,z=wallZ(x,y,zNose,1);
    // Lamp contact is derived from the same curved skin as the nose, not a guessed Z.
    // The paint nacelle spans the body plane, and the rear of the bezel seats inside it.
    const nacelle=ell(face,silver,x,y-.007,z-.065,.131,.142,.102);
    nacelle.rotation.y=s*.28;nacelle.rotation.x=-.13;
    const h=group(face,s<0?'Left headlamp cluster':'Right headlamp cluster');
    h.position.set(x,y,z-.006);h.rotation.y=s*.24;h.rotation.x=-.13;
    ell(h,gasket,0,0,-.013,.111,.123,.039);
    ring(h,chrome,0,0,.019,.106,.010,'z',52).scale.y=1.10;
    ell(h,prism,0,0,.018,.096,.105,.032);
    for(let i=-4;i<=4;i++){
      const xx=i*.018, len=.090*Math.sqrt(Math.max(0,1-(xx/.096)**2)),zz=.038+.011*(1-Math.abs(i)/4);
      tube(h,[[xx,-len,zz-.004],[xx,0,zz+.003],[xx,len,zz-.004]],.0018,lamp,8,5);
    }
    for(let i=-2;i<=2;i++){const yy=i*.024;beam(h,[-.075,yy,.044],[.075,yy,.044],.0015,lamp);}
    ell(h,lamp,0,0,.031,.087,.095,.020);
    const ix=s*.630, iy=.450, iz=wallZ(ix,iy,zNose,1);
    const turn=group(face,s<0?'Left front signal collar':'Right front signal collar');
    turn.position.set(ix,iy,iz-.008);turn.rotation.y=s*.26;
    ell(turn,silver,0,0,-.018,.044,.043,.033);
    ell(turn,gasket,0,0,.001,.038,.038,.020);
    ring(turn,chrome,0,0,.014,.036,.005,'z',36);
    ell(turn,signal,0,0,.019,.031,.031,.017);

    // Inset rear nacelle reaches into the wing; the flanged oval remains in contact
    // even viewed along the opposite quarter. The mounted surface normal points out.
    const tx=s*.553;
    const ty=upper(tx,zRear)-.043;
    const tz=wallZ(tx,ty,zRear,-1);
    const tr=group(face,s<0?'Left rear lamp seated in quarter':'Right rear lamp seated in quarter');
    tr.position.set(tx,ty,tz+.009);tr.rotation.y=Math.PI-s*.37;
    ell(tr,silver,0,0,-.018,.057,.063,.050);
    ell(tr,gasket,0,0,.002,.037,.051,.030);
    ell(tr,chrome,0,0,.011,.036,.050,.024);
    ell(tr,rearTint,0,.012,.027,.029,.028,.012);
    ell(tr,signal,0,-.023,.026,.023,.014,.010);
    lampFit.push({front:{skinZ:z,baseZ:h.position.z},indicator:{skinZ:iz,baseZ:turn.position.z},rear:{skinZ:tz,baseZ:tr.position.z}});
  }
  function bumper(name,z,y,sz,width,sign) {
    const b=group(root,name);
    tube(b,pts(41,t=>{
      const x=lerp(-width,width,t),u=Math.abs(x/width);
      return[x,y+.044*u*u,z-sign*(sz*u**2.05)];
    }),.038,chrome,46,9);
    for(const s of [-1,1]){
      const end=ell(b,chrome,s*width,y+.044,z-sign*sz,.036,.0375,.036);
      end.rotation.y=s*sign*.19;
      const x=s*.485,zz=z-sign*sz*(Math.abs(x)/width)**2.05;
      ell(b,chrome,x,y+.026,zz+sign*.020,.036,.068,.052);
      ell(b,gasket,x,y+.022,zz+sign*.061,.025,.051,.014);
    }
    return b;
  }
  const frontBar=bumper('Front chrome bumper',2.246,.307,.130,.766,1);
  const rearBar=bumper('Rear chrome bumper',-2.247,.308,.112,.699,-1);
  const plateY=.464, plateZ=wallZ(0,plateY,zRear,-1)-.006;
  softbox(face,silverDark,0,plateY,plateZ+.006,.288,.121,.047,.015);
  softbox(face,chrome,0,plateY,plateZ-.010,.259,.095,.017,.007);
  softbox(face,black,0,plateY,plateZ-.019,.239,.077,.009,.005);

  // Fender air exits, bright sill strips, mirrors and highlights.
  const jewelry=group(sideBody,'Exterior chrome, vents and fender mirrors');
  for(const s of [-1,1]){
    const vpt=(z,y,eps=0)=>sp(s,z,y,eps);
    surface(jewelry,17,14,(u,v)=>{
      const y=lerp(.491,.706,v),z=lerp(.530+.054*v,.807+.062*v,u);
      return vpt(z,y,.010);
    },darkMetal,s<0,'recessed wing vent');
    for(let k=0;k<5;k++){
      const z=.575+k*.043;
      tube(jewelry,[vpt(z,.509,.014),vpt(z+.022,.589,.018),vpt(z+.051,.684,.014)],.010,silverDark,11,7);
    }
    for(const y of [.552,.631])
      tube(jewelry,pts(17,v=>vpt(lerp(.541,.853,v)+(y-.54)*.28,y,.023)),.007,chrome,18,6);
    // Physical curved fender mirrors, signature view in the supplied reference.
    const p=vpt(.650,.773,.008);
    tube(jewelry,[p,[p[0]+s*.016,p[1]+.073,p[2]-.004],[p[0]+s*.004,p[1]+.094,p[2]-.012]],.008,chrome,9,7);
    ell(jewelry,chrome,p[0]+s*.004,p[1]+.109,p[2]-.015,.032,.027,.035);
    ell(jewelry,glass,p[0]+s*.005,p[1]+.110,p[2]-.043,.029,.024,.009);
  }
  const trunkLine=[...pts(20,t=>{const z=lerp(-1.53,-2.088,t);const q=top(-.543+.024*t,z);q[1]+=.002;return q;}),
    ...pts(30,t=>{const x=lerp(-.518,.518,t),z=-2.088-.035*Math.sin(t*Math.PI);const q=top(x,z);q[1]+=.002;return q;}),
    ...pts(21,t=>{const z=lerp(-2.088,-1.53,t);const q=top(.519+.024*t,z);q[1]+=.002;return q;})];
  tube(sideBody,trunkLine,.0035,gasket,64,5);

  // Floor, tubular spaceframe, suspension and mechanical drums.
  const frame=group(root,'Welded tubular spaceframe');
  const cradles=group(root,'Front and rear suspension with finned brake drums');
  const frameN=[-1.92,-1.29,-.65,.10,.72,1.36,1.87];
  for(const s of [-1,1]){
    const x=s*.543;
    tube(frame,[[s*.29,.22,-2.027],[x,.21,-1.46],[x,.205,-.7],[x,.21,.03],[x,.215,.61],[s*.422,.238,1.47],[s*.292,.242,1.97]],.020,darkMetal,35,7);
    tube(frame,[[s*.22,.43,-1.97],[s*.477,.522,-1.28],[s*.541,.503,-.63],[s*.546,.501,0],[s*.535,.504,.52],[s*.455,.48,1.26],[s*.301,.448,1.91]],.015,metal,38,7);
    for(let i=0;i<frameN.length-1;i++){
      const a=frameN[i],b=frameN[i+1],xx=s*lerp(.36,.54,1-Math.abs((a+b)*.25));
      beam(frame,[xx,.218,a],[xx,.483,b],.013,darkMetal);
      if(i%2===0)beam(frame,[xx,.490,a],[xx,.218,b],.011,metal);
    }
  }
  for(const z of frameN)beam(frame,[-.48,.224,z],[.48,.224,z],.016,darkMetal);
  // Floor and drive line.
  softbox(frame,liner,0,.240,-.08,1.11,.032,2.59,.015);
  tube(frame,[[0,.337,1.10],[0,.289,.57],[0,.269,-.45],[0,.276,-1.22]],.045,metal,12,9);
  ell(frame,darkMetal,0,.298,-1.20,.193,.131,.171);
  for(const z of [rearWheel,frontWheel])for(const s of [-1,1]){
    const wx=s*track;
    tube(cradles,[[s*.255,.317,z],[s*.481,.322,z],[wx,.335,z]],.022,metal,11,8);
    beam(cradles,[s*.396,.283,z-.202],[s*.669,.299,z],.014,darkMetal);
    beam(cradles,[s*.405,.283,z+.163],[s*.669,.299,z],.014,darkMetal);
    beam(cradles,[s*.385,.507,z-.111],[s*.670,.446,z],.014,metal);
    beam(cradles,[s*.438,.310,z],[s*.517,.592,z],.025,darkMetal);
    const coil=pts(61,t=>[s*(.453+.059*t)+.039*Math.cos(t*12*Math.PI),lerp(.311,.576,t),z+.039*Math.sin(t*12*Math.PI)]);
    tube(cradles,coil,.006,chrome,50,5);
    cyl(cradles,metal,wx-s*.071,wheelY,z,.164,.081,'x',40);
    for(let q=0;q<7;q++)ring(cradles,darkMetal,wx-s*(.039+q*.008),wheelY,z,.162,.0035,'x',42);
    cyl(cradles,darkMetal,wx-s*.023,wheelY,z,.129,.026,'x',35);
  }
  const exhaust=group(root,'Twin exhaust and polished rear tips');
  for(const s of [-1,1]){
    tube(exhaust,[[s*.173,.326,1.338],[s*.303,.263,1.018],[s*.411,.206,.458],[s*.413,.179,-.583],[s*.333,.197,-1.43],[s*.402,.233,-1.956],[s*.387,.261,-2.224]],.020,metal,34,8);
    softbox(exhaust,metal,s*.399,.193,-1.175,.127,.071,.427,.036);
    cyl(exhaust,chrome,s*.387,.261,-2.191,.031,.097,'z',27);
    cyl(exhaust,black,s*.387,.261,-2.242,.024,.005,'z',24);
    ring(exhaust,darkMetal,s*.387,.261,-2.245,.027,.003,'z',28);
  }
  // Classic tall sidewalls, perforated steel rims, and convex hubcaps.
  const wheels=[];
  for(const z of [frontWheel,rearWheel])for(const s of [-1,1]){
    const g=group(root,(z>0?'Front ':'Rear ')+(s<0?'left':'right')+' wheel assembly');
    g.position.set(s*track,wheelY,z);
    const profile=[V(.209,-.079,0),V(.239,-.104,0),V(.285,-.098,0),V(.321,-.081,0),
      V(.333,-.060,0),V(.336,-.035,0),V(.336,.035,0),V(.333,.060,0),V(.321,.081,0),
      V(.285,.098,0),V(.239,.104,0),V(.209,.079,0),V(.209,-.079,0)];
    const tyre=add(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(p.x,p.y)),ns(66)),rubber);tyre.rotation.z=-Math.PI/2;
    for(const a of [-.947,-.64,.64,.947])ring(g,tyreDetail,a*.078,0,0,.286,.00245,'x',62);
    for(const o of [-.048,-.023,0,.023,.048])ring(g,gasket,o,0,0,.335,.0015,'x',64);
    if(!lite)for(let k=0;k<34;k++){
      const a=k*2*Math.PI/34;
      const at=(d,x)=>[x,.336*Math.cos(a+d),.336*Math.sin(a+d)];
      beam(g,at(-.032,-.059),at(.029,.059),.0019,tyreDetail);
    }
    cyl(g,metal,s*.057,0,0,.218,.048,'x',54);
    ring(g,chrome,s*.079,0,0,.216,.007,'x',64);
    ring(g,metal,s*.080,0,0,.191,.011,'x',61);
    for(let k=0;k<12;k++){
      const a=k*2*Math.PI/12;const hole=ell(g,gasket,s*.086,Math.cos(a)*.177,Math.sin(a)*.177,.006,.010,.023);
      hole.rotation.x=a;
    }
    ell(g,chrome,s*.088,0,0,.037,.153,.153);
    ell(g,metal,s*.120,0,0,.017,.114,.114);
    ring(g,chrome,s*.124,0,0,.110,.003,'x',52);
    for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3+.13;
      const b=V(s*.139,0,0),t=V(s*.137,.071*Math.cos(a),.071*Math.sin(a));
      beam(g,b,t,.0045,chrome);
    }
    wheels.push({object:g,offset:[s*.55,0,z>0?.11:-.09]});
  }

  // Recessed bonnet gutters and shaped inner wings, attached to the fixed shell.
  for(const s of [-1,1]){
    const lip=(z,u)=>{
      const q=top(s*(hoodW(z)+.005-.031*u),z);
      q[1]-=.002+.028*smooth(u);
      return q;
    };
    surface(sideBody,8,39,(u,v)=>lip(lerp(hoodBack,hoodNose,v),u),silverDark,s<0,'bonnet gutter');
    tube(sideBody,pts(40,v=>lip(lerp(hoodBack,hoodNose,v),.8)),.005,gasket,40,5);
    surface(sideBody,12,39,(u,v)=>{
      const a=lip(lerp(hoodBack,hoodNose,v),1);
      return mix3(a,[s*.468,.363,a[2]],u);
    },silverDark,s<0,'engine inner wing');
  }
  for(const z of [hoodBack,hoodNose]){
    const rim=t=>top(t*(hoodW(z)+.006),z);
    surface(sideBody,32,10,(u,v)=>{
      const a=rim(2*u-1);
      return mix3(a,[lerp(-.481,.481,u),.365,z===hoodBack?.573:1.894],v);
    },darkMetal,z===hoodBack,'radiator or firewall closing panel');
  }
  // Bronze-grey cast straight-six, dry-sump installation inspired by the M198.
  const bay=group(root,'Engine bay • rails, bulkhead and visible hoses');
  softbox(bay,liner,0,.376,1.236,.973,.033,1.362,.012);
  softbox(bay,darkMetal,0,.522,.580,1.035,.328,.04,.017);
  for(const s of [-1,1]){
    tube(bay,[[s*.47,.566,.625],[s*.484,.522,1.186],[s*.426,.510,1.835]],.017,silverDark,19,7);
    ell(bay,metal,s*.423,.545,1.218,.085,.023,.085);
    cyl(bay,chrome,s*.423,.577,1.220,.024,.037,'y',23);
    softbox(bay,darkMetal,s*.478,.578,1.698,.074,.115,.165,.010);
    tube(bay,[[s*.355,.558,.687],[s*.437,.570,.742],[s*.456,.602,1.034],[s*.454,.589,1.544]],.011,gasket,18,7);
  }
  softbox(bay,black,0,.552,1.851,.720,.286,.079,.016);
  for(let j=-10;j<=10;j++)beam(bay,[j*.029,.435,1.904],[j*.029,.666,1.904],.0042,metal);
  const eng=group(root,'M198-inspired inclined inline-six and intake');
  const block=group(eng,'Inline-six main casting');block.rotation.z=-.34;block.position.set(-.018,.478,1.272);
  softbox(block,darkMetal,0,0,0,.273,.211,.852,.027);
  softbox(block,metal,0,.125,0,.297,.083,.786,.024);
  softbox(block,metal,0,.189,0,.234,.100,.767,.023);
  softbox(block,chrome,0,.224,0,.221,.030,.744,.009);
  for(let i=0;i<6;i++){
    const z=-.285+i*.112;
    cyl(block,black,.023,.247,z,.019,.014,'y',19);
    cyl(block,chrome,.023,.254,z,.010,.013,'y',17);
    beam(block,[-.093,.218,z],[.107,.218,z],.0032,darkMetal);
    tube(block,[[.124,.150,z],[.206,.156,z],[.258,.091,z+.017],[.208,.005,z+.038],[.177,-.066,z+.052]],.017,metal,19,8);
    tube(block,[[-.092,.228,z],[-.170,.238,z-.012],[-.198,.190,z-.014],[-.194,.127,z]],.006,darkMetal,13,5);
  }
  softbox(block,darkMetal,-.179,.122,0,.119,.101,.748,.022);
  tube(block,[[-.195,.099,-.299],[-.221,.133,.029],[-.195,.129,.345],[-.242,.062,.450]],.036,black,22,10);
  for(const [x,y,r] of [[-.052,-.015,.082],[.092,.081,.051],[-.123,.110,.038]]){
    cyl(block,metal,x,y,.445,r,.064,'z',31);
    ring(block,darkMetal,x,y,.481,r*.79,.008,'z',29);
    cyl(block,chrome,x,y,.494,r*.28,.012,'z',19);
  }
  tube(block,[[.094,.088,.482],[.036,-.074,.480],[-.068,-.095,.480],[-.153,.103,.480],[-.109,.147,.480],[.096,.124,.482],[.094,.088,.482]],.014,gasket,27,6);
  tube(eng,[[.165,.646,1.048],[.260,.671,1.242],[.319,.601,1.502],[.321,.563,1.754]],.014,gasket,23,7);
  cyl(eng,metal,.307,.576,.929,.049,.140,'z',28);
  cyl(eng,darkMetal,.307,.576,1.016,.031,.040,'z',23);
  ell(eng,metal,0,.432,.719,.135,.119,.197);
  softbox(eng,darkMetal,0,.417,.541,.208,.126,.278,.043);

  // Occupied cabin: separate seats, steering, chrome-ring dials, gear lever and trim.
  const cabinTrim=group(root,'Upholstered cockpit, dashboard and steering');
  // Real closed cabin tub: floor, side sills, cowl toe board and luggage bulkhead.
  // Floor extends under the pedals; rising walls meet the fixed sill metal.
  softbox(cabinTrim,liner,0,.322,-.267,1.203,.082,1.524,.036);
  const tub=group(cabinTrim,'Carpeted inner tunnel and sealed footwell');
  for(const side of [-1,1]){
    const skin=(z)=>{
      const zw=clamp(z,doorA,doorB);
      const y=sideHigh(zw)-.020;
      return[side*(sx(zw,y)-.111),y,z];
    };
    surface(tub,12,68,(u,v)=>{
      const z=lerp(-1.039,.487,v),a=skin(z);
      const x=lerp(side*.583,a[0]+side*.023,smooth(u)**2);
      const y=lerp(.340,a[1]+.010,u);
      return[x,y,z];
    },leather,side>0,'inner sill and front kick panel');
    tube(tub,pts(30,t=>{
      const z=lerp(-1.031,.446,t),p=skin(z);return[p[0]+side*.014,p[1]+.002,z];
    }),.009,leather,31,6);
    // Fixed A-pillar kick return closes the triangle beside the dash and avoids
    // an open exterior slit when the rear-hinged hood and the wings are open.
    surface(sideBody,14,23,(u,v)=>{
      const z=lerp(doorB-.013,.482,v),y0=lerp(sideHigh(doorB-.022)-.032,.462,v);
      const yy=lerp(y0,upper(side*.598,z)-.014,u);
      const x=side*lerp(sx(z,y0)-.111,.584,smooth(u));
      return[x,yy,z];
    },silverDark,side<0,'closed painted cowl side return');
    surface(tub,13,16,(u,v)=>{
      const z=lerp(.226,.496,v),x=side*lerp(.583,.594,u);
      const y=lerp(.338,.676,smooth(u));return[x,y,z];
    },liner,side>0,'footwell flank behind dashboard');
  }
  surface(tub,34,13,(u,v)=>{
    const x=lerp(-.609,.609,u),y=lerp(.349,.688,v);
    return[x,y,lerp(.446,.540,smooth(v))];
  },liner,false,'full width inclined toe board');
  surface(tub,29,14,(u,v)=>{
    const x=lerp(-.606,.606,u),y=lerp(.357,.722,v);
    return[x,y,lerp(-.983,-1.043,smooth(v))];
  },leather,true,'upholstered rear bulkhead');
  for(let i=0;i<3;i++){
    const x=lerp(-.404,-.235,i/2), z=.362-.025*(i===2);
    const pedal=softbox(tub,gasket,x,.428,z,.047,.069,.021,.010);pedal.rotation.x=-.30;
    beam(tub,[x,.445,z+.011],[x,.540,.488],.007,darkMetal);
    for(let j=0;j<3;j++)beam(tub,[x-.016,.413+j*.012,z-.012],[x+.016,.413+j*.012,z-.012],.0017,metal);
  }
  softbox(cabinTrim,leather,0,.544,-.997,1.118,.339,.133,.045);
  // Stitch the dashboard ends to the existing padded quarter trim.
  for(const side of [-1,1]){
    surface(cabinTrim,14,7,(u,v)=>{
      const q=cf(lerp(cabB,.456,u),side*thetaR);
      return mix3([side*.576,.766,q[2]-.051],[q[0],q[1]-.001,q[2]],v);
    },dashHide,side===1,'dashboard end return');
  }
  // Driver-facing fascia and instrument bezels use the same plane. A narrow
  // rolled top follows the binnacle and blends up to the scuttle under the glass.
  const dash=group(cabinTrim,'Instrument fascia');
  dash.position.set(0,.746,.151);dash.rotation.x=.11;
  const lipY=x=>.061+.026*Math.exp(-(((x+.303)/.187)**4))-.009*(x/.58)**4;
  const fascia=(u,v)=>{
    const x=lerp(-.585,.585,u);
    return [x,lerp(-.121,lipY(x),v),.001+.042*(x/.585)**10];
  };
  surface(dash,56,9,fascia,leather,false,'instrument mounting plane');
  surface(dash,56,9,(u,v)=>{
    const a=fascia(u,0);
    return [a[0],a[1]-.012*Math.sin(v*Math.PI),a[2]+.204*v];
  },leather,true,'lower dash return');
  const roll=(u,v)=>{
    const [x,y,z]=fascia(u,1),ang=v*Math.PI*.5;
    return [x,y+.013*Math.sin(ang),z+.017*(1-Math.cos(ang))];
  };
  surface(dash,56,7,roll,dashHide,false,'radiused instrument brow');
  const upperPad=(u,v)=>{
    const [x,y,z]=roll(u,1);
    const q=lerp(z,.303-.009*(x/.585)**2,v);
    const target=.866-.005*(x/.585)**2;
    return [x,lerp(y,(target-.746+Math.sin(.11)*q)/Math.cos(.11),smooth(v))+.005*Math.sin(Math.PI*v),q];
  };
  surface(dash,56,20,upperPad,dashHide,true,'contoured dashboard');
  for(const end of [0,1]){
    surface(dash,20,7,(u,v)=>{
      const q=upperPad(end,u);
      return [q[0],lerp(q[1],-.122,v),q[2]];
    },dashHide,end===1,'dashboard cheek');
    surface(dash,20,6,(u,v)=>{
      const a=upperPad(end,u);
      const b=cf(lerp(cabB,.456,u),(end?1:-1)*thetaR);
      const y=b[1]-.746,z=b[2]-.151;
      return mix3(a,[b[0],y*Math.cos(.11)+z*Math.sin(.11),z*Math.cos(.11)-y*Math.sin(.11)],v);
    },dashHide,end===0,'A-pillar pad fillet');
  }
  // Speedometer (distance counter) and tachometer (upper limit band).
  // Small pressure and temperature gauges use short arcs.
  function gauge(x,y,r,kind,steps,needle){
    const z=fascia((x+.585)/1.17,.5)[2];
    const small=r<.05;
    const dial=group(dash,kind);dial.position.set(x,y,z);
    cyl(dial,darkMetal,0,0,-.002,r,.014,'z',42);
    cyl(dial,black,0,0,-.010,r*.947,.006,'z',44);
    ring(dial,chrome,0,0,-.012,r*.948,.003,'z',52);
    const mark=(frac,len,depth=-.0137)=>{
      const a=lerp(small?2.69:3.79,small?.45:-.65,frac);
      return [-r*len*Math.cos(a),r*len*Math.sin(a),depth];
    };
    for(let i=0;i<=steps;i++){
      const major=i%(small?2:5)===0;
      beam(dial,mark(i/steps,major?.64:.76),mark(i/steps,.85),major?.00115:.00058,ivory);
    }
    // Stroke numerals remain legible in the software renderer without textures.
    if(!small){
      const labels=kind==='speedometer'?['0','60','120','180','240']:['0','2','4','6','8'];
      const segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'];
      const strokes={a:[0,1,1,1],b:[1,1,1,0],c:[1,0,1,-1],d:[0,-1,1,-1],e:[0,0,0,-1],f:[0,1,0,0],g:[0,0,1,0]};
      labels.forEach((label,i)=>{
        const [x,y]=mark(i/4,.494);
        for(let j=0;j<label.length;j++){
          const cx=x-(j-(label.length-1)*.5)*.0057;
          const at=(a,b)=>[cx+(.5-a)*.0036,y+b*.0037,-.0144];
          for(const seg of segments[+label[j]]){
            const [a,b,c,d]=strokes[seg];beam(dial,at(a,b),at(c,d),.00049,white);
          }
        }
      });
    }
    if(kind==='tachometer')tube(dial,pts(15,t=>mark(.80+.2*t,.887)),.0023,silver,17,5);
    if(kind==='speedometer'){
      box(dial,darkMetal,0,-.034,-.014,.039,.010,.001);
      for(let i=-2;i<=2;i++)ring(dial,ivory,i*.0066,-.034,-.015,.0022,.00058,'z',10).scale.y=1.35;
    }
    beam(dial,[0,0,-.016],mark(needle,.76,-.016),.00135,ivory);
    cyl(dial,chrome,0,0,-.017,.004,.004,'z',14);
  }
  gauge(-.381,.009,.065,'speedometer',40,.055);
  gauge(-.229,.009,.065,'tachometer',35,.115);
  gauge(-.104,-.003,.038,'oil pressure',10,.62);
  gauge(-.013,-.003,.036,'coolant temperature',12,.42);
  const steering=group(cabinTrim,'Ivory steering wheel');steering.position.set(-.305,.776,-.053);steering.rotation.x=-.37;
  ring(steering,ivory,0,0,0,.147,.012,'z',46);ring(steering,chrome,0,0,-.002,.132,.003,'z',45);
  for(const a of [20,160,270])beam(steering,[0,0,0],[.130*Math.cos(a*rad),.130*Math.sin(a*rad),0],.0068,chrome);
  cyl(steering,chrome,0,0,-.001,.032,.016,'z',24);star(steering,0,0,-.011,.016,chrome);
  tube(cabinTrim,[[-.305,.752,-.052],[-.305,.682,.211]],.024,darkMetal,8,8);
  for(const s of [-1,1]){
    const x=s*.304;
    softbox(cabinTrim,leather,x,.416,-.432,.421,.145,.558,.071);
    const back=softbox(cabinTrim,leather,x,.606,-.744,.427,.406,.149,.063);back.rotation.x=-.230;
    for(let j=-3;j<=3;j++){
      const r=x+j*.045;
      tube(cabinTrim,[[r,.489,-.628],[r,.489,-.425],[r,.489,-.236]],.0019,piping,10,5);
      tube(cabinTrim,[[r,.506,-.644],[r,.624,-.672],[r,.741,-.699]],.0021,piping,10,5);
    }
    tube(cabinTrim,[[x-.17,.469,-.665],[x-.192,.471,-.417],[x-.166,.467,-.207],[x+.151,.466,-.203],[x+.191,.468,-.430],[x+.160,.469,-.656]],.0048,piping,26,6);
  }
  softbox(cabinTrim,leather,0,.463,-.29,.185,.163,.677,.053);
  tube(cabinTrim,[[0,.530,-.129],[.007,.591,-.146],[.016,.636,-.184]],.0085,chrome,9,6);ell(cabinTrim,ivory,.016,.644,-.188,.021,.022,.021);
  softbox(cabinTrim,chrome,.193,.896,.241,.124,.040,.026,.012);
  beam(cabinTrim,[.194,.881,.245],[.194,.791,.265],.006,darkMetal);

  const parts=[
    {object:sideBody,offset:[0,.51,0]},{object:cab,offset:[0,1.025,-.18]},
    {object:hood,offset:[0,.48,.28]},{object:doorShells[0],offset:[-.43,.55,0]},
    {object:doorShells[1],offset:[.43,.55,0]},{object:eng,offset:[0,.84,.13]},
    {object:bay,offset:[0,.145,.36]},{object:cabinTrim,offset:[0,.34,-.36]},
    {object:face,offset:[0,.25,.27]},{object:frontBar,offset:[0,-.04,.46]},
    {object:rearBar,offset:[0,-.04,-.48]},{object:cradles,offset:[0,-.078,0]},
    {object:exhaust,offset:[-.45,-.08,-.13]},...wheels
  ];
  // Bake trim details into per-material meshes inside each rigid assembly.
  // This lowers framebuffer draw overhead without changing geometry or articulated pivots.
  function batchRigidAssembly(g){
    g.updateWorldMatrix(true,true);
    const inverse=g.matrixWorld.clone().invert();
    const byMat=new Map();
    g.traverse(o=>{
      if(!o.isMesh||Array.isArray(o.material)||!o.geometry.attributes.normal)return;
      const list=byMat.get(o.material)||[];list.push(o);byMat.set(o.material,list);
    });
    const pos=new T.Vector3(),normal=new T.Vector3();
    const mat=new T.Matrix4(),normMat=new T.Matrix3();
    for(const [mt,list] of byMat){
      if(list.length<2)continue;
      let vertexCount=0,indexCount=0;
      for(const o of list){const f=o.geometry.attributes.position;vertexCount+=f.count;indexCount+=o.geometry.index?.count||f.count;}
      const p=new Float32Array(vertexCount*3),n=new Float32Array(vertexCount*3),ii=new Uint32Array(indexCount);
      let pv=0,pn=0,pi=0,base=0;
      for(const o of list){
        const {position,normal:nn}=o.geometry.attributes;
        const id=o.geometry.index;mat.multiplyMatrices(inverse,o.matrixWorld);normMat.getNormalMatrix(mat);
        for(let i=0;i<position.count;i++){
          pos.fromBufferAttribute(position,i).applyMatrix4(mat);p[pv++]=pos.x;p[pv++]=pos.y;p[pv++]=pos.z;
          normal.fromBufferAttribute(nn,i).applyNormalMatrix(normMat);n[pn++]=normal.x;n[pn++]=normal.y;n[pn++]=normal.z;
        }
        if(id)for(let i=0;i<id.count;i++)ii[pi++]=base+id.getX(i);
        else for(let i=0;i<position.count;i++)ii[pi++]=base+i;
        base+=position.count;
      }
      const merged=new T.BufferGeometry();
      merged.setAttribute('position',new T.BufferAttribute(p,3));
      merged.setAttribute('normal',new T.BufferAttribute(n,3));
      merged.setIndex(new T.BufferAttribute(ii,1));
      merged.computeBoundingSphere();
      const mesh=add(g,merged,mt);mesh.name=g.name+' · '+mt.name;
      for(const o of list){o.removeFromParent();o.geometry.dispose();}
    }
  }
  for(const g of [sideBody,cab,hood,...doors.map(v=>v.object),eng,bay,cabinTrim,frame,face,frontBar,rearBar,cradles,exhaust,...wheels.map(v=>v.object)])
    batchRigidAssembly(g);
  const home={az:.63,el:.195,r:7.8,x:0,y:.66,z:.015};
  return {
    name:'300 SL Gullwing',engineLabel:'рядная шестёрка',hood,
    hingeAxis:'x',hingeOpen:-1.035,doors,parts,home,materials:all,
    fit:{lamps:lampFit,wheel:{track,axles:[rearWheel,frontWheel],centerY:wheelY,tireRadius:wheelR,archRadius:archRound,tireWidth:.208},toeBoard:{xHalf:.609,floorY:.349,topY:.688,frontZ:.540}},
    inspections:{
      body:{label:'Кузов',hood:false,doors:false,explode:false,cam:home},
      engine:{label:'Двигатель',hood:true,doors:false,explode:false,cam:{az:.31,el:.49,r:3.58,x:0,y:.65,z:1.04}},
      interior:{label:'Салон',hood:false,doors:true,explode:false,cam:{az:1.26,el:.32,r:3.72,x:0,y:.85,z:-.28}},
      suspension:{label:'Подвеска',hood:false,doors:true,explode:true,cam:{az:.64,el:.24,r:8.55,x:0,y:.90,z:0}},
      chassis:{label:'Рама',hood:false,doors:true,explode:true,cam:{az:.51,el:.63,r:8.55,x:0,y:.58,z:0}},
      brakes:{label:'Тормоза',hood:false,doors:false,explode:true,cam:{az:1.0,el:.15,r:5.54,x:.35,y:.54,z:.98}},
      exhaust:{label:'Выхлоп',hood:false,doors:false,explode:true,cam:{az:-2.06,el:.22,r:6.42,x:-.21,y:.50,z:-.76}},
    }
  };
}
