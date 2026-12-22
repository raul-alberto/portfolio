# Raul Alberto — portfolio

Personal portfolio: https://raul-alberto.github.io/portfolio/

Static site with no build step. Three.js 0.160.0 and GSAP 3.12.5 load from a CDN. All personal and project facts live in `js/content.js`.

## Front page

The bare URL opens a short scroll intro whose words are drawn in dots; the same dots then form a bust (`js/home.js`, `js/intro.js`). The bust is procedural, built from signed distance functions in `js/bust-model.js`, with its proportions fitted to a frontal photo of me; no 3D model is downloaded and the photo is not part of the site. With reduced motion on, the same steps play shorter and gentler; the intro's "Play full animation" button switches to the full version. Deep links such as `#projects` skip the intro.

## Run locally

ES modules need a server:

```
python -m http.server 8123
# open http://localhost:8123/
```

## Deploy

GitHub Pages serves the `gh-pages` branch. It holds the same files as this branch, without `scripts/`, `README.md` and `.gitignore`. Copy the site files to `gh-pages`, commit and push; GitHub Pages publishes them.

## CV downloads

The "Download CV" menu reads `CV_DOWNLOADS` in `js/content.js`. It offers the Portuguese CV (`cv/Raul-Alberto-CV-Portugal.pdf`), the Canadian resume (`cv/Raul-Resume-Canada.pdf`) and both in one ZIP. "View CV" (and `cv.html`) shows page 1 of the Portuguese CV on the left and the Canadian resume on the right, as pictures (`cv/*.webp`) that link to the PDFs. After replacing either PDF, run `python scripts/build-cv-zip.py` to rebuild the ZIP, and rebuild its picture:

```
pdftoppm -f 1 -l 1 -png -scale-to-x 1400 -scale-to-y -1 cv/Raul-Resume-Canada.pdf /tmp/page   # then save /tmp/page-1.png as cv/Raul-Resume-Canada.webp
```

## PennyPath downloads

`downloads/PennyPath.xlsx` (blank) and `downloads/PennyPath-Demo.xlsx` (made-up data) are copies of the workbooks built by the PennyPath project. When they are rebuilt there, copy both here again; the sizes shown on the download buttons live in `js/content.js`.
