# beeson-group.github.io

Verify: `node tools/check.mjs`

- Do not add a folder at the root named after another repository, because doing so hides the project site of the other repository.
- Serve the root of the page, not a subfolder, since the scripts of the page fetch the file `/manifolds.json` by an absolute path.
- Do not write code comments. What is not a name or a test is not written.
