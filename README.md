# BhūmiCheck

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.png"><img src="docs/banner.png" alt="BhūmiCheck: mark a point, get the dossier"></picture>

### [Try it now →](https://heysuryansh.github.io/bhumicheck/)

Opens in your browser. Nothing to install, no sign-up.

**Free, open location-insights dossier for Indian property buyers.** Mark any point in India and get a ten-section report — locality identity, environment & air, risk flags, amenities, zoning & master-plan sheets, RERA verification, interactive resident/NRI document checklists, a site visit checklist, and red flags to look for in a builder's agreement — with a print-grade PDF export.

Built on **official / open data only**, with strict epistemic honesty: every derived signal is tagged `INFERENCE`, and every layer with no free public API is tagged `VERIFIED-GAP` instead of being faked.

## Design decisions

- **Official and open data only.** No login, no keys, no paid sources.
- **Say what is inferred.** Every derived signal is tagged `INFERENCE`, so a buyer can tell a measured fact from an estimate.
- **Show the gap, do not fake it.** A layer with no free public source is tagged `VERIFIED-GAP` and left empty.
- **Link out where no source can be read.** RERA has no API, so the report sends you to the right state portal.
- **One slow source never blocks the report.** Each section loads on its own, and a failed one offers a retry.

## Stack
React 19 · Vite · Leaflet · jsPDF + autotable. No backend, no API keys, no tracking — every request goes browser → public endpoint.

**What leaves your browser:** the coordinates you mark or search go directly to the public services listed below (OpenStreetMap, Open-Meteo, Overpass, ISRO Bhuvan, Mapwarper), and fonts load from Google Fonts, so those services see your IP address. BhūmiCheck itself stores nothing on a server; checklist ticks stay in your browser.

## Data sources (all free, key-less, verified Jul 2026)
| Layer | Source |
|---|---|
| Place / reverse geocode | OpenStreetMap Nominatim (zoom 18) |
| Weather · elevation · AQI | Open-Meteo + CAMS (CC-BY-NC 4.0) |
| Amenities ≤2.5 km | Overpass API, with Nominatim as the fallback when Overpass is busy |
| Indicative LULC (Karnataka) | ISRO Bhuvan WMS `basemap:KA_LULC` |
| Urban land-use at pin | ISRO Bhuvan **NUIS 1:10k** GetFeatureInfo (NCR, UP, Punjab, Mohali, Mizoram) |
| Master-plan sheets (overlay) | Mapwarper community tiles — Bengaluru RMP 2015, Goa RP, Gurgaon MP, Nashik DP |
| Master-plan rasters (27 cities) | V. Phadke's open [Master Plan Viewer](https://datsvarun.github.io/master-plan-viewer/) (link-out) |
| RERA | 26 state/UT portals covering 30 of 36 states and UTs, compared with the [housing ministry's list](https://rera.mohua.gov.in/real-estate-regulatory-authorities-of-states-uts.html) in Dec 2026 (no API exists — link-out) |

## Run
```bash
npm install
npm run dev        # local
npm run build      # dist/ → deploy anywhere static (Vercel/Netlify/Pages)
```

## Honesty & licensing notes
- Open-Meteo is **CC-BY-NC** — fine for this free tool; self-host their stack for commercial use.
- Nominatim/Overpass are public shared services (≤1 req/s etiquette). Heavy traffic → self-host.
- Master-plan overlays are **community-georeferenced** government sheets; positional error of tens of metres is possible. Always confirm the zone of your exact survey number on the authority's notified plan.
- NUIS classes are **existing** land use as surveyed — not the proposed statutory zone.
- Nothing here is legal, financial or title advice.

## Credits
The ideas for the site visit checklist and the agreement red flags came from [PropOps](https://github.com/himanshudongre/propops), an open-source toolkit for home buyers. The items here are written for BhūmiCheck.

## License
MIT (code). Data remains under its respective source licenses.
