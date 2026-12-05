# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we show our open-source software. The logo above the name is a link to [our website at Princeton](https://beeson.princeton.edu/), where everything else is.

## Editing the page

The page is one static file, `index.html`, with its styles inline, and two scripts, `backdrop.js` for the backdrop and `stage.js` for the previews. It does not have a build step or a framework. The software is a plain list in `index.html`. After a push to `main`, the change is live within a minute or two through GitHub Pages. We do not write comments in the code of this repository, and what is worth knowing about the code is in this file.

The page is light or dark according to the setting of the visitor's system. Its look is shared with the personal sites of two members of the group, [claudiovestini.com](https://claudiovestini.com/) and [jannikgraebner.github.io](https://jannikgraebner.github.io/).

## The software

The list has four entries: TyCHO, tycho.observer, tycho.talk, and pydylan. tycho.observer and tycho.talk are named by their sites, and each of the two names is a link to its site.

Each of the first three has a live preview, a page in a frame, as on the TyCHO page of claudiovestini.com. A preview is closed at first and as wide as the text, whose column of 64rem is the wide column of claudiovestini.com. In `stage.js` we load the page when the reader opens the preview. The pointer is given to the page only after a click, hence the wheel scrolls our page and not the preview. A preview does not have a still, since a still is seen as a flash when the page is shown in its place. Hence the frame is dark until the page has loaded. Several previews can be open at once. Since several pages at once are slow, the page of a preview is removed while its frame is out of view, and it is loaded again when the frame is back in view.

- The preview of TyCHO is the page of the mapping from the s-plane to the z-plane, `https://claudiovestini.com/tycho/s-to-z/preview.html`.
- The preview of tycho.observer is the periodic orbit catalog, `https://claudiovestini.com/tycho/periodic-orbit-catalog/preview.html`. This page is about 15 MB in transfer.
- The preview of tycho.talk is its public template, the project site `/tycho-talk/`.

The first two pages are downloaded from the latest release of TyCHO at each build of claudiovestini.com, hence they stay current without a change here.

pydylan is not released yet, hence it has the note "Coming soon" in place of a preview.

## The backdrop

The backdrop is the Cislunar Manifolds backdrop of [Tycho Talk](https://github.com/beeson-group/tycho-talk), as on the closing slide of the template. It shows trajectories of the manifolds of the Lyapunov orbits at the libration points L1 and L2 of the Earth and the Moon, with the unstable manifolds in orange and the stable manifolds in violet. The trajectories, the colors, the line widths, and the pacing are the ones of the slide: each trajectory is 2.2 periods of its orbit long, and the whole backdrop is traced once in 12 s. The two orbits are white on the slide, and they are not drawn here.

The view is also the one of the slide. In `backdrop.js`, `HALF` is half of the height of the view and `CX` is the horizontal coordinate at the middle of the window, both in units of the distance from the Earth to the Moon. In a narrow window the drawing is smaller and moved to the left, so that the orbit at L2 is still inside the window. The backdrop is drawn at full strength beside the text and at 55% of its strength under the text, which is the value of `--backdrop-under` in `index.html`.

The backdrop is drawn complete for a visitor who asks for reduced motion, and for one who comes back to the page in the same tab. The trace is also completed at once when a preview is opened. With a click on the shield the visitor goes back to the top of the page and the backdrop is traced again, without a reload.

The trajectories are in `manifolds.json`, which is written by `tools/manifolds.mjs`. In this tool we compute the two orbits and their unstable manifolds in the planar circular restricted three-body problem, with the constants and the stop rule of `talk/src/backdrops.ts` in the [tycho](https://github.com/beeson-group/tycho) repository. Only the unstable manifolds are written to the file. The stable manifolds are their mirror images, and they are made in `backdrop.js`. To write the file again, run the tool with Node, which is its only requirement.

```sh
node tools/manifolds.mjs > manifolds.json
```

## Project sites

The project sites of the organization are served below the same address, e.g. `/tycho-talk/` from the repository `tycho-talk`. If we added a folder with the name of another repository here, the site of this other repository would no longer be reachable. Hence such folders must not be added.

## Marks and fonts

The files in `brand/` are the logo of the Beeson group and the shield of Princeton University for dark and light backgrounds. The logo is a mark of the Beeson group and the shield is a trademark of Princeton University, and none of these files is licensed for reuse. The two files of the shield are cut from the lockups of Princeton Engineering, `talk/brand/lockup-dark.png` and `talk/brand/lockup-light.png` in the [tycho](https://github.com/beeson-group/tycho) repository. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
