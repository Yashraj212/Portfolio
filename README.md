# Yashraj Chavan, portfolio

A one-page portfolio, built on the same design system as the
[BodyCulture Tattoo Studio](https://chrollo1754.github.io/bodyculturetattoo/) site:
Poppins, a stone (light) and charcoal (dark) palette, a rust accent and the four-point
star as the only ornament. Plain HTML, CSS and JavaScript, no build step.

## Files

```
index.html        the whole page
css/style.css     all styles (theme colours at the top)
js/main.js        theme switch, menu, moving strip, self-scrolling screens, photo viewer, contact form
images/work/      screenshots of the BodyCulture site (light, dark, phone, full page)
images/brand/     favicon
fonts/            Poppins (self-hosted, OFL licence)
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
