(function () {
  if (window.SharedFooter) return;

  var labels = {
    en: { reportProblem: 'Report problem' },
    es: { reportProblem: 'Reportar problema' }
  };

  function detectLang() {
    var params = new URLSearchParams(window.location.search || '');
    var fromQuery = (params.get('lang') || '').toLowerCase();
    if (fromQuery === 'en' || fromQuery === 'es') return fromQuery;
    var htmlLang = (document.documentElement.lang || '').toLowerCase();
    return htmlLang === 'es' ? 'es' : 'en';
  }

  function updateReportProblem(lang) {
    var link = document.getElementById('footer-report-problem');
    if (!link) return;
    link.textContent = (labels[lang] || labels.en).reportProblem;
  }

  // Credit lines rendered by the theme (tool_footer_credit.html) carry both labels.
  function updateCredits(lang) {
    var credits = document.querySelectorAll('[data-tool-credit]');
    Array.prototype.forEach.call(credits, function (credit) {
      var label = credit.querySelector('.footer-credit-label');
      if (!label) return;
      var text = credit.getAttribute('data-label-' + lang) || credit.getAttribute('data-label-en');
      if (text) label.textContent = text;
    });
  }

  // Funding block (widgets/widget_funding.html): each text carries both languages.
  function updateFunding(lang) {
    var nodes = document.querySelectorAll('[data-funding-en]');
    Array.prototype.forEach.call(nodes, function (node) {
      var text = node.getAttribute('data-funding-' + lang) || node.getAttribute('data-funding-en');
      if (text) node.textContent = text;
    });
  }

  function updateRelatedWorkVisibility() {
    var root = document.getElementById('related-work-root');
    if (!root) return;
    var hasContent = root.children.length > 0 || root.textContent.trim().length > 0;
    root.classList.toggle('hidden', !hasContent);
  }

  function watchRelatedWork() {
    var root = document.getElementById('related-work-root');
    if (!root || root.__sharedFooterObserverAttached) return;
    var observer = new MutationObserver(updateRelatedWorkVisibility);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    root.__sharedFooterObserverAttached = true;
  }

  function setLang(lang) {
    var normalized = lang === 'es' ? 'es' : 'en';
    updateReportProblem(normalized);
    updateCredits(normalized);
    updateFunding(normalized);
    updateRelatedWorkVisibility();
    watchRelatedWork();
  }

  function init() {
    setLang(detectLang());
  }

  window.SharedFooter = { init: init, setLang: setLang };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
