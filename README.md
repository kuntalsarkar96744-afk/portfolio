# Kuntal Sarkar — Full-Stack Web Developer Portfolio

A modular, high-performance portfolio built with semantic HTML5, modular CSS3, and ES-module Vanilla JavaScript—designed for instant readability by both humans and search/AI crawlers with zero build-step overhead.

## Project Structure

```text
portfolio/
├── index.html              # Semantic HTML5 document + JSON-LD Schema.org + Open Graph SEO
├── robots.txt              # Search & AI crawler instructions
├── sitemap.xml             # Canonical XML sitemap
├── llms.txt                # Plain-Markdown portfolio summary for AI crawlers
├── assets/
│   ├── favicon.svg         # Vector site icon
│   ├── og-preview.png      # 1200x627 LinkedIn / Open Graph preview card
│   └── kuntal.jpeg         # Profile photo asset
├── certificates/
│   ├── certificate.pdf
│   └── completation.pdf
├── styles/
│   ├── base.css            # Theme tokens, reset, typography, glass panel, a11y & reduced motion
│   ├── navbar.css          # Header, navigation links, theme toggle, mobile drawer
│   ├── hero.css            # Hero layout, typewriter, terminal card
│   ├── about.css           # About card, info grid, stats
│   ├── skills.css          # Full-stack skill groups
│   ├── experience.css      # Career & education timeline + certificates
│   ├── projects.css        # Featured project cards & highlights
│   ├── achievements.css    # Achievements & hackathons
│   └── contact.css         # Contact info, form & footer
└── scripts/
    ├── main.js             # Entry point bootstrapping all modules
    ├── theme.js            # Light/Dark mode persistence
    ├── particles.js        # Canvas particle network (pauses when hidden / reduced-motion)
    ├── typewriter.js       # Hero role typewriter
    ├── animations.js       # Scroll reveal, counters, 3D tilt, GPU cursor glow
    ├── navigation.js       # Accessible mobile drawer & passive scroll highlight
    └── contact.js          # Async contact form submission
```

## Run Locally

Because `scripts/main.js` uses native ES modules (`type="module"`), serve the directory over HTTP:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploy on Vercel

1. Import the GitHub repository in Vercel (Framework Preset: **Other**, no build command required).
2. Connect your custom domain under **Settings → Domains**.
3. If you attach a custom domain later, update the canonical URL (`https://kuntalsarkar-portfolio.vercel.app`) in `index.html`, `robots.txt`, `sitemap.xml`, and `llms.txt`.
