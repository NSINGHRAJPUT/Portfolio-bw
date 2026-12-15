import { Sculpture } from "./studio";
import { portfolioProjects } from "@/config/projects";
import { siteConfig } from "@/lib/config/site";
import { getProjectImage } from "@/lib/projects/images";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <section className="intro">
        <div className="bio">
          <small>FULL STACK DEVELOPER &nbsp; / &nbsp; MOHALI, IN</small>
          <h1>
            Neeraj
            <br />
            Singh <em>Rajput</em>
          </h1>
          <p>
            I build web and mobile apps, from the first React screen to the
            Node.js services behind it.
          </p>
          <div>
            <a href="#work">Explore work ↓</a>
            <a href={siteConfig.contact.resume}>Résumé ↗</a>
          </div>
        </div>
        <Sculpture />
      </section>
      <section className="gallery" id="work">
        <small>01 &nbsp; / &nbsp; PORTFOLIO</small>
        <h2>
          Selected <em>work</em>
        </h2>
        <div>
          {[
            "pawcare",
            "condominium-portal",
            "tattoo-generation-platform",
            "book-my-cold-store",
          ].map((slug, i) => {
            const project = portfolioProjects.find((p) => p.slug === slug)!;
            return (
              <a key={slug} href={"/projects/" + slug}>
                <div>
                  <Image
                    fill
                    sizes="(max-width:760px) 90vw, 42vw"
                    src={getProjectImage(slug)!}
                    alt={project.title + " interface"}
                  />
                </div>
                <small>
                  0{i + 1} / {project.company}
                </small>
                <h3>{project.title} ↗</h3>
                <p>{project.summary}</p>
              </a>
            );
          })}
        </div>
        <a className="all" href="/projects">
          All projects ({portfolioProjects.length}) ↗
        </a>
      </section>
      <section className="craft">
        <small>02 &nbsp; / &nbsp; EXPERTISE</small>
        <h2>
          What I <em>do</em>
        </h2>
        {siteConfig.services.slice(0, 4).map((s) => (
          <details key={s.title}>
            <summary>{s.title}</summary>
            <p>{s.description}</p>
          </details>
        ))}
        <a className="all" href="/about">
          More about me ↗
        </a>{" "}
        <a className="all" href="/pricing">
          Pricing ↗
        </a>
      </section>
    </>
  );
}
