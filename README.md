# Endeal public pages — static site

The Endeal public pages as plain HTML, CSS and JavaScript: no framework, no build
needed to view them, ready to push to GitHub and serve with GitHub Pages.

The look and the main page are the **round 10 redesign** from the *Endeal Pages
Redesign* review: hero, app advert with the premium sheet, how a building
joins, the eleven services, the three packages, why EndDeal, and the request
form beside the contacts. The copy, the
legal texts and the design tokens come from the `EndeSite` repository.

## What is in the site

| Page | Georgian (default) | English | Russian |
| --- | --- | --- | --- |
| Main page | `index.html` | `en/index.html` | `ru/index.html` |
| About us | `about-us.html` | `en/about-us.html` | `ru/about-us.html` |
| Site usage policy | `site-usage.html` | `en/…` | `ru/…` |
| Privacy policy | `privacy-policy.html` | `en/…` | `ru/…` |
| Data protection policy | `data-protection.html` | `en/…` | `ru/…` |

Plus `404.html`, `robots.txt`, `assets/` (one stylesheet, one script, the brand
images) and `.nojekyll`.

Every link is relative, so the site works at a domain root **and** under a
project path such as `https://user.github.io/repo/`.

### What it does

- Three languages, one static page each — the flag menu in the nav switches
  between them and keeps you on the same page.
- Light and dark theme. The first visit follows the operating system; the switch
  in the nav overrides it and the choice is remembered in `localStorage`.
- The phone menu, the folding footer sections and the highlight in the legal
  pages' contents list.
- On the main page: the app advert's phone plays its four screens (it pauses
  under the pointer and stays still with reduced motion), the premium sheet,
  and the building request form with the app's checks. With `requestEndpoint`
  set in `tools/site.config.json` the form POSTs its JSON there; while it is
  empty, sending opens an email to the contact address with the request filled
  in.
- Legal pages are rendered from the same Markdown the app uses, with the
  contents list, reading time, clause numbering and "other documents" footer.

### What it does not do

There is no app here, so **Login**, **Register** and the cabinet actions link to
the running Endeal app (`appUrl` in `tools/site.config.json`, currently
`https://endeal.ge`). The register flow, the login modal and the cabinet stay in
the React app.

## Publishing on GitHub Pages

1. Create a repository and push this folder to it.
2. Repository → **Settings → Pages** → *Build and deployment* → **Deploy from a
   branch**, branch `main`, folder `/ (root)`.
3. Open the URL GitHub gives you.

Then, for canonical URLs, `hreflang` tags and a sitemap, put that URL in
`tools/site.config.json` as `siteUrl` and run `npm run build` once more:

```jsonc
{ "siteUrl": "https://user.github.io/repo", "appUrl": "https://endeal.ge" }
```

## Editing the site

Everything generated sits at the top level; the sources sit in `src/` and the
generator in `tools/`. After any change, run:

```sh
npm run build        # rewrites assets/css/site.css and all 15 pages
npm run serve        # then open http://127.0.0.1:8099
```

| To change | Edit |
| --- | --- |
| Any text on the pages | `src/data/strings-<lng>.json` |
| The legal / about texts | `src/tos/<lng>/*.md` |
| Colours, spacing, layout | the redesign part of `assets/css/site.css` comes from `tools/_redesign.css`; site-only rules live in `src/css/additions.css` |
| Page structure, sections, order | `tools/build.js` |
| Site URL, app URL, contact details, store links, request endpoint | `tools/site.config.json` |
| Behaviour (theme, menus, app advert, premium sheet, request form) | `assets/js/site.js` (shipped as-is, not generated) |

`assets/css/site.css` is generated: edit `src/css/additions.css` or
`tools/_redesign.css`, never the built file.

### Re-syncing from the Endeal sources

Two scripts exist for bringing content over again; both read the two extracted
files in `tools/` (`_patch.js.txt`, the redesign bundle, and `_redesign.css`,
its stylesheet):

```sh
npm run sync:strings   # locales from EndeSite + the redesign's additions
npm run sync:skyline   # the ENDDEAL skyline mark -> src/partials/skyline.svg
```

`sync:strings` expects the app repository next to this one at
`D:/Dev/Projects/JS/EndeSite`, or set `ENDESITE_REPO` to its path. It writes
only the keys this site uses, listed at the top of `tools/merge-locales.js`;
add a key there if a new string is needed. Site-only strings (the theme switch
labels) live in `src/data/extra.json`.

### Contact details

The phone number and map link are in `tools/site.config.json`. The contact
address is taken from the address the privacy policy names; set `contactEmail`
in the config, or the `ENDEAL_CONTACT_EMAIL` environment variable, to show a
different one.

## Layout of the repository

```
index.html, about-us.html, …     the built pages (Georgian)
en/, ru/                         the same pages in the other languages
assets/css/site.css              built stylesheet
assets/js/site.js                the site's own script
assets/images/                   logos, flags, icons (from EndeSite/public)
src/data/strings-<lng>.json      every string the pages render
src/data/extra.json              strings only this site needs
src/tos/<lng>/*.md               legal and about texts
src/css/additions.css            rules for the static site's own bits
src/partials/skyline.svg         the ENDDEAL skyline mark, inlined into pages
tools/                           the generator and the extracted redesign files
```
