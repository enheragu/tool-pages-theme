// Viewer of one picture, or of a list of them, on the markup of widgets/widget_lightbox.html (`with_lightbox: true`).
//   var viewer = SharedLightbox.create('my-lightbox');
//   viewer.open([{ src: 'a.jpg', alt, caption, className }], index);              pictures that are files
//   viewer.open([{ draw: function (canvas) { … }, alt, caption }], index);        pictures that the tool draws, in a
//                                                                                 viewer with `media='canvas'`
//   viewer.redraw();   the picture on view has changed     viewer.media   the <img> or <canvas>     viewer.isOpen()
// `caption` is a text or a node; `className` is an extra class of that picture. The focus, Escape, the arrow keys, and
// the click beside the picture come from ui-core.js, which presses the buttons bound here.
(function () {
  if (window.SharedLightbox) return;

  function create(overlayId) {
    var overlay = document.getElementById(overlayId);
    var media = overlay.querySelector('.lightbox-content');
    var caption = overlay.querySelector('.lightbox-caption');
    var counter = overlay.querySelector('.lightbox-counter');
    var baseClass = media.className;
    var items = [];
    var current = -1;

    function around(index) {
      return (index + items.length) % items.length;
    }

    function load(item, done) {
      var loader = new Image();
      loader.onload = loader.onerror = done || null;
      loader.src = item.src;
    }

    function describe(item) {
      if (media.tagName === 'IMG') {
        media.alt = item.alt || '';
      } else {
        media.setAttribute('role', 'img');
        media.setAttribute('aria-label', item.alt || (typeof item.caption === 'string' ? item.caption : ''));
      }
      media.className = baseClass + (item.className ? ' ' + item.className : '');
      caption.replaceChildren(item.caption || '');
      counter.textContent = items.length > 1 ? (current + 1) + ' / ' + items.length : '';
    }

    function show(index) {
      var item = items[around(index)];
      current = around(index);
      if (item.draw) {
        overlay.classList.add('active');   // before drawing, which may depend on the size of the canvas on the screen
        item.draw(media);
        describe(item);
        return;
      }

      // The last picture goes away at once, so that it is never seen with the caption of the next one.
      overlay.classList.add('active', 'is-loading');
      media.removeAttribute('src');
      describe(item);

      load(item, function () {
        if (items[current] !== item) return;
        media.src = item.src;
        overlay.classList.remove('is-loading');
        if (items.length > 1) [current - 1, current + 1].map(around).forEach(function (i) { load(items[i]); });
      });
    }

    function close() {
      overlay.classList.remove('active', 'is-loading');
      if (media.tagName === 'IMG') media.removeAttribute('src');
      current = -1;
    }

    overlay.querySelector('[data-modal-close]').addEventListener('click', close);
    overlay.querySelector('[data-modal-prev]').addEventListener('click', function () { show(current - 1); });
    overlay.querySelector('[data-modal-next]').addEventListener('click', function () { show(current + 1); });

    return {
      open: function (list, index) {
        items = [].concat(list);
        overlay.querySelectorAll('.lightbox-nav').forEach(function (arrow) { arrow.hidden = items.length < 2; });
        show(index || 0);
      },
      redraw: function () {
        if (current !== -1 && items[current].draw) items[current].draw(media);
      },
      close: close,
      isOpen: function () { return current !== -1; },
      media: media
    };
  }

  window.SharedLightbox = { create: create };
})();
