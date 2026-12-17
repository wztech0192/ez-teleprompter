// The only link between the sandboxed windows and the main process.
// CommonJS (.cts) because Electron's sandbox cannot load ES module preload scripts.
import electron = require('electron');
import type { Bridge } from './shared/types.js' with { 'resolution-mode': 'import' };

const { contextBridge, ipcRenderer } = electron;

const bridge: Bridge = {
  send: (name, ...value) => ipcRenderer.send('command', name, ...value),
  on: (name, listener) => ipcRenderer.on(name, (_event, value) => listener(value)),
};

contextBridge.exposeInMainWorld('teleprompter', bridge);
