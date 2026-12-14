# Vishnu Menon portfolio

My personal site: projects with live demos, skills, certificates and contact. Built with React 19, React Router and Vite, with plain CSS.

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

To add a project, add an entry to `projects.js` with a new `slug`. It gets a home card, a hero trace, a skills-map button and its own page at `/projects/<slug>`. Set `demo: null` if it has no demo.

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
