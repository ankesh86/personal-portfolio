# Ankesh Kumar · Power Systems Portfolio

**Live site → [ankesh86.github.io/personal-portfolio](https://ankesh86.github.io/personal-portfolio/)**

[![Ankesh Kumar, Power Systems Analyst](assets/images/og-image.jpg)](https://ankesh86.github.io/personal-portfolio/)

I'm a power systems analyst working on U.S. grid infrastructure, interconnection and data engineering. This site collects interactive tools, research and monthly analysis I've built around how the grid is planned, modeled and connected.

## Featured projects

| Project | What it does |
|---------|--------------|
| [**U.S. Electricity Market Regions**](https://ankesh86.github.io/personal-portfolio/EnergyMarket/) | Interactive map of ISO/RTO footprints, bilateral markets and major import and export ties across the U.S. |
| [**Steady-State Modeling Atlas**](https://ankesh86.github.io/personal-portfolio/TransmissionPlanning/) | NERC MOD-032 modeling rules by region (ERAG MMWG, ERCOT, WECC) and equipment, with a tool to test a project date against planning cases. |
| [**Grid & Interconnection News Outlook**](https://ankesh86.github.io/personal-portfolio/outlooks.html) | Monthly briefs on queue reforms, transmission projects and large-load growth, drawn from an AI-assisted review of 1,000+ articles a month. |
| [**The Electric Grid**](https://ankesh86.github.io/personal-portfolio/grid/) | A 90-second interactive 3D film that follows power from generators to a data center. A DC power-flow model shows flows shifting when a transmission line trips. |

**In development:** an Interconnection Queue Tracker comparing queue milestones, study procedures and network upgrades across markets.

**Research:** substation detection from aerial imagery (YOLO segmentation, GeoJSON output), cross-regional interconnection intelligence, and IEEE 118-bus observability using integer linear programming.

## Explore the site

- [Projects](https://ankesh86.github.io/personal-portfolio/projects.html)
- [Skills](https://ankesh86.github.io/personal-portfolio/skills.html), each linked to the work where it was used
- [Career](https://ankesh86.github.io/personal-portfolio/career.html)
- [Publications](https://ankesh86.github.io/personal-portfolio/publications.html)
- [Résumé](https://ankesh86.github.io/personal-portfolio/resume.html)
- [Contact](https://ankesh86.github.io/personal-portfolio/contact.html)

## Contact

- Email: [ak.email86@gmail.com](mailto:ak.email86@gmail.com)
- LinkedIn: [linkedin.com/in/ankeshkumar88](https://www.linkedin.com/in/ankeshkumar88)
- ResearchGate: [researchgate.net/profile/Ankesh-Kumar-7](https://www.researchgate.net/profile/Ankesh-Kumar-7)

---

## How it's built

The site is plain HTML, CSS and JavaScript with no framework or build step. The 3D grid film uses WebGL ([three.js](https://threejs.org/)) and falls back to a pre-rendered video on browsers without WebGL 2. The market map uses Datamaps and topojson-client. Fonts, libraries and media are all bundled, so the site also works offline. It's hosted on GitHub Pages.

### Run locally

```bash
git clone https://github.com/ankesh86/personal-portfolio.git
cd personal-portfolio
python -m http.server 8080
```

Then open http://localhost:8080/. You can also open `index.html` directly in a browser.

### Repository layout

```
├── index.html, projects.html, skills.html, career.html,
│   publications.html, resume.html, contact.html, outlooks.html
├── EnergyMarket/          U.S. electricity market regions map
├── TransmissionPlanning/  Steady-state modeling atlas
├── grid/                  Interactive grid film (see GRID.md)
├── NewsAuditOutlook/      Monthly outlook PDFs
├── Resume/                Résumé PDF
├── assets/                CSS, JavaScript, fonts, images, video, vendor libraries
├── tools/                 Development checks and render/export scripts
└── sitemap.xml, robots.txt, .nojekyll
```

### Checks

```bash
python tools/check.py   # every local link and file reference resolves
node tools/verify.js    # power-flow model and animation checks for the grid film
```

## Notes

The market map and modeling atlas are dated reference material, not live data feeds.

## License

© 2026 Ankesh Kumar. All rights reserved for the site's content, writing, reports and design. Third-party libraries and fonts in `assets/` are used under their own licenses (MIT, ISC and SIL OFL), which are included alongside them.
