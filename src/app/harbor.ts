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

export const wards = [
  [-5.1, 1.18, -3.4],
  [8.4, 4.91, -10.5],
  [-10.5, 1.16, -19],
  [6.8, 1.15, -27.5],
  [-12, 4.16, -36],
  [11, 3.78, -46],
];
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
    geo.computeBoundingSphere();
    const center = geo.boundingSphere!.center.clone();
    geo.translate(-center.x, -center.y, -center.z);
    const piece = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        flatShading: true,
        vertexColors: true,
        roughness: 0.87,
      }),
    );
    piece.position.copy(center);
    parent.add(piece);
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
  let focusZ = 0,
    dusk = false;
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
    // Soft light on the road without a dynamic light for every lamp.
    const pavement = document.createElement("canvas");
    pavement.width = pavement.height = 96;
    const brush = pavement.getContext("2d")!;
    const radial = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    radial.addColorStop(0, "rgba(255,225,149,.54)");
    radial.addColorStop(0.45, "rgba(255,217,129,.26)");
    radial.addColorStop(1, "rgba(255,200,100,0)");
    brush.fillStyle = radial;
    brush.fillRect(0, 0, 96, 96);
    const glowMap = new T.CanvasTexture(pavement);
    glowMap.colorSpace = T.SRGBColorSpace;
    const glowMaterial = new T.MeshBasicMaterial({
      map: glowMap,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    function pool(
      parent: T.Group,
      x: number,
      y: number,
      z: number,
      w: number,
      l: number,
    ) {
      const glow = new T.Mesh(new T.PlaneGeometry(w, l), glowMaterial);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(x, y, z);
      parent.add(glow);
      return glow;
    }
    const asphalt = 0x394450,
      concrete = 0xabb5b9,
      paint = 0xfff6da,
      curb = 0x606c78;
    box(0, 1.17, 9.68, 8.6, 0.31, 3.84, concrete);
    for (let i = -4; i <= 4; i++)
      for (let k = 0; k < 4; k++)
        box(
          i * 0.95,
          1.327,
          8.24 + k * 0.95,
          0.932,
          0.025,
          0.932,
          (i + k) % 2 ? 0xcbd0c9 : 0xd5d5c9,
        );
    box(0, 1.22, 6.07, 1.44, 0.23, 3.54, concrete);
    for (const side of [-1, 1])
      box(side * 0.56, 1.341, 6.07, 0.038, 0.014, 3.54, paint);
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
    }

    box(0, 1.14, 4.13, 8.9, 0.26, 0.97, concrete);
    for (const a of [-1, 1]) box(a * 2.53, 1.22, 3.58, 3.8, 0.12, 0.15, paint);
    for (let j = -3; j <= 3; j++)
      box(j * 1.36, 0.6, 4.13, 0.14, 1.2, 0.19, dark);

    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++)
        box(side * (1.04 + k * 0.81), 1.487, 4.54, 0.06, 0.47, 0.06, dark);
      box(side * 2.66, 1.734, 4.54, 3.34, 0.069, 0.073, sea);
      box(side * 3.91, 1.52, 4.05, 0.29, 0.54, 0.28, sea);
      box(side * 3.91, 1.804, 4.05, 0.332, 0.067, 0.317, dark);
    }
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

    // The central promenade spans six separate waterfront districts.
    const colors = [red, sea, gold, 0x5f9a78, 0xd86543, 0x8567aa];
    const names = ["STUDIO", "LAB", "CINEMA", "LIBRARY", "AIRPORT", "ROOFTOP"];
    box(0, -0.35, 2, 13, 0.8, 9, 0xe7b57b);
    box(0, 0.065, -0.31, 12.7, 0.1, 1.3, blue);
    for (let k = -10; k <= 10; k++)
      box(k * 0.59, 0.124, -0.31, 0.3, 0.02, 0.045, cream);
    for (const side of [-1, 1]) {
      tower(
        side * 6.8,
        1.72,
        1.93,
        1.72,
        side === 1 ? 2.78 : 1.57,
        side === 1 ? 0xec8259 : sea,
      );
      for (let k = 0; k < 3; k++)
        tree(side * (3.8 + k * 0.87), 2.83, 1.68 + rand());
      box(side * 3.25, 1.84, 3.61, 0.105, 1.22, 0.1, dark);
      sign(
        side === 1 ? "LAB  >" : "<  STUDIO",
        side * 3.25,
        2.38,
        3.68,
        1.57,
        0.43,
        "#163549",
        "#fff1cb",
      );
    }
    for (let j = 0; j < 10; j++) {
      const z = 2 - j * 6;
      box(0, -0.68, z, 100, 0.2, 6.02, 0x39b9bf);

      if (j < 9) {
        const north = Math.max(-46, z - 3),
          south = Math.min(1, z + 3),
          mid = (north + south) / 2,
          len = south - north;
        box(0, 1.07, mid, 6.32, 0.23, len, curb);
        box(0, 1.195, mid, 5.04, 0.05, len, asphalt);
        box(0, 1.26, mid, 1.02, 0.105, len, concrete);
        for (const a of [-1, 1]) {
          box(a * 2.78, 1.25, mid, 0.74, 0.13, len, concrete);
          box(a * 2.04, 0.31, mid, 0.37, 1.85, 0.63, curb);
          box(a * 0.59, 1.225, mid, 0.046, 0.012, len, gold);
          box(a * 2.32, 1.225, mid, 0.044, 0.012, len, paint);
          for (let k = north + 0.25; k < south; k += 0.5) {
            const stripe = Math.floor((k + 50) * 2) % 2 ? ink : paint;
            box(a * 2.45, 1.28, k, 0.096, 0.102, 0.496, stripe);
            box(a * 0.47, 1.306, k, 0.089, 0.049, 0.496, stripe);
          }
          for (let k = north + 0.5; k < south; k += 1.5)
            if (!wards.some(([, , wz]) => Math.abs(k - wz - 2.38) < 1.1))
              box(a * 1.45, 1.228, k, 0.053, 0.014, 0.77, paint);
          for (let k = north + 0.5; k < south; k += 1) {
            box(a * 2.79, 1.318, k, 0.58, 0.01, 0.018, curb);
            if (
              !wards.some(
                ([x, , wz]) =>
                  Math.sign(x) === a && Math.abs(k - wz - 2.38) < 1.39,
              )
            ) {
              box(a * 3.09, 1.52, k, 0.055, 0.43, 0.055, dark);
              box(a * 3.09, 1.72, k, 0.064, 0.056, 1.02, glass);
            }
          }
          if (len >= 4) {
            const pole = mid + a * 1.13;
            pool(lights, a * 2.04, 1.25, pole, 2.15, 3.45);
            box(a * 2.97, 2.51, pole, 0.059, 2.44, 0.059, dark);
            box(a * 2.97, 1.48, pole, 0.146, 0.34, 0.146, ink);
            box(a * 2.55, 3.7, pole, 0.9, 0.063, 0.069, dark);
            box(a * 2.15, 3.68, pole, 0.47, 0.105, 0.22, blue);
            box(a * 2.15, 3.61, pole, 0.43, 0.045, 0.19, 0xffe68b);
            box(
              a * 2.78,
              3.04,
              pole,
              0.33,
              0.65,
              0.054,
              colors[(j + (a === 1 ? 2 : 0)) % 6],
            );
            box(
              a * 2.78,
              3.07,
              pole + 0.038,
              0.157,
              0.157,
              0.025,
              paint,
              [0, 0, 0.785],
            );
          }
        }
      }
      for (const a of [-1, 1]) {
        const x = a * (j === 0 ? 12 : 18 + rand() * 5);
        cyl(x, -0.39, z, 4.52, 4.13, 0.75, 0x78a592, 8);
        for (let k = -1; k <= 1; k++) {
          const h = 2 + rand() * 8;
          box(
            x + k * 1.78,
            h / 2,
            z,
            1.68,
            h,
            2,
            [0x84abb5, 0xf9c494, 0x7dc0ba][k + 1],
          );
          for (let y = 0.45; y < h; y += 0.77)
            box(x + k * 1.78, y, z, 1.72, 0.23, 2.035, glass);
          box(x + k * 1.78, h, z, 1.8, 0.17, 2.12, white);
        }
        for (let i = 0; i < 8; i++)
          box(
            a * (1.5 + rand() * 11),
            -0.569,
            z - 3 + rand() * 6,
            0.23 + rand() * 0.68,
            0.015,
            0.064,
            0x8de7df,
          );
      }
      flush();
    }
    wards.forEach(([x, y, z], i) => {
      const a = Math.sign(x),
        color = colors[i],
        street = z + 2.38;
      cyl(x, -0.34, z, 4.05, 3.85, 0.67, 0xb9865a, 10);
      cyl(x, 0.02, z, 4.07, 4.05, 0.1, 0x91c998, 10);
      box(x, y / 2 - 0.08, z, 3.34, y - 0.16, 2.85, color);
      box(x, y - 0.1, z, 3.76, 0.18, 3.28, cream);
      for (let k = 0.39; k < y - 0.25; k += 0.68)
        box(x, k, z, 3.39, 0.33, 2.91, glass);
      sign(names[i], x, y - 0.45, z + 1.49, 2.51, 0.55, "#133447", "#fff4c8");
      box(x, 1.12, z + 1.85, 3.76, 0.29, 2.35, cream);

      const span = Math.abs(x) - 3.1,
        center = a * (3.1 + span / 2);
      box(center, 1.145, street, span, 0.24, 2.03, concrete);
      box(center, 1.28, street, span, 0.04, 1.5, asphalt);
      for (let k = 3.36; k < Math.abs(x); k += 0.86)
        box(a * k, 1.306, street, 0.43, 0.011, 0.044, paint);
      for (const b of [-1, 1]) {
        box(center, 1.31, street + b * 0.85, span, 0.115, 0.23, concrete);
        box(center, 1.312, street + b * 0.69, span, 0.018, 0.045, gold);
      }
      for (let k = 3.65; k < Math.abs(x) - 0.55; k += 1.53) {
        box(a * k, 0.38, street, 0.18, 1.63, 0.83, curb);
        box(a * k, 1.56, street - 0.91, 0.084, 0.6, 0.084, dark);
        ball(a * k, 1.89, street - 0.91, 0.105, 0.12, 0.105, gold);
      }
      for (let j = 0; j < 8; j++)
        box(a * (0.686 + j * 0.221), 1.239, street, 0.122, 0.023, 0.92, paint);
      box(a * 1.45, 1.24, street - a * 0.82, 1.75, 0.025, 0.092, paint);
      box(a * 2.83, 1.98, street - 0.94, 0.065, 1.38, 0.065, dark);
      sign(
        names[i],
        a * 2.83,
        2.61,
        street - 0.89,
        1.52,
        0.38,
        "#124844",
        "#fff3c6",
      );

      if (span > 3) {
        // Two-wheelers parked against the outer curb.
        for (let n = 0; n < 2; n++) {
          const sx = a * (Math.abs(x) - 1.88 - n * 1.08),
            sz = street + 0.53;
          for (const b of [-1, 1]) {
            cyl(sx + b * 0.267, 1.432, sz, 0.133, 0.133, 0.113, ink, 9, [
              Math.PI / 2,
              0,
              0,
            ]);
            cyl(sx + b * 0.267, 1.432, sz, 0.069, 0.069, 0.129, concrete, 7, [
              Math.PI / 2,
              0,
              0,
            ]);
          }
          box(sx, 1.529, sz, 0.564, 0.129, 0.185, n ? red : sea);
          box(sx - 0.126, 1.654, sz, 0.344, 0.121, 0.217, ink);
          box(sx + 0.239, 1.698, sz, 0.092, 0.41, 0.132, dark, [0, 0, 0.16]);
          box(sx + 0.215, 1.875, sz, 0.061, 0.054, 0.365, ink);
          ball(sx + 0.284, 1.807, sz, 0.089, 0.083, 0.097, cream);
        }
      }
      if (i === 2 || i === 4 || i === 5) {
        const bx = -a * 2.83;
        for (const b of [-1, 1])
          box(bx, 1.99, street + b * 0.91, 0.055, 1.33, 0.067, dark);
        box(bx, 2.69, street, 0.91, 0.11, 2.19, color);
        box(bx, 1.59, street, 0.39, 0.13, 1.45, wood);
        sign("BUS", bx, 2.53, street + 1.01, 0.68, 0.25, "#164366", "#ffecc0");
      }
      for (let k = -1; k <= 1; k++)
        tree(x + a * 2.65, z + k * 1.45, 1.65 + rand() * 1.3, 0.07);
      tower(x - a * 0.64, z - 2.36, 1.83, 1.28, 1.9 + rand() * 1.3, color);
      const opposite = -a * (8.75 + i * 1.1);
      cyl(opposite, -0.34, z + 0.88, 2.47, 2.18, 0.72, 0x8fb692, 9);
      tower(
        opposite,
        z + 0.87,
        2.22,
        2.43,
        2.4 + rand() * 3.8,
        i % 2 ? sea : 0xf6bd73,
      );
      tree(opposite - a * 1.22, z + 2.14, 1.77);
      flush();
    });

    for (const z of [1, -46]) {
      cyl(0, 1.085, z, 2.65, 2.65, 0.26, asphalt, 40);
      cyl(0, 1.22, z, 0.51, 0.51, 0.14, concrete, 18);
      for (let k = 0; k < 8; k++) {
        const angle = (z === 1 ? 0 : Math.PI) + ((k - 3.5) * Math.PI) / 8;
        box(
          Math.sin(angle) * 1.45,
          1.226,
          z + Math.cos(angle) * 1.45,
          0.32,
          0.013,
          0.05,
          paint,
          [0, angle, 0],
        );
      }
    }
    box(0, 1.26, 3.73, 1.01, 0.11, 0.68, concrete);
    for (let i = 0; i < 8; i++)
      box(0, 1.226, 1.55 + i * 0.238, 0.85, 0.014, 0.12, paint);
    for (let i = -4; i <= 4; i++)
      tower(i * 2.55, -51, 2.3, 2, 2 + rand() * 5, 0x72aaba);
    box(0, -0.3, -51, 25, 0.67, 3, 0xa1baa4);
    flush();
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
    for (let i = 0; i < 2; i++)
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
            (((t * 1.58 + i * 6.2) % 12.4) - 6.2) * (i % 2 ? 1 : -1),
            0,
            i % 2 ? 0 : -0.63,
          ),
      );

    // Closed two-lane circuit, with tangents matched at each turn.
    for (let lane = 0; lane < 2; lane++) {
      const radius = lane ? 1.88 : 1.018,
        curve = Math.PI * radius,
        loop = 94 + 2 * curve,
        count = lane ? 6 : 8;
      for (let i = 0; i < count; i++) {
        const kind = (i + lane * 3) % 9,
          bus = kind === 0,
          rick = kind === 3,
          taxi = kind === 2 || kind === 6;
        const body = bus
          ? i % 2
            ? red
            : sea
          : rick
            ? 0x168451
            : taxi
              ? gold
              : [
                  white,
                  red,
                  sea,
                  blue,
                  0x9059a6,
                  0xe4e6e7,
                  red,
                  0x327fd6,
                  0xe46c49,
                ][kind];
        const l = bus ? 1.86 : rick ? 0.81 : 1.22,
          w = bus ? 0.683 : rick ? 0.485 : 0.59;
        moving(
          () => {
            box(0, 0.023, 0, w + 0.085, 0.018, l + 0.07, 0x222d38);
            box(0, 0.235, 0, w, 0.246, l, body);
            box(0, 0.126, 0, w * 0.97, 0.084, l + 0.025, ink);
            box(
              0,
              bus ? 0.553 : 0.463,
              rick ? -0.07 : -0.046,
              w * 0.93,
              bus ? 0.43 : 0.256,
              l * (bus ? 0.967 : 0.646),
              dark,
            );
            box(
              0,
              bus ? 0.797 : 0.612,
              -0.046,
              w * 0.98,
              0.077,
              l * (bus ? 0.99 : 0.615),
              rick ? gold : body,
            );
            if (taxi) box(0, 0.696, 0, 0.24, 0.095, 0.14, white);
            for (const b of [-1, 1]) {
              box(
                b * w * 0.32,
                0.253,
                l / 2 + 0.008,
                0.127,
                0.073,
                0.028,
                0xfff6ae,
              );
              box(
                b * w * 0.32,
                0.235,
                -l / 2 - 0.01,
                0.12,
                0.085,
                0.027,
                0xff3225,
              );
              for (const q of [-1, 1])
                cyl(
                  b * w * 0.484,
                  0.139,
                  l * 0.322 * q,
                  0.126,
                  0.126,
                  0.072,
                  ink,
                  8,
                  [0, 0, Math.PI / 2],
                );
              for (let d = bus ? -2 : 0; d <= (bus ? 2 : 0); d++)
                box(
                  b * w * 0.471,
                  bus ? 0.538 : 0.46,
                  d * 0.31,
                  0.034,
                  bus ? 0.45 : 0.25,
                  0.041,
                  body,
                );
            }
            box(0, 0.203, -l / 2 - 0.018, 0.146, 0.063, 0.026, cream);
          },
          (o, t) => {
            if (!o.userData.beam)
              o.userData.beam = pool(o, 0, 0.024, l / 2 + 0.49, 0.92, 1.49);
            o.userData.beam.visible = dusk;
            const u =
              ((i * loop) / count +
                (i % 2 ? 4.1 : 0) +
                t * (lane ? 1.96 : 2.71) +
                lane * 6.4) %
              loop;
            let x, z, angle;
            if (u < 47) {
              x = -radius;
              z = u - 46;
              angle = 0;
            } else if (u < 47 + curve) {
              angle = (u - 47) / radius;
              x = -radius * Math.cos(angle);
              z = 1 + radius * Math.sin(angle);
            } else if (u < 94 + curve) {
              x = radius;
              z = 48 + curve - u;
              angle = Math.PI;
            } else {
              angle = Math.PI + (u - 94 - curve) / radius;
              x = -radius * Math.cos(angle);
              z = -46 + radius * Math.sin(angle);
            }
            o.position.set(x, 1.23, z);
            o.rotation.y = angle;
            o.visible = Math.abs(z - focusZ) < 21;
          },
        );
      }
    }
    moving(plane, (o, t) => {
      const a = t * 0.31 - 1.32;
      o.position.set(
        10.56 * Math.sin(a),
        5.45 + 0.56 * Math.cos(a * 2),
        21.81 * Math.cos(a) - 19,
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
            k * (3.2 + Math.sin(a) * 0.4),
            -0.45 + 0.04 * Math.sin(t * 2 + k),
            -19 + 17 * Math.cos(t * 0.17 + k),
          );
          o.rotation.z = 0.08 * Math.cos(2 * t);
        },
      );

    for (let i = 0; i < 22; i++) {
      const a = i % 2 ? 1 : -1;
      const legs: T.Group[] = [];
      moving(
        () => {
          cyl(
            0,
            0.382,
            0,
            0.112,
            0.14,
            0.31,
            [red, blue, sea, gold, 0xb34577][i % 5],
            6,
          );
          ball(0, 0.65, 0, 0.138, 0.147, 0.14, i % 3 ? 0xe9a579 : 0xad6343);
          cyl(0, 0.748, 0, 0.115, 0.145, 0.106, i % 3 ? ink : wood, 7);
          box(0, 0.41, -0.14, 0.19, 0.237, 0.12, wood);
          for (const b of [-1, 1]) {
            box(b * 0.143, 0.37, 0, 0.066, 0.269, 0.093, cream);
            const leg = new T.Group();
            box(b * 0.066, -0.12, 0, 0.088, 0.24, 0.092, ink);
            box(b * 0.066, -0.239, 0.035, 0.092, 0.052, 0.151, white);
            const geo = parts.splice(-2);
            const m = mergeGeometries(geo);
            geo.forEach((g) => g.dispose());
            m.computeVertexNormals();
            leg.add(
              new T.Mesh(m, new T.MeshStandardMaterial({ vertexColors: true })),
            );
            leg.position.y = 0.268;
            legs.push(leg);
          }
        },
        (o, t) => {
          if (!legs[0].parent) o.add(...legs);
          const phase = i * 2.9 + t * 0.27,
            z = -1 - Math.floor(i / 2) * 4.15 + Math.cos(phase) * 1.78;
          o.visible = Math.abs(z - focusZ) < 18;
          o.position.set(
            a * 2.67,
            1.33 + 0.027 * Math.abs(Math.sin(phase * 26)),
            z,
          );
          o.rotation.y = Math.sin(phase) > 0 ? Math.PI : 0;
          legs.forEach(
            (leg, k) =>
              (leg.rotation.x = (k ? 1 : -1) * Math.sin(phase * 26) * 0.53),
          );
        },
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
    tick(t: number, night: boolean, focus = 0) {
      focusZ = focus;
      dusk = night;
      updates.forEach((fn) => fn(t));
      lights.visible = night;
    },
  };
}
