import { Link } from "react-router";
export default function NotFound(){
  return <section className="wa-top" style={{padding:"24svh 6vw",justifyContent:"center",gap:"2em",fontFamily:"RK Grotesk"}}>
    <small>404 / Beyond Pixels</small>
    <h1 style={{fontSize:"clamp(52px,9vw,180px)",letterSpacing:"-.08em",lineHeight:1}}>Page not found.</h1>
    <div style={{display:"flex",gap:"2em"}}><Link to="/">Home ↗</Link> <Link to="/work">Project archive ↗</Link></div>
  </section>;
}
