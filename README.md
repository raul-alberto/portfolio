# Raul Alberto — portfolio

Personal portfolio: https://raul-alberto.github.io/portfolio/

Static site with no build step. Three.js 0.160.0 and GSAP 3.12.5 load from a CDN. All personal and project facts live in `js/content.js`.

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
