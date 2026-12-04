# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we show our open-source software, and we point to [our website at Princeton](https://beeson.princeton.edu/) for everything else.

## Editing the page

The page is one static file, `index.html`, with its styles inline, and two scripts, `backdrop.js` for the backdrop and `stage.js` for the previews. It does not have a build step or a framework. The text at the top is the text of the profile of the organization, `profile/README.md` in the repository `.github`, and the software is a plain list. After a push to `main`, the change is live within a minute or two through GitHub Pages.

The page is light or dark according to the setting of the visitor's system. Its look is shared with the personal sites of two members of the group, [claudiovestini.com](https://claudiovestini.com/) and [jannikgraebner.github.io](https://jannikgraebner.github.io/).

## The previews

Tycho Talk and TyCHO are named by their sites, tycho.talk and tycho.observer, and each name is a link to its site. The site of TyCHO is not served at tycho.observer yet, hence for now this name is a link to the documentation of TyCHO. Once the site is served, the link in `index.html` is to be changed to `https://tycho.observer/`.

Each of the two has a live preview, a page in a frame over a still, as on the TyCHO page of claudiovestini.com. A preview is closed at first and as wide as the text, whose column of 64rem is the wide column of claudiovestini.com. In `stage.js` we load the page when the reader opens the preview. One page runs at a time, since two of them at once are slow: a preview goes back to its still when it is closed or out of view, and when another preview is started.

- The preview of Tycho Talk is its demo deck, the project site `/tycho-talk/`. Its still is `previews/tycho-talk.webp`, a screenshot of the title slide at 1024 px by 576 px.
- The preview of TyCHO is the periodic orbit catalog, `https://claudiovestini.com/tycho/periodic-orbit-catalog/preview.html`, with the still `poster.webp` beside it. Both are downloaded from the latest release of TyCHO at each build of claudiovestini.com, hence they stay current without a change here. The page is about 15 MB in transfer.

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

The files in `brand/` are the logo of the Beeson group and the transfer that it shows, and they are not licensed for reuse. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
