# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we show our open-source software, and we point to [our website at Princeton](https://beeson.princeton.edu/) for everything else.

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

The backdrop is the Cislunar Manifolds backdrop of [Tycho Talk](https://github.com/beeson-group/tycho-talk). It shows the Lyapunov orbits at the libration points L1 and L2 of the Earth and the Moon, with trajectories of their unstable manifolds in orange and of their stable manifolds in violet. On a slide of Tycho Talk the trajectories end after 2.2 periods of their orbit, in the middle of the screen. Here we follow each trajectory until it is outside a box that is larger than the window, at the Earth or the Moon, or 14 time units long. A trajectory that is stopped at the time limit is still on the screen, so it is faded out over the last 30% of its time, and its mirror image is faded in.

In `backdrop.js` we trace the backdrop once in 18 s. It is drawn complete for a visitor who asks for reduced motion, and for one who comes back to the page in the same tab. The trace is also completed at once when a preview is opened. In a wide window the Earth is at the middle of the page and the two orbits are in the right margin. In a narrow or a tall window the Moon is at the middle.

The trajectories are in `manifolds.json`, which is written by `tools/manifolds.mjs`. In this tool we compute the two orbits and their unstable manifolds in the planar circular restricted three-body problem, with the constants of `talk/src/backdrops.ts` in the [tycho](https://github.com/beeson-group/tycho) repository. The stable manifolds are the mirror images of the unstable ones, and they are made in `backdrop.js`. To write the file again, run the tool with Node, which is its only requirement.

```sh
node tools/manifolds.mjs > manifolds.json
```

## Project sites

The project sites of the organization are served below the same address, e.g. `/tycho-talk/` from the repository `tycho-talk`. If we added a folder with the name of another repository here, the site of this other repository would no longer be reachable. Hence such folders must not be added.

## Marks and fonts

The files in `brand/` are the logo of the Beeson group and the shield of Princeton University for dark and light backgrounds. The logo is a mark of the Beeson group and the shield is a trademark of Princeton University, and none of these files is licensed for reuse. The two files of the shield are cut from the lockups of Princeton Engineering, `talk/brand/lockup-dark.png` and `talk/brand/lockup-light.png` in the [tycho](https://github.com/beeson-group/tycho) repository. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
