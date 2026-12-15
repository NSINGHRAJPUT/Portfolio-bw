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
};
export function mount(canvas: HTMLCanvasElement, view: View) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.01, 200);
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
  const target = new T.Vector3(),
    unit = new T.Vector3();
  let w = 1,
    h = 1,
    raf = 0,
    prev = 0,
    t = 0,
    from = 0,
    active = 0,
    map = 0,
    spin = -0.51,
    tip = 0.42,
    anim = 1,
    visible = true;
  let moving = false;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    if (renderer) renderer.setSize(w, h, false);
    else {
      canvas.width = w;
      canvas.height = h;
    }
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 2200);
    camera.updateMatrixWorld();
  }
  const scale = (o: T.Object3D, x: number, y: number, z: number, s: number) => {
    o.position.set(x - w * 0.5, h * 0.5 - y, z);
    o.scale.setScalar(s);
  };
  // The camera measures in CSS pixels, including during chart-to-detail flights.
  camera.near = 0.1;
  camera.far = 5000;
  camera.position.z = 2200;
  function frame(now: number) {
    if (!visible) return;
    raf = requestAnimationFrame(frame);
    if (now - prev < (map === 1 && view.map ? 90 : renderer ? 26 : 46)) return;
    const dt = Math.min(0.44, (now - prev) / 1000);
    prev = now;
    if (!view.quiet) t += dt;
    if (active !== view.index) {
      from = active;
      active = view.index;
      anim = map > 0.25 ? 1 : 0;
    }
    const old = map;
    const damp = view.quiet ? 1 : 1 - Math.exp(-dt * 7);
    map += ((view.map ? 1 : 0) - map) * damp;
    spin += (view.angle + view.x * 0.27 - spin) * damp;
    tip += (view.tilt + view.y * 0.14 - tip) * damp;
    if (Math.abs(map - (view.map ? 1 : 0)) < 0.002) map = view.map ? 1 : 0;
    const before = anim;
    anim = view.quiet ? 1 : Math.min(1, anim + dt / 0.91);
    moving = anim < 1 || old !== map || before !== anim;
    const u = anim * anim * (3 - 2 * anim),
      lift = Math.sin(Math.PI * u);
    const mobile = w < 730;
    const size = mobile
      ? Math.min(w * 0.127, h * 0.057)
      : Math.min(w * 0.088, h * 0.096);
    const cx = mobile ? w * 0.5 : w * 0.705,
      cy = mobile ? h * 0.285 : h * 0.486;
    const mapScale = Math.min(w / (mobile ? 21 : 26), h / (mobile ? 24 : 24.5));
    const start = mobile ? 0.188 : 0.218,
      end = mobile ? 0.739 : 0.727;
    camera.position.z = 2200;
    for (let k = 0; k < 9; k++) {
      const { island, moving: rotors } = islands[k];
      const current = k === active,
        last = k === from && !current;
      const detail = current ? u : last ? 1 - u : 0;
      island.visible = map > 0.005 || detail > 0.001;
      if (!island.visible) continue;
      const side = active > from ? 1 : -1;
      const mx = w * (0.5 + ((k % 3) - 1) * (mobile ? 0.315 : 0.286)),
        my = h * (start + (Math.floor(k / 3) * (end - start)) / 2);
      const dx =
        cx +
        side * (current ? 1 : -1) * (1 - detail) * w * (mobile ? 1.06 : 0.76);
      const dy =
        cy + (1 - detail) * h * 0.16 + Math.sin(t * 0.93 + k) * size * 0.036;
      const s =
        size * (1 - lift * 0.31) * (0.25 + detail * 0.75) * (1 - map) +
        mapScale * map;
      scale(
        island,
        dx * (1 - map) + mx * map,
        dy * (1 - map) + my * map,
        current ? 0 : -400,
        s,
      );
      island.rotation.order = "YXZ";
      island.rotation.set(
        (tip + lift * 0.34) * (1 - map) + map * 0.51,
        (spin + lift * 0.73 * side) * (1 - map) - 0.53 * map,
        0,
        "XYZ",
      );
      for (const rotor of rotors) rotor.object.rotation.z = t * rotor.speed;
      if (current) target.set(mx, my, 0);
    }
    const bx = cx + (1.91 + Math.sin(t * 0.48) * 0.12 + view.x * 0.33) * size;
    const by = cy - size * (1.78 + Math.sin(t * 1.33) * 0.098 + lift * 0.82);
    scale(
      balloon,
      (bx + lift * size * (from < active ? -1 : 1) * 1.6) * (1 - map) +
        (target.x + 2.18 * mapScale) * map,
      by * (1 - map) + (target.y - 1.21 * mapScale) * map,
      400,
      size * (1 - map) + mapScale * map,
    );
    balloon.rotation.z = Math.sin(t * 0.8) * 0.048 + lift * 0.16;
    balloon.rotation.y = t * 0.18;
    if (renderer) renderer.render(scene, camera);
    else if (cpu) drawTriangles(cpu);
    if (view.quiet && !moving) {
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
    scene.traverseVisible((o) => {
      if (!(o instanceof T.Mesh)) return;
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
        if (normal.z < 0) normal.negate();
        if (colors) tint.fromBufferAttribute(colors, j);
        else tint.copy(o.material.color);
        tint.multiplyScalar(0.61 + 0.69 * Math.max(0, normal.dot(light)));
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
    faces.sort((a, b) => a[0] - b[0]);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.lineWidth = 0.54;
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
