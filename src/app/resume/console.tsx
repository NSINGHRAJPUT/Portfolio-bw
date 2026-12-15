"use client";
import {
  useRef,
  useState,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  RotateCcw,
  Layers3,
} from "lucide-react";
import data from "./cv.json";
import "./console.css";

function Block({
  x,
  y,
  z,
  w,
  h,
  d,
  kind = "",
  children,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  kind?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={"block3 " + kind}
      style={
        {
          width: w,
          height: h,
          transform: "translate3d(" + x + "px," + y + "px," + z + "px)",
          "--depth": d + "px",
        } as CSSProperties
      }
    >
      <div className="front3">{children}</div>
      <div className="rear3" />
      <div className="left3" />
      <div className="right3" />
      <div className="top3" />
      <div className="base3" />
    </div>
  );
}
const chapters = [
  {
    label: "Profile",
    heading: "Neeraj Singh Rajput",
    sub: "Frontend Developer · Mohali, India",
    text: "I build web and mobile products with React, Next.js and Node.js. Explore my work by turning the computer or switching chapters.",
    entries: [],
  },
  {
    label: "Career",
    heading: "Experience",
    sub: "Five roles across four cities",
    text: "",
    entries: data.roles.map(([date, name, role, city, body]) => [
      name,
      date + " · " + city,
      role + ". " + body,
    ]),
  },
  {
    label: "Skills",
    heading: "Toolkit",
    sub: "From interface to infrastructure",
    text: "",
    entries: data.skills.map(([a, b]) => [a, "", b]),
  },
  {
    label: "Projects",
    heading: "Projects",
    sub: "Selected platforms",
    text: "",
    entries: data.projects.map(([a, b, c]) => [a, "", b, c]),
  },
  {
    label: "Education",
    heading: "Education",
    sub: "Computer science",
    text: "",
    entries: data.education.map(([a, b, c]) => [a, c, b]),
  },
];
const colors = ["#73ffe4", "#ffa4c7", "#f3c366", "#83c5ff", "#cbb3ff"];
const glyphs = ["NSR", "01", "{ }", "◆", "∑"];
export default function Console() {
  const [ch, setCh] = useState(0),
    [row, setRow] = useState(0),
    [explode, setExplode] = useState(false);
  const lock = useRef(0);
  const stage = useRef<HTMLDivElement>(null),
    rig = useRef<HTMLDivElement>(null);
  const rotation = useRef({ x: -13, y: -23 }),
    drag = useRef<{ x: number; y: number; a: number; b: number } | null>(null);
  const chapter = chapters[ch],
    entry = chapter.entries[row],
    n = chapter.entries.length;
  function choose(j: number) {
    setCh((j + 5) % 5);
    setRow(0);
  }
  function step(dir: number) {
    if (row + dir >= 0 && row + dir < n) setRow(row + dir);
    else choose(ch + dir);
  }
  function orient(x: number, y: number) {
    rotation.current = { x: Math.max(-48, Math.min(22, x)), y };
    if (rig.current)
      rig.current.style.transform =
        "rotateX(" + rotation.current.x + "deg) rotateY(" + y + "deg)";
  }
  useEffect(() => {
    const node = stage.current!;
    const resize = new ResizeObserver(() =>
      node.style.setProperty(
        "--fit",
        String(Math.min(node.clientWidth / 552, node.clientHeight / 520)),
      ),
    );
    resize.observe(node);
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    const node = stage.current!;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 2) return;
      const dir = Math.sign(e.deltaY);
      if ((ch === 0 && dir < 0) || (ch === 4 && row === n - 1 && dir > 0))
        return;
      e.preventDefault();
      if (performance.now() < lock.current) return;
      lock.current = performance.now() + 520;
      if (dir < 0 && row === 0) {
        setCh(ch - 1);
        setRow(Math.max(chapters[ch - 1].entries.length - 1, 0));
      } else step(dir);
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  });
  const turn = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = drag.current;
    if (p)
      orient(p.a - (e.clientY - p.y) * 0.36, p.b + (e.clientX - p.x) * 0.48);
  };
  return (
    <div
      className="terminal"
      style={{ "--signal": colors[ch] } as CSSProperties}
    >
      <div className="consoleNav">
        {chapters.map(({ label }, i) => (
          <button key={label} onClick={() => choose(i)} aria-pressed={ch === i}>
            <span>0{i + 1}</span>
            {label}
          </button>
        ))}
      </div>
      <div className="consoleGrid">
        <div className="terminalText">
          <div key={ch + "-" + row} className="chapterIn" aria-live="polite">
            <small>{chapter.sub}</small>
            {ch === 0 ? (
              <h1>
                Neeraj
                <br />
                Singh Rajput
              </h1>
            ) : (
              <h2>{entry?.[0]}</h2>
            )}
            {entry?.[1] && <strong>{entry[1]}</strong>}
            <p>{entry?.[2] || chapter.text}</p>
            {entry?.[3] && (
              <a href={"/projects/" + entry[3]}>Open case study ↗</a>
            )}
          </div>
          <div className="chapterKeys">
            <button
              aria-label="Previous entry"
              onClick={() => {
                if (row > 0) setRow(row - 1);
                else {
                  let j = (ch + 4) % 5;
                  setCh(j);
                  setRow(Math.max(0, chapters[j].entries.length - 1));
                }
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <span>
              {n ? String(row + 1).padStart(2, "0") + " / 0" + n : "START TOUR"}
            </span>
            <button aria-label="Next entry" onClick={() => step(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="cvActions">
            <a href="/Neeraj-Singh-Rajput-Resume.pdf" download>
              <Download size={17} />
              Download PDF
            </a>
            <a href="#transcript">Read full résumé ↓</a>
          </div>
        </div>
        <div className="machinePanel">
          <div
            ref={stage}
            className="stage3"
            aria-label="Drag to rotate the 3D computer. Use the mouse wheel here to browse entries."
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const a = rotation.current;
              drag.current = { x: e.clientX, y: e.clientY, a: a.x, b: a.y };
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.dataset.drag = "yes";
            }}
            onPointerMove={turn}
            onLostPointerCapture={(e) => {
              drag.current = null;
              delete e.currentTarget.dataset.drag;
            }}
          >
            <div className="shadow3" />
            <div className="scale3">
              <div ref={rig} className="rig3" data-open={explode}>
                <div className="assembly3">
                  <Block
                    x={-151}
                    y={-172}
                    z={-114}
                    w={302}
                    h={252}
                    d={190}
                    kind="housing"
                  >
                    <div className="bezel">
                      <div className="crt" key={ch + "-" + row}>
                        <div className="system3">
                          NSR / OS &nbsp; • &nbsp; 0{ch + 1}
                        </div>
                        <div className="disc3" />
                        <div className="grid3" />
                        <b>
                          {ch === 1
                            ? String(row + 1).padStart(2, "0")
                            : glyphs[ch]}
                        </b>
                        <span>
                          {chapter.label.toUpperCase()}{" "}
                          {n ? "/ 0" + (row + 1) : ""}
                        </span>
                      </div>
                    </div>
                    <div className="controls3">
                      <b>
                        NSR<span> / 26</span>
                      </b>
                      <i />
                      <i />
                      <em />
                    </div>
                  </Block>
                </div>
                <div className="backpack3">
                  <Block
                    x={-116}
                    y={-145}
                    z={-188}
                    w={232}
                    h={190}
                    d={74}
                    kind="backpack"
                  />
                </div>
                <Block
                  x={-82}
                  y={80}
                  z={-95}
                  w={164}
                  h={23}
                  d={133}
                  kind="neck"
                />
                <Block
                  x={-174}
                  y={103}
                  z={-145}
                  w={348}
                  h={68}
                  d={246}
                  kind="baseunit"
                >
                  <div className="grille3" />
                  <div className="drive3">
                    <i />
                  </div>
                  <em />
                </Block>
                <div className="board3">
                  <Block
                    x={-164}
                    y={145}
                    z={122}
                    w={281}
                    h={23}
                    d={102}
                    kind="keyboard"
                  />
                  {Array.from({ length: 5 }, (_, k) =>
                    Array.from({ length: 13 }, (_, j) => (
                      <Block
                        key={k + "-" + j}
                        x={-154 + j * 20.1}
                        y={136}
                        z={130 + k * 18}
                        w={17.5}
                        h={9}
                        d={15.7}
                        kind={
                          "key3 " +
                          (k === 0 && j < 5
                            ? ch === j
                              ? "pressed3"
                              : "accent3"
                            : k === 4 && j > 2 && j < 10
                              ? "space3"
                              : "")
                        }
                      />
                    )),
                  )}
                  <Block
                    x={142}
                    y={145}
                    z={142}
                    w={42}
                    h={24}
                    d={65}
                    kind="mouse3"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="machineTools">
            <span>Drag to rotate · Wheel to browse</span>
            <button
              aria-pressed={explode}
              aria-label="Exploded view"
              title="Exploded view"
              onClick={() => setExplode(!explode)}
            >
              <Layers3 size={19} />
            </button>
            <button
              aria-label="Reset view"
              title="Reset view"
              onClick={() => {
                orient(-13, -23);
                setExplode(false);
              }}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
