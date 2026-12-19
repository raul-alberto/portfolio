# Raul Alberto — portfolio

Personal portfolio: https://raul-alberto.github.io/portfolio/

Static site with no build step. Three.js 0.160.0 and GSAP 3.12.5 load from a CDN. All personal and project facts live in `js/content.js`.

## Front page

The bare URL opens a short scroll intro whose words are drawn in dots; the same dots then form a bust (`js/home.js`, `js/intro.js`). The bust is procedural, built from signed distance functions in `js/bust-model.js`, with its proportions fitted to a frontal photo of me; no 3D model is downloaded and the photo is not part of the site. With reduced motion on, the same steps play shorter and gentler; the intro's "Play full animation" button or `motion full` switches to the full version. A command line (`js/console.js`) accepts a fixed set of commands; type `help`, or press `/` on any page. Deep links such as `#projects` skip the intro.

## Run locally

ES modules need a server:

```
python -m http.server 8123
# open http://localhost:8123/
```

## Deploy

GitHub Pages serves the `gh-pages` branch. It holds the same files as this branch, without `scripts/`, `README.md` and `.gitignore`. Copy the site files to `gh-pages`, commit and push; GitHub Pages publishes them.

## CV downloads

The "Download CV" menu reads `CV_DOWNLOADS` in `js/content.js`. To add the Canadian resume, save it as `cv/Raul-Resume-Canada.pdf`, set its `file`, run `python scripts/build-cv-zip.py`, then set `file` for "Download Both".

## PennyPath downloads

`downloads/PennyPath.xlsx` (blank) and `downloads/PennyPath-Demo.xlsx` (made-up data) are copies of the workbooks built by the PennyPath project. When they are rebuilt there, copy both here again; the sizes shown on the download buttons live in `js/content.js`.
