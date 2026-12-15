import data from "./cv.json";
import { Download, ArrowUpRight } from "lucide-react";
import "./timeline.css";
export const metadata = {
  title: "Neeraj Singh Rajput | Résumé",
  description:
    "Frontend and full-stack development experience, selected projects and downloadable résumé.",
};
export default function Resume() {
  return (
    <article className="cv">
      <div className="cvLead">
        <div>
          <small>CURRICULUM VITAE &nbsp; / &nbsp; MOHALI, INDIA</small>
          <h1>
            Neeraj
            <br />
            Singh Rajput
          </h1>
          <p>Frontend Developer · Next.js</p>
          <div className="cvActions">
            <a
              download="Neeraj-Singh-Rajput-Resume.pdf"
              href="/Neeraj-Singh-Rajput-Resume.pdf"
            >
              <Download size={18} /> Download PDF
            </a>
            <a href="#career">Experience ↓</a>
          </div>
        </div>
        <div className="orrery" aria-hidden="true">
          <svg viewBox="-230 -230 460 460">
            <defs>
              <linearGradient id="plasma">
                <stop stopColor="#f89be4" />
                <stop offset=".46" stopColor="#7794ff" />
                <stop offset=".8" stopColor="#38ffee" />
                <stop offset="1" stopColor="#ffc79e" />
              </linearGradient>
            </defs>
            <g className="revolve">
              {Array.from({ length: 48 }, (_, i) => (
                <ellipse
                  key={i}
                  rx={174 + 16 * Math.sin((i * Math.PI) / 8)}
                  ry="86"
                  transform={"rotate(" + i * 7.5 + ") translate(22 0)"}
                  stroke="url(#plasma)"
                  strokeWidth="1.3"
                  fill="none"
                />
              ))}
            </g>
            <g className="counter">
              <circle
                r="222"
                fill="none"
                stroke="#dccfff88"
                strokeDasharray="1 9"
              />
              <circle cx="222" r="5" fill="#ff72aa" />
              <circle cx="-222" r="5" fill="#65f5eb" />
            </g>
            <text
              textAnchor="middle"
              y="14"
              fill="#fff"
              fontSize="42"
              fontWeight="750"
              letterSpacing="-3"
            >
              NSR
            </text>
          </svg>
        </div>
      </div>
      <nav aria-label="Résumé sections">
        {["Career", "Skills", "Projects", "Education"].map((t) => (
          <a key={t} href={"#" + t.toLowerCase()}>
            {t}
          </a>
        ))}
      </nav>
      <section id="career">
        <h2>Career timeline</h2>
        <div className="rail">
          {data.roles.map(([dates, org, title, city, desc], i) => (
            <div className="job" key={org}>
              <small>{dates}</small>
              <div>
                <h3>{org}</h3>
                <strong>
                  {title} · {city}
                </strong>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        {data.skills.map(([name, items]) => (
          <div className="skillRow" key={name}>
            <h3>{name}</h3>
            <div>
              {items.split(", ").map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section id="projects">
        <h2>Selected projects</h2>
        {data.projects.map(([name, desc, slug]) => (
          <a className="skillRow" href={"/projects/" + slug} key={slug}>
            <h3>{name} ↗</h3>
            <p>{desc}</p>
          </a>
        ))}
      </section>
      <section id="education">
        <h2>Education</h2>
        {data.education.map(([name, degree, dates]) => (
          <div className="skillRow" key={name}>
            <h3>{name}</h3>
            <p>
              {degree}
              <br />
              {dates}
            </p>
          </div>
        ))}
      </section>
      <div className="cvActions">
        <a href="mailto:nsinghrajputx@gmail.com">
          Email me <ArrowUpRight size={18} />
        </a>
        <a href="tel:+919752661779">+91 9752661779</a>
        <a href="https://www.linkedin.com/in/n-s-r/">LinkedIn ↗</a>
        <a href="https://github.com/NSINGHRAJPUT">GitHub ↗</a>
      </div>
    </article>
  );
}
