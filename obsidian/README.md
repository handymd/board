# Board Blocks for Obsidian

Shows ` ```board ` blocks as pictures, in reading view and live preview. It is free, needs no account and uses no network. It is read-only: it never changes a note.

- It draws with this repository's [renderer](../src) and follows Obsidian's light or dark appearance.
- Pictures on a board come from the vault. Those on the web aren't fetched.
- What a line has wrong is listed under the board.
- On iPhone and iPad it needs iOS 16.4 or later.

To arrange a board by hand, use an app that edits boards, such as [handy.md](https://handy.md).

## Install it by hand

Download `main.js`, `manifest.json` and `styles.css` from a [release](https://github.com/handymd/board/releases) into `.obsidian/plugins/board-blocks/` in your vault. Or build that folder with Node.js 22 or newer, at the repository root, and copy it from `obsidian/dist/`:

```sh
node obsidian/build.mjs
```

Restart Obsidian, then turn on **Board Blocks** under **Settings → Community plugins**.

## Release it

1. Set the new `version` in [`manifest.json`](../manifest.json), as `x.y.z`, and merge it. The file is at the repository root because Obsidian reads it there.
2. Push a tag that is the same version, without a `v`: `git tag 0.1.0 && git push origin 0.1.0`.

The [release workflow](../.github/workflows/obsidian-release.yml) tests, builds and publishes it. Obsidian's directory only needs the first version [submitted](https://docs.obsidian.md/Plugins/Releasing/Submit+your+plugin); later releases reach people by themselves.
