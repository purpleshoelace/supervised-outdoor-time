// The sunny window seat at the end of the lunch run.
(() => {
  "use strict";
  window.makeBooth = scene => {
    const T = THREE, group = new T.Group(), { PI, sin, cos } = Math;
    group.name = "Window seat";
    scene.add(group);
    const mats = new Map(), cube = new T.BoxGeometry(), sphere = new T.SphereGeometry(1, 18, 12);
    const butter = 0xffeebc, white = 0xfff8e8, honey = 0xf6a135, teak = 0x9b5536;
    const tile = 0x126659, dark = 0x193736, brass = 0xd78c36, red = 0xe94e39;
    function mesh(geo, paint, x, y, z, w = 1, h = 1, d = 1) {
      if (!mats.has(paint)) mats.set(paint, paint.isMaterial ? paint :
        new T.MeshStandardMaterial({ color: paint, roughness: .66 }));
      const m = new T.Mesh(geo, mats.get(paint));
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      group.add(m);
      return m;
    }
    const box = (c, ...a) => mesh(cube, c, ...a);
    const oval = (c, ...a) => mesh(sphere, c, ...a);
    const cyl = (c, x, y, z, top, bottom, h) =>
      mesh(new T.CylinderGeometry(top, bottom, h, 32), c, x, y, z);
    const ring = (c, x, y, z, radius, tube) => {
      const m = mesh(new T.TorusGeometry(radius, tube, 8, 40), c, x, y, z);
      m.rotation.x = -PI / 2;
      return m;
    };
    let seed = 839;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    // A single painted panorama far behind the wooden window frame. The
    // tiers of bay windows climb the hill across the street.
    const art = document.createElement("canvas");
    art.width = 2304; art.height = 768;
    const g = art.getContext("2d");
    function rect(color, x, y, w, h) {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    function circle(color, x, y, r) {
      g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fillStyle = color; g.fill();
    }
    const sky = g.createLinearGradient(0, 120, 0, 450);
    sky.addColorStop(0, "#69c7ed"); sky.addColorStop(1, "#fff6cd");
    rect(sky, 0, 0, 2304, 768);
    for (let x = 0; x < 2304; x += 356) {
      const y = 181 + rand() * 96;
      for (let j = 0; j < 6; j++) {
        const r = 12 + rand() * 29;
        circle("#fffce7", x + j * 22, y - r, r);
        rect("#fffce7", x + j * 22 - r, y - r, r * 2, r);
      }
    }
    for (let x = -100; x < 2450; x += 45)
      circle("#9bc3a4", x, 513 + sin(x * .009) * 33, 193);
    const paint = ["#ffc19b", "#ffdb93", "#efcdb7", "#cde5cf", "#c5d6e6", "#ffefc9"];
    for (let layer = 0; layer < 2; layer++) {
      const w = layer ? 103 : 49;
      for (let x = 0; x < 2320; x += w) {
        const y = 357 + 88 * layer + 47 * sin(x * .008) - rand() * 45;
        rect(paint[Math.floor(rand() * paint.length)], x, y, w, 420);
        rect("#62637c26", x, y, .17 * w, 420);
        rect("#fffceb", x - 3, y, w + 6, w * .085);
        rect("#70566344", x, y + w * .085, w, w * .037);
        for (let j = 0; j < 3; j++) {
          const left = x + (.158 + j * .242) * w;
          rect("#fffcee", left, y + .21 * w, .23 * w, .42 * w);
          rect("#7395ab", left + .035 * w, y + .24 * w, .16 * w, .34 * w);
        }
        rect("#a9c9c6", x + 5, y + .75 * w, w - 9, .44 * w);
        rect(rand() < .5 ? "#bf7964" : "#439691", x, y + .7 * w, w, .14 * w);
      }
      if (!layer) rect("#fff4e276", 0, 0, 2304, 768);
    }
    for (let x = 100; x < 2320; x += 265) {
      const y = 359 + rand() * 90;
      rect("#957968", x - 6, y + 15, 14, 245);
      for (let j = 0; j < 25; j++) {
        const a = rand() * 6.28, r = rand() * 67;
        circle(j < 12 ? "#528d74" : j < 20 ? "#8ec071" : "#b9d674",
          x + r * sin(a), y + r * cos(a) - j * 2.1, 22 + rand() * 23);
      }
    }
    rect("#fff4ce26", 0, 0, 2304, 768);
    const tex = new T.CanvasTexture(art);
    tex.colorSpace = T.SRGBColorSpace;
    mesh(new T.PlaneGeometry(18, 6), new T.MeshBasicMaterial({ map: tex }), 0, 1.4, -3.4);

    // The café's square green tiles, golden oak window rails and padded bench.
    box(butter, 0, .65, -.75, 10, 1.32, .16);
    box(0x386f64, 0, 1.33, -.694, 10, .074, .106);
    box(teak, 0, 1.389, -.643, 10, .074, .225);
    box(0xffc071, 0, 1.423, -.637, 10, .019, .235);
    for (const x of [-3, -1.96, -1.08, .93, 1.94, 3]) {
      box(tile, x, 2.06, -.752, .099, 1.42, .091);
      box(butter, x + .016, 2.06, -.703, .031, 1.42, .013);
    }
    for (const y of [2.29, 2.71]) box(tile, 0, y, -.754, 10, .051, .095);
    box(butter, 0, 3.08, -.74, 10, .7, .1);
    box(0xa14a38, 0, .755, -.13, 7.8, .116, .64);
    box(0x773d36, 0, 1.028, -.501, 7.8, .56, .132);
    for (let i = -16; i <= 16; i++) {
      const x = .236 * i;
      box(0xb95139, x, 1.019, -.442, .231, .54, .137);
      oval(0xd66643, x, 1.059, -.422, .134, .327, .097);
      oval(0xffc583, x, 1.197, -.331, .017, .017, .011);
    }
    box(0xffbc7c, 0, 1.355, -.415, 7.8, .022, .079);
    for (const x of [-1.52, .68]) {
      cyl(brass, x, 2.556, -.382, .009, .009, 1);
      cyl(brass, x, 2.203, -.382, .058, .072, .097);
      oval(new T.MeshBasicMaterial({ color: 0xfff4bc }), x, 2.082, -.382, .103, .119, .103);
      cyl(tile, x, 2.162, -.382, .089, .176, .101);
      ring(brass, x, 2.11, -.382, .174, .008);
    }
    for (const x of [-.77, .774]) {
      cyl(0xe56d41, x, 1.501, -.599, .088, .061, .135);
      cyl(0xffad64, x, 1.556, -.599, .094, .094, .031);
      for (let j = -3; j <= 3; j++) {
        oval(j % 2 ? 0x337d51 : 0x80ac59, x + .024 * j, 1.658 - .017 * Math.abs(j),
          -.616 + rand() * .048, .033, .071 + rand() * .049, .029).rotation.z = -.349 * j;
      }
    }

    // Cream diner counter with a teal rim. Contact patches are kept subtle
    // because the camera looks down on the meal from only a few degrees up.
    box(tile, 0, 1.032, .696, 7.7, .101, 1.072);
    box(0xffdb99, 0, 1.087, .696, 7.7, .026, 1.072);
    box(brass, 0, 1.06, 1.234, 7.7, .018, .004);
    const shadow = new T.MeshBasicMaterial({ color: 0x74290f, transparent: true, opacity: .21, depthWrite: false });
    oval(shadow, .013, 1.101, .5, .244, .002, .213);
    cyl(white, 0, 1.118, .49, .247, .174, .031);
    ring(tile, 0, 1.134, .49, .235, .005);
    ring(white, 0, 1.135, .49, .244, .004);
    // A sesame bun with a lettuce frill and a corner of sharp cheddar.
    const bx = -.044, bz = .473;
    oval(0xd88734, bx, 1.159, bz, .13, .029, .117);
    for (let i = 0; i < 11; i++) {
      const a = i * 2 * PI / 11;
      oval(i % 2 ? 0x559033 : 0x86b741, bx + .092 * sin(a), 1.185, bz + .085 * cos(a),
        .047, .012, .041).rotation.z = sin(i) * .23;
    }
    cyl(0x76412e, bx, 1.205, bz, .126, .122, .036);
    box(0xffba1c, bx, 1.227, bz, .215, .011, .216).rotation.y = .64;
    cyl(red, bx, 1.239, bz, .109, .112, .016);
    oval(0xe79737, bx, 1.246, bz, .13, .055, .118);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4, r = .77 * Math.sqrt(i / 18);
      oval(0xffdf98, bx + .13 * sin(a) * r, 1.246 + .055 * Math.sqrt(1 - r * r),
        bz + .118 * cos(a) * r, .008, .0026, .0036).rotation.y = a;
    }
    for (let i = 0; i < 12; i++) {
      box(i % 2 ? honey : 0xffc45d, .133 + rand() * .054, 1.147 + .0035 * i,
        .429 + rand() * .114, .016, .017, .12 + rand() * .042).rotation.set(rand() * .24, rand() - .45, 0);
    }
    // Fresh orange juice, a citrus wheel and striped straw.
    oval(shadow, .337, 1.101, .516, .101, .002, .089);
    cyl(0xfff2bc, .334, 1.218, .5, .082, .06, .232);
    cyl(0xffae22, .334, 1.219, .5, .082, .061, .202);
    cyl(0xffc349, .334, 1.335, .5, .079, .079, .004);
    ring(white, .334, 1.336, .5, .081, .005);
    for (let i = 0; i < 8; i++) {
      cyl(i % 2 ? red : white, .343 + i * .0037, 1.342 + i * .017, .5,
        .007, .007, .018).rotation.z = -.213;
    }
    for (const [z, r, c] of [[.496, .062, honey], [.504, .052, butter], [.508, .044, 0xffb32f]])
      cyl(c, .408, 1.341, z, r, r, .009).rotation.x = PI / 2;
    // A little brass trophy with a paw medallion.
    const tx = -.358;
    oval(shadow, tx, 1.101, .483, .109, .002, .085);
    cyl(dark, tx, 1.13, .465, .09, .105, .057);
    cyl(brass, tx, 1.165, .465, .056, .078, .03);
    cyl(honey, tx, 1.224, .465, .024, .034, .106);
    for (const s of [-1, 1]) {
      mesh(new T.TorusGeometry(.054, .012, 8, 26), honey, tx + s * .094, 1.331, .465);
    }
    oval(honey, tx, 1.313, .465, .111, .087, .101);
    cyl(0xffc544, tx, 1.368, .465, .124, .097, .12);
    ring(butter, tx, 1.431, .465, .122, .009);
    cyl(brass, tx, 1.429, .465, .117, .117, .003);
    oval(teak, tx, 1.357, .574, .024, .018, .007);
    for (const s of [-1, 1]) {
      oval(teak, tx + .012 * s, 1.388, .58, .008, .012, .005);
      oval(teak, tx + .031 * s, 1.375, .575, .008, .01, .005);
    }
    const gleam = new T.Group();
    group.add(gleam);
    const shine = new T.MeshBasicMaterial({ color: 0xfffce1 });
    for (let i = 0; i < 2; i++) {
      const spike = oval(shine, 0, 0, 0, .007, i ? .029 : .047, .007);
      spike.rotation.z = i * PI / 2;
      gleam.add(spike);
    }
    gleam.position.set(tx - .083, 1.434, .566);
    return {
      group,
      update(t) {
        gleam.scale.setScalar(.086 + .96 * Math.pow(.5 + .5 * sin(t * 3.7), 4));
        gleam.rotation.z = .15 * sin(t * 2);
      }
    };
  };
})();
