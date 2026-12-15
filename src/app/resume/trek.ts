import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const V = T.Vector3,
  pi = Math.PI,
  up = new V(0, 1, 0);
const smooth = (x: number, a: number, b: number) =>
  T.MathUtils.smoothstep(x, a, b);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const forward = (a: number) => new V(Math.sin(a), 0, Math.cos(a));

// Routes and decks share an arc-length coordinate, including the two paths around the shore.
export function crossing(
  a: T.Vector3,
  b: T.Vector3,
  left: number,
  right: number,
) {
  const dir = b.clone().sub(a).setY(0).normalize(),
    side = new V(dir.z, 0, -dir.x);
  const heading = Math.atan2(dir.x, dir.z);
  const exit = turn(heading - left),
    entry = turn(heading + pi - right);
  function shore(port: T.Vector3, angle: number, offset: number) {
    return new V(2.32 * Math.sin(offset), 0.115, 1.94 * Math.cos(offset))
      .applyAxisAngle(up, angle)
      .add(port);
  }
  const A = shore(a, left, exit),
    B = shore(b, right, entry);
  const length = A.distanceTo(B),
    sag = Math.min(1.25, length * 0.105);
  function deck(u: number) {
    const q = A.clone().lerp(B, u);
    q.y -= 4 * sag * u * (1 - u);
    return q;
  }
  const pieces: T.BufferGeometry[] = [];
  function paint(g: T.BufferGeometry, hex: number) {
    const geo = g.index ? g.toNonIndexed() : g;
    if (g !== geo) g.dispose();
    geo.deleteAttribute("uv");
    geo.deleteAttribute("normal");
    const color = new T.Color(hex),
      values = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < values.length; i += 3) color.toArray(values, i);
    geo.setAttribute("color", new T.BufferAttribute(values, 3));
    pieces.push(geo);
  }
  function cord(p: T.Vector3, q: T.Vector3, r: number, color: number) {
    const diff = q.clone().sub(p);
    const g = new T.CylinderGeometry(r, r, diff.length() + 0.008, 5);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(up, diff.normalize()),
    );
    paint(g.translate(...p.clone().lerp(q, 0.5).toArray()), color);
  }
  const count = Math.ceil(length / 0.255);
  for (let k = 0; k < count; k++) {
    const u = (k + 0.5) / count,
      P = deck(u),
      slope = deck((k + 1) / count).sub(deck(k / count));
    const g = new T.BoxGeometry(
      0.94 + 0.045 * Math.sin(21 * k),
      0.068,
      slope.length() * 0.82,
    );
    g.rotateX(-Math.atan2(slope.y, Math.hypot(slope.x, slope.z))).rotateY(
      heading + 0.018 * Math.sin(k * 5),
    );
    paint(
      g.translate(P.x, P.y - 0.034, P.z),
      [0xb76b34, 0xdb9850, 0xc67a3e, 0xeab463][k % 4],
    );
  }
  for (const sign of [-1, 1]) {
    const point = (u: number, h: number) =>
      deck(u)
        .addScaledVector(side, sign * 0.43)
        .addScaledVector(up, h);
    const n = Math.ceil(length / 0.62);
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        post = k === 0 || k === n;
      cord(
        point(u, -0.085),
        point(u, post ? 0.84 : 0.64),
        post ? 0.066 : 0.019,
        post ? 0x623923 : 0x845438,
      );
      if (post) cord(point(u, 0.57), point(u, 0.7), 0.078, 0xeab564);
      if (k < n)
        for (const h of [-0.063, 0.64])
          cord(point(u, h), point((k + 1) / n, h), 0.035, 0x704429);
    }
  }
  const geo = mergeGeometries(pieces);
  geo.computeVertexNormals();
  pieces.forEach((g) => g.dispose());
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ flatShading: true, vertexColors: true }),
  );
  const points: T.Vector3[] = [];
  for (let i = 0; i < 30; i++) points.push(shore(a, left, (exit * i) / 30));
  for (let i = 0; i <= 60; i++) points.push(deck(i / 60));
  for (let i = 1; i <= 30; i++)
    points.push(shore(b, right, entry * (1 - i / 30)));
  const path = new T.CatmullRomCurve3(points);
  path.arcLengthDivisions = 320;
  return { mesh, path, heading };
}

export function traveler() {
  const body = new T.Group(),
    pivot = new T.Group();
  body.add(pivot);
  const navy = 0x18324a,
    skin = 0xe49a62,
    hair = 0x281d22,
    shoe = 0xfff2ce,
    red = 0x087478,
    gold = 0xffbc37;
  function part(parent: T.Object3D, x: number, y: number, z: number) {
    const group = new T.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }
  function block(
    parent: T.Object3D,
    c: number,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const torso = part(pivot, 0, 0, 0);
  block(torso, red, 0.32, 0.38, 0.22, 0, 0.19, 0);

  body.scale.setScalar(1.13);
  const vermilion = 0xe83a21;
  function gem(
    parent: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(
      new T.DodecahedronGeometry(1),
      new T.MeshStandardMaterial({ color, flatShading: true }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  block(torso, gold, 0.044, 0.39, 0.025, 0.005, 0.19, 0.115).rotation.z = -0.59;
  block(torso, navy, 0.365, 0.09, 0.27, 0, 0.038, 0);
  block(torso, gold, 0.085, 0.085, 0.04, 0, 0.048, 0.144).rotation.z = 0.78;
  gem(torso, vermilion, 0, 0.36, 0, 0.254, 0.09, 0.195);
  const scarf = Array.from({ length: 9 }, (_, k) =>
    block(
      torso,
      k === 7 ? gold : vermilion,
      0.118,
      0.108 - 0.004 * k,
      0.029,
      0,
      0,
      0,
    ),
  );
  const head = part(torso, 0, 0.398, 0);
  gem(head, skin, 0, 0.18, 0.015, 0.247, 0.244, 0.236);
  gem(head, navy, 0, 0.273, -0.042, 0.269, 0.244, 0.247);
  for (let k = -2; k <= 2; k++) {
    const lock = gem(
      head,
      k === 1 ? 0xffdf9a : 0xfff1cf,
      k * 0.087,
      0.398 - 0.017 * k * k,
      0.078,
      0.092,
      0.196,
      0.135,
    );
    lock.rotation.z = -0.85 + k * 0.105;
    lock.rotation.x = -0.36;
  }
  gem(head, navy, -0.147, 0.304, 0.126, 0.098, 0.147, 0.089).rotation.z = -0.57;
  gem(head, gold, -0.229, 0.122, 0.019, 0.04, 0.067, 0.04);

  head.scale.setScalar(1.22);
  const grin = part(head, 0, 0.096, 0.223);
  grin.rotation.z = 0.12;
  gem(grin, hair, 0, 0, 0, 0.101, 0.048, 0.022);
  block(grin, shoe, 0.141, 0.021, 0.013, 0, 0.013, 0.019);
  const eyes: T.Group[] = [],
    pupils: T.Mesh[] = [];
  const fire = part(body, 0, 0, 0);
  const core = new T.Mesh(
    new T.OctahedronGeometry(0.105),
    new T.MeshBasicMaterial({ color: 0xff8a12 }),
  );
  fire.add(core);
  const sparks = Array.from({ length: 7 }, (_, i) =>
    gem(fire, i % 2 ? 0xffcc35 : 0xff4e11, 0, 0, 0, 0.024, 0.041, 0.024),
  );
  const limbs = [-1, 1].map((s) => {
    const eye = part(head, s * 0.092, 0.192, 0.216);
    eyes.push(eye);
    gem(eye, shoe, 0, 0, 0, 0.074, 0.074, 0.036);
    pupils.push(gem(eye, hair, 0, 0, 0.033, 0.037, 0.047, 0.019));
    block(
      head,
      hair,
      0.094,
      0.021,
      0.025,
      s * 0.097,
      0.27 + (s > 0 ? 0.02 : 0),
      0.196,
    ).rotation.z = s * 0.2;
    block(head, skin, 0.039, 0.084, 0.065, s * 0.221, 0.124, 0);

    const arm = part(torso, s * 0.204, 0.302, 0),
      elbow = part(arm, 0, -0.182, 0);
    block(arm, red, 0.108, 0.203, 0.118, 0, -0.084, 0);
    block(elbow, gold, 0.099, 0.154, 0.106, 0, -0.067, 0);
    block(elbow, skin, 0.1, 0.093, 0.105, 0, -0.171, 0);
    const thigh = part(pivot, s * 0.084, 0, 0),
      shin = part(thigh, 0, -0.218, 0);
    block(thigh, navy, 0.14, 0.24, 0.156, 0, -0.102, 0);
    block(shin, 0x254765, 0.118, 0.209, 0.123, 0, -0.096, 0);
    block(shin, shoe, 0.137, 0.085, 0.217, 0, -0.205, 0.034);
    block(shin, gold, 0.138, 0.034, 0.13, 0, -0.18, 0.018);
    return { arm, elbow, thigh, shin, s };
  });
  let last = -1,
    begin = 0,
    span = 0,
    waiting = true;
  function pose(
    time: number,
    stride: number,
    run: number,
    leap: number,
    bend: number,
    idle: boolean,
  ) {
    // Use a fresh action on each visit and avoid consecutive repeats.
    if (!idle) waiting = true;
    else if (waiting || time >= begin + span + 1.1) {
      last =
        last < 0
          ? Math.floor(Math.random() * 6)
          : (last + 1 + Math.floor(Math.random() * 5)) % 6;
      begin = time + (waiting ? 0.32 : Math.random() * 0.8);
      span = last === 3 ? 1.55 : 2.6 + Math.random() * 0.94;
      waiting = false;
    }
    const u = idle ? T.MathUtils.clamp((time - begin) / span, 0, 1) : 0;
    const weight = smooth(u, 0, 0.22) * (1 - smooth(u, 0.76, 1));
    const toss = last === 0 ? weight : 0,
      balance = last === 1 ? weight : 0,
      stretch = last === 2 ? weight : 0,
      spin = last === 3 ? weight : 0,
      look = last === 4 ? weight : 0;
    const wobble = Math.sin(4 * pi * u),
      air = T.MathUtils.clamp((u - 0.18) / 0.62, 0, 1);
    const hop = spin * 4 * air * (1 - air);
    const crouch = spin * (1 - smooth(u, 0.17, 0.29) + smooth(u, 0.7, 0.8));
    const throwArc = Math.abs(
      Math.sin(Math.PI * 3 * T.MathUtils.clamp((u - 0.2) / 0.58, 0, 1)),
    );
    pivot.rotation.y = spin ? 2 * pi * smooth(u, 0.18, 0.8) : 0;
    pivot.rotation.z =
      balance * (0.13 + 0.065 * wobble) + stretch * 0.19 * wobble;
    pivot.position.x = -balance * 0.084;
    fire.visible = toss > 0.001;
    fire.scale.setScalar(toss);
    fire.position.set(0.49, 0.84 + throwArc * 0.84, 0.19);
    core.rotation.y = time * 5;
    sparks.forEach((star, i) => {
      const a = i * 2.4 + time * 3;
      star.position.set(
        Math.cos(a) * 0.144,
        0.16 * Math.sin(a * 1.4),
        Math.sin(a) * 0.14,
      );
      star.rotation.z = a;
    });

    const laugh = last === 5 ? weight : 0,
      giggle = laugh * Math.sin(29 * u);
    eyes.forEach(
      (e) =>
        (e.scale.y = Math.cos(time * 2.09) > 0.991 ? 0.09 : 1 - 0.91 * laugh),
    );
    pupils.forEach(
      (m) => (m.position.x = 0.022 * Math.sin(time * 2) + 0.009 * toss),
    );
    grin.scale.set(1 + 0.35 * laugh, 0.63 + 0.76 * laugh + 0.26 * giggle, 1);
    head.rotation.z = -0.23 * laugh + 0.075 * balance;
    torso.position.y = 0.021 * giggle;

    let px = -0.13,
      py = 0.36;
    scarf.forEach((segment, k) => {
      const angle =
        0.38 * Math.sin(time * 4.2 - k * 0.74) - 0.28 + 0.35 * (run + leap);
      const dx = -0.097 * Math.cos(angle),
        dy = 0.097 * Math.sin(angle);
      segment.position.set(px + dx / 2, py + dy / 2, -0.143 - 0.022 * k);
      segment.rotation.z = -angle;
      segment.rotation.y = -0.22;
      px += dx;
      py += dy;
    });
    const breath = Math.sin(time * 3) * 0.012;
    pivot.position.y =
      0.466 + (0.079 * Math.sin(stride) ** 2 - 0.025) * run - 0.083 * bend;
    torso.rotation.x = 0.22 * run + 0.46 * bend - 0.13 * leap;
    torso.rotation.y = 0.14 * run * Math.sin(stride);
    head.rotation.x = -torso.rotation.x * 0.65 + breath;
    head.rotation.y = Math.sin(time * 1.25) * 0.18 * (1 - run - leap);
    pivot.position.y += hop * 0.76 - 0.095 * crouch;
    torso.rotation.x += crouch * 0.43 - stretch * 0.12 + breath;
    torso.rotation.y += look * 0.54 * wobble + toss * 0.24;
    head.rotation.y += look * 0.56 * wobble + 0.45 * toss;
    head.rotation.x -=
      0.21 * laugh + 0.09 * giggle + 0.59 * throwArc * toss + 0.12 * look;
    for (const { s, arm, elbow, thigh, shin } of limbs) {
      const swing = s * Math.sin(stride),
        fold = (1 + s * Math.cos(stride)) * 0.5;
      thigh.rotation.x =
        -swing * 0.84 * run - 0.56 * bend - (s > 0 ? 1.2 : 0.22) * leap;
      shin.rotation.x =
        (0.08 + fold ** 2 * 1.06) * run +
        1.24 * bend +
        (0.98 - s * 0.25) * leap;
      arm.rotation.x =
        swing * 0.78 * run + 0.67 * bend - (s > 0 ? 0.36 : 2.41) * leap;
      arm.rotation.z = s * (0.09 + 0.32 * leap + breath);

      elbow.rotation.x = -1.47 * laugh - 0.15 - 0.91 * run - 0.39 * leap;
      arm.rotation.z +=
        s * (balance * (1.4 + 0.22 * wobble) + stretch * 2.66 + hop * 1.26);
      thigh.rotation.x -= crouch * 0.6 + hop * 0.75;
      shin.rotation.x += crouch * 1.25 + hop * 1.32;
      if (s > 0) {
        arm.rotation.z += 0.87 * toss + 0.52 * look;
        arm.rotation.x -= 0.64 * toss + 1.56 * look;
        elbow.rotation.x -= toss * (1.08 + 0.45 * throwArc) + look * 1.24;
        thigh.rotation.x -= balance * 1.3;
        shin.rotation.x += balance * 1.55;
      } else arm.rotation.z += -0.35 * look - 0.45 * toss;
    }
  }
  return { body, pose };
}
export { smooth, turn, forward };
