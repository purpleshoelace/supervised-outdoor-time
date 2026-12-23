// Orthographic playfield and the dolly down to bowl level at delivery.
function makeSupperStage(canvas,fx,cook){
  "use strict";
  const T=THREE,{PI,sin,cos,min,max,abs}=Math, tau=2*PI;
  const clamp=t=>max(0,min(t,1)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t){t=clamp(t);return t*t*(3-2*t)}
  const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,5,-5,.01,70);
  const set=SupperKitchen.build(scene),ctx=fx.getContext("2d");
  const human=SupperCast.makeHuman(cook),eps=SupperCast.makeCat("Epsilon"),nova=SupperCast.makeCat("Nova");
  scene.add(human.group,eps.group,nova.group);
  function shape(parent,geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.46}));
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);
    return m;
  }
  function disc(parent,r,h,y,col,base=r){
    return shape(parent,new T.CylinderGeometry(r,base,h,32),col,0,y,0);
  }
  function ring(parent,r,size,y,col){
    const m=shape(parent,new T.TorusGeometry(r,size,6,32),col,0,y,0);
    m.rotation.x=PI/2;return m;
  }
  function dot(parent,x,y,z,r,col) {
    return shape(parent,new T.SphereGeometry(r,14,9),col,x,y,z);
  }
  const vacuum=new T.Group(),brush=new T.Group(),ball=new T.Group();
  scene.add(vacuum,ball);
  disc(vacuum,.424,.174,.115,0x202139);
  disc(vacuum,.432,.064,.188,0x414358);
  ring(vacuum,.403,.024,.214,0x8694a8);
  disc(vacuum,.39,.033,.227,0x2e3140);
  ring(vacuum,.15,.016,.25,0x72e1db);
  disc(vacuum,.122,.032,.259,0x11162d);
  dot(vacuum,0,.28,0,.048,0xa0ffee).scale.y=.35;
  vacuum.add(brush);brush.position.set(.263,.033,.245);
  for(let i=0;i<3;i++)shape(brush,new T.BoxGeometry(.51,.025,.048),0x44323c,0,0,0).rotation.y=i*PI/3;
  dot(ball,0,0,0,.198,0xe8374e);
  ring(ball,.19,.022,0,0xffeaa4);
  for(const s of [-1,1]){
    ring(ball,.159,.018,s*.108,0xffc12d);
    dot(ball,0,s*.187,0,.06,0xffd439);
  }
  const plates=Supper.fresh(4).plates.map(([x,z],i)=>{
    const plate=new T.Group();plate.position.set(x,0,z);scene.add(plate);
    disc(plate,.369,.08,.062,0xfff1cf,.274);
    ring(plate,.36,.026,.1,0xb44b4d);
    for(let j=0;j<11;j++){
      const r=.06*Math.sqrt(j);
      dot(plate,r*cos(j*2.4),.138,r*sin(j*2.4),.085,[0xb95222,0xfa9b58,0x984229][(i+j)%3]);
    }
    return plate;
  });
  // Chunky brass fish with a beveled rim. Their fixed shadows show the
  // exact landing tile as they bob and turn toward the player.
  const outline=new T.Shape();
  outline.moveTo(-.246,.116);outline.lineTo(-.119,.042);
  outline.bezierCurveTo(-.021,.174,.143,.161,.255,0);
  outline.bezierCurveTo(.143,-.161,-.021,-.174,-.119,-.042);
  outline.lineTo(-.246,-.116);outline.closePath();
  const token=new T.ExtrudeGeometry(outline,{depth:.027,bevelThickness:.023,
    bevelSize:.021,bevelSegments:3,curveSegments:10});
  const fish=Array.from({length:3},()=>{
    const body=new T.Group();scene.add(body);
    const base=shape(body,token,0xf18c0c,0,0,0);
    base.material.metalness=.19;base.material.roughness=.27;
    const face=shape(body,token,0xffd325,0,0,.032);
    face.scale.set(.91,.84,.57);
    dot(body,.12,.017,.064,.026,0x653221);
    dot(body,.037,.062,.067,.042,0xfffeb2).scale.set(1.22,.45,.28);
    const shadow=new T.Mesh(new T.CircleGeometry(.2,16),new T.MeshBasicMaterial({color:0x83401a,transparent:true,opacity:.31,depthWrite:false}));
    shadow.rotation.x=-PI/2;shadow.scale.y=.61;scene.add(shadow);
    return {body,shadow};
  });
  // Animated landing circles and a breadcrumb path for each moving obstacle.
  function pathMarks(color){
    const circles=new T.InstancedMesh(new T.CircleGeometry(1,12),
      new T.MeshBasicMaterial({color,opacity:.84,transparent:true,depthWrite:false}),12);
    circles.frustumCulled=false;scene.add(circles);
    return circles;
  }
  const trails=["#a95026","#d33140","#624665","#354655"].map(pathMarks);
  const marker=new T.Object3D();marker.rotation.x=-PI/2;
  const here=new T.Mesh(new T.RingGeometry(.355,.418,40),
    new T.MeshBasicMaterial({color:0x75fff7,transparent:true,opacity:.94}));
  here.rotation.x=-PI/2;scene.add(here);
  const halo=here.clone();halo.material=here.material.clone();halo.material.color.setHex(0xffeb87);scene.add(halo);
  const v=new T.Vector3();let width,height,pixel,dish,playBottom;
  function resize(bottom=innerHeight){
    width=innerWidth;height=innerHeight;
    playBottom=bottom;
    pixel=min(devicePixelRatio||1,2.35,2016/width,2080/height);
    renderer.setPixelRatio(pixel);renderer.setSize(width,height,false);
    fx.width=Math.round(width*pixel);fx.height=Math.round(height*pixel);
    ctx.setTransform(pixel,0,0,pixel,0,0);
  }
  function screen(x,y,z){
    v.set(x,y,z).project(cam);
    return [(v.x+1)*width/2,(1-v.y)*height/2];
  }
  function burst(x,y,age,hearts=false){
    if(age<0||age>1)return;
    ctx.save();ctx.lineWidth=2;ctx.strokeStyle=hearts?"#9b2546":"#773124";
    ctx.globalAlpha=clamp(4*(1-age));ctx.lineJoin="round";
    for(let i=0;i<10;i++){
      const a=tau*i/10,r=min(width,height)*(.07+.134*age)*(i%3?1:.85);
      ctx.save();ctx.translate(x+r*cos(a),y+r*sin(a)-(hearts?age*.19*height:age*(1-age)*r));
      ctx.rotate(a+age*(hearts?1:3));const z=min(width,height)*.022*(.75+.3*sin(i))*(1-.25*age);
      ctx.beginPath();
      if(hearts){
        ctx.rotate(-a-age+sin(i)*.6);
        ctx.moveTo(0,z);ctx.bezierCurveTo(-z*2,-.2*z,-z,-1.6*z,0,-z*.66);
        ctx.bezierCurveTo(z,-z*1.6,z*2,-.2*z,0,z);ctx.fillStyle=i%2?"#ff5176":"#ff918d";
      }else{
        for(let j=0;j<10;j++){
          const u=PI*j/5,b=j%2?.5*z:z;
          ctx.lineTo(b*cos(u),b*sin(u));
        }
        ctx.fillStyle=i%2?"#ffdb34":"#fff6c2";
      }
      ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  function shout(label,x,y,age){
    if(age<0||age>1)return;
    const size=max(18,min(width*.066,height*.05,52));
    ctx.save();ctx.translate(max(2.05*size,min(width-size*2.05,x)),max(size*1.27,y-size*(.9+age)));
    ctx.rotate(-.135);ctx.globalAlpha=clamp((1-age)*5);ctx.scale(1+.07*sin(age*PI),1+.07*sin(age*PI));
    ctx.font="900 "+size+"px Story,serif";ctx.textAlign="center";ctx.lineWidth=size*.19;
    ctx.lineJoin="round";ctx.strokeStyle="#49212f";ctx.fillStyle="#fff9dd";ctx.strokeText(label,0,0);ctx.fillText(label,0,0);
    ctx.restore();
  }
  function reset(g,choice){
    dish=choice;
    plates.forEach((p,i)=>p.visible=i<g.plates.length);
    human.plate.visible=true;set.food(0,dish);
    nova.group.visible=g.level>2;vacuum.visible=g.level===4;
    trails.forEach((m,i)=>m.visible=i<g.kinds.length);
  }
  function draw(g,feedback){
    const {state,time:t,age:a,level}=g,serving=state==="serve",spill=state==="spill";
    const aspect=width/height,wide=aspect>1&&height<=510;
    const zoom=serving?ease((a-.21)/1.16):0;
    // On shorter touch screens reserve space for both thumbs, keeping
    // the start rug above the buttons and the bowl below the score.
    const deck=playBottom<height,tiltStart=aspect<.78?1.06:.983;
    const room=max(.4*height,playBottom-min(120,.17*height)-8);
    const playing=max(7.6/aspect,wide?9.41:10.47,deck?9.6*sin(tiltStart)*height/room:0);
    const span=mix(playing,max(2.16/aspect,wide?2.42:2.85),zoom);
    const ty=zoom*(wide?.28:-.12),tx=zoom*(wide?.5:-.26);
    const startZ=wide?-.34:-.12;
    const lift=deck?max(0,(4.6-startZ)*sin(tiltStart)+(.5-(playBottom-8)/height)*playing):0;
    const tz=mix(startZ,-4,zoom),tilt=mix(tiltStart,.5,zoom),angle=zoom*.64;
    const jolt=spill&&!reduced?.081*(1-ease(a*3.7))*sin(72*a):0;
    cam.position.set(tx+14*sin(angle)*cos(tilt)+jolt,ty+14*sin(tilt),tz+14*cos(angle)*cos(tilt));
    cam.lookAt(tx,ty,tz);
    cam.left=-span*aspect*.5;cam.right=-cam.left;cam.top=span*.5-lift*(1-zoom);cam.bottom=cam.top-span;
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    set.update(t);
    const eaten=feedback==="eat"?ease((a-1.68)/2.55):0;
    set.food(serving&&a>.48?1-eaten:0,dish);
    fish.forEach(({body,shadow},i)=>{
      const f=g.fish[i];
      shadow.visible=body.visible=!f.collected&&(!serving||a<.66);
      if(!body.visible)return;
      const phase=t*3.43+i*2;
      body.position.set(f.x,.264+.051*sin(phase),f.z);
      body.rotation.set(-.88,.68*sin(phase*.77),.13*cos(phase),"XYZ");
      shadow.position.set(f.x,.02,f.z);
    });
    const x=g.x,z=g.z;
    const step=g.step?g.step.f:0;
    const away=serving?ease((a-.54)/.59):0;
    human.group.position.set(x+1.91*away,0,z+.56*clamp(-z-3)*clamp(1-abs(x))+away*.23);
    human.group.rotation.y=serving?PI-.92*away:g.yaw;
    human.plate.visible=!(serving&&a>.48);
    human.animate(t,g.step?4.7:0,serving?ease(a*1.95)*(1-away):spill?clamp(a):step,
      serving?"serve":spill?"spill":g.step?"step":"idle");
    human.group.visible=!serving||away<.98;
    here.visible=halo.visible=!serving;
    here.position.set(x,.024,z);halo.position.set(0,.03,-4);
    halo.scale.setScalar(1.32+.13*sin(t*5));
    for(let i=0;i<g.kinds.length;i++){
      const kind=g.kinds[i],h=Supper.path(kind,level,g.clock),trail=trails[i];
      trail.visible=!serving;
      if(!serving){
        for(let j=0;j<12;j++){
          const p=Supper.path(kind,level,g.clock+.098+.055*j);
          marker.scale.setScalar((.066-j*.003)*min(1,.4+.21*h.speed));
          marker.position.set(p.x,.018,p.z);marker.updateMatrix();trail.setMatrixAt(j,marker.matrix);
        }
        trail.instanceMatrix.needsUpdate=true;
      }
      if(kind==="ball"){
        ball.position.set(h.x,.208+abs(sin(t*6))*.054,h.z);
        ball.rotation.set(t*2,0,-h.x*5);ball.visible=!serving||a<.8;
      }else if(kind==="vacuum"){
        vacuum.position.set(h.x,0,h.z);vacuum.rotation.y=h.yaw;brush.rotation.y=t*15;
      }else{
        const cat=kind==="Nova"?nova:eps;
        if(serving&&cat===eps){
          const from=Supper.path(kind,level,g.clock-a);
          const u=ease(a/1.28);
          const munch=feedback==="eat"?ease((a-1.38)/.32)*(1-ease((a-4.02)/.36)):0;
          cat.group.position.set(mix(from.x,-.74+.11*munch,u)-.43*sin(PI*u),0,mix(from.z,-4.19,u));
          const approach=Math.atan2(-.74-from.x,-4.19-from.z);
          cat.group.rotation.y=mix(approach<0?approach+tau:approach,1.31,ease((a-.79)/.46));
          const read=a-1.41;
          if(read<0)cat.animate(t,3.8*(1-ease((a-.97)*3)),0,a>1.26?"idle":"run");
          else if(feedback==="eat"){
            cat.group.rotation.y=1.31-.84*ease((a-4.15)/.62);
            cat.animate(t,0,munch,"eat");
          }
          else if(feedback===0&&read<1.1)cat.animate(t,0,clamp(read),"bury");
          else if(read<feedback*.66)cat.animate(t,0,(read%.66)/.66,"sniff");
          else {
            const turn=read-(feedback?.66*feedback:1.1);
            cat.group.rotation.y=1.31-ease(turn/.42)*.84;
            cat.animate(t,0,clamp(turn),turn<1?"meow":"idle");
          }
        }else{
          cat.group.position.set(h.x,0,h.z);cat.group.rotation.y=h.yaw;
          cat.animate(t,h.speed*g.pace,0,"run");
          if(cat===nova)cat.group.visible=!serving||a<.57;
        }
      }
    }
    renderer.render(scene,cam);
    ctx.clearRect(0,0,width,height);
    if(!serving){
      const [bx,by]=screen(0,.68,-4.26);
      const size=min(21,width/span/aspect*.26);
      ctx.save();ctx.translate(bx,by+size*.23*sin(5*t));ctx.scale(size,size);
      ctx.beginPath();ctx.moveTo(-.74,-.78);ctx.lineTo(0,-.46);ctx.lineTo(.74,-.78);
      ctx.lineTo(.74,-.2);ctx.lineTo(0,.38);ctx.lineTo(-.74,-.2);ctx.closePath();
      ctx.lineJoin="round";ctx.lineWidth=.17;ctx.fillStyle="#ffdc52";ctx.strokeStyle="#582936";ctx.fill();ctx.stroke();ctx.restore();
      if(spill)burst(...screen(x,.83,z),a*1.39);
      else if(g.catch&&t-g.catch.at<.61)shout("+100",...screen(g.catch.x,1.21,g.catch.z),(t-g.catch.at)/.61);
      else if(t>=.67)shout("Miaow!",...screen(eps.group.position.x,.67,eps.group.position.z),((t-.67)%(8-.85*level))/.86);
    }else{
      const pos=screen(-.37,.64,-4.08);
      if(feedback==="eat")burst(...pos,(a-1.46)*.63,true);
      else if(!feedback)shout("Scritch!",...pos,(a-1.52)*.9);
      else for(let i=0;i<feedback;i++)shout("Sniff!",...pos,(a-1.46-i*.66)/.62);
    }
  }
  return {reset,resize,draw};
}
