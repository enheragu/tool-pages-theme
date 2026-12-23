// Publications of the CV: the «Citing and related work» box of the tools and the window of every [cite] button.
//   SharedPublicationUI.load(url)              the publications of the CV by key, from its publications-data.json
//   SharedPublicationUI.renderEntry(entry)     <li> with its type, authors, year and title, venue, and buttons
//   SharedPublicationUI.openCitation(entry)    window with the ways to cite it
// `entry` is one of publications.yml in the CV (key, type_key, title, year, authors, venue, publisher, volume, number,
// pages, version, status, doi, url, bibtex). `bibtex` comes from its .bib as it is there, so that the reference is
// complete; an entry without it has no [cite]. The language is the one of the page when it is written.
(function () {
  if (window.SharedPublicationUI) return;

  var LABELS = {
    en: { cite: '[cite]', formats: 'Citation formats', plain: 'Plain text', apa: 'APA-like', copy: 'Copy', copied: 'Copied', version: 'Version' },
    es: { cite: '[citar]', formats: 'Formatos de cita', plain: 'Texto plano', apa: 'Estilo APA', copy: 'Copiar', copied: 'Copiado', version: 'Versión' }
  };

  // Types of publications.yml, by its `type_key`.
  var TYPES = {
    journal:          { en: 'Journal Article', es: 'Artículo de revista' },
    book_chapter:     { en: 'Book Chapter', es: 'Capítulo de libro' },
    conference_paper: { en: 'Conference Paper', es: 'Artículo de congreso' },
    preprint:         { en: 'Preprint', es: 'Preprint' },
    thesis:           { en: 'Thesis', es: 'Tesis' },
    presentation:     { en: 'Presentation', es: 'Presentación' },
    poster:           { en: 'Poster', es: 'Póster' },
    software:         { en: 'Software Tool', es: 'Herramienta de software' },
    research_data:    { en: 'Dataset', es: 'Conjunto de datos' },
    analysis_code:    { en: 'Analysis Code', es: 'Código de análisis' },
    award:            { en: 'Award', es: 'Premio' }
  };

  var loads = {};

  function load(url) {
    loads[url] = loads[url] || fetch(url).then(function (response) {
      if (!response.ok) throw new Error(response.status + ' ' + url);
      return response.json();
    }).then(function (categories) {
      var entries = {};
      categories.forEach(function (category) {
        category.entries.forEach(function (entry) {
          entries[entry.key] = Object.assign({ type_key: category.type_key }, entry);
        });
      });
      return entries;
    });
    return loads[url];
  }

  function lang() {
    return document.documentElement.lang.indexOf('es') === 0 ? 'es' : 'en';
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // With its full stop, unless it already ends in one or in a question.
  function sentence(text) {
    return /[.?!…]$/.test(text) ? String(text) : text + '.';
  }

  function doiAddress(doi) {
    return /^https?:\/\//i.test(doi) ? doi : 'https://doi.org/' + doi;
  }

  function volume(entry) {
    if (!entry.volume) return '';
    return 'Vol. ' + entry.volume + (entry.number ? '(' + entry.number + ')' : '');
  }

  // What follows the title: venue, publisher, volume, pages, version, status.
  function details(entry) {
    return [
      entry.venue,
      entry.publisher,
      volume(entry),
      entry.pages && 'pp. ' + entry.pages,
      entry.version && LABELS[lang()].version + ' ' + entry.version,
      entry.status
    ].filter(Boolean).map(sentence);
  }

  function citation(entry, format) {
    if (format === 'bibtex') return entry.bibtex;
    var authors = (entry.authors || []).join(', ');
    var where = entry.doi ? (format === 'apa' ? doiAddress(entry.doi) : 'DOI: ' + entry.doi) : entry.url;
    return [
      format === 'apa' ? sentence(authors) : authors,
      entry.year && (format === 'apa' ? '(' + entry.year + ').' : '(' + entry.year + ')'),
      sentence(entry.title)
    ].concat(details(entry), where).filter(Boolean).join(' ');
  }

  // ── The window with the formats, one for the whole page ──

  var citeWindow = null;

  function buildWindow() {
    var overlay = make('div', 'chart-modal-overlay hidden');
    overlay.innerHTML =
      '<div class="chart-modal chart-modal--fit pub-cite-window">' +
        '<div class="chart-modal-head"><h3></h3>' +
          '<button class="shared-icon-btn shared-icon-btn-sm shared-icon-btn-accent" type="button" data-modal-close>' +
            '<span aria-hidden="true" class="icon-close"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>' +
          '</button>' +
        '</div>' +
        '<div class="pub-cite-formats">' +
          ['bibtex', 'plain', 'apa'].map(function (format) {
            return '<section class="pub-cite-format" data-format="' + format + '"><h4></h4><div class="pub-cite-text"><pre></pre>' +
              '<button class="shared-icon-btn shared-icon-btn-sm" type="button"></button></div></section>';
          }).join('') +
        '</div>' +
      '</div>';
    overlay.querySelector('[data-modal-close]').addEventListener('click', function () { overlay.classList.add('hidden'); });
    overlay.addEventListener('click', function (event) {
      var button = event.target.closest('.pub-cite-text button');
      if (button) copy(button);
    });
    document.body.append(overlay);
    window.SharedUiCore.bindModal(overlay);
    return overlay;
  }

  function resetCopyButton(button) {
    button.textContent = '⧉';
    button.title = LABELS[lang()].copy;
    button.setAttribute('aria-label', LABELS[lang()].copy);
  }

  function copy(button) {
    navigator.clipboard.writeText(button.previousElementSibling.textContent).then(function () {
      button.textContent = '✓';
      button.setAttribute('aria-label', LABELS[lang()].copied);
      window.setTimeout(resetCopyButton, 1200, button);
    });
  }

  function openCitation(entry) {
    citeWindow = citeWindow || buildWindow();
    var labels = LABELS[lang()];
    var close = citeWindow.querySelector('[data-modal-close]');
    close.title = window.SharedUiCore.chromeLabels(lang()).close;
    close.setAttribute('aria-label', close.title);
    citeWindow.querySelector('h3').textContent = labels.formats;
    citeWindow.querySelectorAll('.pub-cite-format').forEach(function (section) {
      var format = section.dataset.format;
      section.querySelector('h4').textContent = labels[format] || 'BibTeX';
      section.querySelector('pre').textContent = citation(entry, format);
      resetCopyButton(section.querySelector('button'));
    });
    citeWindow.classList.remove('hidden');
  }

  // ── Entries ──

  function linkBadge(text, href) {
    var link = make('a', 'link-badge', text);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function actions(entry) {
    var group = make('span', 'pub-actions');
    if (entry.doi) group.append(linkBadge('[doi]', doiAddress(entry.doi)));
    if (entry.url) group.append(linkBadge('[link]', entry.url));
    if (entry.bibtex) {
      var cite = make('button', 'link-badge', LABELS[lang()].cite);
      cite.type = 'button';
      cite.addEventListener('click', function () { openCitation(entry); });
      group.append(cite);
    }
    return group;
  }

  function renderEntry(entry) {
    var item = make('li');
    var type = TYPES[entry.type_key];
    if (type) item.append(make('span', 'pub-type-badge', type[lang()]));
    if (entry.authors && entry.authors.length) {
      var authors = make('cite');
      authors.append(make('small', '', sentence(entry.authors.join(', ')) + ' '));
      item.append(authors);
    }
    item.append(make('strong', '', (entry.year ? '(' + entry.year + '). ' : '') + sentence(entry.title)));
    details(entry).forEach(function (detail, index) {
      item.append(' ', index === 0 && entry.venue ? make('em', '', detail) : detail);
    });
    item.append(' ', actions(entry));
    return item;
  }

  window.SharedPublicationUI = {
    load: load,
    renderEntry: renderEntry,
    openCitation: openCitation
  };
})();
