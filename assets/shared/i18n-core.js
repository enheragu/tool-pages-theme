(function () {
  if (window.SharedI18nCore) return;

  // Translations of a tool, { en: { key: text }, es: { key: text } }, in the language that the address asks for.
  //   var I18n = SharedI18nCore.createI18n(translations);
  //   I18n.t('status', { n: 3 })   text of a key, with 3 in the place of {n}; the key itself if it has no text
  //   I18n.getCopy(lang)           all the texts of a language, the current one by default
  //   I18n.getLang(), I18n.setLang(lang)
  function createI18n(translations) {
    var current = window.SharedUiCore.readLangFromUrl();

    function getCopy(lang) {
      return translations[lang || current];
    }

    function t(key, vars) {
      var text = getCopy()[key];
      if (typeof text !== 'string') return key;
      Object.keys(vars || {}).forEach(function (name) {
        text = text.replaceAll('{' + name + '}', vars[name]);
      });
      return text;
    }

    return {
      getLang: function () { return current; },
      setLang: function (lang) { current = lang === 'es' ? 'es' : 'en'; },
      getCopy: getCopy,
      t: t,
    };
  }

  // Writes the texts of a copy in the elements of the page that name their key:
  //   data-i18n="key"        text
  //   data-i18n-html="key"   text with markup
  //   data-i18n-title, data-i18n-aria-label, data-i18n-placeholder="key"   that attribute
  // An element whose key is not in the copy shows what the page itself says. So a text of the page is written once in
  // English, in the page, and the translations of the tool only need it in Spanish.
  // The page shell calls this on every language change, before the tool writes the texts that depend on its state.
  var ATTRIBUTES = ['title', 'aria-label', 'placeholder'];
  var pageTexts = new WeakMap();   // element → what it said before the first translation, by mark

  function original(el, mark, read) {
    var texts = pageTexts.get(el);
    if (!texts) pageTexts.set(el, texts = {});
    if (!(mark in texts)) texts[mark] = read();
    return texts[mark];
  }

  function applyToDom(copy, root) {
    var scope = root || document;
    ['data-i18n', 'data-i18n-html'].forEach(function (mark) {
      scope.querySelectorAll('[' + mark + ']').forEach(function (el) {
        var written = original(el, mark, function () { return el.innerHTML; });
        var value = copy[el.getAttribute(mark)];
        if (typeof value !== 'string') el.innerHTML = written;
        else if (mark === 'data-i18n') el.textContent = value;
        else el.innerHTML = value;
      });
    });
    ATTRIBUTES.forEach(function (name) {
      var mark = 'data-i18n-' + name;
      scope.querySelectorAll('[' + mark + ']').forEach(function (el) {
        var written = original(el, mark, function () { return el.getAttribute(name) || ''; });
        var value = copy[el.getAttribute(mark)];
        el.setAttribute(name, typeof value === 'string' ? value : written);
      });
    });
  }

  window.SharedI18nCore = {
    createI18n: createI18n,
    applyToDom: applyToDom,
  };
})();
