// Epsilon's view from the far end of the kitchen. One step is one world unit.
window.SupperKitchen = (() => {
  const { PI, sin, cos, min, max } = Math;
  function randomStream(seed) {
    return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  }

  // Bake the millwork, inlay, woven rugs, reflected window light and contact
  // shadows into one texture. All coordinates here are floor coordinates.
  function paintFloor(T) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const scale = 80, rand = randomStream(5280);
    c.width = 32 * scale; c.height = 26 * scale;
    g.scale(scale, scale); g.translate(16, 13);
    function rect(x, z, w, d, color) {
      g.fillStyle = color;
      g.fillRect(x, z, w, d);
    }
    function gradient(x1, z1, x2, z2, ...stops) {
      const a = g.createLinearGradient(x1, z1, x2, z2);
      stops.forEach((color, i) => a.addColorStop(i / (stops.length - 1), color));
      return a;
    }
    function ellipse(x, z, w, d, col, r = 0) {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(x, z, w, d, r, 0, 2 * PI); g.fill();
    }
    function shade(x, z, w, d, col) {
      g.save(); g.translate(x, z); g.scale(w, d);
      const a = g.createRadialGradient(0, 0, .1, 0, 0, 1);
      a.addColorStop(0, col); a.addColorStop(1, '#55211700');
      rect(-1, -1, 2, 2, a); g.restore();
    }
    function lozenge(x, z, w, d, col) {
      g.fillStyle = col; g.beginPath(); g.moveTo(x, z - d);
      g.lineTo(x + w, z); g.lineTo(x, z + d); g.lineTo(x - w, z); g.fill();
    }

    const boards = ['#da9860','#eeb26e','#efb67e','#f0b475','#f0b97c','#e5a768','#f2bb7c','#e4a264','#ecaf6d'];
    rect(-16,-13,32,26,'#985a39');
    for (let i=-18; i<26; i++) {
      let z = i*.5;
      for (let x = -18.5 + i%3; x<16; x+=3) {
        const col = boards[Math.floor(rand()*boards.length)];
        rect(x+.01,z+.01,2.984,.48,col);
        rect(x+.01,z+.01,2.984,.48,gradient(x,z,x,z+.5,'#fff4bd49','#fb924d0b','#8c3f1310'));
        rect(x+.015,z+.012,2.95,.016,'#fff3ce94');
        rect(x+.014,z+.028,.014,.432,'#ffefa588');
        const kx=x+.45+rand()*2.1, kz=z+.19+rand()*.12;
        if (rand()<.36) {
          ellipse(kx,kz,.113,.035,'#95402025');
          ellipse(kx+.015,kz,.044,.017,'#813a1d38');
        }
        for (let j=0; j<11; j++) {
          const base=z+.066+j*.036, ofs=(base-kz)*.18, x1=x+.03+rand()*.32, x2=x+2.97-rand()*.33;
          g.lineWidth=.006+rand()*.012;
          g.strokeStyle=j%2 ? '#a24c1c24' : '#fff4d52f';
          g.beginPath(); g.moveTo(x1,base);
          g.bezierCurveTo(x1+.65,base+.033*(rand()-.5), kx-.31, base+ofs, kx, base+ofs);
          g.bezierCurveTo(kx+.38, base+ofs, x2-.35, base+.033*(rand()-.5), x2, base);
          g.stroke();
        }
      }
    }
    // The seams are one step apart. Lighter marks at the corner of each
    // square stay legible even if only one edge of the room is visible.
    for(let z=-4.5;z<=4.5;z++) {
      rect(-3.5,z-.013,7,.028,'#79381561');
      for(let x=-3.5;x<=3.5;x++) {
        rect(x-.01,z+.028,.02,.076,'#89472385');
        rect(x-.01,z-.093,.02,.076,'#89472385');
        lozenge(x,z,.061,.061,'#a05a32');
        lozenge(x,z,.039,.039,'#ffda89');
      }
    }
    for (const s of [-1,1]) {
      const x=s*3.62;
      rect(x-.12,-4.55,.24,9.1,'#9a522e');
      rect(x-.085,-4.55,.17,9.1,'#c87d43');
      rect(x-.055,-4.55,.11,9.1,'#93502d');
      for (let j=-4;j<=4;j++) {
        lozenge(x,j,.116,.155,'#743e25');
        lozenge(x,j,.084,.11,'#ffca75');
        lozenge(x,j,.042,.058,'#b46a32');
        for (const dz of [-1,1]) ellipse(x,j+dz*.286,.025,.025,'#f4ac52');
      }
      rect(x+s*.12,-9,s*13,22,gradient(x,-1,x+5*s,-1,'#81310f3d','#692d1d76','#492b23af'));
    }
    // Broad bands of late-afternoon sun from the side window.
    g.save(); g.transform(1,-.32,.46,1,0,0);
    for (const z of [-2.05,-.45,1.15]) {
      rect(-7,z,11,1.42,gradient(0,z,0,z+1.42,'#fff2a303','#fff8bc61','#fff5bc6f','#fff6b958','#fff8aa00'));
    }
    g.restore();
    rect(-16,4.33,32,9,gradient(0,4.33,0,9,'#77351b00','#692d1c72','#3a2529ba'));
    rect(-16,-6.5,32,2.65,gradient(0,-4.65,0,-3.85,'#501e16cc','#5f281942','#54231b00'));
    for (const s of [-1,1]) {
      shade(s*4.54,4.7,1.65,1.36,'#4621219a');
      shade(s*4.24,-4.36,1.1,1.1,'#522211c0');
    }

    // A faded braided rug under the breakfast table, and the little
    // semicircle of scuff marks around the scratching post.
    shade(-6.65,.33,3.06,3.12,'#40202398');
    const braid=['#40665d','#4f7d70','#7ca284','#dfb871','#b86643','#945038'];
    for(let i=29;i>=0;i--) {
      const r=(i+1)*.083;
      ellipse(-6.65,.33,r,r,braid[[0,1,2,1,0,3,4,5,4,3,0,1,2,1][i%14]]);
      g.lineWidth=.027; g.strokeStyle='#30202225'; g.stroke();
      for (let a=0;a<PI*2;a+=.097/r)
        ellipse(-6.65+r*cos(a),.33+r*sin(a),.018,.039,'#f5d39b31',a+.63);
    }
    shade(-6.52,.43,2.04,2.27,'#39201fd1');
    shade(6.575,-1.66,2.19,1.63,'#46241cd1');
    shade(5.35,1.79,1.42,1.17,'#431e1cbe');
    shade(8.22,1.58,2.11,1.52,'#421d19a4');

    // Hand-woven runners, with interrupted warp and tassels at the ends.
    function rug(z,w,d,base,edge,trim,goal) {
      g.save(); g.translate(0,z);
      shade(.02,.04,w*.78,d*.91,'#49221fa3');
      rect(-w/2-.016,-d/2+.036,w+.04,d,'#742e20b8');
      rect(-w/2,-d/2,w,d,base);
      for (const s of [-1,1]) {
        for(let i=-d*.47; i<d*.47; i+=.035)
          rect(s*w/2,i,s*(.05+rand()*.065),.024,i%2<.9?trim:edge);
        rect(-w/2,s*(d/2-.062),w,s*.062,edge);
        rect(-w/2,s*(d/2-.1),w,s*.019,trim);
        for(let j=0;j<4;j++)
          rect(s*(w/2-.068-j*.062),-d*.5,s*.035,d,j%2 ? edge : trim);
        for(let x=-w/2+.32; x<=w/2-.31; x+=.108)
          rect(x,s*(d/2-.062),.06,s*.025,trim);
        if (goal) {
          g.save(); g.translate(s*.736,0); g.scale(-s,1);
          ellipse(.026,0,.145,.078,trim);
          g.beginPath(); g.moveTo(-.086,0); g.lineTo(-.19,-.087); g.lineTo(-.19,.087); g.fill();
          ellipse(.105,-.011,.016,.016,base); g.restore();
        } else {
          for (const x of [.68,1.28,1.88,2.48]) {
            lozenge(s*x,0,.28,.26,edge);
            lozenge(s*x,0,.19,.181,trim);
            lozenge(s*x,0,.113,.11,base);
            lozenge(s*x,0,.048,.05,trim);
          }
        }
      }
      if(!goal) {
        ellipse(0,.04,.128,.106,trim);
        for (const s of [-1,1]) {
          ellipse(s*.137,-.08,.038,.053,trim,s*.37);
          ellipse(s*.055,-.151,.041,.054,trim,s*.18);
        }
      }
      for(let x=-w/2;x<w/2;x+=.024) rect(x,-d/2,.011,d,'#260f1721');
      for(let y=-d/2;y<d/2;y+=.037) rect(-w/2,y,w,.014,'#fff5cd29');
      g.restore();
    }
    rug(4,6.26,.955,'#cc5145','#8c3433','#ffd590',false);
    rug(-4,2.41,.925,'#258b82','#185353','#ffe7a4',true);
    shade(.03,-4,.57,.51,'#230e29ce');
    const tex = new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=2;
    return tex;
  }

  // Batch the static scenery by material. The rounded edges have a narrow
  // bevel that catches the window light without any per-pixel postprocessing.
  function batcher(T) {
    const cube = new T.BoxGeometry(), bevel = new T.BoxGeometry(1,1,1,3,3,3);
    const sphere = new T.SphereGeometry(1,10,7), little = new T.SphereGeometry(1,7,4);
    const shapes = new Map(), tint = new T.Color(), v = new T.Vector3(), n = new T.Vector3(),
      axis = new T.Vector3(0,1,0), orientation = new T.Quaternion(), euler = new T.Euler();
    let positions=[], normals=[], colors=[], indices=[];
    function shape(geo,x,y,z,w,h,d,color,q=null,r=0) {
      const pp=geo.attributes.position, nn=geo.attributes.normal, idx=geo.index, off=positions.length/3;
      tint.set(color);
      for (let i=0;i<pp.count;i++) {
        v.fromBufferAttribute(pp,i); n.fromBufferAttribute(nn,i);
        if (r) {
          n.set(Math.abs(v.x)>.4?Math.sign(v.x):0,Math.abs(v.y)>.4?Math.sign(v.y):0,Math.abs(v.z)>.4?Math.sign(v.z):0).normalize();
          v.set(Math.sign(v.x)*(w*.5-r),Math.sign(v.y)*(h*.5-r),Math.sign(v.z)*(d*.5-r)).addScaledVector(n,r);
        } else {
          v.set(v.x*w,v.y*h,v.z*d);
          n.set(n.x/w,n.y/h,n.z/d).normalize();
        }
        if (q) { v.applyQuaternion(q); n.applyQuaternion(q); }
        positions.push(v.x+x,v.y+y,v.z+z);
        normals.push(n.x,n.y,n.z);
        const light=1+min(.08,max(-.23,v.y/h*.39));
        colors.push(tint.r*light,tint.g*light,tint.b*light);
      }
      for (let i=0; i<(idx?idx.count:pp.count);i++) indices.push(off+(idx?idx.getX(i):i));
    }
    const rot = (rx,ry,rz) => orientation.setFromEuler(euler.set(rx,ry,rz));
    function box(x,y,z,w,h,d,c,r=0,ry=0,rz=0,rx=0) {
      shape(r?bevel:cube,x,y,z,w,h,d,c,rot(rx,ry,rz),min(r,.492*w,.492*h,.492*d));
    }
    function ball(x,y,z,w,h,d,c,ry=0,rz=0,rx=0) {
      shape(max(w,h,d)<.089?little:sphere,x,y,z,w,h,d,c,rot(rx,ry,rz));
    }
    function cone(x,y,z,rTop,rBottom,h,c,count=14) {
      const k=count+'/'+rTop+'/'+rBottom;
      if (!shapes.has(k)) shapes.set(k,new T.CylinderGeometry(rTop,rBottom,1,count));
      shape(shapes.get(k),x,y,z,1,h,1,c);
    }
    const tube = new T.CylinderGeometry(1,1,1,9);
    function rod(x,y,z,a,b,c,r,col) {
      const line = new T.Vector3(a-x,b-y,c-z), len = line.length();
      if(len) shape(tube,(x+a)/2,(y+b)/2,(z+c)/2,r,len,r,col,orientation.setFromUnitVectors(axis,line.normalize()));
    }
    function ring(x,y,z,r,t,col,vertical=false) {
      const geo = new T.TorusGeometry(r,t,7,24);
      shape(geo,x,y,z,1,1,1,col,rot(vertical?0:-PI*.5,0,0));
      geo.dispose();
    }
    function flush(parent,cast=true) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);
      const m = new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,specular:0x101010,shininess:25}));
      m.castShadow=cast; m.receiveShadow=true; parent.add(m);
      positions=[]; normals=[]; colors=[]; indices=[];
      return m;
    }
    return {box, ball, rod, cone, ring, flush, shape};
  }

  function build(scene) {
    const T=THREE, rand=randomStream(1384), side=[-1,1];
    const {box,ball,rod,cone,ring,flush,shape} = batcher(T);
    const jade=0x367a72, sage=0x489b8b, pine=0x205651, cream=0xffefcd, milk=0xfffafa,
      butter=0xffca51, gold=0xebad4e, brass=0xa96428, cherry=0xd9483d, terra=0xce6141,
      walnut=0x613825, oak=0xc47b41, dark=0x30252a, iron=0x262b34, steel=0xa8bbb9;
    const grass=[0x317d46,0x469449,0x779f38,0x66b458,0x285e42,0x9ac653];
    const choose = a=>a[Math.floor(rand()*a.length)];
    function plant(x,y,z,r,color,leafCount=13) {
      cone(x,y+r*.5,z,r*.84,r*.63,r,color);
      cone(x,y+r*.94,z,r*.93,r*.93,r*.19,color);
      cone(x,y+r*1.05,z,r*.78,r*.78,r*.07,walnut);
      for (let i=0;i<leafCount;i++) {
        const a=i*2.4, reach=r*(.45+rand()*.72), up=r*(.55+1.2*rand());
        const dx=sin(a)*reach, dz=cos(a)*reach;
        const X=x+dx*.68, Y=y+r+up*.85, Z=z+dz*.68;
        rod(x,y+r,z,X,Y,Z,r*.03,grass[4]);
        ball(X,Y,Z,r*.31,r*.118,r*.782,grass[(i+2)%grass.length],a,0,.28-up*.52/r);
      }
    }
    function orangeBowl(x,y,z,r) {
      cone(x,y+r*.28,z,r,r*.46,r*.56,jade);
      ring(x,y+r*.57,z,r,.027,cream);
      for (let i=0; i<6; i++) {
        const a=i*PI/3, X=x+.65*r*cos(a), Z=z+.65*r*sin(a);
        ball(X,y+.66*r,Z,.33*r,.35*r,.33*r,[0xf88024,0xfbaf31,0xec4e24][i%3]);
        ball(X,y+r,Z,.11*r,.034*r,.075*r,grass[0],a);
      }
      ball(x,y+r*.95,z,r*.45,r*.428,r*.458,0xfd9120);
      ball(x+r*.21,y+r*1.36,z,r*.27,.015,r*.12,0x529430,.51,.37);
    }
    function pantryJar(x,y,z,r,h,col) {
      cone(x,y+h*.45,z,r,r,h*.9,col);
      cone(x,y+h*.94,z,r*1.04,r*1.04,h*.16,walnut);
      cone(x,y+h*1.04,z,r*.31,r*.33,h*.11,brass);
      box(x,y+.53*h,z+r,r*1.15,h*.36,.012,cream,.009);
      box(x,y+.53*h,z+r+.01,r*.81,.014,.012,oak);
    }
    function can(x,y,z,r,col) {
      cone(x,y+r*.62,z,r,r,r*1.14,col);
      for (const m of [.05,1.20]) cone(x,y+r*m,z,r*1.05,r*1.05,r*.10,gold);
      ring(x,y+r*1.23,z,r*.85,r*.05,brass);
      ring(x,y+r*1.30,z-r*.25,r*.22,r*.08,cream);
      box(x,y+r*.66,z+r,r*.99,r*.27,.011,cream);
    }
    function handle(x,y,z,w) {
      for(const s of side) rod(x+s*w*.35,y,z,x+s*w*.35,y,z+.074,.024,brass);
      rod(x-w*.5,y,z+.073,x+w*.5,y,z+.073,.023,gold);
    }
    const kitchen=new T.Group();
    scene.add(kitchen);
    scene.background=new T.Color(0xf6cd97);
    scene.add(new T.HemisphereLight(0xfff7ea,0xffdcc8,1.75));
    const sun=new T.DirectionalLight(0xffefd6,2.15), fill=new T.DirectionalLight(0xc1e8ff,.75);
    sun.position.set(-6,10,4); fill.position.set(3,4,-5); sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25});
    sun.shadow.camera.updateProjectionMatrix();
    const resolution = window.devicePixelRatio>1 && window.innerWidth<640 ? 1024 : 1536;
    sun.shadow.mapSize.set(resolution,resolution);
    sun.shadow.bias=-.00038; sun.shadow.normalBias=.018;
    scene.add(sun,fill);

    const floor = new T.Mesh(new T.PlaneGeometry(32,26),new T.MeshLambertMaterial({map:paintFloor(T)}));
    floor.rotation.x=-PI/2; floor.receiveShadow=true; kitchen.add(floor);

    // The eye-level kitchen from the house, seen from high above. The back
    // wall doubles as a warm tile backdrop on tall phones.
    box(0,3.2,-6.18,32,7,.28,0xc7ba9c);
    box(0,.5,-5.39,32,.95,1.14,0x814d31);
    box(0,.57,-5.38,32,.875,1.236,pine);
    box(0,1.048,-5.317,32,.13,1.428,0xf7e1bd,.045);
    box(0,.981,-4.648,32,.030,.05,gold);
    const tiled = [0xe8e6d7,0xedeadc,0xe0dfcf,0xf1efdf,0xf6ebd5];
    for(let j=0;j<8;j++) for(let i=-12;i<=12;i++)
      box(i*.61+(j%2)*.305,1.243+j*.26,-6.008,.598,.249,.058,choose(tiled));
    for(let i=-12; i<=12; i++) {
      const x=i*1.25;
      if(i===-2) continue;
      const drawers=i%3===0;
      for(let j=0;j<(drawers?3:2);j++) {
        const X=drawers?x:x+(j-.5)*.613, y=drawers?.286+.261*j:.552;
        const w=drawers?1.213:.59,h=drawers?.247:.765;
        box(X,y,-4.72,w,h,.103,j%2?sage:0x438f85,.027);
        box(X,y,-4.662,w-.104,h-.092,.026,j%2?0x367567:0x34746d,.014);
        box(X,y,-4.641,w-.143,h-.12,.021,j%2?0x4fa696:0x48988b,.010);
        if(drawers) handle(X,y,-4.627,.392);
        else {
          const hx=x+(j-.5)*.222;
          rod(hx,.747,-4.64,hx,.747,-4.557,.027,brass);
          ball(hx,.747,-4.541,.047,.047,.035,gold);
        }
      }
    }
    // Dried herbs, glazed crocks and a low shelf above the chopping board.
    for (const x of [-5.08,-.91,4.71]) {
      box(x,2.08,-5.81,1.63,.082,.45,oak,.03);
      for(const s of side) box(x+.6*s,1.942,-5.952,.077,.203,.114,brass);
      for(let i=0;i<4;i++)
        pantryJar(x-.493+i*.337,2.12,-5.82,.136,.27+rand()*.22,[cream,butter,jade,cherry][i]);
    }
    for(const x of [-6.4,-3.83,-2.61,3.17,6.13]) {
      box(x,2.63,-5.812,1.208,1.265,.51,0xf2d8b1,.024);
      for(const s of side) {
        const X=x+s*.299;
        box(X,2.63,-5.527,.57,1.15,.058,cream,.018);
        box(X,2.63,-5.488,.48,1.025,.027,0xd5b387,.014);
        box(X,2.63,-5.473,.421,.982,.021,0xf8e3bc);
        ball(x+.136*s,2.226,-5.43,.039,.04,.039,brass);
      }
    }
    // Checkered café curtains and late light behind the sink.
    box(1.133,2.491,-5.925,2.758,1.98,.12,0xfff4b5,.019);
    for(const y of [1.61,2.5,3.457]) box(1.133,y,-5.832,2.916,.094,.118,cream,.02);
    for(const x of [-.269,1.13,2.533]) box(x,2.51,-5.837,.092,1.942,.086,cream,.02);
    box(1.133,1.555,-5.775,2.972,.131,.432,0xe6a961,.028);
    for (const s of side) {
      const x=1.13+s*1.216;
      for(let j=0;j<5;j++) {
        const X=x+j*.081*s,Z=-5.677-j%2*.036;
        box(X,2.607,Z,.091,1.703,.078,j%2?0xf1ac5a:0xffd486,.03);
        for(const y of [1.86,1.99,2.65]) box(X,y,Z+.041,.081,.046,.009,cream);
      }
    }
    plant(.348,1.625,-5.705,.174,terra,9);
    box(0,4.67,-5.7,32,2.511,.726,0x78b5a5);
    box(0,3.51,-5.271,32,.133,.159,0xf5cd84);
    // The high cupboards and the cat clock peek out on portrait screens.
    for (const s of side) {
      for(let i=0;i<3;i++) {
        const x=s*(1.618+i*1.386);
        box(x,4.698,-5.282,1.339,2.072,.117,0x589880,.04);
        box(x,4.699,-5.203,1.177,1.82,.055,0x396f61,.024);
        for(let k=-2;k<=2;k++)
          box(x+k*.22,4.69,-5.17,.208,1.754,.05,0x649e87,.018);
        box(x,4.699,-5.111,1.18,.101,.097,0x61977d,.026);
        ball(x-s*.486,4.113,-5.059,.069,.067,.056,gold);
      }
    }
    box(0,5.839,-5.201,32,.18,.317,0x407269);
    box(0,5.985,-5.166,32,.118,.435,0xe7ba75);
    for(const s of side) {
      box(.35*s,5.069,-5.175,.247,.422,.155,0x814d37,.042,0,-s*.35);
      box(.336*s,5.064,-5.092,.13,.302,.055,0xed9660,.024,0,-s*.35);
    }
    rod(0,4.572,-5.331,0,4.572,-5.124,.551,walnut);
    rod(0,4.572,-5.112,0,4.572,-5.076,.488,cream);
    ring(0,4.572,-5.087,.513,.034,gold,true);
    for(let i=0;i<12;i++) {
      const a=i*PI/6;
      ball(sin(a)*.409,4.572+.409*cos(a),-5.053,.023,.033,.017,brass,0,-a);
    }
    rod(0,4.572,-5.042,-.173,4.703,-5.042,.028,walnut);
    rod(0,4.572,-5.039,.25,4.788,-5.039,.021,walnut);
    ball(0,4.572,-5.005,.048,.048,.035,cherry);
    flush(kitchen,false);

    // Stove with two charcoal burners and a red enamel casserole.
    box(-2.5,.559,-4.714,1.219,.855,.193,0xabb9b5,.039);
    box(-2.5,.511,-4.594,1.045,.542,.051,iron,.019);
    box(-2.5,.485,-4.558,.903,.357,.039,0x465258,.019);
    box(-2.5,.474,-4.526,.724,.021,.014,0x657e83);
    box(-2.5,.828,-4.576,1.144,.194,.066,dark,.023);
    for(let i=-2; i<=2; i++)
      rod(-2.5+i*.2,.827,-4.535,-2.5+i*.2,.827,-4.455,.058,i===0?cherry:cream);
    handle(-2.5,.676,-4.514,.96);
    box(-2.54,1.131,-5.284,1.452,.064,1.054,iron,.035);
    for (const x of [-2.887,-2.195]) for (const z of [-5.521,-5.06]) {
      ring(x,1.177,z,.176,.017,steel);
      cone(x,1.177,z,.119,.119,.021,0x47515c);
      box(x,1.199,z,.418,.026,.03,steel);
      box(x,1.199,z,.03,.026,.418,steel);
    }
    const potX=-2.869, potZ=-5.183;
    cone(potX,1.353,potZ,.313,.291,.301,cherry,24);
    ring(potX,1.511,potZ,.302,.022,terra);
    for (const s of side) box(potX+s*.346,1.435,potZ,.186,.061,.113,cherry,.03);
    ball(potX,1.528,potZ,.318,.089,.318,0xf1503d);
    cone(potX,1.621,potZ,.091,.069,.068,iron);
    box(-2.162,.55,-4.417,.272,.402,.037,cream,.017);
    for(const y of [.401,.439]) box(-2.162,y,-4.396,.273,.022,.009,cherry);

    // Countertop still life from the house. Spices, knives and produce.
    orangeBowl(-3.793,1.115,-5.26,.307);
    plant(-3.92,1.115,-5.676,.231,cream);
    for(let i=0; i<5; i++)
      pantryJar(-1.559+.263*i,1.115,-5.64,.101,.223+(i%2)*.111,[terra,gold,sage,butter,jade][i]);
    box(-1.092,1.155,-5.052,1.028,.086,.61,oak,.039,-.107);
    box(-1.092,1.202,-5.052,.932,.019,.53,0xdda865,.008,-.107);
    for(const [x,z,c] of [[-1.414,-5.172,cherry],[-1.184,-5.17,butter],[-1.328,-4.966,cherry]]) {
      ball(x,1.289,z,.116,.104,.109,c);
      for(const a of [-.73,.59]) ball(x,1.389,z,.079,.014,.022,grass[0],a);
    }
    box(-.94,1.232,-4.926,.322,.037,.09,steel,.015,-.108);
    box(-.661,1.233,-4.897,.244,.046,.077,dark,.018,-.108);
    plant(-.262,1.115,-5.164,.213,terra);
    for(let i=0;i<4;i++) cone(.364,1.143+i*.052,-5.227,.282,.226,.057,i%2?milk:sage,22);
    cone(.364,1.329,-5.227,.226,.233,.014,cream,22);

    // Stainless sink, swan-neck faucet and dish soap.
    box(1.633,1.129,-5.215,1.52,.059,.872,steel,.026);
    box(1.633,1.173,-5.215,1.381,.049,.741,0x567477,.022);
    box(1.633,1.206,-5.215,1.284,.031,.637,0x7fa5a6,.015);
    cone(1.631,1.234,-5.164,.104,.104,.032,0x596d71);
    cone(1.631,1.254,-5.164,.068,.068,.019,iron);
    rod(1.61,1.111,-5.712,1.61,1.471,-5.712,.035,steel);
    for(let i=0;i<12;i++) {
      const a=i*PI/12,b=a+PI/12;
      rod(1.61,1.471+.213*sin(a),-5.499-.213*cos(a),1.61,1.471+.213*sin(b),-5.499-.213*cos(b),.035,steel);
    }
    cone(1.61,1.451,-5.286,.048,.051,.103,iron);
    for(const s of side) cone(1.61+.222*s,1.21,-5.711,.062,.07,.178,steel);
    box(2.683,1.261,-5.581,.196,.299,.208,0xffb341,.065);
    box(2.683,1.457,-5.581,.076,.119,.076,cream,.019);
    box(2.645,1.52,-5.581,.157,.033,.052,cream,.012);
    plant(3.342,1.115,-5.326,.326,cream);
    for(let i=0;i<2;i++) can(2.899,1.115+i*.211,-4.866,.169,i?0x20bec9:cherry);

    // Brushed two-door fridge with a freezer drawer and postcard magnets.
    box(4.75,1.466,-5.264,1.695,2.91,1.425,0x8a999d,.088);
    box(4.75,.467,-4.468,1.68,.761,.227,0xbfcbca,.07);
    handle(4.75,.655,-4.35,1.3);
    for(const s of side) {
      box(4.75+s*.417,1.878,-4.472,.822,1.969,.233,0xc6d1cc,.069);
      box(4.75+s*.107,1.913,-4.297,.067,1.008,.106,iron,.032);
    }
    box(5.18,1.812,-4.338,.471,.628,.112,iron,.029);
    box(5.18,1.719,-4.27,.322,.329,.038,0x545963,.018);
    for(let j=0;j<5;j++) {
      const x=4.344+sin(j*2.3)*.142, y=1.168+.328*j;
      box(x,y,-4.332,.284,.274,.037,cream,0,0,.192*sin(j));
      box(x,y+.022,-4.306,.253,.185,.027,[jade,cherry,butter,sage,terra][j],0,0,.192*sin(j));
      ball(x,y+.133,-4.268,.054,.054,.032,j%2?brass:cherry);
    }
    for(const s of side) {
      plant(4.191*s,0,-3.986,.337,s>0?terra:cream);
      orangeBowl(s*6.833,1.115,-5.151,.372);
      for(let j=0;j<4;j++)
        pantryJar(s*(7.65+.39*j),1.115,-5.3,.163,rand()*.29+.366,[cream,terra,sage,oak][j]);
    }
    flush(kitchen);

    // Breakfast table by the side window. The ends of the chairs, teapot,
    // toast and gingham are only in frame when there is room at the sides.
    for (const s of side) {
      const z=.33+1.557*s, x=-6.45+.281*s;
      for(const i of side) for(const j of side)
        rod(x+.34*i,0,z+.32*j,x+.281*i,.63,z+.274*j,.049,walnut);
      box(x,.649,z,.86,.131,.839,oak,.064);
      box(x,.736,z,.78,.092,.728,0xa24632,.044);
      for(let j=-2;j<=2;j++)
        rod(x+.169*j,.647,z+.372*s,x+.183*j,1.266,z+.454*s,.026,walnut);
      box(x,1.297,z+.462*s,.912,.15,.102,oak,.043);
    }
    cone(-6.65,.47,.33,.277,.301,.94,walnut);
    cone(-6.65,.13,.33,.517,.716,.191,walnut);
    cone(-6.65,.98,.33,1.595,1.549,.156,walnut,40);
    cone(-6.65,1.073,.33,1.594,1.595,.084,0xaf693d,40);
    ring(-6.65,1.11,.33,1.529,.024,0xd69252);
    box(-6.61,1.126,.33,.74,.018,3.077,0xc98758);
    for(let i=-3;i<=3;i++)
      box(-6.61+i*.106,1.138,.33,.052,.008,3.071,0xe3b97a);
    for(let i=-14;i<=14;i++)
      box(-6.61,1.145,.33+i*.106,.742,.007,.048,0xeec583);
    for (const s of side) {
      const x=-6.65+s*.904;
      cone(x,1.14,.286,.409,.337,.077,0xbcb196,22);
      cone(x,1.187,.286,.409,.386,.032,cream,22);
      ring(x,1.202,.286,.363,.012,jade);
      box(x,1.233,.286,.447,.067,.401,0x9d4a27,.031,s*.21);
      box(x,1.272,.286,.395,.022,.351,0xc98941,.009,s*.21);
      ball(x+.039,1.293,.25,.17,.022,.133,cream);
      ball(x-.089,1.292,.31,.119,.022,.089,cream);
      ball(x+.011,1.317,.265,.077,.056,.077,0xffaa23);
      cone(x,1.237,-.441,.168,.141,.243,sage);
      cone(x,1.367,-.441,.148,.148,.027,walnut);
      ring(x,1.376,-.441,.165,.015,cream);
      ring(x+.173*s,1.292,-.441,.076,.024,sage,true);
    }
    ball(-6.622,1.356,.066,.297,.243,.288,0x4d8b81);
    rod(-6.481,1.313,.066,-6.174,1.51,.066,.071,jade);
    ring(-6.902,1.403,.064,.166,.033,0x356959,true);
    cone(-6.622,1.568,.066,.14,.196,.06,sage);
    ball(-6.622,1.64,.066,.055,.059,.055,brass);
    plant(-6.684,1.153,1.298,.19,terra,8);
    flush(kitchen);

    // Epsilon's off-duty corner, with a sisal post, a scrap of ribbon,
    // a low food rack, and a soft fish toy resting on his basket cushion.
    box(6.604,.643,-1.637,2.154,1.262,.958,0x8a5337,.061);
    box(6.604,.644,-1.135,2.047,1.164,.036,0x422a20);
    for(let j=0;j<2;j++) {
      const y=.133+j*.566;
      box(6.604,y,-1.042,2.107,.066,.481,oak,.023);
      for(let i=0;i<6;i++)
        can(5.787+.327*i,y+.044,-1.005,.15,[jade,butter,terra,sage,0x91617d,0x359cbe][(i+j)%6]);
    }
    box(6.604,1.31,-1.611,2.256,.125,1.076,oak,.051);
    for(let j=0;j<2;j++) for(let i=0;i<3;i++)
      can(5.828+.366*i,1.374+j*.206,-1.483,.169,[0x258f91,0xad4b42,0x89536a][i]);
    plant(7.148,1.383,-1.611,.368,terra);
    plant(5.139,0,-1.384,.362,jade);
    const postX=5.332,postZ=1.995;
    box(postX,.074,postZ,1.025,.149,.973,0x947256,.058,.121);
    cone(postX,.663,postZ,.194,.209,1.125,0xba874d);
    for (let j=0;j<12;j++) cone(postX,.247+j*.079,postZ,.216,.211,.045,0xe2bd7a);
    box(postX,1.32,postZ,1.051,.176,.952,0x8b633f,.072,.121);
    box(postX,1.414,postZ,.988,.086,.878,0x659686,.04,.121);
    box(postX,1.466,postZ,.837,.044,.736,0x5a8476,.022,.121);
    rod(postX-.446,1.266,postZ+.301,postX-.571,.533,postZ+.511,.015,walnut);
    ball(postX-.571,.507,postZ+.511,.117,.111,.117,0xbc5538);
    const bedX=8.064,bedZ=1.793;
    cone(bedX,.21,bedZ,.971,.867,.403,oak,24);
    ring(bedX,.393,bedZ,.921,.11,0xc18b58);
    ball(bedX,.412,bedZ,.874,.22,.86,0x568376);
    ball(bedX,.648,bedZ,.318,.105,.159,0x9db8ac,.36);
    for(const s of side) ball(bedX-.324,.677,bedZ+.116+s*.061,.107,.042,.065,0xb14838,s*.77);
    ball(bedX+.154,.738,bedZ-.099,.034,.029,.033,iron);
    flush(kitchen);

    // Front edge of the room. Keep walk-through space on both sides of the
    // lane, even in the wide view. The low foreground shelf frames the HUD.
    for(const s of side) {
      const x=s*5.272;
      box(x,.449,4.395,2.57,.896,1.556,walnut,.059);
      box(x,.931,4.395,2.704,.177,1.66,oak,.079);
      box(x,1.023,4.395,2.59,.037,1.54,0xd69960,.017);
      for (let j=0;j<6;j++) box(x,1.045,3.83+.206*j,2.567,.006,.015,oak);
      if(s===-1) {
        plant(-4.404,1.051,4.113,.318,jade);
        for(let i=0;i<4;i++) can(-5.194-.411*(i%2),1.051,4.023+.46*(i>>1),.189,[cherry,butter,sage,milk][i]);
      } else {
        box(4.825,1.073,4.238,1.701,.063,.838,0x427773,.032);
        for (let j=0;j<5;j++)
          box(4.827+j*.133,1.11,4.209,.041,.018,.756,j===4?butter:cream);
        orangeBowl(4.451,1.116,4.1,.357);
        for(let j=0;j<4;j++) cone(5.392,1.14+j*.066,4.21,.298,.259,.066,j%2?milk:0xbbe1cc,20);
      }
      // Edges of the adjoining dining area, visible on desktop.
      box(s*9.453,.326,4.34,3.76,.595,1.293,0x294f4f,.101);
      box(s*9.453,.694,4.828,3.76,.871,.414,0x396659,.105);
      for(let j=-1;j<=1;j++) box(s*(9.453+j*1.19),.709,4.109,1.164,.218,.982,0x4d826b,.082);
      box(s*10.69,.96,4.412,.753,.651,.295,terra,.126,.5,-.25,.29);
    }
    box(0,.37,7.54,12,.741,2.792,walnut,.067);
    box(0,.803,7.54,12.11,.159,2.934,0x8e5134,.076);
    for(let j=0;j<10;j++) box(0,.891,6.315+.268*j,12,.02,.249,j%2?0x8e5437:0x94583c);
    for(const s of side) {
      box(s*4.62,.937,6.941,2.411,.035,1.017,0x3c5351,.015);
      plant(s*4.834,.953,6.811,.402,s===1?oak:terra);
    }
    flush(kitchen);

    // The pink ceramic dish has a real hollow interior, a lip and paw print.
    const bowl = new T.Group();
    bowl.position.set(0,0,-4); kitchen.add(bowl);
    const profile = [[0,.019],[.356,.019],[.389,.033],[.398,.056],[.382,.098],[.344,.198],[.331,.215],[.303,.214],[.292,.192],[.279,.127],[.252,.081],[.201,.067],[0,.067]];
    const ceramic = new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),40);
    shape(ceramic,0,0,0,1,1,1,0xff5893);
    ring(0,.214,0,.317,.019,0xffc5c9);
    ring(0,.054,0,.393,.011,0xc33360);
    cone(0,.07,0,.233,.208,.009,0xffb5c4,32);
    ball(0,.077,.021,.078,.005,.066,0xda4279);
    for(const s of side) {
      ball(.088*s,.078,-.049,.027,.005,.033,0xda4279);
      ball(.036*s,.078,-.089,.027,.005,.031,0xda4279);
    }
    flush(bowl);
    ball(0,.149,0,.281,.092,.281,0xbb633a);
    for(let j=0;j<28;j++) {
      const a=j*2.39994,r=.223*Math.sqrt(j/28);
      ball(cos(a)*r,.237-.061*r/.223,sin(a)*r,.061,.041,.042,
        choose([0xd57842,0xffb679,0xdd8657,0x9c4e36]),a);
    }
    const dinner=flush(bowl);
    dinner.visible=false;
    // Keep the texture clue visible in the close-up at the bowl.
    cone(0,.169,0,.234,.263,.151,0xcc7552,36);
    ball(0,.241,0,.234,.046,.234,0xe6976a);
    for(let j=0;j<25;j++){
      const a=j*2.39994,r=.197*Math.sqrt(j/25);
      ball(cos(a)*r,.287-.021*r*r/.04,sin(a)*r,.011,.004,.009,j%3?0xd38961:0xffbd86);
    }
    const loaf=flush(bowl);
    ball(0,.148,0,.277,.078,.277,0xb76830);
    for(let j=0;j<39;j++){
      const a=j*2.39994,r=.192*Math.sqrt(j/39);
      ball(cos(a)*r,.247-.033*r/.192,sin(a)*r,.092,.018,.024,
        choose([0xffd993,0xffc683,0xfba962,0xffe2b2]),a+.69);
    }
    const shreds=flush(bowl);
    loaf.visible=shreds.visible=false;

    // Steam rising from the casserole in one tiny, translucent draw call.
    const steamGeo=new T.BufferGeometry();
    const clouds=new Float32Array(3*14), verts=new T.BufferAttribute(clouds,3);
    steamGeo.setAttribute('position',verts);
    const smokeCanvas=document.createElement('canvas');
    smokeCanvas.width=smokeCanvas.height=32;
    const ctx=smokeCanvas.getContext('2d'), white=ctx.createRadialGradient(16,16,0,16,16,16);
    white.addColorStop(0,'#fff'); white.addColorStop(1,'#ffffff00');
    ctx.fillStyle=white; ctx.fillRect(0,0,32,32);
    const steam=new T.Points(steamGeo,new T.PointsMaterial({
      color:0xfff9d8,map:new T.CanvasTexture(smokeCanvas),size:20,transparent:true,opacity:.31,depthWrite:false
    }));
    steam.frustumCulled=false; kitchen.add(steam);
    function update(t) {
      for(let i=0;i<14;i++) {
        const a=(t*.54+i/14)%1, s=i%2 ? -1 : 1;
        verts.setXYZ(i,potX+.191*s+.106*sin(7*a+t*1.1),1.55+.73*a,potZ-.14*a+.081*cos(5*a+s));
      }
      verts.needsUpdate=true;
    }
    update(0);
    function food(amount,dish) {
      const meal=dish.traits.includes("Smooth")?loaf:
        dish.traits.includes("Shreds")||dish.traits.includes("Consommé")?shreds:dinner;
      for(const item of [loaf,shreds,dinner])item.visible=item===meal&&amount>0;
      meal.position.y=(amount-1)*.132;
      meal.scale.set(.66+.34*amount,.78+.22*amount,.66+.34*amount);
    }
    return {bowl,update,food};
  }
  return {build};
})();
