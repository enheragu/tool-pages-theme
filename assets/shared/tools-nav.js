// Menu of the site, and the button back to its landing page. The page says what they have in window.ToolsNavConfig:
//   menuSections        [{ title, items: [{ label, href }] }]
//   menuAriaLabel       name of the menu for screen readers
//   showBackButton, homePath, backLabel
//   preserveLangParam   false if the links do not carry ?lang=
// Each text is a string, or { en, es }.
(function () {

  function getInitialLang() {
    var params = new URLSearchParams(window.location.search || '');
    var lang = (params.get('lang') || document.documentElement.lang || '').toLowerCase();
    return (lang === 'es' || lang === 'en') ? lang : 'en';
  }

  // The language can change without a reload (switch of the header). Every text and address that depends
  // on it is written through `bind`, and written again when the page changes language.
  function createLangBinder(initialLang) {
    var current = initialLang;
    var writers = [];

    if (window.SharedUiCore && typeof window.SharedUiCore.onLangChange === 'function') {
      window.SharedUiCore.onLangChange(function (lang) {
        if (lang === current) return;
        current = lang;
        writers.forEach(function (write) { write(lang); });
      });
    }

    return function bind(write) {
      writers.push(write);
      write(current);
    };
  }

  function localize(value, lang) {
    if (!value || typeof value !== 'object') return value;
    return value[lang] || value.en || Object.values(value)[0] || '';
  }

  function withLang(href, lang, preserveLangParam) {
    if (!preserveLangParam || !href || href.indexOf('#') === 0) return href;
    if (/^https?:\/\//i.test(href)) return href;
    if (href.indexOf('lang=') >= 0) return href;

    var separator = href.indexOf('?') >= 0 ? '&' : '?';
    return href + separator + 'lang=' + encodeURIComponent(lang);
  }

  function isCurrentPath(itemHref) {
    if (!itemHref) return false;
    var pathOnly = itemHref.split('?')[0].replace(/\/+$/, '');
    var current = window.location.pathname.replace(/\/+$/, '');
    return pathOnly === current;
  }

  function buildMenu(config, bindLang) {
    var menu = document.createElement('nav');
    menu.className = 'nav-menu';
    menu.setAttribute('id', 'navMenu');
    bindLang(function (lang) {
      menu.setAttribute('aria-label', localize(config.menuAriaLabel || { en: 'Tools menu', es: 'Menú de herramientas' }, lang));
    });

    (config.menuSections || []).forEach(function (section) {
      var group = document.createElement('div');
      group.className = 'nav-menu-group';

      if (localize(section.title, 'en')) {
        group.classList.add('nav-menu-group--titled');
        var heading = document.createElement('div');
        heading.className = 'nav-menu-group-title';
        bindLang(function (lang) { heading.textContent = localize(section.title, lang); });
        group.appendChild(heading);
      } else {
        group.classList.add('nav-menu-group--untitled');
      }

      section.items.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'nav-menu-item';
        bindLang(function (lang) {
          a.href = withLang(item.href, lang, config.preserveLangParam !== false);
          a.textContent = localize(item.label, lang);
        });
        if (isCurrentPath(item.href)) {
          a.classList.add('active');
        }
        group.appendChild(a);
      });

      menu.appendChild(group);
    });

    return menu;
  }

  function injectBackButton(config, bindLang) {
    if (!config.showBackButton) return;
    if (document.querySelector('.tools-nav-back')) return;

    var headerInner = document.querySelector('.header-inner');
    var titleContainer = document.querySelector('.header-inner > div:first-child');
    if (!headerInner || !titleContainer) return;

    var back = document.createElement('a');
    back.className = 'tools-nav-back';
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6"></path></svg>';
    bindLang(function (lang) {
      var label = localize(config.backLabel || { en: 'Back to landing', es: 'Volver al inicio' }, lang);
      back.href = withLang(config.homePath || '/', lang, config.preserveLangParam !== false);
      back.setAttribute('aria-label', label);
      back.title = label;
    });

    // Inject button directly into header-inner as an absolutely-positioned element.
    // It does not participate in the flex flow, so the title text is never displaced.
    headerInner.insertBefore(back, titleContainer);
    titleContainer.classList.add('has-nav-back');
  }

  function init(userConfig) {
    var config = Object.assign({
      showBackButton: false,
      preserveLangParam: true,
      homePath: '/',
    }, userConfig || {});

    var bindLang = createLangBinder(getInitialLang());
    injectBackButton(config, bindLang);

    if (document.getElementById('hamburgerBtn')) return;

    var langSwitcher = document.querySelector('.lang-switcher');
    var themeToggle = document.getElementById('btn-theme');

    var floatingControls = document.getElementById('toolsNavFloatingControls');
    if (!floatingControls) {
      floatingControls = document.createElement('div');
      floatingControls.className = 'tools-nav-floating-controls';
      floatingControls.id = 'toolsNavFloatingControls';
    }

    var toggle = document.createElement('button');
    toggle.id = 'hamburgerBtn';
    toggle.className = 'hamburger-btn';
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', 'navMenu');
    // The label does not say "open": aria-expanded already tells the state.
    bindLang(function (lang) {
      toggle.setAttribute('aria-label', localize({ en: 'Navigation menu', es: 'Menú de navegación' }, lang));
    });
    toggle.innerHTML = '<span></span><span></span><span></span>';

    var menu = buildMenu(config, bindLang);

    var overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    overlay.id = 'navOverlay';

    function closeMenu() {
      if (!menu.classList.contains('open')) return;
      // Back to the button: the link that had the focus is about to be hidden.
      if (menu.contains(document.activeElement)) toggle.focus();
      toggle.classList.remove('open');
      menu.classList.remove('open');
      overlay.classList.remove('open');
      floatingControls.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (themeToggle) {
        themeToggle.setAttribute('aria-hidden', 'true');
        themeToggle.setAttribute('tabindex', '-1');
      }
    }

    function openMenu() {
      toggle.classList.add('open');
      menu.classList.add('open');
      overlay.classList.add('open');
      floatingControls.classList.add('menu-open');
      toggle.setAttribute('aria-expanded', 'true');
      if (themeToggle) {
        themeToggle.removeAttribute('aria-hidden');
        themeToggle.removeAttribute('tabindex');
      }
      var firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', function () {
      if (menu.classList.contains('open')) closeMenu();
      else openMenu();
    });
    toggle.setAttribute('aria-expanded', 'false');

    overlay.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
    menu.addEventListener('click', function (event) {
      if (event.target && event.target.closest('a.nav-menu-item')) closeMenu();
    });

    if (langSwitcher) floatingControls.appendChild(langSwitcher);
    if (themeToggle) {
      themeToggle.classList.add('tools-nav-theme-float');
      themeToggle.setAttribute('aria-hidden', 'true');
      themeToggle.setAttribute('tabindex', '-1');
      floatingControls.appendChild(themeToggle);
    }
    floatingControls.appendChild(toggle);
    document.body.appendChild(floatingControls);
    document.body.appendChild(menu);
    document.body.appendChild(overlay);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(window.ToolsNavConfig); });
  else init(window.ToolsNavConfig);
})();
