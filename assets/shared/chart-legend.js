(function () {
  if (window.SharedChartLegend) return;

  function getTokenColor(name, fallback) {
    var bodyValue = document.body ? getComputedStyle(document.body).getPropertyValue(name).trim() : '';
    if (bodyValue) return bodyValue;
    var rootValue = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return rootValue || fallback;
  }

  function getChartTheme() {
    return {
      text: getTokenColor('--clr-text', 'currentColor'),
      grid: getTokenColor('--clr-chart-grid', getTokenColor('--clr-border', 'currentColor')),
      area: getTokenColor('--clr-chart-bg', getTokenColor('--clr-surface', 'transparent')),
    };
  }

  function getSemanticColor(dataName, fallbacks) {
    var chain = Array.isArray(fallbacks) ? fallbacks : [];
    var value = getTokenColor('--clr-data-' + dataName, '');
    if (value) return value;
    for (var i = 0; i < chain.length; i++) {
      value = getTokenColor(chain[i], '');
      if (value) return value;
    }
    return getTokenColor('--clr-primary', 'currentColor');
  }

  function getDataColors() {
    return {
      gray: getSemanticColor('gray', ['--pal-gray', '--clr-muted']),
      blue: getSemanticColor('blue', ['--pal-blue', '--clr-primary']),
      green: getSemanticColor('green', ['--pal-green']),
      purple: getSemanticColor('purple', ['--pal-purple', '--clr-primary-h']),
      yellow: getSemanticColor('amber', ['--pal-amber']),
      red: getSemanticColor('red', ['--pal-red', '--clr-danger']),
      cyan: getSemanticColor('cyan', ['--pal-cyan', '--pal-blue', '--clr-primary']),
    };
  }

  function blendHex(color, mixColor, ratio) {
    var c = String(color || '').trim();
    var m = String(mixColor || '').trim();
    if (!/^#[0-9a-f]{6}$/i.test(c) || !/^#[0-9a-f]{6}$/i.test(m)) return c || color;
    var t = Math.max(0, Math.min(1, Number(ratio)));
    var cr = parseInt(c.slice(1, 3), 16);
    var cg = parseInt(c.slice(3, 5), 16);
    var cb = parseInt(c.slice(5, 7), 16);
    var mr = parseInt(m.slice(1, 3), 16);
    var mg = parseInt(m.slice(3, 5), 16);
    var mb = parseInt(m.slice(5, 7), 16);
    var rr = Math.round(cr * (1 - t) + mr * t);
    var rg = Math.round(cg * (1 - t) + mg * t);
    var rb = Math.round(cb * (1 - t) + mb * t);
    return '#' + rr.toString(16).padStart(2, '0') + rg.toString(16).padStart(2, '0') + rb.toString(16).padStart(2, '0');
  }

  function normalizeHex(color) {
    var c = String(color || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(c)) {
      return '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    }
    return c;
  }

  function getDataPalette() {
    var colors = getDataColors();
    var base = [colors.blue, colors.green, colors.yellow, colors.red, colors.purple, colors.gray, colors.cyan]   // series order of the GUI palette
      .map(normalizeHex)
      .filter(Boolean);

    var extras = [
      // extended GUI palette (color_constants.py), series 8-16
      '#cd5500',
      '#01c201',
      '#1621c3',
      '#9a00a2',
      '#8c564b',
      '#da3c98',
      '#7f7f7f',
      '#bcbd22',
      '#17becf'
    ];

    var unique = [];
    function pushUnique(color) {
      var c = normalizeHex(color);
      if (!c) return;
      if (unique.indexOf(c) !== -1) return;
      unique.push(c);
    }

    base.forEach(pushUnique);
    extras.forEach(pushUnique);

    var variants = unique.slice();
    var lightMix = '#ffffff';
    var darkMix = '#10141d';
    var distinctPoolSize = variants.length;
    for (var i = 0; i < unique.length; i++) {
      variants.push(blendHex(unique[i], lightMix, 0.22));
      variants.push(blendHex(unique[i], darkMix, 0.2));
    }

    var filtered = variants.map(normalizeHex).filter(Boolean);
    return filtered.slice(0, distinctPoolSize).concat(filtered.slice(distinctPoolSize));
  }

  function withAlpha(color, alpha) {
    if (typeof color !== 'string') return color;
    var a = Number(alpha);
    if (!Number.isFinite(a)) a = 1;
    if (a < 0) a = 0;
    if (a > 1) a = 1;

    var hex = color.trim();
    if (/^#[0-9a-f]{3}$/i.test(hex)) {
      hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    }
    if (/^#[0-9a-f]{6}$/i.test(hex)) {
      var r = parseInt(hex.slice(1, 3), 16);
      var g = parseInt(hex.slice(3, 5), 16);
      var b = parseInt(hex.slice(5, 7), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }
    var rgb = hex.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+\s*)?\)$/i);
    if (rgb) {
      return 'rgba(' + rgb[1] + ',' + rgb[2] + ',' + rgb[3] + ',' + a + ')';
    }
    return color;
  }

  function buildLinearScale(title, min, max, overrides) {
    var theme = getChartTheme();
    // Ticks only at round values: Chart.js also writes one at each end of the axis, rounded to the decimals of
    // the rest, and an axis from -0.06 to 1.06 would read "-0.1 0.0 ... 1.0 1.1".
    var ticks = { color: theme.text, padding: 6, includeBounds: false };
    var scale = {
      type: 'linear',
      title: {
        display: !!title,   // an empty title would still take its room
        text: title,
        color: theme.text,
        padding: { top: 4, bottom: 8 }
      },
      grid: { color: theme.grid },
      border: { color: theme.grid },
    };
    if (typeof min === 'number') scale.min = min;
    if (typeof max === 'number') scale.max = max;
    Object.assign(scale, overrides || {});
    scale.ticks = Object.assign(ticks, (overrides && overrides.ticks) || {});
    return scale;
  }

  function buildCategoryScale(title, overrides) {
    var theme = getChartTheme();
    var scale = Object.assign({
      title: {
        display: !!title,
        text: title,
        color: theme.text,
        padding: { top: 4, bottom: 8 }
      },
      grid: { color: theme.grid },
      border: { color: theme.grid },
    }, overrides || {});
    scale.ticks = Object.assign({ color: theme.text, padding: 6 }, (overrides && overrides.ticks) || {});
    return scale;
  }

  // Text in the place of a chart that has nothing to draw. Without a text, it goes away.
  function setEmptyNote(canvas, text) {
    var box = canvas && canvas.parentElement;
    if (!box) return;
    var note = box.querySelector('.shared-plot-empty');
    if (!text) {
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement('p');
      note.className = 'shared-plot-empty';
      box.appendChild(note);
    }
    note.textContent = text;
  }

  // The legend shows a circle per series. That would hide what tells some curves apart, so these show their stroke:
  // the ones of a chart where some are dashed, and the ones drawn over points or bars.
  function isCurve(chart, dataset) {
    return (dataset.type || chart.config.type) === 'line';
  }

  function hasStrokes(chart) {
    var datasets = (chart && chart.data && chart.data.datasets) || [];
    var curves = datasets.filter(function (ds) { return isCurve(chart, ds); });
    return curves.length > 0 && (curves.length < datasets.length || hasDashes(chart));
  }

  function hasDashes(chart) {
    return chart.data.datasets.some(function (ds) { return Array.isArray(ds.borderDash) && ds.borderDash.length > 0; });
  }

  function buildLabels(options) {
    var opts = options || {};
    var pointStyle = opts.pointStyle || 'circle';
    var boxSize = Number(opts.boxSize) || 10;
    var pointStyleWidth = Number.isFinite(Number(opts.pointStyleWidth))
      ? Number(opts.pointStyleWidth)
      : boxSize;
    if (pointStyle === 'circle') pointStyleWidth = boxSize;
    var padding = Number(opts.padding) || 10;
    var lineHeight = Number(opts.lineHeight) || 1;

    var result = {
      color: function () { return getTokenColor('--clr-text', 'currentColor'); },
      usePointStyle: true,
      pointStyle: pointStyle,
      boxWidth: boxSize,
      boxHeight: boxSize,
      padding: padding,
      font: { size: 11, lineHeight: lineHeight },
    };
    if (pointStyle !== 'circle') {
      result.pointStyleWidth = pointStyleWidth;
      return result;
    }
    // Room for the dashes, only without circles, which would be stretched to the same width.
    result.pointStyleWidth = function (context) {
      var chart = context.chart;
      var onlyCurves = chart.data.datasets.every(function (ds) { return isCurve(chart, ds); });
      return onlyCurves && hasStrokes(chart) ? 26 : undefined;
    };
    result.generateLabels = function (chart) {
      var items = window.Chart.defaults.plugins.legend.labels.generateLabels(chart);
      if (!hasStrokes(chart)) return items;
      return items.map(function (item) {
        var dataset = chart.data.datasets[item.datasetIndex];
        if (!isCurve(chart, dataset)) return item;
        return Object.assign(item, { pointStyle: 'line', lineWidth: 2, lineDash: dataset.borderDash || [] });
      });
    };
    return result;
  }

  // The series keeps its colors and the others fade. Without a series (-1), all of them have their colors back.
  function highlightSeries(chart, activeDatasetIndex) {
    if (!chart || !chart.data || !Array.isArray(chart.data.datasets)) return;
    var datasets = chart.data.datasets;
    var hasActive = Number.isFinite(activeDatasetIndex) && activeDatasetIndex >= 0;

    datasets.forEach(function (ds) {
      if (!ds) return;
      if (!ds._legendHoverOriginal) {
        ds._legendHoverOriginal = {
          borderColor: ds.borderColor,
          backgroundColor: ds.backgroundColor,
          pointBackgroundColor: ds.pointBackgroundColor,
        };
      }
    });

    datasets.forEach(function (ds, idx) {
      if (!ds || !ds._legendHoverOriginal) return;
      var active = !hasActive || idx === activeDatasetIndex;
      var orig = ds._legendHoverOriginal;

      if (active) {
        ds.borderColor = orig.borderColor;
        ds.backgroundColor = orig.backgroundColor;
        ds.pointBackgroundColor = orig.pointBackgroundColor;
      } else {
        if (typeof orig.borderColor === 'string') ds.borderColor = withAlpha(orig.borderColor, 0.22);
        if (typeof orig.backgroundColor === 'string') ds.backgroundColor = withAlpha(orig.backgroundColor, 0.22);
        if (typeof orig.pointBackgroundColor === 'string') ds.pointBackgroundColor = withAlpha(orig.pointBackgroundColor, 0.22);
      }
    });

    chart.update('none');
  }

  // Legend of a chart: pointing at a series fades the others.
  //   display, position, onClick, onHover, onLeave   as in Chart.js
  //   labels                                         changes over those of buildLabels, which takes these same options
  function createLegendOptions(options) {
    var opts = options || {};
    var labels = Object.assign(
      {},
      buildLabels(opts),
      opts.labels || {}
    );

    var legend = {
      display: opts.display !== false,
      labels: labels,
    };

    if (opts.position) legend.position = opts.position;
    if (typeof opts.onClick === 'function') legend.onClick = opts.onClick;

    legend.onHover = function (_event, item, legendInstance) {
      if (typeof opts.onHover === 'function') {
        opts.onHover(_event, item, legendInstance);
      }
      if (!legendInstance || !legendInstance.chart) return;
      var idx = item && Number.isFinite(item.datasetIndex) ? item.datasetIndex : -1;
      highlightSeries(legendInstance.chart, idx);
    };

    legend.onLeave = function (_event, item, legendInstance) {
      if (typeof opts.onLeave === 'function') {
        opts.onLeave(_event, item, legendInstance);
      }
      if (!legendInstance || !legendInstance.chart) return;
      highlightSeries(legendInstance.chart, -1);
    };

    return legend;
  }

  // Legend in HTML, out of the canvas: however many series there are, the plot keeps its height, and the keyboard
  // reaches the entries. It is for one chart, or for several that draw the same series. It shows what the legend of the
  // first one would show, and the pointer, the focus, and the click do in all of them what their own legends would do.
  //   SharedChartLegend.renderLegend(element, [chartA, chartB])
  // The mark of an entry is a circle, a line, a square, or a diamond, after the `pointStyle` of its label.
  // Call it each time that the charts are drawn. It also takes away the legends inside them.
  function renderLegend(element, charts) {
    var all = [].concat(charts || []).filter(Boolean);
    element.replaceChildren();
    if (!all.length) return;

    all.forEach(function (chart) {
      if (chart.options.plugins.legend.display === false) return;
      chart.options.plugins.legend.display = false;
      chart.update('none');
    });

    function listEntries() {
      var labels = all[0].options.plugins.legend.labels;
      var entries = labels.generateLabels(all[0]);
      if (typeof labels.filter !== 'function') return entries;
      return entries.filter(function (entry) { return labels.filter(entry, all[0].data); });
    }

    function tell(action, event, position) {
      if (!all[0].canvas) return;   // destroyed: an entry with the focus loses it when a new legend replaces this one
      var entry = listEntries()[position];
      all.forEach(function (chart) {
        var legend = chart.options.plugins.legend;
        if (typeof legend[action] === 'function') legend[action](event, entry, { chart: chart });
      });
    }

    listEntries().forEach(function (entry, position) {
      var isSeries = entry.datasetIndex >= 0;   // not so the entry that stands for all the fitted curves
      var isLine = entry.pointStyle === 'line';
      var item = document.createElement(isSeries ? 'button' : 'span');
      var swatch = document.createElement('span');
      item.className = 'shared-chart-legend-item';
      swatch.className = 'shared-chart-legend-swatch shared-chart-legend-swatch--' + (entry.pointStyle || 'circle');
      swatch.style.borderColor = entry.strokeStyle;
      if (!isLine) swatch.style.background = entry.fillStyle;
      else if (entry.lineDash && entry.lineDash.length) swatch.style.borderStyle = 'dashed';
      item.append(swatch, entry.text);

      function enter(event) { tell('onHover', event, position); }
      function leave(event) { tell('onLeave', event, position); }
      item.addEventListener('pointerenter', enter);
      item.addEventListener('pointerleave', leave);
      if (isSeries) {
        item.type = 'button';
        item.setAttribute('aria-pressed', String(!entry.hidden));
        item.addEventListener('focus', enter);
        item.addEventListener('blur', leave);
        item.addEventListener('click', function (event) {
          tell('onClick', event, position);
          item.setAttribute('aria-pressed', String(!listEntries()[position].hidden));
        });
      }
      element.appendChild(item);
    });
  }

  // Tooltip of a chart: enabled (true by default), filter, callbacks, mode, and intersect, as in Chart.js.
  function createTooltipOptions(options) {
    var opts = options || {};
    var tooltip = {
      enabled: opts.enabled !== false,
    };

    if (typeof opts.filter === 'function') tooltip.filter = opts.filter;
    if (opts.callbacks) tooltip.callbacks = opts.callbacks;
    if (opts.mode) tooltip.mode = opts.mode;
    if (typeof opts.intersect === 'boolean') tooltip.intersect = opts.intersect;

    return tooltip;
  }

  function createTooltipCallbacks(options) {
    var opts = options || {};
    var callbacks = Object.assign({}, opts.callbacks || {});
    if (typeof opts.label === 'function') callbacks.label = opts.label;
    return callbacks;
  }

  // The same, with `label` as a function of its own: (item) => text of the line of a series.
  function createTooltipLabelOptions(options) {
    var opts = options || {};
    var tooltipOpts = Object.assign({}, opts);
    delete tooltipOpts.label;
    delete tooltipOpts.callbacks;
    var callbacks = createTooltipCallbacks(opts);
    if (Object.keys(callbacks).length) tooltipOpts.callbacks = callbacks;
    return createTooltipOptions(tooltipOpts);
  }

  function getLayoutPadding(overrides) {
    return Object.assign({ top: 3, right: 8, left: 6, bottom: 3 }, overrides || {});
  }

  // Options of a chart, with the colors of the theme and no animation.
  //   scales, plugins, interaction, parsing          as in Chart.js
  //   theme                                          that of getChartTheme(), if it is already at hand
  //   layoutPadding                                  changes over the space around the plot
  //   animation, responsive, maintainAspectRatio, locale
  function buildChartOptions(config) {
    var opts = config || {};
    var theme = opts.theme || getChartTheme();
    var out = {
      // Numbers with a decimal point, as in the tables and inputs of the tools, in both languages.
      // Without it, Chart.js follows the browser and a chart may read "4,2" next to a table with "4.2".
      locale: opts.locale || 'en-US',
      responsive: opts.responsive !== false,
      maintainAspectRatio: opts.maintainAspectRatio === true,
      animation: typeof opts.animation === 'undefined' ? false : opts.animation,
      layout: { padding: getLayoutPadding(opts.layoutPadding) },
      color: theme.text,
      plugins: Object.assign({}, opts.plugins || {}),
      scales: Object.assign({}, opts.scales || {}),
    };
    if (opts.interaction) out.interaction = opts.interaction;
    if (typeof opts.parsing !== 'undefined') out.parsing = opts.parsing;
    return out;
  }

  window.SharedChartLegend = {
    getTokenColor: getTokenColor,
    getChartTheme: getChartTheme,
    getDataColors: getDataColors,
    getDataPalette: getDataPalette,
    withAlpha: withAlpha,
    buildLinearScale: buildLinearScale,
    buildCategoryScale: buildCategoryScale,
    setEmptyNote: setEmptyNote,
    buildLabels: buildLabels,
    createLegendOptions: createLegendOptions,
    renderLegend: renderLegend,
    createTooltipOptions: createTooltipOptions,
    createTooltipLabelOptions: createTooltipLabelOptions,
    buildChartOptions: buildChartOptions,
  };
})();
