import {projects} from "./projects.js";
export const base="https://rehankhatri.in";
export const routes={
  "/":["Beyond Pixels","Frontend developer in Surat building interactive websites with React. Explore Rehan Khatri’s projects, experiments and approach to motion."],
  "/about":["About","Rehan Khatri’s background, creative process, frontend tools and résumé. Open to internships and freelance projects."],
  "/work":["Project Archive","Explore four independent React case studies by Rehan Khatri covering support workflows, booking, weather search and data visualisation."],
  ...Object.fromEntries(projects.map(p=>["/work/"+p.slug,[p.name,p.description]]))
};
export function metadata(path){
  const [name,description]=routes[path]||["Page not found","Return to the portfolio or browse the project archive."];
  const project=projects.find(p=>path==="/work/"+p.slug);
  return {title:name+" — Rehan Khatri",description,url:base+path,image:base+(project?.image||"/social.jpg")};
}
