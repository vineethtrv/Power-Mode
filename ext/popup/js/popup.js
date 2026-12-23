import { CURSORS } from '../data/cursor.js';
import { DEFAULT_CONFIG, PRESETS, CLICK_PRESETS } from '../../shared/defaults.js';

const PRESET_ICONS = {
  particles: '✨',
  fireworks: '🎆',
  flames: '🔥',
  magic: '🪄',
  rift: '⚡',
};

const CLICK_ICONS = {
  ripple: '💧',
  spark: '⚡',
  confetti: '🎉',
  magic: '🪄',
  pulse: '💫',
};

document.addEventListener('DOMContentLoaded', async () => {
  const mainEl = document.getElementById('pm-main');
  const enabledEl = document.getElementById('pm-enabled');
  const statusBadgeEl = document.getElementById('pm-status-badge');
  const presetGridEl = document.getElementById('pm-preset-grid');
  const activePresetLabelEl = document.getElementById('pm-active-preset-label');
  const resetTypingBtn = document.getElementById('reset-typing-btn');
  const previewInputEl = document.getElementById('pm-preview-input');
  const clickGridEl = document.getElementById('pm-click-grid');
  const activeClickLabelEl = document.getElementById('pm-active-click-label');
  const resetClickBtn = document.getElementById('reset-click-btn');
  const cursorGridEl = document.getElementById('cursor-grid');
  const resetCursorBtn = document.getElementById('reset-cursor-btn');
  const selectedCursorPreview = document.getElementById('selected-cursor-preview');
  const selectedCursorLabel = document.getElementById('selected-cursor-label');

  const stored = await chrome.storage.sync.get({
    ...DEFAULT_CONFIG,
    cursorDataUrl: null,
    cursorPointerUrl: null,
  });

  let activePreset = stored.preset !== undefined ? stored.preset : DEFAULT_CONFIG.preset;
  let activeClickPreset = stored.clickPreset !== undefined ? stored.clickPreset : DEFAULT_CONFIG.clickPreset;
  const previewEngine = globalThis.__PowerMode?.ParticleEngine
    ? new globalThis.__PowerMode.ParticleEngine(100)
    : null;

  async function saveSetting(patch) {
    await chrome.storage.sync.set(patch);
  }

  function updateEnabledUI(enabled) {
    enabledEl.checked = enabled;
    statusBadgeEl.textContent = enabled ? 'Active' : 'Paused';
    statusBadgeEl.classList.toggle('paused', !enabled);
    mainEl.classList.toggle('is-disabled', !enabled);
  }

  function spawnPreviewBurst(x, y) {
    if (!previewEngine || !enabledEl.checked || !activePreset) return;
    previewEngine.spawn(x, y, activePreset, '#f1f3f5');
  }

  function spawnClickPreviewBurst(x, y) {
    if (!previewEngine || !enabledEl.checked || !activeClickPreset) return;
    previewEngine.spawnClick(x, y, activeClickPreset);
  }

  function renderPresetChips() {
    presetGridEl.innerHTML = '';
    const activeItem = PRESETS.find((p) => p.id === activePreset);
    activePresetLabelEl.textContent = activeItem ? activeItem.label : 'None';
    resetTypingBtn.disabled = !activeItem;

    PRESETS.forEach((p) => {
      const isActive = p.id === activePreset;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${isActive ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(isActive));

      const icon = document.createElement('span');
      icon.className = 'preset-icon';
      icon.textContent = PRESET_ICONS[p.id] || '✨';

      const label = document.createElement('span');
      label.textContent = p.label;

      btn.append(icon, label);
      btn.addEventListener('click', async () => {
        activePreset = p.id;
        renderPresetChips();
        await saveSetting({ preset: p.id });

        const rect = btn.getBoundingClientRect();
        spawnPreviewBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
      });
      presetGridEl.appendChild(btn);
    });
  }

  function renderClickChips() {
    clickGridEl.innerHTML = '';
    const activeItem = CLICK_PRESETS.find((p) => p.id === activeClickPreset);
    activeClickLabelEl.textContent = activeItem ? activeItem.label : 'None';
    resetClickBtn.disabled = !activeItem;

    CLICK_PRESETS.forEach((p) => {
      const isActive = p.id === activeClickPreset;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${isActive ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(isActive));

      const icon = document.createElement('span');
      icon.className = 'preset-icon';
      icon.textContent = CLICK_ICONS[p.id] || '💧';

      const label = document.createElement('span');
      label.textContent = p.label;

      btn.append(icon, label);
      btn.addEventListener('click', async (e) => {
        activeClickPreset = p.id;
        renderClickChips();
        await saveSetting({ clickPreset: p.id });

        const rect = btn.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width * 0.5;
        const y = e.clientY || rect.top + rect.height * 0.5;
        spawnClickPreviewBurst(x, y);
      });
      clickGridEl.appendChild(btn);
    });
  }

  function markSelectedCursor(cursorId, dataUrl) {
    cursorGridEl.querySelectorAll('.cursor-item').forEach((b) => {
      const selected = b.dataset.ref === cursorId;
      b.classList.toggle('selected', selected);
      b.setAttribute('aria-selected', String(selected));
    });

    if (cursorId && dataUrl) {
      selectedCursorPreview.src = dataUrl;
      selectedCursorPreview.classList.remove('hidden');
      selectedCursorLabel.textContent = cursorId.replace('cursor-', '#');
      resetCursorBtn.disabled = false;
    } else {
      selectedCursorPreview.removeAttribute('src');
      selectedCursorPreview.classList.add('hidden');
      selectedCursorLabel.textContent = 'Default';
      resetCursorBtn.disabled = true;
    }
  }

  updateEnabledUI(Boolean(stored.enabled));
  renderPresetChips();
  renderClickChips();

  resetTypingBtn.addEventListener('click', async () => {
    activePreset = null;
    renderPresetChips();
    await saveSetting({ preset: null });
  });

  resetClickBtn.addEventListener('click', async () => {
    activeClickPreset = null;
    renderClickChips();
    await saveSetting({ clickPreset: null });
  });

  enabledEl.addEventListener('change', async () => {
    const enabled = enabledEl.checked;
    updateEnabledUI(enabled);
    await saveSetting({ enabled });
    if (enabled) {
      chrome.runtime.sendMessage({ action: 'INJECT_OPEN_TABS' });
    } else {
      previewEngine?.destroy();
    }
  });

  previewInputEl.addEventListener('input', () => {
    const rect = previewInputEl.getBoundingClientRect();
    const offset = Math.min(previewInputEl.value.length * 7 + 14, rect.width - 14);
    spawnPreviewBurst(rect.left + offset, rect.top + rect.height * 0.5);
  });

  resetCursorBtn.addEventListener('click', async () => {
    await saveSetting({ cursorId: null, cursorDataUrl: null, cursorPointerUrl: null });
    markSelectedCursor(null, null);
  });

  CURSORS.forEach((cursor) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cursor-item';
    btn.dataset.ref = cursor.id;
    btn.setAttribute('role', 'option');
    btn.title = `Use ${cursor.id}`;
    btn.style.setProperty('--cursor', `url("${cursor.arrow}")`);

    btn.addEventListener('click', async () => {
      await saveSetting({
        cursorId: cursor.id,
        cursorDataUrl: cursor.arrow,
        cursorPointerUrl: cursor.pointer,
      });
      markSelectedCursor(cursor.id, cursor.arrow);
    });

    const img = document.createElement('img');
    img.src = cursor.arrow;
    img.alt = cursor.id;
    btn.appendChild(img);
    cursorGridEl.appendChild(btn);
  });

  markSelectedCursor(stored.cursorId, stored.cursorDataUrl);
});
