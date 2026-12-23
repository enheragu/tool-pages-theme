/* ── SharedHeicLoader ────────────────────────────────────────────────────────── *
 * Photos in HEIC/HEIF, which most browsers do not open. The library that converts them (heic2any) is loaded with the
 * first one.
 *   SharedHeicLoader.toBlob(file)   → Promise<Blob>: a JPEG, or the file itself if it is not HEIC
 * ─────────────────────────────────────────────────────────────────────────────*/
(function () {
  'use strict';

  var CDN_URL = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';

  function isHeic(file) {
    return /^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
  }

  function toBlob(file) {
    if (!isHeic(file)) return Promise.resolve(file);
    return window.SharedUiCore.loadScript(CDN_URL).then(function () {
      return window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
    }).then(function (result) {
      return Array.isArray(result) ? result[0] : result;
    });
  }

  window.SharedHeicLoader = { toBlob: toBlob };
})();
