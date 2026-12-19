# SiteScore — Free Website Audit & Proposal Generator

**Live demo:** https://salehin-shahed.github.io/sitescore-audit/

SiteScore scores any small-business website out of 100 in minutes. Answer 25 practical
checks across SEO & discovery, speed & mobile, trust & credibility, conversion and
content & offer — and get a clear grade, the priority fixes that matter most, a
revenue-opportunity estimate, a recommended package and a ready-to-send proposal.

It is built as a lead magnet and sales tool for **FlowCraft Agency**: instead of pitching
a redesign in the abstract, you show a business exactly what its website is missing,
what those gaps may be costing, and what fixing them looks like.

## Features

- **25 weighted checks** in 5 categories (100 points total) — Yes / Partly / No / N/A,
  with N/A checks excluded from the score
- **Live score ring, grade (A–F) and verdict**, updating as you answer
- **Hand-drawn canvas chart** plus per-category bars
- **Priority fixes** ranked by points lost, with impact, effort and a concrete fix for each
- **Revenue opportunity calculator** — visitors × conversion now vs. after fixes,
  extra enquiries and extra revenue per month/year (clearly labelled as an estimate)
- **Package recommendation engine** — Landing Page Sprint, Business Website,
  E-commerce Website or Care & Growth Plan, chosen from score, industry and goal
- **Proposal generator** — a personalised, copy-ready message naming the business,
  its score, its top 3 gaps, the opportunity and the recommended package
- **3 fictional sample audits** (cleaning, dental, real estate) so the tool opens
  with a realistic result
- **Save / load / delete audits** in `localStorage` (up to 30), with scores at a glance
- **Print / save as PDF** report stylesheet
- Fully responsive, keyboard-friendly segmented controls, no sign-up, no tracking,
  no network calls — audits never leave the browser

## Tech

Pure **HTML, CSS and JavaScript** — no framework, no build step, no dependencies,
no external images or fonts. Scoring, ranking, chart drawing and proposal generation
are all hand-written vanilla JS.

```
index.html      page structure
css/style.css   responsive dark UI + print stylesheet
js/data.js      categories, 25 checks, packages, sample audits
js/app.js       scoring engine, fixes ranking, opportunity maths, rendering
```

## Run it

Open `index.html` in any modern browser — or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How the score works

Each check carries a weight (for example, a clear call to action is worth 6 points,
an about section 2). "Yes" earns full weight, "Partly" half, "No" zero, and "N/A"
removes the check from the denominator so the score stays fair. Category weights:
Conversion 25, SEO 20, Speed & Mobile 20, Trust 20, Content 15.

The revenue estimate is deliberately conservative: it assumes fixing the priority
gaps lifts the current conversion rate by 15–75% relative (never more than
+2.5 percentage points), and it is labelled as a planning estimate in the UI and
in the generated proposal — never a guarantee.

## Author

**Salehin Shahed** — Freelance Webflow Developer, Founder & CEO of FlowCraft Agency.
Premium websites and business tools for small businesses.
[flowcraftagency.webflow.io](https://flowcraftagency.webflow.io/)
