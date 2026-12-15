import * as T from "three";
import { buildIsland, buildBalloon } from "./landmarks";

export type View = {
  index: number;
  map: boolean;
  angle: number;
  tilt: number;
  x: number;
  y: number;
  quiet: boolean;
  hit?: (x: number, y: number) => number;
};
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
  const balloon = buildBalloon();
  scene.add(balloon);
  for (const s of islands) scene.add(s.island);

  const root = canvas.parentElement!;
  const V = T.Vector3,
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
  const dots: T.Mesh[] = [];
  const bead = new T.IcosahedronGeometry(0.105, 0),
    gold = new T.MeshBasicMaterial({ color: 0xfba542 });
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 12; j++) {
      const dot = new T.Mesh(bead, gold);
      dots.push(dot);
      scene.add(dot);
    }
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
    dots.forEach((dot, i) => {
      const k = Math.floor(i / 12),
        u = 0.26 + (i % 12) * 0.044;
      dot.position.lerpVectors(ports[k], ports[k + 1], u);
      dot.position.y += 0.85 * Math.sin(Math.PI * u);
    });
    if (active < 0) fov = mapFov();
  }
  const takeoff = new V();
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
      wide = chart || view.map;
      duration = wide
        ? 1950
        : Math.min(2850, 1850 + focus.distanceTo(ports[view.index]) * 32);
      start.copy(focus);
      takeoff.copy(balloon.position);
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
    if (p < 1) {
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
    } else {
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
    const flight = p < 0.86;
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
      island.position.y = port.y + Math.sin(t * 0.85 + i) * 0.065;
      const d = port.distanceTo(camera.position);
      island.visible = i === active || d > Math.min(8, range * 0.71);
      for (const rotor of moving) rotor.object.rotation.z = t * rotor.speed;
      if (chart && buttons[i]) {
        probe.copy(port).project(camera);
        buttons[i].style.left = (1 + probe.x) * 50 + "%";
        buttons[i].style.top = (1 - probe.y) * 50 + "%";
      }
    });
    balloon.position
      .copy(focus)
      .add(
        unit.set(
          Math.cos(yaw) * 2.1,
          1.7 + 0.13 * Math.sin(t * 1.4) + arc * 1.2,
          -Math.sin(yaw) * 2.1,
        ),
      );
    if (chart)
      balloon.position.lerp(ports[active].clone().add(unit.set(2, 2, 0)), u);
    if (wide && p < 1) balloon.position.lerp(takeoff, 1 - u);
    balloon.rotation.z = Math.sin(t * 0.8) * 0.05 + bank;
    balloon.rotation.y = t * 0.18;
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
      string,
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
          o.material.dispose();
        }
      });
      renderer?.dispose();
    },
  };
}
