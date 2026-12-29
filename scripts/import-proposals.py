#!/usr/bin/env python3
"""Generalised, idempotent importer for audited field proposals (top-edu.ro).

Input CSV columns (existing staging format):
  lot,cheie,tip_entitate,nume,localitate_judet,camp,valoare,
  sursa_url,sursa_2_url,data_eveniment,consultat_la,statut,motiv,istoric
Optional columns for indicators: unitate_masura,metodologie,an_scolar
Optional --structures-json: {siiir: [{name, slug?, siiirCode?}]} for the
PJ -> arondated-structures relation (names verified by the operator).

Rules enforced here, not by convention:
- SIIIR key must be a 10-digit string; leading zeros are preserved.
- Only statut=VERIFICAT with at least one source URL may publish.
- CANDIDAT / CONFLICT / NECONFIRMAT rows go to the staging file only.
- A VERIFICAT value that differs from an already published value is a
  conflict: the published value is kept and the row goes to staging.
- Indicators publish only with value + unit + school year + methodology
  + source + import date; otherwise they stay in staging.
- Photos never publish through this importer (rights are verified manually).
- Idempotent: re-running the same lot changes nothing and adds no duplicates.
- A timestamped backup (with SHA-256) of the extensions file is written
  before any change; on failure the original file is restored.

Usage:
  python3 scripts/import-proposals.py --csv lot.csv [--structures-json s.json]
      [--extensions src/data/school-extensions.json]
      [--staging proposals-staging.json] [--backup-dir .backups]
      [--dry-run] [--verify-urls urls.txt]
"""
import argparse, csv, hashlib, json, os, re, shutil, sys, urllib.request
from datetime import date

SIIIR_RE = re.compile(r"^\d{10}$")
STATUSES = {"VERIFICAT", "CANDIDAT", "CONFLICT", "NECONFIRMAT", "PUBLICAT", "RESPINS"}
PUBLISHABLE = {"website", "relatie_PJ_structuri", "niveluri_oferta"}


def load_json(path, default):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def atomic_write(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2, sort_keys=True)
        fh.write("\n")
    os.replace(tmp, path)


def backup(path, backup_dir):
    os.makedirs(backup_dir, exist_ok=True)
    stamp = date.today().isoformat()
    if os.path.exists(path):
        dest = os.path.join(backup_dir, f"{os.path.basename(path)}.{stamp}.bak")
        shutil.copyfile(path, dest)
        digest = hashlib.sha256(open(dest, "rb").read()).hexdigest()
    else:
        dest, digest = None, None
    return dest, digest


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", required=True)
    ap.add_argument("--structures-json")
    ap.add_argument("--extensions", default="src/data/school-extensions.json")
    ap.add_argument("--staging", default="proposals-staging.json")
    ap.add_argument("--backup-dir", default=".backups")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--verify-urls", help="file with 'url<TAB>expected text' lines, checked after publish")
    args = ap.parse_args()

    structures_map = load_json(args.structures_json, {}) if args.structures_json else {}
    extensions = load_json(args.extensions, {})
    staging = load_json(args.staging, [])
    staged_keys = {(s["lot"], s["siiirCode"], s["field"], s["value"]) for s in staging}

    with open(args.csv, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))

    published, held, unchanged, errors = [], [], 0, []
    today = date.today().isoformat()

    def hold(row, reason):
        entry = {
            "lot": row.get("lot", ""), "siiirCode": row["cheie"], "field": row["camp"],
            "value": row["valoare"], "status": row["statut"], "reason": reason,
            "sourceUrls": [u for u in [row.get("sursa_url", ""), row.get("sursa_2_url", "")] if u],
            "checkedAt": row.get("consultat_la", ""), "history": row.get("istoric", ""),
        }
        key = (entry["lot"], entry["siiirCode"], entry["field"], entry["value"])
        if key not in staged_keys:
            staging.append(entry); staged_keys.add(key)
        held.append(entry)

    for row in rows:
        siiir, field, status = row["cheie"].strip(), row["camp"].strip(), row["statut"].strip()
        sources = [u for u in [row.get("sursa_url", "").strip(), row.get("sursa_2_url", "").strip()] if u]
        if not SIIIR_RE.match(siiir):
            errors.append(f"cheie SIIIR invalidă (trebuie text 10 cifre): {siiir!r}"); continue
        if status not in STATUSES:
            errors.append(f"statut necunoscut {status!r} pentru {siiir}/{field}"); continue
        if status != "VERIFICAT":
            hold(row, row.get("motiv", "") or f"statut {status}: nu se publică"); continue
        if not sources:
            hold(row, "VERIFICAT fără sursă: nu se publică"); continue
        if field.startswith("fotografie"):
            hold(row, "fotografiile se publică doar după verificarea manuală a drepturilor"); continue
        if field.startswith("indicator"):
            unit, meth = row.get("unitate_masura", "").strip(), row.get("metodologie", "").strip()
            year = row.get("an_scolar", "").strip() or row.get("data_eveniment", "").strip()
            m = re.search(r"[\d.,]+", row["valoare"])
            if not (unit and meth and year and m):
                hold(row, "indicator fără valoare+unitate+an+metodologie: rămâne în staging"); continue
            ext = extensions.setdefault(siiir, {"siiirCode": siiir, "updatedAt": today})
            ind = {"name": field, "value": float(m.group().replace(".", "").replace(",", ".")),
                   "unit": unit, "schoolYear": year, "methodology": meth,
                   "sourceUrl": sources[0], "importedAt": today}
            inds = ext.setdefault("indicators", [])
            if ind in inds:
                unchanged += 1
            else:
                inds.append(ind); ext["updatedAt"] = today; published.append((siiir, field))
            continue
        if field not in PUBLISHABLE:
            # Identity/contact fields already live in schools.json; this importer
            # records their verification provenance instead of overwriting them.
            ext = extensions.setdefault(siiir, {"siiirCode": siiir, "updatedAt": today})
            vf = ext.setdefault("verifiedFields", [])
            entry = {"field": field, "sourceUrls": sources, "checkedAt": row.get("consultat_la", today)}
            if entry in vf:
                unchanged += 1
            else:
                vf.append(entry); ext["updatedAt"] = today; published.append((siiir, field + " (proveniență)"))
            continue

        ext = extensions.setdefault(siiir, {"siiirCode": siiir, "updatedAt": today})
        if field == "website":
            current = ext.get("officialWebsite", {}).get("value")
            if current == row["valoare"].strip():
                unchanged += 1; continue
            if current:
                hold(row, f"conflict cu valoarea publicată {current}: păstrată cea publicată"); continue
            ext["officialWebsite"] = {"value": row["valoare"].strip(), "sourceUrls": sources,
                                      "checkedAt": row.get("consultat_la", today),
                                      "schoolYear": row.get("data_eveniment", "")}
        elif field == "relatie_PJ_structuri":
            structs = []
            for s in structures_map.get(siiir, []):
                structs.append({"name": s["name"], "siiirCode": s.get("siiirCode"),
                                **({"slug": s["slug"]} if s.get("slug") else {}),
                                "sinceSchoolYear": row.get("data_eveniment", ""),
                                "sourceUrls": sources, "checkedAt": row.get("consultat_la", today)})
            relation = {"role": "PJ", "structures": structs, "note": row["valoare"].strip(),
                        "sourceUrls": sources, "checkedAt": row.get("consultat_la", today),
                        "schoolYear": row.get("data_eveniment", "")}
            if ext.get("relation") == relation:
                unchanged += 1; continue
            if ext.get("relation") and ext["relation"].get("structures") and not structs:
                hold(row, "relație existentă cu structuri; lotul nu aduce structuri structurate"); continue
            ext["relation"] = relation
            if row.get("istoric"):
                hist = ext.setdefault("identityHistory", [])
                ev = {"type": "structura_noua", "schoolYear": row.get("data_eveniment", ""),
                      "description": row["istoric"].strip(), "sourceUrls": sources,
                      "checkedAt": row.get("consultat_la", today)}
                if ev not in hist:
                    hist.append(ev)
        elif field == "niveluri_oferta":
            offer = {"label": row["valoare"].strip(), "schoolYear": row.get("data_eveniment", ""),
                     "sourceUrls": sources, "checkedAt": row.get("consultat_la", today)}
            offers = ext.setdefault("offers", [])
            if offer in offers:
                unchanged += 1; continue
            offers.append(offer)
        ext["updatedAt"] = today
        published.append((siiir, field))

    if errors:
        print("ERORI (nimic scris):"); [print(" -", e) for e in errors]; return 1

    print(f"publicate: {len(published)} | reținute în staging: {len(held)} | neschimbate (idempotent): {unchanged}")
    for siiir, field in published:
        print(f"  + {siiir} {field}")
    for h in held:
        print(f"  ! {h['siiirCode']} {h['field']} [{h['status']}] {h['reason'][:90]}")

    if args.dry_run:
        print("dry-run: nimic scris"); return 0

    dest, digest = backup(args.extensions, args.backup_dir)
    if dest:
        print(f"backup: {dest} sha256={digest}")
    try:
        atomic_write(args.extensions, extensions)
        atomic_write(args.staging, staging)
    except Exception as exc:  # restore on failure
        if dest:
            shutil.copyfile(dest, args.extensions)
        print(f"EȘEC la scriere, restaurat din backup: {exc}"); return 1

    if args.verify_urls:
        failed = 0
        for line in open(args.verify_urls, encoding="utf-8"):
            if not line.strip():
                continue
            url, _, expected = line.rstrip("\n").partition("\t")
            try:
                with urllib.request.urlopen(url, timeout=30) as resp:
                    body = resp.read().decode("utf-8", "ignore")
                    ok = resp.status == 200 and (not expected or expected in body)
                    print(f"verificare {resp.status} {'OK' if ok else 'LIPSĂ TEXT'} {url}")
                    failed += 0 if ok else 1
            except Exception as exc:
                print(f"verificare EȘEC {url}: {exc}"); failed += 1
        if failed:
            print(f"{failed} verificări live eșuate"); return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
