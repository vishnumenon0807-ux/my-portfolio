# Vishnu Menon portfolio

My personal site: eleven projects with demos, diagrams and build notes, plus skills, certificates and contact, inside a 3D world you fly through. Built with React 19, React Router, three.js and Vite, with plain CSS.

## Run it

You need Node.js 20 or newer.

```bash
npm install
npm run dev      # local dev server at http://localhost:5173
npm test         # unit tests for the SQL guardrail rules and number parsing
npm run build    # production build in dist/
npm run preview  # serve the production build locally
```

## Change the content

All the text lives in `src/data/`, so most updates never touch a component.

| File | What it holds |
| --- | --- |
| `profile.js` | name, intro line, email, links, resume file, education |
| `projects.js` | every project: title, metric, stack, resume bullets, repo link, which demo it shows, card width on the home grid |
| `skills.js` | skill groups (names must match the `skills` lists in `projects.js`) |
| `certificates.js` | the featured certificate and the other certificate tiles |

To add a project, add an entry to `projects.js` with a new `slug`. It gets a home card, a skills-map button, terminal commands and its own page at `/projects/<slug>`. The first six also get a trace in the hero. Set `demo: null` if it has no demo, and its page shows the `built.flow` diagram there instead. Keep the `span` values adding up to 12 per row (a test checks this).

Its flat drawing for 2D mode is in `src/components/ProjectArt.jsx`. Its 3D object comes from `src/world/objects.js`: add a builder under the same slug, or it gets a plain default shape.

## Terminal

Click the `whoami` line in the hero or press the backtick key. Commands live in `src/lib/terminal.js`.

## Link preview

LinkedIn and WhatsApp show `public/og.jpg`. They need the full address of the site, so if it moves, change `VITE_SITE_URL` in `.env`.

To replace the resume, overwrite `public/Vishnu_Menon_Resume.pdf`. To hide the download button, remove the `resume` line from `profile.js`.

## Structure

```
src/
  data/         content (see above)
  components/   Layout (nav, scroll handling, progress bar), Hero, TraceMonitor,
                ProjectGrid, Skills, Certificates, Contact, motion helpers
  demos/        one component per project demo, plus demos.css
  pages/        Home, ProjectPage, NotFound
  hooks/        useReducedMotion, useInView, useSize
  lib/          guardrail rules and number parsing (pure functions, tested)
  styles/       global.css: colours, type, grid, tiles, buttons, keyframes
```

Colours are CSS variables at the top of `src/styles/global.css`, with a light and a dark value each. Each project, skill group and certificate tile picks one of them with its `color` field in `src/data/`. All animation turns off for visitors who have reduced motion set in their system.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repo. Name it `vishnumenon0807-ux.github.io` to get the site at `https://vishnumenon0807-ux.github.io`, or use any other name to get `https://vishnumenon0807-ux.github.io/<repo-name>/`.
2. In the repo, open Settings, then Pages, and set Source to "GitHub Actions".
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` runs the tests, builds with the right base path and publishes.

The build copies `index.html` to `404.html`, so refreshing on a project page works on Pages.

Other hosts (Netlify, Vercel, Cloudflare Pages) work too: build command `npm run build`, output folder `dist`, and set up a rewrite of all paths to `/index.html`.

## 3D and 2D

The header has a 3D / 2D switch for slower laptops. In 2D the three.js file is never downloaded and tilt, parallax and blur are off; the content is the same. The site offers 2D by itself when the 3D runs under 24 frames a second, and uses it without asking when the browser has no WebGL. The choice is saved in the visitor's browser. The code is in `src/hooks/view.js` and `src/components/ViewSwitch.jsx`.

## Button sounds

Buttons and links ring when you press them. The speaker button in the header mutes it. To change the notes or volume, or to start silent, edit the top of `src/lib/sound.js`.

## Torn paper page change

Pressing a link to a project copies the page onto a sheet, rips it in two and shows the project page underneath. It is in `src/lib/tear.js`; change `TIME` there for a faster or slower rip. It is skipped for visitors who turn motion off.
