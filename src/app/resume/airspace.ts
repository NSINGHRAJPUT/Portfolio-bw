import * as T from "three";
import { buildIsland } from "./landmarks";

import { crossing, traveler, smooth, turn, forward } from "./trek";
export type View = {
  busy?: boolean;
  index: number;
  map: boolean;
  angle: number;
  tilt: number;
  x: number;
  y: number;
  quiet: boolean;
  hit?: (x: number, y: number) => number;
};
// Roof-mounted enamel signs, measured in each landmark's local coordinates.
const signs: [string, number, number, number][] = [
  ["Neeraj", -0.48, 1.64, 0.13],
  ["Webreate", -0.43, 1.28, 0.02],
  ["Tiny Script", 0.05, 2.26, -0.17],
  ["Anthem", -0.92, 1.24, 0.04],
  ["Webguruz", -0.91, 1.24, 0.13],
  ["Luminoguru", 0.13, 2.55, -0.02],
  ["Skills", 0, 1.5, -0.21],
  ["Projects", -0.24, 1.73, -0.37],
  ["Education", 0, 1.54, 0.62],
];
function roofSign(island: T.Group, index: number) {
  const [label, x, y, z] = signs[index];
  const board = document.createElement("canvas");
  const ctx = board.getContext("2d")!;
  const font = "900 84px Arial, sans-serif";
  ctx.font = font;
  board.width = Math.ceil(ctx.measureText(label).width + 98);
  board.height = 144;
  const width = board.width / 280,
    height = board.height / 280;
  ctx.fillStyle = "#102e36";
  ctx.fillRect(0, 0, board.width, 144);
  ctx.strokeStyle = "#ffbe60";
  ctx.lineWidth = 6;
  ctx.strokeRect(7, 7, board.width - 14, 130);
  ctx.fillStyle = "#fff5ce";
  ctx.textAlign = "center";
  ctx.font = font;
  ctx.fillText(label, board.width / 2, 100);
  for (const pin of [25, board.width - 25]) {
    ctx.beginPath();
    ctx.arc(pin, 72, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const map = new T.CanvasTexture(board);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const sign = new T.Group();
  island.add(sign);
  sign.position.set(x, y + 0.31, z);
  sign.rotation.y = 0.29;
  const trim = new T.MeshStandardMaterial({ color: 0x70422a });
  for (const side of [-1, 1]) {
    const pole = new T.Mesh(new T.BoxGeometry(0.058, 0.55, 0.067), trim);
    pole.position.set(side * Math.min(0.36, width * 0.28), -0.46, 0);
    sign.add(pole);
    const panel = new T.Mesh(
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ map, toneMapped: false }),
    );
    panel.position.z = 0.055 * side;
    panel.rotation.y = side < 0 ? Math.PI : 0;
    sign.add(panel);
  }
  const edge = new T.Mesh(new T.BoxGeometry(width, 0.513, 0.092), trim);
  sign.add(edge);
}

export function mount(canvas: HTMLCanvasElement, view: View) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(48, 1, 0.12, 220);
  let renderer: T.WebGLRenderer | undefined;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (gl) {
    renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 2000 / innerWidth));
  }
  const cpu = renderer ? null : canvas.getContext("2d");
  const sky = new T.HemisphereLight(0xfffeef, 0xc8d7f0, 1.85);
  const sun = new T.DirectionalLight(0xffefd7, 2.22);
  sun.position.set(-5, 9, 5);
  scene.add(sky, sun);
  const islands = Array.from({ length: 9 }, (_, i) => buildIsland(i));
  islands.forEach(({ island }, i) => roofSign(island, i));
  const walker = traveler();
  scene.add(walker.body);
  for (const s of islands) scene.add(s.island);

  const root = canvas.parentElement!;
  const V = T.Vector3,
    upAxis = new V(0, 1, 0),
    unit = new V(),
    focus = new V(),
    start = new V(),
    probe = new V();
  // The bends in the itinerary are permanent world coordinates.
  const coords = [
    [-12, 0, 11],
    [0, 1, 10],
    [12, -0.5, 12],
    [11, 1, 0],
    [0, 0, 0],
    [-12, -0.7, -1],
    [-11, 1, -12],
    [1, -0.4, -11],
    [12, 0.6, -12],
  ];
  const ports = coords.map(([x, y, z]) => new V(x, y, z));
  const bearings = [-0.65, 0.24, 0.74, 1.28, 0.32, -1.36, -2.3, -2.96, -3.8];

  const bridges: ReturnType<typeof crossing>[] = [];
  const face = (i: number) => bearings[i] - 0.51;
  const stopAt = (i: number) =>
    ports[i]
      .clone()
      .addScaledVector(forward(face(i)), 1.94)
      .addScaledVector(new V(0, 1, 0), 0.115);
  let origin = 0,
    travel = false,
    running = false,
    viaMap = false,
    routeLength = 0;
  const fog = new T.Fog(0xe4f4ef, 10, 39);
  scene.fog = fog;
  let w = 1,
    h = 1,
    raf = 0,
    prev = 0,
    t = 0,
    visible = true,
    active = -1,
    chart = true,
    yaw = 0,
    pitch = 1,
    range = 65,
    fov = 40,
    ox = 0,
    oy = -0.04,
    bank = 0,
    sy = 0,
    sp = 0,
    sr = 0,
    sf = 0,
    sx = 0,
    sv = 0,
    sb = 0,
    began = 0,
    duration = 0,
    wide = true;
  const mix = T.MathUtils.lerp;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    if (renderer) renderer.setSize(w, h, false);
    else {
      canvas.width = w;
      canvas.height = h;
    }
    ports.forEach((p, i) => {
      p.z = coords[i][2] * (w < 730 ? 1.6 : 1);
      islands[i].island.position.copy(p);
      islands[i].island.rotation.y = bearings[i] - 0.51;
    });

    bridges.splice(0).forEach(({ mesh }) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    for (let i = 0; i < 8; i++) {
      const bridge = crossing(ports[i], ports[i + 1], face(i), face(i + 1));
      scene.add(bridge.mesh);
      bridges.push(bridge);
    }
    if (active < 0) fov = mapFov();
  }

  const ray = new T.Raycaster();
  view.hit = (x, y) => {
    if (root.dataset.flight === "true") return -1;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2((2 * (x - box.left)) / w - 1, 1 - (2 * (y - box.top)) / h),
      camera,
    );
    const hit = ray.intersectObjects(
      islands.filter((s) => s.island.visible).map((s) => s.island),
      true,
    )[0];
    if (!hit) return -1;
    let item: T.Object3D = hit.object;
    while (item.parent && item.parent !== scene) item = item.parent;
    return islands.findIndex((s) => s.island === item);
  };
  function mapFov() {
    return T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(w < 730 ? 29 : 19, (18 * h) / w) / 68),
    );
  }
  function frame(now: number) {
    if (!visible) return;
    raf = requestAnimationFrame(frame);
    if (
      !view.quiet &&
      now - prev < (chart && now - began > duration ? 100 : renderer ? 16 : 35)
    )
      return;
    const dt = Math.min(0.12, (now - prev) / 1000);
    prev = now;
    if (!view.quiet) t += dt;
    if (active !== view.index || chart !== view.map) {
      origin = active < 0 ? view.index : active;
      travel = origin !== view.index;
      viaMap = chart && travel;
      running = travel && view.index === origin + 1;
      wide = !travel;
      routeLength = running
        ? bridges[origin].path.getLength()
        : stopAt(origin).distanceTo(stopAt(view.index));
      duration = travel
        ? (viaMap ? 1150 : 0) +
          (running
            ? Math.min(5300, 2000 + routeLength * 155)
            : 2450 + routeLength * 26)
        : 1950;
      start.copy(focus);
      sy = yaw;
      sp = pitch;
      sr = range;
      sf = fov;
      sx = ox;
      sv = oy;
      sb = bank;
      active = view.index;
      chart = view.map;
      began = now;
    }
    const p = view.quiet ? 1 : Math.min(1, (now - began) / duration);
    const u = p * p * (3 - 2 * p),
      arc = Math.sin(Math.PI * u);
    const mobile = w < 730,
      damp = view.quiet ? 1 : 1 - Math.exp(-dt * 8);
    const desired = chart
      ? 0
      : bearings[active] - 0.51 - view.angle - view.x * 0.32;
    const delta = Math.atan2(Math.sin(desired - sy), Math.cos(desired - sy));
    const elevation = chart ? 1.04 : Math.max(0.19, view.tilt + view.y * 0.13);
    const dist = chart ? 68 : mobile ? 11.8 : Math.max(11.8, (14 * h) / w);
    const x = chart || mobile ? 0 : 0.205,
      y = chart ? -0.047 : mobile ? -0.225 : -0.018;
    const lens = chart
      ? mapFov()
      : mobile
        ? T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.89, (0.39 * h) / w)))
        : 49;
    const direction = ports[active].x >= start.x ? 1 : -1;
    if (p < 1 && !travel) {
      focus.copy(start).lerp(chart ? unit.set(0, 0, 0) : ports[active], u);
      focus.y += arc * (wide ? 1 : 2.5);
      focus.z += arc * (wide ? 0 : 2.3);
      yaw = sy + delta * u + direction * arc * (wide ? 0.39 : 0.61);
      pitch = mix(sp, elevation, u) + arc * (wide ? 0.09 : 0.38);
      range = mix(sr, dist, u) + arc * (wide ? 0 : 9);
      fov = mix(sf, lens, u) + arc * 8;
      ox = mix(sx, x, u) * (1 - arc);
      oy = mix(sv, y, u) * (1 - arc);
      bank = sb * (1 - u) + direction * Math.sin(2 * Math.PI * u) * 0.085;
    } else if (p === 1) {
      if (chart) focus.set(0, 0, 0);
      else focus.copy(ports[active]);
      yaw +=
        Math.atan2(Math.sin(desired - yaw), Math.cos(desired - yaw)) * damp;
      pitch = mix(pitch, elevation, damp);
      range = dist;
      ox = x;
      oy = y;
      bank = 0;
      fov = lens;
    }

    const elapsed = p * duration;
    const lead = viaMap ? 1150 : 0;
    const phase = travel
      ? Math.max(0, (elapsed - lead) / (duration - lead))
      : 1;
    const ramp = smooth(phase, 0.035, 0.22) * (1 - smooth(phase, 0.8, 0.99));
    const player = walker.body;
    player.position.copy(stopAt(active));
    player.rotation.y = bearings[active];
    let stride = 0,
      run = 0,
      leap = 0,
      bend = 0;
    if (travel && p < 1) {
      const a = stopAt(origin),
        b = stopAt(active);
      let heading = 0;
      if (running) {
        const route = bridges[origin].path;
        // Accelerate and brake at the ends, with constant speed on the deck.
        const step =
          phase < 0.12
            ? (phase * phase) / 0.24
            : phase > 0.88
              ? 0.88 - (1 - phase) ** 2 / 0.24
              : phase - 0.06;
        const progress = step / 0.88;
        route.getPointAt(progress, player.position);
        const tangent = route.getTangentAt(progress);
        heading = Math.atan2(tangent.x, tangent.z);
        stride = progress * routeLength * 4.5;
        run = smooth(phase, 0, 0.105) * (1 - smooth(phase, 0.9, 1));
      } else {
        const flightTime = T.MathUtils.clamp((phase - 0.17) / 0.62, 0, 1);
        const height = 4.3 + 0.175 * routeLength;
        heading = Math.atan2(b.x - a.x, b.z - a.z);
        player.position.lerpVectors(a, b, flightTime);
        player.position.y += 4 * height * flightTime * (1 - flightTime);
        leap = smooth(phase, 0.16, 0.32) * (1 - smooth(phase, 0.68, 0.79));
        bend =
          smooth(phase, 0.025, 0.115) * (1 - smooth(phase, 0.115, 0.17)) +
          smooth(phase, 0.77, 0.835) * (1 - smooth(phase, 0.835, 0.98));
      }
      const facing =
        bearings[origin] +
        turn(heading - bearings[origin]) * smooth(phase, 0, 0.13);
      player.rotation.y =
        facing + turn(bearings[active] - facing) * smooth(phase, 0.86, 1);
      const ahead = running ? bridges[origin].heading : heading;
      const sideA = ahead + Math.PI / 2,
        sideB = ahead - Math.PI / 2;
      const chase =
        Math.abs(turn(sideA - bearings[origin])) <
        Math.abs(turn(sideB - bearings[origin]))
          ? sideA
          : sideB;
      const cameraIn = viaMap ? smooth(elapsed, 0, lead) : 1;
      const enter = smooth(phase, 0, 0.26),
        leave = smooth(phase, 0.73, 1);
      const initialYaw =
        sy + turn(bearings[origin] - sy) * (viaMap ? cameraIn : 0);
      const followYaw = initialYaw + turn(chase - initialYaw) * enter;
      yaw = followYaw + turn(desired - followYaw) * leave;
      const base = start
        .clone()
        .lerp(ports[origin], viaMap ? cameraIn : 0)
        .lerp(ports[active], leave);
      focus
        .copy(base)
        .lerp(probe.copy(player.position).addScaledVector(upAxis, 0.57), ramp);
      const ease = enter * (1 - leave);
      range = mix(
        mix(sr, dist, cameraIn),
        running ? 6.7 : Math.min(15, 8 + routeLength * 0.2),
        ease,
      );
      pitch = mix(mix(sp, elevation, cameraIn), running ? 0.34 : 0.54, ease);
      fov = mix(mix(sf, lens, cameraIn), mobile ? 65 : 48, ease);
      ox = mix(sx, x, cameraIn) * (1 - ramp);
      oy = mix(sv, y, cameraIn) * (1 - ramp);
      bank = 0.042 * Math.sin(phase * Math.PI * 2) * ease;
    }
    walker.pose(t, stride, run, leap, bend, p === 1 && !chart && !view.quiet);
    view.busy = travel && p < 1;
    const flight = p < (travel ? 0.965 : 0.86);
    if (root.dataset.flight !== String(flight))
      root.dataset.flight = String(flight);
    const distance = range * Math.cos(pitch);
    camera.position
      .set(
        Math.sin(yaw) * distance,
        range * Math.sin(pitch),
        Math.cos(yaw) * distance,
      )
      .add(focus);
    camera.lookAt(focus);
    camera.rotateZ(bank);
    camera.fov = fov;
    camera.setViewOffset(w, h, -ox * w, -oy * h, w, h);
    camera.updateMatrixWorld();
    fog.color.set(root.dataset.night === "true" ? 0x223f5c : 0xdff0ec);
    fog.near = range - (chart ? 0 : 3);
    fog.far = range + (chart ? 32 : 23);
    const buttons = root.querySelectorAll<HTMLElement>(".map6 button");
    ports.forEach((port, i) => {
      const { island, moving } = islands[i];
      island.position.y = port.y;
      const d = port.distanceTo(camera.position);
      island.visible =
        i === active ||
        (travel && p < 1 && i === origin) ||
        d > Math.min(8, range * 0.71);
      for (const rotor of moving) rotor.object.rotation.z = t * rotor.speed;
      if (chart && buttons[i]) {
        probe.copy(port).project(camera);
        buttons[i].style.left = (1 + probe.x) * 50 + "%";
        buttons[i].style.top = (1 - probe.y) * 50 + "%";
      }
    });
    if (renderer) renderer.render(scene, camera);
    else if (cpu) drawTriangles(cpu);
    if (view.quiet) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  // Software projection keeps the scene interactive on machines without WebGL.
  function drawTriangles(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, w, h);
    scene.updateMatrixWorld();
    const light = new T.Vector3(-0.5, 0.9, 0.5).normalize();
    type Face = [
      number,
      string | HTMLCanvasElement,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const faces: Face[] = [];
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      normal = new T.Vector3();
    const tint = new T.Color();
    const vp = new T.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    const frustum = new T.Frustum().setFromProjectionMatrix(vp);
    scene.traverseVisible((o) => {
      if (!(o instanceof T.Mesh) || !frustum.intersectsObject(o)) return;
      const depth = -probe
        .setFromMatrixPosition(o.matrixWorld)
        .applyMatrix4(camera.matrixWorldInverse).z;
      const haze = T.MathUtils.smoothstep(depth, fog.near, fog.far);
      if (haze >= 1) return;
      const g = o.geometry as T.BufferGeometry,
        pts = g.getAttribute("position"),
        colors = g.getAttribute("color"),
        index = g.getIndex();
      // Paint the same sign artwork in the software renderer.
      if (o.material.map instanceof T.CanvasTexture) {
        const project = (i: number) =>
          new V()
            .fromBufferAttribute(pts, i)
            .applyMatrix4(o.matrixWorld)
            .applyMatrix4(vp);
        const tl = project(0),
          tr = project(1),
          bl = project(2);
        if (
          (tr.x - tl.x) * (bl.y - tl.y) - (tr.y - tl.y) * (bl.x - tl.x) < 0 &&
          Math.max(tl.z, tr.z, bl.z) < 1
        )
          faces.push([
            1.5 * (tr.z + bl.z) - 0.0004,
            o.material.map.image,
            tl.x,
            -tl.y,
            tr.x,
            -tr.y,
            bl.x,
            -bl.y,
          ]);
        return;
      }
      for (let j = 0; j < (index ? index.count : pts.count); j += 3) {
        const get = (v: T.Vector3, k: number) =>
          v
            .fromBufferAttribute(pts, index ? index.getX(k) : k)
            .applyMatrix4(o.matrixWorld);
        get(a, j);
        get(b, j + 1);
        get(c, j + 2);
        normal.subVectors(b, a).cross(unit.subVectors(c, a)).normalize();
        if (normal.dot(unit.subVectors(camera.position, a)) <= 0) continue;
        a.applyMatrix4(vp);
        b.applyMatrix4(vp);
        c.applyMatrix4(vp);
        if (Math.max(a.z, b.z, c.z) > 1) continue;
        if (colors) tint.fromBufferAttribute(colors, j);
        else tint.copy(o.material.color);
        tint
          .multiplyScalar(0.61 + 0.69 * Math.max(0, normal.dot(light)))
          .lerp(fog.color, haze);
        faces.push([
          a.z + b.z + c.z,
          tint.getStyle(),
          a.x,
          -a.y,
          b.x,
          -b.y,
          c.x,
          -c.y,
        ]);
      }
    });
    faces.sort((a, b) => b[0] - a[0]);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / 2, h / 2);
    ctx.lineWidth = 1 / w;
    for (const [, fill, x, y, bx, by, cx, cy] of faces) {
      if (typeof fill !== "string") {
        ctx.save();
        ctx.transform(bx - x, by - y, cx - x, cy - y, x, y);
        ctx.drawImage(fill, 0, 0, 1, 1);
        ctx.restore();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = fill;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  function wake() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }
  const observer = new ResizeObserver(() => {
    resize();
    wake();
  });
  observer.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else wake();
  });
  io.observe(canvas);
  resize();
  wake();
  return {
    wake,
    dispose() {
      visible = false;
      delete view.hit;
      io.disconnect();
      observer.disconnect();
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      renderer?.dispose();
    },
  };
}
