import { useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import { projects } from "../../data/projects";

export function Postmark(){
  return <svg className="wa-mark" viewBox="0 0 230 148" aria-hidden="true">
    <defs><path id="wa-ring" d="M 162 74 m -52 0 a 52 52 0 1 1 104 0 a 52 52 0 1 1 -104 0"/></defs>
    <g stroke="currentColor" fill="none" strokeWidth="1.6">
      {[64,60,42].map(r=><circle key={r} cx="162" cy="74" r={r}/>)}
      {[54,65,76,87].map(y=><path key={y} d={`M 3 ${y} q 19 -11 38 0 t38 0 t38 0 t25 -3`}/>)}
    </g>
    <text fill="currentColor" fontSize="12" letterSpacing="2.2"><textPath href="#wa-ring" textLength="325">BEYOND PIXELS ✳ REHAN KHATRI ✳ </textPath></text>
    <text x="166" y="87" textAnchor="middle" fontSize="39" fill="currentColor" fontFamily="RK Editorial" fontStyle="italic">RK</text>
  </svg>;
}

export default function ArchiveBook({active,choose,step}){
  
  const start=useRef(null);
  const suppress=useRef(0);
  return <div className="wa-book" onPointerDown={e=>{
    if(e.button!==0) return;
    start.current=e.clientX;
    e.target.setPointerCapture(e.pointerId);
  }} onPointerCancel={()=>start.current=null} onPointerUp={e=>{
    if(start.current===null)return;
    const dx=e.clientX-start.current;
    start.current=null;
    if(Math.abs(dx)>38){
      suppress.current=Date.now()+350;
      step(dx<0?1:-1);
    }
  }}>
    <div className="wa-folds" style={{"--slide":active}}>
      {projects.map((p,i)=><button type="button" key={p.slug}
        className="wa-leaf" style={{"--i":i}} aria-label={'Preview '+p.name}
        aria-current={active===i?'true':undefined}
        onFocus={e=>{if(e.target.matches(':focus-visible'))step(i-active)}}
        onClick={e=>{if(!e.detail||Date.now()>suppress.current) choose(i)}}>
        <span className="wa-sheet">
          <span className="wa-label"><span>Nº 0{i+1}</span><ArrowDownRight size={17}/></span>
          <span className="wa-img"><img draggable="false" src={p.mobile} alt=""/></span>
          <span className="wa-name">{p.name}</span>
        </span>
      </button>)}
    </div>
  </div>;
}
