/**
 * SharedTabs – tabs that show one panel at a time (widgets/widget_tabbed_box.html).
 *
 *   <div role="tablist" id="method-tabs">
 *     <button role="tab" aria-selected="true" aria-controls="panel-a" data-method="a">A</button>
 *     <button role="tab" aria-selected="false" aria-controls="panel-b" data-method="b">B</button>
 *   </div>
 *   <div id="panel-a" role="tabpanel">…</div>
 *   <div id="panel-b" role="tabpanel" class="hidden">…</div>
 *
 *   const tabs = SharedTabs.bind(document.getElementById('method-tabs'), {
 *     onSelect: (tab) => { … },    // after showing its panel (optional)
 *     manageVisibility: false,     // the tool shows the panels by itself (optional)
 *   });
 *   tabs.select(tab);
 *   tabs.selectByDataset('method', 'b');
 *
 * The arrow keys, Home, End, and the tab in view when the row scrolls come from ui-core.js.
 */
window.SharedTabs = (() => {
  'use strict';

  function bind(tablistEl, opts) {
    if (!tablistEl) return null;
    const { manageVisibility = true, onSelect } = opts || {};

    const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));

    function selectTab(activeTab) {
      tabs.forEach((tab) => {
        const isActive = tab === activeTab;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));

        if (manageVisibility) {
          const panelId = tab.getAttribute('aria-controls');
          if (panelId) {
            const panel = document.getElementById(panelId);
            if (panel) panel.classList.toggle('hidden', !isActive);
          }
        }
      });

      if (typeof onSelect === 'function') onSelect(activeTab);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab));
    });

    return {
      select: selectTab,
      selectByDataset: (key, value) => {
        const tab = tabs.find((t) => t.dataset[key] === value);
        if (tab) selectTab(tab);
      },
    };
  }

  return { bind };
})();
