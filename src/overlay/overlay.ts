// Missing from TypeScript's DOM types.
declare global {
  interface Element {
    setHTML(html: string): void;
  }
}

const script = document.getElementById('script')!;
const { teleprompter } = window;

document.body.classList.toggle('mac', navigator.platform.startsWith('Mac'));

function reportPosition(): void {
  const { scrollTop, scrollHeight, clientHeight } = script;
  teleprompter.send('scrolled', { top: scrollTop, max: scrollHeight - clientHeight, visible: clientHeight });
}

script.onscroll = reportPosition;
window.onresize = reportPosition;

teleprompter.on('state', (state) => {
  const { style } = document.body;
  style.setProperty('--bg', state.bgColor);
  style.setProperty('--text', state.textColor);
  style.setProperty('--bg-opacity', `${state.bgOpacity}%`);
  style.opacity = String(state.shownOpacity / 100);
  style.fontSize = `${state.fontSize}px`;
  script.style.opacity = String(state.textOpacity / 100);
  reportPosition(); // the text size may have changed
});

teleprompter.on('script', (content) => {
  const top = content.keepPosition ? script.scrollTop : 0;
  script.classList.toggle('plain', 'text' in content);
  if ('text' in content) script.textContent = content.text;
  else script.setHTML(content.html); // sanitizes, so a script from an untrusted file cannot run code
  script.scrollTop = top;
  reportPosition();
});

teleprompter.on('scroll', (amount) => {
  if ('px' in amount) {
    script.scrollBy({ top: amount.px });
  } else if ('top' in amount) {
    script.scrollTop = amount.top;
  } else {
    const lineHeight = parseFloat(getComputedStyle(script).lineHeight);
    script.scrollBy({ top: amount.lines * lineHeight, behavior: 'smooth' });
  }
});
