'use strict';
// Use the game's depth buffer, world axes, projection and scissor rectangle.
// Meshes are uploaded once per pose. Eye, head and breathing motion run on GPU.
function catPainter(gl,program,head,attrib,buffer){
  const meshCache=new Map();
  const shader=program(head+`
layout(location=3) in vec2 coord;
layout(location=4) in vec2 part;
uniform vec3 root,rig,look,finish;
out vec2 uv;
out float strand;
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void main(){
  float kind=part.x, hair=part.y, seal=rig.z, nap=look.y;
  vec3 q=pt;
  n=norm;
  uv=coord; fabric=kind; strand=hair;
  localPoint=q;
  float breath=sin(time*2.62+seal)*.32;
  vec3 pivot=mix(vec3(0.,36.7,5.),vec3(0.,31.2,15.),seal);
  pivot=mix(pivot,vec3(-5.,11.78,10.34-seal*3.2),nap);
  if(hair>1.5){
    float wind=.13*sin(time*2.62+q.x*.68+q.z*.6)+.07*sin(time*5.+q.y*.3);
    q+=n*(finish.y-.5)*(.12+step(9.,kind)*.48);
    q.x+=wind*(.13+.65*step(9.,kind));
  }
  if(kind<9.){
    if(kind==2.){
      float a=2.*uv.x-1., arch=pow(max(.0,1.-a*a),.66);
      float pulse=1.-smoothstep(.02,.14,abs(mod(time+seal*1.2,5.9)-4.6));
      float aperture=mix(mix(1.,1.37,look.x),.068,max(nap,pulse));
      float dy=(uv.y*2.68-1.52-.24*uv.y*a)*arch;
      q.y+=dy*(aperture-1.)-.45*(1.-min(aperture,1.))*arch;
      q.z=mix(q.z,-hair+.14,max(nap,pulse));
    }
    if(kind==3.||kind==4.){
      float flick=pow(max(.0,sin(time*2.+sign(q.x))),14.)*.58;
      q.x+=flick*sign(q.x)*smoothstep(7.,16.,q.y);
    }
    float pitch=mix(.108+look.x*.14+.042*sin(time*1.7),-.19-.37*seal,nap);
    float yaw=mix(look.z,.27+.61*seal,nap);
    q.yz=turn(pitch)*q.yz;n.yz=turn(pitch)*n.yz;
    q.xz=turn(yaw)*q.xz;n.xz=turn(yaw)*n.xz;
    q.xy=turn(nap*.22-look.x*.135)*q.xy;n.xy=turn(nap*.22-look.x*.135)*n.xy;
    q+=pivot;
    q.y+=breath*(1.-nap*.7);
  }else{
    float chest=smoothstep(4.,22.,q.y);
    q.y+=breath*chest;
    q.x*=1.+.016*breath*chest;
    if(kind==12.)q.x+=sin(2.*time+uv.y)*pow(uv.y,6.)*(1.-nap)*1.28;
  }
  // Flatten the lowest fibres against the supporting surface.
  q.y=max(.035,q.y);
  q.xz=turn(rig.x)*q.xz;n.xz=turn(rig.x)*n.xz;
  pos=root+q*.01*rig.y;
  c=vec3(1.);
  project();
}`,catSurface);
  return (cat,state,common)=>{
    const {nova,sleeping,p,yaw,size,curious,turn}=cat;
    const key=2*Number(nova)+Number(sleeping);
    if(!meshCache.has(key)){
      const mesh=buildCat(nova,sleeping);
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      buffer(mesh.vertices);
      for(const [loc,length,offset] of [[0,3,0],[1,3,12],[3,2,24],[4,2,32]])
        attrib(loc,length,gl.FLOAT,40,offset);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
      meshCache.set(key,{vao,count:mesh.indices.length,base:mesh.base,hairs:mesh.hairs});
    }
    const mesh=meshCache.get(key);
    common(shader);
    shader.k('surfaceMap',1);
    shader.v('root',p);
    shader.v('rig',[yaw,size,Number(nova)]);
    shader.v('look',[Number(curious),Number(sleeping),turn]);
    shader.v('finish',[state.level,state.softness,state.detail]);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
    const budget=Math.min(1,state.resolution/1.5);
    const density=[0,.11,.47,1][state.level]*(.16+.84*state.detail)*cat.coverage*budget;
    gl.drawArrays(gl.TRIANGLES,mesh.base,3*Math.floor(mesh.hairs*density));
  };
}

const catSurface=`
in vec3 pos,n,localPoint;
in vec2 uv;
in float strand;
flat in float fabric;
out vec4 pixel;
uniform vec3 view,rig,look,finish;
uniform float time,inside;
uniform sampler2D surfaceMap;
float hash(vec2 v){
 vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 v){
 vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float band(float d,float w){return 1.-smoothstep(.14*w,w,abs(d));}
vec3 cornea(vec3 N,float seal,float q){
  float a=2.*uv.x-1.,h=2.*uv.y-1.;
  float y=h*pow(max(.0,1.-a*a),.66);
  vec2 lens=vec2(a*sign(localPoint.x)*1.12,y-.04);
  float r=length(lens),angle=atan(lens.y,lens.x);
  float fibres=noise(vec2(angle*43.,r*4.))*.6+noise(vec2(angle*91.,r*6.))*.4;
  vec3 iris=mix(vec3(.58,.77,.735),vec3(.24,.63,.88),seal);
  iris+=vec3(.081,.06,-.02)*band(r-.43,.33);
  iris*=.87+.42*(fibres-.4)-.16*y;
  iris*=1.-.64*smoothstep(.87,1.07,r);
  float pupil=length(lens/vec2(.216+.159*seal+.391*look.x,.92));
  vec3 eye=mix(vec3(.038,.049,.052),iris,smoothstep(.92,1.06,pupil));
  vec2 sky=lens-vec2(-.26,.42)+.17*N.xy;
  float sheen=1.-smoothstep(.0,.78,length(sky));
  eye+=vec3(.55,.78,.91)*(.29*sheen+.52*band(length(sky),.16));
  eye+=vec3(.75,.92,1.)*band(length(sky-vec2(.21,.04)),.065);
  if(q>1.5)eye+=.15*vec3(.73,.84,1.)*band(sky.y-.13,.094)*band(sky.x,.52);
  if(q>2.5){
    // A broad reflection of the window and the thin, wet lower lid.
    float pane=band(sky.x+.09,.51)*band(sky.y-.2,.42);
    pane*=smoothstep(.017,.04,abs(sky.x+.12));
    eye+=vec3(.29,.45,.51)*pane+.26*band(h+.72,.083)*band(a,.86);
  }
  float edge=max(abs(h+.02),abs(a)*.98);
  eye*=1.-.27*smoothstep(.16,.94,h);
  float blink=1.-smoothstep(.02,.14,abs(mod(time+seal*1.2,5.9)-4.6));
  return mix(eye,vec3(.102,.068,.054),max(smoothstep(.78,.95,edge),max(look.y,blink)));
}
vec3 ginger(vec3 p,float noiseValue){
  float y=p.y;
  float a=abs(p.x)+.113*sin(y*1.39+p.x*.51)+.5*noiseValue+.093*sin(3.6*y+p.x);
  float front=smoothstep(1.,7.,p.z);
  float bridge=band(a,2.9)*band(y+2.,6.);
  float brow=smoothstep(.95,3.8,y-.2*a+.32*cos(a*2.4));
  float bar=band(a-.74-.046*y,.51)+band(a-2.42+.31*sin(.75*y),.65);
  bar+=band(a-4.-.16*y,.66)*.68;
  float cheek=band(y+4.7-.41*(a-4.)+.31*sin(a),.93)+band(y+2.25-.32*(a-5.),.75);
  cheek*=.65*smoothstep(-5.,4.,p.z);
  float stripe=min(1.,brow*bar+cheek*smoothstep(5.,8.6,a));
  vec3 coat=mix(vec3(.865,.567,.327),vec3(.97,.76,.54),bridge+.24);
  coat=mix(coat,vec3(.51,.25,.121),.88*stripe);
  float socket=length(vec2((a-4.55)*.82,y-.5-.18*(a-4.55)));
  float pale=max(front*band(socket-2.12,.89),smoothstep(4.32,8.9,-y)*band(a,6.7));
  pale=max(pale,smoothstep(8.3,9.55,-y));
  coat=mix(coat,vec3(1.,.907,.767),.84*pale);
  coat*=1.-front*.46*band(socket-1.48,.52);
  return coat;
}
void main(){
  vec3 p=localPoint,N=normalize(n);
  float k=fabric,q=finish.x,seal=rig.z;
  float front=max(0.,dot(view,N)),rim=pow(1.-front,2.);
  if(k==2.){pixel=vec4(cornea(N,seal,q),1);return;}
  if(k==6.){
    if(look.y>.5&&uv.y>.66-.28*seal)discard;
    pixel=vec4(vec3(.998,.949,.862)*(.96-.22*seal-.09*uv.y),1);
    return;
  }
  if(k==7.){pixel=vec4(mix(vec3(.38,.177,.12),vec3(.052,.035,.033),seal),1);return;}
  vec2 flow=vec2(p.x+.18*p.z,p.y-.64*p.z);
  if(k==1.)flow=vec2(atan(p.y+5.,p.x)*7.,length(p.xy+vec2(0,5.))-.32*p.z);
  if(k==12.)flow=uv*vec2(15.,38.);
  float curl=noise(flow*.96)-.5;
  flow.x+=.155*curl+.084*sin(flow.y*1.63+flow.x*.71);
  float bias=finish.y+.62-1.89*finish.z;
  vec2 thread=flow*vec2(.065,k==1.?.015:.006);
  float fibre=texture(surfaceMap,thread,bias).r-.5;
  if(q>1.5)fibre+=.54*(texture(surfaceMap,thread*2.04,bias).r-.5);
  if(q>2.5)fibre+=.39*(texture(surfaceMap,thread*vec2(1.41,3.6),bias).r-.5);
  float grain=.29*curl+fibre;
  vec3 albedo;
  if(k==1.){
    albedo=ginger(p,grain);
    float distanceFromMask=length(vec2(p.x*.91,p.y*.86))+.36*grain;
    float mask=smoothstep(5.5,11.4,distanceFromMask+max(0.,5.-p.z)*.46);
    if(seal>.5)albedo=mix(vec3(.182,.126,.122),vec3(.56,.391,.28),mask);
  }else if(k==3.||k==4.){
    albedo=mix(vec3(.91,.626,.375),vec3(.184,.12,.116),seal);
    if(k==3.){
      float inner=sin(uv.x*3.14159)*smoothstep(.0,.38,uv.y);
      albedo=mix(albedo,mix(vec3(1.,.704,.62),vec3(.54,.29,.26),seal),inner);
      albedo+=.14*band(abs(uv.x-.5)-.38,.16);
    }
  }else if(k==5.){
    albedo=mix(vec3(.987,.642,.547),vec3(.113,.067,.073),seal);
    grain*=.11;
  }else{
    float ripple=noise(p.xy*.43)-.5;
    float stripes=band(sin(.72*p.y-.27*abs(p.x)+1.18*ripple+.26*p.z+.72*sin(p.x*.64)),.72);
    stripes*=.49+.44*noise(p.xy*.22);
    if(k==12.)stripes=band(sin(uv.y*25.+ripple*.66),.86);
    albedo=mix(vec3(.882,.555,.258),vec3(.71,.355,.137),stripes);
    float bib=smoothstep(1.3,10.4,p.z)*smoothstep(8.,17.,p.y)*(1.-look.y);
    albedo=mix(albedo,vec3(1.,.866,.668),bib*(.81-.57*stripes));
    if(k==12.)albedo+=vec3(.21,.34,.35)*smoothstep(.86,.96,uv.y);
    if(seal>.5){
      albedo=mix(vec3(.435,.294,.218),vec3(.832,.701,.569),bib);
      if(k==11.||k==12.)albedo=mix(vec3(.166,.112,.105),albedo,smoothstep(6.,19.,p.y));
    }
  }
  vec3 key=normalize(vec3(-.73,.65,.53));
  float diffuse=clamp(.39+.59*dot(key,N),0.,1.);
  float ao;
  if(k>=10.){
    ao=smoothstep(0.,4.2,p.y)*.49+.51;
    if(k==10.)ao*=1.-.32*smoothstep(19.,30.,p.y);
    if(look.y>.5)ao*=1.-.43*band(length(p.xz-vec2(-5.,9.)),11.);
  }else ao=.93+.07*N.y;
  vec3 light=vec3(.61,.596,.635)+vec3(.57,.49,.37)*diffuse;
  if(inside>.5)light=mix(light,vec3(.64,.6,.57)+.54*diffuse,.72);
  float glow=pow(max(0.,dot(N,normalize(vec3(-.85,.52,-.21)))),2.);
  vec3 warm=vec3(1.,.755,.446);
  if(k==1.&&p.z>4.){
    float freckles=noise(p.xy*2.4);
    albedo*=1.-.23*band(p.y+7.4,1.4)*band(abs(p.x)-2.9,1.42)*smoothstep(.64,.91,freckles);
  }
  if(q<1.5){
    albedo=mix(albedo,albedo*vec3(1.17,.91,.87),.84);
    light=vec3(.73,.7,.73)+vec3(.42,.32,.24)*smoothstep(.19,.56,diffuse);
    grain*=.2;
  }
  if(q>2.5)light+=vec3(.18,.125,.075)*diffuse*diffuse-vec3(.089,.061,.018)*(1.-diffuse);
  float nap=(.23+.079*q)*(.3+.7*finish.z)*grain;
  if(strand>0.)nap+=.17*strand-.122;
  vec3 col=albedo*light*ao*(1.+nap);
  col+=warm*rim*(.05+glow*(.16+.124*q))*(1.-.45*seal);
  if(q>2.5)col+=vec3(.082,.119,.148)*rim*(1.-glow);
  if(q>2.5 && k!=5.){
    float sheen=pow(max(0.,dot(N,normalize(view+key))),8.);
    col+=vec3(.168,.144,.116)*sheen*(.3+.7*seal);
    col*=.91+.13*diffuse;
    col+=warm*.11*glow;
  }
  if(k==5.)col+=.17*pow(max(0.,dot(N,normalize(key+view))),14.);
  pixel=vec4(col,1);
}`;
