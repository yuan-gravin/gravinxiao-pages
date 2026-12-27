const selector = [
  'a[href]', 'area[href]', 'button', 'input', 'select', 'textarea',
  'iframe', 'audio[controls]', 'video[controls]', 'summary', '[tabindex]',
  '[contenteditable]:not([contenteditable="false"])',
].join(',');

const activeTraps = new WeakMap();

function tabbableElements(container) {
  const win = container.ownerDocument.defaultView;
  const elements = [...container.querySelectorAll(selector)].filter(element =>
    !element.matches(':disabled') && !element.closest('[inert]') &&
    element.getClientRects().length > 0 && win.getComputedStyle(element).visibility === 'visible' &&
    tabOrder(element) >= 0
  );

  const radios = elements.filter(element => element.matches('input[type="radio"][name]') && element.name);
  return elements.filter(element => {
    if (!radios.includes(element)) return true;
    const group = radios.filter(radio => radio.name === element.name && radio.form === element.form);
    return element === (group.find(radio => radio.checked) ?? group[0]);
  }).sort((a, b) => (tabOrder(a) || Infinity) - (tabOrder(b) || Infinity));
}

function tabOrder(element) {
  if (element.hasAttribute('tabindex')) return element.tabIndex;
  if (element.hasAttribute('contenteditable') && element.isContentEditable) {
    return element.parentElement?.isContentEditable ? -1 : 0;
  }
  return element.tabIndex;
}

export function trapFocus(container, { onClose, restoreTarget } = {}) {
  const doc = container.ownerDocument;
  const previous = restoreTarget ?? doc.activeElement;
  const stack = activeTraps.get(doc) ?? [];
  activeTraps.set(doc, stack);
  stack.push(release);

  let addedTabIndex = false;
  let released = false;

  function focusFallback() {
    const first = tabbableElements(container)[0];
    if (first) {
      first.focus();
      return;
    }
    if (!container.hasAttribute('tabindex') && container.tabIndex < 0) {
      container.setAttribute('tabindex', '-1');
      addedTabIndex = true;
    }
    container.focus({ preventScroll: true });
  }

  function onKeyDown(event) {
    if (stack[stack.length - 1] !== release || event.defaultPrevented || event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      try {
        if (onClose) onClose();
        else if (container.localName === 'dialog' && container.open) container.close();
      } finally {
        release();
      }
      return;
    }
    if (event.key !== 'Tab') return;

    event.preventDefault();
    const elements = tabbableElements(container);
    if (!elements.length) {
      focusFallback();
      return;
    }
    const index = elements.indexOf(doc.activeElement);
    const next = index < 0
      ? (event.shiftKey ? elements.length - 1 : 0)
      : (index + (event.shiftKey ? -1 : 1) + elements.length) % elements.length;
    elements[next].focus();
  }

  function onFocusIn(event) {
    if (stack[stack.length - 1] === release &&
        !container.contains(event.target) && !event.composedPath().includes(container)) {
      focusFallback();
    }
  }

  function release() {
    if (released) return;
    released = true;
    const wasActive = stack[stack.length - 1] === release;
    stack.splice(stack.indexOf(release), 1);
    doc.removeEventListener('keydown', onKeyDown);
    doc.removeEventListener('focusin', onFocusIn);
    if (addedTabIndex && container.getAttribute('tabindex') === '-1') {
      container.removeAttribute('tabindex');
    }
    if (wasActive && previous?.isConnected) previous.focus?.({ preventScroll: true });
  }

  doc.addEventListener('keydown', onKeyDown);
  doc.addEventListener('focusin', onFocusIn);
  if (!container.contains(doc.activeElement)) focusFallback();

  return release;
}

const viewportProperty = '--gravin-viewport-height';
let removeViewportFallback;

export function applyDynamicViewportFallback() {
  if (window.CSS?.supports('height', '100dvh')) return () => {};
  if (removeViewportFallback) return removeViewportFallback;

  const style = document.documentElement.style;
  const previous = style.getPropertyValue(viewportProperty);
  const priority = style.getPropertyPriority(viewportProperty);
  const update = () => style.setProperty(viewportProperty, `${window.innerHeight}px`);
  update();
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  removeViewportFallback = () => {
    window.removeEventListener('resize', update);
    window.removeEventListener('pageshow', update);
    if (previous) style.setProperty(viewportProperty, previous, priority);
    else style.removeProperty(viewportProperty);
    removeViewportFallback = undefined;
  };

  return removeViewportFallback;
}
