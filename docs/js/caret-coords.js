(() => {
  const ns = (globalThis.__PowerMode = globalThis.__PowerMode || {});

  const NON_TEXT_INPUT_TYPES = new Set([
    'password',
    'checkbox',
    'radio',
    'range',
    'file',
    'button',
    'submit',
    'reset',
    'color',
    'hidden',
    'image',
  ]);

  const MIRROR_STYLE_PROPS = [
    'boxSizing',
    'width',
    'height',
    'overflowX',
    'overflowY',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'fontStyle',
    'fontVariant',
    'fontWeight',
    'fontStretch',
    'fontSize',
    'fontSizeAdjust',
    'lineHeight',
    'fontFamily',
    'textAlign',
    'textTransform',
    'textIndent',
    'textDecoration',
    'letterSpacing',
    'wordSpacing',
    'tabSize',
  ];

  let mirrorDiv = null;

  function getMirrorDiv() {
    if (mirrorDiv && document.body?.contains(mirrorDiv)) {
      return mirrorDiv;
    }
    mirrorDiv = document.createElement('div');
    mirrorDiv.id = '__power-mode-caret-mirror';
    Object.assign(mirrorDiv.style, {
      position: 'fixed',
      top: '-9999px',
      left: '-9999px',
      visibility: 'hidden',
      pointerEvents: 'none',
      whiteSpace: 'pre-wrap',
      wordWrap: 'break-word',
      overflow: 'hidden',
    });
    (document.body || document.documentElement).appendChild(mirrorDiv);
    return mirrorDiv;
  }

  /**
   * Returns true if the element is a safe, text-editable target.
   * Explicitly excludes password fields for security and privacy.
   */
  function isEditableTarget(el) {
    if (!el || !(el instanceof HTMLElement)) return false;
    if (el.hasAttribute('disabled') || el.hasAttribute('readonly')) return false;

    if (el instanceof HTMLInputElement) {
      const type = (el.type || 'text').toLowerCase();
      if (NON_TEXT_INPUT_TYPES.has(type)) return false;
      const autocomplete = (el.getAttribute('autocomplete') || '').toLowerCase();
      if (autocomplete.includes('password')) return false;
      return true;
    }

    if (el instanceof HTMLTextAreaElement) {
      return true;
    }

    return el.isContentEditable;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getInputCaretCoords(el, color) {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);

    if (el.selectionStart == null) {
      return {
        x: rect.left + Math.min(rect.width * 0.5, 40),
        y: rect.top + rect.height * 0.5,
        color,
      };
    }

    const mirror = getMirrorDiv();
    const isInput = el instanceof HTMLInputElement;

    for (const prop of MIRROR_STYLE_PROPS) {
      mirror.style[prop] = style[prop];
    }

    mirror.style.whiteSpace = isInput ? 'pre' : 'pre-wrap';
    mirror.style.overflowWrap = isInput ? 'normal' : 'break-word';
    mirror.style.top = `${rect.top}px`;
    mirror.style.left = `${rect.left}px`;

    const caretPos = el.selectionStart;
    mirror.textContent = el.value.slice(0, caretPos);

    const marker = document.createElement('span');
    marker.textContent = el.value.slice(caretPos, caretPos + 1) || '\u200b';
    mirror.appendChild(marker);

    const markerRect = marker.getBoundingClientRect();
    const rawX = markerRect.left - el.scrollLeft;
    const rawY = markerRect.top - el.scrollTop + markerRect.height * 0.5;

    return {
      x: clamp(rawX, rect.left + 2, rect.right - 2),
      y: clamp(rawY, rect.top + 2, rect.bottom - 2),
      color,
    };
  }

  function getContentEditableCaretCoords(el, color) {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0).cloneRange();
      range.collapse(true);

      const rects = range.getClientRects();
      const rect = rects.length > 0 ? rects[0] : range.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0 || rect.top > 0 || rect.left > 0)) {
        return {
          x: rect.left,
          y: rect.top + (rect.height || 16) * 0.5,
          color,
        };
      }
    }

    const hostRect = el.getBoundingClientRect();
    return {
      x: hostRect.left + 12,
      y: hostRect.top + Math.min(hostRect.height * 0.5, 20),
      color,
    };
  }

  /**
   * Computes viewport (x, y) coordinates and text color for the current caret.
   */
  function getCaretCoordinates(el) {
    if (!isEditableTarget(el)) return null;
    const color = getComputedStyle(el).color || '#ffffff';

    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      return getInputCaretCoords(el, color);
    }

    return getContentEditableCaretCoords(el, color);
  }

  ns.isEditableTarget = isEditableTarget;
  ns.getCaretCoordinates = getCaretCoordinates;
})();
