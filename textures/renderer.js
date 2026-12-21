// Adapted from the public Supervised Outdoor Time build ed6667c.
const skins = [{ id: "original", label: "Original" }];
// Keep wool generation reproducible and independent of the simulation's RNG.
function woolRandom() {
  let seed = 131;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A seamless tangle of fine curved fibres. Mipmaps soften it at a distance.
function woolTile() {
  const tile = document.createElement("canvas");
  const size = 512;
  tile.width = tile.height = size;
  const ctx = tile.getContext("2d");
  const random = woolRandom();
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = "round";
  for (let i = 0; i < 24000; i++) {
    const x = random() * size,
      y = random() * size;
    const angle = random() * 2 * Math.PI;
    const length = 7 + random() * 31;
    const dx = Math.cos(angle) * length,
      dy = Math.sin(angle) * length;
    const curl = random() - 0.5;
    ctx.strokeStyle = random() < 0.5 ? "#ffffff65" : "#00000058";
    ctx.lineWidth = 0.6 + random() * 1.6;
    ctx.beginPath();
    for (const a of [x, x < size / 2 ? x + size : x - size])
      for (const b of [y, y < size / 2 ? y + size : y - size]) {
        ctx.moveTo(a, b);
        ctx.quadraticCurveTo(
          a + dx / 2 - curl * dy,
          b + dy / 2 + curl * dx,
          a + dx,
          b + dy,
        );
      }
    ctx.stroke();
  }
  return tile;
}

// Tufts follow the same animated mesh as the fabric underneath. One shared
// unit sphere supplies even the tiny cheeks, paws and petals with a fuzzy edge.
function woolTufts(mobile) {
  const random = woolRandom();
  return (a, b, c, data) => {
    for (let i = 0; i < (mobile ? 3 : 7); i++) {
      const u = random(),
        v = random() * (1 - u);
      const root = a.map((x, j) => x + u * (b[j] - x) + v * (c[j] - x));
      const radius = Math.hypot(...root);
      const normal = root.map((x) => x / radius);
      const lean = normal.map(() => (random() - 0.5) * 0.13);
      const height = 0.032 + random() * 0.081;
      const tip = root.map((x, j) => x + normal[j] * height + lean[j]);
      const side = root.map((x) => x + (random() - 0.5) * 0.05);
      data.push(...root, ...normal, ...side, ...normal, ...tip, ...normal);
    }
  };
}

skins.push({
  id: "needle-felt",
  label: "Needle Felt",
  tile: woolTile,
  detail: woolTufts,
  surface: `
uniform sampler2D surfaceMap;

// Sample the wool from three sides, so a curved cheek never stretches it
// into parallel lines. Use the local face orientation even during a turn.
float wool(vec3 p, vec3 weight) {
  vec3 threads = vec3(texture(surfaceMap,p.yz).r,
                      texture(surfaceMap,p.zx).r,
                      texture(surfaceMap,p.xy).r);
  return dot(threads,weight) - .5;
}

// Each stitch has a raised centre with a shadow underneath.
float seam(float along, float across) {
  float t = fract(along * 12.);
  vec2 thread = vec2((t - .5) * 2.8, across * 108.);
  float d = length(thread);
  return (1. - smoothstep(.5, 1., d)) * .40
       - (1. - smoothstep(.8, 1.4, d)) * .20;
}
vec3 surface(vec3 lit, vec3 normal) {
  vec3 p = localPoint;
  vec3 face = abs(cross(dFdx(p),dFdy(p)));
  vec3 weight = face / max(1.e-12,face.x+face.y+face.z);
  float relief;
  #ifdef SCENE
    // Moss green felt, honey-coloured fabric and sewn terrace edges.
    if(c.g > c.r*1.05 && c.g > c.b*1.24)
      lit = lit*vec3(.87,.79,.71) + vec3(.039,.032,.033);
    else
      lit = mix(lit, vec3(.94,.71,.49), .11);
    if(normal.y>.9 && abs(p.y-1.62)<.002 && p.z < -4.72) {
      float row = fract((p.z+6.)*3./1.28);
      lit += seam(p.x, min(row, 1.-row)*1.28/3. - .022);
    }
    if(normal.y>.9 && abs(p.y-1.62)<.002)
      lit += seam(p.x, p.z+4.69);
    // A soft shadow just below each cat keeps the paws on the grass.
    if(normal.y>.8) {
      float shadow = max(shadePatch(pos,cat,vec2(.26,.3)),
                         shadePatch(pos,other,vec2(.26,.3)));
      lit *= 1.-.32*shadow;
    }
    p *= 1.75;
    relief = .64;
  #else
    // Diffuse wool catches warm light around the contours.
    float rim = pow(1.-clamp(dot(normal,view),0.,1.), 2.);
    lit = mix(lit, c*vec3(1.,.90,.82), .19);
    lit += vec3(.21,.145,.09)*rim;
    p *= 2.1;
    relief = 1.;
  #endif
  float nap = wool(p,weight);
  float curls = wool(-p*.39,weight);
  float tuft = noise((p.xy+p.z)*10.)-.5;
  vec3 fibre = mix(lit, vec3(.76,.64,.49), .34);
  return lit + fibre*relief*(nap*.67+curls*.42+tuft*.07);
}`,
});

function renderer(canvas, initialSkin) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    depth: true,
    powerPreference: "high-performance",
  });
  if (!gl)
    throw Error(
      "This game needs WebGL 2. Open the study in a current version of Safari, Chrome, Firefox or Edge.",
    );
  const { sin, cos, PI, hypot, min, max, sqrt } = Math,
    sub = (a, b) => a.map((x, i) => x - b[i]),
    cross = ([a, b, c], [d, e, f]) => [
      b * f - c * e,
      c * d - a * f,
      a * e - b * d,
    ],
    unit = (a) => {
      let d = hypot(...a);
      return a.map((v) => v / (d || 1));
    };
  const mul = (a, d) => a.map((v) => v * d);
  let W = 0,
    H = 0,
    cam = { x: 0, y: 1.6, z: -2, span: 7, pitch: 0.91 },
    u = 0,
    Y = 0,
    Z = 0,
    dpr = 1;
  let mobile = matchMedia("(pointer:coarse)").matches,
    shadowSize = mobile ? 1536 : 2048;
  function program(vert, frag) {
    const p = gl.createProgram();
    for (let [type, src] of [
      [gl.VERTEX_SHADER, vert],
      [gl.FRAGMENT_SHADER, frag],
    ]) {
      let s = gl.createShader(type);
      gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    let loc = (k) => gl.getUniformLocation(p, k);
    return {
      p,
      go: () => gl.useProgram(p),
      f: (k, a) => gl.uniform1f(loc(k), a),
      v: (k, a) => gl.uniform3fv(loc(k), a),
      k: (k, a) => gl.uniform1i(loc(k), a),
    };
  }
  const head = `
layout(location=0) in vec3 pt;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 color;
uniform vec3 center,view,right,up,span,offset;
uniform float time,wireDip,wireX,inside,nearPlane,wireSway;
uniform vec3 breeze,wind;
uniform vec3 wireStart,wireEnd;
out vec3 pos,n,c,light,localPoint;
flat out float fabric;
vec3 ls(vec3 b){
 vec3 z=normalize(vec3(-.49,1.,.31)),x=normalize(cross(vec3(0,1,0),z));vec3 a=b-mix(vec3(-3.6,1.6,0.),vec3(4.9,.3,7.),inside);
 return vec3(dot(a,x)/11.6,dot(a,cross(z,x))/11.6,-dot(a,z)/16.);
}
void project(){
 light=ls(pos)*.5+.5;vec3 a=pos-center;
 // The chair uses a perspective lens, with span measured one metre from the eye.
 float depth=-dot(a,view);
 gl_Position=vec4(dot(a,right)*span.x,dot(a,up)*span.y,depth/28.,1);
 if(nearPlane>0.)gl_Position.z=(depth+nearPlane)*2./(28.+nearPlane)-1.;
 if(span.z>0.)gl_Position.zw=vec2(depth*1.004-.1,depth);
}`;
  let vertex =
    head +
    `
uniform vec3 cat,other,fallen[${nav.nextDoor.figTips.length}];
uniform float undergrowth;
float press(vec3 at,float radius){
 vec2 delta=(pos.xz-at.xz)/radius;
 return (1.-smoothstep(.23,1.,dot(delta,delta)))*(1.-smoothstep(.05,.42,abs(at.y-wind.x)));
}
void main(){fabric=0.;pos=pt*.0005+offset;localPoint=pt*.0005;n=norm;c=color;
 // All spans sway between fixed insulators. The lookout's feet follow
 // the damped vertical spring on the lower one.
 if(wireDip!=0. || wireSway!=0.){
   float u=(pos.x-wireStart.x)/(wireEnd.x-wireStart.x);
   float z=mix(wireStart.z,wireEnd.z,u);
   float run=pos.x<wireX ? wireX-wireStart.x : wireEnd.x-wireX;
   float lane=round((z-pos.z)/.39);
   float reach=clamp(abs(pos.x-wireX)/run,0.,1.);
   if(lane==0.)pos.y-=wireDip*(1.-reach);
   float arc=sin(3.14159*(lane==0.?reach:clamp(u,0.,1.)));
   pos.z+=wireSway*arc*sin(2.3*time+lane*1.5+u*3.);
 }
 // Rooted plants move most at their tips. Fig stems and hanging fruit share a bend.
 if(wind.x>0.){
   float h=max(0.,pos.y-wind.x);
   // Cats brush through the tips. Part the stems down to the ground for fallen figs.
   if(undergrowth>0.){
     float paws=max(press(cat,.53),press(other,.53));
     float pressure=0.;
     for(int i=0;i<${nav.nextDoor.figTips.length};i++)pressure=max(pressure,press(fallen[i],.57));
     pos.y-=max(max(0.,h-.20)*.50*paws,h*.94*pressure);
   }
   float ripple=sin(time*3.4-pos.x*1.9-pos.z*1.1);
   pos.x+=h*(wind.y*breeze.x*(.67+.33*ripple)+wind.z*breeze.y);
 }
 project();}`;
  let instanced =
    head +
    `
layout(location=3) in vec3 axisX;
layout(location=4) in vec3 axisY;
layout(location=5) in vec3 axisZ;
layout(location=6) in vec3 base;
layout(location=7) in vec4 paint;
void main(){mat3 m=mat3(axisX,axisY,axisZ);vec3 q=pt;
 if(paint.a>=0.)q.xz*=mix(1.,paint.a,pt.y*.5+.5);
 // Keep the material fixed to each moving part, in metres.
 localPoint=q*vec3(length(axisX),length(axisY),length(axisZ));
 pos=base+m*q;c=paint.rgb;fabric=floor(c.r*.5);c.r-=fabric*2.;
 n=normalize(axisX*norm.x/max(.00000001,dot(axisX,axisX))+axisY*norm.y/max(.00000001,dot(axisY,axisY))+axisZ*norm.z/max(.00000001,dot(axisZ,axisZ)));
 project();}`;
  const fragment = (skin) => `
in vec3 pos,n,c,light,localPoint;
flat in float fabric;
out vec4 pixel;
uniform float time,portrait,ambient,inside,cutaway;
uniform vec3 daylight,foliage;
uniform float mist,shower,damp;
uniform vec3 cat,other,person,sunspot,center,view,breeze;
uniform sampler2D sm;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float shadePatch(vec3 p,vec3 a,vec2 r){vec2 d=(p.xz-a.xz)/r;return (1.-smoothstep(.04,1.,dot(d,d)))*(1.-smoothstep(.03,.38,abs(a.y-p.y)));}
${skin.surface || ""}
void main(){
 // Clear only the line of sight to the cat. Keep the floor and distant scenery.
 if(cutaway>0.){
   vec3 delta=pos-center;
   float front=dot(delta,view);
   if(front>.55 && pos.y>center.y-.22){
     float fade=smoothstep(.42,.92,length(delta-view*front));
     if(fade<1. && hash(floor(gl_FragCoord.xy))>=fade)discard;
   }
 }
 vec3 normal=normalize(n);if(!gl_FrontFacing)normal=-normal;
 vec3 L=normalize(vec3(-.49,1.,.31));
 float d=max(0.,dot(normal,L)),vis=0.;
 if(d>.001){
  float bias=.00039+.00055*(1.-d);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 uv=light.xy+vec2(i,j)/float(textureSize(sm,0).x);
   vis+=step(light.z-bias,texture(sm,uv).x)/9.;
  }
 }
 // daylight holds the sun height factor, golden hour and cloud cover.
 float direct=daylight.x*(1.-daylight.z);
 float afternoon=(1.-portrait)*mix(.52,1.,smoothstep(0.,.95,ambient));
 vec3 tone=c;
 #ifdef SCENE
 if(c.g>c.r*1.05&&c.g>c.b*1.24){
  float lawn=noise(pos.xz*1.25)*.13+noise(pos.xz*13.)*.045;
  tone*=foliage*vec3(.98,1.,1.04)*(.92+lawn);
  tone+=vec3(.016,.03,.014);
 }else if(c.r>c.g*1.14 && c.g>c.b*1.08){
  tone*=.969+noise(vec2(pos.x*1.6+pos.z*44.,pos.z*50.+pos.x*29.+pos.y*2.))*.08;
 }
 float oc=1.;
 if(normal.y>.35){
  float contact=max(max(shadePatch(pos,cat,vec2(.345,.40)),shadePatch(pos,other,vec2(.34,.37))),shadePatch(pos,person,vec2(.385,.355)));
  oc-=.31*contact;
  vec3 shift=vec3(.16,0.,-.095);
  vec2 radius=vec2(.47,.35);
  float catShadow=max(shadePatch(pos,cat+shift,radius),shadePatch(pos,other+shift,radius));
  oc*=1.-.36*afternoon*catShadow*normal.y;
  float corner=min(abs(pos.x+4.),min(abs(pos.x-4.),abs(pos.z+6.)));
  oc*=.78+.22*smoothstep(0.,.37,corner);
 }
 tone*=oc;
 if(portrait>0.){
   float leaves=noise(pos.xz*3.7+vec2(time*.049,0.))*.75+noise(pos.xz*10.2)*.25;
   float shade=smoothstep(.33,.68,leaves)*smoothstep(.25,.8,min(length(pos.xz-cat.xz),length(pos.xz-other.xz)));
   tone*=mix(vec3(1.),vec3(.71,.85,.85),shade);
   if(pos.z< -4.7)tone=mix(tone,tone*vec3(.92,.935,.79),.7);
 }
 #endif
 // Project moving leaf shadows along the sun ray, shared by the yard and actors.
 vec2 leaf=pos.xz-pos.y*L.xz/L.y+vec2(-breeze.z,.073*breeze.x*sin(time*1.2));
 float canopy=smoothstep(.34,.66,.64*noise(leaf*2.7)+.36*noise(leaf*6.2));
 float sunlit=(.35+.65*canopy)*vis*(1.-.64*daylight.z);
 vec3 shade=vec3(.55,.545,.665)+.094*normal.y+vec3(.038,.016,.002)*(1.-normal.y);
 vec3 late=tone*(shade+vec3(.775,.556,.301)*sunlit*(.23+.77*d));
 #ifdef SCENE
 float dapple=.72+.28*canopy;
 if(portrait>0.)dapple=.72+.28*smoothstep(.24,.64,noise(pos.xz*1.45+vec2(time*.028,time*.01)));
 vec3 base=vec3(.57,.55,.60)+.126*normal.y+.045*normal.x;
 vec3 col=tone*(base+vec3(.53,.505,.394)*vis*d*dapple);
 late+=vec3(.96,.64,.35)*.115*smoothstep(.4,3.8,dot(center-pos,view));
 col=mix(col,late,afternoon);
 // The playable sun patch should still stand out under the canopy.
 float spot=shadePatch(pos,sunspot,vec2(1.22,.92))*(1.-.6*portrait);
 col+=vec3(.24,.162,.041)*spot*direct;
 // Wood and stone stay dark and glossy while the rainwater drains.
 if(damp>0. && normal.y>.7){
   float pools=smoothstep(.32,.72,noise(pos.xz*2.2)+.14*noise(pos.xz*17.));
   float sheen=pow(1.-clamp(dot(view,normal),0.,1.),3.);
   col*=1.-damp*(.13+.13*pools);
   col+=damp*pools*(.09+.35*sheen)*vec3(.64,.83,1.);
 }
 #else
 vec3 col=tone*(vec3(.75,.698,.707)+.088*normal.y+vec3(.40,.37,.307)*d*(.55+.45*vis));
 float edge=1.-clamp(dot(view,normal),0.,1.);
 col+=vec3(.12,.086,.046)*edge*edge*edge*max(0.,normal.y);
 late+=vec3(.38,.205,.064)*pow(edge,2.5)*max(0.,dot(normal,normalize(vec3(-.81,.56,.14))));
 late+=tone*vec3(.10,.078,.036)*max(0.,-normal.y);
 col=mix(col,late,afternoon);
 #endif
 if(inside>.5){
   float contact=max(shadePatch(pos,cat,vec2(.37,.37)),shadePatch(pos,other,vec2(.34,.35)));
   float grain=noise(vec2(pos.x*120.,pos.z*4.+pos.x*9.))-.5;
   vec3 sun=vec3(.39,.36,.29)*vis*d*direct;
   col=tone*(vec3(.711,.69,.705)+.105*normal.y+sun);
   if(pos.y<.04 && normal.y>.45) {
     col*=1.+.072*grain-.28*contact;
     float beam=1.-smoothstep(.14,.53,abs(fract((pos.x-.34*pos.z)*.69)-.5));
     col+=vec3(.14,.105,.045)*direct*beam*(1.-smoothstep(.3,4.,pos.z));
   }
 }
 // Sunlight from the kitchen window and warm light from the hob.
 if(inside>1.1 && inside<1.5){
   float key=max(0.,dot(normal,normalize(vec3(-.7,.65,.4))));
   float bounce=max(0.,dot(normal,normalize(vec3(.6,.55,.8))));
   col=c*(vec3(.73,.691,.677)+vec3(.29,.307,.31)*key+vec3(.27,.209,.14)*bounce+.064*normal.y);
   col+=vec3(.043,.026,.013)*max(0.,normal.y);
 }
 // Moonlight and the pool of light beside the bed in Breakfast Club.
 if(inside>1.5){
   vec3 toLamp=vec3(1.32,1.36,-.88)-pos;
   float lamp=(.28+.72*max(0.,dot(normal,normalize(toLamp))))/(.36+dot(toLamp,toLamp));
   vec3 moon=normalize(vec3(-.8,1.,-.42));
   float beam=1.-smoothstep(.60,.77,abs(pos.x+.52*pos.z+.4));
   float bounce=max(0.,dot(normal,moon));
   float rim=pow(1.-abs(clamp(dot(view,normal),-1.,1.)),3.);
   col=c*(vec3(.50,.54,.77)+.08*normal.y+vec3(.18,.28,.38)*bounce*(.4+.6*beam));
   col+=c*vec3(.79,.445,.155)*lamp+vec3(.16,.245,.33)*rim*bounce;
   col+=vec3(.12,.18,.29)*beam*max(normal.y,0.)*.36;
   if(pos.y<cat.y+.02)col*=1.-.48*shadePatch(pos,cat,vec2(.29,.36));
   if(pos.y<.03)col*=.54+.46*smoothstep(.8,1.36,max(abs(pos.x),abs(pos.z)));
   if(c.r>.99 && c.g>.81 && c.b<.58)col+=vec3(.58,.41,.12);
   if(c.r>.87 && c.g<.71 && c.b<.44 && distance(pos,cat)<.85)col+=c*vec3(.33,.18,.03);
 }
 if(portrait<.5 && inside<1.1){
   float night=1.-daylight.x;
   float warmth=daylight.y*(1.-daylight.z);
   if(inside>.5){
     // Reading lamp by the green sectional and a pool of light by the slider.
     float lamps=max(1.-smoothstep(.5,3.,length(pos-vec3(9.,1.1,13.8))),
                     1.-smoothstep(.4,3.,length(pos-vec3(6.2,1.,1.))));
     col*=mix(vec3(1.),vec3(.55,.61,.81)+lamps*vec3(.62,.37,.11),night);
     col+=tone*vec3(.23,.10,.015)*warmth;
   }else{
     // Keep the cat crisp while successive layers of the garden fade.
     float haze=mist*smoothstep(.65,8.,length(center-pos))*(.82-.16*smoothstep(2.,6.,pos.y));
     col=mix(col,vec3(.78,.84,.86),haze);
     col*=mix(vec3(1.),vec3(.82,.92,1.04),daylight.z);
     col*=mix(vec3(1.),vec3(1.19,.97,.79),warmth);
     col*=mix(vec3(1.),vec3(.47,.58,.82),night);
     float porch=1.-smoothstep(.35,3.25,length(pos-vec3(1.25,1.,5.24)));
     col+=tone*vec3(.72,.43,.16)*porch*night;
     col+=vec3(.035,.055,.08)*shower*pow(max(0.,normal.y),6.)*(.2+.8*vis);
   }
 }
 float fog=smoothstep(.95,5.6,dot(center-pos,view))*portrait;
 col=mix(col,vec3(.997,.884,.632),fog*.315);
 col=mix(col,col*vec3(.95,.88,.88)+vec3(.085,.035,.033),ambient);
 ${skin.surface ? "col=surface(col,normal);" : ""}
 pixel=vec4(col+vec3(.019,.018,.015),1.);
}`;
  // Compile and upload each style just once per WebGL context.
  const materials = new Map();
  let active;
  function makeMaterial(skin) {
    const source = fragment(skin);
    const scene = program(vertex, "#define SCENE\n" + source);
    const actor = program(instanced, source);
    const ell = shape("ell", skin.detail?.(mobile), skin.smooth);
    let tile;
    if (skin.tile) {
      const image = skin.tile();
      tile = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tile);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
      for (const shader of [scene, actor]) {
        shader.go();
        shader.k("surfaceMap", 1);
      }
    }
    return { scene, actor, ell, tile };
  }
  function setSkin(skin) {
    if (!materials.has(skin)) materials.set(skin, makeMaterial(skin));
    active = materials.get(skin);
    forms.ell = active.ell;
    if (active.tile) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, active.tile);
      gl.activeTexture(gl.TEXTURE0);
    }
  }
  const shade = program(
    head + "void main(){gl_Position=vec4(ls(pt*.0005),1.);}",
    "void main(){}",
  );
  function attrib(i, n, type, stride, off, norm = false, divisor = 0) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, type, norm, stride, off);
    gl.vertexAttribDivisor(i, divisor);
  }
  function buffer(data, dynamic = false) {
    let b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      data,
      dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW,
    );
    return b;
  }
  const field = gl.createVertexArray();
  gl.bindVertexArray(field);
  let binary = atob(model),
    bytes = new Uint8Array(binary.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
  buffer(bytes);
  binary = null;
  bytes = null;
  attrib(0, 3, gl.SHORT, 12, 0);
  attrib(1, 3, gl.BYTE, 12, 6, true);
  attrib(2, 3, gl.UNSIGNED_BYTE, 12, 9, true);
  // Root height, flexibility, shared fig bend.
  const planting = {
    Neighbor_grass: [nav.nextDoor.top, 0.32, 0],
    Neighbor_clover: [nav.nextDoor.top, 0.11, 0],
    Neighbor_tree: [nav.nextDoor.top, 0.03, 0],
    Neighbor_hedge: [nav.nextDoor.top, 0.026, 0],
    Neighbor_fig: [nav.nextDoor.top, 0, 1],
    Flower_bed: [1.62, 0.055, 0],
    Groundcover: [1.62, 0.15, 0],
    Citrus: [1.62, 0.036, 0],
  };
  const fixed = Object.entries(offsets);
  let shadow = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadow);
  gl.texStorage2D(
    gl.TEXTURE_2D,
    1,
    gl.DEPTH_COMPONENT24,
    shadowSize,
    shadowSize,
  );
  for (let p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    shadow,
    0,
  );
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.enable(gl.DEPTH_TEST);
  gl.viewport(0, 0, shadowSize, shadowSize);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  shade.go();
  for (let [id, [i, n]] of fixed)
    gl.drawArrays(gl.TRIANGLES, i, n);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  function shape(kind, detail, smooth) {
    const data = [],
      vao = gl.createVertexArray(),
      instances = new Float32Array(4096 * 16);
    function tri(a, b, c, s = 0) {
      let v = cross(sub(b, a), sub(c, a));
      if (hypot(...v) < 1e-8) return;
      if (v[0] * a[0] + v[1] * a[1] + v[2] * a[2] < 0) {
        [b, c] = [c, b];
        v = mul(v, -1);
      }
      let m = unit(v);
      if (detail) detail(a, b, c, data);
      for (let p of [a, b, c])
        data.push(...p, ...unit(p.map((q, i) => m[i] * (1 - s) + s * q)));
    }
    function quad(a, b, c, d, s = 0) {
      tri(a, b, c, s);
      tri(a, c, d, s);
    }
    if (kind === "ell") {
      let N = smooth ? 24 : 12,
        M = smooth ? 18 : 9;
      const p = (j, i) => {
        let a = (j / M) * PI - PI / 2,
          b = (i / N) * PI * 2;
        return [cos(a) * cos(b), sin(a), cos(a) * sin(b)];
      };
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++)
          quad(p(j, i), p(j, i + 1), p(j + 1, i + 1), p(j + 1, i), smooth ? 1 : 0.58);
    } else if (kind === "rod") {
      let p = (i, y) => [cos((i * PI) / 5), y, sin((i * PI) / 5)];
      for (let i = 0; i < 10; i++) {
        quad(p(i, 1), p(i, -1), p(i + 1, -1), p(i + 1, 1));
        for (let j of [-1, 1]) tri(p(i, j), p(i + 1, j), [0, j, 0]);
      }
    } else if (kind === "tri") tri([0, 0, 0], [1, 0, 0], [0, 1, 0]);
    else
      for (let i = 0; i < 3; i++)
        for (let s of [-1, 1]) {
          let p = (a, b) =>
            [
              [s, a, b],
              [a, s, b],
              [a, b, s],
            ][i];
          quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1));
        }
    gl.bindVertexArray(vao);
    buffer(new Float32Array(data));
    attrib(0, 3, gl.FLOAT, 24, 0);
    attrib(1, 3, gl.FLOAT, 24, 12);
    let b = buffer(instances, true);
    for (let i = 0; i < 5; i++)
      attrib(3 + i, i === 4 ? 4 : 3, gl.FLOAT, 64, 12 * i, false, 1);
    let count = 0;
    return {
      add(x, y, z, a, m, f, c, k = -1) {
        if (count >= instances.length / 16) throw Error("Scene exceeds the instance budget");
        let t = count++ * 16;
        for (let j = 0; j < 3; j++) {
          instances[t + j] = a[j];
          instances[t + j + 3] = m[j];
          instances[t + j + 6] = f[j];
        }
        instances.set(
          [
            x,
            y,
            z,
            ((c >> 16) & 255) / 255 + 2 * (c >>> 24),
            ((c >> 8) & 255) / 255,
            (c & 255) / 255,
            k,
          ],
          t + 9,
        );
      },
      draw() {
        if (!count) return;
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, count * 16);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, data.length / 6, count);
        count = 0;
      },
    };
  }
  const forms = {
    ell: null,
    box: shape("box"),
    rod: shape("rod"),
    tri: shape("tri"),
  };
  // Toys tumble around all three axes. Other models retain their yaw-only path.
  function brush(p, yaw = 0, size = 1, rotation = null) {
    const ca = cos(yaw),
      sa = sin(yaw),
      spin = rotation ? vector => {
        const { x, y, z, w } = rotation;
        const axis = [x, y, z], t = mul(cross(axis, vector), 2);
        const turn = cross(axis, t);
        return vector.map((v, i) => size * (v + w * t[i] + turn[i]));
      } : ([x, y, z]) => [
        (x * ca + z * sa) * size,
        y * size,
        (z * ca - x * sa) * size,
      ],
      loc = (q) => spin(q).map((v, i) => p[i] + v);
    function object(kind, x, y, z, a, b, c, color, ax = 0, ay = 0, az = 0) {
      let X = cos(ax),
        A = sin(ax),
        Y = cos(ay),
        B = sin(ay),
        Z = cos(az),
        C = sin(az);
      let rot = ([i, j, k]) => {
        let u = j * X - k * A,
          v = k * X + j * A,
          w = i * Y + v * B;
        return spin([w * Z - u * C, u * Z + w * C, v * Y - i * B]);
      };
      forms[kind].add(
        ...loc([x, y, z]),
        rot([a, 0, 0]),
        rot([0, b, 0]),
        rot([0, 0, c]),
        color,
      );
    }
    return {
      ell(...args) {
        object("ell", ...args);
      },
      box(x, y, z, a, b, c, ...args) {
        object("box", x, y, z, a / 2, b / 2, c / 2, ...args);
      },
      rod(x, y, z, X, Y, Z, r, c, R = r) {
        let a = loc([x, y, z]),
          b = loc([X, Y, Z]),
          v = mul(sub(b, a), 0.5);
        if (hypot(...v) < 0.000001) return;
        let m = unit(
            cross(
              v,
              Math.abs(v[1]) > 0.99 * hypot(...v) ? [0, 0, 1] : [0, 1, 0],
            ),
          ),
          n = unit(cross(m, v));
        forms.rod.add(
          a[0] + v[0],
          a[1] + v[1],
          a[2] + v[2],
          mul(m, r * size),
          v,
          mul(n, r * size),
          c,
          R / r,
        );
      },
      tri(a, b, c, color) {
        let x = spin(sub(b, a)),
          y = spin(sub(c, a)),
          d = cross(x, y);
        if (hypot(...d) < 1e-9) return;
        forms.tri.add(...loc(a), x, y, unit(d), color);
      },
    };
  }
  const houseShade=program(
    instanced.replace("project();}", "gl_Position=vec4(ls(pos),1.);}"),
    "void main(){}"
  );
  const floorShadows = [];
  function floorTexture(f){
    if(floorShadows[f])return floorShadows[f];
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
    gl.viewport(0,0,shadowSize,shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    houseShade.go();houseShade.f("inside",1);
    sectional(brush([0,0,0]));
    for(const form of Object.values(forms))form.draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return floorShadows[f]=tex;
  }
  const sky = program(
    `out vec2 uv;void main(){vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=v;gl_Position=vec4(v*2.-1.,.99999,1.);}`,
    `in vec2 uv;out vec4 pixel;uniform float inside;uniform vec3 daylight;void main(){vec3 c=mix(vec3(.947,.889,.738),vec3(.688,.861,.816),smoothstep(.23,1.,uv.y));if(inside>.5)c=mix(vec3(.16,.29,.28),vec3(.34,.50,.44),uv.y*.72+uv.x*.18);c=mix(c,vec3(.98,.59,.36),daylight.y*.55);
    c=mix(c,vec3(.71,.79,.83),daylight.z*.68);
    pixel=vec4(mix(vec3(.09,.14,.28),c,daylight.x),1.);}`,
  );
  let scale = 0,
    sy = 0,
    cy = 0,
    ca = 1,
    sa = 0;
  function frame(camera, state, paint) {
    const indoor = state.house.active;
    cam = camera;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = min(devicePixelRatio || 1, state.resolution, sqrt(2500000 / (W * H)));
    if (
      canvas.width !== Math.round(W * dpr) ||
      canvas.height !== Math.round(H * dpr)
    ) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    scale = H / cam.span;
    sy = sin(cam.pitch);
    cy = cos(cam.pitch);
    ca = cos(cam.angle || 0);
    sa = sin(cam.angle || 0);
    // The cached indoor shadow must cover both sides, even on first entry.
    gl.disable(gl.SCISSOR_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,indoor?floorTexture(state.map?state.house.view:state.house.floor):shadow);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const x0=Math.round(state.start*canvas.width);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0,0,Math.round(state.end*canvas.width)-x0,canvas.height);
    const weather = !state.title && !state.midnight && !cam.perspective && state.sky;
    const light = weather ? [weather.day, weather.gold, weather.clouds] : [1, 0, 0];
    {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      sky.go();
      sky.f("inside", indoor ? 1 : 0);
      sky.v("daylight", light);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const common = (p) => {
      p.go();
      p.v("center", [cam.x, cam.y, cam.z]);
      p.v("view", [sa * cy, sy, ca * cy]);
      p.v("right", [ca, 0, -sa]);
      p.v("up", [-sa * sy, cy, -ca * sy]);
      p.v("span", [(2 * scale) / W, (2 * scale) / H, cam.perspective ? 1 : 0]);
      p.f("nearPlane", cam.nearPlane || 0);
      p.f("cutaway", cam.cutaway ? 1 : 0);
      p.f("time", state.t);
      p.f("quality", state.level);
      p.f("softness", state.softness);
      p.f("detail", state.detail);
      p.f("inside", state.midnight ? 2 : cam.perspective ? 1.25 : indoor ? 1 : 0);
      const air = state.breeze;
      p.v("breeze", air && !(state.house?.active && !indoor)
        ? [air.strength, air.bend, air.drift] : [0.38, 0, state.t * 0.1]);
      p.f("portrait", state.title ? 1 : 0);
      p.f("ambient", weather ? weather.gold * (1 - weather.clouds) : state.warm);
      p.v("daylight", light);
      p.v("foliage", weather ? weather.foliage : [1, 1, 1]);
      p.f("mist", weather ? weather.fog : 0);
      p.f("shower", weather ? weather.rain : 0);
      p.k("sm", 0);
    };
    const { scene, actor } = active;
    function drawActors(){
      paint(brush);
      actor.v("contactPoint",state.model?.p || [-100,-100,-100]);
      for(const form of Object.values(forms))form.draw();
      if(state.model)paintCat(state.model,state,common);
    }
    if (indoor) {
      common(actor);
      const floor = state.map ? state.house.view : state.house.floor;
      for (const [key, c] of [["cat", state.house.p], ["other", state.house.q]])
        actor.v(key, c.floor === floor ? c.spot || c.p : [-100, -100, -100]);
      drawActors();
      return;
    }
    common(scene);
    gl.bindVertexArray(field);
    scene.v("cat", state.cats[0].p);
    scene.v("other", state.cats[1].p);
    scene.v("person", state.human.p);
    scene.v("sunspot", state.sun);
    for (let [id, [i, n]] of fixed) {
      scene.v("wind", planting[id] || [0, 0, 0]);
      gl.drawArrays(gl.TRIANGLES, i, n);
    }
    common(actor);
    drawActors();
  }
  const paintCat=catPainter(gl,program,head,attrib,buffer);
  setSkin(initialSkin);
  return { frame, setSkin };
}
