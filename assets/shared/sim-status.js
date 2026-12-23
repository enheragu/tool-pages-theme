(function () {
  if (window.SharedSimStatus) return;

  // isBusy: true while the page computes, and then the cursor says it too; 'background' while something works
  // apart and the page can still be used.
  function set(elementId, text, isBusy, type) {
    var el = (typeof elementId === 'string')
      ? document.getElementById(elementId)
      : elementId;
    if (!el) return;

    el.textContent = text || '';
    el.classList.toggle('is-busy', !!isBusy);

    el.dataset.type = ['ok', 'warn', 'error'].indexOf(type) === -1 ? '' : type;

    if (document.body) {
      var isPageBusy = !!isBusy && isBusy !== 'background';
      document.body.classList.toggle('sim-is-busy', isPageBusy);
      document.body.setAttribute('aria-busy', String(isPageBusy));
    }
  }

  // How long something took, the same in every tool: 174 ms, 17.3 s, 2 min 5 s.
  function duration(ms) {
    if (ms < 1000) return Math.round(ms) + ' ms';
    if (ms < 60000) return (ms / 1000).toFixed(1) + ' s';
    var seconds = Math.round(ms / 1000);
    return Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' s';
  }

  // A status line that follows the language of the page: it keeps what it says as a key and its variables,
  // and writes it again when the language changes.
  //   var status = SharedSimStatus.create('sim-progress', function (key, vars) { return I18n.t(key, vars); });
  //   status.show('sim_done', { time: SharedSimStatus.duration(174) }, { type: 'ok' });
  //   status.show('running', null, { busy: true, progress: 0.4 });   status.clear();
  // `progress`, from 0 to 1, fills the bar under the line, if the page has one (widgets/widget_run_block.html).
  function create(elementId, translate) {
    var last = null;

    function showProgress(progress) {
      var bar = document.getElementById(elementId + '-bar');
      if (!bar) return;
      var isShown = typeof progress === 'number';
      bar.parentNode.classList.toggle('hidden', !isShown);
      if (isShown) bar.style.width = Math.round(100 * Math.min(1, Math.max(0, progress))) + '%';
    }

    function refresh() {
      if (!last) return;
      set(elementId, translate(last.key, last.vars), last.busy, last.type);
      showProgress(last.progress);
    }

    if (window.SharedUiCore && typeof window.SharedUiCore.onLangChange === 'function') {
      window.SharedUiCore.onLangChange(refresh);
    }

    return {
      show: function (key, vars, options) {
        var opts = options || {};
        last = { key: key, vars: vars, busy: opts.busy, type: opts.type, progress: opts.progress };
        refresh();
      },
      clear: function () {
        last = null;
        set(elementId, '');
        showProgress();
      },
      refresh: refresh,
    };
  }

  window.SharedSimStatus = { set: set, create: create, duration: duration };
})();
