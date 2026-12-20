// Lunch run • local coordinates are metres, wheels rolling towards -Z.
// Each articulated part is one indexed mesh, including its painted details.
(() => {
  "use strict";
  const T = THREE;
  const { PI, sin, cos, sqrt, min, max } = Math;
  const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const Y = vec(0, 1, 0), sides = [-1, 1];
  const sphere = n => new T.SphereGeometry(1, n, Math.round(n * .67));
  const shapes = new Map(), cube = new T.BoxGeometry();
  function primitive(key, make) {
    if (!shapes.has(key)) shapes.set(key, make());
    return shapes.get(key);
  }
  const dark = 0x242333, metal = 0xb4bec8, pearl = 0xfff5d9, gold = 0xffbc38;
  const skin = 0xf6b389, hair = 0x30202b, wave = 0x4d3036;
  const tabby = 0xf69a36, stripe = 0xb94e21, cream = 0xffdb93;
  const siamese = 0xeacc9d, cocoa = 0x4a3237, rose = 0xfa797a;
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .73 });

  function joint(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (parent) parent.add(g);
    return g;
  }

  function part(parent, name, draw) {
    const p = [], n = [], c = [], indices = [];
    const v = vec(), u = vec(), matrix = new T.Matrix4(), normal = new T.Matrix3();
    const rot = new T.Quaternion(), tint = new T.Color();
    function stamp(shape, color, origin, scale, rotation = [0, 0, 0]) {
      if (rotation.isQuaternion) rot.copy(rotation);
      else rot.setFromEuler(new T.Euler(...rotation));
      matrix.compose(vec(...origin), rot, vec(...scale));
      normal.getNormalMatrix(matrix);
      const first = p.length / 3;
      const { position, normal: normals } = shape.attributes;
      const painted = typeof color === "function";
      if (!painted) tint.setHex(color);
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i);
        if (painted) tint.set(color(v.x, v.y, v.z, i));
        v.applyMatrix4(matrix);
        u.fromBufferAttribute(normals, i).applyNormalMatrix(normal);
        p.push(v.x, v.y, v.z);
        n.push(u.x, u.y, u.z);
        c.push(tint.r, tint.g, tint.b);
      }
      const id = shape.index.array;
      for (let i = 0; i < id.length; i++) indices.push(first + id[i]);
    }
    const ball = (col, x, y, z, rx, ry = rx, rz = rx, rotation, detail = 10) =>
      stamp(primitive(detail, () => sphere(detail)), col, [x, y, z], [rx, ry, rz], rotation);
    const box = (col, x, y, z, w, h, d, rotation) =>
      stamp(cube, col, [x, y, z], [w, h, d], rotation);
    function rod(col, a, b, bottom, top = bottom, detail = 8) {
      const axis = vec(...b).sub(vec(...a)), len = axis.length();
      const key = [top, bottom, detail].join();
      const shape = primitive(key, () => new T.CylinderGeometry(top, bottom, 1, detail));
      stamp(shape, col, a.map((q, i) => (q + b[i]) / 2), [1, len, 1],
        new T.Quaternion().setFromUnitVectors(Y, axis.normalize()));
    }
    function tube(col, points, radius, steps = 10, facets = 6) {
      const path = new T.CatmullRomCurve3(points.map(a => vec(...a)));
      stamp(new T.TubeGeometry(path, steps, radius, facets), col, [0, 0, 0], [1, 1, 1]);
    }
    function ring(col, center, r, width, arc = 2 * PI, offset = 0) {
      // Positive offset starts at the top of the wheel and runs towards the rear.
      stamp(new T.TorusGeometry(r, width, 8, Math.ceil(36 * arc / (PI * 2)), arc),
        col, center, [1, 1, 1], [PI / 2 + offset, PI / 2, 0]);
    }
    draw({ stamp, ball, box, rod, tube, ring });
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    const mesh = new T.Mesh(geo, material);
    mesh.name = name;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // The two orange utility bikes share the long wheelbase, diagonal top tube,
  // bright headlamp, reflectors and small rear rack of the bikes in the garage.
  function bicycle(parent, bike) {
    const { cat, nova, color, radius: r, axle: z, crank, pedal, grip, hip } = bike;
    const front = joint(parent, 0, 0, -z);
    function wheel(base, offset) {
      const tire = cat ? .044 : .038, rim = r - 2 * tire;
      const wheel = part(base, "wheel", ({ rod, ring, ball }) => {
        ring(0x262534, [0, 0, 0], r - tire, tire);
        ring(cat ? color : metal, [0, 0, 0], rim, .017);
        for (const side of sides) {
          ring(cat ? pearl : 0x797882, [side * tire * .77, 0, 0], rim + .018, cat ? .009 : .005);
          for (let i = 0; i < 6; i++) {
            const a = PI * (i + (side > 0 ? 0 : .5)) / 3;
            rod(metal, [side * .044, 0, 0], [0, rim * cos(a), rim * sin(a)], .0045, .0045, 4);
          }
        }
        rod(dark, [-.086, 0, 0], [.086, 0, 0], .034, .034, 12);
        rod(metal, [-.093, 0, 0], [.093, 0, 0], .022);
        ball(gold, 0, rim * .72, 0, .013, .031, .014);
      });
      wheel.position.set(0, r, offset);
      return wheel;
    }
    const backWheel = wheel(parent, z), frontWheel = wheel(front, 0);
    const seatY = hip.y - .11, seatZ = hip.z;
    const headset = [0, grip.y - .26, -z + .15], post = [0, seatY - .105, seatZ];
    const leather = nova ? 0x973958 : cat ? 0x113a4b : dark;
    part(parent, "frame", ({ box, ball, rod, tube, ring }) => {
      const hub = [0, crank, 0];
      rod(color, hub, headset, .047, .042);
      rod(color, hub, post, .032);
      rod(metal, post, [0, seatY, seatZ], .024);
      rod(leather, post, [0, post[1] + .028, seatZ], .036);
      if (!nova) rod(color, [0, seatY - .18, seatZ - .02], [0, headset[1] - .038, headset[2]], .023);
      ball(leather, 0, seatY, seatZ, .101, .046, .151);
      ball(leather, 0, seatY - .004, seatZ - .092, .068, .033, .105);
      for (const s of sides) {
        rod(color, [s * .07, r, z], [s * .039, crank, 0], .018);
        rod(color, [s * .07, r, z], post, .016);
        const dy = .058 * s;
        rod(0x423c44, [.064, crank + dy * 1.4, 0], [.064, r + dy * .62, z], .009);
      }
      rod(dark, [-.054, crank, 0], [.064, crank, 0], .086, .086, 16);
      rod(metal, [-.068, crank, 0], [.074, crank, 0], .054, .054, 16);
      const high = r * 2 + .066, end = z + (cat ? .206 : .252);
      if (!cat) {
        for (const s of sides) {
          rod(color, [s * .08, high, .193], [s * .08, high, end], .019);
          for (const offset of [-.112, .21])
            rod(color, [s * .08, high, z + offset], [s * .073, r, z], .011);
        }
        for (let i = 1; i < 6; i++) {
          const pos = .217 + (end - .217) * i / 5;
          rod(color, [-.08, high, pos], [.08, high, pos], .015);
        }
        // Folded stand.
        rod(metal, [-.072, crank, .119], [-.107, r * .82, .42], .012);
        box(dark, -.107, r * .82, .42, .038, .043, .045);
      } else {
        // A tiny mudguard carries the cats' rear light.
        ring(color, [0, r, z], r + .019, .022, 2, -1.23);
        tube(color, [[0, high - .067, z], [0, high - .062, z + .098],
          [0, high - .062, end]], .021);
      }
      box(dark, 0, high - .039, end, .143, .087, .043);
      box(0xff3340, 0, high - .039, end + .023, .119, .061, .022);
      box(0xffabb3, 0, high - .023, end + .036, .096, .012, .005);
    });
    const barZ = grip.z + z;
    part(front, "fork and handlebars", ({ tube, ball, rod, ring }) => {
      const headY = headset[1];
      if (nova) ring(color, [0, r, 0], r + .017, .02, 1.79, -.65);
      for (const s of sides) {
        tube(color, [[s * .071, r, 0], [s * .066, r + .128, .06],
          [s * .055, headY - .09, .112], [0, headY - .04, .121]], .023, 6);
        tube(metal, [[0, grip.y - .061, barZ - .073],
          [s * .127, grip.y - .05, barZ - .068],
          [s * (grip.x - .071), grip.y, barZ], [s * (grip.x + .08), grip.y, barZ]], .019, 8);
        rod(leather, [s * (grip.x - .068), grip.y, barZ], [s * (grip.x + .084), grip.y, barZ], .032);
        rod(color, [s * (grip.x + .077), grip.y, barZ], [s * (grip.x + .088), grip.y, barZ], .034);
        tube(dark, [[s * (grip.x - .086), grip.y - .01, barZ], [s * .143, grip.y - .19, -.017],
          [s * .012, headY - .042, .121]], .006, 8, 4);
      }
      rod(color, [0, headY - .062, .113], [0, headY + .083, .158], .048, .042);
      rod(metal, [0, headY + .083, .158], [0, grip.y - .06, barZ - .073], .027);
      // Lamp, petal trim and the little brass bell.
      const lampY = headY + .092;
      ball(dark, 0, lampY, .075, .074, .074, .072);
      ball(0xffef9c, 0, lampY, .021, .056, .056, .024);
      if (nova) {
        for (let i = 0; i < 7; i++) {
          const a = i * PI * 2 / 7;
          ball(pearl, sin(a) * .068, lampY + cos(a) * .068, .044, .029, .029, .026, undefined, 7);
        }
      }
      ball(gold, -.137, grip.y + .014, barZ - .064, .042, .038, .042);
      rod(dark, [-.137, grip.y - .017, barZ - .064], [-.137, grip.y - .039, barZ - .064], .042);
    });
    const arms = part(parent, "cranks", ({ rod }) => {
      for (const s of sides) {
        rod(metal, [s * .083, 0, 0], [s * .093, 0, -pedal * s], .026, .018);
        rod(dark, [s * .092, 0, -pedal * s], [s * .187, 0, -pedal * s], .015);
      }
    });
    arms.position.y = crank;
    return (phase, steer) => {
      front.rotation.y = steer;
      frontWheel.rotation.x = backWheel.rotation.x = -phase * (cat ? 3.15 : 2.8);
      arms.rotation.x = -phase;
    };
  }

  function catFace(head, nova) {
    const muzzle = nova ? 0x855754 : 0xffe7b8;
    const whisker = nova ? 0xffedc6 : 0x75412c;
    const fur = nova ? siamese : tabby;
    // Paint wraparound markings directly on a rounded skull. Nova's dark
    // points fade into the cheeks. Epsilon's stripes continue over his crown.
    const warm = new T.Color(fur), darkFur = new T.Color(nova ? cocoa : stripe), blend = new T.Color();
    function coat(x, y, z) {
      if (nova) {
        const mask = -z - .46 - .55 * y - .28 * Math.abs(x);
        return blend.copy(warm).lerp(darkFur, min(1, max(0, mask * 4 + .15)));
      }
      const ridge = y - .2 * z;
      const a = Math.abs(x);
      if (ridge > .44 && (a < .194 * (ridge - .44) ||
            (ridge > .61 && Math.abs(a - .34 + z * .068) < .23 * (ridge - .61)))) return stripe;
      if (a > .75 && z < .26 && (Math.abs(y - .14 * z) < .12 * (a - .55)
          || Math.abs(y + .205 - .046 * z) < .13 * (a - .62))) return stripe;
      return fur;
    }
    part(head, "mask, ears and whiskers", ({ ball, rod, tube, stamp }) => {
      ball(coat, 0, 0, 0, .33, .258, .266, undefined, 52);
      for (const s of sides) {
        const ear = primitive("ear" + s, () => {
          const g = sphere(22), a = g.attributes.position;
          for (let i = 0; i < a.count; i++) {
            const y = a.getY(i);
            a.setXYZ(i, a.getX(i) * (.92 - .64 * y) + s * .396 * y, y, a.getZ(i) * (1 - .51 * y));
          }
          g.computeVertexNormals();
          return g;
        });
        const outer = nova ? cocoa : 0xe97d30;
        const paint = (x, y, z) => z < -.64 + .39 * y && y < .75 && y > -.55 ?
          (y > 0 ? 0xf69582 : 0xcd6968) : outer;
        stamp(ear, paint, [.219 * s, .207, -.005], [.107, .177, .088]);
        ball(muzzle, .055 * s, -.096, -.244, .087, .068, .048, undefined, 16);
        for (let i = 0; i < 3; i++) {
          const y = -.076 - i * .028;
          rod(whisker, [.097 * s, y, -.274], [s * (.443 - .011 * i), y + .057 * (1 - i), -.242], .005, .0018, 5);
        }
        tube(dark, [[0, -.104, -.29], [.019 * s, -.12, -.292],
          [.045 * s, -.122, -.292], [.064 * s, -.109, -.292]], .0055, 6);
      }
      ball(muzzle, 0, -.134, -.225, .086, .054, .044);
      ball(nova ? 0xde8085 : 0xed7573, 0, -.071, -.292, .042, .025, .025, undefined, 14);
      ball(nova ? 0xde8085 : 0xed7573, 0, -.087, -.293, .023, .018, .02);
      ball(0xffb6a5, .013, -.062, -.313, .012, .006, .004);
    });
    const eyes = part(head, "eyes", ({ ball }) => {
      for (const s of sides) {
        const angle = [0, -.32 * s, 0];
        ball(0x30212b, s * .133, 0, -.232, .086, .095, .037, angle, 16);
        ball(nova ? 0x7bdeff : 0x9bca58, s * .136, -.002, -.239, .078, .085, .036, angle, 16);
        ball(0x211927, s * .135, .004, -.249, .056, .074, .034, angle, 16);
        ball(0xffffff, s * .139 + .022, .038, -.282 + .008 * s, .021, .022, .009, angle);
        ball(0xfff8eb, s * .138 - .024, -.024, -.277 - .008 * s, .0085);
      }
    });
    eyes.position.y = .02;
    return eyes;
  }

  function humanFace(head, brian) {
    part(head, "portrait", ({ ball, tube, rod, stamp }) => {
      const frame = brian ? 0x0c1a34 : 0x2c1929;
      const glass = (x, y) => y > .24 ? (brian ? 0x265582 : 0x59425b)
        : (brian ? 0x122c52 : 0x33223c);
      const glint = brian ? 0xa8e8ff : 0xf9ccd1;
      ball(hair, 0, .012, .069, .224, .239, .204, undefined, 22);
      ball(skin, 0, -.008, 0, .212, .232, .207, undefined, 24);
      ball(skin, 0, -.093, -.044, .181, .154, .157, undefined, 18);
      ball(0xf2a07a, 0, -.056, -.204, .036, .033, .037);
      tube(0x873839, [[-.071, -.096, -.19], [-.037, -.121, -.2], [0, -.126, -.201],
        [.037, -.121, -.2], [.071, -.096, -.19]], .009, 10);
      rod(frame, [-.056, .025, -.221], [.056, .025, -.221], .012);
      for (const s of sides) {
        ball(skin, s * .214, -.034, -.01, .038, .06, .038);
        ball(hair, s * .186, .058, -.042, .038, .09, .051);
        if (!brian) {
          ball(gold, s * .224, -.088, -.036, .026);
          ball(0xfa967e, s * .135, -.063, -.15, .037, .018, .008, [0, -s * .66, 0]);
        }
        const x = s * .105;
        const angle = [0, -.31 * s, .09 * s];
        rod(frame, [s * .188, .033, -.16], [s * .222, .014, -.012], .013);
        ball(frame, x, .012, -.19, .11, .086, .031, angle, 20);
        ball(glass, x + s * .004, .014, -.201, .093, .072, .028, angle, 18);
        rod(glint, [x - .038, .004, -.229 - .009 * s], [x + .008, .048, -.229 + .003 * s], .008);
        rod(glint, [x - .014, -.005, -.231 - .004 * s], [x + .014, .023, -.231 + .004 * s], .004);
        ball(gold, s * .195, .037, -.18, .008);
      }
      if (brian) {
        // Cap with a stitched bill, panel piping and a golden sun patch.
        const cap = 0xfff7dc, seam = 0xe4cea7;
        const crown = primitive("cap", () => new T.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2));
        stamp(crown, cap, [0, .113, .022], [.249, .191, .243]);
        ball(seam, 0, .112, .02, .249, .021, .244, undefined, 24);
        ball(seam, 0, .119, -.17, .226, .024, .18, [.08, 0, 0], 20);
        ball(cap, 0, .126, -.172, .225, .023, .179, [.08, 0, 0], 20);
        ball(seam, 0, .305, .022, .025, .016, .025);
        for (let k = 0; k < 6; k++) {
          const angle = k * PI / 3 + PI / 6;
          const points = Array.from({ length: 9 }, (_, i) => {
            const a = i * PI / 16;
            return [.248 * sin(a) * sin(angle), .113 + .191 * cos(a), .022 + .243 * sin(a) * cos(angle)];
          });
          tube(seam, points, .004, 12, 4);
        }
        ball(0xe9762e, 0, .207, -.192, .047, .047, .01, [.55, 0, 0], 14);
        ball(gold, 0, .21, -.198, .034, .034, .01, [.55, 0, 0], 12);
      } else {
        ball(hair, 0, .164, .02, .23, .133, .201, undefined, 18);
        ball(hair, -.091, .167, -.117, .161, .078, .076, [0, .48, .41], 18);
        ball(wave, -.089, .207, -.126, .127, .039, .061, [0, .45, .35], 16);
        ball(hair, .12, .158, -.114, .124, .077, .062, [0, -.49, -.55], 16);
        ball(0xe9463a, 0, .217, .184, .152, .103, .099, [.5, 0, 0], 14);
        ball(hair, 0, .257, .239, .15, .123, .131, undefined, 18);
        for (let i = 0; i < 8; i++) {
          const a = i * PI / 4;
          ball(i % 2 ? wave : hair, .093 * sin(a), .254 + .079 * cos(a), .278, .073, .07, .083);
        }
      }
    });
  }

  function accessories(body, bike) {
    const { cat, nova, brian, color } = bike;
    const cloth = brian ? 0x343d3c : 0xfff5d9;
    const seam = brian ? 0x232d32 : 0xe9d4b5;
    const scarf = nova ? 0xe02d69 : 0x008e92;
    part(body, "torso", ({ ball, rod, tube, box }) => {
      if (cat) {
        const fur = nova ? siamese : tabby;
        ball(fur, 0, .13, 0, .185, .227, .176, undefined, 18);
        ball(fur, 0, .275, 0, .177, .194, .159, undefined, 16);
        ball(nova ? 0xffefca : cream, 0, .217, -.106, .136, .168, .086, undefined, 16);
        if (!nova) {
          for (const y of [.057, .122, .19])
            tube(stripe, [[-.175, y - .023, .049], [-.122, y, .126],
              [0, y + .016, .164], [.122, y, .126], [.175, y - .023, .049]], .017, 10);
        }
        ball(scarf, 0, .318, 0, .213, .084, .195, undefined, 20);
        ball(scarf, .127, .291, .166, .074, .057, .073);
        ball(gold, 0, .269, -.19, .043, .048, .016);
        ball(0xffed9a, .009, .278, -.206, .013);
      } else {
        rod(skin, [0, .395, 0], [0, .573, -.024], .099, .087);
        ball(cloth, 0, .169, 0, .221, .202, .168, undefined, 18);
        ball(cloth, 0, .312, 0, .233, .187, .179, undefined, 18);
        ball(seam, 0, .065, 0, .213, .051, .158);
        ball(seam, 0, .448, 0, .151, .064, .127);
        if (brian) rod(metal, [0, .071, -.151], [0, .355, -.18], .008);
        // Tiny daypack on the rider's back. The paw badge belongs to the pair.
        const bag = brian ? 0xd28b34 : 0x33817d;
        const edge = brian ? 0x854b2e : 0x164457;
        for (const s of sides) tube(edge, [[s * .134, .25, .155], [s * .167, .447, .057],
          [s * .156, .449, -.05], [s * .144, .3, -.144], [s * .19, .18, -.087],
          [s * .182, .15, .11]], .022, 15);
        ball(edge, 0, .238, .173, .189, .21, .094, undefined, 16);
        ball(bag, 0, .237, .199, .182, .196, .098, undefined, 16);
        box(edge, 0, .181, .282, .244, .021, .01);
        box(gold, .086, .159, .294, .022, .035, .012);
        ball(pearl, 0, .256, .297, .035, .027, .009);
        for (const s of sides) {
          ball(pearl, s * .016, .302, .292, .012, .016, .009);
          ball(pearl, s * .044, .282, .292, .011, .014, .009);
        }
      }
    });
    if (!cat) return;
    // A short pair of scarf ends streaming from the knot, with a cream stripe.
    const stream = part(body, "scarf ends", ({ stamp }) => {
      for (const s of sides) {
        const length = s === 1 ? .57 : .416;
        const geo = new T.BoxGeometry(1, 1, 1, 1, 1, 16);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const f = pos.getZ(i) + .5;
          pos.setXYZ(i, pos.getX(i) * .102 + .185 * f + .09 * s * f,
            pos.getY(i) * .015 + .036 * sin(8 * f + s) - f * (.085 - .047 * s),
            f * length - .038 * Math.abs(pos.getX(i)) * f);
        }
        geo.computeVertexNormals();
        stamp(geo, (x, y, z) => z > length * .746 && z < length * .878 ? pearl : scarf,
          [0, 0, 0], [1, 1, 1]);
      }
    });
    stream.position.set(.137, .306, .171);
    return stream;
  }

  function catTail(parent, nova) {
    const tail = part(parent, "tail", ({ stamp, ball }) => {
      const path = new T.CatmullRomCurve3([
        vec(0, 0, 0), vec(-.109, -.028, .201), vec(-.27, .02, .367),
        vec(-.389, .193, .455), vec(-.426, .32, .47), vec(-.386, .409, .487),
        vec(-.297, .413, .487)
      ]);
      const rad = nova ? .049 : .06;
      const paint = (x, y, z, i) => {
        if (nova) return cocoa;
        const band = Math.floor(i / (11 * 3));
        return band >= 9 ? cream : band % 2 ? stripe : tabby;
      };
      stamp(new T.TubeGeometry(path, 30, rad, 10), paint, [0, 0, 0], [1, 1, 1]);
      ball(nova ? cocoa : cream, -.297, .413, .487, rad);
    });
    tail.position.set(0, .041, .114);
    return tail;
  }

  // All limbs use the same two-link solver. The preferred bend points forward
  // for a bent knee and down and out for each elbow. The hands follow the
  // steering stem exactly, and the soles stay on the rotating pedal spindles.
  function limb(base, length, label, drawA, drawB) {
    const a = part(base, label, drawA), b = part(base, label, drawB);
    const bend = vec(), axis = vec(), span = vec();
    function link(mesh, start, end) {
      span.subVectors(end, start);
      mesh.scale.y = span.length() / length;
      mesh.position.copy(start);
      mesh.quaternion.setFromUnitVectors(Y, span.normalize());
    }
    return (start, end, x, y, z) => {
      axis.subVectors(end, start);
      const d = axis.length();
      axis.normalize();
      bend.set(x, y, z);
      bend.addScaledVector(axis, -bend.dot(axis)).normalize();
      bend.multiplyScalar(sqrt(max(0, length * length - d * d * .25)));
      bend.addScaledVector(axis, d * .5).add(start);
      link(a, start, bend);
      link(b, bend, end);
    };
  }

  function legs(base, bike, s) {
    const { cat, nova, brian, hip, pedal, crank } = bike;
    const upper = cat ? nova ? siamese : tabby : brian ? 0x74704f : 0xb3a29e;
    const cuff = cat ? nova ? cocoa : 0xe77e29 : brian ? 0x57553e : 0x8a797c;
    const paw = nova ? cocoa : cream, shoe = brian ? 0x254055 : 0x992f46;
    const start = vec(.113 * s, 0, .004), ankle = vec();
    const l = cat ? .282 : .405;
    const solve = limb(base, l, "leg", ({ ball, rod }) => {
      ball(upper, 0, 0, 0, .104);
      rod(upper, [0, 0, 0], [0, l, 0], .107, .081, 12);
      ball(upper, 0, l, 0, .081);
    }, ({ rod }) => {
      rod(upper, [0, 0, 0], [0, l * .72, 0], .081, .061, 12);
      rod(cuff, [0, l * .71, 0], [0, l * .846, 0], .065, .062, 10);
      rod(cat ? paw : pearl, [0, l * .82, 0], [0, l, 0], .051, .047);
    });
    const foot = part(base, "pedal and foot", ({ ball, box, rod }) => {
      box(dark, 0, 0, 0, .125, .029, .123);
      box(gold, 0, 0, .062, .085, .018, .009);
      if (cat) {
        ball(paw, 0, .066, .008, .075, .061, .103);
        for (let i = -1; i <= 1; i++) ball(paw, i * .039, .052, -.057, .032, .037, .054);
      } else {
        ball(pearl, 0, .045, .039, .074, .036, .149);
        ball(shoe, 0, .081, .038, .071, .051, .14);
        ball(shoe, 0, .112, .097, .07, .055, .077);
        rod(pearl, [s * .068, .075, .013], [s * .063, .116, .099], .01);
      }
    });
    return (phase, height, seated) => {
      const y = crank - s * pedal * sin(phase), z = -s * pedal * cos(phase);
      const pitch = .114 * s * cos(phase) - .034;
      foot.position.set(.157 * s, y, z);
      foot.rotation.x = pitch;
      foot.visible = !seated;
      ankle.set(0, cat ? .092 : .132, cat ? .043 : .094)
        .applyQuaternion(foot.quaternion).add(foot.position);
      start.y = height;
      start.z = hip.z;
      if (seated) ankle.set(.155 * s, .33, -.14);
      solve(start, ankle, s * .133, 0, -1);
    };
  }

  function arms(base, bike, s) {
    const { cat, nova, brian, grip, axle } = bike;
    const fur = cat ? (nova ? siamese : tabby) : brian ? 0x343d3c : skin;
    const point = cat ? (nova ? cocoa : tabby) : brian ? 0x242b2d : skin;
    const paw = cat ? (nova ? cocoa : cream) : skin;
    const l = cat ? .236 : .313;
    const solve = limb(base, l, "arm", ({ rod, ball }) => {
      ball(fur, 0, 0, 0, .083);
      rod(fur, [0, 0, 0], [0, l, 0], .084, .059, 12);
      if (!cat && !brian) rod(pearl, [0, 0, 0], [0, l * .51, 0], .088, .082, 12);
      ball(fur, 0, l, 0, .06);
    }, ({ rod }) => {
      rod(fur, [0, 0, 0], [0, .79 * l, 0], .061, .05, 10);
      rod(point, [0, .73 * l, 0], [0, l, 0], .055, .046, 10);
      if (!cat && s < 0) rod(dark, [0, .744 * l, 0], [0, .886 * l, 0], .057);
    });
    const hand = part(base, "grip", ({ ball }) => {
      ball(paw, 0, 0, 0, .072, .058, .061);
      for (let i = -1; i <= 1; i++) ball(paw, .036 * i, -.008, -.04, .027, .035, .032);
      if (!cat) ball(skin, s * -.05, -.019, -.011, .025, .04, .057);
    });
    const shoulder = vec(), target = vec();
    return (body, steering, finish, clock, seated) => {
      shoulder.set(s * (cat ? .139 : .194), cat ? .238 : .394, -.019)
        .applyQuaternion(body.quaternion).add(body.position);
      if (finish && s === 1) {
        target.copy(shoulder).add(vec(cat ? .315 : .32, (cat ? .32 : .46) + .061 * sin(clock * 9), -.131));
      } else if (seated) {
        target.set(s * (cat ? .207 : .276), 1.158, -.291);
      } else {
        target.set(s * grip.x, grip.y + .014, grip.z + axle).applyAxisAngle(Y, steering);
        target.z -= axle;
      }
      hand.position.copy(target);
      hand.rotation.y = steering;
      solve(shoulder, target, .58 * s, -1, .66);
    };
  }

  window.makeRider = function makeRider(name) {
    const brian = name === "Brian", nova = name === "Nova", cat = nova || name === "Epsilon";
    const bike = {
      brian, nova, cat,
      color: nova ? 0xef3475 : cat ? 0x00aca6 : 0xf27727,
      radius: cat ? .26 : .34, axle: cat ? .434 : .58,
      crank: cat ? .25 : .304, pedal: cat ? .13 : .172,
      grip: cat ? vec(.246, .901, -.318) : vec(.296, 1.107, -.437),
      hip: cat ? vec(0, .741, .141) : vec(0, 1.003, .186)
    };
    const group = joint(), roll = joint(group), frame = joint(roll);
    const body = joint(roll), head = joint(body, 0, cat ? .543 : .698, -.046);
    const ride = bicycle(frame, bike);
    const stream = accessories(body, bike);
    const tail = cat && catTail(body, nova);
    const eyes = cat ? catFace(head, nova) : humanFace(head, brian);
    const feet = sides.map(s => legs(roll, bike, s));
    const hands = sides.map(s => arms(roll, bike, s));
    const seed = nova ? 1.2 : brian ? 3 : cat ? 0 : 4.3;
    let seated = false;
    group.name = name;
    function podium(on) {
      seated = !!on;
      frame.visible = !on;
      if (tail) tail.visible = stream.visible = !on;
    }
    function animate(t = 0, phase = 0, lean = 0, speed = 0, boost = 0, finish = false) {
      const clock = t + seed, race = min(1, speed / 6);
      const crouch = seated || finish ? 0 : .23 + .182 * race + boost * .22;
      const steer = seated ? 0 : -.37 * lean;
      const cadence = race * sin(phase);
      roll.rotation.z = seated ? 0 : -lean;
      ride(phase, steer);
      body.position.copy(bike.hip);
      if (seated) body.position.y = .924;
      body.position.y += .005 * sin(clock * 2.69) + .012 * cadence * cadence;
      body.rotation.set(-crouch, .045 * cadence, .038 * cadence);
      head.rotation.set(crouch - .019 + .029 * sin(clock * 2.1) + .026 * cadence - .09 * boost,
        -.69 * lean + (.185 - .152 * race) * sin(clock * 1.56),
        lean * .39 + .048 * sin(clock * 2.26));
      if (cat) {
        eyes.scale.y = max(.044, min(1, Math.abs(clock % 4.27 - 3.06) * 15));
        tail.rotation.set(-.06 - .096 * sin(clock * 3.67) + .36 * boost, .25 * sin(clock * 2.24) - .44 * lean, .16 * cadence);
        stream.rotation.set(.63 - .89 * race - .12 * boost + (.102 + .15 * race) * sin(clock * 11.7),
          -.6 * lean + .158 * sin(clock * 9.1), .31 * cos(clock * 7.1));
      }
      for (let i = 0; i < 2; i++) {
        feet[i](phase, body.position.y, seated);
        hands[i](body, steer, finish, clock, seated);
      }
    }
    animate();
    return { group, animate, podium };
  };
})();
