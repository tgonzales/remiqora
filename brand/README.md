# The NiX Studio brand layer

NiX Studio is [Remiqora](https://github.com/inikolax/remiqora) with another name and look. Upstream is very
active, and the product name sits in the files it changes most (39 translation files), so this branch does not
edit upstream's files: the brand is described here and applied at build time. What the branch adds to upstream:

| | |
|---|---|
| `brand/` | this folder |
| `frontend/vite.config.ts` | one import and one plugin entry: the only upstream file that is edited |
| `.github/README.md` | the page GitHub shows instead of upstream's README |
| `.github/workflows/nix-*.yml` | brand check, installers, weekly sync |

Since December 2026 the branch also carries a redesign of the editor, and that part does edit upstream files:

| | |
|---|---|
| `frontend/src/nix/` | NiX Studio's own screens: the DAW's Mixer and Maestro views, the view and theme switches. New files only. |
| `frontend/src/views/editor/EditorPage.vue` | Edited: the three views replace the docked mixer and arranger panels. Expect conflicts here on a sync. |
| `frontend/src/components/editor/AiPartPanel.vue` | Edited lightly: its job cards can be shown elsewhere (the Maestro view), and it takes a suggested description. |
| `frontend/src/components/shared/AppHeader.vue` | Edited lightly: two components added to the header. |

Every edit in those three files is marked with a "NiX Studio" comment. When upstream changes the same lines, keep
upstream's change and put the marked lines back.

Outside the redesign, only what a person sees changes. File names, functions, environment variables (`REMIQORA_*`), `localStorage`
keys and i18n keys keep their upstream names.

## What is where

| File | What it does |
|---|---|
| `brand.config.mjs` | The name, the links, and the rules: which lines change beyond the plain name swap. |
| `theme.css` | The app's colours (Marino + Teal, dark and light): overrides upstream's theme tokens. |
| `desktop-theme.css` | The same colours for the desktop first-run screen. |
| `assets/` | `mark.svg` (favicon and logo), `icon.svg` → `icon.png` (app icon; `node brand/render-icon.cjs`). |
| `vite-plugin.mjs` | Applies all of it to the frontend, in `npm run dev` and `npm run build` alike. |
| `apply.mjs` | Applies it, in place, to what Vite does not build: desktop shell, installer config, backend strings, scripts. CI only. |
| `check.mjs` | Fails when a rule no longer finds its line, or a build still shows the upstream name. |
| `sync-upstream.sh` | Merges upstream and runs the check. |
| `auth/gate.ts`, `cloud/`, `../backend/nix/` | Sign-in with Adaflow for the cloud server; off everywhere else. See [cloud/README.md](cloud/README.md). |
| `scripts/` | ACE-Step on a RunPod pod for a studio that runs locally: deploy, start/stop, tunnel. See [scripts/README.md](scripts/README.md). |
| `docs/` | Guides for people using the studio. [ace-ou-yue2.html](docs/ace-ou-yue2.html): when to use ACE-Step and when YuE2, and who does what in the editor (in Portuguese). |
| `package.json` | The layer's own dependencies (`@adaflow/sdk`), apart from upstream's lockfile. Run `npm ci` here once. |

## Everyday use

```sh
(cd brand && npm ci)                # once: the layer's own dependencies
cd frontend && npm run dev          # the app as NiX Studio; nothing else to do
node brand/check.mjs                # after a merge from upstream
node brand/check.mjs --dist frontend/dist   # after a build
```

Desktop installers are built by the "NiX desktop app" workflow (run it by hand, or push a tag such as
`nix-v0.6.0-1`). To build one locally:

```sh
node brand/apply.mjs                # rewrites upstream files in place: do not commit this state
(cd desktop && npm run dist)
node brand/apply.mjs --restore
```

## Following upstream

```sh
brand/sync-upstream.sh              # upstream's master
brand/sync-upstream.sh v0.7.0       # or a tag
```

The "NiX upstream sync" workflow does the same every Monday and opens a pull request. It needs a `SYNC_TOKEN`
secret (contents, pull requests and workflows: write), and scheduled workflows only run from the repository's
default branch, so make the product branch the default one.

When the check fails after a merge, upstream rewrote a line a rule depended on: the message names the rule; fix
its `find` in `brand.config.mjs`. A warning about an accent colour means upstream wrote a colour into a component
instead of using a theme token: add a rule for it.

## Kept from upstream on purpose

- The footer credit ("based on Remiqora", the author's copyright) and the licence table: the MIT licence asks for it.
- `LICENSE`, `README.md` and the other upstream documents.
- The Hugging Face sign-in in the desktop app identifies itself with upstream's OAuth client
  (`remiqora.com/.well-known/oauth-cimd`), so Hugging Face's consent page names Remiqora. Changing it means
  hosting a client metadata document of our own and adding a rule for `desktop/src/hfLogin.js`.
