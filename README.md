# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we show our open-source software, and we point to [our website at Princeton](https://beeson.princeton.edu/) for everything else.

## Editing the page

The page is one static file, `index.html`, with its styles inline, and two scripts, `backdrop.js` for the backdrop and `stage.js` for the previews. It does not have a build step or a framework. The software is a plain list in `index.html`. After a push to `main`, the change is live within a minute or two through GitHub Pages. We do not write comments in the code of this repository, and what is worth knowing about the code is in this file.

The page is light or dark according to the setting of the visitor's system. Its look is shared with the personal sites of two members of the group, [claudiovestini.com](https://claudiovestini.com/) and [jannikgraebner.github.io](https://jannikgraebner.github.io/).

## The software

The list has four entries: TyCHO, tycho.observer, tycho.talk, and pydylan. tycho.observer and tycho.talk are named by their sites, and each of the two names is a link to its site.

Each of the first three has a live preview, a page in a frame over a still, as on the TyCHO page of claudiovestini.com. A preview is closed at first and as wide as the text, whose column of 64rem is the wide column of claudiovestini.com. In `stage.js` we load the page when the reader opens the preview. The pointer is given to the page only after a click, hence the wheel scrolls our page and not the preview. One page runs at a time, since two of them at once are slow: a preview goes back to its still when it is closed or out of view, and when another preview is started.

- The preview of TyCHO is the page of the mapping from the s-plane to the z-plane, `https://claudiovestini.com/tycho/s-to-z/preview.html`.
- The preview of tycho.observer is the periodic orbit catalog, `https://claudiovestini.com/tycho/periodic-orbit-catalog/preview.html`. This page is about 15 MB in transfer.
- The preview of tycho.talk is its public template, the project site `/tycho-talk/`.

The first two pages are downloaded from the latest release of TyCHO at each build of claudiovestini.com, hence they stay current without a change here.

The still of each preview is a screenshot of its page at 1024 px by 576 px, the size of the frame on a desktop, and the three stills are in `previews/`. A still that shows another view than its page is seen as a flash when the page is shown in its place, hence a still is to be taken again when its page changes.

pydylan is not released yet, hence it has the note "Coming soon" in place of a preview.

## The backdrop

The backdrop is the low-thrust transfer that the logo of the group shows, from an orbit about the Earth to an orbit about the Moon through the halo orbit at the libration point L1. The stable and unstable tubes of the halo orbit are drawn with it. In `backdrop.js` we trace it once in 20 s, as on the title slide of [Tycho Talk](https://github.com/beeson-group/tycho-talk). It is drawn complete for a visitor who asks for reduced motion, and for one who comes back to the page in the same tab. The trace is also completed at once when a preview is opened.

The trajectories are in `brand/transfer.json`. This file is a thinned copy of `talk/brand/transfer.js` in the [tycho](https://github.com/beeson-group/tycho) repository, which was computed with DyLAN. To write the file again after a change of its source, run `tools/transfer.mjs` with Node, which is its only requirement.

```sh
node tools/transfer.mjs ../tycho/talk/brand/transfer.js > brand/transfer.json
```

## Project sites

The project sites of the organization are served below the same address, e.g. `/tycho-talk/` from the repository `tycho-talk`. If we added a folder with the name of another repository here, the site of this other repository would no longer be reachable. Hence such folders must not be added.

## Marks and fonts

The files in `brand/` are the logo of the Beeson group, the transfer that it shows, and the lockups of Princeton Engineering for dark and light backgrounds. The logo is a mark of the Beeson group and the lockups are trademarks of Princeton University, and none of these files is licensed for reuse. The lockups are copies of `talk/brand/lockup-dark.png` and `talk/brand/lockup-light.png` in the [tycho](https://github.com/beeson-group/tycho) repository, trimmed to the mark and 720 px wide. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
