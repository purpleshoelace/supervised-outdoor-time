// Each ending begins on the actual collision frame. Recompose the shot
// around moving joints, so the fly, scarf and paw stay on the muzzle even
// during squash, rotation and a mid-scene resize.
const FlightFilm=(()=>{
  "use strict";
  const {PI,sin,cos,abs,min,max}=Math, tau=2*PI;
  const clamp=x=>min(1,max(0,x));
  const mix=(x,y,f)=>x+(y-x)*f;
  const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
  const bump=(t,a,b,d,e)=>ramp(t,a,b)*(1-ramp(t,d,e));
  const pop=(t,a,b)=>{
    const u=clamp((t-a)/(b-a))-1;
    return 1+2.7*u*u*u+1.7*u*u;
  };
  const ink="#48263b",cream="#fff6d5";
  const lost={duration:5.94,cues:[[.74,"chomp"],[1.18,"chomp"],[1.79,"gulp"],[3.18,"chomp"]]};
  const won={duration:7.7,cues:[[.84,"flap"],[1.53,"chomp"],[1.91,"flap"],
    [2.36,"flap"],[4.25,"tumble"],[5.47,"flap"],[6.13,"win"]]};
  function headPoint(p,u,v){
    const h=p.dy+51*p.rest, a=p.angle;
    return [p.x+p.k*(u*p.sx*cos(a)-v*p.sy*sin(a)-h*sin(p.body)-14*p.rest*cos(p.body)),
            p.y+p.k*(u*p.sx*sin(a)+v*p.sy*cos(a)+h*cos(p.body)-14*p.rest*sin(p.body))];
  }
  function settle(p,k,x,y,u) {
    p.k=mix(p.k,k,u);p.x=mix(p.x,x,u);p.y=mix(p.y,y,u);
    p.leap*=1-u;p.body*=1-u;
    p.focus*=1-u;
  }
  function wash(s,x,y,color,opacity) {
    if(opacity<=0)return;
    const {c,w}=s;
    const fog=c.createRadialGradient(x,y,0,x,y,max(790,w*.8));
    fog.addColorStop(0,cream);fog.addColorStop(1,color);
    c.save();c.globalAlpha=opacity;c.fillStyle=fog;c.fillRect(0,0,w,800);c.restore();
  }
  function rays(s,x,y,t,alpha,warm=false) {
    if(alpha<=0)return;
    const {c,w}=s;
    c.save();c.translate(x,y);
    const r=max(w,840)*1.32;
    for(let i=0;i<29;i++){
      const a=i*tau/29+(s.reduce?0:t*.14);
      const l=27+43*(1+sin(i*139));
      c.save();c.rotate(a);
      c.beginPath();c.moveTo(l,0);c.lineTo(r,-r*.067);c.lineTo(r,r*.043);c.closePath();
      c.globalAlpha=alpha*(.14+.16*abs(cos(i*277)));
      c.fillStyle=i%2?"#fffdea":warm?"#ff8937":"#ffe648";
      c.fill();c.restore();
    }
    c.restore();
  }
  function puff(s,x,y,t,k,amount=12) {
    if(t<=0||t>=1||s.reduce)return;
    const {c,arc}=s;
    c.save();
    for(let i=0;i<amount;i++){
      const a=2.4*i+.3,d=(52+23*(i%4))*k*t*(2-t);
      const r=(12+5*(i%5))*sin(PI*t)**.5*k;
      c.globalAlpha=.92*(1-t*t);
      arc(x+cos(a)*d,y+sin(a)*d*.47-64*t*t*k,r,"#fff8db","#ffcf89",2*k);
    }
    c.restore();
  }
  function heart(s,x,y,r,a=0){
    const {c,arc}=s;
    c.save();c.translate(x,y);c.rotate(a);c.scale(r/20,r/20);
    const shape=new Path2D("M0 19C-44 -8 -15 -31 0 -12C16 -31 44 -8 0 19Z");
    c.fillStyle="#ff5262";c.fill(shape);s.line(shape,ink,3);
    arc(-11,-9,3.5,cream);c.restore();
  }
  function soundWord(s,word,x,y,k,a,fill){
    if(k<=0)return;
    const {c,text}=s;
    c.save();c.translate(x,y);c.rotate(a);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=-1;i<=1;i++){
        c.save();c.translate(1.84*k,i*.22*k);c.rotate(i*.54);
        const d=new Path2D();
        d.moveTo(0,0);d.lineTo(.49*k,-.08*k);d.lineTo(.49*k,.08*k);d.closePath();
        c.fillStyle="#ffde38";c.fill(d);s.line(d,ink,.043*k);c.restore();
      }
      c.restore();
    }
    text(word,0,0,k,0,fill);c.restore();
  }
  function nap(s,p,t,a) {
    const fade=ramp(a,4.96,5.55);
    if(!fade)return;
    const {c,w,portrait,fly,arc}=s;
    const x=portrait?w*.55:w*.76,y=portrait?356:146;
    const k=min(1,w/459)*fade;
    // He's already dreaming about seconds.
    const [nx,ny]=headPoint(p,-84,39);
    const size=fade*(18+10*sin(3.6*t))*p.k;
    arc(nx-12*p.k-size*.66,ny-.63*size,size,"#cdf9ff88","#fffeee",2.4);
    arc(nx-12*p.k-size,ny-size,size*.19,"#ffffffec");
    for(let i=0;i<2;i++){
      const g=(i+1)/3;
      arc(mix(p.x-39*p.k,x-19,g)+sin(t*2+i)*5,mix(p.y-114*p.k,y+56,g),
        k*(9+4*i),"#fffef2f2","#724047",2*k);
    }
    c.save();c.translate(x,y+4*sin(2*t));c.scale(k,k);
    const bubble=new Path2D("M-91 28C-146 18 -125 -38 -91 -36Q-83 -79 -33 -60Q3 -99 43 -61Q95 -78 97 -34C148 -17 132 39 98 39Q80 77 43 57Q12 87 -23 59Q-81 78 -91 28Z");
    c.fillStyle="#fffcf3f5";c.fill(bubble);s.line(bubble,"#774333",4);
    fly(-20+9*cos(t*3),9*sin(t*3),1.22,-.14,t*.45);
    heart(s,58,-5,17+3*cos(t*6),.22);
    c.restore();
  }
  function snack(s,p,b,a,t) {
    const {c,w,floor,portrait,unit,cat,fly,shadow,air}=s;
    const pulled=ramp(a,0,.18),close=ramp(a,.27,.41);
    const home=ramp(a,.04,.70),back=ramp(a,2.74,3.27);
    const chew1=bump(a,.61,.73,.78,.93),chew2=bump(a,1.06,1.17,1.2,1.37);
    const chomp=chew1+chew2;
    const swallow=bump(a,1.58,1.95,2.07,2.41),gulp=bump(a,1.98,2.16,2.21,2.45);
    const lick=bump(a,2.49,2.66,2.75,2.93);
    const washPaw=bump(a,3.03,3.27,3.82,4.14);
    const wipe=bump(a,3.36,3.61,3.66,4.01);
    const yawn=bump(a,4.01,4.28,4.45,4.72);
    const sleep=ramp(a,4.49,5.18);
    const closeK=min(1.59,w/402),restK=portrait?min(.85,w/492):min(1.14,w/1125);
    const k=mix(closeK,restK,back);
    const x=mix(w*.535,w*(portrait?.566:.715),back);
    const y=mix(max(391,floor-248*closeK),floor-244*restK,back);
    const ajar=1-close;
    settle(p,k,x,y,home);
    p.angle=mix(p.angle,.054-.18*chew1+.13*chew2+.39*swallow+.13*lick-.2*wipe+.21*yawn-.24*sleep,home);
    p.dy=(-17*chomp-66*swallow+18*gulp+11*washPaw-29*yawn+5*sleep*sin(t*3.6));
    p.sx+=.14*bump(a,.32,.41,.42,.61)+.064*chomp;
    p.sy-=.16*bump(a,.32,.4,.44,.66)+.09*chomp;
    p.gy=.98-.67*home-.35*back;p.gx=-.25-.7*washPaw;
    p.rest=sleep;p.wrap=ramp(a,4.42,5.28);
    p.jaw=ajar+.26*chomp+.92*yawn;
    p.chew=(1-ramp(a,1.54,1.77))*sin((a-.29)*7.3)*close;
    p.pupil=.68+.26*ajar;
    p.ears=.19*sin(a*16)*chomp+.23*swallow+.39*yawn;
    p.open=1-bump(a,.26,.36,.45,.59)-bump(a,.66,.80,1.25,1.5)
      -bump(a,1.68,1.89,2.23,2.47)-.67*bump(a,2.53,2.66,2.82,3)
      -.9*bump(a,3.41,3.51,3.81,4.01)-ramp(a,4.02,4.24);
    p.squeeze=gulp>.16;
    p.gulp=ramp(a,1.87,2.38);
    p.lick=lick+.72*bump(a,3.1,3.23,3.26,3.37);
    p.sweep=-1.31+2.29*ramp(a,2.49,2.92);
    p.swat=washPaw;
    p.pawX=-120+100*wipe;p.pawY=132-167*wipe;p.pawA=.39-.85*wipe;
    p.pads=false;
    const burst=bump(a,.012,.12,.32,.72);
    const [mx,my]=headPoint(p,-82,96-20*close);
    wash(s,mx,my,"#ff7830",burst*.8);
    rays(s,mx,my,t,burst,true);
    shadow(p.x,k,back);cat(p);
    if(a<.43){
      const fx=mix(b.x,mx,pulled),fy=mix(b.y,my,pulled);
      const scale=b.f*(1-ramp(a,.25,.409));
      if(scale>.01)fly(fx,fy,scale,b.tilt*(1-pulled)+a*.5,t,1,0,0,{panic:1});
      air(fx,fy,burst,t);
    }
    // The last bit of red scarf vanishes between the two chews.
    if(a>.3&&a<.99){
      const u=bump(a,.3,.38,.72,.99);
      const [sx,sy]=headPoint(p,-106,85);
      c.save();c.translate(sx,sy);c.rotate(p.angle+.13*sin(t*24)-.46);
      c.scale(u*p.k,u*p.k);
      const d=new Path2D("M0 0Q-27 -5 -54 6L-47 -2L-60 -10Q-28 -18 0 -6Z");
      c.fillStyle="#fe3857";c.fill(d);s.line(d,ink,2.6);c.restore();
    }
    const word=(a<1.5?chomp:gulp);
    if(word>.02){
      const bx=portrait?w*.46:w*.24;
      const by=portrait?180:280;
      soundWord(s,a<1.5?"Nom":"Gulp!",bx,by-word*25,word*unit*(a<1.5?56:72),
        chew1>.1?.14:-.21,"#ffeb78");
    }
    for(let i=0;i<3;i++){
      const u=(a-2.62-.14*i)/.86;
      if(u<=0||u>=1)continue;
      heart(s,p.x+(65+33*i)*k,p.y-(74+99*u)*k,unit*(18+6*i)*sin(PI*u),i*.37-.33);
    }
    nap(s,p,t,a);
  }

  // The fly draws two connected loops and ducks behind the ears on the
  // far side. This is also the path that leaves the little glints of light.
  function parade(s,p,b,a) {
    const {w,portrait}=s, k=p.k;
    const first=ramp(a,.04,.88), u=tau*ramp(a,.84,2.47);
    const side=cos(u), depth=sin(u), arc=sin(2*u);
    const land=ramp(a,2.38,2.92), escape=ramp(a,4.22,4.86);
    const [nx,ny]=headPoint(p,-83,24);
    const span=min(209*k,w*.384);
    const baseY=p.y-(portrait?202:151)*k;
    const startX=p.x-span*side,startY=baseY-arc*93*k;
    let x=mix(b.x,startX,first),y=mix(b.y,startY,first)-sin(PI*first)*108;
    x=mix(x,nx,land);
    y=mix(y,ny-19*b.f,land);
    const f=b.f*(1-.28*depth*first)*(1-.1*land);
    const tilt=mix(b.tilt,.32*arc,first)*(1-land);
    return {x:mix(x,w*.14,escape),y:mix(y,-111,escape),f,tilt,land,
      behind:a>1.21&&a<1.53,turn:1-2*bump(a,1.61,1.71,2.30,2.41)};
  }
  function crownShot(s,x,y,k,t,a) {
    const {fly,star,spark,confetti}=s;
    const u=pop(a,6.09,6.55),wave=ramp(a,6.4,6.83);
    for(let i=0;i<7;i++){
      const ang=i*tau/7+t*.66;
      const d=(54+8*sin(i*7.14+t*4))*k;
      spark(x+d*cos(ang),y+d*.82*sin(ang),k*u*(3.3+2*cos(5*t+i)),"#fff9ab",ang);
    }
    const wink=bump((a-6.8)%4.6,.06,.14,.19,.27);
    fly(x,y,k,.06*sin(t*4)-.11,t,.42,u,wink,{proud:wave});
    if(u>0)star(x-12*k,y-45*k,(1-u)*6*k+.02,t*2);
    confetti(a-6.18,x,y);
  }
  function victory(s,p,b,a,t) {
    const {w,floor,portrait,unit,fly,cat,shadow,star,air,reduce}=s;
    const spring=ramp(a,.07,.67),hook=bump(a,1.27,1.56,1.63,2.01);
    const smack=bump(a,1.55,1.66,1.69,1.96),peek=bump(a,1.77,1.94,1.99,2.24);
    const zoom=reduce?0:bump(a,2.28,3.06,3.94,4.42);
    const tickle=bump(a,2.95,3.14,3.51,3.66);
    const first=bump(a,3.46,3.63,3.72,3.92);
    const breath=bump(a,3.79,4.14,4.17,4.30);
    const sneeze=bump(a,4.13,4.29,4.36,4.55);
    const flop=ramp(a,4.34,5.10),bounce=bump(a,5.10,5.26,5.29,5.56);
    const down=ramp(a,4.78,5.16);
    const baseK=min(1.22,w/(portrait?530:865)),big=min(1.84,w/377);
    const k=mix(baseK,big,zoom),baseX=w*(portrait?.535:.57);
    const baseY=mix(floor-248*baseK,max(409,floor-248*big),zoom);
    settle(p,k,baseX,baseY,spring);
    const follow=tau*ramp(a,.84,2.47),land=ramp(a,2.38,2.92);
    p.angle=mix(p.angle,.19*cos(follow)+.11*sin(follow)+.14*smack
      +.10*tickle*sin(a*41)+.18*first+.29*breath-.61*sneeze,spring);
    p.gx=mix(p.gx,-1.13*cos(follow)*(1-land),spring);
    p.gy=mix(p.gy,-.94+1.93*land,spring);
    p.cross=land;p.pupil=.55+.39*land;
    p.open=(1-bump(a,.03,.128,.26,.4))*(1-smack)*(1-.6*peek)*
      (1-.55*first)*(1-bump(a,3.89,4.09,4.44,4.67));
    p.ears=.4*smack+.36*first+.32*breath+.66*sneeze;
    p.squeeze=true;
    p.dy=-42*smack-23*first-69*breath+61*sneeze;
    p.jaw=1-ramp(a,.04,.18)+.21*peek+.25*first+.46*breath+.91*sneeze;
    p.sx+=.19*sneeze-.08*breath;p.sy+=.11*breath-.17*sneeze;
    p.swat=hook;p.pads=a<1.47;
    p.pawX=-124+203*ramp(a,1.36,1.68);p.pawY=-94+83*ramp(a,1.53,1.7);
    p.pawA=.81*sin(a*5.2);
    const originX=p.x,originY=p.y;
    const roll=reduce?down:flop;
    const spin=roll*PI,pivotX=97*k,pivotY=41*k;
    const small=min(k,portrait?min(.64,w/658):min(1.06,w/1220));
    const finalX=w*(portrait?.61:.746);
    p.k=mix(k,small,roll);
    p.x=mix(originX,finalX-2*pivotX,roll)+pivotX-pivotX*cos(spin)+pivotY*sin(spin);
    p.y=mix(originY,floor-224*small-2*pivotY,roll)+pivotY-pivotY*cos(spin)
      -pivotX*sin(spin)-sin(spin)*93-45*bounce;
    p.body=spin-.85*down;p.angle=mix(p.angle,PI+.11+.13*bounce,roll);
    p.roll=down;p.lift=.73*roll;
    p.dizzy=flop>.57;
    p.jaw+=.15*down;
    p.dy+=down*(5*sin(t*3)+27*bump(a,5.03,5.1,5.13,5.22));
    p.sx+=down*.11*bump(a,5.03,5.11,5.16,5.3);
    const hero=ramp(a,5.28,6.22),crown=ramp(a,6.06,6.29);
    const settleOut=ramp(a,6.89,7.67);
    const endX=portrait?w*.486:w*.71,endY=portrait?342:171;
    const x=mix(-86,mix(w*(portrait?.57:.57),endX,settleOut),hero);
    const y=mix(314,mix(portrait?258:205,endY,settleOut),hero)-109*sin(PI*hero)+10*sin(t*4)*hero;
    const f=mix(unit*1.1,mix(portrait?1.94:2.76,portrait?1.42:2.04,settleOut),hero);
    const blast=bump(a,4.17,4.32,4.63,5.18);
    const flash=crown*(1-settleOut);
    wash(s,w*.56,359,"#ff8352",blast*.85);
    rays(s,w*.56,359,t,blast,true);
    wash(s,x,y,"#ffa645",.51*flash);
    rays(s,x,y,t,.98*flash);
    const bug=parade(s,p,b,a);
    const rival=()=>fly(bug.x,bug.y,bug.f,bug.tilt,t,1-bug.land,0,0,{perch:bug.land,turn:bug.turn});
    // Light streaks follow the flight path and fade out before he lands.
    if(!reduce&&a>.35&&a<2.83){
      for(let i=1;i<=15;i++){
        const q=parade(s,p,b,a-i*.023);
        if(q.behind)continue;
        const fade=(1-i/16)*ramp(a,.35,.74)*(1-ramp(a,2.42,2.83));
        if(i%3)s.arc(q.x,q.y,5*fade*unit,"#fffde6");
        else s.spark(q.x,q.y,11*fade*unit,"#ffe95f",t);
      }
    }
    shadow(p.x-164*p.k*down,p.k,(1-p.leap)*(1-sin(spin)*.8));
    if(bug.behind)rival();
    cat(p);
    if(a<4.9&&!bug.behind)rival();
    if(a<.3)air(b.x,b.y,1-ramp(a,0,.3),t);
    puff(s,originX,originY-65*k,(a-1.55)*2.45,.71*k);
    if(a>4.17&&a<5.1){
      const v=pop(a,4.17,4.43)*(1-ramp(a,4.82,5.05));
      const bx=w*(portrait?.51:.306),by=portrait?251:264;
      puff(s,bx,by+71,(a-4.21)*1.54,unit*1.6,21);
      soundWord(s,"Achoo!",bx,by,min(102*unit,w*.174)*v,-.21,"#ffdb45");
    }
    if(a>5.03){
      for(const side of [-1,1])puff(s,finalX+side*126*small,floor,(a-5.04)*1.4,small);
      for(let i=0;i<5;i++){
        const j=(reduce?0:a*4)+i*tau/5;
        star(p.x+152*p.k*cos(j),p.y-(131-29*sin(j))*p.k,17*p.k*down,j*.3);
      }
    }
    if(a>5.32){
      const size=portrait?min(1,w/658):min(1,w/1120);
      const shrink=portrait?settleOut:ramp(a,6.85,7.61);
      const judgeK=portrait?size:size*(1-shrink*.47);
      const judgeX=portrait?w*.31:mix(w*.264,w*.151,shrink);
      if(!portrait||settleOut<1)paintJudge(s.c,judgeX,800+(portrait?364*size*shrink:0),judgeK,a-5.32);
    }
    if(hero>0)crownShot(s,x,y,f,t,a);
  }
  function draw(stage,g,t,pose,bug){
    if(g.phase==="won")victory(stage,pose,bug,g.age,t);
    else snack(stage,pose,bug,g.age,t);
  }
  return {lost,won,draw};
})();
