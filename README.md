# EZ Teleprompter

[![npm version](https://img.shields.io/npm/v/@wztechs/eztp)](https://www.npmjs.com/package/@wztechs/eztp)

[Website](https://wztools.fyi/ez-teleprompter) · [npm package](https://www.npmjs.com/package/@wztechs/eztp)

Read your script while you present, without your audience knowing. EZ Teleprompter floats your notes on top of your slides or video call, and your mouse clicks pass through to the app underneath. The size is fully customizable, and horizontal scrolling works perfectly with a side-wheel mouse like the MX Master, so you can move through your script without leaving your slides.

Works on Windows and Mac:

- **Windows:** the teleprompter doesn't appear in screen shares or recordings.
- **Mac:** the teleprompter **does** appear if you share your whole screen. To keep it private, share only your slides or browser window. [More about screen sharing](#screen-sharing)

![The teleprompter floating over a presentation, with its control panel on the right edge](docs/demo.png)

## What makes it handy

### Click right through it

The text never gets in your way. Clicks and the mouse wheel go straight to the app behind it, so you can keep working your slides or meeting with the script on top.

![Clicking buttons on a slide through the teleprompter text](docs/click-through.gif)

### `F2` to fade, `F1` to hide

Press `F2` to make the teleprompter more transparent when you need to see what's behind it, and `F2` again to bring it back. Press `F1` to hide it completely, and `F1` again to show it. Both keys work from any app.

![Pressing F2 fades the teleprompter and F1 hides it](docs/fade-and-hide.gif)

### Scroll with your MX Master's side wheel

If your mouse has a side (thumb) wheel, like the Logitech MX Master, roll it left or right to scroll your script. Your slides or meeting stay in focus. Tilt wheels and sideways touchpad swipes work too.

![Rolling the side wheel scrolls the teleprompter text](docs/side-wheel.gif)

### Hidden from your audience (Windows)

![Left: what you see, with the teleprompter. Right: what your audience sees, without it](docs/screen-sharing.png)

See [Screen sharing](#screen-sharing) for the details.

## Install

Needs [Node.js](https://nodejs.org) 22.12 or later, and Windows 11, Windows 10 version 2004 or later, or a Mac.

The quickest way is to run it without installing:

```
npx @wztechs/eztp
```

Or install it, so you can start it with `eztp`:

```
npm install -g @wztechs/eztp
eztp
```

The first run downloads Electron (over 100 MB), so it takes a little longer. You can close the terminal once the app is open.

### If `eztp` doesn't work

Use `npx` instead:

```
npx @wztechs/eztp
```

Include the `@wztechs/` part, because plain `eztp` on npm is someone else's package.

To fix the `eztp` command itself, install the latest version again, then open a new terminal:

```
npm install -g @wztechs/eztp@latest
```

You also need to do this after you switch Node versions with a tool like nvm, because each version has its own installed commands.

### On a Mac: allow Accessibility

The first time, macOS asks to allow **Accessibility**. Turn it on for the app it names (your terminal or Electron) in **System Settings → Privacy & Security → Accessibility**, then quit the teleprompter and start it again.

The side wheel and middle click need this permission. Everything else works without it.

## Create a desktop shortcut

Install globally, then run:

```
eztp --shortcut
```

Double-click **EZ Teleprompter** on your desktop to start. On a Mac, you can close the Terminal window it opens.

If the shortcut stops working, for example after you switch Node versions with a tool like nvm, install `eztp` again and rerun the command.

On Windows, you can also:

- **Pin it:** right-click the shortcut and choose **Pin to Start**.
- **Start it with Windows:** press `Win+R`, enter `shell:startup`, and copy the shortcut into that folder.
- **Open it with a key:** right-click the shortcut, choose **Properties**, and set **Shortcut key**.

## How to use

### 1. Load your script

- **Paste:** copy your script anywhere, then click **Paste** on the control panel. Markdown formatting works.
- **Open:** click **Open** to browse for a `.txt` or `.md` file, or pick one of your last five files.

<img src="docs/open.png" width="306" alt="The Open list with a Browse button and five recent files">

- **Refresh:** edited the file in another app? Save it there, then click **Refresh** to load the changes without losing your place. If it says **Failed**, the file was moved, deleted or can't be read. Your text stays on screen.
- **Refresh automatically:** turn on **Refresh when the file changes** under **Style**. Your text then updates within about a second each time you save the file. It's off by default.

The last file you opened loads again the next time you start the app. Pasted text is not saved.

### 2. Put it where you want it

- **Move:** drag the small bar at the top of the text.
- **Resize:** drag any edge or corner.
- **Move the control panel:** drag the small bar at the top of the panel.

Everywhere else on the text, clicks and the mouse wheel go through to the app behind it. A good spot is right below your webcam, so you keep looking at the camera.

### 3. Scroll while you talk

These work while another app, such as your slides or meeting, has focus:

| Do this | Result |
|---|---|
| Roll the side wheel (MX Master), tilt the wheel, or swipe sideways on a touchpad | Scroll the text |
| `Ctrl+Alt+Down` / `Ctrl+Alt+Up` | Scroll three lines |
| Roll the wheel over the control panel | Scroll the text |
| Click **Down** / **Up** on the panel | Scroll three lines |
| Drag the scroll bar on the panel | Jump to any part of the script |

The scroll bar also shows how far through the script you are.

If the side wheel does nothing, check that it is set to **Horizontal scroll** in Logi Options+. The app under the pointer also receives the scroll.

### 4. Hide or fade it

On a Mac keyboard, hold `fn` with `F1` and `F2`, unless you use them as standard function keys.

| Do this | Result |
|---|---|
| `F1`, or middle click anywhere | Hide or show the text |
| `F2` | Switch between your normal opacity and a more transparent preset (15%) |

### 5. Make it yours

Click **Style** to change the text size, colors, opacity, overlay size and hotkeys. To change a hotkey, click its box and press the new keys. Everything is saved as you change it.

<img src="docs/style.png" width="306" alt="The Style settings: text size, colors, opacity, overlay size and hotkeys">

- **Global opacity** fades the text and background together. **Text opacity** and **Overlay opacity** (the background) fade them separately.
- **Preset global opacity** is the level `F2` switches to.

### 6. Close it

Click **Quit** on the panel. The app has no taskbar or Dock icon.

## Screen sharing

### Windows

The windows use Windows' "exclude from capture" flag, so screen sharing and recording tools show what is behind them instead. Do a quick test share with your meeting app before you rely on it.

Two things are still visible:

- The **Browse…** file window is a normal Windows dialog. Open files before you share your whole screen, or pick a recent one.
- A camera pointed at your screen sees everything.

### Mac

**Assume people can see the teleprompter when you share your whole screen.** The app asks macOS to hide it, but on macOS 15 and later, current screen sharing tools [can capture it anyway](https://github.com/electron/electron/issues/48258), and Apple offers no public way to prevent it.

Share only the window you are presenting, such as your slides or a browser window. The teleprompter is a separate window, so it isn't part of what you share. Do a quick test share first.

## Good to know

- **Hotkeys are taken from other apps** while the teleprompter runs. By default, `F1` won't open help and `F2` won't rename files in Explorer. Change them under **Style** if you need those keys.
- **Middle clicks and sideways scrolling still reach the app under the pointer.** Turn either one off under **Style**.
- **The app listens for mouse and key events system-wide**, which is how it works while another app has focus. It doesn't record them or send them anywhere, but some security software may flag it.
- **A hotkey box with a red border** means another app already uses that key. Pick a different one.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to build, test and find your way around the code.

## License

[MIT](LICENSE)
