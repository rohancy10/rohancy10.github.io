# Rohan Choudhury, portfolio

A single-page portfolio built from the August 2026 IAM résumé. Static HTML, CSS and
JavaScript with no build step, no framework and no external requests, so GitHub Pages
serves it as-is.

The design is deliberately restrained: warm off-white ground, deep navy ink, a single teal
accent, hairline rules, no gradients or glow. The audience is enterprise security leads,
Big 4 and BFSI recruiters, who read restraint and evidence as credibility. Motion exists
only where it aids comprehension.

## What is in here

```
index.html                  the whole page
assets/css/style.css        design system, layout, responsive rules
assets/js/main.js           every interaction (no dependencies)
assets/fonts/*.woff2        Inter and Source Serif 4, self-hosted
assets/img/favicon.svg      tab icon
assets/img/og-image.png     link preview card, 1200x630
assets/Rohan_Choudhury_IAM_Resume.pdf
robots.txt, sitemap.xml, .nojekyll
```

`.nojekyll` matters: without it GitHub Pages runs Jekyll, which ignores files and folders
starting with an underscore.

## Sections

1. **Hero** — availability, the value proposition with its numbers inline, target roles,
   location and relocation stance, plus a facts panel (current role, platforms, education)
2. **Impact** — the four headline outcomes, each with the work that produced it
3. **Experience** — scroll-filled timeline, expandable roles, every bullet leading with the
   result rather than the activity
4. **How I work** — six stages covering the full remit: joiner, mover, leaver, certify,
   onboarding an application, and operating the platform. Written in the first person so
   each step shows a decision rather than describing how IGA works in general, and each
   stage closes on a documented outcome. Selecting a stage settles the diagram into what
   that stage leaves behind; nothing animates on a loop
5. **Skills** — 41 filterable skills; selecting one shows what it is and, where the résumé
   supports it, which roles it was used in
6. **Education** — degree plus the research fellowships and IEEE leadership
7. **Contact**

Everything on the page traces back to a line in the résumé. Bullets are reordered so the
outcome leads, but no claim is added. The lifecycle diagram is labelled as an illustration
of documented work, not live system data.

## Running it locally

```bash
python3 -m http.server 4188 --directory ~/Claude/portfolio-site
```

Then open http://localhost:4188.

## Where it is deployed

Live at **https://rohancy10.github.io** from this repository, branch `main`, folder root.
Because the repository is named `rohancy10.github.io`, GitHub Pages publishes it
automatically; there is no workflow file and no Pages setting to maintain.

To push a change:

```bash
cd ~/Claude/portfolio-site && git add -A && git commit -m "what changed" && git push
```

Pages rebuilds on its own, usually within a minute. A hard refresh (Cmd+Shift+R) clears the
CDN cache if the old version lingers.

Authentication runs through the GitHub CLI acting as a git credential helper, so there is no
token or SSH key to rotate. `gh` lives at `~/.local/bin/gh`; if a terminal says
`command not found: gh`, that shell started before `~/.local/bin` was added to PATH, so open
a new one or call it by full path.

### Custom domain, optional

If you buy a domain later, add a file named `CNAME` containing just the domain
(`rohanchoudhury.com`, no protocol or trailing slash), point an ALIAS or four A records at
GitHub's IPs, then set the domain under Settings → Pages and tick **Enforce HTTPS**. The
canonical link, Open Graph tags and sitemap would need the new domain too:

```bash
cd ~/Claude/portfolio-site && grep -rl "rohancy10.github.io" --include="*.html" --include="*.xml" --include="*.txt" . | xargs sed -i '' "s|https://rohancy10.github.io|https://yournewdomain.com|g"
```

## Updating the résumé

Replace `assets/Rohan_Choudhury_IAM_Resume.pdf`, keeping the filename, then commit. The
download buttons pick it up with no other changes. If the content of the résumé changes,
the page copy needs updating too, since every claim on the page comes from it.

## Notes on the build

- Fonts are self-hosted, so the page makes zero third-party requests. No trackers, no
  analytics, no cookies, nothing to disclose in a privacy notice.
- Light is the default for everyone, because the light design is the product. Dark is
  opt-in through the toggle and remembered in `localStorage` from then on.
- `prefers-reduced-motion` is honoured throughout, though there is little to suppress:
  the only motion is short scroll fades, the counters, and the timeline rail.
- The hero, contact card and JSON-LD all carry the job-search signals: open to IAM
  engineering roles, the four target titles, and the relocation stance. Remove them from
  `index.html` when the search is over.
- The email address is assembled in JavaScript rather than sitting in the markup, which
  stops the simplest address scrapers.
- Without JavaScript the page still reads: a `<noscript>` block expands every accordion and
  panel and turns off the reveal animations.
