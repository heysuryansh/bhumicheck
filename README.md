# <img src="public/logo.svg" alt="" width="44" height="44" align="center"> BhūmiCheck

[![BhūmiCheck: check a place before you decide. Two phones show the start page, which asks why you are checking, and a list of hospitals, schools and banks near a place.](docs/bhumicheck-cover-16x9.png)](https://heysuryansh.github.io/bhumicheck/)

### [Try it now →](https://heysuryansh.github.io/bhumicheck/)

Opens in your browser. Nothing to install, no sign-up.

**A free tool for anyone buying, renting or verifying a home or plot in India.** It shows what public data says about a place, then helps you check the rest yourself.

## How it works

[![A 28-second demo on a phone: choose Buying, search for Arera Colony in Bhopal, read the summary, see what is nearby, work out the full cost, tick three documents, then compare two places.](docs/bhumicheck-demo.gif)](docs/bhumicheck-demo.mp4)

[Watch the full-size video](docs/bhumicheck-demo.mp4) (28 seconds, no sound)

1. **Say why you are checking:** buying, renting, verifying details, or just exploring.
2. **Find the place.** Search for it, tap the map, or use your location.
3. **Read the summary:** warnings, what is nearby, the air today, and your next step.
4. **Work through the checks.** Your ticks are saved on your device.
5. **Keep or share it.** Download a PDF, send it on WhatsApp, or compare up to three places.

| You are | You get |
|---|---|
| **Buying** | Risks, nearby places, air, planning office, RERA portal, builder checks, full cost, papers, site visit, the builder's agreement and your rights after booking. The sections for your stage start open |
| **Renting** | Risks, nearby places, air, the site visit, and a tenant's checklist for the owner, deposit, agreement and moving in |
| **Verifying details** | Planning office, RERA portal, builder checks, papers and risks |
| **Just exploring** | Risks, nearby places, air and the planning office |

"Show everything" opens the rest at any time. The whole site can be read in Hindi, and the PDF is in English.

![Know which papers to ask for. Two phones show the documents checklist, with the ownership papers marked "Must have", and the site visit checklist.](docs/bhumicheck-checklists-16x9.png)

![Know the full cost first. Two phones show the price form and the total: a home of 85 lakh rupees costs 95.63 lakh with stamp duty and registration.](docs/bhumicheck-cost-16x9.png)

![Compare places side by side. Two phones show the summary for Arera Colony, with buttons to download a PDF or share on WhatsApp, and a table comparing it with Kharadi.](docs/bhumicheck-compare-16x9.png)

## Design decisions

- **Official and open data only.** No login, no keys, no paid sources.
- **Warn, never reassure.** The report flags what the data supports: low ground, a dip in the land, the sea nearby, heavy rain. It never says a place is safe.
- **Say what is missing.** Zoning has no public data source for a single plot, and RERA lists can be searched here only for Karnataka and Maharashtra. For the rest, the report sends you to the right office or portal.
- **One slow source never blocks the report.** Each part loads on its own, and a failed one can be tried again.
- **Ticks belong to a place.** Each place you check keeps its own checklist, in your browser on this device only.
- **An area is not a plot.** Searching an area, a road or a PIN code gives a rough pin, and the report says so until you tap the exact spot. A match that is not clearly the place you typed is never opened without asking.
- **Air uses India's scale.** The index follows the [pollution board's table](https://airquality.cpcb.gov.in/ccr_docs/About_AQI.pdf), from the last 24 hours of model data.
- **The picture is drawn from the data.** The lake reaches the plot only when there is a low-ground, dip or heavy-rain warning. With no warning it says so in words and never says "safe".
- **A shared link holds only the spot.** It looks like `#at=23.21190,77.43400`, with `&rough=1` for an area. The part after `#` is not sent to a server, and ticks and costs are not in it.

## Stack
React 19 · Vite · Leaflet · Three.js (start page picture) · jsPDF + autotable. No backend, no API keys, no tracking — every request goes browser → public endpoint.

**What leaves your browser:** the coordinates you mark or search, or your location if you press "Use my location", go directly to the public services listed below (OpenStreetMap, Open-Meteo, Overpass, ISRO Bhuvan, Mapwarper), and fonts load from Google Fonts, so those services see your IP address. BhūmiCheck itself stores nothing on a server; checklist ticks stay in your browser.

## Data sources (all free, no keys)
| Layer | Source |
|---|---|
| Place / reverse geocode | OpenStreetMap Nominatim (zoom 18) |
| Weather and air | Open-Meteo + CAMS (CC-BY-NC 4.0). The air index is worked out here, on India's scale |
| Land height, dips, distance to the sea | Open-Meteo elevation, at 37 points within 2 km |
| Amenities ≤2.5 km | Overpass API, with Nominatim as the fallback when Overpass is busy |
| Forest and built-up land | ISRO Bhuvan WMS `basemap:*_LULC`, drawn on the map in 31 states and UTs |
| Master-plan sheets (overlay) | Mapwarper community tiles — Bengaluru RMP 2015, Goa RP, Gurgaon MP, Nashik DP |
| Master-plan rasters (27 cities) | V. Phadke's open [Master Plan Viewer](https://datsvarun.github.io/master-plan-viewer/) (link-out) |
| Stamp duty and registration | 12 states, checked on 25 December 2026. Sources and open questions are in `src/data/costs.js`. Elsewhere the buyer types the rate |
| Builder checks | Links to NCLT, eCourts and e-Jagriti. They need a captcha, so the buyer searches |
| RERA | 26 state/UT portals covering 30 of 36 states and UTs, compared with the [housing ministry's list](https://rera.mohua.gov.in/real-estate-regulatory-authorities-of-states-uts.html) in Dec 2026 (no API exists — link-out) |
| Registered projects, Karnataka | [karnataka-rera-projects](https://github.com/Vonter/karnataka-rera-projects) by Vonter (ODbL). Within 2 km, for the half that has a map point; the rest by search |
| Registered projects, Maharashtra | [MahaRERA registered projects](https://askrera.com/data/maharera-registered-projects/) by AskRera (CC BY 4.0). By PIN code, which the reader confirms, or by search |

## Run
Needs Node 20.19 or later, or 22.12 or later.

```bash
npm install
npm run dev        # local
npm run build      # dist/ → deploy anywhere static (Vercel/Netlify/Pages)
npm run check:hindi  # lists English text that has no Hindi yet
npm run update:rera  # downloads the newest lists of registered projects
```

## Limits and licences
- **The Hindi is a draft.** Someone who knows property terms in Hindi should check `src/data/hi.js`, the legal items most of all. The PDF stays in English because jsPDF does not draw Hindi letters correctly.
- **The project lists are copies** in `public/rera/`, made in December 2026. Run `npm run update:rera` and commit the result to refresh them; the page shows the date of the copy. `public/rera/karnataka.json` is under ODbL and `public/rera/maharashtra/` under CC BY 4.0, not MIT (see `public/rera/LICENCE.txt`).
- Stamp duty and tax rules change often. Recheck `src/data/costs.js` and the tax items in `src/data/checklists.js` at least once a year.
- Open-Meteo is **CC-BY-NC** — fine for this free tool; self-host their stack for commercial use.
- Nominatim/Overpass are public shared services (≤1 req/s etiquette). Heavy traffic → self-host.
- Master-plan overlays are **community-georeferenced** government sheets; positional error of tens of metres is possible. Always confirm the zone of your exact survey number on the authority's notified plan.
- The ISRO layer shows how land was used when surveyed, not the legal zone.
- Nothing here is legal, financial or title advice.

## Credits
The ideas for the site visit checklist, the agreement red flags, and the builder, cost and after-booking sections came from [PropOps](https://github.com/himanshudongre/propops) (MIT), an open-source toolkit for home buyers. The text and code here are our own.

The icons are from [Lucide](https://lucide.dev) (ISC).

To report a security problem, see [SECURITY.md](SECURITY.md).

## License
MIT (code). Data remains under its respective source licenses.
