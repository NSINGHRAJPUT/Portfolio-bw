import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { buildIsland } from "./resume/landmarks";

type XYZ = [number, number, number];
const cream = 0xfff1ca,
  white = 0xfff9e8,
  blue = 0x22516b,
  glass = 0x34728c,
  dark = 0x15364c,
  red = 0xf55233,
  gold = 0xffb536,
  sea = 0x21adad,
  leaf = 0x47995f,
  mint = 0x8bd3bc,
  wood = 0xb56842,
  ink = 0x23233c;
const tau = Math.PI * 2,
  V = T.Vector3;
export function district(id: number, onTexture: () => void) {
  const group = new T.Group(),
    parts: T.BufferGeometry[] = [],
    updates: ((t: number) => void)[] = [];
  let seed = 51 + id;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function put(
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    r: XYZ = [0, 0, 0],
  ) {
    const mesh = g.index ? g.toNonIndexed() : g;
    if (g.index) g.dispose();
    mesh.deleteAttribute("uv");
    mesh.deleteAttribute("normal");
    mesh.rotateX(r[0]);
    mesh.rotateY(r[1]);
    mesh.rotateZ(r[2]);
    mesh.translate(x, y, z);
    const color = new T.Color(c),
      data = new Float32Array(mesh.attributes.position.count * 3);
    for (let j = 0; j < data.length; j += 3) color.toArray(data, j);
    mesh.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(mesh);
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    r?: XYZ,
  ) => put(new T.BoxGeometry(w, h, d), c, x, y, z, r);
  const cyl = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    h: number,
    c: number,
    n = 10,
    r?: XYZ,
  ) => put(new T.CylinderGeometry(a, b, h, n), c, x, y, z, r);
  const ball = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) => put(new T.DodecahedronGeometry(1).scale(w, h, d), c, x, y, z);
  function flush(parent: T.Object3D = group) {
    if (!parts.length) return;
    const geo = mergeGeometries(parts);
    geo.computeVertexNormals();
    parts.splice(0).forEach((p) => p.dispose());
    parent.add(
      new T.Mesh(
        geo,
        new T.MeshStandardMaterial({
          flatShading: true,
          vertexColors: true,
          roughness: 0.87,
        }),
      ),
    );
  }
  function moving(build: () => void, animate: (o: T.Group, t: number) => void) {
    flush();
    const o = new T.Group();
    group.add(o);
    build();
    flush(o);
    updates.push((t) => animate(o, t));
  }
  function sign(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg: string,
    src?: string,
  ) {
    const image = document.createElement("canvas");
    image.width = 900;
    image.height = Math.round((900 * h) / w);
    const ctx = image.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, image.height);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 " + image.height * 0.74 + "px Arial";
    ctx.fillText(text, 450, image.height * 0.54, 842);
    const map = new T.CanvasTexture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    if (src) {
      const pic = new Image();
      pic.onload = () => {
        ctx.drawImage(pic, 0, 0, 900, image.height);
        map.needsUpdate = true;
        onTexture();
      };
      pic.src = src;
    }
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, toneMapped: false }),
    );
    plane.position.set(x, y, z);
    group.add(plane);
  }
  function tree(x: number, z: number, h: number, y = 0) {
    cyl(x, y + h * 0.3, z, 0.065, 0.085, h * 0.6, wood, 5);
    ball(
      x,
      y + 0.72 * h,
      z,
      h * 0.32,
      h * 0.45,
      h * 0.32,
      [0x1b7360, leaf, 0x8db947, 0xf9a334][Math.floor(rand() * 4)],
    );
    cyl(x + 0.12, y + 0.016, z + 0.03, h * 0.35, h * 0.35, 0.022, 0x579362, 8);
  }
  function tower(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    c: number,
  ) {
    box(x, h / 2, z, w, h, d, c);
    box(x, h + 0.045, z, w + 0.14, 0.11, d + 0.14, white);
    box(x, h + 0.115, z, w - 0.17, 0.05, d - 0.17, blue);
    for (let j = 0.46; j < h - 0.1; j += 0.53) {
      box(x, j, z + d / 2, w * 0.87, 0.28, 0.046, glass);
      box(x + w / 2, j, z, 0.042, 0.28, d * 0.84, blue);
      for (let k = -1; k <= 1; k++)
        box(x + k * w * 0.24, j, z + d / 2 + 0.026, 0.052, 0.29, 0.038, c);
    }
    box(x - 0.16, h + 0.22, z, 0.47, 0.24, 0.45, cream);
  }
  function plane() {
    box(0, 0, 0, 1.65, 0.3, 0.31, white);
    ball(0.8, 0, 0, 0.32, 0.18, 0.16, red);
    box(0, 0.08, 0, 0.46, 0.09, 2.22, white);
    for (const k of [-1, 1]) {
      box(0, 0.09, k * 1.02, 0.46, 0.095, 0.21, red);
      box(0.42, 0.16, k * 0.09, 0.26, 0.11, 0.18, blue);
    }
    box(-0.73, 0.21, 0, 0.32, 0.4, 0.09, red, [0, 0, 0.22]);
    box(-0.65, 0.07, 0, 0.32, 0.08, 0.91, red);
  }
  function desk(y: number) {
    box(0, y, 0, 5, 0.2, 1.7, wood);
    for (const k of [-1, 1]) box(2.05 * k, y - 0.75, 0, 0.22, 1.5, 1.42, blue);
  }
  function pot(x: number, y: number, z: number) {
    cyl(x, y + 0.28, z, 0.4, 0.3, 0.56, red);
    for (let i = -2; i <= 2; i++)
      ball(
        x + i * 0.143,
        y + 0.91 + rand() * 0.39,
        z + rand() * 0.22,
        0.2,
        0.47 + rand() * 0.35,
        0.22,
        i % 2 ? leaf : 0x257764,
      );
  }
  let hero: XYZ = [0, 0, 0],
    size = 1;
  const lights = new T.Group();
  group.add(lights);

  const doors: T.Group[] = [];
  const marshal = new T.Group(),
    signal = new T.Group();
  if (id === 7) {
    // Twin hinged iron gates, enamel arch, brass finials and lanterns.
    for (const side of [-1, 1]) {
      const x = 2.26 * side;
      box(x, 1.65, 0, 0.56, 3.3, 0.64, sea);
      for (const y of [0.22, 0.55, 2.84, 3.24])
        box(x, y, 0, 0.68, 0.14, 0.77, gold);
      box(x, 1.7, 0.34, 0.34, 2.08, 0.06, dark);
      for (let k = 0; k < 6; k++)
        ball(x, 0.9 + 0.32 * k, 0.4, 0.065, 0.065, 0.065, cream);
      box(x, 3.53, 0, 0.42, 0.56, 0.42, cream);
      cyl(x, 3.92, 0, 0.02, 0.52, 0.33, red, 4);
      ball(x, 4.14, 0, 0.1, 0.1, 0.1, gold);
      flush();
      const door = new T.Group();
      doors.push(door);
      group.add(door);
      door.position.set(2 * side, 0, 0);
      for (let j = 0; j <= 8; j++) {
        let h = 2.25 + 0.55 * Math.sin((j * Math.PI) / 16);
        box(-side * j * 0.245, h / 2, 0, 0.078, h, 0.11, dark);
        cyl(-side * j * 0.245, h + 0.09, 0, 0.001, 0.1, 0.23, gold, 5);
      }
      for (const y of [0.2, 0.55, 1.64, 2.1])
        box(-side, y, 0, 2, 0.102, 0.16, y === 0.55 ? gold : dark);
      for (let j = 0; j < 4; j++)
        box(
          -side * (0.25 + j * 0.49),
          1.09,
          0,
          0.33,
          0.33,
          0.15,
          sea,
          [0, 0, 0.785],
        );
      flush(door);
    }
    box(0, 3.32, 0, 4.42, 0.87, 0.38, gold);
    box(0, 3.32, 0.2, 4.25, 0.74, 0.12, dark);
    sign(
      "NEERAJ SINGH RAJPUT",
      0,
      3.32,
      0.27,
      4.04,
      0.57,
      "#15364c",
      "#fff1ca",
    );
    for (let i = -9; i <= 9; i++)
      ball(i * 0.21, 3.8, 0.12, 0.046, 0.046, 0.046, white);
  } else if (id === 0) {
    box(0, 1.12, 9.68, 8.6, 0.34, 3.84, wood);
    for (let k = 0; k < 13; k++)
      box(
        0,
        1.3,
        7.88 + k * 0.3,
        8.6,
        0.06,
        0.284,
        k % 2 ? 0xf3bd83 : 0xfaca92,
      );
    box(0, 1.22, 6.07, 1.44, 0.19, 3.54, wood);
    for (let i = 0; i < 12; i++)
      box(0, 1.332, 4.48 + i * 0.29, 1.44, 0.045, 0.27, cream);
    for (const a of [-1, 1]) {
      for (let k = 0; k < 4; k++)
        box(a * 0.69, 1.57, 4.65 + k * 0.98, 0.07, 0.56, 0.07, dark);
      box(a * 0.69, 1.86, 6.16, 0.09, 0.085, 3.29, red);
      for (let i = 0; i < 8; i++)
        box(a * (2.68 + i * 0.23), 2.05, 9, 0.1, 1.5, 0.1, dark);
      box(a * 3.34, 2.69, 9, 1.72, 0.12, 0.14, gold);
      for (let k = 0; k < 3; k++)
        ball(
          a * (2.95 + k * 0.54),
          1.66,
          9.36,
          0.57,
          0.52 + k * 0.2,
          0.53,
          k % 2 ? leaf : mint,
        );
      for (let j = 0; j < 4; j++)
        box(a * 3.66, 0.16, 8 + j, 0.26, 2, 0.26, wood);
      box(a * 2.23, 1.13, 1.88, 0.81, 0.17, 4.84, wood);
      for (let i = 0; i < 16; i++)
        box(a * 2.23, 1.23, -0.36 + i * 0.3, 0.84, 0.05, 0.28, cream);
    }
    box(0, 1.14, 4.13, 8.9, 0.18, 0.87, wood);
    for (let j = -17; j <= 17; j++)
      box(j * 0.25, 1.25, 4.13, 0.235, 0.04, 0.86, cream);
    for (let j = -3; j <= 3; j++)
      box(j * 1.36, 0.6, 4.13, 0.14, 1.2, 0.19, dark);
    // Crossing guard and changing signal.
    box(0.84, 1.93, 3.79, 0.066, 1.36, 0.066, dark);
    box(0.84, 2.54, 3.79, 0.35, 0.72, 0.22, ink);
    ball(0.84, 2.54, 3.92, 0.088, 0.088, 0.05, gold);
    flush();
    group.add(signal, marshal);
    ball(0, 0, 0, 0.11, 0.11, 0.07, white);
    flush(signal);
    signal.position.set(0.84, 2.32, 3.94);
    for (const a of [-1, 1]) {
      box(a * 0.095, 0.19, 0, 0.144, 0.37, 0.17, dark);
      box(a * 0.095, 0.05, 0.04, 0.16, 0.1, 0.24, ink);
      box(a * 0.22, 0.45, 0, 0.1, 0.35, 0.13, blue, [0, 0, a * 0.24]);
      ball(a * 0.27, 0.28, 0, 0.074, 0.076, 0.075, cream);
    }
    box(0, 0.49, 0, 0.36, 0.36, 0.24, blue);
    box(0, 0.37, 0, 0.38, 0.07, 0.26, ink);
    box(0.095, 0.56, 0.133, 0.074, 0.084, 0.026, gold);
    ball(0, 0.86, 0, 0.267, 0.272, 0.24, 0xe59b67);
    box(0, 0.89, 0.203, 0.42, 0.092, 0.062, ink);
    box(0, 0.79, 0.225, 0.22, 0.045, 0.04, wood);
    cyl(0, 1.08, 0, 0.323, 0.24, 0.14, dark);
    box(0, 1, 0.134, 0.46, 0.036, 0.33, dark);
    box(0, 1.08, 0.285, 0.087, 0.087, 0.035, gold);
    flush(marshal);
    marshal.position.set(1.33, 1.28, 3.82);

    // The waterfront, two avenues and raised tram line.
    cyl(0, -0.94, 0, 8.24, 7.84, 0.42, 0x12818c, 48);
    cyl(0, -0.63, 0, 8.25, 8.25, 0.28, 0x41c9cb, 48);
    for (let i = 0; i < 95; i++) {
      const a = rand() * tau,
        r = 6.3 + rand() * 1.68;
      box(
        Math.sin(a) * r,
        -0.48,
        Math.cos(a) * r,
        0.08 + rand() * 0.42,
        0.022,
        0.048,
        i % 3 ? 0x95ece0 : white,
      );
    }
    cyl(0, -0.28, -0.32, 6.95, 7.05, 0.48, 0xc88458, 12);
    cyl(0, -0.05, -0.32, 6.99, 6.99, 0.16, 0xffd494, 12);
    box(0, 0.06, -0.3, 12.69, 0.07, 1.19, blue);
    for (let i = -12; i < 13; i++)
      box(i * 0.51, 0.105, -0.31, 0.26, 0.02, 0.042, cream);
    for (const sign of [-1, 1]) {
      const x = sign * 2.28;
      box(x, 0.061, -0.2, 1.15, 0.078, 10.98, blue);
      for (let k = -10; k < 10; k++)
        box(x, 0.115, k * 0.53, 0.04, 0.02, 0.22, cream);
      for (let k = -2; k <= 2; k++)
        box(x + k * 0.194, 0.125, 0.48, 0.106, 0.02, 0.32, white);
    }
    for (let k = 0; k < 6; k++) {
      const x = (k - 2.5) * 1.11;
      tower(
        x,
        -4.95,
        0.96,
        1.24,
        1.78 + rand() * 2.14,
        [mint, white, 0xf6965b, 0x69b5c0][k % 4],
      );
    }
    tower(0, -2.53, 2.86, 2.31, 4.55, 0x309599);
    box(0, 3.79, -1.29, 3.53, 1.13, 0.21, dark);
    sign("NSRGFX", 0, 3.81, -1.172, 3.4, 1.01, "#133447", "#fff4c8");
    for (let k = 0; k < 7; k++)
      box(-1.18 + k * 0.39, 2.02, -1.29, 0.086, 2.07, 0.16, cream);
    tower(4.19, -3.14, 2.2, 2.51, 3.24, 0xffac5e);
    for (let i = 0; i < 3; i++) tree(3.24 + i * 0.81, -1.47, 1.23);
    // Terminal and control tower.
    box(-4.29, 0.6, -2.63, 2.89, 1.2, 2.1, white);
    box(-4.29, 0.76, -1.55, 2.7, 0.54, 0.1, glass);
    box(-4.29, 1.23, -2.42, 3.1, 0.19, 2.33, red);
    cyl(-4.63, 1.78, -3.05, 0.29, 0.4, 2.7, cream);
    cyl(-4.63, 2.93, -3.05, 0.78, 0.61, 0.51, blue);
    cyl(-4.63, 3.25, -3.05, 0.79, 0.79, 0.14, red);

    // Open-sided buildings share the same street and plaza.
    for (const [x, facade, name] of [
      [-4.13, red, "STUDIO"],
      [0, gold, "CINEMA"],
      [4.17, sea, "LIBRARY"],
    ] as const) {
      box(x, 0.49, 1.97, 3.09, 0.9, 2.59, cream);
      box(x, 0.51, 3.29, 2.85, 0.73, 0.07, glass);
      for (const j of [-2, -1, 1, 2])
        box(x + j * 0.55, 0.5, 3.34, 0.078, 0.84, 0.08, white);
      box(x, 1, 1.97, 3.38, 0.17, 2.92, facade);
      sign(name, x, 0.83, 3.46, 1.79, 0.415, "#133447", "#fff4c8");
      for (let k = 0; k < 3; k++)
        box(x, 0.078 + k * 0.081, 3.74 - k * 0.15, 1.48, 0.11, 0.38, white);
    }
    sign("AIRPORT", -4.23, 0.84, -1.47, 2.15, 0.47, "#14394c", "#fff6c5");
    for (let j = 0; j < 11; j++) {
      const angle = j * 0.259 - 1.31;
      const x = Math.sin(angle) * 13,
        z = -Math.cos(angle) * 12 - 2;
      cyl(x, -1.78, z, 2.39, 1.76, 1.65, 0x77ab9c, 8);
      for (let k = -1; k <= 1; k++) {
        const height = 1.5 + rand() * 4.36;
        box(
          x + k * 1.05,
          height / 2 - 0.98,
          z,
          1.01,
          height,
          1.4,
          [0x8dbeb9, 0xd6cbad, 0x689fb2][k + 1],
        );
        for (let floor = 0; floor < height - 0.4; floor += 0.77)
          box(x + k * 1.05, floor - 0.58, z + 0.71, 0.76, 0.28, 0.04, 0x467990);
      }
    }
    for (const side of [-1, 1]) {
      box(side * 9.2, -0.02, -0.3, 5.9, 0.14, 1.22, blue);
      for (let k = 0; k < 6; k++)
        box(side * (6.6 + k), -0.71, -0.3, 0.21, 1.37, 0.85, cream);
      for (const edge of [-0.86, 0.26]) {
        box(side * 9.2, 0.15, edge, 5.9, 0.12, 0.1, red);
        for (const k of [7.6, 10.8])
          box(side * k, 0.86, edge, 0.15, 1.83, 0.16, red);
        for (let k = 0; k < 16; k++) {
          const u = k / 15;
          box(
            side * (7.6 + 3.2 * u),
            0.84 - 0.46 * Math.sin(Math.PI * u),
            edge,
            0.025,
            1.42 - 0.92 * Math.sin(Math.PI * u),
            0.02,
            red,
          );
        }
      }
    }
    cyl(0, -1.07, 0, 17.3, 17, 0.13, 0x39b9bf, 52);
    flush();
    for (const k of [-1, 1])
      for (let i = 0; i < 6; i++)
        tree(k * (3 + i * 0.54), i % 2 ? 3.61 : 3.87, 0.73 + rand() * 0.7);
    for (let i = 0; i < 9; i++)
      tree((i - 4) * 0.72, 4.73 + rand() * 0.48, 0.72 + rand() * 0.64);
    for (const z of [5.71, 6.19]) box(0, 0.24, z, 12.9, 0.14, 0.107, dark);
    for (let i = -16; i <= 16; i++)
      box(i * 0.39, 0.16, 5.95, 0.19, 0.13, 0.87, wood);
    for (let i = -3; i <= 3; i++)
      box(i * 2, -0.13, 5.93, 0.25, 0.69, 0.64, cream);
    moving(
      () => {
        for (let j = -1; j <= 1; j++) {
          let x = j * 1.73;
          box(x, 0.68, 5.95, 1.67, 0.75, 0.66, red);
          box(x, 0.77, 5.95, 1.7, 0.34, 0.68, cream);
          box(x, 1.09, 5.95, 1.63, 0.1, 0.66, white);
          for (let k = -2; k <= 2; k++)
            box(x + k * 0.288, 0.78, 6.31, 0.207, 0.23, 0.037, blue);
          box(x + 0.855, 0.77, 5.95, 0.04, 0.26, 0.51, dark);
        }
      },
      (o, t) => (o.position.x = 3.8 * Math.sin(t * 0.45)),
    );
    for (let i = 0; i < 4; i++)
      moving(
        () => {
          box(0, 0.26, 0, 0.72, 0.25, 0.365, [gold, red, white, sea][i]);
          box(0.015, 0.438, 0, 0.44, 0.16, 0.31, blue);
          box(0.025, 0.54, 0, 0.42, 0.048, 0.32, white);
          for (const k of [-1, 1])
            cyl(k * 0.21, 0.165, 0, 0.099, 0.099, 0.395, dark, 7, [
              Math.PI / 2,
              0,
              0,
            ]);
        },
        (o, t) =>
          o.position.set(
            (((t * 1.58 + i * 3.1) % 12.4) - 6.2) * (i % 2 ? 1 : -1),
            0,
            i % 2 ? 0 : -0.63,
          ),
      );
    moving(plane, (o, t) => {
      const a = t * 0.31 - 1.32;
      o.position.set(
        6.56 * Math.sin(a),
        5.45 + 0.56 * Math.cos(a * 2),
        5.81 * Math.cos(a),
      );
      o.rotation.set(-0.22, a, 0, "YXZ");
    });

    for (const k of [-1, 1])
      moving(
        () => {
          cyl(0, 0.06, 0, 0.39, 0.26, 0.19, white, 7);
          cyl(0, 0.57, 0, 0.024, 0.03, 1.06, wood, 5);
          put(
            new T.ConeGeometry(0.245, 0.78, 3).scale(1, 1, 0.22),
            k > 0 ? red : gold,
            0.14,
            0.59,
            0,
            [0, 0, 0.29],
          );
        },
        (o, t) => {
          const a = k * (1.31 + 0.22 * Math.sin(0.27 * t));
          o.position.set(
            Math.sin(a) * 7.58,
            -0.45 + 0.04 * Math.sin(t * 2 + k),
            Math.cos(a) * 7.58,
          );
          o.rotation.z = 0.08 * Math.cos(2 * t);
        },
      );
    for (let j = 0; j < 4; j++) {
      moving(
        () => {
          cyl(0, 0.28, 0, 0.083, 0.117, 0.264, [red, sea, gold, ink][j], 6);
          ball(0, 0.48, 0, 0.108, 0.12, 0.107, 0xd98958);
          cyl(0, 0.56, 0, 0.106, 0.117, 0.079, ink, 6);
          for (const k of [-1, 1])
            box(k * 0.052, 0.128, 0, 0.058, 0.21, 0.078, dark);
        },
        (o, t) =>
          o.position.set(
            (j % 2 ? -1 : 1) * (2.12 + Math.sin(0.43 * t + j) * 1.86),
            0.045 + 0.021 * Math.abs(Math.sin(t * 9)),
            3.34 + j * 0.163,
          ),
      );
    }
    for (let j = 0; j < 3; j++)
      moving(
        () => {
          for (const k of [-1, 1])
            box(k * 0.155, 0, 0, 0.36, 0.044, 0.125, white, [0, 0, k * 0.39]);
        },
        (o, t) => {
          const a = t * 0.34 + 0.29 * j;
          o.position.set(
            5.7 * Math.sin(a),
            4.55 + 0.25 * Math.sin(2 * a) + j * 0.29,
            4.63 * Math.cos(a),
          );
          o.rotation.y = a;
          o.scale.y = Math.sin(6 * t + j);
        },
      );
    flush();
    for (let i = -2; i <= 2; i++)
      for (let k = 0; k < 5; k++)
        if ((i + k) % 3)
          box(i * 0.58, 0.76 + k * 0.508, -1.337, 0.32, 0.19, 0.04, 0xffcf68);
    for (let k = -5; k <= 5; k++)
      ball(k * 1.04, 0.35, 5.57, 0.069, 0.083, 0.072, 0xffc144);
    flush(lights);
    hero = [0, 1.14, 5.95];
    size = 1.21;
  } else if (id === 1) {
    box(0, -0.23, 0, 8, 0.46, 6.7, wood);
    box(0, 2.37, -3.22, 8, 4.74, 0.19, 0xffcf91);
    box(-3.9, 2.37, 0, 0.18, 4.74, 6.6, 0xef9367);
    for (let k = -7; k < 8; k++)
      box(k * 0.53, 0.009, 0, 0.024, 0.015, 6.6, 0x8f482f);
    box(0.3, 2.89, -3.07, 4.7, 2.98, 0.08, blue);
    box(0.3, 2.89, -3, 4.46, 2.72, 0.09, 0x72c7d3);
    for (let i = 0; i < 12; i++)
      box(
        -1.71 + i * 0.357,
        1.68,
        -2.91,
        0.31,
        0.32 + rand() * 1.68,
        0.12,
        glass,
      );
    for (let i = -1; i <= 1; i++)
      box(0.3 + 1.12 * i, 2.89, -2.8, 0.08, 2.83, 0.12, cream);

    box(-3.69, 2.55, -0.26, 0.3, 1.87, 1.37, wood);
    box(-3.5, 2.55, -0.26, 0.09, 1.7, 1.18, cream);
    for (let i = 0; i < 4; i++)
      box(
        -3.44,
        2.04 + i * 0.26,
        -0.26,
        0.03,
        0.19,
        0.61 + (i % 2) * 0.31,
        i % 2 ? red : sea,
      );
    box(2.99, 2.31, -2.85, 1.05, 0.15, 0.65, wood);
    for (let i = 0; i < 5; i++)
      box(
        2.64 + i * 0.177,
        2.55 + rand() * 0.11,
        -2.85,
        0.16,
        0.42,
        0.47,
        [gold, sea, red, blue, white][i],
      );
    desk(1.5);
    box(-0.25, 1.95, 0, 0.19, 0.77, 0.18, dark);
    box(-0.25, 2.74, 0, 3.37, 1.95, 0.22, ink);
    sign("</>", -0.25, 2.74, 0.121, 3.17, 1.78, "#143347", "#83ffe6");
    box(0, 1.64, 0.62, 1.45, 0.09, 0.45, cream);
    cyl(1.92, 1.83, 0.41, 0.17, 0.17, 0.48, red);
    pot(-3, 0, 1.99);
    pot(3, 0, -1.9);
    cyl(0.3, 0.042, 1.75, 1.43, 1.43, 0.07, 0xfd9c36, 24);
    hero = [1.06, 0.1, 2.01];
    size = 1.47;
  } else if (id === 2) {
    cyl(0, -0.32, 0, 4.42, 4, 0.62, ink, 8);
    cyl(0, 0.04, 0, 4.16, 4.16, 0.09, 0x195372, 8);
    for (let i = -6; i <= 6; i++) {
      box(0, 0.11, i * 0.43, 6.24, 0.032, 0.023, sea);
      box(i * 0.43, 0.11, 0, 0.026, 0.032, 6.24, sea);
    }
    for (const k of [-1, 1])
      for (let j = 0; j < 7; j++) {
        box(k * 2.75, 0.42 + j * 0.48, -0.76, 1.27, 0.43, 1.86, ink);
        box(
          k * 2.75,
          0.42 + j * 0.48,
          0.18,
          1,
          0.09,
          0.035,
          j % 2 ? 0x33edd4 : gold,
        );
      }
    for (let k = 0; k < 3; k++)
      moving(
        () => {
          box(0, 0, 0, 2.38, 0.32, 2.35, [sea, 0x5b72de, 0xef715f][k]);
          sign(
            ["MongoDB", "Node.js", "React"][k],
            0,
            1.04 + k * 1.22,
            1.36,
            2.43,
            0.55,
            "#092341",
            "#affffa",
          );
        },
        (o, t) => {
          o.position.y = 0.79 + k * 1.22 + 0.12 * Math.sin(t * 2 + k);
          o.rotation.y = 0.3 * Math.sin(t + k);
        },
      );
    for (let k = 0; k < 8; k++)
      moving(
        () => ball(0, 0, 0, 0.1, 0.1, 0.1, k % 2 ? white : gold),
        (o, t) =>
          o.position.set(
            2 * Math.cos(t + k),
            2 + 1.63 * Math.sin(2 * t + k),
            1.9 * Math.sin(t + k),
          ),
      );
    hero = [-1.64, 0.12, 2.5];
    size = 1.23;
  } else if (id === 3) {
    box(0, -0.22, 0, 9, 0.43, 6, ink);
    box(0, 2.72, -1.68, 8.89, 5.22, 0.46, red);
    sign(
      "ToolPin",
      0,
      2.72,
      -1.43,
      8.34,
      4.79,
      "#163244",
      "#fff",
      "/projects/toolpin.jpg",
    );
    for (let k = -10; k <= 10; k++)
      for (const h of [0.19, 5.23])
        ball(k * 0.412, h, -1.37, 0.084, 0.084, 0.084, gold);
    for (let i = -4; i <= 4; i++)
      for (let j = 0; j < 2; j++) {
        box(i * 0.94, 0.52, 1 + j * 1.4, 0.72, 0.89, 0.31, 0xab3037);
        box(i * 0.94, 0.31, 0.6 + j * 1.4, 0.72, 0.3, 0.72, red);
      }
    hero = [-3, 0.04, 0];
    size = 1.21;
  } else if (id === 4) {
    cyl(0, -0.26, 0, 4.65, 4.25, 0.55, wood, 12);
    for (let k = -1; k <= 1; k++) {
      const x = k * 2.45,
        z = -2.54 + Math.abs(k) * 0.96;
      box(x, 2.41, z, 2.46, 4.82, 0.56, 0x653330);
      for (let j = 0; j < 5; j++) {
        box(x, 0.14 + j * 0.92, z + 0.36, 2.46, 0.13, 0.8, wood);
        for (let i = -5; i <= 5; i++) {
          const h = 0.45 + rand() * 0.34;
          box(
            x + i * 0.2,
            0.21 + j * 0.92 + h / 2,
            z + 0.47,
            0.169,
            h,
            0.44,
            [sea, red, gold, cream, 0x488bb9][Math.floor(rand() * 5)],
          );
        }
      }
      for (let i of [-1, 1])
        box(x + i * 1.18, 2.35, z + 0.35, 0.11, 4.79, 0.8, wood);
    }
    desk(1.17);
    for (const k of [-1, 1])
      box(0.56 * k, 1.4, 0.06, 1.12, 0.14, 1.44, cream, [0, 0, k * 0.18]);
    moving(
      () => box(0.55, 0, 0, 1.1, 0.029, 1.44, white),
      (o, t) => {
        o.rotation.z = 0.18 + ((t * 0.95) % 1) * 2.76;
        o.position.y = 1.42;
      },
    );
    pot(3.2, 0, 0.66);
    hero = [-1.41, 0.04, 2.08];
    size = 1.4;
  } else if (id === 5) {
    const land = buildIsland(0);
    group.add(land.island);
    updates.push((t) =>
      land.moving.forEach((r) => (r.object.rotation.z = t * r.speed)),
    );
    moving(plane, (o, t) => {
      o.position.set(
        Math.sin(t * 0.86) * 3,
        2.86 + 0.3 * Math.cos(t * 2),
        Math.cos(t * 0.86) * 2.2,
      );
      o.rotation.y = t * 0.86;
      o.scale.setScalar(0.68);
    });
    hero = [0, 0.115, 1.94];
    size = 1;
  } else {
    box(0, -0.39, 0, 8, 0.8, 5, blue);
    box(0, 0.025, 0, 8.22, 0.13, 5.15, cream);

    for (let i = -4; i <= 4; i++) box(i, 0.56, -2.33, 0.07, 1, 0.07, ink);
    box(0, 1.06, -2.33, 8, 0.07, 0.07, ink);
    for (let i of [-1, 1]) {
      box(i * 3.52, 2, 0, 0.09, 4, 0.09, dark);
      pot(i * 3, 0.12, 1.37);
    }
    for (let i = -12; i <= 12; i++) {
      const y = 3.2 + 0.68 * (i / 12) ** 2;
      box(i * 0.29, y, 0, 0.31, 0.036, 0.04, dark, [0, 0, 0.032 * i]);
      if (i % 2 === 0)
        ball(i * 0.29, y - 0.14, 0, 0.098, 0.14, 0.098, 0xffde64);
    }
    box(0.4, 1, 0, 3.55, 1.13, 0.37, red);
    sign("HELLO", 0.4, 1, 0.2, 3.27, 0.95, "#da442d", "#fff7d1");
    hero = [-1.72, 0.095, 1];
    size = 1.45;
  }
  flush();

  return {
    group,
    doors,
    marshal,
    signal,
    hero,
    size,
    tick(t: number, night: boolean) {
      updates.forEach((fn) => fn(t));
      lights.visible = night;
    },
  };
}

