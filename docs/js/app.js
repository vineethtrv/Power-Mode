const CURSOR_SVGS = {
  default: null,
  neon: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'28\' height=\'28\' viewBox=\'0 0 28 28\'><path d=\'M4 3l8 20 3.2-7.4L23 13 4 3z\' fill=\'%2338bdf8\' stroke=\'%23ffffff\' stroke-width=\'1.5\' stroke-linejoin=\'round\'/></svg>") 4 3, auto',
  flame: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'28\' height=\'28\' viewBox=\'0 0 28 28\'><path d=\'M4 3l8 20 3.2-7.4L23 13 4 3z\' fill=\'%23f97316\' stroke=\'%23ffffff\' stroke-width=\'1.5\' stroke-linejoin=\'round\'/></svg>") 4 3, auto',
  violet: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'28\' height=\'28\' viewBox=\'0 0 28 28\'><path d=\'M4 3l8 20 3.2-7.4L23 13 4 3z\' fill=\'%23a855f7\' stroke=\'%23ffffff\' stroke-width=\'1.5\' stroke-linejoin=\'round\'/></svg>") 4 3, auto',
};

const LABELS = {
  preset: {
    particles: 'Particles',
    fireworks: 'Fireworks',
    flames: 'Flames',
    magic: 'Magic',
    rift: 'Rift',
  },
  click: {
    ripple: 'Ripple',
    spark: 'Spark',
    confetti: 'Confetti',
    magic: 'Magic',
    pulse: 'Pulse',
  },
  cursor: {
    default: 'Default',
    neon: 'Cyan Neon',
    flame: 'Amber Flame',
    violet: 'Violet Magic',
  },
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let effectsEnabled = !prefersReducedMotion.matches;
let activePreset = 'particles';
let activeClickPreset = 'ripple';
let activeCursor = 'default';

const engine = globalThis.__PowerMode?.ParticleEngine
  ? new globalThis.__PowerMode.ParticleEngine(140)
  : null;

if (engine) {
  engine.flameGifUrl = './assets/flames.gif';
  engine.flamePngUrl = './assets/flames.gif';
}

const toggleEffectsBtn = document.getElementById('toggle-effects-btn');
const summaryPill = document.getElementById('playground-active-summary');
const playgroundSurface = document.getElementById('playground-surface');
const playgroundInput = document.getElementById('playground-input');
const typingGroup = document.getElementById('typing-presets');
const clickGroup = document.getElementById('click-presets');
const cursorGroup = document.getElementById('cursor-presets');
const sampleTypeBtn = document.getElementById('sample-type-btn');
const clearTypeBtn = document.getElementById('clear-type-btn');

function syncPlaygroundUI() {
  if (toggleEffectsBtn) {
    toggleEffectsBtn.textContent = effectsEnabled ? 'Pause Effects' : 'Resume Effects';
  }
  if (summaryPill) {
    summaryPill.textContent = effectsEnabled
      ? `${LABELS.preset[activePreset]} · ${LABELS.click[activeClickPreset]} · ${LABELS.cursor[activeCursor]}`
      : 'Effects Paused';
  }
}

syncPlaygroundUI();

toggleEffectsBtn?.addEventListener('click', () => {
  effectsEnabled = !effectsEnabled;
  if (!effectsEnabled) {
    engine?.destroy();
  }
  syncPlaygroundUI();
});

function setActiveRadio(container, targetBtn) {
  container.querySelectorAll('[role="radio"]').forEach((btn) => {
    const isSelected = btn === targetBtn;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-checked', String(isSelected));
  });
}

typingGroup?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-preset]');
  if (!btn) return;
  activePreset = btn.dataset.preset;
  setActiveRadio(typingGroup, btn);
  syncPlaygroundUI();
  if (effectsEnabled && engine) {
    const rect = btn.getBoundingClientRect();
    engine.spawn(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, activePreset, '#f1f5f9');
  }
});

clickGroup?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-click-preset]');
  if (!btn) return;
  activeClickPreset = btn.dataset.clickPreset;
  setActiveRadio(clickGroup, btn);
  syncPlaygroundUI();
  if (effectsEnabled && engine) {
    const rect = btn.getBoundingClientRect();
    engine.spawnClick(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, activeClickPreset);
  }
});

cursorGroup?.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-cursor]');
  if (!btn || !playgroundSurface) return;
  activeCursor = btn.dataset.cursor;
  setActiveRadio(cursorGroup, btn);
  syncPlaygroundUI();
  const cursorVal = CURSOR_SVGS[activeCursor] || '';
  playgroundSurface.style.cursor = cursorVal;
  if (playgroundInput) {
    playgroundInput.style.cursor = cursorVal || 'text';
  }
});

function spawnAtCaret() {
  if (!effectsEnabled || !engine || !playgroundInput) return;
  const getCaretCoordinates = globalThis.__PowerMode?.getCaretCoordinates;
  const rect = playgroundInput.getBoundingClientRect();
  if (getCaretCoordinates) {
    const pos = playgroundInput.selectionStart ?? playgroundInput.value.length;
    const coords = getCaretCoordinates(playgroundInput, pos);
    const x = rect.left + coords.left - playgroundInput.scrollLeft;
    const y = rect.top + coords.top - playgroundInput.scrollTop + (coords.height || 18) * 0.5;
    engine.spawn(x, y, activePreset, '#38bdf8');
  } else {
    engine.spawn(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, activePreset, '#38bdf8');
  }
}

playgroundInput?.addEventListener('input', spawnAtCaret);

playgroundSurface?.addEventListener('pointerdown', (event) => {
  if (!effectsEnabled || !engine) return;
  const demoBtn = event.target.closest('[data-demo-click]');
  if (demoBtn) {
    engine.spawnClick(event.clientX, event.clientY, demoBtn.dataset.demoClick);
    return;
  }
  if (event.target.closest('button')) return;
  engine.spawnClick(event.clientX, event.clientY, activeClickPreset);
});

sampleTypeBtn?.addEventListener('click', () => {
  if (!playgroundInput) return;
  const snippet = 'const powerMode = {\n  typingEffect: "Flames",\n  clickEffect: "Ripple",\n  energy: "Maximum Overdrive!"\n};';
  playgroundInput.value = snippet;
  playgroundInput.focus();
  playgroundInput.setSelectionRange(snippet.length, snippet.length);
  spawnAtCaret();
});

clearTypeBtn?.addEventListener('click', () => {
  if (!playgroundInput) return;
  playgroundInput.value = '';
  playgroundInput.focus();
});

/* Showcase Tabs (Accessible Keyboard + Click) */
const tablist = document.querySelector('.tablist[role="tablist"]');
const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"]')] : [];
const panels = [...document.querySelectorAll('.tab-panel[role="tabpanel"]')];

function selectTab(nextTab, moveFocus = false) {
  tabs.forEach((tab, index) => {
    const isSelected = tab === nextTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    if (panels[index]) {
      panels[index].hidden = !isSelected;
    }
  });
  nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (moveFocus) nextTab.focus();
}

tablist?.addEventListener('click', (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) selectTab(tab);
});

tablist?.addEventListener('keydown', (event) => {
  const currentIndex = tabs.indexOf(document.activeElement);
  if (currentIndex === -1) return;
  let nextIndex = null;
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = tabs.length - 1;

  if (nextIndex !== null) {
    event.preventDefault();
    selectTab(tabs[nextIndex], true);
  }
});

/* Lightbox Dialog */
const lightboxDialog = document.getElementById('lightbox-dialog');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

document.addEventListener('click', (event) => {
  const zoomBtn = event.target.closest('.zoom-btn');
  if (!zoomBtn || !lightboxDialog || !lightboxImg || !lightboxCaption) return;
  lightboxImg.src = zoomBtn.dataset.zoomSrc || '';
  lightboxImg.alt = zoomBtn.dataset.zoomAlt || '';
  lightboxCaption.textContent = zoomBtn.dataset.zoomAlt || '';
  lightboxDialog.showModal();
});

lightboxClose?.addEventListener('click', () => {
  lightboxDialog?.close();
});

/* Copy button with Invoker Commands + progressive enhancement fallback */
const copyTimers = new WeakMap();
let lastAnnouncement = '';

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastAnnouncement) message += '\u00A0';
  lastAnnouncement = message;

  if (tip) tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    if (tip) tip.textContent = message;
  });

  copyTimers.set(
    button,
    setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (tip) tip.textContent = '';
    }, 2000)
  );
}

async function copyText(button, target) {
  const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    if (legacyCopy(text)) {
      reportCopy(button, true);
    } else {
      reportCopy(button, false);
    }
  }
}

if ('CommandEvent' in window) {
  document.addEventListener(
    'command',
    (event) => {
      if (event.command.startsWith('--copy') && event.source && event.target) {
        copyText(event.source, event.target);
      }
    },
    true
  );
} else {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command^="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute('commandfor') || '');
    if (target) copyText(button, target);
  });
}
