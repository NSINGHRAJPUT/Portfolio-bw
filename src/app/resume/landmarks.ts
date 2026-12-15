import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number, number, number];
const tau = Math.PI * 2;
const palette = [
  "#cf4934",
  "#267180",
  "#de6742",
  "#485fb4",
  "#d84b3d",
  "#367667",
  "#e77c2b",
  "#bd4d45",
  "#536ca8",
];
const cream = "#fff1d3",
  slate = "#28465a",
  glass = "#427681",
  wood = "#974d30",
  brass = "#ffbf54";
export function buildIsland(id: number) {
  const island = new T.Group();
  const moving: { object: T.Object3D; speed: number }[] = [];
  let seed = 527 + id * 791;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const parts: T.BufferGeometry[] = [];
  const mat = new T.MeshStandardMaterial({
    flatShading: true,
    vertexColors: true,
    roughness: 0.95,
    side: T.DoubleSide,
  });
  function add(
    g: T.BufferGeometry,
    c: string,
    p: Point,
    rotation: Point = [0, 0, 0],
  ) {
    const geo = g.index ? g.toNonIndexed() : g;
    if (g.index) g.dispose();
    geo.deleteAttribute("uv");
    geo.deleteAttribute("normal");
    geo.rotateX(rotation[0]);
    geo.rotateY(rotation[1]);
    geo.rotateZ(rotation[2]);
    geo.translate(...p);
    const color = new T.Color(c),
      attr = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < attr.length; i += 3) color.toArray(attr, i);
    geo.setAttribute("color", new T.BufferAttribute(attr, 3));
    parts.push(geo);
  }
  function flush() {
    const g = mergeGeometries(parts);
    g.computeVertexNormals();
    parts.splice(0).forEach((p) => p.dispose());
    const mesh = new T.Mesh(g, mat);
    island.add(mesh);
    return mesh;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    rot: Point = [0, 0, 0],
  ) {
    add(new T.BoxGeometry(w, h, d), c, [x, y, z], rot);
  }
  function cyl(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    h: number,
    c: string,
    n = 12,
  ) {
    add(new T.CylinderGeometry(a, b, h, n), c, [x, y, z]);
  }
  function blob(
    x: number,
    y: number,
    z: number,
    r: number,
    c: string,
    h = 1,
    d = 1,
    detail = 0,
  ) {
    add(
      new T.DodecahedronGeometry(r, detail).scale(1, h, d),
      c,
      [x, y, z],
      [0, random() * 4, 0],
    );
  }
  function beam(p: Point, q: Point, w: number, c: string) {
    const a = new T.Vector3(...p),
      b = new T.Vector3(...q),
      u = b.clone().sub(a);
    const g = new T.CylinderGeometry(w, w, u.length(), 6);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        u.normalize(),
      ),
    );
    add(g, c, a.lerp(b, 0.5).toArray());
  }
  function pine(x: number, z: number, s: number) {
    cyl(x, 0.17 * s, z, 0.047 * s, 0.06 * s, 0.36 * s, wood, 6);
    const tone =
      id === 4 || id === 7
        ? ["#a24529", "#d86a2a", "#f2992e"]
        : random() > 0.46
          ? ["#185950", "#21765a", "#349b66"]
          : ["#184857", "#286959", "#318366"];
    for (let k = 0; k < 3; k++)
      cyl(
        x,
        s * (0.49 + k * 0.235),
        z,
        0,
        (0.325 - k * 0.045) * s,
        0.62 * s,
        tone[k],
        8,
      );
    blob(x + 0.06, 0.012, z, 0.35 * s, "#609b50", 0.03, 1);
  }
  function windows(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    levels: number,
    cols: number,
  ) {
    for (let j = 0; j < levels; j++) {
      for (let i = 0; i < cols; i++)
        box(
          x + ((i + 0.5) / cols - 0.5) * w,
          y + 0.29 + j * 0.36,
          z + d / 2 + 0.012,
          (w / cols) * 0.48,
          0.19,
          0.025,
          random() < 0.19 ? brass : slate,
        );
      for (let i = 0; i < 3; i++)
        box(
          x + w / 2 + 0.012,
          y + 0.29 + j * 0.36,
          z + (i - 1) * d * 0.29,
          0.025,
          0.19,
          d * 0.15,
          glass,
        );
    }
  }
  const accent = palette[id];
  function cabin(x: number, z: number, s: number, c = accent) {
    const h = 0.85 * s,
      w = 1.43 * s,
      d = 1.04 * s;
    box(x, h / 2, z, w, h, d, cream);
    box(x, 0.065 * s, z, w + 0.06, 0.13 * s, d + 0.06, "#88705b");
    for (const side of [-1, 1]) {
      box(
        x,
        h + 0.165 * s,
        z + side * 0.302 * s,
        1.64 * s,
        0.094 * s,
        0.848 * s,
        c,
        [-side * 0.713, 0, 0],
      );
      box(
        x + side * 0.455 * s,
        0.46 * s,
        z + d / 2,
        0.27 * s,
        0.32 * s,
        0.05,
        slate,
      );
      box(
        x + side * 0.455 * s,
        0.46 * s,
        z + d / 2 + 0.03,
        0.19 * s,
        0.24 * s,
        0.02,
        brass,
      );
      box(
        x + side * 0.455 * s,
        0.46 * s,
        z + d / 2 + 0.05,
        0.022 * s,
        0.27 * s,
        0.02,
        wood,
      );
    }
    box(x, 0.29 * s, z + d / 2, 0.25 * s, 0.58 * s, 0.046, wood);
    box(
      x,
      0.12 * s,
      z + d / 2 + 0.105 * s,
      0.36 * s,
      0.06 * s,
      0.23 * s,
      "#e7c499",
    );
    box(
      x - 0.43 * s,
      1.27 * s,
      z - 0.14 * s,
      0.16 * s,
      0.56 * s,
      0.17 * s,
      cream,
    );
    box(
      x - 0.43 * s,
      1.55 * s,
      z - 0.14 * s,
      0.21 * s,
      0.08 * s,
      0.22 * s,
      slate,
    );
    const end = new T.Shape();
    end.moveTo(-0.54 * s, 0);
    end.lineTo(0.54 * s, 0);
    end.lineTo(0, 0.469 * s);
    end.closePath();
    add(
      new T.ExtrudeGeometry(end, { depth: w, bevelEnabled: false }).rotateY(
        Math.PI / 2,
      ),
      cream,
      [x - w / 2, h - 0.005 * s, z],
    );
    box(x + w / 2 + 0.015, 0.495 * s, z, 0.03, 0.29 * s, 0.34 * s, glass);
  }
  // Irregular rings share their vertices across the grass, cliff and basalt strata.
  const count = 24;
  const rim = Array.from({ length: count }, (_, i) => {
    const a = (tau * i) / count;
    return [
      Math.cos(a) * (2.53 + random() * 0.29),
      Math.sin(a) * (2.08 + random() * 0.21),
      random(),
    ];
  });
  const strata = [
    [1, 0.0, 0],
    [1.02, -0.19, 0.07],
    [0.98, -0.34, 0.14],
    [0.93, -0.59, 0.29],
    [0.76, -1.05, 0.52],
    [0.52, -1.46, 0.58],
    [0.22, -1.92, 0.5],
    [0, -2.18, 0],
  ];
  const rock = [
    "#627982",
    "#536579",
    "#758183",
    "#40566b",
    "#566078",
    "#545773",
  ];
  const rings = strata.map(([r, h, v]) =>
    rim.map(([x, z, j]) => [x * r, h - j * v, z * r] as Point),
  );
  const triangle = (a: Point, b: Point, c: Point, color: string) =>
    add(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.Float32BufferAttribute([...a, ...b, ...c], 3),
      ),
      color,
      [0, 0, 0],
    );
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    triangle(
      [0, 0, 0],
      rings[0][j],
      rings[0][i],
      [
        "#9fc967",
        "#aecf78",
        "#89bc67",
        "#b5ce62",
        "#dbbd66",
        "#90c6a0",
        "#95c9ad",
        "#d5bd6a",
        "#8fbea2",
      ][id],
    );
    for (let k = 0; k < rings.length - 1; k++) {
      const pick = () =>
        k === 0
          ? "#78ab50"
          : k === 1
            ? "#518447"
            : k === 2
              ? "#aa7e56"
              : rock[Math.floor(random() * rock.length)];
      triangle(rings[k][i], rings[k][j], rings[k + 1][j], pick());
      if (k < 6)
        triangle(rings[k][i], rings[k + 1][j], rings[k + 1][i], pick());
    }
  }
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * tau,
      x = Math.cos(a) * 2.19,
      z = Math.sin(a) * 1.75;
    if (z < 0.32 && Math.abs(x) > 0.6 && i % 3 !== 0)
      pine(x, z, 0.48 + random() * 0.76);
    else if (Math.abs(x) > 0.75) {
      blob(
        x,
        0.07,
        z,
        0.11 + random() * 0.12,
        id === 4 || id === 7
          ? "#c95d30"
          : random() > 0.45
            ? "#458951"
            : "#71ae49",
        0.97,
      );
      if (i % 3 === 0) blob(x - 0.1, 0.14, z + 0.09, 0.062, "#fef5c1");
    }
  }
  for (let i = 0; i < 16; i++) {
    let a = random() * tau;
    blob(
      Math.cos(a) * 2.36,
      -0.57 - random() * 1.48,
      Math.sin(a) * 1.91,
      0.045 + random() * 0.11,
      rock[i % 6],
      1.25,
    );
  }
  for (let i = 0; i < 12; i++) {
    const z = 0.2 + i * 0.166;
    box(
      -0.52 + Math.sin(i * 0.34) * 0.22,
      0.025,
      z,
      0.43,
      0.032,
      0.18,
      "#e7ca88",
      [0, Math.sin(i * 0.3) * 0.16, 0],
    );
  }
  for (let i = 0; i < 17; i++) {
    let x = 1.1 + Math.sin(i * 0.24) * 0.26;
    box(x, 0.042, -0.06 + i * 0.13, 0.54, 0.04, 0.21, "#40b7bd");
    if (i % 4 === 0)
      box(x, 0.071, -0.05 + i * 0.13, 0.26, 0.012, 0.035, "#c8ffed");
  }
  for (let j = 0; j < 6; j++) {
    const x = 0.69 + j * 0.084;
    const height = 1.02 + random() * 0.69;
    box(
      x,
      -height / 2,
      2.085,
      0.086,
      height,
      0.12,
      j % 2 ? "#75dce2" : "#42b7d6",
      [-0.1, 0, 0],
    );
    blob(x, -height, 2.19, 0.078, "#daf6ed", 1.45);
  }
  box(1.22, 0.107, 1.05, 0.92, 0.07, 0.4, wood);
  for (let j = 0; j < 8; j++)
    box(0.81 + 0.116 * j, 0.156, 1.05, 0.105, 0.04, 0.42, "#d3975a");
  for (let j = 0; j < 4; j++) {
    const x = -1.87 + j * 0.314;
    box(x, 0.156, 1.1, 0.054, 0.34, 0.055, cream);
    if (j !== 3) box(x + 0.157, 0.2, 1.1, 0.32, 0.055, 0.038, cream);
  }
  for (let j = 0; j < 8; j++)
    blob(
      -1.5 + j * 0.08,
      0.1,
      1.39 + random() * 0.31,
      0.05,
      j % 2 ? "#fa793a" : "#fff4b2",
    );
  if (id === 0 || id === 1) {
    cabin(-0.48, 0.04, id === 0 ? 1.19 : 0.91);
    pine(-1.65, 0.36, 1.27);
    pine(-1.34, 0.75, 0.6);
    if (id === 1) {
      cabin(0.64, -0.61, 0.85, "#dd7048");
      pine(1.51, 0.22, 1.14);
    } else {
      cyl(0.88, 0.9, -0.53, 0.17, 0.32, 1.8, cream);
      cyl(0.88, 1.84, -0.53, 0, 0.29, 0.38, slate);
      box(0.88, 0.55, -0.26, 0.16, 0.36, 0.05, wood);
    }
  } else if (id === 2 || id === 5) {
    for (let j = 0; j < 5; j++) {
      const x = [-1.32, -0.45, 0.42, 1.22, -0.93][j],
        z = j === 4 ? 0.52 : -0.46;
      const levels = [2, 5, 4, 2, 1][j] + (id === 5 ? 1 : 0);
      const h = levels * 0.36 + 0.18;
      box(x, h / 2, z, 0.72, h, 0.79, j === 2 ? accent : cream);
      windows(x, 0, z, 0.72, 0.79, levels, 3);
      box(x, h, z, 0.8, 0.09, 0.85, slate);
      box(x, h + 0.1, z, 0.43, 0.18, 0.5, "#9aaab0");
    }
    if (id === 5) {
      cyl(-0.45, 2.68, -0.46, 0.27, 0.28, 0.46, "#61aeab");
      blob(-0.45, 2.95, -0.46, 0.33, slate, 0.68);
    }
  } else if (id === 3) {
    cabin(-0.94, -0.06, 0.86, "#cc6438");
    for (let k = 0; k < 3; k++) {
      const x = 0.06 + k * 0.59;
      cyl(x, 0.36, -0.65, 0.078, 0.11, 0.72, slate);
      for (let j = 0; j < 4; j++)
        box(
          x,
          0.78 + j * 0.143,
          -0.65,
          0.53,
          0.053,
          0.49,
          k % 2 ? "#408499" : "#306580",
          [0.45, 0, 0],
        );
    }
    for (let i = 0; i < 3; i++) {
      const x = -0.3 + i * 0.71;
      cyl(x, 1.02, -1.31, 0.034, 0.1, 2.04, cream);
      add(new T.SphereGeometry(0.11, 8, 6), brass, [x, 2, -1.31]);
    }
  } else if (id === 4) {
    cabin(-1.06, 0.12, 0.74);
    const x = 0.34,
      z = -0.48;
    for (let j = 0; j < 5; j++)
      cyl(
        x,
        0.205 + j * 0.41,
        z,
        0.52 - j * 0.055,
        0.58 - j * 0.055,
        0.414,
        j % 2 ? accent : cream,
        16,
      );
    cyl(x, 2.08, z, 0.46, 0.46, 0.1, slate);
    cyl(x, 2.31, z, 0.286, 0.286, 0.37, brass);
    cyl(x, 2.59, z, 0.05, 0.433, 0.24, accent);
    cyl(x, 2.81, z, 0.023, 0.023, 0.32, slate);
    for (let j = 0; j < 6; j++)
      cyl(
        x + Math.cos((j * tau) / 6) * 0.303,
        2.31,
        z + Math.sin((j * tau) / 6) * 0.303,
        0.018,
        0.018,
        0.38,
        slate,
        5,
      );
  } else if (id === 6) {
    for (let k = 0; k < 3; k++) {
      const x = -1.14 + k * 1.08;
      box(x, 0.72, -0.35, 0.92, 1.44, 1, cream);
      box(x, 1.48, -0.35, 1, 0.13, 1.08, accent);
      for (let j = 0; j < 5; j++) {
        box(x, 0.24 + j * 0.244, 0.16, 0.73, 0.169, 0.04, slate);
        box(
          x - 0.215,
          0.24 + j * 0.244,
          0.186,
          0.12,
          0.05,
          0.02,
          j % 2 ? "#65dfab" : brass,
        );
      }
    }
  } else if (id === 7) {
    cabin(-0.24, -0.52, 1.24, slate);
    cabin(-1.41, 0.32, 0.61, "#ec8149");
    cabin(0.75, 0.03, 0.72, accent);
    for (let k = 0; k < 3; k++) {
      box(
        -0.76 + k * 0.38,
        0.23,
        1.19,
        0.28,
        0.4,
        0.32,
        ["#ef9758", "#348389", cream][k],
      );
    }
  } else {
    box(0, 0.65, -0.37, 2.9, 1.3, 1.19, cream);
    windows(0, 0, -0.37, 2.9, 1.19, 3, 8);
    box(0, 1.35, -0.37, 3.08, 0.14, 1.32, slate);
    box(0, 1, -0.29, 0.83, 2, 1.36, "#d47b53");
    cyl(0, 2.25, -0.29, 0, 0.76, 0.57, slate, 4);
    for (let j = 0; j < 5; j++)
      box(-0.525 + j * 0.263, 0.475, 0.59, 0.09, 0.95, 0.11, cream);
    box(0, 1, 0.61, 1.25, 0.12, 0.26, cream);
    add(
      new T.CylinderGeometry(0.235, 0.235, 0.07, 16).rotateX(Math.PI / 2),
      cream,
      [0, 1.6, 0.423],
    );
    beam([0, 1.6, 0.47], [0, 1.76, 0.47], 0.02, slate);
    beam([0, 1.6, 0.47], [0.12, 1.53, 0.47], 0.02, slate);
  }
  flush();
  if (id === 0 || id === 3) {
    const wind = id === 0 ? 1 : 3;
    for (let j = 0; j < wind; j++) {
      const n = id === 0 ? 4 : 3,
        size = id === 0 ? 1 : 0.47;
      for (let k = 0; k < n; k++) {
        const a = (tau * k) / n,
          dx = Math.cos(a),
          dy = Math.sin(a);
        beam(
          [0, 0, 0],
          [dx * 0.85 * size, dy * 0.85 * size, 0],
          0.027 * size,
          id ? cream : wood,
        );
        box(
          dx * 0.562 * size,
          dy * 0.562 * size,
          0,
          0.56 * size,
          0.128 * size,
          0.055,
          cream,
          [0, 0, a],
        );
      }
      blob(0, 0, 0.038, 0.104, accent);
      const rotor = flush();
      rotor.position.set(
        id ? -0.3 + j * 0.71 : 0.88,
        id ? 2 : 1.47,
        id ? -1.2 : -0.165,
      );
      moving.push({ object: rotor, speed: 0.76 + j * 0.23 });
    }
  }
  return { island, moving };
}
export function buildBalloon() {
  const craft = new T.Group();
  const mat = (color: string) =>
    new T.MeshStandardMaterial({
      color,
      flatShading: true,
      side: T.DoubleSide,
    });
  const profile = [
    [0.135, 0],
    [0.16, 0.12],
    [0.31, 0.32],
    [0.46, 0.58],
    [0.51, 0.82],
    [0.475, 1.02],
    [0.37, 1.19],
    [0.22, 1.28],
    [0.08, 1.33],
    [0, 1.34],
  ].map(([x, y]) => new T.Vector2(x, y));
  for (let j = 0; j < 16; j++)
    craft.add(
      new T.Mesh(
        new T.LatheGeometry(profile, 2, (j * tau) / 16, tau / 16),
        mat(j % 2 ? "#fff1cc" : "#e84b2d"),
      ),
    );
  const basket = new T.Mesh(
    new T.CylinderGeometry(0.124, 0.095, 0.19, 8),
    mat("#99532d"),
  );
  basket.position.y = -0.33;
  craft.add(basket);
  for (let j = 0; j < 4; j++) {
    const l = new T.Mesh(
      new T.CylinderGeometry(0.009, 0.007, 0.29, 5),
      mat("#513434"),
    );
    l.position.set(
      0.097 * Math.cos((j * tau) / 4),
      -0.13,
      0.097 * Math.sin((j * tau) / 4),
    );
    craft.add(l);
  }
  return craft;
}
