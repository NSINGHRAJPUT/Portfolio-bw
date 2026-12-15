import * as T from "three";
import { district, spots } from "./harbor";
export type Tour = {
  stop: number;
  still: boolean;
  night: boolean;
  x: number;
  y: number;
};
export function mountCity(canvas: HTMLCanvasElement, state: Tour) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-8, 8, 8, -8, 0.1, 130),
    root = canvas.parentElement!;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const renderer = gl
    ? new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true })
    : null;
  const cpu = renderer ? null : canvas.getContext("2d");
  const sky = new T.HemisphereLight(0xfff8ee, 0xc3cde6, 1.92),
    sun = new T.DirectionalLight(0xffefcd, 2.18);
  sun.position.set(-4, 8, 5);
  scene.add(sky, sun);
  const cache = new Map<number, ReturnType<typeof district>>();
  function get(id: number) {
    if (!cache.has(id))
      cache.set(
        id,
        district(id, () => wake()),
      );
    return cache.get(id)!;
  }
  const pins = Array.from(root.querySelectorAll<HTMLElement>(".borough"));
  const V = T.Vector3,
    probe = new V(),
    unit = new V(),
    fog = new T.Fog(0xffffff, 90, 125);
  let current = 0,
    requested = 0,
    start = 0,
    t = 0,
    raf = 0,
    prev = 0,
    w = 1,
    h = 1,
    visible = true,
    dead = false,
    yaw = 0,
    tilt = 0,
    dirty = true;
  scene.add(get(0).group);
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    if (renderer) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, 2100 / w));
      renderer.setSize(w, h, false);
    } else {
      canvas.width = w;
      canvas.height = h;
    }
    dirty = true;
    wake();
  }
  function frame(now: number) {
    if (dead || !visible) return;
    raf = requestAnimationFrame(frame);
    if (!dirty && now - prev < (renderer ? 21 : 51)) return;
    dirty = false;
    const dt = Math.min(0.1, (now - prev) / 1000);
    prev = now;
    if (!state.still) t += dt;
    if (state.stop !== requested) {
      requested = state.stop;
      start = now;
      get(requested);
    }
    const p = state.still || !start ? 1 : Math.min(1, (now - start) / 1250);
    if (current !== requested && p >= 0.38) {
      scene.remove(get(current).group);
      current = requested;
      scene.add(get(current).group);
    }
    const exit = p < 0.38,
      zoom = exit
        ? T.MathUtils.smoothstep(p, 0, 0.38)
        : 1 - T.MathUtils.smoothstep(p, 0.38, 1);
    canvas.style.opacity = String(1 - zoom ** 7);
    const mobile = w < 760,
      city = current === 0;
    const base = [17.4, 11.8, 10.4, 11.6, 11.6, 8.15, 11.7][current];
    const span = mobile
      ? Math.max(base * 1.03, (base * 0.78 * w) / (h * 0.43))
      : Math.max(base / 0.536, (base * 0.84 * w) / (h * 0.745));
    const full = span * (exit ? 1 - 0.66 * zoom : 1 + 0.27 * zoom);
    const x = mobile ? 0.5 : 0.716,
      y = mobile ? 0.32 : 0.505;
    camera.left = -x * full;
    camera.right = (1 - x) * full;
    camera.top = (y * full * h) / w;
    camera.bottom = (-(1 - y) * full * h) / w;
    camera.updateProjectionMatrix();
    yaw += ((state.still ? 0 : state.x * 0.26) - yaw) * 0.11;
    tilt += ((state.still ? 0 : state.y * 0.115) - tilt) * 0.12;
    const heading =
      [0.47, 0.42, 0.48, 0.27, 0.32, 0.51, 0.39][current] +
      yaw +
      (state.still ? 0 : 0.052 * Math.sin(t * 0.37)) +
      (exit ? 0.29 : -1.13) * zoom;
    const elevation =
      [0.51, 0.39, 0.43, 0.29, 0.37, 0.43, 0.34][current] + tilt + zoom * 0.14;
    const aim = new V(
      0,
      [1.45, 1.67, 1.86, 2.28, 1.97, 0.36, 1.63][current],
      0,
    );
    if (city && exit && requested > 0)
      aim.lerp(probe.set(...spots[requested - 1]), zoom);
    const d = 35 * Math.cos(elevation);
    camera.position
      .set(
        d * Math.sin(heading),
        35 * Math.sin(elevation),
        d * Math.cos(heading),
      )
      .add(aim);
    camera.lookAt(aim);
    camera.rotateZ(0.068 * zoom);
    camera.updateMatrixWorld();
    sun.intensity = state.night ? 1.58 : 2.18;
    sky.color.set(state.night ? 0x91a4ff : 0xfff8ee);
    if (city)
      pins.forEach((el, i) => {
        probe.set(...spots[i]).project(camera);
        el.style.visibility = zoom > 0.12 ? "hidden" : "visible";
        el.style.left = (probe.x + 1) * 50 + "%";
        el.style.top = (1 - probe.y) * 50 + "%";
      });
    get(current).tick(t, state.still, zoom, state.night);
    if (renderer) renderer.render(scene, camera);
    else if (cpu) drawTriangles(cpu);
    if (state.still) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  function wake() {
    if (!raf && visible && !dead) raf = requestAnimationFrame(frame);
  }
  const observer = new ResizeObserver(resize);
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
  return {
    wake,
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      io.disconnect();
      cache.forEach(({ group }) =>
        group.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.geometry.dispose();
            o.material.map?.dispose();
            o.material.dispose();
          }
        }),
      );
      renderer?.dispose();
    },
  };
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
            1.5 * (tr.z + bl.z) - 0.005,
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
}
