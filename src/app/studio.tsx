"use client";
import { useEffect, useRef, useState } from "react";
import { Waves } from "./waves";
import "./interior.css";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config/site";

export function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, set] = useState(false);
  useEffect(() => set(false), [path]);
  if (path === "/") return <main>{children}</main>;
  if (path.startsWith("/admin")) return <main>{children}</main>;
  const c = siteConfig.contact;
  return (
    <div className={"folio ink"}>
      <Waves route={path} />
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
            ["Résumé", "/resume"],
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
      <main key={path} className="journey">
        {children}
      </main>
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
