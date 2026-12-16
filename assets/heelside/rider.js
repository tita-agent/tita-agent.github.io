import * as T from './three.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const up = V(0, 1, 0), down = V(0, -1, 0);
const rad = Math.PI / 180;
export const phases = [0, .16, .44, .72, 1];
export function blend(a, b, t) {
  const s = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return s * s * (3 - 2 * s);
}

// Positive edge angles put the heel rail down. These are illustration keyframes.
export function angle(t) {
  return -12 + 12 * blend(0, .16, t) + 34 * blend(.16, .51, t)
    - 3 * blend(.51, .67, t) - 31 * blend(.67, .93, t) - 12 * blend(.93, 1, t);
}
export async function rider() {
  const model = await new T.GLTFLoader().loadAsync(new URL('rider.glb', import.meta.url).href);
  const parts = model.scene;
  const root = new T.Group();
  const palette = {
    ink: 0x111d32, night: 0x162947, pants: 0x254166, pocket: 0x325378,
    cloud: 0xfff4dd, orange: 0xff541c, seam: 0xd63610, yellow: 0xffbb28,
    dark: 0x0d1425, boot: 0x364964, blue: 0x1145f3, lime: 0xd6ff4d, edge: 0xff4915,
    glass: 0xff8a12
  };
  const paints = {};
  for (const [name, color] of Object.entries(palette)) {
    paints[name] = new T.MeshStandardMaterial({ color, roughness: .77 });
  }
  paints.glass.roughness = .19;
  paints.glass.metalness = .25;
  paints.ink.roughness = .43;
  paints.edge.emissive.set(0xff3300);
  paints.yellow.emissive.set(0x692600);
  // Reflect a bright mountain horizon in the curved visor.
  const lens = parts.getObjectByName('lens').geometry;
  const hues = [];
  for (let i = 0; i < lens.attributes.position.count; i++) {
    const v = lens.attributes.position.getY(i);
    const color = new T.Color(v > .17 ? 0xffec8d : v > .135 ? 0xff9917 : v > .11 ? 0xff3e04 : 0x87203d);
    hues.push(color.r, color.g, color.b);
  }
  lens.setAttribute('color', new T.Float32BufferAttribute(hues, 3));
  paints.glass.color.set(0xffffff);
  paints.glass.vertexColors = true;
  paints.glass.emissive.set(0x612000);

  function group(parent, colors) {
    const g = new T.Group();
    parent.add(g);
    for (const [name, paint] of Object.entries(colors)) {
      const m = new T.Mesh(parts.getObjectByName(name).geometry, paints[paint]);
      m.name = name;
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    return g;
  }
  const board = group(root, { base:'ink', deck:'blue', stripe:'lime', stripeThin:'cloud', tail:'lime', baseMark:'blue', baseTrim:'lime', edge:'edge' });
  const coat = group(root, { hips:'pants', hem:'seam', coat:'orange', yoke:'cloud', zip:'ink',
    pull:'yellow', frontPocket:'orange', pocketLip:'seam', patch:'ink', hood:'orange', collar:'orange' });
  const head = group(coat, { mask:'night', helmet:'ink', brim:'dark', headBand:'cloud', frame:'dark', lens:'glass' });
  head.position.set(0, .53, .022);
  const sides = [-1, 1].map(sign => {
    const foot = group(board, { pad:'dark', highback:'blue', sole:'cloud', toe:'boot',
      strap:'ink', toeBand:'lime', buckle:'yellow' });
    foot.position.x = sign * .27;
    foot.rotation.y = rad * (sign > 0 ? 15 : -12);
    const shin = group(root, { shin:'pants', cuff:'night' });
    const thigh = group(root, { thigh:'pants', pouch:'pocket', flap:'night' });
    thigh.scale.x = sign;
    const arm = group(root, { arm:'orange', shoulder:'cloud', armTrim:'night' });
    const sleeve = group(root, { sleeve:'orange', band:'ink' });
    const hand = group(root, { glove:'ink', thumb:'ink' });
    hand.scale.x = -sign;
    group(head, { ear:'night', vent:'dark' }).scale.x = sign;
    return { sign, foot, shin, thigh, arm, sleeve, hand };
  });

  // Aim a segment's long axis at the next joint, keeping its local attachment point fixed.
  function point(part, start, end, axis, length) {
    const dir = end.clone().sub(start);
    part.position.copy(start);
    part.scale.y = dir.length() / length;
    part.quaternion.setFromUnitVectors(axis, dir.normalize());
  }

  function pose(t) {
    const a = angle(t) * rad;
    const k = a / (34 * rad);
    const load = Math.sin(Math.PI * blend(.15, .95, t));
    const lead = .035 * Math.sin(2 * Math.PI * t);
    board.rotation.x = -a;
    board.position.y = .136 * Math.abs(Math.sin(a)) + .003;
    paints.edge.emissiveIntensity = .12 + .82 * Math.max(0, k);
    coat.position.set(lead, .846 - .082 * k - .056 * load, -.095 - .425 * k);
    coat.rotation.set(.13 + .18 * k, .12 + .075 * k, -.025 - lead, 'YXZ');
    head.rotation.set(.025 - .04 * k, 1.02 + .18 * Math.sin(t * Math.PI), -.039, 'YXZ');
    coat.updateMatrix();
    board.updateMatrix();

    for (const { sign:s, foot, shin, thigh, arm, sleeve, hand } of sides) {
      // Two-bone IK. Keep the boots on the board and let the knees track the duck stance.
      foot.updateMatrix();
      const ankle = V(0,.157,-.026).applyMatrix4(foot.matrix).applyMatrix4(board.matrix);
      const hip = V(s * .11,0,0).applyMatrix4(coat.matrix);
      const axis = hip.clone().sub(ankle);
      const distance = axis.length();
      axis.normalize();
      const pole = V(Math.sin(foot.rotation.y), 0, Math.cos(foot.rotation.y));
      pole.addScaledVector(axis, -axis.dot(pole)).normalize();
      const reach = (.409 ** 2 - .43 ** 2 + distance ** 2) / (2 * distance);
      const knee = ankle.clone().addScaledVector(axis, reach)
        .addScaledVector(pole, Math.sqrt(Math.max(0, .409 ** 2 - reach ** 2)));
      point(shin, ankle, knee, up, .409);
      point(thigh, knee, hip, up, .43);
      const shoulder = V(s * .207,.437,.002).applyMatrix4(coat.matrix);
      const front = s > 0;
      const elbow = shoulder.clone().addScaledVector(
        V(s * (.83 + load * .3), front ? -.86 : -1.13, front ? .15 : -.19).normalize(), .312);
      const wrist = elbow.clone().addScaledVector(
        V(s * (.73 + load * .2), front ? -.53 + load * .33 : -.66, front ? .24 : .44).normalize(), .275);
      point(arm, shoulder, elbow, down, .314);
      point(sleeve, elbow, wrist, down, .275);
      hand.position.copy(wrist);
      hand.quaternion.copy(sleeve.quaternion);
      hand.rotateX(.18);
    }
    return { hipZ: coat.position.z, angle: a };
  }
  return { root, pose };
}
