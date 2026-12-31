import { horizontalSwipe } from "../scroll/horizontalSwipe";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, ArrowLeft, ArrowRight, ArrowDown } from "lucide-react";
import { projects } from "../data/projects";
import { studies } from "../data/studies";
import ArchiveBook, { Postmark } from "../components/work/ArchiveBook";
import SignatureFooter from "../components/layout/SignatureFooter";
import { scrollToSection } from "../scroll/scrollTo";
import "../styles/archive.css";

function Shutters({src,name}){
  return <div className="wa-shutters" key={src}>
    <img src={src} alt={name+" on desktop"}/>
    {Array.from({length:16},(_,i)=><i key={i} style={{"--j":i}}/>)}
  </div>;
}

export default function Work(){
  const {state}=useLocation();
  const [active,setActive]=useState(()=>Math.max(0,projects.findIndex(p=>p.slug===state?.project)));
  const current=projects[active];
  const stage=useRef(null);
  useEffect(()=>horizontalSwipe(stage.current, delta=>setActive(i=>(i+delta+projects.length)%projects.length)),[]);
  useEffect(()=>{
    const node=document.getElementById("work-proof");
    const observer=new IntersectionObserver(([entry])=>{
      node.classList.toggle("wa-visible",entry.isIntersecting);
    }, {threshold:0.12});
    observer.observe(node);
    return ()=>observer.disconnect();
  },[]);
  const step=delta=>setActive(i=>(i+delta+projects.length)%projects.length);
  const choose=i=>{setActive(i);scrollToSection("#work-proof")};
  const controls=<div className="wa-nav">
    <button aria-label="Previous project" onClick={()=>step(-1)}><ArrowLeft/></button>
    <span>0{active+1} / {String(projects.length).padStart(2,"0")}</span>
    <button aria-label="Next project" onClick={()=>step(1)}><ArrowRight/></button>
  </div>;
  return <div className="wa">
    <section id="archive" className="wa-top">
      <div className="wa-heading"><h1>Project <em>Archive.</em></h1><Postmark/></div>
      <ArchiveBook active={active} step={step} choose={choose}/>
      <div className="wa-guide"><button onClick={()=>choose(active)}>Preview <ArrowDown size={16}/></button>
        {controls}</div>
    </section>
    <section id="work-proof" aria-label="Project preview">
      <div className="wa-guide"><span>Fig. 0{active+1} / Responsive study</span>{controls}</div>
      <Link to={'/work/'+current.slug} className="wa-stage" aria-label={'Open '+current.name+' case study'}
        ref={stage}>
        <Shutters src={current.image} name={current.name}/>
        <img key={current.slug} className="wa-mobile" src={current.mobile} alt={current.name+" on mobile"}/>
        <span aria-hidden="true">+</span><span aria-hidden="true">+</span><span aria-hidden="true">+</span><span aria-hidden="true">+</span>
      </Link>
      <div className="wa-caption" aria-live="polite">
        <div><small>{current.role}</small><h2>{current.name}</h2></div>
        <p>{current.description}</p>
        <Link to={'/work/'+current.slug}>View case study <ArrowUpRight size={19}/></Link>
      </div>
    </section>
    <section className="wa-index" aria-label="All projects">
      <h2>All <em>projects.</em></h2>
      {projects.map((p,i)=><Link key={p.slug} to={"/work/"+p.slug} state={{project:p.slug}}>
        <small>0{i+1}</small><strong>{p.name}</strong><span>{studies[p.slug].type}</span><small>{p.role}</small><ArrowUpRight/>
      </Link>)}
    </section>
    <div id="contact"><a href="mailto:work@rehankhatri.in">Get in <em>touch.</em> <ArrowUpRight/></a></div>
    <SignatureFooter />
  </div>
}
