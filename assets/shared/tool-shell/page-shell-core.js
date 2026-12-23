// Starts the page of a tool: theme, language, the texts of its translations, and the references of its footer.
(function () {
  if (window.SharedToolPageShell) return;

  var Ui = window.SharedUiCore;

  // Box "Citing and related work" of the footer, from the assets/related-work.json of the site.
  function showRelatedWork(toolId, lang) {
    window.SharedRelatedWork.init({
      root: document.getElementById('related-work-root'),
      toolId: toolId,
      lang: lang,
      siteUrl: window.SharedSite.base + '/assets/related-work.json',
      publicationsUrl: window.SharedSite.publicationsUrl
    });
  }

  // Options, all of them optional:
  //   toolId               name of the tool in assets/related-work.json. Without it there is no box of references
  //   i18nApi              translations of the tool (SharedI18nCore.createI18n)
  //   onApplyLanguage(copy, lang)   writes the texts that depend on the state of the tool
  //   onApplyTheme(theme)  draws again what does not follow the theme by itself, as a canvas
  // Returns { applyLanguage() }, which writes all the texts again.
  function initToolPage(options) {
    var opts = options || {};
    var i18n = opts.i18nApi;
    var lang = Ui.readLangFromUrl();

    // First the texts of the page and of its shared pieces, and then those that the tool writes by itself.
    function applyLanguage() {
      var copy = i18n ? i18n.getCopy(lang) : null;
      Ui.setUiLang(lang);
      [window.SharedConsentBanner, window.SharedColorPicker].forEach(function (piece) {
        if (piece) piece.setLang(lang);
      });
      if (copy) window.SharedI18nCore.applyToDom(copy);
      if (opts.onApplyLanguage) opts.onApplyLanguage(copy, lang);
      if (opts.toolId) showRelatedWork(opts.toolId, lang);
      document.documentElement.classList.remove('i18n-pending');   // see tool_head_bootstrap.html
    }

    Ui.initThemeToggle(opts.onApplyTheme);
    Ui.initLangSwitcher(function (next) {
      lang = next;
      if (i18n) i18n.setLang(lang);
      applyLanguage();
    });
    applyLanguage();

    return { applyLanguage: applyLanguage };
  }

  window.SharedToolPageShell = { initToolPage: initToolPage };
})();
