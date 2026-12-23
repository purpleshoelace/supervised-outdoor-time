// All four characters face +Z. One kitchen tile is one world unit.
(() => {
  "use strict";
  const T = THREE;
  const { PI, sin, cos, abs, min, max, sqrt } = Math;
  const tau = 2 * PI, sides = [-1, 1];
  const v = (x=0, y=0, z=0) => new T.Vector3(x, y, z);
  const up = v(0,1,0), sat = x => max(0, min(1, x));
  function ease(x) { x = sat(x); return x*x*(3-2*x); }
  function attach(parent, obj, x=0, y=0, z=0) {
    if (parent) parent.add(obj);
    obj.position.set(x,y,z);
    return obj;
  }
  const joint = (parent,...p) => attach(parent, new T.Group(),...p);
  const ink=0x29192b, gold=0xffc434, ivory=0xfff7df;
  const tabby=0xf99029, stripe=0xa43f23, cream=0xffdfa0, point=0x492d38, biscuit=0xf1d29e;
  const skin=0xf8b589, hair=0x342333, wave=0x513039;

  // Each moving part is a single indexed draw, including the markings.
  const satin = new T.MeshStandardMaterial({vertexColors:true,roughness:.77});
  const cache = new Map();
  function shape(id, build) {
    if (!cache.has(id)) cache.set(id,build());
    return cache.get(id);
  }
  const sphere=n=>shape(n,()=>new T.SphereGeometry(1,n,Math.round(n*.66)));
  function geometry(pos,norm,col,indices) {
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("normal",new T.Float32BufferAttribute(norm,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(col,3));
    geo.setIndex(indices);
    return geo;
  }
  function model(parent, name, draw) {
    const geo=shape(name,()=>{
      const pos=[],norm=[],col=[],indices=[];
      const p=v(), n=v(), color=new T.Color(), q=new T.Quaternion();
      const mat=new T.Matrix4(), normal=new T.Matrix3();
      function stamp(g,paint,at,scale=[1,1,1],turn=[0,0,0]) {
        if (turn.isQuaternion) q.copy(turn);
        else q.setFromEuler(new T.Euler(...turn));
        mat.compose(v(...at),q,v(...scale));
        normal.getNormalMatrix(mat);
        const idx=pos.length/3, data=g.attributes;
        if (typeof paint!=="function") color.set(paint);
        for(let i=0;i<data.position.count;i++) {
          p.fromBufferAttribute(data.position,i);
          if(typeof paint==="function") color.set(paint(p.x,p.y,p.z,i));
          p.applyMatrix4(mat);
          n.fromBufferAttribute(data.normal,i).applyNormalMatrix(normal);
          pos.push(p.x,p.y,p.z); norm.push(n.x,n.y,n.z); col.push(color.r,color.g,color.b);
        }
        for (const i of g.index.array) indices.push(idx+i);
      }
      function ball(c,x,y,z,w,h=w,d=w,turn,detail=10) {
        stamp(sphere(detail),c,[x,y,z],[w,h,d],turn);
      }
      function rod(c,a,b,r,t=r,facets=10) {
        const dir=v(...b).sub(v(...a)), length=dir.length();
        stamp(shape("rod"+[t/r,facets],()=>new T.CylinderGeometry(t/r,1,1,facets)),
          c,a.map((u,i)=>(u+b[i])*.5),[r,length,r],
          new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
      }
      function line(c,points,r,segments=9,facets=5) {
        stamp(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),segments,r,facets),c,[0,0,0]);
      }
      function ring(c,y,r,t,detail=24) {
        stamp(new T.TorusGeometry(r,t,6,detail),c,[0,y,0],[1,1,1],[PI/2,0,0]);
      }
      draw({stamp,ball,rod,line,ring});
      return geometry(pos,norm,col,indices);
    });
    const mesh=attach(parent,new T.Mesh(geo,satin));
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }

  // Keep the feet grounded even when real-time shadows are disabled.
  function shade(parent,w,d,z=0) {
    const material=shape("shade",()=>{
      const c=document.createElement("canvas"); c.width=c.height=64;
      const ctx=c.getContext("2d"), grad=ctx.createRadialGradient(32,32,0,32,32,32);
      for(const [k,a] of [[0,.47],[.43,.28],[.75,.085],[1,0]])grad.addColorStop(k,"rgba(255,255,255,"+a+")");
      ctx.fillStyle=grad; ctx.fillRect(0,0,64,64);
      return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,
        depthWrite:false,color:0x50213a,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    });
    const shadow=attach(parent,new T.Mesh(shape("floor",()=>new T.PlaneGeometry()),material),0,.012,z);
    shadow.rotation.x=-PI/2;
    shadow.scale.set(w,d,1);
    return shadow;
  }

  // Two-link arms and legs, with a preferred bend vector for elbow or knee.
  function limb(root,name,length,top,bottom) {
    const a=model(root,name+" upper",top), b=model(root,name+" lower",bottom);
    const axis=v(),bend=v(),span=v();
    function bone(mesh,from,to) {
      span.subVectors(to,from);
      mesh.position.copy(from);
      mesh.scale.y=span.length()/length;
      mesh.quaternion.setFromUnitVectors(up,span.normalize());
    }
    return function solve(from,to,x,y,z) {
      axis.subVectors(to,from);
      const d=axis.length();
      axis.normalize();
      bend.set(x,y,z);
      bend.addScaledVector(axis,-axis.dot(bend)).normalize();
      bend.multiplyScalar(sqrt(max(0,length*length-d*d*.25)));
      bend.addScaledVector(axis,d*.5).add(from);
      bone(a,from,bend);
      bone(b,bend,to);
    };
  }

  // A flexible, tapered tube. Each ring takes its direction from the last
  // segment, so the hook at the tip always follows the swish at the base.
  function tailRig(root,nova) {
    const count=26, sides=10, points=Array.from({length:count+1},()=>v());
    const col=[],idx=[],color=new T.Color();
    for(let i=0;i<=count;i++) {
      color.set(nova ? point : i>=23 ? cream : i%7<3 ? stripe : tabby);
      for(let j=0;j<sides;j++) {
        col.push(color.r,color.g,color.b);
        const a=i*sides+j, b=i*sides+(j+1)%sides;
        if(i<count)idx.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    const geo=geometry(new Float32Array(col.length),new Float32Array(col.length),col,idx);
    const {position,normal}=geo.attributes;
    for (const attr of [position,normal]) attr.setUsage(T.DynamicDrawUsage);
    const mesh=attach(root,new T.Mesh(geo,satin));
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.frustumCulled=false;
    const tangent=v(),u=v(),w=v(),n=v();
    return function pose(t,pace,fast,swing) {
      points[0].set(0,0,0);
      for(let i=1;i<=count;i++) {
        const k=i/count;
        const rise=.39+.59*(1-fast)+.48*k+(.42+.74*fast)*sin(k*4.66-.91)
          +.23*cos(3.5*t-2.1*k)-.38*fast+.12*fast*sin(pace-3*k);
        const yaw=.76*sin(3.2*t-3*k)+k*k*(1.1+.53*swing);
        points[i].set(sin(yaw)*cos(rise),sin(rise),-cos(yaw)*cos(rise)).multiplyScalar(.57/count).add(points[i-1]);
      }
      u.set(1,0,0);
      for(let i=0;i<=count;i++) {
        const p=points[i], k=i/count;
        const radius=(.059-.019*k)*(i===count?.035:i===count-1?.83:1);
        tangent.subVectors(points[min(count,i+1)],points[max(0,i-1)]).normalize();
        w.crossVectors(tangent,u).normalize();
        u.crossVectors(w,tangent);
        for(let j=0;j<sides;j++) {
          const a=tau*j/sides, index=i*sides+j;
          n.copy(u).multiplyScalar(cos(a)).addScaledVector(w,sin(a));
          normal.setXYZ(index,n.x,n.y,n.z);
          position.setXYZ(index,p.x+radius*n.x,p.y+radius*n.y,p.z+radius*n.z);
        }
      }
      position.needsUpdate=normal.needsUpdate=true;
    };
  }

  function catFace(head,name,nova) {
    const muzzle=nova?0x93615b:0xffebbb;
    const pale=new T.Color(nova?biscuit:tabby), dark=new T.Color(nova?point:stripe), tint=new T.Color();
    function paint(x,y,z) {
      const a=abs(x);
      if(nova) return tint.copy(pale).lerp(dark,ease((z-.23-.27*y-.12*a)*2.6));
      const top=y+.21*z;
      const stripe1=.17-abs(x)*1.2-.33*(.93-top);
      const stripe2=.135-abs(a-.385+.04*z)-.29*(.99-top);
      const cheek=.09-abs(abs(y+.15+.1*z)-.157)-max(0,.97-a)*.39;
      return tint.copy(pale).lerp(dark,sat(16*max(stripe1,stripe2,cheek)));
    }
    model(head,name+" face",({ball,rod,line})=>{
      ball(paint,0,0,0,.244,.192,.197,undefined,60);
      for (const s of sides) {
        ball(muzzle,s*.043,-.066,.18,.066,.053,.041,undefined,14);
        const angle=[0,.52*s,.03*s];
        ball(nova?0x925254:0xff945b,s*.147,-.045,.144,.044,.017,.01,angle);
        for (let j=0;j<3;j++) {
          const h=-.051-.02*j;
          rod(nova?ivory:0x6d3826,[.078*s,h,.209],[(.323-.011*j)*s,h+.061*(1-j),.176-.014*j],.0044,.001,5);
          ball(nova?point:0xb46b41,.069*s+.008*(j%2),h-.006,.219-j*.002,.004);
        }
        line(ink,[[0,-.076,.219],[.014*s,-.086,.222],[.034*s,-.09,.221],[.048*s,-.081,.221]],.0046,6);
      }
      ball(0x9b4546,0,-.05,.219,.031,.022,.015);
      ball(0xf87572,0,-.046,.225,.029,.019,.012);
      ball(0xffc8a1,-.009,-.041,.236,.01,.005,.003);
      rod(ink,[0,-.078,.219],[0,-.06,.219],.0035);
    });
    const ears=sides.map(s=>{
      const ear=model(head,name+" ear "+s,({stamp})=>{
        const g=sphere(21).clone(),p=g.attributes.position;
        for(let i=0;i<p.count;i++) {
          const h=p.getY(i);
          p.setXYZ(i,p.getX(i)*(1-.69*h)+s*.346*h,h,p.getZ(i)*(1-.57*h));
        }
        g.computeVertexNormals();
        stamp(g,(x,y,z)=>z>.64-.51*y && y<.79 && y>-.51?
          y>.06?0xff9b83:0xd36a69:nova?point:0xe87926,[0,.057,0],[.075,.126,.062]);
      });
      ear.position.set(.155*s,.105,0);
      return ear;
    });
    const eyes=model(head,name+" eyes",({ball})=>{
      for (const s of sides) {
        const turn=[0,.39*s,0];
        ball(ink,.098*s,0,.173,.064,.071,.029,turn,16);
        ball(nova?0x61d5ff:0x97cf3a,.1*s,-.002,.178,.057,.063,.028,turn,16);
        ball(0x1b1323,.101*s,.008,.186,.044,.053,.027,turn,16);
        ball(0xffffff,.103*s-.014,.032,.211+.006*s,.016,.017,.011);
        ball(ivory,.105*s+.011,-.014,.211-.004*s,.007);
      }
    });
    eyes.position.y=.018;
    const mouth=model(head,name+" mouth",({ball})=>{
      ball(ink,0,-.028,0,.043,.045,.013);
      ball(0xff687c,0,-.048,.007,.029,.024,.012);
    });
    mouth.position.set(0,-.086,.211);
    return (t,run,open,eat,bury,sniff)=>{
      const blink=sat(abs(t%3.83-2.31)*12);
      eyes.scale.y=max(.063,blink*(1-.76*eat-.54*sniff-.15*bury));
      mouth.visible=open>.04;
      mouth.scale.y=open;
      for(let i=0;i<2;i++) {
        const twitch=max(0,cos(4.9*t+i*1.3))**14;
        ears[i].rotation.set(-.14-.35*run+.14*sniff-.27*twitch,
          -.32*sides[i],-sides[i]*(.08+.18*run+.6*bury+.14*twitch));
      }
    };
  }
  function catLeg(root,spine,name,nova,s,front) {
    const coat=nova?biscuit:tabby, toe=nova?point:cream, length=.145;
    const solve=limb(root,name+(front?" front":" rear"),length,({ball,rod})=>{
      const h=front?.063:.091;
      ball(coat,0,.025,0,h,h+.045,h);
      rod(coat,[0,0,0],[0,length,0],h,.05);
      ball(coat,0,length,0,.052);
    },({rod})=>{
      rod(coat,[0,0,0],[0,.084,0],.05,.043);
      rod(nova?point:stripe,[0,.056,0],[0,.081,0],.046,.044);
      rod(toe,[0,.08,0],[0,length,0],.044,.043);
    });
    const foot=model(root,name+" paw",({ball})=>{
      ball(toe,0,0,.017,.055,.046,.066);
      for(let j=-1;j<=1;j++) ball(toe,.029*j,-.009,.06-.012*abs(j),.024,.033,.038,undefined,7);
    });
    const hip=v(),base=front?.169:-.175;
    return function pose(phase,run,gallop,dig,reach,low) {
      const beat=phase/tau+(front?0:.51)+(s>0?.5-.39*gallop:0);
      const f=beat-Math.floor(beat);
      const contact=.5-.18*gallop, lift=sat((f-contact)/(1-contact));
      const stretch=run*(.105+.066*gallop);
      const stride=stretch*(f<contact ? 1-2*f/contact : -cos(PI*lift));
      const sweep=front&&s>0?dig:0;
      const pawHeight=.046+(.068+.047*gallop)*run*sin(PI*lift)+sweep*max(0,sin(reach))*.099;
      foot.position.set(s*(.105+.023*low+.034*sweep),pawHeight,
        base+(front?.024:0)+stride+(front?.029*low:0)+sweep*(.121-.121*cos(reach)));
      foot.rotation.x=.48*run*sin(tau*lift)-.28*sweep*sin(reach);
      hip.set(s*.104,-.012,base*spine.scale.z).applyQuaternion(spine.quaternion).add(spine.position);
      solve(hip,foot.position,.18*s,0,front?-1:1);
    };
  }

  function makeCat(name) {
    const nova=name==="Nova", group=joint(), root=joint(group);
    group.name=name;
    if(nova) root.scale.setScalar(.954);
    const shadow=shade(root,.57,1.03,.025);
    const spine=joint(root), head=joint(root);
    const pale=new T.Color(nova?biscuit:tabby), deep=new T.Color(nova?0xab7455:stripe), tint=new T.Color();
    function coat(x,y,z) {
      const a=abs(x);
      if (y<-.49) return nova?0xffeac9:cream;
      if (nova) return tint.copy(pale).lerp(deep,.56*max(0,-z-.34)+.2*y);
      const band=abs(((z+2.12+.18*a*a)% .36)-.18);
      return tint.copy(pale).lerp(deep,ease((.108-band-.034*a)*34)*ease((y+.34)*3.3));
    }
    model(spine,name+" back",({ball,stamp})=>{
      // Longitudinal slices follow the tabby's stripes around his flank.
      const pelt=new T.SphereGeometry(1,28,49);
      pelt.rotateX(PI/2);
      const p=pelt.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const h=z-.18*x*x, scale=sqrt(max(0,1-h*h)/max(1e-8,1-z*z));
        p.setXYZ(i,x*scale,y*scale,h);
      }
      pelt.computeVertexNormals();
      stamp(pelt,coat,[0,0,0],[.161,.168,.367]);
      ball(nova?biscuit:tabby,0,.021,.189,.137,.154,.156,undefined,16);
      ball(nova?0xffeac9:cream,0,-.027,.235,.125,.14,.117,undefined,14);
    });
    const tail=joint(spine,0,.041,-.292);
    const waveTail=tailRig(tail,nova), face=catFace(head,name,nova);
    const legs=[];
    for(const side of sides) for(const front of [true,false]) legs.push(catLeg(root,spine,name,nova,side,front));
    let lastTime, pace=nova?1.5:0;

    function animate(t=0,speed=0,phase=0,action="idle") {
      const dt=t-(lastTime??t);
      lastTime=t;
      speed=abs(speed);
      const run=action==="run"?max(.38,sat(speed/1.7)):0;
      const gallop=run*ease((speed-1.08)/1.92);
      const tempo=min(4.25,max(1.28,speed/(.47+.56*gallop)));
      pace+=tau*tempo*max(0,min(dt,.16))*run;
      const clock=t+(nova?1.91:0);
      const eat=action==="eat"?ease(phase*5):0;
      const sniff=action==="sniff"?ease(phase*3.5)*ease((1-phase)*3.5):0;
      const dig=action==="bury"?ease(phase*5):0, sweep=t*15.6;
      const yowl=action==="meow"?ease(phase*5)*ease((1-phase)*4):0;
      const low=eat+sniff, lick=eat*sin(clock*16.3);
      const rhythm=-sin(pace), sway=sin(2*pace);
      const breath=.008*sin(clock*3.5);
      const stride=run*(.014-.009*cos(2*pace))+.024*gallop*(1+rhythm);
      const shuffle=.029*dig*sin(sweep);
      spine.position.set(.012*run*cos(pace)-.033*dig,.286+stride+breath-.047*low,
        -.015+shuffle+.024*low);
      spine.scale.set(1-.036*gallop*rhythm,1+.025*sin(clock*3.5)-.046*rhythm*gallop,1+.088*gallop*cos(pace));
      spine.rotation.set(.136*gallop*cos(pace)+.16*low+.08*dig,-.082*run*cos(pace)-.12*dig,
        .088*run*sin(pace)+.086*dig);
      head.position.set(-.046*dig+.012*run*cos(pace),.448+breath+.69*stride-.069*run-.045*eat-
        .025*sniff+.022*lick+.05*yowl-.027*dig,.301+.05*run+.066*low+.014*sniff*cos(phase*tau)+shuffle);
      head.rotation.set(-.39-.04*sin(clock*2.6)+.09*run+.79*eat+.67*sniff+.41*dig-.39*yowl-.038*lick,
        (.19-.10*run)*sin(clock*2.46)-.17*low-.17*dig,.062*cos(clock*3.1)+.06*run*sway-.16*dig);
      face(clock,run,yowl+.5*max(0,lick),eat,dig,sniff);
      waveTail(clock,pace,gallop,dig);
      for(const leg of legs) leg(pace,run,gallop,dig,sweep,low);
      shadow.scale.x=.57+.046*low-.45*stride;
    }
    animate();
    return {group,animate};
  }

  function portrait(head,name,brian) {
    model(head,name+" face",({ball,rod,line,stamp})=>{
      const frame=brian?0x10233e:ink;
      ball(hair,0,.01,-.061,.211,.218,.186,undefined,20);
      ball(skin,0,-.01,.006,.198,.212,.189,undefined,22);
      ball(skin,0,-.07,.039,.17,.151,.157,undefined,16);
      ball(0xe99072,0,-.053,.193,.032,.032,.032);
      line(0x923738,[[-.061,-.096,.187],[0,-.118,.19],[.061,-.096,.187]],.009);
      rod(frame,[-.046,.021,.207],[.046,.021,.207],.014);
      for(const s of sides) {
        ball(skin,s*.191,-.017,.005,.038,.051,.036);
        ball(hair,s*.17,.063,.048,.036,.103,.044);
        if(!brian)ball(gold,s*.207,-.066,.019,.024);
        rod(frame,[s*.2,.028,.016],[s*.169,.03,.17],.012);
        const turn=[0,s*.32,s*.07];
        ball(frame,s*.094,.012,.176,.102,.08,.031,turn,16);
        ball((x,y)=>brian?(y>.28?0x35689c:0x14345f):(y>.28?0x705065:0x3a2941),s*.097,.012,.186,.088,.067,.028,turn,16);
        rod(brian?0xb8ebff:0xffddde,[s*.096-.025,.009,.215+s*.007],[s*.096+.009,.045,.213-s*.003],.007);
        ball(gold,s*.179,.029,.19,.007);
      }
      if(brian) {
        const piping=0xd5b891;
        stamp(new T.SphereGeometry(1,24,12,0,tau,0,PI/2),ivory,[0,.096,-.018],[.23,.169,.223]);
        ball(piping,0,.097,-.018,.232,.017,.224,undefined,24);
        ball(piping,0,.1,.132,.213,.02,.164,undefined,20);
        ball(ivory,0,.109,.131,.212,.019,.163,undefined,20);
        for(let i=0;i<6;i++) {
          const a=tau*(i+.5)/6;
          line(piping,Array.from({length:8},(_,j)=>{
            const b=j*PI/14;
            return [.23*sin(a)*sin(b),.096+.17*cos(b),-.018+.224*cos(a)*sin(b)];
          }),.0037,10,4);
        }
        ball(piping,0,.266,-.018,.022,.014,.022);
        ball(0xee6c23,0,.176,.178,.046,.044,.011,[-.52,0,0]);
        ball(gold,0,.181,.186,.032,.032,.011,[-.52,0,0]);
      } else {
        ball(hair,0,.141,-.036,.217,.122,.191,undefined,18);
        for(const s of sides)ball(hair,s*.096,.156,.1,.14,.068,.077,[.05,s*.38,-s*.38],16);
        ball(0xe2404b,0,.187,-.174,.149,.105,.115);
        ball(hair,0,.207,-.244,.14,.126,.132,undefined,16);
        for(let i=0;i<8;i++) {
          const a=i*PI/4;
          ball(i%2?wave:hair,.085*sin(a),.22+.08*cos(a),-.264,.073,.067,.08);
        }
      }
    });
  }

  function dish(parent) {
    const plate=joint(parent);
    model(plate,"pink porcelain",({ball,ring,rod})=>{
      rod(0xdf2c63,[0,-.038,0],[0,.008,0],.154,.251,28);
      ball(0xffebdf,0,.009,0,.241,.019,.241,undefined,26);
      ring(0xff5787,.014,.238,.023,28);
      ring(0xffb7b7,.027,.229,.009,28);
      for(let i=0;i<12;i++)ball(ivory,.241*sin(i*PI/6),.036,.241*cos(i*PI/6),.009);
    });
    const food=model(plate,"dinner",({ball})=>{
      ball(0xb55336,0,.044,0,.161,.057,.158,undefined,16);
      for(let i=0;i<28;i++){
        const a=i*2.4,r=.135*sqrt(i/28);
        ball([0xffb77e,0xe77736,0xbb552b,0xffc190][i%4],sin(a)*r,.113-r*.4,cos(a)*r,
          .044,.026,.038,[.44*sin(a),a,.56*cos(a)],7);
      }
    });
    return {plate,food};
  }

  // One draw for the whole spray. Chunks leave the lip of the turning
  // dish together, then each follows its own arc and bounces once.
  function spillRig(group) {
    const count=22, chunks=new T.InstancedMesh(sphere(8),new T.MeshStandardMaterial(),count);
    const piece=new T.Object3D();
    chunks.castShadow=true;
    chunks.frustumCulled=false;
    for(let i=0;i<count;i++) chunks.setColorAt(i,new T.Color([0xea9248,0xbf5127,0xffc477,0x95362b][i%4]));
    group.add(chunks);
    return p=>{
      chunks.visible=p>=.11;
      if(!chunks.visible)return;
      const t=p-.11;
      for(let i=0;i<count;i++) {
        const a=i*2.4, size=.031+.024*sin(a*.76)**2;
        const height=1.15+.053*cos(i), speed=.42+1.48*(1+cos(7*i));
        const flight=(speed+sqrt(speed*speed+25*height))/12.5;
        const arc=min(t,flight), bounce=sat((t-flight)/.172);
        const y=height+speed*arc-6.25*arc*arc+.077*sin(PI*bounce);
        const r=(.097+(.64+.6*sin(i*1.2)**2)*(arc+.077*bounce));
        piece.position.set(.023+r*cos(a),size+y,.589+r*sin(a)+t*.12);
        piece.rotation.set(11*arc,i*1.7,7*arc);
        piece.scale.set(size,size*.81,size*1.28);
        piece.updateMatrix();
        chunks.setMatrixAt(i,piece.matrix);
      }
      chunks.instanceMatrix.needsUpdate=true;
    };
  }

  function makeHuman(name) {
    const brian=name==="Brian", group=joint(), body=joint(group), head=joint(body,0,.594,.001);
    group.name=name;
    shade(group,.77,.64,.022);
    const shirt=brian?0x344444:ivory, trim=brian?0x223033:0xe3c4a1;
    const pants=brian?0x757348:0xad9d9e, cuff=brian?0x515136:0x8d7981, sock=brian?0xce834a:0xbd83c9;
    portrait(head,name,brian);
    model(body,name+" clothes",({ball,rod,line})=>{
      rod(skin,[0,.302,0],[0,.464,0],.095);
      ball(pants,0,.005,0,.19,.103,.139);
      ball(shirt,0,.167,0,.196,.207,.151,undefined,16);
      ball(shirt,0,.256,0,.219,.174,.159,undefined,16);
      ball(trim,0,.374,0,.134,.055,.11);
      ball(trim,0,.042,0,.183,.049,.136);
      const teal=0x158f88, tape=0x13545c;
      ball(teal,0,.126,.115,.175,.224,.072,undefined,16);
      for(const s of sides) {
        line(tape,[[s*.093,.253,.164],[s*.119,.374,.081],[s*.118,.368,-.08],[s*.102,.234,-.142],[s*.06,.124,-.152]],.016);
        line(teal,[[0,.103,-.153],[s*.17,.103,-.089],[s*.188,.103,.051],[s*.114,.102,.153]],.027);
        ball(teal,s*.056,.105,-.172,.062,.033,.027,[0,0,.4*s]);
        line(teal,[[s*.012,.105,-.183],[s*.041,.05,-.175],[s*.069,-.031,-.178]],.017);
      }
      ball(gold,0,.109,-.189,.027);
      ball(ivory,0,.201,.185,.035,.026,.008);
      for(let i=-1;i<=1;i++)ball(ivory,i*.037,.25-i*i*.014,.178,.014,.017,.009);
    });
    const {plate,food}=dish(group), scatter=spillRig(group);
    const legs=sides.map(s=>{
      const solve=limb(group,name+" leg",.215,({rod,ball})=>{
        rod(pants,[0,0,0],[0,.215,0],.096,.073);
        ball(pants,0,.215,0,.073);
      },({rod})=>{
        rod(pants,[0,0,0],[0,.157,0],.073,.067);
        rod(cuff,[0,.145,0],[0,.18,0],.071,.066);
        rod(sock,[0,.174,0],[0,.215,0],.053);
      });
      const foot=model(group,name+" slipper",({ball})=>{
        ball(brian?0x603634:0x6f465d,0,-.054,.043,.071,.025,.136);
        ball(sock,0,-.022,.043,.07,.055,.134);
        ball(0xffebcf,0,-.023,.125,.061,.046,.053);
      });
      const hip=v();
      return (stride,arc,hop,spill)=>{
        hip.set(.1*s,0,0).applyQuaternion(body.quaternion).add(body.position);
        foot.position.set(.106*s,.078+hop+.086*arc*max(0,s*stride)+.12*spill*max(0,s),
          .199*s*stride+.108*s*spill);
        foot.rotation.x=-.22*s*stride-.21*s*spill;
        solve(hip,foot.position,s*.21,0,1);
      };
    });
    const arms=sides.map(s=>{
      const solve=limb(group,name+" arm "+s,.266,({rod,ball})=>{
        ball(shirt,0,0,0,.084);
        rod(shirt,[0,0,0],[0,.266,0],.084,.065);
        ball(shirt,0,.266,0,.065);
      },({rod})=>{
        rod(shirt,[0,0,0],[0,.125,0],.065,.06);
        rod(trim,[0,.114,0],[0,.148,0],.067,.062);
        rod(skin,[0,.139,0],[0,.266,0],.05,.042);
        if(s<0)rod(ink,[0,.208,0],[0,.241,0],.051);
      });
      const hand=model(group,name+" hand "+s,({ball})=>{
        ball(skin,0,0,0,.062,.048,.069);
        for(let i=-1;i<=1;i++) ball(skin,s*(.005+i*.025),-.007,.049,.022,.032,.04);
        ball(skin,-s*.044,.039,.014,.028,.032,.044);
      });
      const shoulder=v(),target=v();
      return (release,cheer)=>{
        shoulder.set(s*.197,.305,0).applyQuaternion(body.quaternion).add(body.position);
        hand.position.set(s*.243,-.027,-.063).applyQuaternion(plate.quaternion).add(plate.position);
        target.set(s*(.57-.07*cheer),.955+.354*cheer,.164);
        hand.position.lerp(target,release);
        hand.rotation.set(-1.23*release,-s*.32,0);
        solve(shoulder,hand.position,s*.55,-1,-.33);
      };
    });
    let side=-1,last=0;
    function animate(t=0,speed=0,phase=0,action="idle") {
      const step=action==="step", p=sat(phase), arc=step?sin(PI*p):0;
      if(step&&last>p)side*=-1;
      last=step?p:1;
      const stride=arc*side;
      const drop=action==="serve"?ease(p/.89):0;
      const spill=action==="spill"?p:0;
      const startle=ease(spill*4.5), shock=sin(PI*spill);
      const cheer=action==="cheer"?1:0;
      const hop=.089*arc+.087*shock+cheer*.153*abs(sin(t*8));
      const bob=.006*sin(t*3.76);
      body.position.set(-.03*stride+.036*shock,.491+hop+bob-.252*drop-.09*startle,-.077*drop-.065*shock);
      body.rotation.set(.026+.066*arc+.86*drop-.57*shock+.24*startle,.081*stride,.073*stride-.34*shock);
      head.rotation.set(-.084+.032*cos(t*3.41)-.376*drop-.28*cheer+.25*startle,
        .138*sin(t*2.21)-.15*stride,.047*sin(t*3.4)-.12*shock);
      const toss=sat(spill/.76);
      plate.position.set(.024*stride+.36*toss,.952+.054*arc+bob-(.563+bob)*drop+
        1.58*toss*(1-toss)-.904*toss*toss,.526-.115*drop+.24*toss);
      plate.rotation.set(.064*arc+tau*toss+.66*drop**4,0,.08*stride+.72*sin(PI*toss));
      food.visible=spill<.11;
      scatter(spill);
      for(const move of legs)move(stride,arc,hop,shock);
      for(const move of arms)move(max(cheer,startle),cheer);
    }
    animate();
    return {group,plate,animate};
  }

  window.SupperCast={makeCat,makeHuman};
})();
