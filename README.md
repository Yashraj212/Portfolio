# Yashraj Chavan, portfolio

A one-page portfolio styled like a two-colour risograph print: signal red (`#de2430`)
and ultramarine (`#2340c9`) on warm paper, overlapping where they meet, with a dark
mode that keeps the same two inks. Headlines in Instrument Serif, everything else in
Satoshi. The hero prints the name in halftone dots on a canvas, and the cursor inks them solid.

Case studies: the [BodyCulture Tattoo Studio](https://bodyculture-tattoo.vercel.app/)
site (a real client) and [STRATA](https://strata-atelier.vercel.app/), a concept
architecture site that can be played with inside the page. There's also an Ink Lab where
visitors print their own business name in two inks. Plain HTML, CSS and JavaScript, no build step.

## Files

```
index.html        the whole page
css/style.css     all styles (theme colours at the top)
js/main.js        theme switch, menu, hero pointer effects, case-study screen swap,
                  self-scrolling screens, phone tilt, copy email,
                  photo viewer, process line, contact form
images/work/      screenshots of the BodyCulture site (light, dark, phone, full page)
images/brand/     favicon
fonts/            Instrument Serif (self-hosted, OFL). Satoshi loads from Fontshare,
                  because its licence doesn't allow the files in a public repo
```

## Contact details

- **Email**: `CONTACT.email` at the top of `js/main.js` (the contact form uses it) and the mailto links in `index.html`.
- **LinkedIn / GitHub**: the "Or reach me here" list, the About facts and the footer in `index.html`.
- **Photo**: `images/me.jpg`, 4:5 (1080 × 1350).

## Run it locally

```
python -m http.server 5190
```

then open http://localhost:5190.

## Put it live (GitHub Pages, free)

Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
branch `main`, folder `/ (root)`. It is live at https://byyashraj.com (the `CNAME`
file holds the domain; DNS is at GoDaddy: four A records for `@` to 185.199.108–111.153
and `www` as a CNAME to yashraj212.github.io). Every push updates it a minute later.

## Refreshing the screenshots

The pictures in `images/work/` were taken from the live tattoo site with Playwright
(desktop 1600 × 1000, phone 390 × 844, plus two full-page captures for the
self-scrolling frames). Retake them when that site changes.
