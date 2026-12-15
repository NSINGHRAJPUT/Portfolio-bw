"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config/site";

export function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, set] = useState(false);
  useEffect(() => set(false), [path]);
  if (path.startsWith("/admin")) return <main>{children}</main>;
  const c = siteConfig.contact;
  return (
    <div className={path === "/" ? "folio paper" : "folio ink"}>
      <header className="mast">
        <a className="mark" href="/" aria-label="Neeraj Singh Rajput home">
          <i>✳</i> NSR
        </a>
        <nav data-open={open}>
          {[
            ["Work", "/projects"],
            ["About", "/about"],
            ["Services", "/services"],
            ["Blog", "/blog"],
          ].map(([name, url]) => (
            <a
              key={url}
              aria-current={path === url ? "page" : undefined}
              href={url}
            >
              {name}
            </a>
          ))}
        </nav>
        <a href="/contact" className="talk">
          Let’s talk ↗
        </a>
        <button
          className="toggle"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <main>{children}</main>
      <footer className="end">
        <small>GET IN TOUCH</small>
        <a className="pitch" href="/contact">
          Let’s build <em>together.</em> ↗
        </a>
        <div>
          <a href={"mailto:" + c.email}>{c.email}</a>
          <a href={c.github}>GitHub ↗</a>
          <a href={c.linkedin}>LinkedIn ↗</a>
          <a href="/book-meeting">Book a call</a>
          <a href="/faq">FAQ</a>
          <a href="/privacy-policy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </footer>
    </div>
  );
}

export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(false);
  const time = useRef(0);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) pause(true);
  }, []);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    function draw(now: number) {
      if (!paused) frame = requestAnimationFrame(draw);
      if (last && now - last < 30) return;
      if (last) time.current += Math.min(now - last, 60) * 0.00032;
      last = now;
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      const t = time.current,
        a = 0.38 * Math.sin(t) + x,
        b = 0.28 * Math.cos(t * 0.8) + y;
      const c = ctx!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, 1200, 1200);
      c.translate(600, 600);
      c.rotate(-0.34 + t * 0.24);
      // Sample the trefoil in 3D and paint its copper ribs from back to front.
      const ribs = Array.from({ length: 360 }, (_, i) => {
        const u = (i / 360) * Math.PI * 2 + t * 0.04;
        const h = 139 * (Math.sin(u) + 2 * Math.sin(2 * u)),
          v = 139 * (Math.cos(u) - 2 * Math.cos(2 * u)),
          z = -155 * Math.sin(3 * u);
        const w = z * Math.cos(a) - h * Math.sin(a);
        return {
          X: h * Math.cos(a) + z * Math.sin(a),
          Y: v * Math.cos(b) - w * Math.sin(b),
          Z: v * Math.sin(b) + w * Math.cos(b),
          i,
        };
      });
      for (const p of [...ribs].sort((l, r) => l.Z - r.Z)) {
        const q = ribs[(p.i + 1) % ribs.length],
          r = 116 + p.Z * 0.064;
        c.save();
        c.translate(p.X, p.Y);
        c.rotate(Math.atan2(q.Y - p.Y, q.X - p.X));
        c.scale(
          0.24 +
            (0.76 * Math.abs(q.Z - p.Z)) /
              Math.max(1, Math.hypot(q.X - p.X, q.Y - p.Y, q.Z - p.Z)),
          1,
        );
        const g = c.createLinearGradient(0, -r, 0, r);
        [
          "#461505",
          "#ee5018",
          "#ffb573",
          "#fa5717",
          "#941e04",
          "#390e05",
          "#ed602b",
        ].forEach((s, i) =>
          g.addColorStop([0, 0.12, 0.28, 0.44, 0.68, 0.89, 1][i], s),
        );
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#411304bb";
        c.lineWidth = 2.5;
        c.stroke();
        c.restore();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = 0;
        draw(performance.now());
      }
    });
    observer.observe(el);
    window.addEventListener("pointermove", move);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, [paused]);
  return (
    <figure className="object">
      <canvas
        ref={ref}
        width="1200"
        height="1200"
        aria-label="Rotating copper trefoil"
      />
      <figcaption>
        FIG. 01 &nbsp; / &nbsp; TREFOIL{" "}
        <button onClick={() => pause(!paused)}>
          {paused ? "▶ Play" : "Ⅱ Pause"}
        </button>
      </figcaption>
    </figure>
  );
}
