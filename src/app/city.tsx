"use client";
import { useEffect, useRef, useState } from "react";
import {
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowDown,
  Menu,
  X,
  Pause,
  Play,
  Moon,
  Sun,
  MapPin,
  House,
  BookOpen,
  Plane,
  Clapperboard,
  Cpu,
  Mail,
  Map,
  Compass,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Tour } from "./skyline";
const stops = [
  [
    "City",
    "Full-stack developer",
    "Neeraj Singh",
    "Rajput",
    "I build web and mobile products with React, Next.js and Node.js. For four years, I’ve worked across the stack, from first sketches to production.",
    "Explore city",
    "",
  ],
  [
    "Studio",
    "01   /   About me",
    "Inside my",
    "studio",
    "I’m based in Mohali, India. My work usually starts with one question. What should someone be able to do here, even on a slow phone or a flaky connection?",
    "My background",
    "#profile",
  ],
  [
    "Lab",
    "02   /   Engineering",
    "Under the",
    "hood",
    "A booking button looks simple. Behind it, a React interface, a Node.js API and MongoDB have to agree on who gets the last appointment.",
    "See how it works",
    "#engineering",
  ],
  [
    "Cinema",
    "03   /   Selected work",
    "Now",
    "showing",
    "ToolPin brings 64 everyday utilities into one workspace. Step inside to explore the tools, a veterinary platform, a property marketplace and more.",
    "See projects",
    "#work",
  ],
  [
    "Library",
    "04   /   Writing",
    "Field",
    "notes",
    "A disappearing search result. A screen that reads right to left. I write about the small engineering decisions that change how a product feels.",
    "Read my notes",
    "#writing",
  ],
  [
    "Airport",
    "05   /   Experience",
    "Depart for",
    "the islands",
    "Follow my career from Dehradun to Mohali. Cross rope bridges, explore five workplaces and pick up a PDF of my résumé along the way.",
    "Fly to my résumé",
    "/resume",
  ],
  [
    "Rooftop",
    "06   /   Contact",
    "Meet me",
    "up here",
    "Have an idea or a product that needs another pair of hands? Tell me who it’s for, what should change and when you’d like to ship.",
    "Let’s talk",
    "/contact",
  ],
];
const icons = [Map, House, Cpu, Clapperboard, BookOpen, Plane, Mail];
export function City({
  paused,
  pause,
}: {
  paused: boolean;
  pause: (v: boolean) => void;
}) {
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    world = useRef<Tour>({
      entered: false,
      stop: 0,
      orbit: 0,
      rise: 0,
      still: false,
      night: false,
      x: 0,
      y: 0,
    }),
    wake = useRef(() => {});
  const [active, set] = useState(0),
    [menu, open] = useState(false),
    [night, dark] = useState(false),
    [ready, loaded] = useState(false),
    [failed, fail] = useState(false),
    [audio, sound] = useState(false);
  const audioCtx = useRef<AudioContext | null>(null);
  const drag = useRef<{ x: number; y: number; a: number; b: number } | null>(
    null,
  );

  const [entered, enter] = useState(false);
  function explore() {
    world.current.entered = true;
    enter(true);
    wake.current();
  }
  const stop = stops[active];
  function go(i: number) {
    explore();
    world.current.orbit = world.current.rise = 0;
    wake.current();
    const el = stage.current;
    if (!el) return;
    const range = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        (range * Math.min(6, Math.max(0, i))) / 6,
      behavior: "instant",
    });
  }
  useEffect(() => {
    const el = stage.current!;
    function scroll() {
      const rect = el.getBoundingClientRect(),
        height = el.firstElementChild!.clientHeight;
      const index = Math.min(
        6,
        Math.max(0, Math.round((-rect.top * 6) / (rect.height - height))),
      );
      if (index && !world.current.entered) explore();
      if (world.current.stop !== index) {
        world.current.orbit = world.current.rise = 0;
        world.current.stop = index;
        set(index);
        open(false);
        wake.current();
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") open(false);
      if (
        el.getBoundingClientRect().bottom < innerHeight * 0.78 ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        go(world.current.stop + (e.key === "ArrowLeft" ? -1 : 1));
      }
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    window.addEventListener("keydown", key);
    let disposed = false,
      release = () => {};
    import("./skyline")
      .then(({ mountCity }) => {
        if (disposed || !canvas.current) return;
        const app = mountCity(canvas.current, world.current);
        wake.current = app.wake;
        release = app.dispose;
        loaded(true);
      })
      .catch(() => {
        if (!disposed) fail(true);
      });
    return () => {
      disposed = true;
      release();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      window.removeEventListener("keydown", key);
      audioCtx.current?.close();
    };
  }, []);
  useEffect(() => {
    world.current.still = paused;
    world.current.night = night;
    wake.current();
  }, [paused, night]);
  useEffect(() => {
    if (!audio) return;
    const ctx = audioCtx.current!;
    let n = 0;
    const chime = () => {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime;
      o.frequency.value = [
        220, 329.63, 440, 493.88, 293.66, 369.99, 554.37, 329.63,
      ][(n++ + active) % 8];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.028, t + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(t + 3.3);
    };
    chime();
    const timer = setInterval(chime, 1450);
    return () => clearInterval(timer);
  }, [audio, active]);
  return (
    <div className="cityRoute" ref={stage} id="city">
      <div
        className="cityStage"
        data-stop={active}
        data-gate={!entered}
        data-night={night}
        data-ready={ready}
        onPointerMove={(e) => {
          world.current.x = e.clientX / innerWidth - 0.5;
          world.current.y = e.clientY / innerHeight - 0.5;
        }}
      >
        <div className="panorama" aria-hidden="true">
          <i />
          <b />
          <b />
          <b />
          <b />
          <b />
          <b />
        </div>
        <canvas ref={canvas} aria-label="Interactive waterfront city" />
        <div
          className="orbitCity"
          aria-label="Drag to orbit the city"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              a: world.current.orbit,
              b: world.current.rise,
            };
          }}
          onPointerMove={(e) => {
            const origin = drag.current;
            if (!origin) return;
            world.current.orbit = origin.a + (origin.x - e.clientX) * 0.009;
            if (e.pointerType !== "touch")
              world.current.rise = Math.max(
                -0.22,
                Math.min(0.68, origin.b + (e.clientY - origin.y) * 0.006),
              );
            wake.current();
          }}
          onLostPointerCapture={() => (drag.current = null)}
        />
        {stops.slice(1).map(([label], i) => {
          const Icon = icons[i + 1];
          return (
            <button
              className="borough"
              hidden={!ready}
              key={label}
              aria-label={"Enter " + label}
              onClick={() => go(i + 1)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          );
        })}
        <header>
          <button
            className="cityBrand"
            onClick={() => {
              go(0);
              open(false);
            }}
            aria-label="Return to city"
          >
            <Compass size={30} />
            NSRGFX
          </button>
          <nav data-open={menu} onClick={() => open(false)}>
            <a href="#work">Work</a>
            <a href="#profile">About</a>
            <a href="/services">Services</a>
            <a href="#writing">Blog</a>
            <a href="/resume">
              Résumé <ArrowUpRight size={14} />
            </a>
          </nav>
          <a href="/contact" className="talkCity">
            Let’s talk <ArrowUpRight size={17} />
          </a>
          <button
            className="cityMenu"
            onClick={() => open(!menu)}
            aria-label="Toggle navigation"
            aria-expanded={menu}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>

        {!entered && (
          <div className="gatePanel">
            <button className="enterGate" onClick={explore}>
              Explore <ArrowRight size={22} />
            </button>
            <div className="gateIntro">
              <h1>Neeraj Singh Rajput</h1>
              <span>Full-stack developer · Mohali, India</span>
              <a href="#work">View work ↓</a>
            </div>
          </div>
        )}
        <span className="guardLine">
          {
            [
              "",
              "Act natural…",
              "I’m just a lamppost.",
              "No spoilers, officer!",
              "Shhh… library voice.",
              "Definitely not late.",
              "Who invited the cops?",
            ][active]
          }
        </span>
        {entered && (
          <div className="cityHelp">
            <span>Drag to orbit · Scroll to travel</span>
            <button
              aria-label="Reset camera"
              onClick={() => {
                world.current.orbit = world.current.rise = 0;
                wake.current();
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        )}
        <div className="cityCopy" key={active} aria-live="polite">
          <small>
            <i />
            {stop[1]}
          </small>
          {active === 0 ? (
            <h1>
              {stop[2]}
              <br />
              <em>{stop[3]}</em>
            </h1>
          ) : (
            <h2>
              {stop[2]}
              <br />
              <em>{stop[3]}</em>
            </h2>
          )}
          <p>{stop[4]}</p>
          {active === 1 && (
            <details className="introBio">
              <summary>My stack & experience</summary>
              {stops[0][4]}
            </details>
          )}
          <div className="cityActions">
            {active ? (
              <a className="tourButton" href={stop[6]}>
                {stop[5]} <ArrowUpRight size={18} />
              </a>
            ) : (
              <button className="tourButton" onClick={() => go(1)}>
                Explore city <ArrowRight size={18} />
              </button>
            )}
            {active === 0 ? (
              <a href="#work">
                View work <ArrowDown size={16} />
              </a>
            ) : (
              <button onClick={() => go(0)}>
                <Map size={16} /> City map
              </button>
            )}
          </div>
        </div>
        {!ready && (
          <div className="cityLoad">
            {failed ? (
              <a href="#work">Open portfolio ↓</a>
            ) : (
              "Building the city…"
            )}
          </div>
        )}
        <div className="cityTools">
          <button
            aria-label={night ? "Day mode" : "Night mode"}
            onClick={() => dark(!night)}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label={paused ? "Play motion" : "Pause motion"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            aria-label={audio ? "Mute music" : "Play music"}
            onClick={() => {
              if (!audioCtx.current) audioCtx.current = new AudioContext();
              if (audio) void audioCtx.current.suspend();
              else void audioCtx.current.resume();
              sound(!audio);
            }}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
        <div className="transit">
          <span>
            <MapPin size={15} /> Mohali, India
          </span>
          <div className="lineCity" aria-label="City destinations">
            {stops.map(([label], i) => {
              const Icon = icons[i];
              return (
                <button
                  key={label}
                  aria-label={label}
                  title={label}
                  aria-pressed={active === i}
                  onClick={() => go(i)}
                >
                  <Icon size={17} />
                  {active === i && <b>{label}</b>}
                </button>
              );
            })}
          </div>
          <div className="travelCity">
            <button
              aria-label="Previous destination"
              onClick={() => go(active - 1)}
              disabled={!active}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label={
                active === 6 ? "Continue to projects" : "Next destination"
              }
              onClick={() =>
                active === 6
                  ? document.getElementById("work")?.scrollIntoView()
                  : go(active + 1)
              }
            >
              {active === 6 ? <ArrowDown /> : <ArrowRight />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
