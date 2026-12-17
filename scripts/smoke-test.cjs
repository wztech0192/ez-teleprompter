// Starts the real app with temporary settings and checks the main features. Run with: npm run test:smoke
// Loaded with `electron -r`, so it runs inside the main process before the app does.
const { app, BrowserWindow, globalShortcut } = require('electron');
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, renameSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { setTimeout: wait } = require('node:timers/promises');

const dir = mkdtempSync(join(tmpdir(), 'eztp-'));
const script = join(dir, 'script.md');
const settingsFile = join(dir, 'settings.json');
writeFileSync(script, `# Hello\n\n<img src="x" onerror="alert(1)">\n\n${'Line\n\n'.repeat(60)}`);
writeFileSync(settingsFile, JSON.stringify({ recent: [script] }));
app.setPath('userData', dir);

// Collect the hotkeys instead of taking them from the rest of the system.
const hotkeys = new Map();
globalShortcut.register = (key, action) => Boolean(hotkeys.set(key, action));

/** Retries until the check passes, so slow machines do not fail. */
async function eventually(name, check) {
  for (let attempt = 0; ; attempt++) {
    try {
      assert.ok(await check(), name);
      console.log(`ok - ${name}`);
      return;
    } catch (error) {
      if (attempt === 50) throw error;
      await wait(200);
    }
  }
}

async function run() {
  await eventually('opens two windows', () => BrowserWindow.getAllWindows().length === 2);
  const find = (page) => BrowserWindow.getAllWindows().find((win) => win.webContents.getURL().includes(`/${page}/`));
  await eventually('loads both pages', () => find('overlay') && find('panel'));
  const overlay = find('overlay');
  const panel = find('panel');
  const inOverlay = (code) => overlay.webContents.executeJavaScript(code);
  const inPanel = (code) => panel.webContents.executeJavaScript(code);
  const click = (id) => inPanel(`document.getElementById('${id}').click()`);
  const scrollTop = () => inOverlay(`document.getElementById('script').scrollTop`);

  await eventually('floats and asks to be hidden from capture', () =>
    [overlay, panel].every((win) => win.isVisible() && win.isAlwaysOnTop() && win.isContentProtected()));
  await eventually('reopens the last file, sanitized', async () => {
    const html = await inOverlay(`document.getElementById('script').innerHTML`);
    return html.startsWith('<h1>Hello</h1>') && !html.includes('onerror');
  });

  await click('down');
  const threeLines = 3 * 32 * 1.4; // default text size and line height
  // Waits for the smooth scroll to end, which would otherwise move the text during the next checks.
  await eventually('Down scrolls three lines', async () => Math.abs((await scrollTop()) - threeLines) < 1);

  await eventually('progress bar follows the text', async () =>
    Math.abs((await inPanel(`document.getElementById('progress').valueAsNumber`)) - (await scrollTop())) < 1);
  const bar = await inPanel(`(({ x, y, width, height }) => ({ x: x + width / 2, y, height }))(document.getElementById('progress').getBoundingClientRect())`);
  const mouse = (type, part) =>
    panel.webContents.sendInputEvent({ type, x: Math.round(bar.x), y: Math.round(bar.y + bar.height * part), button: 'left', clickCount: 1 });
  mouse('mouseDown', 0.2);
  mouse('mouseMove', 0.5);
  mouse('mouseUp', 0.5);
  const maxScroll = await inOverlay(`(({ scrollHeight, clientHeight }) => scrollHeight - clientHeight)(document.getElementById('script'))`);
  await eventually('dragging the progress bar scrolls', async () => Math.abs((await scrollTop()) / maxScroll - 0.5) < 0.05);

  const place = await scrollTop();
  writeFileSync(script, `# Changed\n\n${'Line\n\n'.repeat(60)}`);
  await click('refresh');
  await eventually('Refresh loads the changed file and keeps the place', async () =>
    (await inOverlay(`document.querySelector('h1').textContent`)) === 'Changed' && Math.abs((await scrollTop()) - place) < 1);
  renameSync(script, `${script}.moved`);
  await click('refresh');
  await eventually('a failed refresh keeps the text', async () =>
    (await inPanel(`document.getElementById('refreshText').textContent`)) === 'Failed' &&
    (await inOverlay(`document.querySelector('h1').textContent`)) === 'Changed');
  renameSync(`${script}.moved`, script);

  await click('autoRefresh');
  await eventually('turning on auto-refresh catches up with the file', async () =>
    (await inPanel(`document.getElementById('refreshText').textContent`)) === 'Refresh');
  writeFileSync(`${script}.new`, `# Synced\n\n${'Line\n\n'.repeat(60)}`);
  renameSync(`${script}.new`, script); // how many editors save
  await eventually('auto-refresh loads the saved file and keeps the place', async () =>
    (await inOverlay(`document.querySelector('h1').textContent`)) === 'Synced' && Math.abs((await scrollTop()) - place) < 1);

  hotkeys.get('F1')();
  await eventually('F1 hides', () => !overlay.isVisible());
  await click('toggle');
  await eventually('Show button shows', () => overlay.isVisible());

  const strip = panel.getBounds();
  await click('openSettings');
  await eventually('Style opens', () => panel.getBounds().width > 200);
  await click('openSettings');
  await eventually('Style closes to the same place', () => {
    const { x, y } = panel.getBounds();
    return Math.abs(x - strip.x) < 3 && Math.abs(y - strip.y) < 3;
  });

  await inPanel(`window.teleprompter.send('set', { opacity: 50 })`);
  await eventually('applies settings', async () => (await inOverlay('document.body.style.opacity')) === '0.5');
  await eventually('saves settings', () => JSON.parse(readFileSync(settingsFile, 'utf8')).opacity === 50);
}

app.whenReady().then(run).then(
  () => app.exit(0),
  (error) => {
    console.error(error);
    app.exit(1);
  },
);
