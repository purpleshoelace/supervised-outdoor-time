'use strict';
// The high byte identifies a surface. The original paint stays in RGB.
const [FLEECE,VELVET,WOOD,HAIR,PLUME,STONE,LINEN,LEAF] =
  Array.from({length:8},(_,i)=>(i+3)<<24);
function material(g,tag) {
  const paint=(name,index)=>(...args)=>{
    args[index] |= tag;
    g[name](...args);
  };
  return {ell:paint('ell',6),rod:paint('rod',7),box:paint('box',6),tri:paint('tri',3)};
}

function duvet(g,t) {
  // Roll the hem back around the ears. Creases share the breathing rhythm.
  const {sin,cos,PI}=Math;
  let prev;
  for(let j=0;j<=17;j++){
    const v=j/17,row=[];
    for(let i=0;i<=32;i++){
      const a=i/32*PI,u=cos(a),h=sin(a),ripple=.008*sin(11*a+4*v)+.005*cos(13*a-9*v);
      const x=u*(.234+ripple+.025*v),z=.325-.61*v-.145*h*(1-v)+.022*sin(8*a+v);
      const y=.007+h*(.511-.22*v+.004*sin(t*2.68+1.9)+ripple)*Math.min(1,(1-v)*4);
      const p=[x,y,z];
      row.push(p);
      if(!i)continue;
      if(!j){
        g.rod(...row[i-1],...p,.026,0x999aaa);
        g.ell(...p,.026,.026,.026,0x999aaa);
      }else{
        const shade=j<3?0x818494:0x737786;
        g.tri(prev[i-1],prev[i],p,shade);
        g.tri(prev[i-1],p,row[i-1],shade);
      }
    }
    prev=row;
  }
}

function livingRoom(brush,t,nova,cat,pose){
  const room=brush([0,0,0]),wood=material(room,WOOD);
  sectional(material(room,LINEN));
  wood.box(8,0,2,6,.04,8,0xc38a5a);
  room.box(9.76,1.3,2,.08,3,8,0xe3ba86);
  room.box(9.68,1.77,2.39,.1,1.34,2.76,0x684839);
  room.box(9.61,1.77,2.39,.05,1.26,2.67,0x94b3ce);
  for(let j=0;j<68;j++){
    const z=1.08+(Math.sin(j*45)+1)*1.31,y=1.17+(6.3-Math.cos(j*318)-t*.28%1.12)%1.12;
    room.rod(9.57,y,z,9.57,y+.035,z+.009,.005,0xe3eee2);
  }
  for(const z of [1.94,2.84])wood.box(9.55,1.77,z,.07,1.34,.05,0x935e42);
  wood.box(9.14,.357,.61,.67,.714,.54,0x815139);
  room.rod(9.11,.704,.61,9.11,1.14,.61,.034,0xb18048);
  room.rod(9.11,1.107,.61,9.11,1.39,.61,.22,0xffd590,.142);
  const red=material(room,VELVET), wool=material(room,FLEECE);
  // Lay the throws across the seats and turn the fabric over the lip.
  function drape(g,x0,z0,width,length,drop,color){
    let previous;
    // Reserve room in the instance buffer for the folded fleece.
    const rows=12, columns=30;
    for(let j=0;j<=rows;j++){
      const row=[],u=j/rows;
      for(let i=0;i<=columns;i++){
        const v=i/columns;
        const billow=.016*Math.sin(31*v+4*u)+.011*Math.cos(49*v-5*u)+.012*Math.sin(15*v-6*u);
        const x=x0+Math.max(0,u-.25)*width/.75+Math.min(1,u*4)*.025+billow*(1-u);
        const y=.553+billow-drop*(1-Math.min(1,u*4))+.011*Math.sin(v*34);
        const p=[x,y,z0+length*v+.03*Math.sin(u*8+v*4)];
        row.push(p);
        if(!i)continue;
        if(!j||j===rows)g.rod(...row[i-1],...p,.014,color);
        if(j){
          g.tri(previous[i-1],p,previous[i],color);
          g.tri(previous[i-1],row[i-1],p,color);
          if(i===columns||i===1)g.rod(...previous[i],...p,.014,color);
        }
      }
      previous=row;
    }
  }
  drape(red,7.642,2.558,1.15,.838,.29,0xb92937);
  drape(wool,8.555,1.165,.653,1.49,.217,0x757788);
  if(nova){
    const p=[8.97,.548,1.96];
    if(pose==='front'||pose==='curious')duvet(material(brush(p,-Math.PI/2),FLEECE),t);
    cat(p,-1.5,1,'Nova','idle');
    return;
  }
  room.ell(9.065,.62,2.67,.263,.131,.301,0xf4c886,.1);
  room.ell(9.2,.69,3.045,.145,.253,.216,0xe19659,.1,0,-.36);
  for(let i=0;i<7;i++){
    const angle=i*Math.PI*2/7;
    room.ell(9.049,.717+.086*Math.sin(angle),3.045+.092*Math.cos(angle),.022,.036,.044,0xffd792,angle);
  }
  room.ell(9.037,.717,3.045,.025,.048,.048,0xa64726);
  const g=brush([9.017,.048,1.943],Math.PI,.94),hair=material(g,HAIR);
  for(const [kind,...a] of nap){
    if(kind==='ell' && [0x34232a,0x4b3030].includes(a[6]))hair.ell(...a);
    else g[kind](...a);
  }
  cat([8.775,.55,2.568],-2.21,1.12,'Epsilon','sleep');
}

function garden(brush,t,cat,portrait){
  const {sin,cos}=Math;
  const g=brush([-8.54,1.54,-2.91]), wood=material(g,WOOD);
  // Fruit and leaves share each branch tip, including its tiny sway.
  const plant=material(g,LEAF),stone=material(g,STONE);
  for(const [x,y,z] of nav.nextDoor.figTips){
    const tip=[-.4+.29*(x+9.27)+.008*sin(t*1.6),.29*(y-1.54),-.7+.29*(z+4.38)];
    const branch=material(brush(tip.map((v,i)=>v+[-8.54,1.54,-2.91][i])),LEAF);
    for(let j=0;j<6;j++){
      const a=1.047*j;
      branch.ell(.085*sin(a),.025*cos(a*2),.085*cos(a),.05,.011,.109,j%2?0x5d8e39:0x83a739,-.35,a,.32);
    }
    g.ell(tip[0],tip[1]-.092,tip[2],.045,.05,.044,0x7c3061);
    g.rod(...tip,tip[0],tip[1]-.09,tip[2],.008,0x9b5469,.037);
  }
  if(portrait){
    wood.box(0,.193,0,2,.382,.82,0x985c32);
    cat([-8.54,1.924,-2.91],-.06,1,'Epsilon','sit');
    return;
  }
  wood.box(.025,.195,0,1.48,.14,.23,0x90603a,0,-.23);
  wood.box(.36,.085,.08,.16,.46,.16,0x724527);
  drawCrow(material(brush([-8.54,1.808,-2.91],-1.08,1.47),PLUME),{t,look:.48+.17*sin(t*1.36)});
  for(let i=0;i<15;i++){
    const x=.72*sin(i*2.19),z=.25+.39*cos(i*3.35);
    stone.ell(x,.057,z,.148,.094,.106,i%2?0x737479:0x8c8180,0,i);

    if(i===0||i===4){
      const a=i*.4,x=i%8 ? .5 : -.48;
      plant.rod(x,.05,.24,x,.31,.38,.009,0x63893c);
      plant.ell(x,.312,.38,.076,.012,.145,0x5d943b,-.46,a,.26);
      for(let j=0;j<4;j++)
        g.ell(x+sin(a)*.025*j,.327+.011*j,.38+cos(a)*.025*j,.006,.004,.006,0xcce6d3);
    }
    for(let j=0;j<3;j++){
      const a=i+j*2.094;
      plant.ell(x+.042*sin(a),.227+.06*cos(i),z+.042*cos(a),.036,.009,.052,0x72a545,-.34,a);
    }
    plant.rod(x,.06,z,x,.21+.06*cos(i),z,.004,0x63893c);
  }
}

function compose(index,t,aspect,zoom,pose){
  const sleeping=pose==='sleep'&&index<2;
  const angleOffset=pose==='quarter' ? .75 : pose==='profile' ? 1.51 : 0;
  const indoor=index===1||index===2;
  const [x,y,z,pitch,angle,width,height]=[
    [-8.54,2.277,-2.86,.11,.06,.405,.47],
    [8.81,.84,1.96,.14,-1.52,.497,.47],
    [8.88,.69,2.249,.75,-1.24,2.36,1.86],
    [-8.54,2.13,-2.91,.19,.074,1.29,1.45]
  ][index];
  const camera={x,y,z,pitch,angle,span:Math.max(width/aspect,height)/zoom};
  if(sleeping){
    Object.assign(camera,index===0?{x:-8.54,y:2.03,z:-2.91}:{x:8.97,y:.66,z:1.96});
    camera.pitch=.75;
    camera.span=Math.max(.57/aspect,.53)/zoom;
  }
  const sky={day:1,gold:index===0 ? .93 : indoor ? .37 : .04,clouds:index===3 ? .74 : .12,
    rain:0,damp:1,foliage:[.91,1,.98],fog:.85};
  const off={p:[100,100,100],floor:2};
  const state={t,sky,house:{active:indoor,floor:1,p:off,q:off},cats:[off,off],human:off,sun:[x,1.54,z],push:0};
  function paint(brush){
    function cat(p,yaw,size,name,action){
      const nova=name==='Nova';
      if(sleeping)action='sleep';
      const asleep=action==='sleep';
      const turn=asleep?undefined:.18*Math.sin((t-2.19)*1.22);
      if(!asleep){
        const pivot=nova ? .16 : .05;
        const next=angle+angleOffset;
        p=[p[0]+pivot*(Math.sin(yaw)-Math.sin(next)),p[1],p[2]+pivot*(Math.cos(yaw)-Math.cos(next))];
        yaw=next;
      }
      state.model=null;
      if(state.level){
        state.model={nova,sleeping:asleep,p,yaw,size,turn:turn||0,curious:!asleep&&pose==='curious',
          coverage:Math.min(1,.7/camera.span)};
      }else drawCat(brush(p,yaw,size),{name,t,action,turn,curious:pose==='curious'});
    }
    if(indoor)livingRoom(brush,t,index===1,cat,pose);
    else garden(brush,t,cat,index===0);
  }
  return {camera,state,paint};
}
