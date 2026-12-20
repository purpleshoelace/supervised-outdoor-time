// The streets are built in short batches, so only the few blocks ahead of
// the camera need drawing. All the architecture and lettering are local.
window.buildNeighborhood=function(scene,c) {
  const T=THREE,V=T.Vector3, {at,end,clamp}=c, pi=Math.PI;
  const {cos,sin}=Math;
  let seed=2205;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const pick=list=>list[Math.floor(rand()*list.length)];
  const colorCache=new Map();
  function color(hex) {
    if(!colorCache.has(hex))colorCache.set(hex,new T.Color(hex));
    return colorCache.get(hex);
  }
  const paint=(w,h,draw)=>{
    const img=document.createElement('canvas');
    img.width=w;img.height=h;draw(img.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  };
  const blocks=new Map(), street=new T.Group();
  scene.add(street);
  function batch(s) {
    let k=Math.floor(s/36);
    if(!blocks.has(k)){
      const group=new T.Group();
      street.add(group);blocks.set(k,{p:[],n:[],c:[],ix:[],group,s:k*36+18});
    }
    return blocks.get(k);
  }
  const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),
    ball=new T.DodecahedronGeometry(1,0), pipe=new T.CylinderGeometry(1,1,1,7,1);
  const orient=new T.Quaternion(),axis=new V(0,1,0),M=new T.Matrix4(),N=new T.Matrix3(),tmp=new V(),u=new V(),v=new V();
  let b,frame=new T.Matrix4();
  function place(s,x=0,y=0,rotation=0,follow=false) {
    b=batch(s);
    const f=at(s,x,y);
    frame.makeRotationY(f.yaw+rotation);
    if(follow)frame.multiply(M.makeRotationX(f.slope));
    frame.setPosition(f.p);
  }
  function shape(geo,x,y,z,w,h,d,col,q=null) {
    M.compose(u.set(x,y,z),q||orient.identity(),v.set(w,h,d)).premultiply(frame);
    N.getNormalMatrix(M);
    const p=geo.attributes.position,n=geo.attributes.normal,ix=geo.index,offset=b.p.length/3;
    const rgb=color(col);
    for(let i=0;i<p.count;i++) {
      tmp.fromBufferAttribute(p,i).applyMatrix4(M);
      b.p.push(tmp.x,tmp.y,tmp.z);
      tmp.fromBufferAttribute(n,i).applyNormalMatrix(N);
      b.n.push(tmp.x,tmp.y,tmp.z);
      const tint=1+.12*clamp(p.getY(i),-.8,.8);
      b.c.push(rgb.r*tint,rgb.g*tint,rgb.b*tint);
    }
    const count=ix?ix.count:p.count;
    for(let i=0;i<count;i++)b.ix.push(offset+(ix?ix.getX(i):i));
  }
  const box=(...a)=>shape(cube,...a);
  const orb=(...a)=>shape(ball,...a);
  const tube=(x,y,z,r,h,col)=>shape(pipe,x,y,z,r,h,r,col);
  const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
  function rod(x,y,z,x1,y1,z1,r,col) {
    tmp.set(x1-x,y1-y,z1-z);
    const len=tmp.length(),q=orient.setFromUnitVectors(axis,tmp.normalize());
    shape(pipe,(x+x1)/2,(y+y1)/2,(z+z1)/2,r,len,r,col,q);
  }
  function quad(p,q,r,s,col) {
    const n=q.clone().sub(p).cross(r.clone().sub(p)).normalize(),a=b.p.length/3,o=color(col);
    for(const v of [p,q,r,s]){b.p.push(v.x,v.y,v.z);b.c.push(o.r,o.g,o.b);b.n.push(n.x,n.y,n.z)}
    b.ix.push(a,a+1,a+2,a,a+2,a+3);
  }
  const signs=new Map(), card=new T.PlaneGeometry();
  function sign(x,y,z,w,h,label,bg='#164e47',fg='#fff8df',angle=0,custom=null) {
    const key=label+bg+fg+w+h;
    if(!signs.has(key)){
      const map=paint(512,Math.max(64,Math.round(512*h/w)),(g,W,H)=>{
        if(custom)return custom(g,W,H);
        g.fillStyle=bg;g.fillRect(0,0,W,H);
        g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(6,6,W-12,H-12);
        g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
        const lines=label.split('|');
        g.font='900 '+Math.round(H/(lines.length+.65))+'px Arial, sans-serif';
        lines.forEach((a,j)=>g.fillText(a,W/2,H*(j+.54)/lines.length,W-36));
      });
      signs.set(key,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.4}));
    }
    const obj=new T.Mesh(card,signs.get(key));
    obj.position.set(x,y,z);obj.rotation.y=angle;obj.scale.set(w,h,1);
    obj.applyMatrix4(frame);b.group.add(obj);
  }
  // A layered panorama of the San Francisco hills surrounds the course.
  const skyTexture=paint(4096,1024,(g,W,H)=>{
    const grad=g.createLinearGradient(0,0,0,705);
    grad.addColorStop(0,'#2889d9');grad.addColorStop(.63,'#7ed2ff');grad.addColorStop(1,'#ffefd4');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    for(let i=0;i<61;i++){
      const x=rand()*W,y=170+rand()*411,r=13+rand()*36;
      for(let j=0;j<7;j++){
        g.beginPath();g.fillStyle='rgba(255,254,241,.83)';
        g.ellipse(x+j*r*.64,y+Math.sin(j*.86+2)*r*.34,r*(.6+rand()),r*(.3+rand()*.62),0,0,2*pi);g.fill()
      }
    }
    for(let i=0;i<3;i++){
      for(let x=0;x<W;x+=4){
        const k=x/W*2*pi,y=620+i*35+Math.cos(k*9+i*2)*30+Math.sin(k*17+i)*10+Math.sin(k*4)*17;
        g.fillStyle=['#99bed2','#87b4b8','#69a09a'][i];g.fillRect(x,y,5,H-y);
        for(let j=0;j<4;j++){
          const a=y+rand()*60;
          g.fillStyle=pick(['#efdecc','#c7dddf','#eeeae4','#b6d1d7','#eef0e5']);
          g.fillRect(x,a,7,7);g.fillStyle='#759aaa';g.fillRect(x,a-2,7,2);
          if(rand()<.38){g.fillStyle=i===0?'#90b5bc':'#689994';g.fillRect(x,a-13,4,16)}
        }
      }
    }
  });
  const sky=new T.Mesh(new T.CylinderGeometry(245,245,378,80,1,true),
    new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false}));
  sky.renderOrder=-2;scene.add(sky);
  const road=paint(512,512,(g,W,H)=>{
    const grad=g.createLinearGradient(0,0,W,0);
    for(let [f,v] of [[0,'#485064'],[.17,'#717887'],[.48,'#818693'],[.78,'#777d8a'],[1,'#525a6c']])grad.addColorStop(f,v);
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    for(let j=0;j<33000;j++){
      g.fillStyle=rand()<.52?'#ffffff10':'#15153112';g.fillRect(rand()*W,rand()*H,rand()*2+.3,rand()*1.6+.5);
    }
    for(let j=0;j<20;j++){
      g.fillStyle='#3839520d';g.fillRect(rand()*W,0,rand()*4,512)
    }
  });
  road.wrapT=T.RepeatWrapping;
  const positions=[],uv=[],indices=[],colors=[];
  const tunnels=[[1157,1210],[1276,1328]];
  const shade=s=>Math.min(...tunnels.map(([a,d])=>1-.55*clamp(Math.min(s-a,d-s)/4,0,1)));
  const nearCross=(s,dist)=>c.cross.some(n=>Math.abs(n[3]-s)<dist);
  const steel=0x3f505c,milk=0xffefd2,white=0xfffcf1,rust=0xd86142,teal=0x168c87,gold=0xffbc28;
  let prior=null;
  for(let s=-75;s<end+79;s++){
    const f=at(s),k=positions.length/3;
    for(const x of [-6.4,6.4]) {
      positions.push(...f.p.clone().addScaledVector(f.side,x).toArray());
      uv.push(x<0?0:1,s/13);const d=shade(s);colors.push(d,d,d+.025);
    }
    if(prior){
      indices.push(k-2,k-1,k,k,k-1,k+1);b=batch(s);
      function strip(x,w,h,col,h2=h) {
        const pt=(a,x,y)=>a.p.clone().addScaledVector(a.side,x).addScaledVector(axis,y);
        quad(pt(prior,x,h),pt(prior,x+w,h2),pt(f,x+w,h2),pt(f,x,h),col);
      }
      for(const dir of [-1,1]){
        const inter=nearCross(s,6.6);
        strip(dir*5.96,dir*14.4,-.22,inter?0x848792:0xb0bc82,-.54);
        strip(dir*20.36,dir*28,-.54,0x8dab73,-3.41);
        if(!inter){
          strip(dir*6.36,dir*6.4,.165,s%2?0xe3d5c4:0xe0d2c0);
          strip(dir*6.34,dir*.33,.194,nearCross(s,11)?0xeb6650:0xfff1dc);
          strip(dir*6.32,dir*.04,-.09,0xc2b2a7,.19);
          if(s%3===0)strip(dir*6.67,dir*5,.172,0xd2c7bd);
        }
        if(!inter && s%5<3)strip(dir*4.38,.075,.018,0xe0ddd0);
        if(s>1048 && s<1448 && !inter){
          strip(dir*4.54,dir*1.65,.02,0x49b6a4);
          strip(dir*4.44,dir*.12,.025,white);
        }
        if(s>1270 && !inter)strip(dir*.12,dir*.07,.018,0xffc74b);
      }
    }
    prior=f;
  }
  const asphalt=new T.BufferGeometry();
  asphalt.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  asphalt.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  asphalt.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  asphalt.setIndex(indices);asphalt.computeVertexNormals();
  const pavement=new T.Mesh(asphalt,new T.MeshLambertMaterial({map:road,vertexColors:true}));
  pavement.receiveShadow=true;street.add(pavement);
  const cladding=[0xeaa38c,0x8fced0,0xffd794,0xabccae,0xffefcc,0xbdbece,0x9fb7c9,0xedd0b6,0xefa995,0x86aca4];
  function windowPane(x,y,z,w,h,trim=white) {
    box(x,y,z,w+.16,h+.2,.13,trim);
    box(x,y,z+.08,w,h,.055,pick([0x47677e,0x607894,0x516578,0x81afc1]));
    box(x,y+.22*h,z+.119,w,.058,.039,trim);
    box(x,y,z+.122,.065,h,.03,trim);
    box(x,y-h/2-.08,z+.025,w+.3,.115,.31,trim);
  }
  function house(s,dir,w) {
    place(s,dir*10.25,0,-dir*pi/2);
    const blue=dir<0&&Math.abs(s-481)<3.9;
    const col=blue?0x3980bf:pick(cladding),trim=blue?0xff9b3f:pick([milk,white,white,0xffead1]),h=6.5+rand()*.94,tile=rand()<.5;
    if(blue){
      sign(-.8,1.58,.19,2.44,.49,'Maison Bleu','#3178a4','#ffd676');
      tube(-3.14,1.53,1.63,.084,2.74,0x6f493d);
      for(let j=0;j<3;j++)orb(-3.14,1.37+j,1.63,.63-j*.11,.67,.64-j*.1,0x34744b);
    }
    const garage=pick([trim,0xabc4c2,0x8bacae,0xebdac8,col]);
    box(0,h/2-.46,-4,w+.12,h+.92,8,col);
    box(0,h-.22,-.14,w+.27,.22,.62,trim);
    if(tile){
      box(0,h+.09,-.79,w+.26,.22,2,0xc56642,rot(.31,0,0));
      for(let i=-w/2;i<w/2;i+=.35)box(i,h+.09,-.79,.11,.34,2.04,0xe89057,rot(.31,0,0));
    }else{
      box(0,h+.095,-.08,w+.32,.16,.48,white);box(.24*w,h+.49,-2,.66,1.17,.76,col);
    }
    box(-.8,1.48,.035,3.82,2.87,.12,0x807268);
    box(-.8,1.45,.122,3.6,2.7,.052,garage);
    for(let y=.5;y<2.33;y+=.45)box(-.8,y,.154,3.59,.044,.03,0x958f88);
    for(let j=0;j<6;j++)box(-2.24+j*.574,2.45,.168,.46,.34,.034,steel);
    box(2,2.66,.05,1.45,2.62,.1,0x554446);
    box(2,2.53,.13,1.12,2.35,.08,pick([teal,rust,0x364d68,0xa96145]));
    box(2,3.03,.18,.84,.8,.03,0xc3e5e1);
    for(let i=0;i<7;i++)box(2,.18+i*.19,1.85-i*.26,1.65,.37+i*.38,.29,0xcdb5a1);
    for(let x of [1.1,2.9])box(x,1,1.1,.17,.94,2.75,col,rot(.61,0,0));
    const bay=rand()<.63;
    if(bay)box(-.8,4.78,.28,4.03,2.68,.75,col);
    for(let i=0;i<3;i++)windowPane(-2.09+i*1.3,4.88,bay?.68:.08,1.05,1.93,trim);
    windowPane(2,5.28,.08,1.36,1.52,trim);
    if(bay)box(-.8,3.4,.32,4.23,.21,.9,trim);
    if(rand()<.62)plant(-3,0,1,.71);
    if(rand()<.27){
      box(-.8,3.75,1.02,4.16,.13,.11,steel);
      for(let x=-2.8;x<1.23;x+=.23)box(x,3.42,1.02,.03,.73,.04,steel);
      box(-.8,3.04,.55,4.16,.14,1.16,trim);
    }
    if(rand()<.28){
      for(const side of [-1,1]){
        box(2+side*.45,1.66,2.16,.27,.29,.33,0xd47e42);
        for(const j of [-1,0,1])orb(2+side*.45+j*.13,1.89,2.16,.112,.179,.144,j===0?0xff6074:0x61a14e);
      }
    }
    if(rand()<.36){
      for(let x of [-2.1,-.8,.5]){
        shape(pipe,x,5.85,bay?.56:0,.57,.072,.57,trim,rot(pi/2,0,0));
        shape(pipe,x,5.83,bay?.61:.08,.45,.062,.45,0x4b6e84,rot(pi/2,0,0));
      }
    }
  }
  function plant(x,y,z,size) {
    tube(x,y+size*.35,z,size*.51,size*.83,0xb35a3a);
    tube(x,y+size*.75,z,size*.56,size*.13,0xff9861);
    for(let i=0;i<4;i++)shape(leaf,x+size*Math.sin(i*2)*.28,y+size*(1+rand()*.46),z+Math.cos(i*2)*size*.28,size*.37,size*.7,size*.41,pick([0x59994f,0x83b649,0x3e9960]));
  }
  function tree(s,x,h=4) {
    place(s,x);
    const wide=rand()<.35;
    box(0,.2,0,1.35,.11,1.65,0x976749);
    tube(0,1.65,0,.17,3.26,0x865d45);
    for(let i=0;i<5;i++){
      const a=i*2.36,xx=Math.sin(a)*(wide?1.34:.73),zz=Math.cos(a)*.86;
      rod(0,1.95,0,xx,h-.35,zz,.075,0x855f47);
      const r=(wide?1.68:1.17)+rand()*.36;
      orb(xx,h+rand()*1.35,zz,r,r*.95,r*.98,pick([0x74a640,0x8dbc52,0x5da361,0x409763,0x9aba45]));
    }
    orb(0,h-.23,0,1.59,1.51,1.45,0x35785b);
  }
  function lamp(s,dir){
    place(s,dir*7.05);
    tube(0,3.25,0,.092,6.5,steel);tube(0,.55,0,.18,.86,steel);
    rod(0,5.96,0,-dir,6.73,0,.05,steel);
    rod(-dir,6.73,0,-dir*1.81,6.73,0,.05,steel);
    orb(-dir*1.85,6.63,0,.44,.15,.24,steel);
    orb(-dir*1.85,6.53,0,.38,.1,.23,white);
  }
  // Tapered windscreens and staggered wheel arches make the parked cars
  // easy to read from the low chase camera.
  const tire=new T.CylinderGeometry(1,1,1,14);
  function car(s,dir) {
    place(s,dir*5.38,0,0,true);
    if(dir<0)frame.multiply(M.makeRotationY(pi));
    const col=pick([0x83b5be,0xfff3dc,0xb04938,0x587191,0xe3a842,0x246578,0xee8e78,0x8b9898]),rubber=0x253344;
    const wagon=sin(s*3.6)>.22,top=wagon?1.58:1.43,end=wagon?1.51:1.07;
    function bodyRing(y,w,front,rear){
      return [[-w+.17,front],[w-.17,front],[w,front+.18],[w,rear-.14],
        [w-.14,rear],[-w+.14,rear],[-w,rear-.14],[-w,front+.18]]
        .map(([x,z])=>new V(x,y,z).applyMatrix4(frame));
    }
    const bottom=bodyRing(.23,.84,-2,2),wide=bodyRing(.69,.91,-2.09,2.04),ledge=bodyRing(.89,.86,-1.95,1.99),
      glass=bodyRing(.89,.84,-1.32,end+.38),roof=bodyRing(top,.696,-.64,end);
    for(let j=0;j<8;j++){
      const n=(j+1)%8;
      for(let [a,d,hue] of [[bottom,wide,col],[wide,ledge,col],[glass,roof,j%2?col:j===0?0x53728a:0x344e61]]){
        quad(a[j],d[j],d[n],a[n],hue);
      }
      if(j%2===0)quad(ledge[j],glass[j],glass[n],ledge[n],col);
    }
    box(0,.865,0,1.5,.053,3.74,col);
    box(0,top,(end-.63)/2,1.351,.067,end+.54,col);
    for(let i of [-1,1]){
      rod(.845*i,.88,.17,.695*i,top,.17,.051,rubber);
      box(.89*i,.579,.12,.048,.042,3.32,col);
      box(.905*i,.78,.18,.038,.054,.25,0xe0d9cc);
      orb(.96*i,.991,-.88,.162,.112,.094,col);
      box(.62*i,.694,2,.42,.182,.101,0xe34b40);
      box(.68*i,.734,2.055,.19,.074,.032,0xffc150);
      box(.601*i,.705,-2.05,.41,.17,.087,0xffeeba);
      for(let j of [-1,1]){
        shape(tire,.861*i,.327,1.29*j,.337,.162,.337,rubber,rot(0,0,pi/2));
        shape(tire,.951*i,.327,1.29*j,.198,.03,.198,0xc0cbd0,rot(0,0,pi/2));
        shape(pipe,.972*i,.327,1.29*j,.089,.037,.089,steel,rot(0,0,pi/2));
      }
    }
    box(0,.515,2.046,.46,.189,.045,milk);box(0,.333,2.036,1.43,.102,.11,steel);
    box(0,.48,-2.069,1.12,.22,.079,rubber);box(0,.482,-2.129,.42,.164,.07,milk);
  }
  for(let dir of [-1,1]){
    for(let s=-61;s<1661;s+=7.65) {
      if(dir===1&&s>=882&&s<=926)continue;
      if(nearCross(s,10.3)||Math.abs(c.bend(s,8))>.035||s>1120&&s<1489)continue;
      if(s>1470&&s<1620) continue;
      house(s,dir,7.68);
    }
    for(let s=-49+dir*7;s<1642;s+=8.5+rand()*4){
      if(dir===1&&s>=882&&s<=926||s>1484&&s<1567)continue;
      if(nearCross(s,10)||s>1126&&s<1353||dir<0&&s>1392&&s<1465||s>1570&&s<1610||Math.abs(c.bend(s))>.039)continue;
      if(rand()<.64)tree(s,dir*7.53,3.5+rand()*1.99);
      if(rand()<.62 && (s<1038||s>1485) && (s>21||s<-12))car(s+1.5,dir);
    }
    // Utility poles and slack overhead cables are conspicuous on Cayuga.
    for(let s=-54;s<1122;s+=39){
      if(nearCross(s,8)||Math.abs(c.bend(s,12))>.011)continue;
      if(dir===-1)lamp(s,dir);
      else{
        place(s,7.69);
        tube(0,4.29,0,.119,8.54,0x815643);box(0,8.03,0,2.37,.13,.18,steel);
        if(s<1084&&Math.abs(c.bend(s+19,24))<.004)
          for(let dx of [-.9,0,.9])for(let j=0;j<4;j++)rod(dx,8.24-.76*Math.sin(j*pi/4),-j*9.75,dx,8.24-.76*Math.sin((j+1)*pi/4),-(j+1)*9.75,.023,steel);
      }
    }
  }

  // Complete the far sides of the intersections and the arc around the
  // broad Santa Ysabel / Capistrano junction.
  for(let t of c.turns.filter(t=>t.s<1100)){
    const dir=-t.dir;
    for(let j=-3;j<=3;j++){
      const s=t.s+j*6.8;
      place(s,dir*18.8,-.2,-dir*pi/2);
      const h=6.58+rand()*2.6,col=pick(cladding);
      box(0,h*.5-1,-2.7,12.22,h+2,5.71,col);
      box(0,h-.12,.15,12.45,.41,.57,0xffeccf);
      for(let x of [-4,-1.35,1.35,4])windowPane(x,h-2,.22,1.75,2.25);
      box(.2,1.65,.23,4.8,3.42,.15,0xe0d6bf);
      for(let y=1;y<3.2;y+=.5)box(.2,y,.32,4.7,.052,.069,0x947762);
      if(j%2===0)tree(s,dir*11.4,4.8);
    }
  }
  place(91,6.64);
  tube(0,1.72,0,.059,3.44,steel);
  sign(0,2.75,.11,1.56,1.56,'STOP','#d83830','#fff',-.14,(g,w,h)=>{
    g.fillStyle='#d83830';g.strokeStyle='white';g.lineWidth=12;
    g.beginPath();
    for(let i=0;i<8;i++)g.lineTo(256+245*cos(pi*(i+.5)/4),256+245*sin(pi*(i+.5)/4));
    g.closePath();g.fill();g.stroke();
    g.font='900 147px Arial';g.fillStyle='white';g.textAlign='center';g.fillText('STOP',256,306,411);
  });
  for(let s of [550,574]){
    place(s,s<560?-6.18:6.18);
    box(0,.4,0,1.26,.84,3.33,0x9f8c78);
    for(let i=-1;i<=1;i++){
      orb(0,1,i,.66,.58,.68,0x65944c);
      for(let j=0;j<5;j++)orb(rand()-.5,1.33+rand()*.28,i+rand()-.5,.12,.14,.13,pick([rust,0xffc54f,0xe2689a]));
    }
  }
  // Cayuga & Lamartine Mini Park. Leave the near side of the sand circle
  // open so riders can see the terraces and the long green benches.
  {
    const parkSeed=seed, green=0x29674e, stone=0xdcd0be;
    const center=912.1, offset=14.45;
    place(center,offset,0,0,true);
    box(1.25,-.08,-.22,15.4,.58,20.72,0x719957);
    box(1.25,.20,8.98,15.4,.09,2.27,stone);
    box(-5.22,.20,-.23,2.69,.09,20.7,stone);
    const disc=new T.CylinderGeometry(1,1,1,40);
    shape(disc,0,.23,0,6.77,.115,6.77,0xd8cbbb);
    shape(disc,0,.29,0,3.62,.058,3.62,0xf3ce98);
    // Concentric concrete steps and a broad upper landing.
    const polar=(r,a,y)=>new V(r*Math.sin(a),y,r*Math.cos(a)).applyMatrix4(frame);
    for(let i=0;i<3;i++){
      const ri=3.55+i*.47, ro=i<2?ri+.47:6.72;
      const y=.49+i*.19, start=-.57+i*.07, sweep=4.67-i*.14;
      for(let j=0;j<32;j++){
        const a=start+j*sweep/32,d=a+sweep/32;
        const p=polar(ri,a,y),q=polar(ro,a,y),r=polar(ro,d,y),t=polar(ri,d,y);
        quad(p,q,r,t,j%8<4?0xeee1cb:stone);
        quad(p,t,polar(ri,d,y-.19),polar(ri,a,y-.19),0xb09f91);
        quad(r,q,polar(ro,a,.28),polar(ro,d,.28),0xab9986);
        if(!j)quad(q,p,polar(ri,a,.28),polar(ro,a,.28),0xb09f91);
        if(j===31)quad(t,r,polar(ro,d,.28),polar(ri,d,.28),0xb09f91);
      }
    }
    for(const [x,z,r] of [[-3,-1.4,.92],[-2.27,-.81,.62],[-3,.07,.78],[.65,1.07,.52],[1.28,.84,.35]]){
      orb(x,.32,z,r,r*.58,r*.8,0x9a8a77);
      shape(leaf,x-.12,.5,z,r*.84,r*.47,r*.63,0xb7a793);
    }
    for(const a of [.28,.88,1.48,2.08,2.68]){
      place(center-6.13*Math.cos(a),offset+6.13*Math.sin(a),.87,a-pi);
      box(0,.19,-.31,3.79,.38,.37,0xaba79b);
      for(const x of [-1.29,1.29]){
        rod(x,.03,-.28,x,.99,-.42,.048,steel);
        rod(x,.42,-.34,x,.42,.22,.042,steel);
      }
      for(let j=0;j<3;j++)box(0,.47,.17-.18*j,3.57,.084,.16,green);
      for(let j=0;j<2;j++)box(0,.71+.2*j,-.292-.032*j,3.58,.16,.094,green,rot(-.15,0,0));
    }
    // Pale green siding and white sash windows behind the garden.
    place(center,23.12,0,-pi/2);
    box(0,2.91,-3.3,20.55,6.02,6.62,0x92b4ac);
    for(let i=0;i<7;i++)box(0,3.04+i*.41,.013,20.56,.032,.035,0x7fa49f);
    for(const x of [-6,-4.71,1.13,7.1])windowPane(x,4.18,.07,1.05,1.46);
    box(0,6.05,-1.36,20.93,.21,3.99,0x877467,rot(.29,0,0));
    box(0,5.52,.62,20.92,.19,.15,white);
    tube(3.71,2.78,.19,.076,5.53,white);
    for(const [s,x,h] of [[905.6,20.75,6.45],[908.9,22.05,4.1],[919.49,18.3,6.38],
      [920.56,13.26,4.75],[917.66,8.74,4.13],[905.6,14.74,3.96]])tree(s,x,h);
    // Layered groundcover, orange aloes, white daisies and lavender spikes.
    place(center,offset,0,0,true);
    for(let i=0;i<62;i++){
      const a=-.27+i*.086, x=7.49*Math.sin(a),z=7.65*Math.cos(a);
      const r=.69+rand()*.6;
      orb(x,.65,z,r,r*.91,r*.83,pick([0x396c45,0x669d4c,0x8dbb48,0x387956]));
      if(i%2)continue;
      const bloom=pick([0xff8b42,0xfdf9da,0xac86d4,0xffbf28]);
      for(let j=0;j<4;j++){
        const px=.91*x+rand()*.62-.31,pz=.91*z+rand()*.62-.31,h=.8+r*.68+rand()*.48;
        rod(px,.66,pz,px-.12,h,pz,.023,0x467838);
        shape(leaf,px-.12,h,pz,.138,bloom===0xac86d4?.31:.119,.15,bloom);
      }
    }
    for(let i=0;i<24;i++){
      const x=-3.57-rand()*1.1,z=rand()*3.84-2.91;
      const h=rand()*.64+.54;
      shape(leaf,x,.45,z,.41,h*.68,.42,pick([0x4f8652,0x96b745,0x3a7662]));
      rod(x,.47,z,x,h,z,.021,green);
      orb(x,h,z,.14,.108,.13,i%3?0xfffbdd:0xff7740);
    }
    // Angle the name board across the corner towards approaching cyclists.
    place(903.8,9.31,0,-.46);
    for(const x of [-1.65,1.65])box(x,1.72,0,.19,3.12,.21,0x74583f);
    box(0,2.19,0,4.34,2.65,.19,0x1b443c);
    sign(0,2.19,.107,4.26,2.56,'Cayuga & Lamartine Mini Park','#165b48','#fff6dc',0,(g,w,h)=>{
      g.fillStyle='#165b48';g.fillRect(0,0,w,h);
      g.strokeStyle='#f9efd2';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
      g.fillStyle='#ffc762';g.beginPath();g.arc(51,44,20,pi,2*pi);g.fill();
      g.fillStyle='#adc970';g.fillRect(25,48,52,6);
      g.textAlign='center';g.fillStyle='#fff6dc';g.font='bold 26px Arial';
      g.fillText('SAN FRANCISCO REC & PARK',280,49,w-116);
      g.font='900 88px Arial';g.fillText('Cayuga &',w/2,135,w-30);
      g.fillText('Lamartine',w/2,221,w-30);
      g.fillStyle='#ffda7a';g.font='bold 51px Arial';g.fillText('MINI PARK',w/2,283);
    });
    seed=parkSeed;
  }


  // Street corners, real street names and direction boards.
  for(const n of c.cross){
    const s=n[3],turn=c.turns.find(t=>t.s===s);
    place(s,0,0,0,true);
    box(0,s>1320?-1.07:-.72,0,49,1.11,14.87,0x777c85);
    place(s-5,0,0,0,true);
    for(let i=-5;i<=5;i++)box(i,.047,0,.55,.018,2.05,0xfbf0cf);
    place(s-7.2,6.68);
    tube(0,1.91,0,.062,3.82,steel);
    sign(-.38,3.65,.105,2.77,.58,turn?n[4]:n[5]);
    sign(-.09,3.04,.085,2.45,.49,turn?n[5]:n[4],undefined,undefined,-1.24);
    if(s>1350&&s<1500||s>1020&&s<1080) {
      place(s+6,-6);
      tube(0,2.86,0,.085,5.72,steel);rod(0,5.6,0,4.84,5.6,0,.077,steel);
      for(const x of [0,4.73]){
        box(x,4.95,0,.51,1.47,.42,0x2b313c);
        for(let j=0;j<3;j++)orb(x,5.37-j*.43,.221,.17,.17,.085,j===2?0x37ffc0:0x494442);
      }
    }
    if(s>1350&&s<1500){
      place(s,-30,-.15,pi/2);
      for(let j=-1;j<=1;j++) {
        const x=j*11;
        box(x,3.02,-4,11.14,9.15,8,pick(cladding));
        box(x,7.43,0,11.4,.39,.48,milk);
        for(let i=-1;i<=1;i++){
          windowPane(x+i*3.41,5.15,.06,2.17,2.46);
          box(x+i*3.41,1.64,.05,3.07,3.63,.17,0x456079);
        }
        box(x,3.23,1.11,10.83,.35,2.66,pick([teal,rust,0xbdb586]),rot(.28,0,0));
      }
      tree(s+1,-18,5.53);tree(s+9,-20,4.68);
    }
    if(turn)for(let j=-2;j<=2;j++) {
      place(s+j*5.25,-turn.dir*5.88,0,-turn.dir*.54);
      box(0,.58,0,1.9,1.09,.33,0x24405a);
      for(let k of [-1,1])box(0,.58+k*.18,.17,.75,.192,.05,gold,rot(0,0,-k*turn.dir*.62));
    }
  }
  for(const s of [395,582,749,947]) {
    place(s-2,0,0,0,true);
    sign(0,0,0,4.1,6,'SLOW|STREET','','',0,(g,w,h)=>{
      g.fillStyle='#faf0d6';g.font='900 330px Arial';g.textAlign='center';
      g.fillText('SLOW',256,323,490);g.fillText('STREET',256,695,510)
    });
    const stencil=b.group.children.at(-1);
    stencil.rotateX(-pi/2);stencil.position.y+=.052;
    place(s,5.4);tube(0,1.56,0,.05,3.12,steel);
    sign(0,2.34,.079,1.33,1.63,'CAYUGA|Slow Street','#782680','#fff4ef',-.14,(g,W,H)=>{
      g.fillStyle='#fff4ef';g.fillRect(0,0,W,H);
      g.fillStyle='#772474';g.fillRect(6,248,500,H-254);
      g.font='bold 62px Arial';g.textAlign='center';g.fillText('CAYUGA AVENUE',256,222,472);
      g.fillStyle='#fff4ef';g.font='bold 82px Arial';g.fillText('Slow Street',256,354,473);
      for(const y of [36,413]){
        g.strokeStyle=y===36?'#772474':'#fff4ef';g.lineWidth=14;
        for(const x of [64,144,224]){
          g.beginPath();g.arc(x,y+12,13,0,2*pi);g.moveTo(x,y+25);g.lineTo(x,y+87);
          g.lineTo(x-19,y+111);g.moveTo(x,y+87);g.lineTo(x+18,y+111);g.moveTo(x-30,y+67);g.lineTo(x,y+40);g.lineTo(x+31,y+64);g.stroke();
        }
        for(const x of [318,441]){g.beginPath();g.arc(x,y+82,30,0,2*pi);g.stroke()}
        g.beginPath();g.moveTo(318,y+82);g.lineTo(355,y+28);g.lineTo(379,y+82);g.lineTo(318,y+82);
        g.moveTo(379,y+82);g.lineTo(407,y+33);g.lineTo(441,y+82);g.stroke();
      }
    });
    for(let j=0;j<3;j++){box(-.65*j,.54,0,.12,1.05,.155,white);box(-.65*j,.84,0,.13,.16,.17,rust)}
  }
  for(let s=1122;s<1363;s+=6){
    const under=tunnels.some(([a,d])=>s>=a&&s<=d);
    for(let dir of [-1,1]){
      place(s,dir*9,0,0,true);
      box(0,1.46,0,1,3.82,6.26,0xabada2);
      box(0,3.42,0,1.15,.22,6.35,0xdfd6be);
      if(!under){tree(s,dir*11.3,5.45);continue}
      box(0,4.54,0,1,5,6.3,0x7c8c9b);
      box(-dir*.65,3.92,0,.51,8.01,.9,0x9da2a3);
      box(-dir*3.51,6.52,0,.28,.16,3.25,0xffebb0);
      box(-dir*.53,1.63,0,.1,.41,6.22,dir<0?0x309c9a:0xfb9956);
    }
    if(under){
      place(s,0,0,0,true);
      box(0,7.78,0,64,2.22,6.33,0x909a9f);
      box(0,6.54,0,24,.44,.64,0x667686);
    }
  }
  for(const [s,name] of [[1156,'INTERSTATE  280'],[1276,'SAN JOSE AVE']]){
    place(s);box(0,8.67,0,61,1.09,1.68,0xbcbcb8);
    box(0,7.53,0,60,2.01,.93,0x9ba5aa);
    sign(0,7.63,3.66,5.91,1.17,name,'#2a705c');
    if(s>1200){ // red and silver light rail car
      box(-2.3,10.44,0,21.94,2.88,2.53,white);
      box(-2.3,9.53,1.28,21.99,.5,.14,rust);
      for(let i=-12;i<9;i+=1.6)box(i,10.73,1.29,1.32,1.17,.11,steel);
      box(-2.3,11.89,0,21.94,.21,2.6,rust);
    }
  }
  // The BART concourse sits to the left as Bosworth rises to Diamond.
  {
    const navy=0x183c5c,blue=0x166295,metal=0x53646a,stone=0xbdb7a8,
      pale=0xddd5c2,shade=0x807e77,peach=0xd7ad8c,glass=0x436679;
    // A rising brick plaza, level station floor and shallow fan of steps.
    place(1427,-24.8,0,0,true);
    box(0,.18,0,29.8,.14,64,peach);
    for(let i=-30;i<=30;i+=3)box(0,.254,i,29.8,.012,.043,0xb98c77);
    box(14.78,.27,0,.26,.07,63.9,pale);
    place(1427,-21.8,0,pi/2-.19);
    frame.elements[13]=at(1394).p.y;
    box(0,2.09,-3.65,46.6,4.02,17.3,stone);
    frame.multiply(M.makeTranslation(0,4.1,0));
    box(0,.045,-3.65,47,.13,17.65,0xc68763);
    for(let i=0;i<12;i++){
      box(0,-.1-i*.157,5.31+i*.311,12.3,.35,.33,0xb58669);
      box(0,.079-i*.157,5.43+i*.311,12.34,.021,.075,0xefd7af);
    }
    for(const x of [-6,0,6]){
      for(const i of [0,5,11])tube(x,.5-i*.157,5.28+i*.311,.046,1.01,metal);
      rod(x,1.03,5.21,x,-.76,8.8,.058,pale);
    }
    // Deep glass recess, entrance gates, hanging lights and ticket machines.
    box(0,4.17,-5.74,45.4,8.32,12.65,0x233b49);
    for(let i=-10;i<=10;i++){
      const x=i*2;
      if(Math.abs(i)>3){
        box(x,1.73,3.16,1.94,3.36,.16,i%2?glass:0x537c8a);
        box(x,2.94,3.28,1.94,.38,.05,0x83a6ac);
        box(x-.98,1.74,3.26,.1,3.45,.15,navy);
        box(x,.51,3.28,1.98,.08,.07,blue);
      }else{
        box(x,3.34,2.36,1.5,.095,.48,0xffedbb);
        box(x,.66,2.16,.59,1.14,1.72,0x87969a);
        box(x,1.28,2.38,.58,.17,1.46,navy);
        box(x,1.38,2.71,.28,.06,.45,0x45e0d6);
        box(x,.76,3.04,.37,.45,.08,0xd5d3c5);
      }
    }
    for(const x of [-9,-7.7,8.3]){
      box(x,1.21,3.75,1.08,2.18,.71,blue);
      box(x,1.58,4.12,.77,.69,.05,0x92e4e3);
      box(x,.85,4.12,.57,.16,.055,navy);
    }
    for(const x of [-22,-14,-6.8,6.8,14,22]){
      box(x,1.89,3.89,.34,3.61,.47,navy);
      box(x,3.64,3.94,.69,.28,.75,blue);
    }
    box(0,3.65,3.86,45.8,.24,1.16,navy);
    box(0,3.8,4.41,45.9,.096,.12,blue);
    // Raked board-formed concrete ribs, the paired roof planes and the
    // thin black baffles that project beyond the heavy concrete fascia.
    box(0,5.98,2.7,45.8,4.58,1.17,shade,rot(.124,0,0));
    for(let i=-27;i<=27;i++){
      const x=i*.822;
      box(x,5.99,3.46,.743,4.43,.66,i%3?0xa69f8e:0xafa895,rot(.124,0,.043));
      box(x-.32,5.99,3.81,.073,4.44,.09,stone,rot(.124,0,.043));
    }
    box(0,8.84,-3.98,46.76,1.47,15.97,stone);
    box(0,8.14,4.29,47.22,.49,1.26,pale);
    for(let i=-3;i<=3;i++)box(i*7.34,7.91,4.2,.59,1.46,1.12,stone);
    for(const side of [-1,1]){
      box(0,9.92,-3.93+side*4.06,47.05,.68,8.41,stone,rot(-side*.16,0,0));
      box(0,10.81,-3.93+side*4.19,48.54,.17,8.77,0x586569,rot(-side*.16,0,0));
      for(let j=0;j<3;j++)box(0,11.41+j*.058,-3.93+side*(8.28+j*.59),49.79,.112,.14,steel);
    }
    for(let i=-24;i<=24;i++)box(i,11.41,4.1,.1,.13,3.64,steel,rot(-.105,0,0));
    // The solid, ribbed east end is the first face seen riding uphill.
    box(-22.92,4.21,-4.41,1.41,8.42,14.65,stone);
    box(-24.2,3.45,-4.1,2.67,6.89,10.35,0xcac4b5);
    for(let i=-9;i<=9;i++)box(-25.55,3.49,-4.1+i*.52,.08,6.83,.045,0xaaa696);
    for(let i=-2;i<=2;i++)box(-25.87,5.76,-4.1+i*2.13,.83,.49,.39,shade);
    for(let j=0;j<3;j++)box(-25.4-j*.55,7.05+j*.056,-4.14,.14,.11,11.49,steel);
    for(let i=-5;i<=5;i++)box(-25.57,7.04,-4.15+i,.0+2.59,.12,.106,steel);
    box(-23.22,6.08,2.95,.57,5.81,2.43,0xa8a494,rot(.21,0,0));
    box(0,4.78,4.26,12.4,1.69,.28,navy);
    sign(0,4.78,4.415,12.18,1.58,'GLEN PARK','#153855','#fff9ea');
    sign(-25.617,3.77,-3.76,8.54,1.78,'BART   GLEN PARK','#153855','#fff9ea',-pi/2);

    // A silver light mast with a ring of suspended fixtures.
    place(1424,-12.62);
    tube(0,.64,0,.46,1.01,stone);
    tube(0,8.59,0,.157,16.9,0xb9b39f);
    tube(0,17.32,0,.061,.71,metal);
    for(let j=0;j<8;j++){
      const a=j*pi/4,x=Math.sin(a),z=Math.cos(a);
      rod(0,9.17,0,x,9.43,z,.052,metal);
      rod(x,9.43,z,Math.sin(a+pi/4),9.43,Math.cos(a+pi/4),.087,steel);
      if(j%2)continue;
      box(x,8.67,z,.69,1.41,.39,steel,rot(0,a,0));
      box(x,7.95,z,.57,.08,.34,0xffefb4,rot(0,a,0));
    }
    // BART pylon facing the approaching pack.
    place(1448,-8.35,0,.29);
    box(0,2.73,0,.29,5.19,.32,steel);
    box(0,4.53,0,2.04,2.47,.41,navy);
    sign(0,4.74,.217,1.91,1.94,'BART pylon','#fff','#006aab',0,(g,w,h)=>{
      g.fillStyle='#fffcf3';g.fillRect(0,0,w,h);
      g.fillStyle='#102737';g.font='900 79px Arial';g.fillText('B A R T',91,91,347);
      g.font='900 395px Arial';g.fillText('b',46,414);
      g.fillStyle='#0275ae';g.fillText('a',225,414);
    });
    sign(0,3.55,.22,1.93,.41,'GLEN PARK','#153855','#fff');
    // Muni shelter, rolled red roof, route panel and slatted seat.
    place(1408,-8.61,0,pi/2);
    box(0,1.46,-.81,4.68,2.48,.1,0x73969f);
    for(const x of [-2.26,-.77,.77,2.26])box(x,1.54,-.71,.09,2.72,.12,steel);
    for(let i=-3;i<=3;i++){
      const a=i*.283;
      box(0,2.95+.45*Math.cos(a),1.39*Math.sin(a),4.96,.138,.426,0xe04136,rot(.36*a,0,0));
    }
    for(const x of [-2.24,2.24])box(x,1.6,.77,.096,2.96,.116,steel);
    for(const x of [-1.28,1.28])box(x,.48,-.28,.13,.54,.69,steel);
    for(let i=0;i<4;i++)box(0,.79,-.51+i*.171,3.57,.104,.14,0xc97f46);
    sign(-2.32,1.76,-.006,1.58,2.12,'44|MUNI','#cc3833','#fff9e9',-pi/2);
    // Multicolored paper dispensers and low wrought-iron railing.
    [gold,0xe44640,0x3172ad,steel,0x2a9666,gold,0xa93331].forEach((col,i)=>{
      place(1433.1+i*.91,-8.22,0,pi/2-.14);
      box(0,.26,0,.69,.14,.52,metal);
      box(0,.57,0,.38,.59,.36,col);
      box(0,1.12,0,.74,.91,.57,col);
      box(0,1.07,.294,.53,.49,.035,milk);
      box(0,1.44,.299,.54,.102,.034,steel);
      for(let k=0;k<3;k++)box(0,1.2-.089*k,.318,.39,.038,.015,0x787b7a);
    });
    place(1437,-10.12,0,0,true);
    for(let i=-16;i<=16;i++)tube(0,.93,i*.36,.034,1.4,metal);
    for(const y of [.58,1.51])box(0,y,0,.082,.079,11.6,navy);
    for(const s of [1397,1416,1444,1457])tree(s,-11.41,s===1444?4.26:5.12);
    for(let s=1370;s<=1455;s+=9){tree(s,10.14,4.55);if(s<1422)car(s,1)}

    // The owl utility cabinet by the plaza and the cut-metal village sign.
    place(1456,-8.53,0,.57);
    box(0,1.11,0,1.52,1.86,.81,0x235955);
    box(0,2.07,0,1.62,.15,.91,0x284749);
    sign(0,1.12,.422,1.46,1.79,'Owl','#193f49','#ffcf64',0,(g,w,h)=>{
      g.fillStyle='#173d4a';g.fillRect(0,0,w,h);
      function oval(x,y,rx,ry,fill,r=0){
        g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*pi);g.fillStyle=fill;g.fill();
        g.lineWidth=8;g.strokeStyle='#17323a';g.stroke();
      }
      oval(256,313,241,295,'#39b1ad');oval(256,355,158,204,'#e19748');
      for(let i=0;i<4;i++)oval(256,445-i*42,89,52,'#ffe3a5');
      for(const d of [-1,1]){
        oval(256+d*142,412,54,136,'#865638',-.23*d);
        oval(256+d*86,222,111,109,'#ffdeb0');oval(256+d*86,225,65,66,'#f3a729');
        oval(256+d*86,225,32,33,'#112936');oval(245+d*86,209,12,12,'#fff');
      }
      oval(256,293,25,42,'#ef7037');
    });
    place(1480,-9.19,0,-.23);
    for(const x of [-1.54,1.54])box(x,.69,0,.13,1.12,.19,0x703823);
    box(0,1.64,0,4.33,1.67,.15,0x81442e);
    sign(0,1.64,.083,4.3,1.65,'Village welcome','#89472e','#fff1d8',0,(g,w,h)=>{
      g.fillStyle='#88442b';g.fillRect(0,0,w,h);
      for(const d of [-1,1])for(let i=0;i<3;i++){
        g.beginPath();g.ellipse(w/2+d*(211+12*(i%2)),39+i*51,13,29,d*(i%2?.52:-.68),0,2*pi);
        g.fillStyle='#512e25';g.fill();
      }
      g.textAlign='center';g.fillStyle='#fff2d6';
      g.font='italic bold 44px Georgia';g.fillText('Welcome to',w/2,65);
      g.font='italic bold 82px Georgia';g.fillText('Glen Park',w/2,152,372);
    });
  }

  function shop(s,dir,name,paint,awning,h) {
    place(s,dir*9.57,0,-dir*pi/2);
    box(0,h/2-.62,-5,12,h+1.24,10,paint);
    for(let w=-4.5;w<5;w+=3){
      windowPane(w,5.7,0,1.8,2.38);
      if(h>9)windowPane(w,8.93,0,1.8,2.38);
      box(w,1.78,0,2.68,3.03,.21,0x397181);
      box(w,2.67,.13,2.64,.11,.05,white);
      box(w,.64,.14,2.68,.56,.22,awning);
    }
    box(0,h,0,12.27,.39,.56,milk);
    box(0,3.58,.65,12.02,.28,1.98,awning,rot(.35,0,0));
    box(0,3.16,1.53,12,.36,.13,awning);
    sign(0,3.96,1.7,8.69,.94,name,'#213d45','#fff6cb');
  }
  shop(1490,-1,'GLEN PARK',0xeee8d8,0x284a48,7.9);
  shop(1502,-1,'PONO',0xc5cea9,0x547772,7.92);
  shop(1514,-1,'Pebbles Café',0x947bb2,0x7e4d99,7.65);
  shop(1526,-1,'GIALINA',0xf9d7a1,0xb84238,8.74);
  shop(1538,-1,'TAQUERIA',0xf6a45e,0xab4934,7.9);
  shop(1553,-1,'GLEN PARK STATION',0xc8bf84,0x265947,7.44);
  shop(1565,-1,'FLOWERS',0xdfd9aa,0xc96071,8.2);
  shop(1496,1,'DIAMOND',0xede4c8,0x32777e,7.89);
  shop(1563,1,'BAKERY',0xffc7a0,0xc85a36,7.9);
  shop(1596,1,'GLEN PARK',0xefe8ca,0xa74e3f,8.38);
  // A projecting box sign over the former tavern destination on Diamond.
  place(1550.5,-7.58);
  box(0,4.77,0,3.86,2.29,.32,0x294237);
  sign(0,4.81,.18,3.73,2.11,'Station','#fff8e3','#216655',0,(g,W,H)=>{
    g.fillStyle='#fffae7';g.fillRect(0,0,W,H);g.fillStyle='#ffcc2b';g.fillRect(0,226,W,70);
    g.textAlign='center';g.fillStyle='#19603e';g.font='bold italic 102px Georgia';g.fillText('Glen Park',256,100,480);
    g.font='bold 118px Georgia';g.fillText('STATION',256,208,479);
    g.font='bold 47px Arial';g.fillStyle='#373124';g.fillText('LIQUOR TO TAKE OUT',256,273,480);
  });
  for(const [a,h,d,y] of [[.5,6.99,1.62,6.99],[.5,6.99,1.06,6.39],[1.06,6.39,1.62,6.99],[1.06,6.39,1.06,6],[.79,6,1.33,6]])
    rod(a,h,0,d,y,0,.045,0x42f4bd);
  orb(.99,6.61,.02,.089,.089,.089,0xff4832);
  // The stone portal faces Diamond at one end of the brown brick market.
  place(1517,10.4,0,-pi/2);
  box(0,4.48,-5.9,9.26,10.26,12,0xf5e9d5);
  box(0,4.36,.14,5.42,8.52,.19,0x55747b);
  for(const y of [3.36,4.17,4.9,5.71,6.67,7.94,8.53])box(0,y,.29,5.52,.076,.05,0xb8baae);
  for(const x of [-2.6,-1.55,1.55,2.6])box(x,4.37,.31,.088,8.37,.087,steel);
  box(0,3.57,.83,6.55,.17,1.61,steel);
  sign(0,9.05,.16,7.68,.84,'GLEN PARK LIBRARY','#f1e7d0','#68645b');
  sign(4.67,9.05,-4.1,7.6,.84,'GLEN PARK LIBRARY','#f1e7d0','#68645b',pi/2);
  for(let d of [-3.47,3.47]){
    box(d,2.35,.42,.16,1.32,.17,milk);box(d,1.21,.23,.77,.94,.15,steel);
    box(d,1.23,.31,.61,.75,.06,white);
  }
  place(1534.36,10.4,0,-pi/2);
  box(0,4.48,-6,25.54,10.31,12,0xa47953);
  for(let j=0;j<46;j++)box(0,.47+j*.201,.018,25.57,.019,.021,0xc99d79);
  box(0,9.47,0,25.65,.4,.41,0xddd3ba);
  for(let q of [-9.88,-4.94,0,4.94,9.88]){
    box(q,6.37,.18,3.92,3.49,.46,0xb6ada2);
    box(q,6.44,.43,3.61,3.06,.1,0x396072);
    box(q,6.43,.53,.083,3.29,.08,0x99938a);
    box(q,5.65,.55,3.82,.08,.08,0x99938a);
    box(q,1.97,.07,3.99,3.51,.18,0x21404b);
    box(q,3.77,.79,4.21,.24,1.79,0x4f4b4b);
    for(let i=-4;i<=4;i++){
      rod(q+.43*i,3.69,1.52,q+.43*i,3.45,1.52,.017,0x342c24);
      orb(q+.43*i,3.41,1.52,.071,.103,.069,0xffdd79);
    }
    box(q,1.98,.18,.093,3.45,.05,0x687778);
    box(q,2.9,.18,4,.12,.05,0x7c766d);
    for(let i=0;i<3;i++){
      const x=q+(i-1)*.95;
      box(x,.5,.75,.89,.61,.86,0xaf7545);
      for(let j=0;j<6;j++)orb(x-.26+rand()*.52,.87+rand()*.1,.6+rand()*.36,.16,.15,.15,[0xe65b43,0xffbb3e,0x99c354][i]);
    }
  }
  // Oval market shingle with the delivery wagon in silhouette.
  place(1540.75,7.35);
  box(1.06,5.9,0,4.19,.11,.12,0x363337);
  for(const x of [-.79,.79])rod(x,5.93,0,x,5.15,0,.031,steel);
  sign(0,4.19,.035,3.59,2.92,'Canyon Market','#f2dcbd','#47332e',-.14,(g,W,H)=>{
    g.fillStyle='#efd5a8';g.strokeStyle='#352d2b';g.lineWidth=8;
    g.beginPath();g.ellipse(256,206,251,198,0,0,2*pi);g.fill();g.stroke();
    g.fillStyle='#f6935f';g.beginPath();g.ellipse(256,216,202,145,0,0,2*pi);g.fill();
    g.textAlign='center';g.fillStyle='#3c3434';g.font='900 39px Arial';
    [...'CANYON MARKET'].forEach((a,i)=>{
      const k=(i-6)*.185;g.save();g.translate(256+214*sin(k),216-157*cos(k));g.rotate(k*.85);g.fillText(a,0,0);g.restore();
    });
    g.fillStyle='#ffe9ca';g.fillRect(214,187,193,64);g.strokeRect(214,187,193,64);
    g.lineWidth=5;g.strokeRect(241,149,68,38);g.strokeRect(312,164,55,23);
    for(let x of [249,372]){
      g.beginPath();g.arc(x,263,27,0,2*pi);g.stroke();
      for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+26*sin(j*.785),263+26*cos(j*.785));g.lineTo(x-26*sin(j*.785),263-26*cos(j*.785));g.stroke()}
    }
    g.fillStyle='#654636';g.beginPath();g.ellipse(145,224,55,23,.08,0,2*pi);g.fill();
    g.lineWidth=13;g.beginPath();g.moveTo(112,223);g.lineTo(99,176);g.lineTo(76,193);
    g.moveTo(116,223);g.lineTo(94,278);g.moveTo(173,223);g.lineTo(187,284);g.stroke();
    g.font='bold 29px Georgia';g.fillText('VILLAGE GROCERY',256,343);
  });
  car(1517,1);tree(1532,7.65,4);tree(1521,-7.36,3.82);tree(1560,7.78,4);
  for(const s of [1496,1515,1537,1558]) {
    place(s,-7.46);for(let j=0;j<3;j++){
      const x=.59*j;rod(x,.2,0,x,1.02,0,.035,steel);rod(x,1.02,0,x+.29,1.16,0,.036,steel);
      rod(x+.29,1.16,0,x+.58,1.02,0,.036,steel);
    }
    rod(1.75,.2,0,1.75,1.02,0,.035,steel);
  }
  // Corner café, cream bay over an angled entrance, green square tile and a gold sign.
  place(end+6.33,-15.65);
  box(0,4.08,0,12.9,9,13.7,0xfff1cc);
  for(let j=-4;j<=4;j+=2){
    windowPane(j,6.51,6.92,1.48,2.39,0x53717a);
    box(j,2.09,6.91,1.91,3.27,.16,0x436771);
    box(j,3.29,7,1.91,.05,.1,0xffcc6b);
    for(let x of [j-.75,j-.25,j+.25,j+.75])for(let y of [.34,.84])box(x,y,7.03,.48,.48,.19,0x13715b);
    box(6.47,2.09,j,.18,3.21,1.89,0x39596c);
    box(6.49,6.47,j,.21,2.8,1.47,0x496778);
    box(6.51,.64,j,.28,.93,1.95,0x12765f);
  }
  box(6.17,5.97,6.37,4.38,4.87,1.38,0xffecc5,rot(0,.77,0));
  box(6.97,1.98,7.07,.47,4.03,.49,0x176052);
  for(let i=0;i<8;i++)box(6.98,i*.48,7.08,.49,.019,.51,0x89a28f);
  sign(7.31,4.81,7.54,3.72,2.93,'Glen Park Café','#332b32','#f5bb55',.7,(g,w,h)=>{
    g.fillStyle='#2c2631';g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle='#ffbd57';
    g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);g.textAlign='center';
    g.font='italic bold 158px Georgia,serif';g.fillText('Glen',234,139);g.fillText('Park',276,266);
    g.font='bold 86px Arial';g.fillText('C A F É',256,h-35);
  });
  // Recessed glass doors under the angled bay, small pendant lamps
  // and the warm window counter visible across Chenery.
  for(let x of [5.11,6.21]){
    box(x,1.93,6.936,.97,3.32,.12,0x375261);
    box(x,2.15,7.032,.77,2.59,.04,0x6d9696);
    box(x+.31,1.76,7.08,.052,.56,.063,0xdbbd88);
    box(x,3.12,7.07,.86,.057,.05,0xe3d5c5);
  }
  for(let x of [-3,-1,1,3]){
    box(x,1.18,7.06,1.99,.121,.158,0xb67641);
    rod(x,3.54,7.13,x,2.86,7.13,.017,steel);
    orb(x,2.81,7.13,.16,.15,.16,0xffd485);
    tube(x-.23,1.33,7.17,.093,.18,white);
  }
  box(6.34,7.46,6.67,3.22,1.66,1.41,0x436578,rot(0,.77,0));
  for(let i=-1;i<=1;i++)box(6.876+i*.77,7.43,7.22-i*.73,.073,1.7,.096,milk,rot(0,.77,0));
  plant(3,.16,7.74,.93);plant(7.15,.16,4,.92);
  place(end-1.33,-7.03);
  tube(0,1.74,0,.051,3.45,steel);
  sign(-.24,3.36,.07,2.03,.434,'CHENERY','#efeada','#213446',.32);
  sign(.13,2.91,.07,1.91,.382,'DIAMOND','#efeada','#213446',-.99);
  place(end+5.18,-26.8);
  box(0,3.22,-3,11.1,7.44,9,0xeebc86);
  box(0,1.85,1.6,9.89,3.56,.34,0x446777);
  box(0,3.58,2,10.93,.39,2,0x366956,rot(.34,0,0));
  for(let j=-1;j<=1;j++)windowPane(j*3.11,5.45,1.6,1.97,1.94);
  tree(end-1.34,-20.84,4.66);
  for(let s=1608;s<1665;s+=7.65)if(s<1620){house(s,1,7.7);house(s,-1,7.7)}
  tree(end+8.7,-7.04,4.69);
  function flags(s,y){
    place(s);
    const z=0;
    for(let x=-7;x<=7;x++){
      const low=a=>y+a*a*.025;
      rod(x,low(x),z,x+1,low(x+1),z,.023,steel);
      const a=new V(x+.1,low(x),z).applyMatrix4(frame),d=new V(x+.9,low(x+1),z).applyMatrix4(frame),
        t=new V(x+.5,low(x+.5)-.91,z).applyMatrix4(frame);
      quad(a,d,t,t,[rust,teal,gold,milk][(x+9)%4]);
    }
    for(let side of [-1,1])tube(7.34*side,y*.62,0,.065,y*1.32,steel);
  }
  for(let s of [-12,17,401,735,1006,1513,1568,1605])flags(s,5.87);
  for(const s of [0,end]){
    place(s,0,0,0,true);
    for(let i=-10;i<10;i++)for(let j=0;j<3;j++)box((i+.5)*.535,.04,j*.48,.536,.023,.482,(i+j)%2?white:0x23334a);
    if(s){
      for(let d of [-1,1]){
        box(d*5.56,2.91,0,.55,5.82,.54,teal);
        for(let j=0;j<6;j++)box(d*5.56,j*.94+.4,0,.58,.47,.59,milk);
      }
      box(0,5.41,0,11.73,1.54,.47,0x203d52);
      sign(0,5.42,.25,6.5,1.38,'F I N I S H','#ef6036');
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)for(let d of [-1,1])box(d*(3.54+i*.47),5.41+(j-1)*.47,.245,.47,.47,.05,(i+j)%2?white:0x25384b);
    }
  }
  for(const [s,x] of c.pads){
    place(s,x,0,0,true);
    box(0,.045,0,2.45,.045,4.81,0x0fc7c3);
    for(let i=-1;i<=1;i++)for(let dir of [-1,1])box(.49*dir,.084,i*1.36,1.24,.03,.45,0xffef76,rot(0,-dir*.49,0));
  }
  for(const [s,x] of c.hazards) {
    place(s,x,0,0,true);
    box(0,.084,0,.84,.17,.84,0xb94524);
    shape(new T.CylinderGeometry(.064,.36,.87,10),0,.58,0,1,1,1,0xff6325);
    shape(new T.CylinderGeometry(.142,.207,.19,10),0,.71,0,1,1,1,white);
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  for(let block of blocks.values()){
    const geo=new T.BufferGeometry();
    for(let [key,attr] of [['p','position'],['n','normal'],['c','color']]){
      geo.setAttribute(attr,new T.Float32BufferAttribute(block[key],3));delete block[key];
    }
    geo.setIndex(block.ix);delete block.ix;
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);
    mesh.castShadow=mesh.receiveShadow=true;block.group.add(mesh);
  }
  return {street,sky,shade,update(s,camera){
    for(let block of blocks.values())block.group.visible=block.s>s-(s<2?155:62)&&block.s<s+189;
    sky.position.copy(camera.position);sky.position.y+=52;
  }};
};
