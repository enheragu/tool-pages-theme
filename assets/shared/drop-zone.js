(function () {
  if (window.SharedDropZone) return;

  // Box to drop files on (widgets/widget_drop_zone.html). A click on it, or on its button, opens the file picker.
  //   SharedDropZone.bind('dif-drop-zone', function (files) { read(files[0]); });
  function bind(zone, onFiles) {
    var el = typeof zone === 'string' ? document.getElementById(zone) : zone;
    if (!el) return;
    var input = el.querySelector('input[type="file"]');

    function take(list) {
      var files = Array.from(list || []);
      if (files.length) onFiles(files);
    }

    el.addEventListener('dragover', function (event) {
      if (event.dataTransfer.types.indexOf('Files') === -1) return;   // something of the page itself
      event.preventDefault();
      el.classList.add('drag-over');
    });

    el.addEventListener('dragleave', function (event) {
      if (!el.contains(event.relatedTarget)) el.classList.remove('drag-over');
    });

    el.addEventListener('drop', function (event) {
      event.preventDefault();
      el.classList.remove('drag-over');
      take(event.dataTransfer.files);
    });

    if (!input) return;

    el.addEventListener('click', function (event) {
      if (event.target === input) return;
      var control = event.target.closest('button, a, label, select');
      if (control && !control.hasAttribute('data-drop-zone-browse')) return;
      input.click();
    });

    input.addEventListener('change', function () {
      var files = Array.from(input.files);
      // Empty again, or choosing the same file twice in a row would do nothing.
      input.value = '';
      take(files);
    });
  }

  window.SharedDropZone = { bind: bind };
})();
