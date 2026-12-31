import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowUpRight, Expand } from "lucide-react";
import { projects } from "../data/projects";
import { studies } from "../data/studies";
import Preview from "../components/work/Preview";
import "../styles/study.css";

export default function CaseStudy({ project }) {
  const [zoom, setZoom] = useState(false);
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const study = studies[project.slug];

  return <article className="study">
    <header>
      <div className="study-line">
        <Link to="/work" state={{project:project.slug}}><ArrowLeft size={16}/> All work</Link>
        <span>Case study / {String(index + 1).padStart(2,"0")}</span>
      </div>
      <h1>{project.name}</h1>
      <div className="study-meta">
        <p>{project.description}</p>
        <div>{study.type}<br/>{project.role}</div>
      </div>
      <button className="study-art" onClick={() => setZoom(true)} aria-label="Enlarge project and compare devices">
        <img src={project.image} width="1800" height="1013" alt={project.name + " on desktop"}/>
        <span><Expand size={17}/></span>
      </button>
      
    </header>
    <section className="study-story">
      <h2>{study.headline}</h2>
      <div><h3>01 / The challenge</h3><p>{study.brief}</p></div>
      <div><h3>02 / Design decisions</h3><p>{study.approach}</p></div>
    </section>
    <section className="study-mobile" style={{"--tint":project.glow}}>
      <img src={project.mobile} alt={project.name + " on a phone"} width="800" height="1360" loading="lazy"/>
      <div><h3>03 / On mobile</h3><p>{study.detail}</p>
        <div className="study-palette" aria-label="Colour palette">
          {study.palette.map(hex => <span key={hex}><i style={{ background:hex }}/>{hex}</span>)}
        </div>
      </div>
    </section>
    <section className="study-story">
      <h2>{study.tools}</h2>
      <div><h3>04 / How it works</h3><p>{study.build}</p></div>
      <div><h3>05 / Takeaway</h3><p>{study.insight}</p></div>
    </section>
    <nav aria-label="Continue exploring">
      <Link to={"/work/"+next.slug}><small>Next project</small>{next.name} <ArrowUpRight/></Link>
      <a href="mailto:work@rehankhatri.in">Work with me ↗</a>
    </nav>
    {zoom && <Preview project={project} close={()=>setZoom(false)}/>}
  </article>;
}
