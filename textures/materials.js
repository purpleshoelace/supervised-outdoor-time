'use strict';
// The same seed gives each strand a permanent root in head coordinates.
function groom(g,head,ball,orange,{level,softness,detail}){
  const random=woolRandom(),{sin,cos}=Math;
  const length=(.16+.37*level)*(.56+.8*softness)*(orange?1:.38);
  if(orange && level>1) for(const s of [-1,1]){
    ball(.078*s,-.032,.021,.045+.007*length,.058,.063,0xffbd6b);
    ball(.058*s,-.062,.022,.05,.038,.056,0xffce87);
  }
  for(let i=0;i<(120+level*170)*detail;i++){
    const a=random()*6.283,x=cos(a),y=sin(a),s=Math.sign(x);
    const reach=(.005+.019*random())*length*(y>.22?.46:1);
    const z=.001+random()*.044;
    const w=.00065+random()*.002;
    const X=x*.116+(y<0&&orange?.005*s:0),Y=y*.101;
    const color=orange?(y<-.21?(i%3?0xffcd84:0xffe2a8):i%3?0xf7a54c:0xffbf62):i%3?0x694639:0x876351;
    g.tri(head(X-w*y,Y+w*x,z),head(X+w*y,Y-w*x,z),
      head(X+x*reach,Y+reach*(y-.64*Math.abs(x)),z-.009),color);
  }
  for(const s of [-1,1]) for(let i=0;i<3+level;i++){
    const y=-.024-.005*i;
    let a=head(.04*s,y,.115);
    for(let j=1;j<=6;j++){
      const u=j/6;
      const b=head(s*(.04+(.126-.003*i)*u),y+(.036-.012*i)*u-.022*u*u,.115+.025*u-.04*u*u);
      g.rod(...a,...b,.0011-.00012*j,0xfff3d2,.001-.00012*j);
      a=b;
    }
  }
}
function earTufts(g,a,b,tip,orange,{level,softness,detail}){
  const rand=woolRandom();
  for(const start of [a,b])for(let i=0;i<32*level*detail;i++){
    const t=rand(),at=start.map((v,k)=>v+(tip[k]-v)*t);
    const h=(.004+rand()*.016)*(.4+softness)*(orange?1:.55);
    const [x,y,z]=at;
    g.tri(at,[x+.0015,y,z+.0005],[x+Math.sign(x)*h*(.62-rand()),y+h,z+rand()*.008],
      orange?0xffdb93:0xc18d70);
  }
}

// Mipmapped fibre samples in model space keep the coat attached as the cat turns.
// Use shorter strokes for the seal point and the fine weave under the blankets.
const realistic={smooth:true,tile:woolTile,surface:`
uniform sampler2D surfaceMap;
uniform float quality,softness,detail;
float fibre(vec2 uv){
  return texture(surfaceMap,uv,softness*.95+.72-detail*1.86).r-.5;
}
vec3 surface(vec3 lit,vec3 N){
  vec3 p=localPoint;
  float q=quality/3., facing=clamp(dot(N,view),0.,1.);
  float rim=pow(1.-facing,2.);
  float sun=max(0.,dot(N,normalize(vec3(-.8,.66,.29))));
  float fine=(.32+.83*detail)*(1.-smoothstep(.001,.006,length(fwidth(p))));
  vec3 honey=vec3(1.,.72,.44);
  float depth=max(0.,dot(center-pos,view));
  #ifdef SCENE
    bool leaf=c.g>c.r*1.04 && c.g>c.b;
    bool wood=c.r>c.g*1.14 && c.g>c.b*1.09;
  #else
    bool leaf=fabric==10.;
    bool wood=fabric==5.;
  #endif
  if(fabric==1.||fabric==2.){
    bool tabby=fabric==1.;
    bool blue=c.b>.89 && c.r<.6;
    bool iris=blue||(c.g>.68 && c.b<.39 && c.r<.66);
    if(iris || c.r<.17){
      vec2 uv=p.xy*42.;
      float r=length(uv);
      float ray=noise(vec2(atan(uv.y,uv.x)*38.,r*4.));
      if(iris){
        vec3 color=blue?vec3(.19,.69,1.):vec3(.66,.82,.25);
        vec3 glow=blue?vec3(.47,1.,1.):vec3(1.,.75,.24);
        vec3 glass=mix(color,glow,.48-.48*uv.y)*(.73+.48*ray-.31*uv.y);
        lit=mix(lit,glass*(1.-.67*smoothstep(.75,1.,r)),.62+.36*q);
      }else lit*=.67;
      float catchlight=1.-smoothstep(.015,.087,length(uv-vec2(.27,-.41)));
      lit+=vec3(.62,.86,1.)*(.24*rim+catchlight*.62+.12*smoothstep(.26,.44,uv.y))*q;
      return lit;
    }
    if(c.b>.8)return mix(lit,vec3(1.,.96,.88),.69);
    bool face=(tabby && abs(c.r-.961)<.002 && p.z>.01)||(!tabby && c.r<.30 && p.z>.023);
    vec2 uv=p.xy+vec2(.13,.23)*p.z;
    float m=noise(uv*62.)-.5;
    // Flow radiates from the nose, then sweeps down past the cheekbones.
    float angle=atan(p.y+.036,p.x);
    float radius=length(p.xy+vec2(0,.036));
    vec2 comb=vec2(uv.x+.18*uv.y+smoothstep(-.09,.09,uv.x)*uv.y*.18,uv.y+p.z*.7);
    if(face)comb=vec2(angle*.106,radius);
    comb.x+=.0028*m+.0013*sin(comb.y*96.);
    vec2 strand=comb*vec2(6.7,tabby?.87:1.67);
    float nap=fibre(strand);
    if(quality>1.)nap+=.61*fibre(strand*1.91+vec2(.4,.08));
    if(quality>2.)nap+=.44*fibre(strand*vec2(2.62,1.31));
    if(face && tabby){
      float v=abs(p.x)+m*.004+nap*.004;
      float band=min(v,abs(v-.023-.17*(.092-p.y)));
      float stripe=(1.-smoothstep(.002,.011,band))*smoothstep(.03,.054,p.y);
      float bar=abs(fract((p.y-.47*v)*49.+m*.21+nap*.14)-.5);
      stripe+=smoothstep(.058,.105,v)*(1.-smoothstep(.08,.43,bar));
      lit*=1.-vec3(.21,.46,.59)*stripe;
      lit+=vec3(.08,.14,.13)*(1.-smoothstep(-.067,.009,p.y));
    }
    if(!tabby&&c.r<.57)lit*=vec3(.68,.69,.75);
    if(!tabby && c.r>.78)lit=mix(lit,vec3(1.,.93,.81),.24);
    float glow=(.095+.41*sun)*rim;
    lit+=honey*glow*(.45+q)*(.6+softness);
    lit+=vec3(.05,.052,.045)*max(0.,N.y)*q;
    lit+=(.26+lit)*(.25+.14*q-.15*softness)*fine*(nap+.12*m);
    lit+=vec3(.10,.068,.052)*q*smoothstep(.54,.97,sun);
  }else if(fabric==3.||fabric==4.||fabric==9.){
    vec2 uv=pos.xy+pos.z*vec2(.73,-.67);
    float weave=fibre(uv*2.4);
    float pile=noise(uv*159.)-.5;
    if(quality>1.)weave+=.58*fibre(uv*5.4);
    if(fabric==9.)weave*=.45;
    if(fabric==4.)lit*=vec3(.88,.65,.69);
    lit*=.94+.15*N.y+(.32+.24*q)*(weave+pile*.37);
    lit+=rim*(.05+.17*softness)*q+sun*vec3(.13,.086,.054);
  }else if(fabric==6.||fabric==7.){
    float v=p.x+.26*p.y+.18*sin(19.*p.z)*p.y;
    float quill=fibre(vec2(v*4.,p.z*.5+p.y*.37));
    if(fabric==7.){
      float barb=sin(277.*(p.y+.36*abs(p.x)+.31*p.z));
      lit+=vec3(.05,.11,.19)*(.67+.33*barb)*(.46+rim)*q;
    }
    lit+=q*(.26*quill+rim*vec3(.15,.17,.24)+sun*.094);
  }else if(wood){
    vec2 grain=vec2(pos.y+pos.z*.31,pos.x+.15*pos.z);
    float warp=noise(grain*vec2(19.,4.));
    float rings=noise(vec2(grain.x*184.+warp*4.,grain.y*8.));
    lit*=.83+.28*rings+.13*warp;
    if(inside>.5 && pos.y<.05){
      float plank=fract(pos.z*4.3);
      lit*=.8+.14*noise(floor(pos.xz*vec2(.42,4.3)))+.12*smoothstep(.002,.022,plank);
      lit*=.62+.38*smoothstep(.0,.45,8.64-pos.x);
    }
  }
  if(leaf || fabric==8.){
    vec2 uv=p.xz+p.y*.47;
    float wet=noise(uv*71.);
    float shine=pow(max(0.,dot(N,normalize(view+vec3(-.54,1.,.23)))),14.);
    float bead=1.-smoothstep(.025,.135,length(fract(uv*43.+noise(floor(uv*43.)))-.5));
    lit*=vec3(.72,.87,.86)*(.87+.22*wet);
    lit+=vec3(.67,.89,1.)*q*(shine*.57+rim*.15+bead*.23*fine);
    if(fabric==10.)lit+=.21*(1.-smoothstep(.0003,.0016,abs(p.x)));
  }
  if(inside>.5){
    lit*=vec3(.95,.95,1.04)*(.85+.2*smoothstep(.47,.92,pos.y));
    lit+=honey*(.024+.11*sun)*q;
    if(c.b>c.r*1.2 && pos.x>9.58)lit=mix(lit,vec3(.48,.67,.78),.74);
    if(fabric==9.)lit*=vec3(.68,.94,.77);
    if(fabric==3. && center.z<2.1)lit*=vec3(.87,.92,1.04);
    lit+=vec3(.16,.072,.018)*q/(.83+dot(pos-vec3(9.1,1.15,.6),pos-vec3(9.1,1.15,.6)));
  }else{
    lit=mix(lit,daylight.z>.5?vec3(.63,.76,.81):vec3(1.,.83,.56),q*.71*smoothstep(.25,2.55,depth));
  }
  if(inside>.5 && fabric==3.){
    float contact=1.-smoothstep(.04,.20,abs(pos.x-8.88));
    lit*=1.-.38*contact*(1.-smoothstep(.54,.6,pos.y));
    if(center.z>2.1)lit*=.59+.41*smoothstep(.08,.29,abs(pos.x-9.02));
    else lit*=.77+.23*smoothstep(.04,.20,abs(pos.z-1.96));
  }
  if(quality>2.){
    lit=lit*(1.14-.15*lit)-.028;
    lit+=vec3(.065,.037,.013)*sun*sun;
    float backlight=pow(1.-facing,3.)*max(0.,dot(N,vec3(-.91,.45,0.)));
    lit+=backlight*(inside>.5?honey:vec3(1.,.84,.68))*.48;
    lit*=mix(vec3(.78,.81,.91),vec3(1.04,1.,.96),smoothstep(-.46,.74,N.y+sun*.41));
    lit*=1.-.16*smoothstep(.22,.68,length(pos-center));
  }
  return quality<1.5?mix(lit,c*.88,.32):lit;
}`};
