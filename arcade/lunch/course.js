// Local course coordinates in metres, simplified from SF Street Centerlines and
// Street Nodes. Columns: east, north, height, chainage, outgoing road, crossing.
// The approach to Diamond ignores a jog between two divided-lane endpoints.
window.makeCourse = function() {
  const nodes = [
    [0,0,42.83,0,"Otsego Ave",""],
    [22.56,42.86,42.07,48.43,"Santa Ysabel Ave","Otsego Ave"],
    [78.17,5.18,40.76,115.6,"Capistrano Ave","Santa Ysabel Ave"],
    [70.63,42.76,40.59,153.93,"Capistrano Ave",""],
    [63.75,70.37,40.47,182.38,"Capistrano Ave",""],
    [64.04,86.77,40.4,198.79,"Capistrano Ave",""],
    [71.9,103.33,40.32,217.12,"Capistrano Ave",""],
    [84.88,114.93,40.24,234.53,"Santa Rosa Ave","Capistrano Ave"],
    [197.65,38.1,39.25,370.98,"Cayuga Ave","Santa Rosa Ave"],
    [235.86,126.43,38.67,467.22,"Cayuga Ave",""],
    [290.72,204.87,38.11,562.94,"Cayuga Ave","Cotter St"],
    [339.54,274.68,37.05,648.13,"Cayuga Ave","Theresa St"],
    [385.3,340.11,35.43,727.96,"Cayuga Ave","Tingley St"],
    [403.32,365.41,35.09,759.03,"Cayuga Ave",""],
    [425.67,377.62,34.81,784.49,"Cayuga Ave","Gorham St"],
    [457.8,388.82,34.57,818.52,"Cayuga Ave","Badger St"],
    [530.02,413.99,34.26,895,"Cayuga Ave","Lamartine St"],
    [601.81,439.01,33.94,971.03,"Cayuga Ave","Danton St"],
    [674.76,464.44,33.68,1048.28,"Lyell St","Cayuga Ave"],
    [648.98,535.7,34.7,1124.06,"Lyell St","Still St"],
    [638.31,593.72,39.41,1183.06,"Lyell St",""],
    [632.79,623.72,41.85,1213.56,"Lyell St",""],
    [626.78,647.35,43.79,1237.94,"Lyell St",""],
    [610.67,678.5,46.59,1273.01,"Bosworth St","Lyell St"],
    [587.56,696.02,47.19,1302.01,"Bosworth St",""],
    [581.42,700.67,47.35,1309.71,"Bosworth St",""],
    [548.95,715.33,48.08,1345.34,"Bosworth St",""],
    [535.38,719.87,48.38,1359.64,"Bosworth St","Arlington St"],
    [515.38,734.07,49.85,1384.18,"Bosworth St",""],
    [486.66,740.65,51.62,1413.64,"Bosworth St",""],
    [432.21,746.45,55.02,1469.99,"Diamond St","Bosworth St"],
    [440.55,784.12,54.02,1508.57,"Diamond St","Kern St"],
    [449.61,825.17,53.45,1550.61,"Diamond St","Wilder St"],
    [455.61,852.72,53.91,1578.8,"Diamond St","Chenery St"],
    [458.3,862.1,54.45,1588.56,"Diamond St",""]
  ];
  const end=nodes.at(-1)[3], V=THREE.Vector3;
  const point=p=>new V(p[0],p[2]-nodes[0][2],-p[1]);
  const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
  const mix=(a,b,t)=>a+(b-a)*t;
  // Ease a corner into a circular riding line while keeping intersection stations.
  const arcs=[];
  for(let i=1;i<nodes.length-1;i++) {
    const a=nodes[i-1], b=nodes[i], c=nodes[i+1], v=point(b);
    const u=point(a).sub(v).setY(0),w=point(c).sub(v).setY(0);
    const incoming=u.length(),outgoing=w.length();
    u.normalize();w.normalize();
    const angle=Math.acos(clamp(-u.dot(w),-1,1));
    if(angle<.06)continue;
    const tan=Math.tan(angle/2);
    const cut=Math.min(incoming*.46,outgoing*(i===2?.81:.46),Math.min(32,Math.max(10,tan*19)));
    const center=v.clone().addScaledVector(u.clone().add(w).normalize(),cut/Math.sin(angle/2));
    const start=v.clone().addScaledVector(u,cut).sub(center);
    const sign=Math.sign(u.z*w.x-u.x*w.z);
    // The mapped distance includes lane offsets that were simplified out of
    // the centerline. Convert the tangent lengths back to mapped distances.
    arcs.push({s:b[3],before:cut*(b[3]-a[3])/incoming,after:cut*(c[3]-b[3])/outgoing,
      center,start,angle:-sign*angle});
  }
  const up=new V(0,1,0);
  function raw(s) {
    let i=1;
    while(i<nodes.length-1 && s>nodes[i][3])i++;
    const a=nodes[i-1], b=nodes[i], p=point(a).lerp(point(b),(s-a[3])/(b[3]-a[3]));
    for(const arc of arcs){
      const t=(s-arc.s)/(s<arc.s?arc.before:arc.after);
      if(Math.abs(t)>1)continue;
      const r=arc.start.clone().applyAxisAngle(up,arc.angle*(t+1)/2).add(arc.center);
      p.x=r.x;p.z=r.z;break;
    }
    return p;
  }
  const samples=[];
  for(let i=-140;i<=end+140;i++)samples.push(raw(i));
  // Smooth grade changes separately so wheels stay on the pavement.
  const curve=[];
  for(let i=-100;i<=end+100;i++){
    const p=samples[i+140].clone();
    p.y=0;
    for(let j=-12;j<=12;j++)p.y+=samples[i+j+140].y*(13-Math.abs(j))/169;
    curve.push(p);
  }
  function pos(s) {
    s=clamp(s,-99,end+98);
    const i=Math.floor(s);
    return curve[i+100].clone().lerp(curve[i+101],s-i);
  }
  function at(s,x=0,h=0) {
    const p=pos(s), d=pos(s+1).sub(pos(s-1)).normalize();
    const side=d.clone().cross(up).normalize();
    p.addScaledVector(side,x);p.y+=h;
    return {p,d,side,yaw:Math.atan2(-d.x,-d.z),slope:Math.asin(d.y)};
  }
  // Curvature in radians per metre, positive on right turns.
  function bend(s,w=5) {
    const a=pos(s).sub(pos(s-w)),b=pos(s+w).sub(pos(s));
    return Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)/w;
  }
  const turns=nodes.filter((n,i)=>i>0&&nodes[i-1][4]!==n[4]).map(n=>({s:n[3],name:n[4],dir:Math.sign(bend(n[3],20))}));
  const roads=nodes.filter((n,i)=>!i||nodes[i-1][4]!==n[4]);
  const street=s=>roads.filter(n=>s>=n[3]).pop()?.[4]||'Otsego Ave';
  const cross=nodes.filter(n=>n[5]);
  const pads=[[84,-2.4],[178,2.3],[298,-2.3],[436,2.6],[530,-2.6],[681,1.8],[811,-2.5],[930,2.6],[1090,-2.3],[1172,2.7],[1275,-1.9],[1396,2.4],[1529,-1.7]];
  const bags=[143,267,402,502,616,744,860,992,1136,1249,1352,1498];
  const hazards=[[203,-2.3],[322,1],[474,-2.6],[587,0],[587,1.4],[700,-2.6],[773,2.9],[844,0],[912,2.4],[964,-2.8],[964,-1.45],[1069,2.6],[1156,0],[1223,2.3],[1317,-2.3],[1317,-3.6],[1421,0],[1553,2.4]];
  return {end,at,pos,bend,nodes,turns,street,cross,pads,bags,hazards,clamp,mix};
};
