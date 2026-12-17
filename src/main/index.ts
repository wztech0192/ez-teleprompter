import { app } from 'electron';
import { isMac } from './platform.js';
import { Teleprompter } from './teleprompter.js';

if (app.requestSingleInstanceLock()) {
  let teleprompter: Teleprompter | undefined;
  app.on('second-instance', () => teleprompter?.show());
  app.whenReady().then(() => {
    if (isMac) app.setActivationPolicy('accessory'); // no Dock icon, and it can float over full-screen apps
    teleprompter = new Teleprompter();
  });
} else {
  app.quit();
}
