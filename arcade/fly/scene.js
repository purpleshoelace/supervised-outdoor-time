// The camera stays fixed on the sill. Heights below refer to an 800-unit
// viewport. Game coordinates always go through the same height conversion.
function makeScene(canvas) {
  "use strict";
  const c=canvas.getContext("2d");
  const {cat,fly,star,spark}=makeActors(c);
  const {min,max,cos,sin,PI,abs}=Math, tau=2*PI;
  const clamp=v=>max(0,min(v,1)), mix=(a,b,v)=>a+(b-a)*v;
  const ease=v=>clamp(v)**2*(3-2*clamp(v));
  const ramp=(v,a,b)=>ease((v-a)/(b-a));
  const pulse=(v,a,b,d,e)=>ramp(v,a,b)*(1-ramp(v,d,e));
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let w,portrait,unit,scale;
  const floor=739, top=170, span=490;
  function resize() {
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=min(devicePixelRatio || 1,2,2400/max(width,height));
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    w=800*width/height;
    portrait=w<=800;
    scale=canvas.height/800;
    unit=min(1,max(.67,w/790));
    c.setTransform(scale,0,0,scale,0,0);
    c.lineCap=c.lineJoin="round";
  }
  resize();
  function arc(x,y,r,fill,line,size=3,from=0,to=tau) {
    c.beginPath();c.arc(x,y,r,from,to);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke()}
  }
  function line(d,color,size) {
    c.strokeStyle=color;c.lineWidth=size;c.stroke(d);
  }
  function text(word,x,y,size,angle=0,color="#fff5bd") {
    c.save();c.translate(x,y);c.rotate(angle);
    c.font="900 "+size+"px Story,Georgia,serif";
    c.textAlign="center";c.textBaseline="middle";
    c.lineWidth=size*.18;c.strokeStyle="#472035";c.strokeText(word,0,0);
    c.fillStyle=color;c.fillText(word,0,0);c.restore();
  }
  function shadow(x,k,alpha) {
    c.save();c.translate(x+52*k,floor-6);c.scale(286*k,31*k);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"#65202aaa");g.addColorStop(.65,"#9a363978");g.addColorStop(1,"#982a4100");
    c.globalAlpha=alpha;arc(0,0,1,g);c.restore();
  }
  function breeze(t) {
    if(reduce.matches)return;
    for(let i=0;i<24;i++){
      const x=((i*593+t*(10+i%6))%(w+140))-70;
      const y=100+((i*757)%581)+sin(t*1.24+i*10)*18;
      c.globalAlpha=.37+.28*sin(t*2+i*79);
      if(i%5)arc(x,y,2.6+i%2,"#fffede");
      else spark(x,y,7,"#fffbd2",t*.6);
    }
    c.globalAlpha=1;
  }
  function face(x,k,t) {
    return {x,y:floor-248*k,t,k,body:0,angle:0,dy:4*sin(t*3.8),
      leap:0,lift:0,roll:0,sx:1,sy:1,gx:-1,gy:0,open:1,jaw:0,
      focus:0,rest:0,gulp:0,lick:0};
  }
  function dashed(d,t) {
    c.save();c.setLineDash([10*unit,14*unit]);c.lineDashOffset=-t*23;
    line(d,"#342143ae",6*unit);line(d,"#fff9db",3.4*unit);c.restore();
  }
  function intro(t) {
    const low=portrait;
    const k=low?min(.90,w/506):min(1.4,w/1000);
    const p=face(low?w*.713:w*.79,k,t);
    p.gy=-.34+.13*sin(t*2);p.angle=.22+.035*sin(t*2.4);
    p.lift=.98-.06*sin(2.8*t);
    p.open=1-pulse(t%4.2,3.8,3.87,3.91,4.01);
    const f=low?min(1.35,w/361):min(2.06,w/731);
    const x=p.x-(low?227:235)*k+sin(t*1.6)*8*unit;
    const y=p.y-(low?130:89)*k+sin(t*2.7)*15*unit;
    const trail=new Path2D();
    if(low){
      trail.moveTo(x-135*f,y+89*f);
      trail.bezierCurveTo(x-3*f,y+122*f,x+4*f,y+63*f,x-27*f,y+57*f);
      trail.bezierCurveTo(x-62*f,y+47*f,x-40*f,y+99*f,x-9*f,y+28*f);
    }else{
      trail.moveTo(x-206*f,y+235*f);
      trail.bezierCurveTo(x+44*f,y+184*f,x-81*f,y+98*f,x-112*f,y+131*f);
      trail.bezierCurveTo(x-151*f,y+187*f,x+41*f,y+115*f,x-43*f,y+19*f);
    }
    dashed(trail,t);
    shadow(p.x,k,1);cat(p);
    fly(x,y,f,.12*sin(t*2.2),t,0,0,pulse(t%5,2.1,2.16,2.2,2.29));
    for(const [dx,dy,s] of [[-49,-49,6],[29,-34,10],[40,-11,4],[-37,36,6]])
      spark(x+dx*f,y+dy*f,f*(s+1.3*sin(t*4+s)),"#fffa97",.13);
  }
  // A broken ring follows the fly. The solid one stays exactly where
  // Epsilon will snap. Its outer stroke counts down to contact.
  function reticle(g,x,y) {
    const track=g.phase==="track",f=g.age/g.duration;
    if(!track && g.phase!=="lock")return;
    const alpha=track?ramp(f,.31,.66):1;
    if(!alpha)return;
    const r=g.radius*span;
    c.save();c.globalAlpha=alpha*(track?1:1-ramp(g.duration-g.age,.09,.014));
    if(track){
      c.setLineDash([r*.19,r*.28]);c.lineDashOffset=g.time*42;
      arc(x,y,r,"#ffe7642c","#5b34549c",6*unit);
      arc(x,y,r,null,"#fffccd",3.4*unit);
    }else{
      arc(x,y,r,"#ff304c3d","#77233b",9*unit);
      arc(x,y,r,null,"#ff5057",5.5*unit);
      arc(x,y,r,null,"#fff6a4",5*unit,-PI/2,-PI/2+tau*(1-f));
      for(const s of [-1,1]){
        c.save();c.translate(x+s*r,y);c.scale(s*unit,unit);
        const a=new Path2D("M-13 0L10 -12L10 12Z");
        line(a,"#81273f",4);c.fillStyle="#fffad4";c.fill(a);c.restore();
      }
      if(g.count===0){
        const dx=portrait?x:x+r+77*unit;
        text("Dodge!",dx,portrait?(g.target>.5?y-r-30:y+r+30):y,34*unit,-.07);
      }
    }
    c.restore();
  }
  function air(x,y,f,t) {
    if(reduce.matches || f<=0)return;
    c.save();c.globalAlpha=f;
    for(let i=0;i<7;i++){
      const a=i*2.399+t*.24,d=(i%3*12+64)*(2-f)*unit;
      const u=cos(a),v=sin(a);
      const path=new Path2D();
      path.moveTo(x+u*d,y+v*d);path.lineTo(x+u*(d+21),y+v*(d+21));
      line(path,"#fffdda",6*unit);
    }
    c.restore();
  }
  function confetti(t,x,y) {
    if(t<0||t>2.6||reduce.matches)return;
    c.save();c.globalAlpha=1-ramp(t,1.4,2.5);
    for(let i=0;i<68;i++){
      const a=i*5.8, v=(256+127*sin(i*73));
      const u=x+v*t*cos(a)*1.6, b=y-(240+sin(a)*v)*t+282*t*t;
      c.save();c.translate(u,b);c.rotate(i+4*t);
      c.fillStyle=["#ffd023","#ff496a","#fff7b1","#48ecdf","#9667f9"][i%5];
      c.fillRect(-6,-4,13,8);c.restore();
    }
    c.restore();
  }
  function play(g,t,trail) {
    const a=g.age,phase=g.phase;
    const lost=phase==="lost",won=phase==="won",miss=phase==="miss";
    const snap=phase==="lock", end=miss||won||lost;
    const fx=w*(portrait?.294:.307), fy=top+span*g.y, aim=top+span*g.target;
    const k=min(1.29,w/(portrait?508:990));
    const p=face(w*(portrait?.79:.763),k,t);
    const watch=phase==="track"?g.y:g.target;
    const focus=snap?1:phase==="track"?ramp(a/g.duration,.25,1):0;
    p.angle=.14+.54*(.48-watch);
    p.gy=(watch-.51)*1.63;
    p.open=1-focus*.24;
    p.focus=focus;
    p.dy+=(watch-.5)*86+focus*36;
    p.sx+=.04*focus;p.sy-=.07*focus;
    p.x+=18*focus;
    const jump=snap?ramp(a,g.duration-.285,g.duration):
      end?1-ramp(a,lost?.20:.09,lost?.74:.57):0;
    // Work backwards from the fangs to put the mouth over the locked target.
    const angle=.23+(.5-g.target)*.94;
    const zoom=min(1.38,max(.89,w/865));
    const cx=fx+zoom*(82*cos(angle)+96*sin(angle));
    const cy=aim+zoom*(82*sin(angle)-96*cos(angle));
    if(jump>0){
      p.k=mix(k,zoom,jump);
      p.angle=mix(p.angle,angle,jump);
      p.body=(.68-.72*g.target)*jump;
      p.dy*=1-jump;p.sx=mix(p.sx,1,jump);p.sy=mix(p.sy,1,jump);
      p.x=mix(p.x,cx,jump);p.y=mix(p.y,cy,jump)-sin(PI*jump)*54;
      p.focus=mix(p.focus,.66,jump);p.leap=jump;
      p.jaw=snap?ramp(jump,0,.8):1-ramp(a,lost?.075:.025,lost?.235:.137);
      p.open=mix(p.open,snap?.84:1-pulse(a,.012,.105,.27,.41),jump);
    }
    let x=fx,y=fy,f=unit*1.055,tilt=.24*g.v,crown=0;
    if(lost){
      const chew=pulse(a,.68,.81,.86,.98)+pulse(a,1,1.12,1.19,1.31);
      const swallow=pulse(a,1.32,1.65,1.83,2.12),rest=ramp(a,2.67,3.44);
      const sleep=ramp(a,3.35,3.92);
      p.x=mix(p.x,w*(portrait?.64:.74),ramp(a,.16,.84));
      p.jaw+=chew*.34;
      p.dy-=swallow*63+chew*9;
      p.angle=mix(p.angle,.08+.28*swallow-.29*rest+.03*chew,ramp(a,.28,.66));
      p.open*=1-ramp(a,.61,.75)+.77*pulse(a,1.97,2.21,2.77,3.28);
      p.rest=rest;
      p.gulp=ramp(a,1.48,1.98);
      p.lick=pulse(a,2.16,2.36,2.43,2.61);
      p.dy+=sleep*10*sin(t*2.4);
      f*=1-ramp(a,.035,.18);
      x=mix(fx,cx-zoom*75,ramp(a,0,.2));y=mix(fy,aim,ramp(a,0,.11));
    }
    if(won) {
      // The fly circles his ears, lands on his nose and causes a sneeze.
      const tease=ramp(a,.11,1.08), orbit=ramp(a,1.05,2.12);
      const land=ramp(a,1.91,2.39), hold=pulse(a,2.14,2.34,2.79,2.98);
      const wind=pulse(a,2.61,2.92,2.93,3.07),sneeze=pulse(a,2.92,3.07,3.09,3.26);
      const flop=ramp(a,3.11,3.79),bounce=pulse(a,3.79,3.93,3.95,4.19);
      const dazed=ramp(a,3.5,3.89), triumph=ramp(a,3.65,4.43);
      const baseX=w*(portrait?.58:.66);
      p.x=mix(p.x,baseX,ramp(a,.21,.84));
      p.angle=mix(p.angle,.19+.22*sin(orbit*tau)+.19*wind-.37*sneeze,ramp(a,.23,.8));
      p.dy-=36*wind-42*sneeze;
      p.open*=1-pulse(a,2.76,2.92,3.23,3.48);
      p.gx=-.88*cos(orbit*tau);
      p.gy=mix(p.gy,-.7+1.69*land,tease);
      p.jaw+=.43*wind+.83*sneeze;
      p.sx+=.16*sneeze;p.sy-=.2*sneeze;
      const centerY=floor-248*k;
      x=mix(fx,baseX-cos(orbit*tau)*212*k,tease);
      y=mix(fy,centerY-(166+sin(orbit*tau)*61)*k,tease)-56*sin(PI*tease);
      x=mix(x,baseX-(83*cos(p.angle)+41*sin(p.angle))*k,land);
      y=mix(y,p.y+p.dy+(41*cos(p.angle)-83*sin(p.angle))*k-22*f,land);
      f=mix(f,.83*unit,hold);
      tilt*=1-tease;
      const escape=ramp(a,2.96,3.84);
      x=mix(x,w*(portrait?.48:.72),escape);
      y=mix(y,portrait?345:184,escape)-116*sin(PI*escape);
      // Tumble about the center of mass so the paws and belly turn skyward.
      const spin=flop*PI, pivotX=114*k,pivotY=56*k;
      const small=min(k,portrait?min(.66,w/615):min(1.04,w/1190));
      p.k=mix(k,small,flop);
      p.x=mix(p.x,w*(portrait?.585:.739)-2*pivotX,flop)+pivotX-pivotX*cos(spin)+pivotY*sin(spin);
      p.y=mix(p.y,floor-206*small-2*pivotY,flop)+pivotY-pivotY*cos(spin)-pivotX*sin(spin)-sin(spin)*74-51*bounce;
      // The rump comes down beside his head as the hind legs fold up.
      p.body=spin-.85*dazed;p.angle=mix(p.angle,PI+.11,flop);
      p.roll=dazed;p.lift=.72*flop;
      p.dizzy=flop>.55;
      p.jaw+=.14*dazed;
      p.dy+=dazed*6*sin(t*3);
      f=mix(f,portrait?1.42:2.22,triumph);crown=triumph;
      y+=sin(t*4)*10*triumph;
    }
    shadow(p.x-p.roll*161*p.k,p.k,1-jump*.84);
    cat(p);
    if(won&&a>2.94&&a<3.57) {
      const u=pulse(a,2.94,3.07,3.29,3.57);
      const bx=portrait?w*.49:w*.37,by=portrait?302:327;
      air(bx,by,u,t);
      text("Achoo!",bx,by-u*35,83*unit*u,-.19,"#fff894");
    }
    if(won&&a>3.76) {
      for(let i=0;i<4;i++) {
        const j=a*4+i*PI/2;
        star(p.x+134*p.k*cos(j),p.y-(125-27*sin(j))*p.k,17*p.k,j*.3);
      }
      confetti(a-4.04,x,y);
      for(let i=0;i<6;i++){
        const j=i*tau/6+t*.47;
        spark(x+115*unit*cos(j),y+93*unit*sin(j),crown*(8+4*cos(2*t+i)),"#fffb9b");
      }
    }
    if(lost&&a>1.43&&a<2.13) {
      const d=pulse(a,1.43,1.55,1.95,2.13);
      text("Gulp!",max(p.x-248*k,103*k),p.y-119*k-34*d,55*k*d,-.17);
    }
    if(lost&&a>3.41){
      for(let i=0;i<3;i++) {
        const u=(a-3.41-i*.77)%2.31/2.31;
        if(u<=0)continue;
        c.globalAlpha=sin(u*PI);
        text("Z",p.x-125*k-56*u*k,p.y-138*k-u*97*k,(22+24*u)*k,.22*sin(t*3+i));
      }
      c.globalAlpha=1;
    }
    if(!won&&!lost){
      reticle(g,fx,aim);
      for(let i=0;i<trail.length;i++) {
        const u=(g.time-trail[i].time)/.32;
        if(u>=1)continue;
        c.globalAlpha=(1-u)*.92;
        arc(fx-unit*(20+u*77),top+span*trail[i].y,unit*(6-4*u),"#fff7b8","#431b5855",2);
      }
      c.globalAlpha=1;
    }
    if(end)air(fx,aim,1-ramp(a,.01,.32),t);
    if(miss&&a<.54){
      const v=pulse(a,.02,.12,.32,.54);
      star(fx+(portrait?1:-1)*72*unit,aim-unit*70*a,26*unit*v,-.31+2*a);
    }
    if(f>.001)fly(x,y,f,tilt,t,1-ramp(g.time-g.lastFlap,.03,.19),crown);
  }
  function render(g,t,trail) {
    c.clearRect(0,0,w,800);
    breeze(t);
    if(!g)intro(reduce.matches?1:t);
    else play(g,t,trail);
  }
  return {render,resize};
}
