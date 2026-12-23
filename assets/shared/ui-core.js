(function () {
  if (window.SharedUiCore) return;

  function getPreferredTheme() {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  // Labels of the header and of the shared pieces. English until the page calls setUiLang(lang), which the CV never does.
  var CHROME_LABELS = {
    en: {
      switchToDark: 'Switch to dark theme',
      switchToLight: 'Switch to light theme',
      langSelector: 'Language selector',
      stepDown: 'Decrease',
      stepUp: 'Increase',
      close: 'Close',
      imageViewer: 'Image viewer',
      previousImage: 'Previous image',
      nextImage: 'Next image',
      expandImage: 'Expand image',
      removeImage: 'Remove image',
      sortColumn: 'Sort by this column'
    },
    es: {
      switchToDark: 'Cambiar a tema oscuro',
      switchToLight: 'Cambiar a tema claro',
      langSelector: 'Selector de idioma',
      stepDown: 'Disminuir',
      stepUp: 'Aumentar',
      close: 'Cerrar',
      imageViewer: 'Visor de imágenes',
      previousImage: 'Imagen anterior',
      nextImage: 'Imagen siguiente',
      expandImage: 'Ampliar imagen',
      removeImage: 'Quitar imagen',
      sortColumn: 'Ordenar por esta columna'
    }
  };
  var uiLang = 'en';

  function chromeLabels(lang) {
    return CHROME_LABELS[lang === 'es' ? 'es' : 'en'];
  }

  // One of our own labels, in any language, translated. Null for any other text, so that the labels
  // set by the tool itself are left untouched.
  function translateChromeLabel(text, lang) {
    var target = chromeLabels(lang);
    var langs = Object.keys(CHROME_LABELS);
    for (var i = 0; i < langs.length; i += 1) {
      var source = CHROME_LABELS[langs[i]];
      var keys = Object.keys(source);
      for (var j = 0; j < keys.length; j += 1) {
        if (source[keys[j]] === text) return target[keys[j]];
      }
    }
    return null;
  }

  function relabelChromeAttr(el, attr, lang) {
    var label = el && translateChromeLabel(el.getAttribute(attr), lang);
    if (label) el.setAttribute(attr, label);
  }

  // The windows, viewers, and image cards of the widgets: their buttons, by name or by text, and the name of the viewer.
  function relabelWidgets(lang) {
    document.querySelectorAll('[data-modal-close], [data-modal-prev], [data-modal-next], .lightbox, .preview-actions button').forEach(function (el) {
      relabelChromeAttr(el, 'title', lang);
      relabelChromeAttr(el, 'aria-label', lang);
      var text = el.childElementCount ? null : translateChromeLabel(el.textContent.trim(), lang);
      if (text) el.textContent = text;
    });
  }

  // Texts that are in the page itself in both languages, because the page has no translations of its own or because they
  // come from YAML (front matter, _config.yml):
  //   data-es="…"            the element says the English and carries its Spanish
  //   data-only-lang="es"    block written once per language, with the other one hidden
  // Links with data-keep-lang open in the language of this page.
  var englishTexts = new WeakMap();

  function translatePageTexts(lang) {
    document.querySelectorAll('[data-es]').forEach(function (el) {
      if (!englishTexts.has(el)) englishTexts.set(el, el.textContent);
      el.textContent = lang === 'es' ? el.getAttribute('data-es') : englishTexts.get(el);
    });
    document.querySelectorAll('[data-only-lang]').forEach(function (el) {
      el.hidden = el.getAttribute('data-only-lang') !== lang;
    });
    document.querySelectorAll('a[data-keep-lang]').forEach(function (link) {
      var address = new URL(link.href);
      address.searchParams.set('lang', lang);
      link.href = address.href;
    });
  }

  // Language of the page: its address, its <html lang>, the switch of the header, and the labels of the shared pieces.
  // The texts of the tool itself are of the page shell (tool-shell/page-shell-core.js).
  function setUiLang(lang) {
    uiLang = lang === 'es' ? 'es' : 'en';
    document.documentElement.lang = uiLang;
    var address = new URL(window.location.href);
    address.searchParams.set('lang', uiLang);
    window.history.replaceState({}, '', address.href);
    translatePageTexts(uiLang);
    showLangInSwitcher();
    relabelChromeAttr(document.getElementById('btn-theme'), 'title', uiLang);
    relabelChromeAttr(document.getElementById('btn-theme'), 'aria-label', uiLang);
    relabelWidgets(uiLang);
    document.querySelectorAll('th[data-sort-key]').forEach(function (th) { relabelChromeAttr(th, 'title', uiLang); });
    // After the page has translated its own labels, which name the steppers.
    window.requestAnimationFrame(labelSteppers);
  }

  // Language that the address asks for (?lang=es), English if it does not.
  function readLangFromUrl() {
    return new URLSearchParams(window.location.search).get('lang') === 'es' ? 'es' : 'en';
  }

  // Theme button and language switch. A page has only their places in its header, and they are drawn there as soon as
  // this file loads.
  var SUN = 'M12 4.75a.75.75 0 0 1 .75-.75h0a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75h0a.75.75 0 0 1-.75-.75zm0 13a.75.75 0 0 1 .75-.75h0a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75h0a.75.75 0 0 1-.75-.75zM5.97 6.78a.75.75 0 0 1 1.06 0l1.06 1.06a.75.75 0 1 1-1.06 1.06L5.97 7.84a.75.75 0 0 1 0-1.06zm9.9 9.9a.75.75 0 0 1 1.06 0l1.06 1.06a.75.75 0 1 1-1.06 1.06l-1.06-1.06a.75.75 0 0 1 0-1.06zM4.75 12a.75.75 0 0 1 .75-.75H7a.75.75 0 0 1 0 1.5H5.5a.75.75 0 0 1-.75-.75zm13.5 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5H19a.75.75 0 0 1-.75-.75zM6.78 18.03a.75.75 0 0 1 0-1.06l1.06-1.06a.75.75 0 1 1 1.06 1.06l-1.06 1.06a.75.75 0 0 1-1.06 0zm9.9-9.9a.75.75 0 0 1 0-1.06l1.06-1.06a.75.75 0 0 1 1.06 1.06l-1.06 1.06a.75.75 0 0 1-1.06 0z';
  var MOON = 'M14.5 3.5a.75.75 0 0 1 .92-.73 8.75 8.75 0 1 1-10.65 10.65.75.75 0 0 1 .73-.92A7.25 7.25 0 0 0 14.5 3.5z';

  function drawHeaderControls() {
    var themeHost = document.querySelector('[data-theme-toggle-host]');
    var langHost = document.querySelector('[data-lang-switcher-host]');
    if (themeHost) {
      themeHost.innerHTML = '<button id="btn-theme" class="theme-toggle" type="button">' +
        '<span class="theme-icon sun" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + SUN + '"></path><circle cx="12" cy="12" r="3.75"></circle></svg></span>' +
        '<span class="theme-track" aria-hidden="true"><span class="theme-thumb"></span></span>' +
        '<span class="theme-icon moon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + MOON + '"></path></svg></span>' +
        '</button>';
      showTheme(getPreferredTheme());
    }
    if (langHost) {
      langHost.innerHTML = '<div class="lang-switcher" id="lang-switcher" role="group">' +
        '<button id="btn-en" class="lang-btn" type="button" data-lang="en"><span class="flag-icon flag-gb" aria-hidden="true"></span><span>EN</span></button>' +
        '<button id="btn-es" class="lang-btn" type="button" data-lang="es"><span class="flag-icon flag-es" aria-hidden="true"></span><span>ES</span></button>' +
        '</div>';
      showLangInSwitcher();
    }
  }

  // Restarts the short animation that an element has while it carries the class `is-animating`.
  function animate(element, duration) {
    element.classList.remove('is-animating');
    void element.offsetWidth;
    element.classList.add('is-animating');
    window.setTimeout(function () { element.classList.remove('is-animating'); }, duration);
  }

  function showTheme(theme) {
    var isDark = theme === 'dark';
    var button = document.getElementById('btn-theme');
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme', theme);
    if (!button) return;
    var label = chromeLabels(uiLang)[isDark ? 'switchToLight' : 'switchToDark'];
    button.setAttribute('aria-pressed', String(isDark));
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  // Starts the theme button. onChange(theme) draws again what does not follow the theme by itself, as a canvas.
  function initThemeToggle(onChange) {
    var theme = getPreferredTheme();
    var button = document.getElementById('btn-theme');
    showTheme(theme);
    if (!button) return;
    button.addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', theme);
      showTheme(theme);
      animate(button, 420);
      if (onChange) onChange(theme);
    });
  }

  function showLangInSwitcher() {
    var switcher = document.getElementById('lang-switcher');
    if (!switcher) return;
    var hasChanged = switcher.classList.contains('lang-es') !== (uiLang === 'es');
    switcher.setAttribute('aria-label', chromeLabels(uiLang).langSelector);
    switcher.classList.toggle('lang-es', uiLang === 'es');
    switcher.querySelectorAll('.lang-btn').forEach(function (button) {
      button.classList.toggle('active', button.dataset.lang === uiLang);
    });
    if (hasChanged) animate(switcher, 260);
  }

  // Starts the language switch: onChange(lang) when the visitor chooses the other language. A click between its two
  // buttons counts too.
  function initLangSwitcher(onChange) {
    var switcher = document.getElementById('lang-switcher');
    if (!switcher) return;
    switcher.addEventListener('click', function (event) {
      var button = event.target.closest('.lang-btn');
      var next = button ? button.dataset.lang : (uiLang === 'es' ? 'en' : 'es');
      if (next !== uiLang) onChange(next);
    });
  }

  // Calls listener(lang) every time the page changes language, once it has finished translating itself.
  var langListeners = [];

  function onLangChange(listener) {
    if (!langListeners.length) {
      var current = document.documentElement.lang;
      new MutationObserver(function () {
        var lang = document.documentElement.lang;
        if (lang === current || (lang !== 'es' && lang !== 'en')) return;
        current = lang;
        langListeners.forEach(function (notify) { notify(lang); });
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    langListeners.push(listener);
  }

  // Behaviour common to every [role="tablist"], whoever draws its tabs (SharedTabs, or a tool that writes
  // them again on each change): the arrow keys, Home and End move the focus between tabs, Enter or Space
  // choose one, and the chosen tab is kept in view when the strip scrolls sideways.
  function revealSelectedTab(tablist) {
    var tab = tablist.querySelector('[role="tab"][aria-selected="true"]');
    if (!tab || tablist.scrollWidth <= tablist.clientWidth) return;
    var strip = tablist.getBoundingClientRect();
    var box = tab.getBoundingClientRect();
    var peek = 40; // leaves part of the next tab in view, as a hint that there are more
    if (box.left < strip.left + peek) tablist.scrollLeft += box.left - strip.left - peek;
    else if (box.right > strip.right - peek) tablist.scrollLeft += box.right - strip.right + peek;
  }

  function bindTablists() {
    function tabOf(event) {
      return event.target && typeof event.target.closest === 'function' ? event.target.closest('[role="tab"]') : null;
    }

    // Capture phase: the tool may replace the tabs in its own click handler.
    document.addEventListener('click', function (event) {
      var tab = tabOf(event);
      var tablist = tab && tab.closest('[role="tablist"]');
      if (!tablist) return;
      window.requestAnimationFrame(function () {
        revealSelectedTab(tablist);
        if (tab.isConnected || document.activeElement !== document.body) return;
        var selected = tablist.querySelector('[role="tab"][aria-selected="true"]');
        if (selected) selected.focus({ preventScroll: true });
      });
    }, true);

    document.addEventListener('keydown', function (event) {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(event.key) === -1) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      var tab = tabOf(event);
      var tablist = tab && tab.closest('[role="tablist"]');
      if (!tablist) return;
      var tabs = Array.prototype.filter.call(tablist.querySelectorAll('[role="tab"]'), function (item) {
        return !item.disabled && item.offsetParent !== null;
      });
      var index = tabs.indexOf(tab);
      if (event.key === 'ArrowLeft') index = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
      else index = event.key === 'Home' ? 0 : tabs.length - 1;
      event.preventDefault();
      tabs[index].focus();
    });
  }

  // The two buttons of a stepper are drawn as "−" and "+": they get a name that says what they change.
  function labelSteppers() {
    document.querySelectorAll('[data-step-target]').forEach(function (button) {
      var input = document.getElementById(button.getAttribute('data-step-target'));
      var label = input && input.labels && input.labels[0] ? input.labels[0].textContent.trim() : '';
      var action = chromeLabels(uiLang)[Number(button.getAttribute('data-step')) < 0 ? 'stepDown' : 'stepUp'];
      button.setAttribute('aria-label', label ? action + ': ' + label : action);
    });
  }

  function withinLimits(input, value) {
    var min = input.min === '' ? -Infinity : Number(input.min);
    var max = input.max === '' ? Infinity : Number(input.max);
    // A step of whole numbers, as the one of a field without `step`, is that of something that is counted.
    var isCount = Number.isInteger(Number(input.step || 1));
    return String(Math.max(min, Math.min(max, isCount ? Math.round(value) : value)));
  }

  // Steppers written with widgets/widget_stepper.html: each button adds its step to the input, within the
  // limits of the input, and the page hears about it through the usual `input` and `change` events.
  // In them, and in every number of a `.shared-field`, a value typed out of the limits goes back to them, and an
  // empty field to its first value, before the page reads it.
  function bindSteppers() {
    document.addEventListener('change', function (event) {
      var input = event.target;
      if (!input || !input.matches || !input.matches(':is([data-shared-stepper], .shared-field) input[type="number"]')) return;
      var typed = input.value === '' ? Number(input.defaultValue) : Number(input.value);
      input.value = withinLimits(input, typed || 0);
    }, true);
    document.addEventListener('click', function (event) {
      var button = event.target && typeof event.target.closest === 'function'
        ? event.target.closest('[data-shared-stepper] [data-step-target]')
        : null;
      var input = button && document.getElementById(button.getAttribute('data-step-target'));
      if (!input || input.disabled) return;
      var step = Number(button.getAttribute('data-step')) || 1;
      var next = withinLimits(input, (Number(input.value) || 0) + step);
      if (next === input.value) return;
      input.value = next;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    labelSteppers();
  }

  // Behaviour common to every modal window (`.chart-modal-overlay` and the like), which each tool shows and
  // hides with a class. The tool writes the window and what its close button does; here it gets the rest: the
  // dialog role and its name, the focus inside when it opens and back when it closes, Tab kept within it,
  // Escape and a click on the backdrop (both press the close button), the left and right keys for the arrows of a
  // viewer (`data-modal-prev`, `data-modal-next`), and a page that does not scroll behind.
  var MODAL_OVERLAYS = '.chart-modal-overlay, .modal-overlay, [data-shared-modal]';
  var MODAL_CLOSE = '[data-modal-close]';
  var openModals = [];
  var focusBehindModals = null;

  function isShown(el) {
    return el.getClientRects().length > 0;
  }

  // None while a <dialog> is over the windows, as the color picker: its keys are its own, and Escape closes only it.
  function topModal() {
    if (document.querySelector('dialog[open]')) return null;
    return openModals.length ? openModals[openModals.length - 1] : null;
  }

  function pressModalClose(overlay) {
    var button = overlay.querySelector(MODAL_CLOSE);
    if (button) button.click();
    else overlay.classList.add('hidden');
  }

  function describeModal(overlay) {
    var dialog = overlay.matches('[role="dialog"]')
      ? overlay
      : overlay.querySelector('[role="dialog"]') || overlay.firstElementChild || overlay;
    if (!dialog.hasAttribute('role')) dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    var heading = dialog.querySelector('h1, h2, h3, h4');
    if (heading && !dialog.hasAttribute('aria-labelledby') && !dialog.hasAttribute('aria-label')) {
      if (!heading.id) heading.id = (overlay.id || 'shared-modal') + '-heading';
      dialog.setAttribute('aria-labelledby', heading.id);
    }
    return dialog;
  }

  function syncModal(overlay) {
    var shown = isShown(overlay);
    var index = openModals.indexOf(overlay);
    if (shown === (index !== -1)) return;

    // Some pages also mark the overlay itself as hidden to assistive technology.
    if (overlay.hasAttribute('aria-hidden')) overlay.setAttribute('aria-hidden', String(!shown));

    var root = document.documentElement;
    if (shown) {
      if (!openModals.length && window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
      openModals.push(overlay);
      root.classList.add('shared-modal-open');
      var dialog = describeModal(overlay);
      if (!overlay.contains(document.activeElement)) {
        overlay._sharedModalOpener = document.activeElement;
        var target = overlay.querySelector(MODAL_CLOSE);
        if (!target || !isShown(target)) {
          target = dialog;
          if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
        }
        target.focus({ preventScroll: true });
      } else {
        overlay._sharedModalOpener = focusBehindModals;   // the tool already moved the focus into the window
      }
      return;
    }

    openModals.splice(index, 1);
    if (!openModals.length) {
      root.classList.remove('shared-modal-open');
      root.style.scrollbarGutter = '';
    }
    var opener = overlay._sharedModalOpener;
    overlay._sharedModalOpener = null;
    var active = document.activeElement;
    var focusLost = !active || active === document.body || overlay.contains(active);
    if (focusLost && opener && opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true });
  }

  function bindModal(overlay) {
    if (!overlay || overlay._sharedModalBound) return;
    overlay._sharedModalBound = true;
    new MutationObserver(function () { syncModal(overlay); })
      .observe(overlay, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    overlay.addEventListener('click', function (event) {
      var onBackdrop = event.target === overlay || event.target.hasAttribute('data-modal-backdrop');
      if (onBackdrop && isShown(overlay)) pressModalClose(overlay);
    });
    syncModal(overlay);
  }

  function keepFocusInModal(event) {
    var overlay = topModal();
    var active = document.activeElement;
    // Focus in another floating layer (a color picker opened from the window) is not ours to move.
    if (!overlay || !(overlay.contains(active) || active === document.body)) return;
    var items = Array.prototype.filter.call(
      overlay.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'),
      function (el) { return !el.disabled && el.tabIndex >= 0 && isShown(el); }
    );
    if (!items.length) {
      event.preventDefault();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    var target = null;
    if (!overlay.contains(active)) target = first;
    else if (event.shiftKey && (active === first || active.tabIndex < 0)) target = last;
    else if (!event.shiftKey && active === last) target = first;
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  function pressModalArrow(event) {
    var overlay = topModal();
    if (!overlay || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // In a field or a slider, and between tabs, these keys already do something else.
    if (event.target.closest && event.target.closest('input, select, textarea, [role="tab"]')) return;
    var button = overlay.querySelector(event.key === 'ArrowLeft' ? '[data-modal-prev]' : '[data-modal-next]');
    if (!button || button.disabled || !isShown(button)) return;
    event.preventDefault();
    button.click();
  }

  function bindModals() {
    var escaped = null;
    document.addEventListener('focusin', function (event) {
      if (!openModals.length) focusBehindModals = event.target;
    });
    window.addEventListener('keydown', function (event) {
      if (event.key === 'Tab') keepFocusInModal(event);
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') pressModalArrow(event);
      if (event.key === 'Escape') escaped = topModal();
    }, true);
    // Last in line: a tool that already closes its own window on Escape has done it by now.
    window.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !escaped) return;
      var overlay = escaped;
      escaped = null;
      if (!event.defaultPrevented && isShown(overlay)) pressModalClose(overlay);
    });
    document.querySelectorAll(MODAL_OVERLAYS).forEach(bindModal);
  }

  // A file dropped beside the place for it would make the browser open it and leave the page, with all the work in it.
  function guardFileDrops() {
    ['dragover', 'drop'].forEach(function (name) {
      window.addEventListener(name, function (event) {
        var isFile = event.dataTransfer && Array.from(event.dataTransfer.types).indexOf('Files') !== -1;
        if (!isFile || event.defaultPrevented || event.target.matches && event.target.matches('input[type="file"]')) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'none';
      });
    });
  }

  function createRafScheduler(callback) {
    if (typeof callback !== 'function') {
      return {
        schedule: function () {},
        cancel: function () {},
        isScheduled: function () { return false; }
      };
    }

    var rafId = 0;
    var pending = false;

    function run() {
      rafId = 0;
      if (!pending) return;
      pending = false;
      callback();
      if (pending) schedule();
    }

    function schedule() {
      pending = true;
      if (rafId) return;
      rafId = window.requestAnimationFrame(run);
    }

    function cancel() {
      pending = false;
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function isScheduled() {
      return pending || Boolean(rafId);
    }

    return {
      schedule: schedule,
      cancel: cancel,
      isScheduled: isScheduled
    };
  }

  // Runs something that blocks the page once it has painted what it says about it: two frames later.
  function afterPaint(callback) {
    window.requestAnimationFrame(function () { window.requestAnimationFrame(callback); });
  }

  // Loads a library the first time that it is needed. Returns a promise, the same one for every request of that address;
  // if it fails, the next request tries again.
  var scripts = {};
  function loadScript(src) {
    if (!scripts[src]) {
      scripts[src] = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = src;
        script.onload = function () { resolve(); };
        script.onerror = function () {
          delete scripts[src];
          script.remove();
          reject(new Error('Could not load ' + src));
        };
        document.head.appendChild(script);
      });
    }
    return scripts[src];
  }

  // The sliders of a box (widgets/widget_range_control.html) as one set of values, each under the `key` of its slider.
  //   var edits = SharedUiCore.bindRangeSet('output-edits', function (values) { draw(values); });
  //   edits.get() → { brightness: 10, contrast: 0 }   edits.set({ contrast: 5 })   edits.reset()   edits.setDisabled(true)
  // It writes the value of each slider next to its name, and a double click takes a slider back to its first value.
  // Only what the user does calls the function.
  function bindRangeSet(container, onInput) {
    var box = typeof container === 'string' ? document.getElementById(container) : container;
    var sliders = Array.from(box.querySelectorAll('.shared-range-control input[data-key]'));

    function put(slider, value) {
      slider.value = value;
      slider.closest('.shared-range-control').querySelector('.shared-range-value').textContent =
        slider.value + (slider.dataset.unit || '');
    }

    function get() {
      var values = {};
      sliders.forEach(function (slider) { values[slider.dataset.key] = Number(slider.value); });
      return values;
    }

    sliders.forEach(function (slider) {
      slider.addEventListener('input', function () {
        put(slider, slider.value);
        onInput(get());
      });
      slider.addEventListener('dblclick', function () {
        if (slider.disabled || slider.value === slider.defaultValue) return;
        put(slider, slider.defaultValue);
        onInput(get());
      });
    });

    return {
      get: get,
      set: function (values) {
        sliders.forEach(function (slider) {
          if (slider.dataset.key in values) put(slider, values[slider.dataset.key]);
        });
      },
      reset: function () {
        sliders.forEach(function (slider) { put(slider, slider.defaultValue); });
      },
      setDisabled: function (isDisabled) {
        sliders.forEach(function (slider) { slider.disabled = isDisabled; });
      }
    };
  }

  // Slider with two thumbs, for a range (widgets/widget_range_double.html). They never cross: each one stops next to the
  // other. A press on the bar moves the nearest.
  //   var shown = SharedUiCore.bindRangeDouble('percentiles-shown', function (low, high) { draw(low, high); });
  //   shown.get() → [85, 100]   shown.set(85, 100)
  // Only what the user does calls the function.
  function bindRangeDouble(id, onInput) {
    var box = document.getElementById(id);
    var track = box.querySelector('.range-double-track');
    var inputs = track.querySelectorAll('input');
    var values = box.querySelectorAll('.shared-range-value');
    var min = Number(inputs[0].min);
    var span = Number(inputs[0].max) - min;
    var step = Number(inputs[0].step);
    var held = -1;   // thumb being dragged

    function get() {
      return [Number(inputs[0].value), Number(inputs[1].value)];
    }

    function set(low, high) {
      [low, high].forEach(function (value, thumb) {
        inputs[thumb].value = value;
        values[thumb].textContent = inputs[thumb].value;
        track.style.setProperty(thumb ? '--range-fill-end' : '--range-fill-start', (inputs[thumb].value - min) / span * 100 + '%');
      });
    }

    function move(thumb, value) {
      var now = get();
      now[thumb] = thumb ? Math.max(value, now[0] + step) : Math.min(value, now[1] - step);
      set(now[0], now[1]);
      onInput.apply(null, get());
    }

    function valueAt(event) {
      var bar = track.getBoundingClientRect();
      return min + Math.min(1, Math.max(0, (event.clientX - bar.left) / bar.width)) * span;
    }

    inputs.forEach(function (input, thumb) {
      input.addEventListener('input', function () { move(thumb, Number(input.value)); });
    });
    track.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      var value = valueAt(event);
      var now = get();
      held = Math.abs(value - now[0]) <= Math.abs(value - now[1]) ? 0 : 1;
      inputs[held].focus();
      track.setPointerCapture(event.pointerId);
      move(held, value);
      event.preventDefault();
    });
    track.addEventListener('pointermove', function (event) { if (held !== -1) move(held, valueAt(event)); });
    ['pointerup', 'pointercancel'].forEach(function (name) {
      track.addEventListener(name, function () { held = -1; });
    });

    set.apply(null, get());
    return { get: get, set: set };
  }

  // Group of buttons with one always on (.shared-segmented-group). Each button carries its `data-value`.
  //   var view = SharedUiCore.bindSegmented('items-view', function (value) { draw(value); });
  //   view.set('cumulative') puts another one on and does not call the function; view.get() says which one is.
  function bindSegmented(group, onChange) {
    var el = typeof group === 'string' ? document.getElementById(group) : group;
    if (!el) return null;

    function set(value) {
      el.querySelectorAll('button[data-value]').forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.value === String(value)));
      });
    }

    function get() {
      var pressed = el.querySelector('button[data-value][aria-pressed="true"]');
      return pressed ? pressed.dataset.value : null;
    }

    el.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-value]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      set(button.dataset.value);
      if (onChange) onChange(button.dataset.value);
    });

    return { set: set, get: get };
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Saves what a canvas shows, at its own resolution. Returns a promise that ends when the file is on its way.
  function downloadCanvas(canvas, filename, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) {
          reject(new Error('The image could not be encoded'));
          return;
        }
        downloadBlob(blob, filename);
        resolve();
      }, type || 'image/png', quality);
    });
  }

  // Saves a table (an array of rows) as CSV, quoting only the cells that need it.
  function downloadCsv(rows, filename) {
    var text = rows.map(function (row) {
      return row.map(function (cell) {
        var value = cell === null || cell === undefined ? '' : String(cell);
        return /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;
      }).join(',');
    }).join('\n');
    downloadBlob(new Blob([text + '\n'], { type: 'text/csv;charset=utf-8' }), filename);
  }

  function downloadJson(data, filename) {
    downloadBlob(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }), filename);
  }

  window.SharedUiCore = {
    readLangFromUrl: readLangFromUrl,
    setUiLang: setUiLang,
    onLangChange: onLangChange,
    chromeLabels: chromeLabels,
    initThemeToggle: initThemeToggle,
    initLangSwitcher: initLangSwitcher,
    createRafScheduler: createRafScheduler,
    afterPaint: afterPaint,
    loadScript: loadScript,
    bindRangeSet: bindRangeSet,
    bindRangeDouble: bindRangeDouble,
    bindSegmented: bindSegmented,
    bindModal: bindModal,
    downloadCanvas: downloadCanvas,
    downloadCsv: downloadCsv,
    downloadJson: downloadJson,
  };

  drawHeaderControls();
  bindTablists();

  function bindPage() {
    bindSteppers();
    bindModals();
    guardFileDrops();
    // Chart.js writes its texts in Helvetica unless told otherwise.
    if (window.Chart && window.Chart.defaults) {
      window.Chart.defaults.font.family = window.getComputedStyle(document.body).fontFamily;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindPage);
  else bindPage();
})();
