# Yashraj Chavan, portfolio

A one-page portfolio styled like a two-colour risograph print: signal red (`#de2430`)
and ultramarine (`#2340c9`) on warm paper, overlapping where they meet, with a dark
mode that keeps the same two inks. One typeface, Bricolage Grotesque. The main case
study is the [BodyCulture Tattoo Studio](https://chrollo1754.github.io/bodyculturetattoo/)
site. Plain HTML, CSS and JavaScript, no build step.

## Files

```
index.html        the whole page
css/style.css     all styles (theme colours at the top)
js/main.js        theme switch, menu, hero pointer effects, case-study screen swap,
                  self-scrolling screens, phone tilt, photo print toggle, copy email,
                  photo viewer, process line, contact form
images/work/      screenshots of the BodyCulture site (light, dark, phone, full page)
images/brand/     favicon
fonts/            Bricolage Grotesque (self-hosted, OFL licence)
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
branch `main`, folder `/ (root)`. The site appears at
https://yashraj212.github.io/Portfolio/ a minute later, and every push updates it.

## Refreshing the screenshots

The pictures in `images/work/` were taken from the live tattoo site with Playwright
(desktop 1600 × 1000, phone 390 × 844, plus two full-page captures for the
self-scrolling frames). Retake them when that site changes.
