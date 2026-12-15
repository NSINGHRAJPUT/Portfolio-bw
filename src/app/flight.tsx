"use client";
import { useEffect, useRef } from "react";

export function Flight({ boost, paused }: { boost: boolean; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const speed = useRef(false);
  speed.current = boost;
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d", { alpha: false })!;
    let w = 0,
      h = 0,
      t = 0,
      d = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      v = 0,
      frame = 0,
      last = 0,
      visible = true;
    let seed = 417;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stars = Array.from({ length: 540 }, () => [rand(), rand(), rand()]);
    const { sin, cos, abs, max, min, pow, PI } = Math;
    function size() {
      const ratio = min(devicePixelRatio, 1.6, 2200 / el.clientWidth);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * ratio;
      el.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (paused) draw(0);
    }
    function move(e: PointerEvent) {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    }
    function draw(now: number) {
      if (!visible) return;
      if (!paused) frame = requestAnimationFrame(draw);
      const dt = paused ? 0 : min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      v += ((speed.current ? 1 : 0) - v) * dt * 5;
      d += dt * (3.5 + v * 32);
      x += (tx - x) * dt * 4;
      y += (ty - y) * dt * 4;
      const mobile = w < 740,
        scroll = paused
          ? 0
          : min(1, max(0, -el.getBoundingClientRect().top / h));
      const cx = w * (mobile ? 0.68 : 0.736) + x * w * 0.09 - scroll * w * 0.16,
        cy = h * (mobile ? 0.735 : 0.628) + y * h * 0.04 - scroll * h * 0.21;
      const radius =
        min(w * (mobile ? 0.31 : 0.19), h * 0.318) *
        (1 + 0.1 * sin(t * 0.65) + scroll * 0.55 + v * 0.15);
      const sy = cy - radius * 0.52;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#080616");
      sky.addColorStop(0.47, "#26104c");
      sky.addColorStop(0.66, "#7e226d");
      sky.addColorStop(1, "#130d29");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(cx, sy, 0, cx, sy, radius * 2.45);
      glow.addColorStop(0, "#ff9d48");
      glow.addColorStop(0.38, "#ff433a99");
      glow.addColorStop(0.66, "#b3228c44");
      glow.addColorStop(1, "#8b22cf00");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (const [a, b, k] of stars) {
        const z = 1 + ((k + d * 0.003) % 1) ** 3 * 0.65;
        const X = cx + (a * w - cx) * z + x * k * 48,
          Y = cy + (b * h - cy) * z;
        ctx.globalAlpha = 0.5 + 0.38 * sin(t * 2 + k * 234);
        ctx.fillStyle = k > 0.9 ? "#ffc3eb" : "#eee4ff";
        ctx.fillRect(X, Y, 1.8 * k + 0.45, 1.8 * k + 0.45);
        if (k > 0.965) {
          ctx.fillRect(X - 3, Y + 1, 8, 1);
          ctx.fillRect(X + 1, Y - 3, 1, 8);
        }
        if (v > 0.03) {
          ctx.strokeStyle = "#ffeefb";
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.lineTo(X + (X - cx) * v * 0.21, Y + (Y - cy) * v * 0.21);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      for (let j = 0; j < 3; j++) {
        const f = (t * 0.33 + j * 0.39) % 1,
          X = w * (1.13 - f * 0.87),
          Y = h * (0.01 + f * 0.52 - j * 0.12);
        const g = ctx.createLinearGradient(X, Y, X + w * 0.12, Y - h * 0.0717);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, "#ff99ff00");
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(X + w * 0.12, Y - h * 0.0717);
        ctx.stroke();
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, sy, radius, 0, PI * 2);
      ctx.clip();
      const sun = ctx.createLinearGradient(0, sy - radius, 0, sy + radius);
      sun.addColorStop(0, "#fff79a");
      sun.addColorStop(0.35, "#ff9a40");
      sun.addColorStop(0.67, "#ff3763");
      sun.addColorStop(1, "#ff08ad");
      ctx.fillStyle = sun;
      ctx.fillRect(cx - radius, sy - radius, radius * 2, radius * 0.81);
      for (let i = -1; i < 19; i++) {
        const s = i + ((t * 0.6) % 1);
        ctx.fillRect(
          cx - radius,
          sy + radius * (-0.2 + s * 0.073),
          radius * 2,
          radius * (0.073 - max(0, s) * 0.0042),
        );
      }
      ctx.restore();
      // Far ridges, with independent camera drift.
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.moveTo(0, cy + 12);
        for (let i = 0; i <= w + 3; i += 3) {
          const u = (i / w) * 20 + j * 34 + x * j * 0.7 + d * 0.009;
          const height =
            (0.1 +
              0.045 * sin(u * 2) +
              0.026 * cos(u * 5) +
              0.012 * sin(u * 11) +
              0.006 * cos(u * 39)) *
            min(1, (abs(i - cx) / w) * 5 + 0.08);
          ctx.lineTo(i, cy - h * height * (1 - j * 0.21) + j * 3);
        }
        ctx.lineTo(w, cy + 12);
        ctx.fillStyle = ["#80206d", "#4e175f", "#280e48"][j];
        ctx.fill();
      }
      ctx.fillStyle = "#100923";
      ctx.fillRect(0, cy + 10, w, h);
      // Perspective projection of a moving height field. Paint opaque rows far to near.
      let prev: number[][] = [];
      const unit = min(w, h),
        cols = mobile ? 34 : 58;
      for (let row = 66; row >= 0; row--) {
        const z = row + 2.5 - (d % 1),
          scale = (unit * 1.09) / z;
        const line: number[][] = [];
        for (let i = -cols; i <= cols; i++) {
          const u = i * 0.78,
            l = row + Math.floor(d);
          const ridge = max(0, min(1, (abs(u) - 3.7) / 6));
          const elevation =
            ridge *
            (2.5 +
              1.38 * sin(u * 0.59 + l * 0.23) +
              0.91 * cos(u * 1.12 - l * 0.22) +
              0.48 * sin(l * 0.73 + u * 2.1) +
              0.3 * cos(4 * u + l));
          line.push([
            cx + (u - x * 2 + sin(l * 0.14 + t * 0.35) * 0.34) * scale,
            cy + (3.15 - elevation) * scale,
          ]);
        }
        if (prev.length) {
          ctx.beginPath();
          line.forEach(([a, b], i) => ctx.lineTo(a, b));
          for (let i = prev.length - 1; i >= 0; i--)
            ctx.lineTo(prev[i][0], prev[i][1]);
          ctx.closePath();
          ctx.fillStyle = "#110a28";
          ctx.fill();
          ctx.beginPath();
          line.forEach(([a, b], i) => {
            if (i) ctx.lineTo(a, b);
            ctx.moveTo(a, b);
            ctx.lineTo(prev[i][0], prev[i][1]);
            ctx.moveTo(a, b);
          });
          ctx.strokeStyle =
            "hsla(" +
            (274 + 47 * sin(row * 0.096 + t * 0.45) + v * 48) +
            ",100%,66%," +
            (0.86 - row * 0.009) +
            ")";
          ctx.lineWidth = 0.62 + 1.2 * (1 - row / 66) ** 4;
          ctx.stroke();
        }
        prev = line;
      }
      ctx.lineWidth = 1;
      const haze = ctx.createLinearGradient(0, cy - h * 0.12, 0, cy + h * 0.18);
      haze.addColorStop(0, "#ef359400");
      haze.addColorStop(0.44, "#fa439633");
      haze.addColorStop(1, "#410b8700");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = performance.now();
      draw(last);
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    size();
    io.observe(el);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move);
    return () => {
      visible = false;
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
    };
  }, [paused]);
  return <canvas ref={ref} aria-hidden="true" className="flight" />;
}
