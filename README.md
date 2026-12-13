# personal-portfolio

Live site: https://ankesh86.github.io/personal-portfolio/

Personal portfolio of **Ankesh Kumar**, a power systems analyst working on U.S. grid infrastructure, interconnection and data engineering.

It is a static website: plain HTML, CSS and JavaScript with no build step, framework, login or API key. All fonts, libraries, images and video are bundled locally, so the site runs offline (external links and email need a connection).

## Featured projects

| # | Project | What it is | Location |
|---|---------|------------|----------|
| F-01 | **U.S. Electricity Market Regions** | Interactive SVG map comparing ISO/RTO footprints, bilateral markets and major import/export ties, with layer and export controls. | [EnergyMarket/](EnergyMarket/) |
| F-02 | **Steady-State Modeling Atlas** | 3D atlas of NERC MOD-032 modeling rules by region (MMWG, ERCOT, WECC) and equipment. Tests a project date against planning cases. | [TransmissionPlanning/](TransmissionPlanning/) |
| F-03 | **Grid Interconnection News Outlook** | Monthly briefs on queue reforms, transmission projects and large loads, produced from an AI-assisted news review (Nov 2026: 1,019 articles reviewed, 132 scored). | [outlooks.html](outlooks.html), [NewsAuditOutlook/](NewsAuditOutlook/) |
| F-04 | **The Electric Grid** | 90-second interactive WebGL film that follows power from generators to a data center, with a DC power-flow model showing flows change when a transmission line trips. | [grid/](grid/) — see [GRID.md](GRID.md) |

**In development:** Interconnection Queue Tracker, a cross-market comparison of queue milestones, study procedures and network upgrades.

**Research summaries** (on the Projects page):
- Substation detection from aerial imagery: YOLO segmentation trained on OpenStreetMap polygons, with analyst review and GIS-ready GeoJSON output.
- U.S. grid and interconnection intelligence: comparing interconnection rules, queue milestones, constraints and planning-model assumptions across regions.
- IEEE 118-bus observability: measurement placement with MATLAB and integer linear programming, plus reactive compensation and subsynchronous resonance work.

## Pages

| File | Content |
|------|---------|
| `index.html` | Home: animated grid background, résumé link, story player |
| `projects.html` | Featured projects and research summaries |
| `skills.html` | Skills linked to related projects and career entries |
| `career.html` | Employment history |
| `publications.html` | Five publications, with DOI links |
| `resume.html` | Education, PDF preview, open and download controls |
| `contact.html` | Email, LinkedIn and ResearchGate |
| `outlooks.html` | October and November 2026 news outlooks |
| `grid/index.html` | Interactive grid film (story and ambient modes) |

## Run locally

Open `index.html` in Chrome or Edge, or serve the folder over HTTP:

```powershell
py -m http.server 8080 --bind 127.0.0.1
```

Then visit http://127.0.0.1:8080/.

The grid film opens a mode directly with `grid/index.html?mode=story` or `?mode=ambient` (the homepage accepts the same parameters). Browsers without WebGL 2 fall back to the bundled MP4.

## Project structure

```
├── *.html                 Root pages
├── assets/
│   ├── css/               portfolio.css (layout, colors), theme.css, atlas/market/grid styles
│   ├── js/                portfolio.js (Ctrl/Cmd+K quick nav), bookmarks.js, skills.js,
│   │                      atlas.js + atlas-data.js + atlas-tables.js, market.js
│   ├── fonts/             DM Sans, DM Mono, Inter, Lora, Manrope, Space Grotesk (OFL)
│   ├── images/ video/     Posters, icons, og-image.jpg (1200×630 share image), homepage loop
│   └── vendor/            three.js, Datamaps, topojson-client (with licenses)
├── grid/                  WebGL film: src/ (app, director, model, render, world), MP4 fallbacks
├── EnergyMarket/          Market region map (index.html)
├── TransmissionPlanning/  Steady-state modeling atlas (index.html)
├── NewsAuditOutlook/      Monthly outlook PDFs
├── Resume/                Résumé PDF
├── tools/                 Development only: checks, render and export scripts
├── sitemap.xml, robots.txt
└── .nojekyll              Tells GitHub Pages to serve files as-is
```

## Editing

- Edit pages directly; the shared header is repeated in each root page.
- Text width and animation position: `.copy`, `.lede` and `.scene` in `assets/css/portfolio.css`.
- Skill-to-project links: `assets/js/skills.js`.
- Atlas data: `assets/js/atlas-data.js` (map geometry lives inside the map's HTML).
- Grid film timing, camera, text and colors: `grid/src/director.js` — details in [GRID.md](GRID.md).

## Checks

```powershell
py tools/check.py      # verifies local file references
node tools/verify.js   # checks the power model and animation in both modes
```

## Deploy

The site is published with GitHub Pages from the `main` branch root. `.nojekyll` makes Pages serve files as they are. File names are case-sensitive on Pages, so keep link case identical to the file names.

Each page's `<head>` carries a unique title and description, a canonical URL, and Open Graph/Twitter tags that use `assets/images/og-image.jpg` for link previews. `index.html` also has JSON-LD `Person` data. After changing a page's URL, update its canonical, `og:url` and `sitemap.xml` entry.

To host elsewhere, upload everything except `tools/` to one document root, on a static host that serves MP4 with byte-range requests.

## Notes

The market map and modeling atlas are dated reference material, not live feeds. Third-party libraries and fonts are distributed under the licenses included in `assets/`.

© 2026 Ankesh Kumar
