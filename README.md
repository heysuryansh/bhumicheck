# BhūmiCheck

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.png"><img src="docs/banner.png" alt="BhūmiCheck"></picture>

### [Try it now →](https://heysuryansh.github.io/bhumicheck/)

Opens in your browser. Nothing to install, no sign-up.

**A free tool for anyone buying, renting or verifying a home or plot in India.** Search a place, or tap the map, to see its risks, air and what is nearby, and to find the planning office and RERA portal for it. Then look up the builder, work out the full cost, and use the checklists for the papers, the site visit, the builder's agreement and your rights after booking. Everything can be saved as a PDF.

You can send a place to family on WhatsApp, compare up to three places side by side, and read it in Hindi. It first asks why you are checking (buying, renting, verifying or just exploring) and shows only the sections that fit. Tenants get their own checklist for the owner, the deposit, the agreement and moving in.

## Design decisions

- **Official and open data only.** No login, no keys, no paid sources.
- **Warn, never reassure.** The report flags what the data supports: low ground, a dip in the land, the sea nearby, heavy rain. It never says a place is safe.
- **Say what is missing.** Zoning and RERA have no public data source for a single plot, so the report sends you to the right office or portal.
- **One slow source never blocks the report.** Each part loads on its own, and a failed one can be tried again.
- **Ticks belong to a place.** Each place you check keeps its own checklist, in your browser on this device only.
- **An area is not a plot.** Searching an area, a road or a PIN code gives a rough pin, and the report says so until you tap the exact spot. A match that is not clearly the place you typed is never opened without asking.
- **Air uses India's scale.** The index follows the [pollution board's table](https://airquality.cpcb.gov.in/ccr_docs/About_AQI.pdf), from the last 24 hours of model data.
- **The picture is drawn from the data.** The lake reaches the plot only when there is a low-ground, dip or heavy-rain warning. With no warning it says so in words and never says "safe".
- **A shared link holds only the spot.** It looks like `#at=23.21190,77.43400`, with `&rough=1` for an area. The part after `#` is not sent to a server, and ticks and costs are not in it.

## Stack
React 19 · Vite · Leaflet · Three.js (start page picture) · jsPDF + autotable. No backend, no API keys, no tracking — every request goes browser → public endpoint.

**What leaves your browser:** the coordinates you mark or search, or your location if you press "Use my location", go directly to the public services listed below (OpenStreetMap, Open-Meteo, Overpass, ISRO Bhuvan, Mapwarper), and fonts load from Google Fonts, so those services see your IP address. BhūmiCheck itself stores nothing on a server; checklist ticks stay in your browser.

## Data sources (all free, key-less, verified Jul 2026)
| Layer | Source |
|---|---|
| Place / reverse geocode | OpenStreetMap Nominatim (zoom 18) |
| Weather · AQI | Open-Meteo + CAMS (CC-BY-NC 4.0) |
| Land height, dips, distance to the sea | Open-Meteo elevation, at 37 points within 2 km |
| Amenities ≤2.5 km | Overpass API, with Nominatim as the fallback when Overpass is busy |
| Forest and built-up land | ISRO Bhuvan WMS `basemap:*_LULC`, drawn on the map in 31 states and UTs |
| Master-plan sheets (overlay) | Mapwarper community tiles — Bengaluru RMP 2015, Goa RP, Gurgaon MP, Nashik DP |
| Master-plan rasters (27 cities) | V. Phadke's open [Master Plan Viewer](https://datsvarun.github.io/master-plan-viewer/) (link-out) |
| Stamp duty and registration | 12 states, checked on 25 December 2026. Sources and open questions are in `src/data/costs.js`. Elsewhere the buyer types the rate |
| Builder checks | Links to NCLT, eCourts and e-Jagriti. They need a captcha, so the buyer searches |
| RERA | 26 state/UT portals covering 30 of 36 states and UTs, compared with the [housing ministry's list](https://rera.mohua.gov.in/real-estate-regulatory-authorities-of-states-uts.html) in Dec 2026 (no API exists — link-out) |

## Run
```bash
npm install
npm run dev        # local
npm run build      # dist/ → deploy anywhere static (Vercel/Netlify/Pages)
npm run check:hindi  # lists English text that has no Hindi yet
```

## Limits and licences
- **The Hindi is a draft.** Someone who knows property terms in Hindi should check `src/data/hi.js`, the legal items most of all. The PDF stays in English because jsPDF does not draw Hindi letters correctly.
- Stamp duty and tax rules change often. Recheck `src/data/costs.js` and the tax items in `src/data/checklists.js` at least once a year.
- The builder, cost and after-booking sections follow ideas from [PropOps](https://github.com/himanshudongre/propops) (MIT). The text and code are our own.
- Open-Meteo is **CC-BY-NC** — fine for this free tool; self-host their stack for commercial use.
- Nominatim/Overpass are public shared services (≤1 req/s etiquette). Heavy traffic → self-host.
- Master-plan overlays are **community-georeferenced** government sheets; positional error of tens of metres is possible. Always confirm the zone of your exact survey number on the authority's notified plan.
- The ISRO layer shows how land was used when surveyed, not the legal zone.
- Nothing here is legal, financial or title advice.

## Credits
The ideas for the site visit checklist and the agreement red flags came from [PropOps](https://github.com/himanshudongre/propops), an open-source toolkit for home buyers. The items here are written for BhūmiCheck.

## License
MIT (code). Data remains under its respective source licenses.
