# beeson-group.github.io

The landing page of the Beeson group, served at <https://beeson-group.github.io/>. It is one static page, `index.html`, without a build step, and a push to the `main` branch is published through GitHub Pages.

Never add a folder at the root named after another repository of the organization, e.g. `/tycho-talk/`, since it would hide the project site of the other repository. The files in the `brand/` folder are not licensed for reuse.

The trajectories in the file `manifolds.json` are written by the script `tools/manifolds.mjs`, with `node tools/manifolds.mjs > manifolds.json`.
