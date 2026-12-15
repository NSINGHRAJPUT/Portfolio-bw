import Voyage from "./voyage";
import data from "./cv.json";
import { ArrowUpRight } from "lucide-react";
import "./timeline.css";
export const metadata = {
  title: "Neeraj Singh Rajput | Résumé",
  description:
    "Frontend and full-stack development experience, selected projects and downloadable résumé.",
};
export default function Resume() {
  return (
    <article className="cv">
      <Voyage />
      <div id="transcript">
        <a href="#atlas">↑ Back to the career atlas</a>
        <a download href="/Neeraj-Singh-Rajput-Resume.pdf">
          Download PDF ↓
        </a>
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
        <a href="https://www.linkedin.com/in/neerajsinghrajput/">LinkedIn ↗</a>
        <a href="https://github.com/NSINGHRAJPUT">GitHub ↗</a>
      </div>
    </article>
  );
}
