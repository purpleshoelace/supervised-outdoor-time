'use strict';
const realistic={smooth:true,tile:woolTile,surface:`
uniform sampler2D surfaceMap;
uniform vec3 contactPoint;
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
  if(fabric==3.||fabric==4.||fabric==9.){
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
  if(fabric==3.||fabric==4.||fabric==5.){
    float weight=shadePatch(pos,contactPoint,vec2(.25,.25));
    lit*=1.-.46*weight*(1.-smoothstep(.04,.14,abs(contactPoint.y-pos.y)));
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
