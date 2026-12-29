# Automatizare top-edu.ro — loturi auditate (2026-12-29)

Site independent, date statice JSON, fără bază de date. Publicarea = commit pe
`main` (deploy automat). Regulile de mai jos sunt impuse de
`scripts/import-proposals.py`, nu doar convenite.

## Schema aditivă
- `src/data/school-extensions.json` — per cod SIIIR (text, 10 cifre, zerouri
  păstrate): `officialWebsite`, `relation` (PJ + structuri arondate cu
  slug pentru link intern; codul structurii rămâne `null` până e confirmat
  în ediția oficială), `offers`, `indicators` (valoare + unitate + an școlar
  + metodologie + sursă + data importului), `identityHistory`
  (comasări/redenuniri/schimbări de cod/redirecturi), `media` (autor, licență,
  credit complet, `rightsConfirmed`), `verifiedFields` (proveniență per câmp),
  `updatedAt` (folosit ca `lastModified` în sitemap).
- Tipurile sunt în `src/lib/school-extensions.ts`, inclusiv `FieldProposal`
  (lot, câmp, valoare, surse, dată, stare, motiv, istoric) și regula de
  comparație a indicatorilor: doar aceeași metodologie + aceeași perioadă.
- Fișierele existente (`schools.json` etc.) și URL-urile nu se modifică.

## Fluxul unui lot
1. Cercetare în staging (CSV cu formatul existent), coroborare rețea școlară
   ediția anului verificat + inspectorat/site-ul școlii.
2. `python3 scripts/import-proposals.py --csv lot.csv --structures-json structuri.json --dry-run`
3. Rulare reală: backup cu SHA-256 înainte de scriere, scriere atomică,
   restaurare la eșec. Doar `VERIFICAT` cu sursă se publică;
   `CANDIDAT`/`CONFLICT`/`NECONFIRMAT` rămân în `proposals-staging.json`
   (local, nepublicat) până la aprobare. O valoare verificată care diferă de
   cea publicată devine conflict, nu suprascriere tăcută.
4. Fotografii: niciodată prin importator. Se publică doar clădiri
   reutilizabile, fără elevi identificabili, cu licență confirmată la sursă
   și credit complet cu link; fără drepturi clare = fără fotografie.
5. Commit pe `main`, apoi verificare live:
   `--verify-urls urls.txt` (URL + text așteptat, HTTP 200 + date afișate).
6. Jurnal de publicare per lot (local/Drive), cu conflictele reținute.

Idempotență: reluarea aceluiași lot nu schimbă nimic și nu dublează rânduri
(deduplicare după cod SIIIR + câmp + valoare).

## Indexare
Canonical per fișă (existent), sitemap cu `lastModified` din `updatedAt`
pentru fișele actualizate, linkuri interne PJ → structuri. Search Console nu
este conectat: indexarea nu se poate verifica de aici și nu se raportează
cifre inventate.

## Cache
Fișele `/scoli/*` sunt date statice la build: `Cache-Control` lung cu
stale-while-revalidate (next.config.ts). Imaginile externe rămân prin
optimizatorul Next; trecerea lor pe `unoptimized` se decide după măsurarea
consumului, nu preventiv.
