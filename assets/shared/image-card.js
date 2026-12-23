/**
 * SharedImageCard – a picture with its buttons on top (widgets/widget_image_card.html): the user chooses a file, drops
 * it on the card, or enlarges or removes the picture. The same card without a file input shows a result of the tool.
 *
 *   const card = SharedImageCard.create({
 *     canvasId:   'preview-rgb',
 *     fileNameId: 'file-name-rgb',            // element with the name of the picture (optional)
 *     dragTarget: element,                    // a larger place to drop the file on (optional, the card by default)
 *     draw:       (canvas, picture) => { },   // how to draw it (optional, whole and centered by default)
 *     onLoad:     (picture, name, origin) => { },   // origin: 'file', given by the user, or 'url'
 *     onClear:    () => { },
 *     onExpand:   (picture) => { },
 *     onError:    (name) => { },              // the picture asked for could not be read
 *   });
 *
 *   card.loadUrl('media/example.jpg', 'Example');
 *   card.setImage(picture, 'Result');         // a picture of the tool itself: it does not call onLoad
 *   card.setExample(true);                    // the picture is an example that cannot be removed, and a click enlarges it
 *   card.redraw();  card.clear();
 *   card.getBitmap();  card.getFileName();  card.hasImage();
 *
 * The last picture asked for is the one that stays: a slower one that was still loading is dropped.
 */
window.SharedImageCard = (() => {
  'use strict';

  /** Draw a picture whole and centered in a canvas that keeps its size. */
  function drawLetterboxed(canvas, picture) {
    const ctx = canvas.getContext('2d');
    const scale = Math.min(canvas.width / picture.width, canvas.height / picture.height);
    const width = picture.width * scale;
    const height = picture.height * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(picture, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  function create(config) {
    const { draw = drawLetterboxed, onLoad, onClear, onExpand, onError } = config;
    const canvas = document.getElementById(config.canvasId);
    const frame = canvas.closest('.preview-wrap');
    const fileInput = frame.querySelector('input[type="file"]');
    const clearButton = frame.querySelector('.btn-preview-delete');
    const expandButton = frame.querySelector('.btn-preview-expand');
    const fileNameEl = config.fileNameId ? document.getElementById(config.fileNameId) : null;

    let bitmap = null;
    let fileName = '';
    let isExample = false;
    let request = 0;

    // ── What the card shows ───────────────────────────────────────

    function redraw() {
      if (bitmap) draw(canvas, bitmap);
    }

    function show(picture, name) {
      bitmap = picture;
      fileName = name || '';
      redraw();
      if (fileNameEl) fileNameEl.textContent = fileName;
      frame.classList.add('has-image');
    }

    function clear() {
      request += 1;
      bitmap = null;
      fileName = '';
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      if (fileNameEl) fileNameEl.textContent = '';
      frame.classList.remove('has-image');
      if (onClear) onClear();
    }

    function setImage(picture, name) {
      request += 1;
      show(picture, name);
    }

    function setExample(value) {
      isExample = value;
      frame.classList.toggle('is-example', value);
    }

    // ── Loading ───────────────────────────────────────────────────

    /** Wait for a picture and show it, unless another one has been asked for in the meantime. */
    function load(promise, name, origin) {
      const current = ++request;
      promise.then(
        (picture) => {
          if (current !== request) return;
          show(picture, name);
          if (onLoad) onLoad(picture, name, origin);
        },
        (error) => {
          console.warn('[SharedImageCard] The picture could not be read:', name, error);
          if (current === request && onError) onError(name);
        },
      );
    }

    function loadFile(file) {
      const blob = window.SharedHeicLoader ? window.SharedHeicLoader.toBlob(file) : Promise.resolve(file);
      load(blob.then((data) => createImageBitmap(data)), file.name, 'file');
    }

    function loadUrl(url, name) {
      const picture = new Image();
      picture.crossOrigin = 'anonymous';
      picture.src = url;
      load(picture.decode().then(() => createImageBitmap(picture).catch(() => picture)), name || url.split('/').pop(), 'url');
    }

    // ── What the user does ────────────────────────────────────────

    function expand() {
      if (bitmap && onExpand) onExpand(bitmap);
    }

    if (clearButton) clearButton.addEventListener('click', clear);
    if (expandButton) expandButton.addEventListener('click', expand);

    // A click on the picture chooses another file. If the picture is a result of the tool, or an example, it enlarges it.
    canvas.addEventListener('click', () => (fileInput && !isExample ? fileInput.click() : expand()));

    if (fileInput) {
      const target = config.dragTarget || frame;

      fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (file) loadFile(file);
        fileInput.value = '';   // or choosing the same file again would do nothing
      });

      target.addEventListener('dragover', (event) => {
        event.preventDefault();
        frame.classList.add('drag-over');
      });
      target.addEventListener('dragleave', (event) => {
        if (!target.contains(event.relatedTarget)) frame.classList.remove('drag-over');
      });
      target.addEventListener('drop', (event) => {
        event.preventDefault();
        frame.classList.remove('drag-over');
        const file = event.dataTransfer.files[0];
        if (file) loadFile(file);
      });
    }

    return {
      loadUrl,
      loadFile,
      setImage,
      setExample,
      redraw,
      clear,
      getBitmap: () => bitmap,
      getFileName: () => fileName,
      hasImage: () => bitmap !== null,
    };
  }

  return { create };
})();
