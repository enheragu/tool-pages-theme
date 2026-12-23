// Box «Citing and related work» of the footer (tool_footer.html). It comes from the assets/related-work.json of the site:
//   repo        address of its repository
//   cite        keys of the publications to cite
//   related     keys of other publications
//   links       other repositories or pages: { key, label, url, description: { en, es } }
//   tools       what only one tool has, by its `toolId`: { "DIF-AnalysisTool": { "references": [entry…] } }
// The keys are the ones of the .bib of the CV, which publishes its publications as JSON; an entry of `references` has
// the same fields.
//
// Numbers in the texts: in an element with `data-inline-cite`, \cite{key} (or \cite{key1, key2}) becomes the number of
// that entry in the box, with the entry on hover. A publication that no list names goes with the ones to cite. A text
// that changes later is numbered again by itself.
(function () {
  if (window.SharedRelatedWork) return;

  var TEXTS = {
    en: {
      title: 'Citing and related work',
      onlySource: 'Source code',
      star: 'If this work was useful to you, consider giving a star to the {repo}',
      citeOne: ' and citing this work:',
      citeMany: ' and citing these works:',
      repo: 'GitHub repository',
      citing: 'Citing',
      related: 'Related work',
      references: 'References',
      repoBadge: 'Repository',
      openReference: 'Open reference '
    },
    es: {
      title: 'Referencias y trabajos relacionados',
      onlySource: 'Código fuente',
      star: 'Si este trabajo te ha resultado útil, considera dar una estrella al {repo}',
      citeOne: ' y citar este trabajo:',
      citeMany: ' y citar estos trabajos:',
      repo: 'repositorio de GitHub',
      citing: 'Citar',
      related: 'Trabajos relacionados',
      references: 'Referencias',
      repoBadge: 'Repositorio',
      openReference: 'Ver referencia '
    }
  };

  var CITE = /\\cite\{([^}]+)\}/g;
  var siteData = null;
  var current = null;   // what the box shows: { root, site, publications, toolId, lang }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(text, href, className) {
    var node = make('a', className, text);
    node.href = href;
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
    return node;
  }

  // ── The box ──

  function list(items) {
    var node = make('ul', 'pub-list');
    items.forEach(function (item) { node.append(item); });
    return node;
  }

  function publicationItem(entry) {
    var item = window.SharedPublicationUI.renderEntry(entry);
    item.id = 'ref-' + entry.key;
    return item;
  }

  function linkItem(entry, texts) {
    var item = make('li');
    if (entry.key) item.id = 'ref-' + entry.key;
    item.append(
      make('span', 'pub-type-badge', texts.repoBadge),
      make('strong', '', entry.label),
      ' — ' + entry.description[current.lang] + ' ',
      link('[link]', entry.url, 'link-badge')
    );
    return item;
  }

  function intro(repo, cited, texts) {
    var parts = texts.star.split('{repo}');
    var node = make('p');
    node.append(parts[0], link(texts.repo, repo), parts[1] + (cited ? (cited > 1 ? texts.citeMany : texts.citeOne) : '.'));
    return node;
  }

  function render() {
    var texts = TEXTS[current.lang];
    var site = current.site;
    var known = function (key) { return current.publications[key]; };
    var related = (site.related || []).filter(known);
    var cited = (site.cite || []).concat(citedKeys().filter(function (key) { return related.indexOf(key) === -1; }))
      .filter(function (key, index, keys) { return known(key) && keys.indexOf(key) === index; });
    var links = site.links || [];
    var references = (site.tools && site.tools[current.toolId] || {}).references || [];

    var root = current.root;
    root.replaceChildren();
    if (cited.length) root.append(make('h3', '', texts.citing));
    root.append(intro(site.repo, cited.length, texts));
    if (cited.length) root.append(list(cited.map(known).map(publicationItem)));
    if (related.length || links.length) {
      root.append(make('h3', '', texts.related), list(
        related.map(known).map(publicationItem).concat(links.map(function (entry) { return linkItem(entry, texts); }))
      ));
    }
    if (references.length) root.append(make('h3', '', texts.references), list(references.map(publicationItem)));

    var shell = root.closest('.related-work-shell');
    shell.querySelector('#related-work-shell-title').textContent = cited.length || related.length || references.length ? texts.title : texts.onlySource;
    shell.classList.remove('hidden');
    numberTexts();
  }

  // ── Numbers in the texts ──

  var observer = new MutationObserver(function () {
    if (textsWithCites().some(function (text) { return text.innerHTML.indexOf('\\cite{') !== -1; })) render();
  });

  function textsWithCites() {
    return Array.from(document.querySelectorAll('[data-inline-cite]'));
  }

  function keysOf(list) {
    return list.split(/[;,]/).map(function (key) { return key.trim(); }).filter(Boolean);
  }

  // Keys named by the texts that are still to be numbered, and by the numbers already written.
  function citedKeys() {
    return textsWithCites().reduce(function (keys, text) {
      var written = Array.from(text.querySelectorAll('.inline-cite-link'), function (node) { return node.hash.replace('#ref-', ''); });
      var pending = Array.from(text.innerHTML.matchAll(CITE), function (match) { return keysOf(match[1]); });
      return keys.concat(written, pending.flat());
    }, []);
  }

  function numberTexts() {
    var ids = Array.from(current.root.querySelectorAll('li[id]'), function (item) { return item.id; });
    observer.disconnect();
    textsWithCites().forEach(function (text) {
      if (text.innerHTML.indexOf('\\cite{') !== -1) {
        text.innerHTML = text.innerHTML.replace(CITE, function (_, keys) {
          return keysOf(keys).map(function (key) {
            return ids.indexOf('ref-' + key) === -1 ? '[?]' : '<a class="inline-cite-link" href="#ref-' + key + '"></a>';
          }).join('');
        });
      }
      text.querySelectorAll('.inline-cite-link').forEach(function (node) {
        var number = ids.indexOf(node.hash.slice(1)) + 1;
        node.textContent = '[' + number + ']';
        node.setAttribute('aria-label', TEXTS[current.lang].openReference + number);
      });
      observer.observe(text, { childList: true, characterData: true, subtree: true });
    });
  }

  // ── The entry of a number, on hover or focus, and where it goes ──

  var tooltip = null;

  function hideTooltip() {
    if (tooltip) tooltip.remove();
    tooltip = null;
  }

  function showTooltip(node) {
    var target = document.getElementById(node.hash.slice(1));
    hideTooltip();
    if (!target) return;
    tooltip = make('div', 'inline-cite-tooltip');
    tooltip.setAttribute('role', 'tooltip');
    tooltip.append.apply(tooltip, Array.from(target.cloneNode(true).childNodes));
    document.body.append(tooltip);

    // Above the number if it fits, and never out of the window.
    var place = node.getBoundingClientRect();
    var size = tooltip.getBoundingClientRect();
    var top = place.top - size.height - 8;
    var left = place.left + (place.width - size.width) / 2;
    tooltip.style.top = window.scrollY + (top < 8 ? place.bottom + 8 : top) + 'px';
    tooltip.style.left = window.scrollX + Math.max(10, Math.min(left, document.documentElement.clientWidth - size.width - 10)) + 'px';
  }

  function onNumber(handler) {
    return function (event) {
      var node = event.target.closest && event.target.closest('.inline-cite-link');
      if (node) handler(node);
    };
  }

  document.addEventListener('mouseover', onNumber(showTooltip));
  document.addEventListener('focusin', onNumber(showTooltip));
  document.addEventListener('mouseout', onNumber(hideTooltip));
  document.addEventListener('focusout', onNumber(hideTooltip));
  window.addEventListener('scroll', hideTooltip, { passive: true });
  document.addEventListener('click', onNumber(function (node) {
    var target = document.getElementById(node.hash.slice(1));
    if (!target) return;
    target.classList.add('is-flashing');
    target.addEventListener('animationend', function () { target.classList.remove('is-flashing'); }, { once: true });
  }));

  // options: { root, toolId, lang, siteUrl, publicationsUrl }
  function init(options) {
    var publications = window.SharedPublicationUI.load(options.publicationsUrl).catch(function (error) {
      console.warn('[SharedRelatedWork] Without the publications:', error);
      return {};
    });
    siteData = siteData || fetch(options.siteUrl).then(function (response) { return response.json(); });
    return Promise.all([siteData, publications]).then(function (data) {
      current = { root: options.root, site: data[0], publications: data[1], toolId: options.toolId, lang: options.lang };
      render();
    });
  }

  window.SharedRelatedWork = { init: init };
})();
