import { env } from "node:process";

// Small, per-instance guard. Use a host rate limit as well on public deployments.
const attempts = new Map();
export default async function contact(req,res){
  res.setHeader("Cache-Control","no-store");
  const result = status=>res.status(status).json({ok:status===200});
  if(req.method!=="POST")return result(405);
  if(!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||""))return result(415);
  if(req.headers.origin!=="https://"+req.headers.host)return result(403);
  if(!env.RESEND_API_KEY||!env.CONTACT_FROM)return result(503);
  const {name,email,project,timing,note,website}=req.body||{};
  if(website||![name,email,project,timing,note].every(x=>typeof x==="string")
    ||!name.trim()||name.length>65||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
    ||/[\r\n]/.test(email+name)||note.length>600
    ||!["build a website","design an app","launch a shop","add motion","discuss a role","say hello"].includes(project)
    ||(timing!==""&&!["this week","next month","in 2–3 months","when it suits us"].includes(timing)))return result(400);
  const now=Date.now();
  for(const [key,entry] of attempts)if(entry.until<=now)attempts.delete(key);
  const ip=req.headers["x-vercel-forwarded-for"]||req.socket?.remoteAddress||"unknown";
  const record=attempts.get(ip)||{until:now+60000,n:0};
  if(++record.n>3||attempts.size>=5000)return result(429);
  attempts.set(ip,record);
  try{
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},
      signal:AbortSignal.timeout(9000),
      body:JSON.stringify({from:env.CONTACT_FROM,to:["work@rehankhatri.in"],reply_to:email,
        subject:"Portfolio enquiry — "+project,
        text:[name+" <"+email+">",project,timing,note].filter(Boolean).join("\n\n")})
    });
    return result(response.ok&&typeof (await response.json()).id==="string"?200:502);
  }catch{return result(502)}
}
