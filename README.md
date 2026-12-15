# Kodiak Island Family Dentistry: Website Redesign Prototype

A static, 5-page redesign of kodiakislandfamilydentistry.com. All text and media come from the live site. The colour palette (deep Kodiak teal and glacier aqua) is taken from the practice's logo.

## Folder structure

```
kodiak-island-family-dentistry/
├── index.html      Home
├── about.html      About: services, mission, pediatric approach, insurance & payment, FAQ, careers
├── services.html   Pediatric (babies–8, 8–17), brushing/flossing tips, orthodontics, Invisalign®, emergency
├── team.html       4 doctors and 6 team members, with photos and full bios
├── contact.html    Appointment form, new-patient PDF forms, hours, map
├── src/
│   ├── input.css   Tailwind directives + custom animations (edit this)
│   └── output.css  compiled CSS used by every page (generated, don't edit)
├── js/main.js      one shared script for all pages
├── images/         all photos, logos and icons, downloaded from the live site
├── tailwind.config.js
└── package.json
```

## Build the CSS

Tailwind v4 is used. Colours, fonts and content paths still live in `tailwind.config.js`, which `src/input.css` loads with `@config`.

```bash
npm install
npx @tailwindcss/cli -i ./src/input.css -o ./src/output.css --watch   # or: npm run watch
npm run build                                                         # one minified build
```

Rebuild after editing any HTML, JS or `src/input.css`. Never edit `src/output.css` by hand.

## Animations

| Effect | Where | How it works |
|---|---|---|
| Page curtain | every page | Logo curtain lifts on load and drops before moving to another page (`#curtain`) |
| Word-by-word headline | every hero | `.w` spans slide up in turn |
| Scroll reveals | everywhere | `.rv`, `.rv-l`, `.rv-r`, `.rv-s`, `.mask`, `.wipe` |
| Words light up while scrolling | Home intro, About | `.hl-text` |
| Stacking service cards | Home | `.stack-card` (sticky, shrinks as the next card arrives) |
| Horizontal office gallery | Home | `.hs` / `.hs-track`, scroll-driven (swipe on mobile) |
| Auto-rotating tabs with image cross-fade | Services | `[data-tabs]` |
| Timeline that fills as you scroll | Services brushing tips | `.tl` / `.tl-fill` |
| Braces colour picker | Services | `.swatch` / `.band` |
| Counters, parallax, magnetic buttons, tilt cards, custom cursor, marquees, spinning badge, back-to-top progress ring | various | `js/main.js` |
| "Open now / Closed now" badge | header chips, footer, contact | Uses Alaska time (America/Anchorage) |

Everything respects `prefers-reduced-motion`.

## Appointment form (contact.html)

- The steps are reason, doctor, day & date, time, and details.
- Mon–Fri are open, Saturday is "Appointment Only" and Sunday is closed.
- **It is a demo and sends nothing.** Before launch, connect it to the office's Weave request-appointment link (already linked under the button) or to a form endpoint.

## Content notes to check with the office

- Blog cards on the home page link to the four articles on the live site.
- New-patient PDF forms link to the files on the live site's CDN.
- A few typos from the live site were corrected:
  - "Thier" → "Their"
  - "untill" → "until"
  - "spend my time extra time" → "spend my extra time"
  - The team intro now reads "because of our amazing team", where the live site has "…it is today without our amazing team".
- Kathie's bio on the live site mentions "BridgeView Dental". That sentence was left out, so confirm it with the office.
- Hannah has no bio on the live site, so her card shows only her name and role.
- The live site says images are protected by copyright. They are used here only as a prototype for the practice.
