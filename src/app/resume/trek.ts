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
    skin = 0xc78154,
    hair = 0x281d22,
    shoe = 0xfff2ce,
    red = 0xf45126,
    pack = 0x14737a;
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
  block(torso, 0xffbf35, 0.34, 0.072, 0.26, 0, 0.35, 0);
  block(torso, pack, 0.29, 0.32, 0.15, 0, 0.19, -0.165);
  block(torso, 0xe99e46, 0.24, 0.09, 0.06, 0, 0.12, -0.246);
  const head = part(torso, 0, 0.395, 0);
  block(head, skin, 0.337, 0.315, 0.31, 0, 0.154, 0);
  block(head, hair, 0.36, 0.16, 0.32, 0, 0.27, -0.023);
  block(head, hair, 0.35, 0.16, 0.087, 0, 0.154, -0.135);
  block(head, red, 0.397, 0.11, 0.39, 0, 0.37, 0);
  block(head, 0xff762d, 0.33, 0.058, 0.33, 0, 0.449, 0);
  block(head, red, 0.38, 0.04, 0.18, 0, 0.316, 0.213);
  block(head, shoe, 0.106, 0.077, 0.012, 0, 0.377, 0.199);
  const limbs = [-1, 1].map((s) => {
    block(head, hair, 0.035, 0.059, 0.02, s * 0.078, 0.166, 0.159);
    block(head, skin, 0.039, 0.084, 0.065, s * 0.179, 0.124, 0);
    block(torso, navy, 0.038, 0.32, 0.026, s * 0.115, 0.18, 0.115);
    const arm = part(torso, s * 0.204, 0.302, 0),
      elbow = part(arm, 0, -0.182, 0);
    block(arm, red, 0.108, 0.203, 0.118, 0, -0.084, 0);
    block(elbow, 0xf97936, 0.099, 0.154, 0.106, 0, -0.067, 0);
    block(elbow, skin, 0.1, 0.093, 0.105, 0, -0.171, 0);
    const thigh = part(pivot, s * 0.084, 0, 0),
      shin = part(thigh, 0, -0.218, 0);
    block(thigh, navy, 0.14, 0.24, 0.156, 0, -0.102, 0);
    block(shin, 0x254765, 0.118, 0.209, 0.123, 0, -0.096, 0);
    block(shin, shoe, 0.137, 0.085, 0.217, 0, -0.205, 0.034);
    block(shin, red, 0.138, 0.034, 0.13, 0, -0.18, 0.018);
    return { arm, elbow, thigh, shin, s };
  });
  function pose(
    time: number,
    stride: number,
    run: number,
    leap: number,
    bend: number,
  ) {
    const breath = Math.sin(time * 3) * 0.012;
    pivot.position.y =
      0.466 + (0.079 * Math.sin(stride) ** 2 - 0.025) * run - 0.083 * bend;
    torso.rotation.x = 0.22 * run + 0.46 * bend - 0.13 * leap;
    torso.rotation.y = 0.14 * run * Math.sin(stride);
    head.rotation.x = -torso.rotation.x * 0.65 + breath;
    head.rotation.y = Math.sin(time * 1.25) * 0.18 * (1 - run - leap);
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
      elbow.rotation.x = -0.15 - 0.91 * run - 0.39 * leap;
    }
  }
  return { body, pose };
}
export { smooth, turn, forward };
