"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Download,
  Map as Chart,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Moon,
  X,
} from "lucide-react";
import cv from "./cv.json";
import type { View } from "./airspace";
import "./voyage.css";

const stops = [
  {
    name: "Neeraj Singh Rajput",
    label: "Start",
    year: "Hello",
    date: "Mohali, India",
    role: "Full-stack developer",
    body: "I build web and mobile products with React, Next.js and Node.js. Follow the rope bridges or jump to any island on the map.",
    tags: [],
  },
  ...[...cv.roles].reverse().map(([date, name, role, city, body], i) => ({
    date: date + " · " + city,
    name,
    label: ["Webreate", "Tiny Script", "Anthem", "Webguruz", "Luminoguru"][i],
    year: ["2023", "2024", "2024–25", "2025–26", "2026"][i],
    role,
    body,
    tags: [
      ["React", "Express", "Redux"],
      ["Next.js", "Android TV", "Azure"],
      ["PostgreSQL", "CI/CD", "Payments"],
      ["React Native", "Auth0", "Twilio"],
      ["PERN", "REST APIs", "React"],
    ][i],
  })),
  {
    name: "My toolkit",
    label: "Skills",
    year: "Stack",
    date: "Development & delivery",
    role: "From screen to server",
    body: "I work across React interfaces, Node.js APIs and relational and document databases. I use Azure and AWS for deployment and storage.",
    tags: ["React Native", "MongoDB", "PostgreSQL", "Next.js"],
  },
  {
    name: "Selected work",
    label: "Projects",
    year: "Builds",
    date: "Product collection",
    role: "Tools and marketplaces",
    body: "ToolPin handles everyday file conversions. PawCare brings pet owners and vets together. Explore a project to see how it works.",
    tags: [],
  },
  {
    name: "Education",
    label: "Education",
    year: "Study",
    date: "Gwalior · Noida",
    role: "Computer science",
    body: "B.Sc. at Jiwaji University, 2015–2018. MCA coursework at GLA University, 2023–2025.",
    tags: [],
  },
];
const pdf = "/Neeraj-Singh-Rajput-Resume.pdf";
export default function Voyage() {
  const [index, select] = useState(0),
    [chart, map] = useState(false),
    [night, dark] = useState(false),
    [quiet, still] = useState(false),
    [ready, loaded] = useState(false);
  const view = useRef<View>({
    index: 0,
    map: false,
    angle: -0.51,
    tilt: 0.42,
    x: 0,
    y: 0,
    quiet: false,
  });
  const wake = useRef(() => {}),
    canvas = useRef<HTMLCanvasElement>(null),
    root = useRef<HTMLDivElement>(null),
    bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; a: number; b: number } | null>(
    null,
  );
  const stop = stops[index];
  const choose = useCallback((v: number) => {
    if (view.current.busy) return;
    const i = Math.min(stops.length - 1, Math.max(0, v));
    select(i);
    map(false);
    Object.assign(view.current, {
      index: i,
      map: false,
      angle: -0.51,
      tilt: 0.42,
    });
    wake.current();
    const rail = bar.current,
      el = rail?.children[i] as HTMLElement;
    if (rail && el)
      rail.scrollTo({
        left: el.offsetLeft + el.offsetWidth / 2 - rail.clientWidth / 2,
        behavior: view.current.quiet ? "instant" : "smooth",
      });
  }, []);
  function showMap() {
    if (view.current.busy) return;
    map(!chart);
    view.current.map = !chart;
    wake.current();
  }
  useEffect(() => {
    let disposed = false;
    let release = () => {};
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      still(true);
      view.current.quiet = true;
    }
    import("./airspace")
      .then(({ mount }) => {
        if (disposed || !canvas.current) return;
        const scene = mount(canvas.current, view.current);
        release = scene.dispose;
        wake.current = scene.wake;
        loaded(true);
      })
      .catch(() => loaded(false));
    return () => {
      disposed = true;
      release();
    };
  }, []);
  useEffect(() => {
    let last = -1000;
    const wheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        Math.abs(e.deltaY) < 3 ||
        view.current.map ||
        window.scrollY > 2 ||
        bar.current?.contains(e.target as Node)
      )
        return;
      const step = Math.sign(e.deltaY),
        i = view.current.index;
      if (
        (i === 0 && step < 0) ||
        (i === 8 && step > 0 && performance.now() - last > 2100)
      )
        return;
      e.preventDefault();
      if (performance.now() - last < 2050) return;
      last = performance.now();
      choose(i + step);
    };
    const keys = (e: KeyboardEvent) => {
      if (window.scrollY > 5 || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape" && view.current.map) {
        map(false);
        view.current.map = false;
        wake.current();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        choose(view.current.index + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    const el = root.current!;
    el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keys);
    };
  }, [choose]);
  return (
    <div
      className="voyage"
      id="atlas"
      ref={root}
      data-map={chart}
      data-night={night}
      data-pause={quiet}
      onPointerMove={(e) => {
        const v = view.current,
          q = drag.current;
        if (q) {
          v.angle = q.a + (e.clientX - q.x) * 0.011;
          v.tilt = Math.min(
            0.99,
            Math.max(0.09, q.b + (q.y - e.clientY) * 0.005),
          );
          wake.current();
        } else if (!quiet) {
          v.x = e.clientX / innerWidth - 0.5;
          v.y = e.clientY / innerHeight - 0.5;
        }
      }}
    >
      <div className="weather" aria-hidden="true">
        <div className="skySun" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={"mist cloud" + i} />
        ))}
        <svg className="birds6" viewBox="0 0 140 60">
          <path
            d="M4 34q10 -5 16 4q5 -11 17 -10 M67 19q8 -4 13 3q3 -8 13 -8 M105 43q6 -4 10 1q4 -7 12 -6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <canvas
        ref={canvas}
        className="air6"
        aria-hidden="true"
        data-ready={ready}
      />
      <header className="atlasTop">
        <a href="/" className="atlasBrand" aria-label="Back to portfolio">
          <Compass size={29} />
          NSR<span> / Career Atlas</span>
        </a>
        <div>
          <button onClick={showMap} aria-pressed={chart}>
            {chart ? <X size={17} /> : <Chart size={17} />}
            {chart ? "Close map" : "Map"}
          </button>
          <a
            href="#transcript"
            className="read6"
            onClick={() => {
              view.current.map = false;
              map(false);
              wake.current();
            }}
          >
            Text view
          </a>
          <button
            className="round6"
            aria-label={night ? "Day mode" : "Night mode"}
            onClick={() => {
              dark(!night);
              wake.current();
            }}
          >
            {night ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a className="pdf6" download href={pdf}>
            <Download size={16} />
            <span>Download </span>PDF
          </a>
        </div>
      </header>
      {!chart ? (
        <>
          <div
            className="zone6"
            aria-label="Drag to orbit the island"
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const v = view.current;
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                a: v.angle,
                b: v.tilt,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              const q = drag.current;
              if (!q || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 6)
                return;
              const destination =
                view.current.hit?.(e.clientX, e.clientY) ?? -1;
              if (destination >= 0 && destination !== index)
                choose(destination);
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
          <div className="atlasCopy" key={index} aria-live="polite">
            <div className="lat6">
              <i />
              {stop.date}
            </div>
            {index === 0 ? (
              <h1>
                Neeraj Singh
                <br />
                <em>Rajput</em>
              </h1>
            ) : (
              <h2>{stop.name}</h2>
            )}
            <strong>{stop.role}</strong>
            <p>{stop.body}</p>
            {stop.tags.length > 0 && (
              <div className="tags6">
                {stop.tags.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            )}
            {index === 7 && (
              <div className="tags6">
                <a href="/projects/toolpin">ToolPin ↗</a>
                <a href="/projects/pawcare">PawCare ↗</a>
                <a href="/projects">All work ↗</a>
              </div>
            )}
            <div className="action6">
              {index > 0 && (
                <button
                  className="back6"
                  aria-label="Previous stop"
                  onClick={() => choose(index - 1)}
                >
                  <ArrowLeft size={18} />
                </button>
              )}
              {index < 8 ? (
                <button className="next6" onClick={() => choose(index + 1)}>
                  {index === 0
                    ? "Start the journey"
                    : "Next · " + stops[index + 1].label}
                  <ArrowRight size={18} />
                </button>
              ) : (
                <a className="next6" href="/contact">
                  Get in touch <ArrowRight size={18} />
                </a>
              )}
            </div>
          </div>
          <div className="help6">
            <span>
              {ready
                ? "Drag to orbit · Scroll to travel"
                : "Preparing the landscape"}
            </span>
            <button aria-label="Reset camera" onClick={() => choose(index)}>
              <RotateCcw size={15} />
            </button>
            <button
              aria-label={quiet ? "Play motion" : "Pause motion"}
              onClick={() => {
                still(!quiet);
                view.current.quiet = !quiet;
                wake.current();
              }}
            >
              {quiet ? <Play size={15} /> : <Pause size={15} />}
            </button>
          </div>
        </>
      ) : (
        <div className="map6">
          {stops.map((s, i) => (
            <button
              key={i}
              onClick={() => choose(i)}
              aria-label={"Visit " + s.label}
              style={{
                left: 50 + ((i % 3) - 1) * 28.6 + "%",
                top: 21.8 + Math.floor(i / 3) * 25.45 + "%",
              }}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )}
      <div
        className="rail6"
        ref={bar}
        role="navigation"
        aria-label="Career stops"
      >
        {stops.map((s, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            aria-current={i === index ? "step" : undefined}
            data-passed={i < index}
          >
            <i />
            <span>{s.year}</span>
            <b>{s.label}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
