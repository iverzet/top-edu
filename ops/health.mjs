import {mkdirSync,writeFileSync} from "node:fs"
const sites=["https://www.lacepret.ro","https://ong-uri.ro","https://www.top-edu.ro"]
const failures=[]
const report={checkedAt:new Date().toISOString(),sitemaps:{},catalog:{}}
async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(30000)})
 if(!r.ok||new URL(r.url).origin!==new URL(url).origin)throw Error("HTTP "+r.status+" or unexpected redirect")
 return r.text()
}
mkdirSync("out",{recursive:true})
for(const site of sites){
 for(const path of ["/","/magazin","/robots.txt","/sitemap.xml"]){
  try{
   const text=await read(site+path)
   if(path==="/robots.txt"&&!/sitemap:/i.test(text))throw Error("Missing sitemap")
   if(path==="/sitemap.xml"){
    const urls=[...text.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
    if(!urls.length||urls.some(s=>s!==site&&!s.startsWith(site+"/"))||new Set(urls).size!==urls.length)throw Error("Check sitemap URLs")
    report.sitemaps[site]=urls.length
    console.log(site,urls.length,"URLs")
   }
   if(!path.includes(".")&&!/<title[^>]*>[^<]+/i.test(text))throw Error("Missing title")
  }catch(e){failures.push([site,path,e.message])}
 }
}
for(const name of ["products","vitrina","offers"]){
 try{
  const path="/"+name+".json"+(name==="vitrina"?"?source=base":"")
  const text=await read(sites[0]+path)
  const rows=JSON.parse(text)
  if(!Array.isArray(rows)||(!rows.length&&name!=="offers")||new Set(rows.map(p=>p.id)).size!==rows.length)throw Error("Invalid rows")
  report.catalog[name]=rows.length
  console.log(name,rows.length)
  if(name==="products"){
   const api=JSON.parse(await read(sites[0]+"/api/catalog"))
   if(!api.products?.length||api.products.length!==rows.length)throw Error("Catalog mismatch")
   const ids=new Set(api.products.map(p=>p.slug))
   if(rows.some(p=>!ids.has(p.slug)))throw Error("Missing database models")
  }
  writeFileSync("out/"+name+".json",text)
 }catch(e){failures.push([name,e.message])}
}
if(failures.length){console.error(failures);process.exitCode=1}


if(!failures.length)writeFileSync("out/health.json",JSON.stringify(report,null,2))
