"""Read-only price checks. Accept only product and merchant URLs already in the public catalog."""
import hashlib, hmac, http.client, json, os, re, time
from datetime import datetime, timezone
from email.utils import formatdate
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from zoneinfo import ZoneInfo

domains = {"www.dwyn.ro":"Dwyn","www.vexio.ro":"Vexio","mathaus.ro":"MatHaus",
           "www.fornello.ro":"Fornello","www.forit.ro":"ForIT","www.emag.ro":"eMAG"}
clock = ZoneInfo("Europe/Bucharest")

def api(route, **params):
    client, secret = os.environ["PS_AUTH"].strip().split(":",1)
    target=route+"/?"+urlencode(params,safe="[]")
    for attempt in range(3):
        time.sleep(1.15+attempt*8)
        date=formatdate(usegmt=True)
        signature=hmac.new(secret.encode(),f"GET{target}/{client}{date}".encode(),"sha1").hexdigest()
        conn=http.client.HTTPSConnection("api.profitshare.ro",timeout=30)
        try:
            conn.request("GET","/"+target,headers={"Date":date,"X-PS-Client":client,"X-PS-Accept":"json","X-PS-Auth":signature})
            response=conn.getresponse()
            raw=response.read(5_000_000)
            if response.status==400 and "InvalidAdvertisers" in json.loads(raw):return None
            if response.status in (429,500,502,503,504):continue
            if response.status!=200:raise RuntimeError("API HTTP "+str(response.status))
            return json.loads(raw)["result"]
        except (OSError,http.client.HTTPException):
            continue
        finally:
            conn.close()
    raise RuntimeError("API temporarily unavailable")

def candidates(items):
    result={}
    for p in items:
        if len(p["links"])!=1:continue
        shop,url=p["links"][0]
        u=urlsplit(url)
        if u.scheme=="https" and domains.get(u.netloc)==shop and not u.query and not u.fragment:
            result[url]=(shop,p["id"]) if url not in result else None
    return result

def match(item,num,shop,index,now):
    if str(item["advertiser_id"])!=num:raise ValueError("Unexpected merchant")
    product=index.get(item["link"])
    if not product or product[0]!=shop:return None
    price=str(item.get("price_vat"))
    if item.get("price_discounted") or not re.fullmatch(r"\d{1,8}(?:\.\d{1,2})?",price) or float(price)<=0:return None
    try: stamp=datetime.strptime(item["last_update"],"%Y-%m-%d %H:%M:%S").replace(tzinfo=clock)
    except (ValueError,TypeError,KeyError):return None
    if not 0<=(now-stamp).total_seconds()<86400:return None
    return dict(id=product[1],url=item["link"],shop=shop,price=float(price),checked=stamp.isoformat())

def main():
    index=candidates(json.loads(Path("out/vitrina.json").read_text()))
    listings=api("affiliate-advertisers",page=1)
    if not isinstance(listings,dict) or not listings:raise ValueError("Missing merchant list")
    result={}; scanned=0
    for num,entry in listings.items():
        host=urlsplit(entry.get("url") or "").hostname
        shop=domains.get(host) or domains.get("www."+str(host))
        if not shop or str(entry["id"])!=num:continue
        page=1
        while True:
            batch=api("affiliate-products",page=page,**{"filters[advertiser]":num})
            if batch is None:
                print(shop,"feed unavailable",flush=True)
                break
            if int(batch["current_page"])!=page or int(batch["total_pages"])>1000:raise ValueError("Review pagination")
            for item in batch["products"]:
                hit=match(item,num,shop,index,datetime.now(timezone.utc))
                if hit:
                    key=hit["id"]
                    result[key]=hit if key not in result or result[key]==hit else None
            scanned+=1
            if page>=int(batch["total_pages"]):
                print(shop,page,"pages",flush=True)
                break
            page+=1
    if not scanned:raise RuntimeError("No accessible feed")
    checked=[r for r in result.values() if r]
    print("Current exact price matches",len(checked))
    Path("out/checks.json").write_text(json.dumps(checked,separators=(",",":")))

if __name__=="__main__":main()
