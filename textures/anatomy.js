'use strict';
// Sculpt in centimetres. Head and body are separate spaces so the coat moves
// with the skull while the lower ruff stays attached to the shoulders.
function buildCat(nova, sleeping) {
  const {sin,cos,PI,hypot,exp,abs,max,min,sqrt}=Math;
  const random=woolRandom(), vertices=[], indices=[], hairs=[];
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  const minus=(a,b)=>a.map((x,i)=>x-b[i]);
  const unit=v=>{const n=hypot(...v)||1;return v.map(x=>x/n)};
  const add=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s);
  const bell=x=>exp(-x*x);
  const pi2=2*PI;
  // Each patch supplies a smooth surface and, where appropriate, a local
  // growth field. Random barycentric roots are permanent across all LODs.
  function patch(kind,cols,rows,point,coat,flip=false) {
    const first=vertices.length/10, stride=cols+1, grid=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)grid.push(point(i/cols,j/rows));
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const k=j*stride+i, p=grid[k];
      const dx=minus(grid[i<cols?k+1:k],grid[i>0?k-1:k]);
      const dy=minus(grid[j<rows?k+stride:k],grid[j>0?k-stride:k]);
      const n=unit(flip?cross(dy,dx):cross(dx,dy));
      const shut=kind===2 ? -face(abs(p[0])/width,.48+.32*(2*i/cols-1)-.45*sin(PI*i/cols)) : 0;
      vertices.push(...p,...n,i/cols,j/rows,kind,shut);
      if(i===cols||j===rows)continue;
      const a=k+first,b=a+stride;
      indices.push(a,a+1,b,b,a+1,b+1);
      if(!coat)continue;
      const du=minus(grid[k+1],p),dv=minus(grid[k+stride],p);
      const count=hypot(...cross(du,dv))*coat.density*0.01;
      for(let h=random();h<count;h++){
        const u=random(),v=random(),root=add(add(p,du,u),dv,v);
        const [flow,length]=coat.grow(root,n);
        if(length<=0)continue;
        const tangent=unit(flow),side=unit(cross(n,tangent));
        const size=length*(.47+.71*random()+.55*random()**9);
        const width=(.021+random()*.031)*(nova ? .8:1);
        const tip=add(add(add(root,tangent,size),n,size*(.24+random()*.38)),side,size*(random()-.5)*.41);
        const seed=random(),uv=[(i+u)/cols,(j+v)/rows];
        for(const sign of [-1,1])hairs.push(...add(root,side,sign*width),...n,...uv,kind,seed+.01);
        hairs.push(...tip,...n,...uv,kind,seed+2);
      }
    }
  }
  // Curves used for whiskers, lid margins, limb contours and the tail.
  function sweep(kind,steps,path,radius,coat,segments=7){
    let normal=[0,1,0];
    const rings=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=path(t);
      const axis=unit(minus(path(min(1,t+.001)),path(max(0,t-.001))));
      if(abs(normal.reduce((s,x,i)=>s+axis[i]*x,0))>.99)normal=[1,0,0];
      const side=unit(cross(axis,normal));
      normal=unit(cross(side,axis));
      rings.push({p,normal,side,r:radius(t)});
    }
    patch(kind,segments,steps,(u,v)=>{
      const {p,normal,side,r}=rings[Math.round(v*steps)];
      return add(add(p,normal,r*cos(pi2*u)),side,r*sin(pi2*u));
    },coat);
  }
  // Interpolate horizontal sections [height, half-width, front, back].
  function section(rows,y){
    let i=0;
    while(i<rows.length-2&&y>rows[i+1][0])i++;
    const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)];
    const t=max(0,min(1,(y-b[0])/(c[0]-b[0])));
    return [1,2,3].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))));
  }
  const skull=[
    [-10.5,.08,9.5,9.4],[-10,2.5,12.1,3],[-8.5,5.6,12.5,-3.8],
    [-6,8.33,12.55,-7.6],[-3,10.2,11.3,-9.8],[0,10.9,10.65,-10.3],
    [3,10.6,10.3,-10.5],[6.5,9,8.4,-8.8],[8.6,6,5.4,-6.7],[9.6,.08,.1,0]
  ];
  const width=nova ? .923:1,depth=nova ? .796:.912;
  function face(x,y){
    const [w,front,back]=section(skull,y),a=abs(x);
    const arch=sqrt(max(0,1-(x/w)**2));
    // The nasal ridge merges into the brow. The whisker beds emerge from
    // this same continuous surface and flatten into a narrow lower jaw.
    const bridge=bell(x/2.4)*bell((y+4)/4.5)*1.56;
    const lip=bell((a-2.3)/2.38)*bell((y+7.35)/1.86)*1.27;
    const socket=bell((a-4.45)/2.53)*bell((y-.42)/1.9);
    const brow=bell((a-4.4)/3.5)*bell((y-2.9-.18*a)/1.53);
    return depth*((front+back+(front-back)*arch)*.5+arch*(bridge+lip-1.02*socket+.87*brow));
  }
  const facialHair={density:500,grow:([x,y,z],n)=>{
    const side=Math.sign(x),a=abs(x);
    const edge=z<6||a>7;
    const length=(edge ? .89 : .28)*(nova ? .59 : 1);
    if(z>6&&abs(a-4.42)<2.3&&abs(y-.5)<1.84)return [n,0];
    return [[.66*side,.67*Math.tanh((y+1)/2)-.45*min(1,a/6),-.45],length];
  }};
  patch(1,108,64,(u,v)=>{
    const y=-10.5+20.1*v,[w,f,b]=section(skull,y),angle=(u-.5)*pi2;
    const x=w*sin(angle);
    return [x*width,y,cos(angle)>0?face(x,y):depth*(f+b+(f-b)*cos(angle))*.5];
  },facialHair);

  // A curved cornea is bounded by two asymmetric lids. The aperture changes
  // in the vertex shader, leaving the bony orbit and the tear ducts in place.
  for(const s of [-1,1]){
    patch(2,44,20,(u,v)=>{
      const a=u*2-1,x=4.46+1.93*a,arch=max(0,1-a*a)**.66;
      const y=.48+.32*a+arch*(v*2.68-1.52-.24*v*a);
      const bulge=1.17*arch*(1-(v*2-1)**2);
      return [s*x*width,y,face(x,y)+.115+bulge];
    },null,s<0);
    // The pinna curls around a shallow bowl and rounds over at the tip.
    const ear=(u,v)=>{
      const a=u*2-1,w=(nova?3.81:3.38)*sqrt(1-v*v*.999)*(.98-.24*v);
      const x=6.6+(nova?3.03:1.83)*v+w*a;
      const y=5.44+(nova?9.9:10.46)*v-1.38*a*(1-v);
      const z=-.1+3.06*(1-v)-2.55*a*(1-v)-1.64*(1-a*a)*sin(PI*v)-2.17*v;
      return [s*x*width,y,z];
    };
    patch(3,26,28,ear,{density:470,grow:()=>[[s*.28,1,.25],nova ? .44:.83]},s<0);
    patch(4,26,28,(u,v)=>{
      const [x,y,z]=ear(u,v);
      return [x,y,z-3.55*sin(PI*u)*(1-v*v)];
    },facialHair,s>0);
    for(let edge of [0,1])sweep(4,24,t=>ear(edge,t),t=>.48-.24*t);
    for(let i=0;i<10;i++){
      const x=2.13+random()*1.55,y=-6.37-i*.175-.67*random(),z=face(x,y);
      const length=(sleeping ? .64:1)*(9.6+random()*5.65), lift=5.4-i*.89+random();
      sweep(6,16,t=>[s*(x*width+t*length),y+lift*t-(4.9+1.05*sin(17*i))*t*t,z+.1+3.6*t-6.1*t*t],
        t=>.042*(1-t*.95),null,4);
    }
    for(let i=0;i<3;i++){
      const x=3.78+i*.7,y=3.52+.21*i;
      sweep(6,10,t=>[s*(x*width+t*(4.3+i)),y+t*6.6-2.2*t*t,face(x,y)-.1+t-3*t*t],t=>.025*(1-.9*t),null,4);
    }
    sweep(7,24,t=>{
      const x=t*2.76,y=-8.45-.26*sin(t*PI)+.18*t;
      return [x*s*width,y,face(x,y)+.035];
    },t=>.082-.069*t);
  }
  // Rose leather with a curled lower margin, nostril folds and philtrum.
  patch(5,32,16,(u,v)=>{
    const a=2*u-1,x=a*(.39+1.53*sin(v*1.93)),y=-7.36+v*1.95+.28*a*a-.52*v*a*a;
    return [x*width,y,face(x,y)+.12+.78*(1-a*a)*sin(PI*v)];
  });
  for(const s of [-1,1])sweep(7,12,t=>{
    const x=.69+t*.98,y=-6.45+.55*t+.1*sin(PI*t);
    return [x*s*width,y,face(x,y)+.86*(1-.28*x*x)+.12];
  },t=>.048+.091*sin(PI*t));
  sweep(7,9,t=>[0,-7.3-1.15*t,face(0,-7.3-1.15*t)+.06],t=>.071-.025*t);

  const coat={density:nova?173:248,grow:([x,y,z],n)=>{
    const ruff=bell((y-25)/8)*bell((z-2)/13);
    const length=nova ? .78:1.79+2.25*ruff;
    return [[x*(.049+.035*ruff),-.93,-.61+1.06*ruff],length*min(1,y*.34)];
  }};
  function trunk(rows){
    patch(10,68,44,(u,v)=>{
      const y=rows[0][0]+v*(rows.at(-1)[0]-rows[0][0]);
      const [w,front,back]=section(rows,y),a=(u-.5)*pi2;
      return [w*sin(a),y,(front+back+(front-back)*cos(a))*.5];
    },coat);
  }
  const legs={density:140,grow:()=>[[0,-1,.18],nova ? .44:.82]};
  function oval(kind,x,y,z,w,h,d,hair){
    patch(kind,30,18,(u,v)=>{
      const a=(v-.5)*3.13;
      return [x+w*sin(u*pi2)*cos(a),y+h*sin(a),z+d*cos(u*pi2)*cos(a)];
    },hair);
  }
  if(sleeping){
    trunk([[.15,6,6,-17],[2,12,11,-22],[7,14,13,-23],[13,13,11,-19],[18,9,7,-14],[20,.1,-3,-3]]);
    oval(10,7.7,8,-8,8.6,8.2,13,coat);
    for(const s of [-1,1])oval(11,3.8*s,2.65,nova?6.7:9.2,3.7,2.42,5.28,legs);
  }else{
    trunk(nova?[[1,5,0,-14],[10,9.2,8,-20],[18,10.4,12,-20],[23,9.95,17,-12],
      [27,8.7,19,-4],[32,5,16,5],[34,.2,11,11]]:
      [[1,6,-4,-19],[5,11,2,-23],[13,12.1,6,-23],[20,11,9,-19],[26,11.94,12.83,-13],[31,10.45,10,-9],[37,.2,3,3]]);
    for(const s of [-1,1]){
      if(!nova)oval(10,s*8,9,-12,6.5,9.5,12,coat);
      sweep(11,24,t=>[s*(4.3+.32*t),22-19.9*t,.7+5.9*t],t=>3.95-1.57*t,legs,24);
      oval(11,s*4.6,2.04,8,2.95,2.11,3.56,legs);
      for(let toe=-1;toe<=1;toe++)
        oval(11,s*4.6+toe*1.59,1.38,10.64-.44*abs(toe),1.26,1.42,1.86,legs);
    }
  }
  const tail=t=>sleeping?
    [(nova?15.65:17)*sin((nova?4.37:3.11)*t),3.01+.54*sin(t*pi2),-4-(nova?17.7:19.4)*cos((nova?4.37:3.11)*t)]:
    [12*sin(2.89*t)+10*t,3.5+.61*sin(t*pi2),-17+29*t];
  sweep(12,48,tail,t=>(nova?2.56:3.21)*sqrt(1-t**28*.998),
    {density:190,grow:()=>[[.32,-.55,.87],nova ? .7:1.36]},20);
  // Interleave roots from all regions so reducing the draw count thins the
  // entire coat uniformly, including the ears and tail.
  for(let i=hairs.length-30;i>0;i-=30){
    const j=Math.floor(random()*(i/30+1))*30;
    for(let k=0;k<30;k++)[hairs[i+k],hairs[j+k]]=[hairs[j+k],hairs[i+k]];
  }
  const base=vertices.length/10;
  if(base>65536)throw Error('Cat exceeds the 16-bit mesh index limit');
  const data=new Float32Array(vertices.length+hairs.length);
  data.set(vertices);
  data.set(hairs,vertices.length);
  return {vertices:data,indices:new Uint16Array(indices),base,hairs:hairs.length/30};
}
