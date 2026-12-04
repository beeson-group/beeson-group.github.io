# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we link to our open-source software and to our public talks, and we point to [our website at Princeton](https://beeson.princeton.edu/) for everything else.

## Editing the page

The page is one static file, `index.html`, with its styles inline, and one script, `backdrop.js`, for the backdrop. It does not have a build step or a framework. People, software, and talks are plain lists in this file. After a push to `main`, the change is live within a minute or two through GitHub Pages.

The page is light or dark according to the setting of the visitor's system. Its look is shared with the personal sites of two members of the group, [claudiovestini.com](https://claudiovestini.com/) and [jannikgraebner.github.io](https://jannikgraebner.github.io/).

## The backdrop

The backdrop is the low-thrust transfer that the logo of the group shows, from an orbit about the Earth to an orbit about the Moon through the halo orbit at the libration point L1. The stable and unstable tubes of the halo orbit are drawn with it. In `backdrop.js` we trace it once in 20 s, as on the title slide of [Tycho Talk](https://github.com/beeson-group/tycho-talk). It is drawn complete for a visitor who asks for reduced motion, and for one who comes back to the page in the same tab.

The trajectories are in `brand/transfer.json`. This file is a thinned copy of `talk/brand/transfer.js` in the [tycho](https://github.com/beeson-group/tycho) repository, which was computed with DyLAN. To write the file again after a change of its source, run `tools/transfer.mjs` with Node, which is its only requirement.

```sh
node tools/transfer.mjs ../tycho/talk/brand/transfer.js > brand/transfer.json
```

## Project sites

The project sites of the organization are served below the same address, e.g. `/tycho-talk/` from the repository `tycho-talk`. If we added a folder with the name of another repository here, the site of this other repository would no longer be reachable. Hence such folders must not be added.

## Marks and fonts

The files in `brand/` are the logo of the Beeson group and the transfer that it shows, and they are not licensed for reuse. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
