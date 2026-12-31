import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {base,routes,metadata} from "../src/data/metadata.js";
const template=readFileSync("dist/index.html","utf8");
const person={"@context":"https://schema.org","@type":"Person","name":"Rehan Khatri","url":base,"jobTitle":"Frontend Developer",sameAs:["https://github.com/khatrimrehan","https://www.instagram.com/rehanxkhatri"]};
const esc=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
mkdirSync("dist/work",{recursive:true});
for(const path of [...Object.keys(routes),"/404"]){
 const {title,description,url,image}=metadata(path);
 const meta=`<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${image}">
    <meta property="og:url" content="${url}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="${image}">
    <script type="application/ld+json">${JSON.stringify(person)}</script>
    ${path==="/404"?'<meta name="robots" content="noindex">':""}`;
 writeFileSync("dist"+(path==="/"?"/index":path)+".html",template.replace(/<meta name="description"[^>]*>/,"").replace(/<title>.*?<\/title>/,meta));
}
writeFileSync("dist/sitemap.xml",'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(routes).map(path=>'<url><loc>'+base+path+'</loc></url>').join("\n")+'</urlset>');
writeFileSync("dist/robots.txt","User-agent: *\nAllow: /\nSitemap: "+base+"/sitemap.xml\n");
