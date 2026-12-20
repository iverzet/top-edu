import {writeFileSync,mkdirSync} from "node:fs"
import {setTimeout as delay} from "node:timers/promises"
const root="https://www.lacepret.ro"
const get=async(url)=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(30000),redirect:"error"})
 if(!r.ok)throw Error(new URL(url).pathname+" HTTP "+r.status)
 return r
}
const source=await (await get(root+"/vitrina.json?source=base")).json()
if(!Array.isArray(source)||!source.length)throw Error("Missing public catalog")
const checks=[]
for(const p of source){
 for(const [shop,url] of p.links){
  if(shop!=="Dwyn"||!/^https:\/\/www\.dwyn\.ro\/[a-z\d/-]+$/i.test(url)) continue
  if(checks.length>=500)throw Error("Review job volume")
  await delay(2000)
  try {
   const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(15000)})
   if([403,429,503].includes(r.status))throw Error("Blocked "+r.status)
   const record={id:p.id,url,checked:new Date().toISOString()}
   const [,category,brand,slug]=new URL(url).pathname.split("/")
   const sku=slug?.match(/^(\d+)-/)?.[1]
   if(!sku)continue
   if(r.status===404 || (r.status===301 && ["/","/"+category+"/","/"+brand+"/"].includes(r.headers.get("location")))){
    checks.push({...record,status:"unavailable"});continue
   }
   if(!r.ok)continue
   const html=await r.text()
   if(html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1]!==url)continue
   const items=[...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/gis)].map(m=>JSON.parse(m[1])).filter(o=>o?.["@type"]==="Product")
   const item=items[0], offer=item?.offers
   if(items.length!==1||String(item.sku)!==sku||offer?.url!==url||offer.priceCurrency!=="RON")continue
   const state=String(offer.availability).split("/").pop()
   if(["Discontinued","OutOfStock","SoldOut"].includes(state))checks.push({...record,status:"unavailable"})
   else if(["OnlineOnly","InStock"].includes(state)&&Number(offer.price)>0&&/^\d{1,8}(\.\d{1,2})?$/.test(String(offer.price))&&/Disponibilitate:\s*(?:In|În) stoc\b/i.test(html.replace(/<script.*?<\/script>/gis,"").replace(/<[^>]*>/g," ").replace(/\s+/g," "))){
    checks.push({...record,status:"priced",price:Number(offer.price),title:String(item.name).slice(0,320)})
   }
  }catch(e){if(e.message.startsWith("Blocked"))throw e}
 }
}
const count=source.filter(p=>p.links.some(([m])=>m==="Dwyn")).length
if(!count||checks.length<count*.75||checks.filter(c=>c.status==="unavailable").length>count*.45)throw Error("Incomplete or abnormal merchant data")
mkdirSync("out",{recursive:true})
writeFileSync("out/checks.json",JSON.stringify(checks))
console.log("Verified",checks.length,"of",count)
