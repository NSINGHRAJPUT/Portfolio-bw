"use client";
import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { portfolioProjects } from "@/config/projects";
import { siteConfig } from "@/lib/config/site";
import { City } from "./city";
import "./drive.css";
import { Track, Backstage } from "./chapters";
import "./city.css";
const projects = [
  "toolpin",
  "pawcare",
  "condominium-portal",
  "tattoo-generation-platform",
  "book-my-cold-store",
].map((s) => portfolioProjects.find((p) => p.slug === s)!);
const names = [
  "ToolPin",
  "PawCare",
  "Condominium Portal",
  "AI Tattoo Studio",
  "Book My Cold Store",
];
const c = siteConfig.contact;
function Logo() {
  return (
    <a href="#top" className="drive-logo" aria-label="NSR home">
      <svg viewBox="0 0 52 36" width="48" fill="currentColor">
        <path d="M0 32 14 4h8l9 16 8-16h10L35 32h-8L18 16l-8 16z" />
      </svg>
      NSR
    </a>
  );
}
export default function Home() {
  const reduce = useReducedMotion();
  const [paused, setPause] = useState(false);
  const [[i, dir], set] = useState([0, 1]);
  const shift = (n: number) =>
    set(([old]) => [(old + n + projects.length) % projects.length, n]);
  const p = projects[i],
    deck = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduce) setPause(true);
  }, [reduce]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        deck.current &&
        Math.abs(deck.current.getBoundingClientRect().top) < innerHeight * 0.64
      ) {
        if (e.key === "ArrowRight") shift(1);
        if (e.key === "ArrowLeft") shift(-1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const transition = {
    duration: paused ? 0 : 0.62,
    ease: [0.22, 1, 0.36, 1] as const,
  };
  return (
    <div className="drive metropolis" data-still={paused} id="top">
      <City paused={paused} pause={setPause} />
      <a href="#city" className="returnCity">
        <ArrowLeft size={16} /> City map
      </a>
      <section id="work" ref={deck}>
        <div className="readout">
          <h2>Selected work</h2>
          <a href="/projects">
            All projects <ArrowUpRight />
          </a>
        </div>
        <div className="deck">
          <div className="monitor">
            <AnimatePresence initial={false} custom={dir}>
              <motion.div
                className="screen"
                key={p.slug}
                custom={dir}
                variants={{
                  enter: (n) => ({
                    x: n * 250,
                    rotateY: n * 58,
                    scale: 0.65,
                    opacity: 0,
                  }),
                  exit: (n) => ({
                    x: -n * 340,
                    rotateY: -n * 60,
                    opacity: 0,
                    scale: 0.7,
                  }),
                }}
                initial="enter"
                animate={{ x: 0, rotateY: 0, opacity: 1, scale: 1 }}
                exit="exit"
                transition={transition}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 45)
                    shift(info.offset.x < 0 ? 1 : -1);
                }}
              >
                <div>
                  <b>● ● ●</b> {p.slug} &nbsp; / &nbsp; 0{i + 1}
                </div>
                <img
                  draggable={false}
                  src={
                    "/projects/" +
                    p.slug +
                    (p.slug === "toolpin"
                      ? ".jpg"
                      : ["book-my-cold-store", "condominium-portal"].includes(
                            p.slug,
                          )
                        ? ".jpeg"
                        : ".png")
                  }
                  alt={p.title}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div aria-live="polite">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition}
            >
              <small>
                0{i + 1} / 05 &nbsp; — &nbsp; {p.company}
              </small>
              <h3>{names[i]}</h3>
              <p>{p.summary}</p>
              <a className="project" href={"/projects/" + p.slug}>
                View project <ArrowUpRight />
              </a>
            </motion.div>
            <div className="keys">
              <button aria-label="Previous project" onClick={() => shift(-1)}>
                <ArrowLeft />
              </button>
              {projects.map((q, j) => (
                <button
                  aria-label={names[j]}
                  aria-pressed={i === j}
                  key={q.slug}
                  onClick={() => set([j, j > i ? 1 : -1])}
                />
              ))}
              <button aria-label="Next project" onClick={() => shift(1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="tape">
        {[0, 1, 2, 3].map((n) => (
          <span key={n} aria-hidden={n !== 0}>
            React ✦ Node.js ✦ Next.js ✦ MongoDB ✦ React Native ✦{" "}
          </span>
        ))}
      </div>
      <div id="engineering">
        <Track still={paused} />
      </div>
      <section id="profile">
        <small>ABOUT / NEERAJ SINGH RAJPUT</small>
        <h2>I build both sides of the screen.</h2>
        <p>
          Based in Mohali, India, I work across interfaces, APIs and cloud
          deployments. My projects range from video appointments for pet owners
          to marketplaces for real estate.
        </p>
        <a href="/about" className="project">
          Experience & education <ArrowUpRight />
        </a>
        {siteConfig.services.slice(0, 4).map((s, j) => (
          <details key={j}>
            <summary>
              0{j + 1} &nbsp; {s.title}
            </summary>
            <p>{s.description}</p>
          </details>
        ))}
      </section>
      <Backstage />
      <footer>
        <a href="/contact">Let’s talk ↗</a>
        <div>
          <Logo />
          <a href={"mailto:" + c.email}>{c.email}</a>
          <a href={c.github}>GitHub</a>
          <a href={c.linkedin}>LinkedIn</a>
          <a href="/book-meeting">Book a call</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </footer>
    </div>
  );
}
