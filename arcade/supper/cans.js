// Hand-drawn dinner packages in the order of the cupboard photos.
(() => {
  'use strict';
  const ink='#382134', paper='#fff6da', black='#261f32',
        story='Story,Georgia,serif', serif='Georgia,serif', sans='Round,Arial,sans-serif';
  let serial=0;
  const path=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,stroke,w=1)=>path(d,'none',stroke,w);
  const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const dot=(x,y,r,fill)=>oval(x,y,r,r,fill);
  const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const group=(transform,art)=>`<g transform="${transform}">${art}</g>`;
  const place=(x,y,s,art)=>group(`translate(${x} ${y}) scale(${s})`,art);
  const text=(label,x,y,width,size,color,font=sans,weight=800)=>`<text x="${x}" y="${y}" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}">${label.replaceAll('&','&amp;')}</text>`;
  const spark=(x,y,s,c=paper)=>place(x,y,s,path('M0 -6 Q.5 -.6 4 0 Q.6 .5 0 6 Q-.5 .5 -4 0 Q-.5 -.6 0 -6',c));
  const gradient=(id,stops,vertical=false)=>`<linearGradient id="${id}" ${vertical?'x2="0" y2="1"':''}>${stops.map(([x,c,a=1])=>`<stop offset="${x}%" stop-color="#${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

  // A shallow pull-tab lid, rolled rims and two broad reflections in the label.
  const label='M5 15 C25 20 95 20 115 15 L114 73 C106 82 14 82 6 73Z';
  function tin(id,key,art) {
    const silver=id===12 || id===11;
    const rim='url(#'+key+'rim)', edge=silver?'#6a5a64':'#87512f', light=silver?'#fffeff':'#fff5bd';
    const metal=silver?['877d85','dcdee2','fffdfa','bbb0a8','97898c','fefbef','dbd8dd','7f727a']:
                       ['c08042','ffcb72','fff2ae','f9bb55','d58e48','ffed9d','ffcd71','b86c37'];
    const shell='M3 12 C3 2 117 2 117 12 V16 Q117 18 115 19 L114 73 Q116 78 111 80 C92 88 28 88 9 80 Q4 78 6 73 L5 19 Q3 18 3 16Z';
    const defs=gradient(key+'rim',[0,11,19,31,61,80,91,100].map((x,i)=>[x,metal[i]]))+
      gradient(key+'shine',[[0,'361536',.32],[5,'3d1532',.1],[12,'fffbee',.17],[17,'fffbea',.12],[24,'fffbea',0],[71,'fff3dc',0],[83,'fff5ef',.10],[96,'311134',.23],[100,'341336',.38]])+
      `<clipPath id="${key}wrap">${path(label,'#fff')}</clipPath>`;
    const artLayer=`<g clip-path="url(#${key}wrap)">${art}${path(label,'url(#'+key+'shine)')}
      ${path('M4 15 C23 20 97 20 116 15 V22 C96 29 24 29 4 22Z','#30193033')}
      ${path('M10 17 H15 L14 51 L11 60Z','#fff9dc2c')}${path('M108 73 L109 38 L111 33 V72Z','#fffbda30')}</g>`;
    const body=path(shell,rim,ink,2.6)+artLayer+
      line('M6 73 C14 82 106 82 114 73',edge,1.15)+
      line('M10 75.8 C27 82 94 82 110 75.8',light,1.1)+
      path('M3 12 C3 2 117 2 117 12 V16 C117 25 3 25 3 16Z',rim,edge,1.2)+
      oval(60,11.6,56.8,6.9,silver?'#d7d2c9':'#ffe493')+
      oval(60,11.6,49.5,4.9,silver?'#9c939a':'#c48743')+
      oval(60,12.4,47.8,4.2,silver?'#ddd9d6':'#f6c467')+
      line('M13 10 Q27 4.5 74 6.4 M84 6.9 L93 7.6 M7 14 C20 19.8 96 20.2 113 14',light,1.5)+
      line('M46 11.8 Q50 9 66 9.7 Q83 10.8 74 13.1 Q66 14.8 48 13.3Z',edge,1.4)+
      line('M47 11.1 Q53 8.5 70 9.7 Q79 10.4 74 12.1 Q65 13.9 49 12Z',light,1.5)+
      oval(51,11.1,3.1,1.2,edge)+
      line('M16 78.7 L20 79.4 M24 80 L34 81',light,1.45)+
      line(shell,ink,2.35);
    return '<defs>'+defs+'</defs>'+ (id===13?group('translate(0 13) scale(1 .85)',body):body);
  }

  // Small ingredient paintings recurring on the recipe labels.
  function bowl(x,y,scale,dark=false) {
    const meat=dark?'#a75b41':'#e59a55', flakes=dark?'#ea9371':'#ffdc91';
    return place(x,y,scale,dot(0,0,16,paper)+dot(0,0,14.4,meat)+
      path('M-13 -4 L-8 -10 -2 -8 -5 -5 0 -7 8 -10 11 -5 4 0 5 2 12 -2 13 4 5 7 -1 13 -7 10 -3 5 -11 8 -12 3 -6 0Z',flakes)+
      line('M-10 -4 L-5 -7 M-3 -3 L4 -9 M3 0 L10 -5 M-8 5 L-1 0 M0 8 L8 3 M-2 11 L1 9',paper,1.95)+
      line('M-7 -2 L-4 -3 M-1 5 L3 2 M5 10 L8 8 M-10 1 L-8 0 M3 -3 L6 -5',dark?'#863e40':'#cc7946',1.4));
  }
  function slices(x,y,scale) {
    return place(x,y,scale,oval(0,5,16,4.7,'#813943')+
      [-6,0,6].map(i=>group('translate('+i+' 0) rotate(-21)',
        path('M-8 4 Q-9 -5 -2 -8 Q4 -10 7 -5 Q10 1 7 8 L-5 8Z','#ab4f3e')+
        path('M-6 5 Q-8 -6 0 -7 Q7 -7 5 6Z','#f29177')+
        line('M-4 0 Q-3 -5 0 -5','#ffd2ae',1.6))).join(''));
  }

  function wholePaws() {
    const plum='#93284c', brown='#633d36';
    return rect(0,10,120,74,'#ffefcd')+
      path('M0 66 Q60 73 120 66 V75 Q58 80 0 73Z','#ec659a')+
      text('WHOLE',20,40,24,10,brown)+text('PAWS',20,50,24,12,brown)+
      path('M16 31 Q15 26 20 25 Q26 26 24 31Z',brown)+
      oval(14,26,1.4,2,brown)+oval(17,23.4,1.4,2,brown)+oval(21,23,1.4,2,brown)+oval(25,25.2,1.4,2,brown)+
      text('CHICKEN &',61,34,50,11,plum)+text('GIBLETS LOAF',61,44.3,53,11.6,plum)+
      text('DINNER',61,53,34,9.8,plum)+text('WITH VEGETABLES',61,60,42,6.3,'#bb536b')+
      slices(57,67,.8)+dot(43,68,3.3,'#cb514a')+dot(47,70,2.7,'#83952b')+dot(39,70,2.6,'#ec813a')+
      path('M87 80 Q86 66 94 55 L90 40 L91 24 L101 33 Q107 31 111 32 L117 22 V80',black)+
      path('M89 52 Q99 46 102 34 Q105 43 111 44 L115 51 Q110 58 106 58 L109 79 H86Z','#fffefa')+
      path('M93 30 L94 40 L98 35Z','#ff97ae')+
      [97.5,108.5].map(x=>oval(x,44,3,4,'#e3a13c')+oval(x,44.2,1.65,3,ink)+dot(x-.9,43,1,'#fff')).join('')+
      path('M100.5 49 Q103 48 105.5 49 L103 52Z',ink)+line('M103 52 Q100 55 98 53 M103 52 Q105 55 107 53',ink,.9)+
      line('M97 51 L87 49 M96 53 L86 54 M109 50 L115 48 M109 52 L116 53','#74555b',.8);
  }

  function tiki(id) {
    const [bg,accent,flower,recipe,liquid]={
      2:['#ae1a69','#ffdd70','#fff6ac','WILD SALMON','IN SALMON CONSOMMÉ'],
      3:['#ff6377','#252346','#83e5ff','AHI TUNA & CRAB','IN BROTH'],
      8:['#00afd5','#fff16a','#ffc331','SUCCULENT CHICKEN','IN CHICKEN CONSOMMÉ']
    }[id];
    const flowerAt=(x,y,s)=>place(x,y,s,[0,72,144,216,288].map(a=>group('rotate('+a+')',oval(0,-2.6,1.9,2.8,flower))).join('')+dot(0,0,1.8,'#ff8939'));
    const eyes=id===8?'#ffb9ce':'#fff25d';
    return rect(0,12,120,70,bg)+
      place(107,43,'.7 1',bowl(0,0,1,id===3))+
      oval(106,58,9.9,11.7,paper)+oval(106,58,9,10.8,bg)+
      group('rotate(-20 106 58)',text('non',106,55,10,5,paper)+text('GMO',106,62,15,8,paper))+
      flowerAt(111,68,1.1)+spark(14,29,.77)+spark(24,26,.37)+
      path('M13 80 Q18 66 17 52 L19 52 Q20 65 28 80 M8 34 L14 40 Q19 39 23 38 L28 29 Q33 52 19 55 Q6 56 8 34Z','#1c1828')+
      line('M12 78 C20 47 6 57 11 66','#1c1828',2.3)+
      path('M10 41 Q16 40 17 47 Q11 48 10 41 M20 47 Q20 40 26 39 Q26 46 20 47',eyes)+
      path('M13 41 L15 47 L15 43Z M22 46 L22 42 L24 40Z','#1c1828')+
      path('M17 48 L20 48 L18.5 50Z','#ffc6c0')+
      line('M15 50 Q16 52 18.5 50 Q21 52 22 50','#fff3cf',.6)+flowerAt(27,37,1.03)+
      // Tall, narrow house lettering and star dots on the i's.
      line('M31 30 V26 H42 V30 M36.5 27 V48 M33 48 H40 M41 38 H44 V47 H41 M44 47 H47 M47 26 H50 V48 M48 48 H53 M51 42 L58 35 M55 35 H60 M54 40 L60 48 L62 47 M60 38 H63 V47 H60 M63 47 H66 M79 30 V26 C64 20 64 54 79 47 L78 44 M81 38 C79 34 87 32 87 39 V47 H89 M87 40 C74 38 80 52 87 45 M92 28 V45 Q93 50 96 44 M89 33 H95','#fff8e6',2.1)+
      spark(44,33,.69)+spark(63,33,.67)+spark(84,29,.62)+
      (id===8?text(recipe,62.4,60.9,63,10.3,'#007c96'):'')+
      text(recipe,62.4,60,63,10.3,accent)+text(liquid,62.4,69,id===3?30:58,8.3,accent)+
      text('2.8 oz',62.4,75.7,16,5.8,id===2?paper:'#2b294a');
  }

  function reveal() {
    return rect(0,10,120,74,'#ffca86')+bowl(8,44,1.45)+
      path('M15 14 Q7 42 15 78 H114 V14Z','#302c32')+
      path('M12 54 Q63 51 114 54 V81 H15Z','#ffe57f')+
      text('NATURAL LIMITED INGREDIENTS',62,29.4,63,5.4,'#ffcb6a')+
      text('Reveal',60,48,81,26,'#ffb42e',story,900)+
      path('M30 42 Q47 58 50 47 Q53 45 54 48 C54 57 39 54 30 42','#ffb42e')+
      text('CHICKEN BREAST',44,63,53,9.2,black)+text('WITH CHEESE',44,72,47,10.4,black)+
      rect(74,55.5,34,11,black,5.3)+text('IN BROTH',91,63.7,27,7.7,'#fff')+
      text('GRAIN FREE',91,72.5,26,6.2,black);
  }

  function lynx() {
    // One ear, eye, cheek ruff and paw-print spots on either side.
    const cheek=path('M0 -13 Q5 -13 8 -11 L15 -24 L15 -7 L20 3 L17 2 L20 10 L16 9 Q13 18 0 18','#bd835b')+
      path('M0 -12 Q5 -12 9 -8 L13 -17 L12 -5 L16 2 L9 0 L2 5 L0 5','#dfab72')+
      path('M0 7 Q6 9 11 5 L16 4 L13 8 L16 8 Q11 17 0 18',paper)+
      path('M7 -11 L16 -25 L14 -14 L15 -8 L13 -16 L9 -9 M2 -12 L5 -10 L3 -6 M8 -8 L9 -5 L11 -6 M11 7 L16 5 L14 8 M16 0 L12 0 L14 -2',ink)+
      path('M1 3 Q3 -3 11 -3 Q10 4 3 3 L2 5Z',black)+
      path('M3 2 Q5 -2 9 -2 Q9 2 3 2','#dfff8a')+
      oval(6,0,.95,2,ink)+dot(5,0,.78,'white')+
      dot(11,1,1,ink)+dot(9,4,.92,ink)+dot(13,3,.9,ink)+
      line('M0 10 Q3 13 6 11 M6 9 Q11 8 18 9 M6 10 L16 13',ink,.85);
    return cheek+group('scale(-1 1)',cheek)+path('M-4 7 Q0 5 4 7 Q2 11 0 11 Q-2 11 -4 7',ink)+line('M-1 7 H1','#ffb7aa',.9);
  }
  function wilderness(key) {
    return '<defs>'+gradient(key+'teal',[[0,'0c725f'],[38,'004054'],[69,'009485'],[87,'006d68'],[100,'043f47']])+'</defs>'+
      rect(0,10,120,74,'#fff2ca')+rect(0,10,34,74,'#e2c294')+
      rect(33,14,75,70,'url(#'+key+'teal)')+rect(32,14,3,66,'#85d9ad')+
      place(17,52,'1 1.3',lynx())+
      text('DUCK RECIPE',71,35.3,63,12.8,paper,serif)+
      path('M70 36 L88 51 L70 67 L52 51Z','#152f58','#6eb4de',1.6)+
      path('M70 39 L84 51 L70 62 L56 51Z','#264979','#f5ca83',.7)+
      text('BLUE',70,53,20,7.6,paper,serif)+
      path('M35 56 Q70 50 106 56 L102 70 Q69 66 39 70Z',paper,'#1b3457',1.8)+
      text('WILDERNESS',70.5,64.5,62,11.6,'#213058',serif)+
      text('FOR ADULT CATS',70,75.3,40,5.7,paper,serif);
  }

  function nulo() {
    return rect(0,10,120,74,'#f3861a')+
      path('M0 15 H31 Q48 47 69 80 H0Z','#86b940')+
      path('M0 15 H28 L43 42 Q38 68 0 72Z','#fffdf5')+
      line('M28 15 C39 30 51 61 69 81','#d94225',2.7)+
      path('M27 39 C5 33 19 23 24 31 C32 21 36 29 27 39','#ff9115')+
      text('nulo',25.6,51,33,19.8,black,'Arial,sans-serif',900)+
      text('nutrition meets love',25.4,57,30,4.6,black)+
      bowl(56,42,.94)+
      path('M40 37 L70 36 V47 L39 48 L42 42Z','#307249')+
      text('Shredded',55.7,44.5,25.5,7.3,paper,story)+
      line('M70 27 V65','#ce5625',1.7)+
      text('GRAIN FREE',91,32,30,6.4,'#573733')+
      text('CHICKEN',91.6,43.5,37,12.4,'#fff')+text('& DUCK',91.6,55,36,12.5,'#fff')+
      text('IN GRAVY',91,64.5,31,8.6,paper)+
      line('M79 68.5 H103','#ffbc54',1.6);
  }

  function weruva() {
    const cat=path('M-4 0 Q-6 -4 -2.2 -10 Q-3.6 -12 -3.5 -17 L-1.6 -15 Q0 -16 1.8 -15 L3.6 -17 Q4 -13 2.5 -10 C6 -6 5 -2 4 0Z','#5f3033');
    return rect(0,10,120,74,'#fff6de')+bowl(105,42,1.72)+
      dot(102,36,2.9,'#649747')+dot(99,49,2.7,'#86b648')+
      path('M0 11 H120 V27 Q66 23 0 29 M91 24 L97 24 Q93 45 80 56 H71 Q86 47 91 24','#254b77')+
      dot(50,40,16,'#ff9941')+
      path('M30 41 Q52 44 70 41 L70 55 H30Z','#fff6de')+
      place(40.5,43,.86,cat)+place(50,43,1.12,cat)+place(59.5,43,.9,cat)+
      line('M40 42 Q30 44 31 39 M61 40 Q70 40 69 35','#5f3033',1.6)+
      text('WERUVA',50,52,47,10.3,'#603032')+
      path('M0 56 Q57 51 120 56 V81 H0Z','#22678a')+
      line('M3 56 Q56 51 117 56','#72b4d8',1.4)+
      text('Grandma’s Chicken Soup',60,66,99,12.7,'#152e4e',story)+
      text('Grandma’s Chicken Soup',59.7,65.1,99,12.7,'#fff9e9',story)+
      text('with Chicken & Pumpkin',60,74,69,8.4,'#ffe8b8');
  }

  function earthborn() {
    const green='#0a553b';
    return rect(0,10,120,74,'#fff2ce')+
      path('M0 36 Q58 46 120 37 V82 H0Z','#65af3a')+
      path('M0 60 Q60 64 120 60 V82 H0Z',green)+
      path('M21 45 C7 41 9 26 18 22 C29 25 32 39 21 45','#91bf47',green,1.6)+
      path('M21 44 Q15 38 19.5 30 Q21 25 18 22 C28 27 31 40 21 44','#ffefbb')+
      line('M21 44 Q24 37 22 30',green,.9)+
      text('Earthborn',69,36,75,16.5,green,serif,600)+
      text('Holistic',69,45,35,9.2,green,serif,700)+
      text('CHICKEN CATCCIATORI',60.7,58,96,13.6,green,story)+
      text('CHICKEN CATCCIATORI',60,56.8,96,13.6,'#fff5c8',story)+
      text('CHICKEN DINNER IN GRAVY',60,72,79,8.9,'#fff6c3');
  }

  function lotus() {
    return rect(0,12,120,72,'#a6e0cc')+rect(0,16,120,15,black)+rect(0,30,120,3,paper)+
      rect(30,21,60,17,paper,1)+text('L O T U S',60,34,52,15,black,serif,500)+
      oval(111,66,22,12,paper)+
      path('M97 46 Q102 41 117 41 V67 H108 L108 53 L97 64Z','#ac5c48')+
      path('M97 46 Q98 39 117 39 L119 49 L111 47Z','#edb279')+
      path('M97 46 L110 47 L110 53 L97 64Z','#da9260')+
      group('rotate(-9 22 39)',rect(8,36,27,7.2,'#ffc44d',1)+text('GRAIN FREE',21,41.4,23,5.2,black))+
      group('rotate(-3 53 52)',text('Salmon Pâté',52,56,79,17.5,black,story,900))+
      text('FOR CATS',34,68,38,10,black)+
      path('M60 65 Q65 60 73 61 L78 57 L81 62 L87 63 L92 59 L91 65 L93 70 L87 67 L80 68 L76 72 L74 69 Q64 69 60 65Z',black)+
      dot(65,64.5,.96,'#c2f4d9');
  }

  function reserve() {
    const orange='#f55521';
    return rect(0,10,120,74,paper)+path('M0 60 L26 12 H96 Q114 37 120 61Z',orange)+
      path('M3 56 Q60 12 117 56 L117 69 H3Z','#ff9e17')+
      text('RESERVE',60,35,64,15.3,'#ffe182')+
      text('DUCK & GREEN PEA',60,47,74,12.3,'#fffbea')+
      text('Pâté',55,60,25,13,'#fff9ce',story)+
      line('M6 68 Q62 72 114 68',orange,1.6)+slices(24,63,1.24)+
      path('M71 70 L68 48 L76 54 Q83 51 91 54 L100 44 L98 69Z','#e9441c')+
      path('M74 59 Q81 57 82 64 Q76 65 74 59 M88 64 Q90 57 96 59 Q94 65 88 64Z',paper)+
      oval(78.4,61,1.25,2.7,orange)+oval(92,61.1,1.25,2.7,orange)+
      line('M71 65 L64 64 M71 66 L65 67 M98 63 L106 61 M97 65 L106 65',orange,1.1)+
      oval(69,68.5,5.7,3.9,orange)+oval(98,68.5,5.7,3.9,orange)+
      path('M83 65 H87 L85 67Z',paper)+text('5.5 OZ',53,76,18,6.7,black);
  }

  function backcountry(key) {
    const tree=path('M0 0 L-5 10 H-3 L-7 18 H-2 V24 H2 V18 H7 L3 10 H5Z','#655964');
    return '<defs>'+gradient(key+'snow',[[0,'2e2632'],[52,'ccbdad'],[85,'fff4d7']],true)+'</defs>'+
      rect(22,0,78,90,'#261f28')+
      path('M47 9 Q59 6 73 9 V18 Q59 20 47 18Z','#804937',paper,.8)+
      group('rotate(-6 60 14)',text('Merrick',60,16.5,24,8.8,paper,story))+
      text('BACKCOUNTRY',60,28,55,11.6,paper)+text('GRAIN FREE',60,33,31,5,paper)+
      rect(27,34,66,27,'url(#'+key+'snow)')+place(35,35,.86,tree)+place(44,39,.54,tree)+place(85,33,.99,tree)+
      path('M24 55 Q37 49 62 53 Q84 55 94 50 V62 H24','#fff3d9')+
      path('M53 44 Q68 37 77 43 L84 48 Q89 50 86 46 L83 44 Q89 43 89 49 Q87 55 80 51 L82 59 H78 L72 51 L71 59 H66 L68 51 L60 52 L61 59 H56 L55 53 L50 59 H45Z','#976946','#674037',.8)+
      path('M61 45 L63 41 L66 41 L66 45 M70 40 L74 41 L72 45 M73 48 L76 46 L78 48 M65 47 L68 46 L68 49',ink)+
      place(53,45,.54,lynx())+
      path('M31 56 Q60 54 89 56 L87 63 L89 70 Q60 69 31 70 L33 63Z','#85439f','#d09de2',.9)+
      text('REAL RABBIT',60,64.5,49,10.2,paper)+text('MORSELS IN GRAVY',60,68.5,39,4.4,paper)+
      slices(43,77,.59)+rect(54,71,14,11,paper,1)+text('#1',61,79.5,11,9.4,black)+
      dot(77.5,76,6.7,paper)+dot(77.5,76,5.6,'#574340')+text('USA',77.5,78.2,9,6,paper);
  }

  function rawz() {
    return rect(25,0,70,90,'#e42d60')+
      path('M25 0 H95 V11 L80 10 L61 11 L48 10 L25 11Z','#96ce48')+
      text('100% Profits Donated',60,8.6,43,5.8,'#fffdec')+
      path('M38 16 H55 L56 14 L58 13 L57 11 L62 12 L65 14 L69 16 H82 V17 H38Z',black)+
      text('RAWZ',60,30.5,42,17,black,'Arial Black,Arial,sans-serif',900)+line('M39 32 H81',black,1.2)+
      bowl(60,51,1.12)+
      path('M32 60 L53 61 L88 60 V77 L61 76 L32 77Z','#7ab63e')+
      rect(44,55,32,8,'#822452',2)+text('SHREDDED',60,61,28,6.7,paper)+
      text('CHICKEN &',60,69.4,42,8.7,'#fff')+text('CHEESE',60,76,31,8.1,'#fff')+
      text('3 OZ',60,82.4,12,5,black);
  }

  function pouch(key,art) {
    const edge='M34 2 Q60 1 86 2 L91 7 L91 13 L89 14.5 L91 16 L90 41 Q93 57 92 81 L88 86 Q61 90 32 86 L28 81 Q27 57 30 41 L29 16 L31 14.5 L29 13 L29 7Z';
    return '<defs>'+gradient(key+'fold',[[0,'321229',.42],[6,'fff6db',.18],[11,'361733',.19],[20,'fff1c8',.08],[34,'fff8e3',0],[72,'fff4e5',0],[89,'fffbe0',.12],[93,'331637',.3],[100,'ffefe2',.13]])+
      `<clipPath id="${key}bag">${path(edge,'#fff')}</clipPath></defs>
       <g clip-path="url(#${key}bag)">${art}${path(edge,'url(#'+key+'fold)')}
       ${path('M30 82 Q60 87 91 81 L88 89 H30Z','#1306274d')}
       ${path('M32 10 L36 6 H55 L37 8 L34 11 L33 32Z M88 21 L87 43 L89 62 L86 50 Z M74 85 L88 80 L83 84Z','#fff9d438')}</g>`+
      line(edge,ink,2.25);
  }

  const labels=[null,wholePaws,()=>tiki(2),()=>tiki(3),reveal,wilderness,nulo,weruva,()=>tiki(8),backcountry,rawz,earthborn,lotus,reserve];
  window.SupperCan=function SupperCan(id) {
    id=Number(id);
    if (!Number.isInteger(id) || !labels[id]) return '';
    // The same meal can appear on the shelf, in hand and in the history at once.
    const key='supper-can-'+(++serial)+'-';
    const art=labels[id](key);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round" style="text-transform:none;letter-spacing:normal;text-shadow:none">${id===9 || id===10?pouch(key,art):tin(id,key,art)}</svg>`;
  };
})();
