"use client";
import { useEffect, useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
export function Waves({ route }: { route: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 27 });
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!;
    let frame = 0,
      now = 0,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const phase = Array.from(route).reduce((a, c) => a + c.charCodeAt(0), 0);
    function paint(time: number) {
      if (!reduced.matches) frame = requestAnimationFrame(paint);
      if (time - now < 32 && now) return;
      now = time;
      let w = innerWidth,
        h = innerHeight;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      x += (dx - x) * 0.065;
      y += (dy - y) * 0.065;
      const t = time * 0.00056 + phase + scrollY * 0.0013;
      for (let k = 0; k < 42; k++) {
        const a = k / 42;
        ctx.beginPath();
        for (let j = -0.05; j < 1.06; j += 0.008) {
          let u = j * 8 + t + x;
          const height =
            0.42 +
            0.21 * Math.sin(u + a * 2) +
            0.12 * Math.cos(1.65 * u - a * 3 + t) +
            a * 0.24 +
            y * 0.13;
          ctx.lineTo(j * w, height * h);
        }
        ctx.strokeStyle =
          "hsla(" +
          (190 + (phase % 98) + a * 84) +
          ",92%,70%," +
          (0.09 + 0.19 * a) +
          ")";
        ctx.stroke();
      }
    }
    function move(e: PointerEvent) {
      dx = e.clientX / innerWidth - 0.5;
      dy = e.clientY / innerHeight - 0.5;
    }
    paint(0);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, [route]);
  return (
    <>
      <canvas aria-hidden="true" className="ribbons" ref={canvas} />
      <motion.div className="travel" style={{ scaleX }} />
    </>
  );
}
