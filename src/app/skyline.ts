import * as T from "three";
import { district, wards } from "./harbor";
import { traveler } from "./resume/trek";
export type Tour = {
  entered: boolean;
  stop: number;
  orbit: number;
  rise: number;
  still: boolean;
  night: boolean;
  x: number;
  y: number;
};
export function mountCity(canvas: HTMLCanvasElement, state: Tour) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.15, 150),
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

  const V = T.Vector3,
    unit = new V(),
    probe = new V(),
    fog = new T.Fog(0xffefcf, 14, 33);
  scene.fog = fog;
  // x, floor, z, scale, camera target above floor, heading, elevation, distance
  const sites = [
    [0, 0, 2.5, 1, 2.03, 0.05, 0.31, 9.4],
    [-4.13, 1.18, 1.97, 0.4, 0.69, 0.39, 0.39, 6.45],
    [0, 4.91, -2.53, 0.356, 0.65, 0.55, 0.42, 6.55],
    [0, 1.16, 1.97, 0.354, 0.82, -0.23, 0.38, 6.8],
    [4.17, 1.15, 1.97, 0.367, 0.72, -0.4, 0.41, 6.68],
    [-4.2, 4.16, -2.69, 0.53, 0.26, 0.38, 0.43, 7.56],
    [4.19, 3.78, -3.14, 0.36, 0.49, -0.48, 0.34, 7.46],
  ];
  wards.forEach((point, i) => sites[i + 1].splice(0, 3, ...point));
  const districts = sites.map(([x, y, z, scale], i) => {
    const area = district(i, wake);
    area.group.position.set(x, y, i ? z : 0);
    area.group.scale.setScalar(scale);
    scene.add(area.group);
    return area;
  });
  const targets = sites.map(
    ([x, y, z, , , , ,], i) => new V(x, y + sites[i][4], z),
  );

  const gate = district(7, wake);
  gate.group.position.set(0, 1.33, 9);
  scene.add(gate.group);
  const { marshal, signal } = districts[0];
  let closed = true,
    entering = false,
    route = new T.CatmullRomCurve3([new V(), new V(0, 0, 1)]),
    cross = 0.5,
    hasCross = false;
  const gateAim = new V(0, 3.24, 9);
  const guide = traveler();
  scene.add(guide.body);
  function landing(i: number) {
    const { hero, group } = districts[i];
    return i === 0
      ? new V(0, 1.36, 5.15)
      : new V(...hero).multiplyScalar(group.scale.x).add(group.position);
  }
  const sizes = districts.map(({ size, group }) => size * group.scale.x);
  const pins = Array.from(root.querySelectorAll<HTMLElement>(".borough"));
  const aim = targets[0].clone(),
    from = aim.clone(),
    launch = new V();
  let active = 0,
    start = -1,
    duration = 1,
    t = 0,
    raf = 0,
    prev = 0,
    w = 1,
    h = 1,
    visible = true,
    dead = false,
    dirty = true;
  let yaw = 0.38,
    pitch = 0.55,
    range = 22,
    ox = 0.216,
    oy = 0,
    lens = 45,
    bank = 0;
  let sy = yaw,
    sp = pitch,
    sr = range,
    sx = ox,
    sv = oy,
    sf = lens,
    sb = 0,
    ss = sizes[0],
    journey = 0;
  const mix = T.MathUtils.lerp,
    turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  guide.body.position.copy(landing(0));
  guide.body.scale.setScalar(ss);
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

    const mobile = w < 760;

    if (state.stop !== active || (closed && state.entered)) {
      entering = closed;
      closed = false;
      sy = yaw;
      sp = pitch;
      sr = range;
      sx = ox;
      sv = oy;
      sf = lens;
      sb = bank;
      from.copy(aim);
      launch.copy(guide.body.position);
      ss = guide.body.scale.x;
      active = state.stop;
      journey = aim.distanceTo(targets[active]);

      const path = [launch.clone()];
      const add = (v: T.Vector3) => {
        if (path[path.length - 1].distanceTo(v) > 0.09) path.push(v);
      };

      const previous = wards.find(
        ([x, , z]) =>
          Math.abs(x - launch.x) < 2.2 && Math.abs(z - launch.z) < 2.28,
      );
      if (entering) add(new V(0, 1.36, 7.72));
      if (previous) add(new V(launch.x, 1.32, previous[2] + 2.38));
      const finish = landing(active);
      hasCross = !!active && launch.z > 4.4;
      if (hasCross) add(new V(0, 1.32, 4.32));
      const junction = path.length - 1;
      const join = path[path.length - 1].z;
      const end = active ? sites[active][2] + 2.38 : 4.32;
      add(new V(0, 1.32, join));
      const steps = Math.ceil(Math.abs(join - end) / 4);
      for (let k = 1; k <= steps; k++)
        add(new V(0, 1.32, join + ((end - join) * k) / steps));
      if (active) add(new V(finish.x, 1.32, end));
      add(finish);
      if (path.length < 2) path.push(finish);
      route = new T.CatmullRomCurve3(path, false, "catmullrom", 0.085);
      const lengths = route.getLengths(200);
      cross =
        lengths[Math.round((200 * junction) / (path.length - 1))] /
        (route.getLength() || 1);
      duration =
        entering && !active
          ? 2950
          : Math.min(8100, 2450 + route.getLength() * 86) +
            (hasCross ? 870 : 0) +
            (entering ? 640 : 0);

      start = now;
    }
    const p =
      state.still || start < 0 ? 1 : Math.min(1, (now - start) / duration);
    const u = p * p * (3 - 2 * p),
      arc = Math.sin(Math.PI * u),
      approach = active !== 0;
    const site = sites[active],
      damp = state.still ? 1 : 1 - Math.exp(-dt * 7);
    const heading =
      site[5] +
      state.orbit +
      (state.still ? 0 : state.x * 0.18 + 0.035 * Math.sin(t * 0.31));
    const elevation = T.MathUtils.clamp(
      site[6] + state.rise + (state.still ? 0 : state.y * 0.11),
      0.22,
      1.21,
    );
    const distance =
      site[7] * Math.max(1, mobile ? 1 : ((approach ? 1.21 : 1.04) * h) / w);
    const angle = mobile
      ? T.MathUtils.radToDeg(
          2 *
            Math.atan(
              approach
                ? Math.max(0.84, (0.394 * h) / w)
                : Math.max(0.78, (0.56 * h) / w),
            ),
        )
      : approach
        ? 47
        : 54;

    const dx = mobile || !approach ? 0 : 0.181,
      dy = mobile && approach ? -0.19 : 0;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    const ease = (v: number) => {
      const n = clamp(v);
      return n * n * (3 - 2 * n);
    };
    const opening = closed ? 0 : entering ? ease(p / 0.28) : 1;
    gate.group.visible = closed || (entering && p < 0.63);
    gate.doors.forEach(
      (door, i) => (door.rotation.y = (i ? -1 : 1) * opening * 1.69),
    );
    gate.group.position.y = 1.33 - 5.9 * ease((p - 0.4) / 0.23);
    if (closed) gate.group.position.y = 1.33;
    const lead = entering ? 0.19 : 0;
    const q = clamp((p - lead) / (1 - lead));
    const wait = hasCross ? Math.min(0.3, 1220 / duration) : 0;
    const redAt = cross * (1 - wait);
    const progress = clamp(
      (q - Math.min(wait, Math.max(0, q - redAt))) / (1 - wait),
    );
    const hide = hasCross
      ? ease((q - redAt + 0.04) / 0.04) * (1 - ease((q - redAt - wait) / 0.04))
      : 0;
    marshal.rotation.y = -0.28 + Math.sin(t * 2) * 0.3 - hide * 1.18;
    signal.position.y = hide > 0.3 ? 2.76 : 2.32;
    (
      (signal.children[0] as T.Mesh).material as T.MeshStandardMaterial
    ).color.set(hide > 0.3 ? 0xff2919 : 0x26ff85);
    if (root.dataset.crossing !== String(hide > 0.3))
      root.dataset.crossing = String(hide > 0.3);
    const hero = guide.body,
      foot = landing(active);
    const speed =
      ease(progress * 12) * (1 - ease((progress - 0.91) * 11)) * (1 - hide);
    const jump =
      active && foot.y > 3 && progress > 0.5
        ? Math.sin(
            Math.PI *
              clamp(
                1 - ((1 - progress) * route.getLength()) / Math.max(3, foot.y),
              ),
          )
        : 0;
    if (closed) {
      hero.position.set(-1.14, 1.35, 9.86);
      hero.rotation.y = 0.24;
      hero.scale.setScalar(1.15);
    } else if (p < 1) {
      route.getPointAt(progress, hero.position);
      const tangent = route.getTangentAt(progress);
      const direction = Math.atan2(tangent.x, tangent.z);
      hero.rotation.y =
        direction +
        turn(yaw - direction) *
          Math.max(
            hide,
            ease((progress - 0.89) / 0.11),
            entering ? 1 - ease(p / 0.21) : 0,
          ) +
        jump * 0.42;
      hero.position.y = Math.max(1.27, hero.position.y);
      hero.position.y +=
        (launch.y > 3
          ? Math.sin(
              Math.PI *
                clamp((progress * route.getLength()) / Math.max(3, launch.y)),
            ) * 1.05
          : 0) +
        jump * 1.28 +
        0.09 *
          speed *
          Math.abs(
            Math.sin(
              progress * Math.min(4 * route.getLength(), duration * 0.022),
            ),
          );
      hero.scale.setScalar(
        mix(
          mix(ss, 0.8, ease(progress * 4)),
          sizes[active],
          ease((progress - 0.8) * 5),
        ),
      );
    } else {
      hero.position.copy(foot);
      hero.rotation.y = yaw;
      hero.scale.setScalar(sizes[active]);
    }

    // Vault across the traffic lanes between the median and each side street.
    const lateral = clamp((Math.abs(hero.position.x) - 0.18) / 2.68);
    const vault =
      p < 1 && !closed
        ? Math.sin(
            Math.PI *
              (hero.position.z < 1
                ? lateral
                : clamp((hero.position.z - 1) / 2.71)),
          )
        : 0;
    hero.position.y += 1.74 * vault;
    hero.rotation.z = -0.24 * vault;
    guide.pose(
      t,
      closed ? 0 : progress * Math.min(4 * route.getLength(), duration * 0.022),
      speed * (1 - Math.max(jump, vault)),
      Math.max(jump, vault),
      hide,
      !state.still && (closed || p === 1),
    );

    if (p < 1) {
      const side = targets[active].x < from.x ? -1 : 1;
      aim.lerpVectors(from, targets[active], u);
      aim.y += arc * (1.52 + Math.min(2, journey * 0.1));
      aim.z += arc * 1.14;
      yaw = sy + turn(heading - sy) * u + arc * 0.62 * side;
      pitch = mix(sp, elevation, u) + arc * 0.29;
      range = mix(sr, distance, u) + arc * (Math.min(4, journey * 0.2) + 1.2);
      lens = mix(sf, angle, u) + arc * 5;
      ox = mix(sx, dx, u) * (1 - arc);
      oy = mix(sv, dy, u) * (1 - arc);
      bank = sb * (1 - u) + 0.069 * side * Math.sin(u * 2 * Math.PI);
    } else {
      aim.copy(targets[active]);
      yaw += turn(heading - yaw) * damp;
      pitch = mix(pitch, elevation, damp);
      range = distance;
      lens = angle;
      ox = dx;
      oy = dy;
      bank = 0;
    }

    if (closed || (entering && p < 1)) {
      const zoom = closed ? 0 : ease((p - 0.17) / 0.81);
      aim.lerp(gateAim, 1 - zoom);
      range = mix(7.25, range, zoom);
      pitch = mix(0.09, pitch, zoom);
      yaw = mix(state.x * 0.04, yaw, zoom);
      lens = mix(
        T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.42, (0.423 * h) / w))),
        lens,
        zoom,
      );
      ox *= zoom;
      oy *= zoom;
      bank *= zoom;
    }
    if (p < 1 && (active || !entering)) {
      const follow =
        ease(
          (p - (entering ? 0.29 : 0)) /
            (entering ? 0.24 : hasCross ? Math.min(0.17, redAt + 0.03) : 0.135),
        ) *
        (1 - ease((p - 0.865) / 0.135));
      aim.lerp(hero.position.clone().add(new V(0.36 * hide, 0.62, 0)), follow);
      range = mix(
        range,
        (mobile ? 7.6 : 8.3) - 3.55 * hide + Math.sin(q * Math.PI) * 2,
        follow,
      );
      pitch = mix(
        pitch,
        0.58 - 0.35 * hide + 0.17 * Math.sin(q * Math.PI),
        follow,
      );
      yaw = mix(yaw, 0.32 * Math.sin(q * 6) * (1 - hide), follow);
      ox *= 1 - follow;
      oy *= 1 - follow;
    }
    const flying = p < 0.94;
    if (root.dataset.travel !== String(flying))
      root.dataset.travel = String(flying);
    const d = range * Math.cos(pitch);
    camera.position
      .set(d * Math.sin(yaw), range * Math.sin(pitch), d * Math.cos(yaw))
      .add(aim);
    camera.lookAt(aim);
    camera.rotateZ(bank);
    camera.far = range + 32;
    camera.fov = lens;
    camera.setViewOffset(w, h, -ox * w, -oy * h, w, h);
    camera.updateMatrixWorld();
    sun.intensity = state.night ? 1.48 : 2.18;
    sky.color.set(state.night ? 0x91a4ff : 0xfff8ee);
    fog.color.set(state.night ? 0x303855 : 0xf6efda);
    fog.near = range + 1;
    fog.far = range + 24;
    districts.forEach((s, i) => {
      s.group.visible = !i || aim.distanceTo(targets[i]) < 29;
      if (s.group.visible) s.tick(t, state.night, aim.z);
    });
    const used: number[][] = [];
    pins.forEach((el, i) => {
      const n = i + 1;
      probe.copy(targets[n]);
      probe.y += [0.94, 1, 0.99, 1.12, 1.05, 1.15][i];
      probe.project(camera);
      const x = (1 + probe.x) * w * 0.5,
        y = Math.max(
          active || mobile ? 0 : Math.max(90, 0.1 * h + 24),
          (1 - probe.y) * h * 0.5,
        );
      const on =
        !closed &&
        !flying &&
        n !== active &&
        targets[n].distanceTo(aim) < 16 &&
        probe.y < 1.09 &&
        probe.z < 1 &&
        x > w * (mobile ? 0.06 : active ? 0.43 : 0.07) &&
        x < w * (mobile ? 0.94 : 0.953) &&
        y > (mobile ? 94 : 75) &&
        y < h * (mobile && active ? 0.48 : 0.82) &&
        !used.some(
          ([a, b]) =>
            Math.abs(a - x) < (mobile ? 33 : 94) && Math.abs(b - y) < 40,
        );
      el.style.visibility = on ? "visible" : "hidden";
      if (on) {
        el.style.left = x + "px";
        el.style.top = y + "px";
        used.push([x, y]);
      }
    });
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
            1.5 * (tr.z + bl.z) - 0.00008,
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
