/* ── SharedColorPicker ───────────────────────────────────────────────────────── *
 * Window to choose a color (widgets/widget_color_picker.html), as '#RRGGBB'.
 *   SharedColorPicker.bindButton(id, { color, opacity, onChange })
 *     — a button (class `shared-color-button`) that shows a color and opens the window to change it. With `opacity`
 *       (0-100) the window has that slider too. Returns { get, set }: get() → { color, opacity }, and
 *       set(color, opacity) does not call onChange(color, opacity)
 *   SharedColorPicker.open(color, onChange, { opacity })
 *     — the window alone. onChange(color, opacity) is called on every change
 *   SharedColorPicker.hexToRgb(color)  → [r, g, b]
 *   SharedColorPicker.setLang(lang)    called by the page shell
 * ─────────────────────────────────────────────────────────────────────────────*/
(function () {
  'use strict';

  // ── Color math ──────────────────────────────────────────────────────────────

  function rgbToHex(r, g, b) {
    var c = function (v) { return Math.max(0, Math.min(255, Math.round(+v || 0))).toString(16).padStart(2, '0'); };
    return ('#' + c(r) + c(g) + c(b)).toUpperCase();
  }

  function hexToRgb(hex) {
    var h = String(hex || '#808080').trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }

  function rgbToHsv(r, g, b) {
    var rn = r / 255, gn = g / 255, bn = b / 255;
    var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    var delta = max - min, h = 0;
    if (delta) {
      if (max === rn)      h = ((gn - bn) / delta) % 6;
      else if (max === gn) h = (bn - rn) / delta + 2;
      else                 h = (rn - gn) / delta + 4;
      h = Math.round(h * 60);
      if (h < 0) h += 360;
    }
    return { h: h, s: max ? (delta / max) * 100 : 0, v: max * 100 };
  }

  function hsvToRgb(h, s, v) {
    var hh = ((+h % 360) + 360) % 360;
    var ss = Math.max(0, Math.min(100, +s)) / 100;
    var vv = Math.max(0, Math.min(100, +v)) / 100;
    var c = vv * ss, x = c * (1 - Math.abs(((hh / 60) % 2) - 1)), m = vv - c;
    var r1 = 0, g1 = 0, b1 = 0;
    if      (hh < 60)  { r1 = c; g1 = x; }
    else if (hh < 120) { r1 = x; g1 = c; }
    else if (hh < 180) { g1 = c; b1 = x; }
    else if (hh < 240) { g1 = x; b1 = c; }
    else if (hh < 300) { r1 = x; b1 = c; }
    else               { r1 = c; b1 = x; }
    return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
  }

  // ── Internal state ───────────────────────────────────────────────────────────

  var _hsv = { h: 0, s: 0, v: 100 };
  var _onChange   = null;
  var _withOpacity = false;
  var _opacity    = 100;
  var _bound = false;
  var _d = null;

  function _dom() {
    if (_d) return _d;
    _d = {
      dialog:      document.getElementById('shared-color-picker-dialog'),
      sv:          document.getElementById('shared-cp-sv'),
      svThumb:     document.getElementById('shared-cp-sv-thumb'),
      hue:         document.getElementById('shared-cp-hue'),
      r:           document.getElementById('shared-cp-r'),
      g:           document.getElementById('shared-cp-g'),
      b:           document.getElementById('shared-cp-b'),
      hex:         document.getElementById('shared-cp-hex'),
      close:       document.getElementById('shared-cp-close'),
      opacityWrap: document.getElementById('shared-cp-opacity-wrap'),
      opacity:     document.getElementById('shared-cp-opacity'),
      opacityVal:  document.getElementById('shared-cp-opacity-val')
    };
    return _d;
  }

  function _syncUI() {
    var d = _dom();
    if (!d.sv) return;
    d.sv.style.setProperty('--picker-hue', _hsv.h + 'deg');
    d.svThumb.style.left = _hsv.s + '%';
    d.svThumb.style.top  = (100 - _hsv.v) + '%';
    d.sv.setAttribute('aria-valuenow', String(Math.round(_hsv.s)));
    d.sv.setAttribute('aria-valuetext', 'S ' + Math.round(_hsv.s) + ' V ' + Math.round(_hsv.v));
    if (document.activeElement !== d.hue) d.hue.value = String(Math.round(_hsv.h));
    var rgb = hsvToRgb(_hsv.h, _hsv.s, _hsv.v);
    if (document.activeElement !== d.r) d.r.value = String(rgb[0]);
    if (document.activeElement !== d.g) d.g.value = String(rgb[1]);
    if (document.activeElement !== d.b) d.b.value = String(rgb[2]);
    var hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
    if (document.activeElement !== d.hex) d.hex.value = hex;
    // Update opacity slider gradient to reflect current color
    if (d.opacity && document.activeElement !== d.opacity) d.opacity.value = String(_opacity);
    if (d.opacityVal) d.opacityVal.textContent = _opacity + '%';
    if (d.opacity) d.opacity.style.setProperty('--opacity-swatch', hex);
  }

  function _emit() {
    _syncUI();
    if (_onChange) {
      var rgb = hsvToRgb(_hsv.h, _hsv.s, _hsv.v);
      var hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
      if (_withOpacity) { _onChange(hex, _opacity); } else { _onChange(hex); }
    }
  }

  function _bind() {
    if (_bound) return;
    _bound = true;
    var d = _dom();
    if (!d.dialog) return;

    d.close && d.close.addEventListener('click', function () { d.dialog.close(); });
    d.dialog.addEventListener('cancel', function (e) { e.preventDefault(); d.dialog.close(); });
    d.dialog.addEventListener('click', function (e) { if (e.target === d.dialog) d.dialog.close(); });

    if (d.sv) {
      d.sv.addEventListener('pointerdown', function (e) {
        function move(ev) {
          var rect = d.sv.getBoundingClientRect();
          _hsv.s = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100));
          _hsv.v = Math.max(0, Math.min(100, (1 - (ev.clientY - rect.top) / rect.height) * 100));
          _emit();
        }
        move(e);
        var up = function () { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });

      d.sv.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 5 : 1, changed = false;
        if (e.key === 'ArrowLeft')  { _hsv.s = Math.max(0,   _hsv.s - step); changed = true; }
        if (e.key === 'ArrowRight') { _hsv.s = Math.min(100, _hsv.s + step); changed = true; }
        if (e.key === 'ArrowUp')    { _hsv.v = Math.min(100, _hsv.v + step); changed = true; }
        if (e.key === 'ArrowDown')  { _hsv.v = Math.max(0,   _hsv.v - step); changed = true; }
        if (!changed) return;
        e.preventDefault();
        _emit();
      });
    }

    d.hue && d.hue.addEventListener('input', function () {
      _hsv.h = Number(this.value) || 0;
      _emit();
    });

    [d.r, d.g, d.b].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        var r = +d.r.value, g = +d.g.value, b = +d.b.value;
        if (isNaN(r) || isNaN(g) || isNaN(b)) return;
        _hsv = rgbToHsv(r, g, b);
        _emit();
      });
    });

    d.hex && d.hex.addEventListener('input', function () {
      var val = this.value.trim();
      if (!/^#[0-9A-Fa-f]{6}$/.test(val)) return;
      var rgb = hexToRgb(val);
      _hsv = rgbToHsv(rgb[0], rgb[1], rgb[2]);
      _emit();
    });

    var chips = d.dialog.querySelectorAll('.palette-chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var rgb = hexToRgb(this.dataset.paletteColor);
        _hsv = rgbToHsv(rgb[0], rgb[1], rgb[2]);
        _emit();
      });
    });

    d.opacity && d.opacity.addEventListener('input', function () {
      _opacity = Math.max(0, Math.min(100, Math.round(Number(this.value) || 0)));
      if (d.opacityVal) d.opacityVal.textContent = _opacity + '%';
      _emit();
    });
  }

  // ── Public API ───────────────────────────────────────────────────────────────

  // Built-in widget labels. Page shells call setLang(lang) before the tool applies
  // its own copy, so a tool that sets a custom title or label still wins.
  var LABELS = {
    en: { title: 'Choose a color', close: 'Close', map: 'Color map', hue: 'Hue', opacity: 'Opacity',
          palette: 'Palette', red: 'Red', green: 'Green', blue: 'Blue', hex: 'HEX' },
    es: { title: 'Elegir un color', close: 'Cerrar', map: 'Mapa de color', hue: 'Tono', opacity: 'Opacidad',
          palette: 'Paleta', red: 'Rojo', green: 'Verde', blue: 'Azul', hex: 'HEX' }
  };

  function setLang(lang) {
    var t = LABELS[lang === 'es' ? 'es' : 'en'];
    var byId = function (id) { return document.getElementById(id); };
    if (!byId('shared-color-picker-dialog')) return;
    var setText = function (id, value) { var el = byId(id); if (el) el.textContent = value; };
    var setAttrs = function (id, value, withTitle) {
      var el = byId(id);
      if (!el) return;
      el.setAttribute('aria-label', value);
      if (withTitle) el.setAttribute('title', value);
    };
    setText('shared-cp-title', t.title);
    setAttrs('shared-cp-close', t.close, true);
    setText('shared-cp-lbl-map', t.map);
    setText('shared-cp-lbl-hue', t.hue);
    setText('shared-cp-lbl-opacity', t.opacity);
    setText('shared-cp-lbl-palette', t.palette);
    setAttrs('shared-cp-hue', t.hue);
    setAttrs('shared-cp-opacity', t.opacity);
    setAttrs('shared-cp-r', t.red);
    setAttrs('shared-cp-g', t.green);
    setAttrs('shared-cp-b', t.blue);
    setAttrs('shared-cp-hex', t.hex);
  }

  // open(initialHex, onChange)
  // open(initialHex, onChange, { opacity: 0-100 })
  // onChange(hex) or onChange(hex, opacity) when options.opacity passed
  function open(initialHex, onChange, options) {
    var d = _dom();
    if (!d.dialog) return;
    _onChange     = onChange || null;
    _withOpacity  = !!(options && options.opacity !== undefined);
    _opacity      = _withOpacity ? Math.max(0, Math.min(100, Math.round(+options.opacity || 0))) : 100;
    var rgb = hexToRgb(initialHex || '#FF0000');
    _hsv = rgbToHsv(rgb[0], rgb[1], rgb[2]);
    _bind();
    if (d.opacityWrap) d.opacityWrap.classList.toggle('hidden', !_withOpacity);
    _syncUI();
    if (!d.dialog.open) d.dialog.showModal();
  }

  function bindButton(id, options) {
    var button = document.getElementById(id);
    var color, opacity;

    function set(nextColor, nextOpacity) {
      color = nextColor.toUpperCase();
      if (nextOpacity !== undefined) opacity = nextOpacity;
      button.style.setProperty('--swatch', opacity === undefined
        ? color
        : 'rgb(' + hexToRgb(color).join(' ') + ' / ' + opacity + '%)');
    }

    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', function () {
      open(color, function (nextColor, nextOpacity) {
        set(nextColor, nextOpacity);
        options.onChange(color, opacity);
      }, { opacity: opacity });
    });
    set(options.color, options.opacity);

    return { get: function () { return { color: color, opacity: opacity }; }, set: set };
  }

  window.SharedColorPicker = {
    setLang: setLang,
    open: open,
    bindButton: bindButton,
    hexToRgb: hexToRgb
  };
})();
