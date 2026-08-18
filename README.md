# Rohan Choudhury, portfolio

A single-page portfolio built from the August 2026 IAM résumé. Static HTML, CSS and
JavaScript with no build step, no framework and no external requests, so GitHub Pages
serves it as-is.

## What is in here

```
index.html                  the whole page
assets/css/style.css        design system, layout, responsive rules
assets/js/main.js           every interaction (no dependencies)
assets/fonts/*.woff2        Inter and Space Grotesk, self-hosted
assets/img/favicon.svg      tab icon
assets/img/og-image.png     link preview card, 1200x630
assets/Rohan_Choudhury_IAM_Resume.pdf
robots.txt, sitemap.xml, .nojekyll
```

`.nojekyll` matters: without it GitHub Pages runs Jekyll, which ignores files and folders
starting with an underscore.

## Sections

1. **Hero** with a live identity-network canvas
2. **Metrics** counting up from the résumé figures
3. **Overview**, the engineer / operate / govern framing
4. **Lifecycle**, an interactive joiner-mover-leaver-certify walkthrough with an animated
   diagram that provisions, changes, revokes and reviews access across the connected systems
5. **Governance**, the headline figures with outcome meters that fill on scroll
6. **Experience**, a scroll-filled timeline with expandable roles
7. **Stack**, 41 filterable skills; picking one shows what it is and, where the résumé
   supports it, which roles it was used in
8. **Education**, degree plus the research fellowships and IEEE leadership
9. **Contact**

Everything on the page traces back to a line in the résumé. The lifecycle diagram and the
governance panel are labelled as illustrations of documented work, not live system data.

## Running it locally

```bash
python3 -m http.server 4188 --directory ~/Claude/portfolio-site
```

Then open http://localhost:4188.

## Publishing to GitHub Pages

### 1. Set the site URL

The canonical link, Open Graph tags, JSON-LD and sitemap all point at
`https://rohancy10.github.io`. Change that to wherever you actually publish:

```bash
cd ~/Claude/portfolio-site && grep -rl "rohancy10.github.io" --include="*.html" --include="*.xml" --include="*.txt" . | xargs sed -i '' "s|rohancy10.github.io|YOUR-USERNAME.github.io|g"
```

### 2. Create the repository

Two options:

- **User site**, served at `https://YOUR-USERNAME.github.io/`. Name the repository exactly
  `YOUR-USERNAME.github.io`. This is the cleaner URL and the one to pick.
- **Project site**, served at `https://YOUR-USERNAME.github.io/REPO-NAME/`. Any repository
  name works. All asset paths here are relative, so the site still functions, but the
  subfolder shows in the URL.

Create it empty on github.com, without a README or .gitignore.

### 3. Push

```bash
cd ~/Claude/portfolio-site && git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git && git push -u origin main
```

### 4. Turn on Pages

In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a
branch**, branch `main`, folder `/ (root)`. Save. The first build takes a minute or two.

### 5. Custom domain, optional

If you buy a domain later, add a file named `CNAME` containing just the domain
(`rohanchoudhury.com`, no protocol or trailing slash), point an ALIAS or four A records at
GitHub's IPs, then set the domain under Settings → Pages and tick **Enforce HTTPS**.

## Updating the résumé

Replace `assets/Rohan_Choudhury_IAM_Resume.pdf`, keeping the filename, then commit. The
download buttons pick it up with no other changes. If the content of the résumé changes,
the page copy needs updating too, since every claim on the page comes from it.

## Notes on the build

- Fonts are self-hosted, so the page makes zero third-party requests. No trackers, no
  analytics, no cookies, nothing to disclose in a privacy notice.
- Dark is the default; the theme follows the operating system and the toggle overrides it,
  persisted in `localStorage`.
- `prefers-reduced-motion` is honoured throughout. The lifecycle diagram renders its
  finished state instead of animating, and the walkthrough does not autoplay.
- The email address is assembled in JavaScript rather than sitting in the markup, which
  stops the simplest address scrapers.
- Without JavaScript the page still reads: a `<noscript>` block expands every accordion and
  panel and turns off the reveal animations.
