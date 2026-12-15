"use client";
import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { landingCopy } from "@/lib/config/brand";
import { faqs } from "@/components/sections/home-data";
import cv from "./resume/cv.json";
import { portfolioProjects } from "@/config/projects";
import "./chapters.css";

const layers = [
  [
    "01",
    "Interface",
    "A pet owner picks a doctor, a day and a consultation type. The booking screen needs to preserve those choices even if the slot disappears.",
    "React · Next.js",
    "Select a time",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
  ],
  [
    "02",
    "Booking API",
    "Two clients may reach the final step together. The server checks the signed-in user and treats the selected time as a request until storage confirms it.",
    "Node.js · REST",
    "POST /appointments",
    "doctorId: 24",
    "time: 10:30",
    "state: pending",
  ],
  [
    "03",
    "Data layer",
    "A conditional write gives the slot to one request. If the time has gone, the other client receives a conflict and fresh options without losing their form.",
    "MongoDB · Atomic update",
    "Slot reserved",
    "10:30 AM",
    "Video visit",
    "Confirmed ✓",
  ],
];
function Blueprint({ still }: { still: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const [step, set] = useState(0);
  useEffect(
    () =>
      scrollYProgress.on("change", (v) => set(Math.min(2, Math.floor(v * 3)))),
    [scrollYProgress],
  );
  const angle = useTransform(scrollYProgress, [0, 0.5, 1], [-24, 4, 26]);
  const tilt = useTransform(scrollYProgress, [0, 0.5, 1], [45, 20, 38]);
  return (
    <section className="architecture" ref={ref} data-flat={still}>
      <div className="pinpoint">
        <div className="story">
          <small>ENGINEERING WALKTHROUGH / PAWCARE</small>
          <h2>
            One booking,
            <br />
            three layers.
          </h2>
          <div className="stepper">
            {layers.map(([num, label, body, stack], i) => (
              <div className="sceneStep" key={num} data-active={step === i}>
                <h3>
                  {num} &nbsp; {label}
                </h3>
                <div>
                  <div>
                    <p>{body}</p>
                    <small>{stack}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <a href="/blog/prevent-double-bookings">
            Read the implementation <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="cutaway" aria-hidden="true">
          <motion.div
            className="stack3"
            style={{ rotateX: tilt, rotateY: angle }}
          >
            {layers.map(([num, label, , , caption, ...items], j) => (
              <div
                key={label}
                className="pane"
                data-active={step === j}
                style={{
                  transform:
                    "translateY(" +
                    (j - step) * 55 +
                    "%) translateZ(" +
                    -Math.abs(step - j) * 75 +
                    "px)",
                }}
              >
                <small>
                  {num} / {label}
                </small>
                <b>{caption}</b>
                <div>
                  {items.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
export function Track({ still }: { still: boolean }) {
  return (
    <>
      <section className="track history5">
        <small>BY THE NUMBERS</small>
        <div>
          {[
            [portfolioProjects.length, "Projects in the archive"],
            [cv.roles.length, "Engineering roles"],
            [cv.skills.length, "Skill groups"],
            [64, "Utilities in ToolPin"],
          ].map(([n, label]) => (
            <div key={label}>
              <b>{n}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>
      <Blueprint still={still} />
      <section className="track laboratory">
        <div>
          <small>PERSONAL PRODUCT / 01</small>
          <h2>ToolPin</h2>
          <p>
            Resize a photo or merge a PDF without signing up for
            another service. ToolPin puts 64 utilities in one workspace. Most
            run in the browser, keeping the file on your device.
          </p>
          <ul>
            <li>Compress photos and convert image formats</li>
            <li>Merge PDFs and work with documents</li>
            <li>Format JSON and clean up text</li>
          </ul>
          <a className="project" href="https://toolpin.online">
            Launch ToolPin <ArrowUpRight />
          </a>
        </div>
        <a className="toolWindow" href="/projects/toolpin">
          <img
            loading="lazy"
            src="/projects/toolpin.jpg"
            width="1583"
            height="911"
            alt="ToolPin homepage with its circular tool selector"
          />
          <span>Explore the project ↗</span>
        </a>
      </section>
    </>
  );
}
type Post = { title: string; slug: string; excerpt: string };
const writing: Post[] = [
  {
    title: "How a moving mountain grid fits inside one canvas",
    slug: "portfolio-terrain-animation",
    excerpt: "The perspective math behind this portfolio’s flight scene.",
  },
  {
    title: "A React Native screen that reads naturally in Hebrew",
    slug: "rtl-react-native",
    excerpt: "Designing for mixed text, phone numbers and navigation.",
  },
  {
    title: "When React shows yesterday’s search results",
    slug: "react-search-race",
    excerpt: "Reproduce a race between two requests and fix the cleanup.",
  },
];
export function Backstage() {
  const [posts, change] = useState(writing),
    [retainer, toggle] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/blog?limit=3", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.posts) && d.posts.length) change(d.posts);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return (
    <>
      <section className="track logbook">
        <div>
          <small>WORK HISTORY / 2023–2026</small>
          <h2>Where I’ve worked</h2>
          <a className="project" href="/resume">
            Explore my 3D résumé <ArrowUpRight />
          </a>
        </div>
        <div>
          {cv.roles.map(([date, name, title, city, desc]) => (
            <article key={name}>
              <small>
                {date} · {city}
              </small>
              <h3>{name}</h3>
              <strong>{title}</strong>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="writing" className="track journal5">
        <small>FROM THE BLOG</small>
        <h2>Engineering notes</h2>
        {posts.map((a, i) => (
          <a key={a.slug} href={"/blog/" + a.slug}>
            <small>0{i + 1}</small>
            <div>
              <h3>{a.title}</h3>
              <p>{a.excerpt}</p>
            </div>
            <ArrowUpRight />
          </a>
        ))}
        <a className="project" href="/blog">
          All articles <ArrowUpRight />
        </a>
      </section>
      <section className="track plans5">
        <small>WORK WITH ME</small>
        <h2>Project options</h2>
        <div className="swap5">
          <button aria-pressed={!retainer} onClick={() => toggle(false)}>
            Per project
          </button>
          <button aria-pressed={retainer} onClick={() => toggle(true)}>
            Monthly
          </button>
        </div>
        <div className="tiers5">
          {landingCopy.pricing.plans.map((plan) => (
            <article key={plan.key}>
              <h3>{plan.name}</h3>
              <strong key={String(retainer)}>
                ${retainer ? plan.yearly : plan.monthly}
                {retainer ? "/mo" : ""}
              </strong>
              <p>{plan.description}</p>
              <ul>
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a
                href={
                  plan.key === "foundation"
                    ? "/estimate-project"
                    : plan.key === "launch"
                      ? "/book-meeting"
                      : "/contact"
                }
              >
                {plan.cta} ↗
              </a>
            </article>
          ))}
        </div>
        <a className="project" href="/pricing">
          See pricing details <ArrowUpRight size={18} />
        </a>
      </section>
      <section className="track faq5">
        <small>BEFORE WE START</small>
        <h2>Common questions</h2>
        {[
          ...faqs,
          {
            question: "Can you work with an existing product?",
            answer:
              "Yes. A useful starting point is one user flow, such as checkout or onboarding. I can review the current implementation, identify where users get stuck and scope the changes before coding.",
          },
          {
            question: "What should I bring to a first call?",
            answer:
              "Bring a description of who the product serves, the first task they need to complete, and any timeline or budget constraints. A current build or a Figma prototype is useful if you have one.",
          },
        ].map((q) => (
          <details key={q.question}>
            <summary>{q.question}</summary>
            <p>{q.answer}</p>
          </details>
        ))}
        <a className="project" href="/book-meeting">
          Schedule a conversation <ArrowUpRight />
        </a>
      </section>
    </>
  );
}
