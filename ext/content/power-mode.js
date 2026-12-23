(() => {
  const ns = (globalThis.__PowerMode = globalThis.__PowerMode || {});
  if (ns.initialized) return;
  ns.initialized = true;

  const DEFAULT_CONFIG = {
    enabled: true,
    preset: 'particles',
    clickPreset: 'ripple',
    maxParticles: 150,
    cursorId: null,
    cursorDataUrl: null,
    cursorPointerUrl: null,
  };

  let config = { ...DEFAULT_CONFIG };
  let cursorStyleEl = null;
  let lastBurstAt = 0;

  const engine = new ns.ParticleEngine(config.maxParticles);

  function applyCursor(arrowUrl, pointerUrl) {
    if (!arrowUrl) {
      if (cursorStyleEl) {
        cursorStyleEl.remove();
        cursorStyleEl = null;
      }
      return;
    }

    if (!cursorStyleEl || !document.head?.contains(cursorStyleEl)) {
      cursorStyleEl = document.createElement('style');
      cursorStyleEl.id = '__power-mode-cursor-style';
      (document.head || document.documentElement).appendChild(cursorStyleEl);
    }

    const pointer = pointerUrl || arrowUrl;
    cursorStyleEl.textContent = `
      html, body, body * {
        cursor: url("${arrowUrl}") 4 4, auto !important;
      }
      a, a *,
      button, button *,
      [role="button"], [role="button"] *,
      input[type="submit"], input[type="button"], input[type="reset"],
      select, summary, label[for] {
        cursor: url("${pointer}") 10 2, pointer !important;
      }
    `;
  }

  function handleTypingBurst(target) {
    if (!config.enabled || !config.preset) return;
    if (!ns.isEditableTarget(target)) return;

    const now = performance.now();
    if (now - lastBurstAt < 18) return;
    lastBurstAt = now;

    const coords = ns.getCaretCoordinates(target);
    if (coords) {
      engine.spawn(coords.x, coords.y, config.preset, coords.color);
    }
  }

  function onInput(event) {
    handleTypingBurst(event.target);
  }

  function onKeyDown(event) {
    if (event.key === 'Enter' || event.key === 'Backspace') {
      handleTypingBurst(event.target);
    }
  }

  function onPointerDown(event) {
    if (!config.enabled || !config.clickPreset) return;
    if (event.button !== 0) return;
    engine.spawnClick(event.clientX, event.clientY, config.clickPreset);
  }

  function applyConfig(next) {
    config = { ...DEFAULT_CONFIG, ...next };
    engine.setMaxParticles(config.maxParticles);
    applyCursor(
      config.enabled ? config.cursorDataUrl : null,
      config.enabled ? config.cursorPointerUrl : null
    );
    if (!config.enabled) {
      engine.destroy();
    }
  }

  async function init() {
    try {
      const stored = await chrome.storage.sync.get(Object.keys(DEFAULT_CONFIG));
      applyConfig(stored);
    } catch {
      applyConfig(DEFAULT_CONFIG);
    }

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') return;
      const updated = { ...config };
      for (const [key, change] of Object.entries(changes)) {
        updated[key] = change.newValue;
      }
      applyConfig(updated);
    });

    document.addEventListener('input', onInput, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);
  }

  init();
})();
