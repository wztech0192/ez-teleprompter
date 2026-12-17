# Contributing

Issues and pull requests are welcome.

## Get started

You need Node.js 22.12 or later on Windows or a Mac.

```
npm install
npm start
```

| Command | Does |
|---|---|
| `npm start` | Builds and opens the app |
| `npm test` | Type-checks, builds and runs the unit tests |
| `npm run test:smoke` | Opens the real app for a few seconds with temporary settings and checks the main features |

GitHub runs both tests on Windows and macOS for every push and pull request.

## Where things are

The app is an [Electron](https://www.electronjs.org/docs/latest) app with two windows: the **overlay** (the text) and the **panel** (the control strip).

```
src/
  cli.ts                    the eztp command
  shortcut.ts               eztp --shortcut
  preload.cts               the only link between the windows and the main process
  shared/types.ts           settings and the messages the windows and main process exchange
  main/
    index.ts                starts the app
    teleprompter.ts         ties windows, settings, hotkeys and input together
    floating-window.ts      what both windows share: frameless, on top, hidden from capture
    overlay-window.ts       click-through, show and hide
    panel-window.ts         opening sheets next to the strip
    input-hook.ts           system-wide side wheel, middle click and pointer
    hotkeys.ts              global hotkeys
    settings.ts             loads and saves settings.json
    script.ts               reads files and renders Markdown
    geometry.ts             window position math
  overlay/                  overlay page
  panel/                    control panel page
```

The main process owns all state. The panel sends **commands** to it (`Commands` in `types.ts`), and it sends the new **state** back to both windows (`Messages`).

### Example: add a setting

1. Add it to `Settings` in `src/shared/types.ts` and to `DEFAULTS` in `src/main/settings.ts`.
2. Add an input to `src/panel/index.html` whose `id` is the setting's name.
3. Add that name to `SLIDERS`, `SWITCHES` or `HOTKEYS` in `src/panel/panel.ts`.
4. Use it where it matters, for example in `src/overlay/overlay.ts`.

## Keep in mind

- **Nothing may leak into screen sharing.** Tooltips (`title`), `<select>` and `<input type="color">` open separate windows that people would see. Build those inside the panel.
- **Scripts are untrusted.** Show Markdown only with `setHTML`, which sanitizes it.
- **Keep setting names stable.** Renaming one resets it for existing users.
- **Check both systems.** macOS differences are marked with `isMac`.

## Releasing

[publish.yml](.github/workflows/publish.yml) publishes to npm when you push a version tag, once the tests pass on Windows and macOS. It uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no token to store.

Set up once (replace `OWNER/REPO`):

1. Point the package at its GitHub repository, then commit and push. npm rejects the release if this doesn't match.

   ```
   npm pkg set repository.type=git repository.url=git+https://github.com/OWNER/REPO.git
   ```

2. Publish the first version by hand. npm only accepts a trusted publisher for a package that already exists.

   ```
   npm login
   npm publish
   ```

3. On npmjs.com, open the package's **Settings → Trusted publishing → GitHub Actions**. Enter the owner, the repository and `publish.yml`, and allow `npm publish`. Release within two days, or npm expires the setup.

For each release after that:

```
npm version patch
git push --follow-tags
```

If a test fails, nothing is published. Fix it, then release a new version the same way.
