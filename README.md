# beeson-group.github.io

The landing page of the Beeson group at Princeton University, served at <https://beeson-group.github.io/>. On this page we link to our open-source software and to our public talks, and we point to [our website at Princeton](https://beeson.princeton.edu/) for everything else.

## Editing the page

The page is one static file, `index.html`, with its styles inline. It does not have a build step, a framework, or a script. People, software, and talks are plain lists in this file. After a push to `main`, the change is live within a minute or two through GitHub Pages.

The page is light or dark according to the setting of the visitor's system. Its look is shared with the personal sites of two members of the group, [claudiovestini.com](https://claudiovestini.com/) and [jannikgraebner.github.io](https://jannikgraebner.github.io/).

## The drawing behind the page

In `orbits.svg` we draw three families of planar periodic orbits of the circular restricted three-body problem, in the Earth–Moon rotating frame. They are the Lyapunov families about the libration points L1 and L2, and the distant retrograde orbits about the Moon. To write the file again, run `tools/orbits.mjs` with Node, which is its only requirement.

```sh
node tools/orbits.mjs > orbits.svg
```

## Project sites

The project sites of the organization are served below the same address, e.g. `/tycho-talk/` from the repository `tycho-talk`. If a folder of this repository had the name of another repository, the site of that repository would no longer be reachable. Hence such folders must not be added here.

## Marks and fonts

The files in `brand/` are the logo of the Beeson group, and they are not licensed for reuse. The fonts in `fonts/` are Inter and Source Serif 4, under the SIL Open Font License, whose text is in the same folder.
