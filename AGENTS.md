# beeson-group.github.io

The landing page of the Beeson group at Princeton University is a static site hosted on GitHub Pages. The page is described in `README.md`. To check a change, use the command below.

Verify: `node tools/check.mjs`

The check needs only Node, and it reads the files without running the page. It fails on a missing or unexpected file, a local link that does not resolve, a comment in the code, a script that does not parse, a `setInterval`, a `setTimeout` outside the fallback in `backdrop.js`, and a malformed `manifolds.json`. It also fails on a new folder at the root, since a folder named like another repository of the organization hides the project site of the other repository.

To see the page, serve the root and open <http://127.0.0.1:4322/>. The scripts fetch `/manifolds.json` with an absolute path, hence the page must be served from the root of the server.

```sh
python3 -m http.server 4322 --bind 127.0.0.1
```

## Feature map

- `index.html` is the whole page, with its styles and a one-line script for the year in the footer. The page is light or dark according to the system setting, and the layout changes between desktop and phone widths.
- In `backdrop.js` the Cislunar Manifolds backdrop is drawn on the canvas from `manifolds.json`. The trace is complete at once for a visitor who asks for reduced motion, for a return to the page in the same tab, and when a preview is opened. A click on the shield traces it again.
- In `stage.js` the previews of TyCHO, tycho.observer, and tycho.talk are handled. The frame of a preview is created when the preview is opened and in view, and it is removed when the preview is out of view or closed.
- `tools/manifolds.mjs` writes `manifolds.json`, and `tools/check.mjs` is the check above.
- `brand/` and `fonts/` contain the marks and the fonts, which are not to be replaced or reused.

Do not write comments in the code. What is worth knowing goes in `README.md`.
