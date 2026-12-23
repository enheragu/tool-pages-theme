// Sortable columns of a table. Each heading that sorts carries its key: <th data-sort-key="mean">Mean</th>.
//   var sort = SharedTableSort.create(table, { onChange: drawRows });
//   rows = sort.apply(rows, function (row, key) { return row[key]; });
// A press on a heading sorts from the highest value, a second one from the lowest, and a third one gives back the order
// of the page (`first: 'ascending'` starts from the lowest). The page keeps drawing its own rows, in onChange.
(function () {
  if (window.SharedTableSort) return;

  function create(table, options) {
    var opts = options || {};
    var first = opts.first === 'ascending' ? 'ascending' : 'descending';
    var second = first === 'ascending' ? 'descending' : 'ascending';
    var key = '';
    var direction = 'none';
    var headings = Array.prototype.slice.call(table.querySelectorAll('th[data-sort-key]'));

    function mark() {
      headings.forEach(function (th) {
        th.setAttribute('aria-sort', th.getAttribute('data-sort-key') === key ? direction : 'none');
      });
    }

    function press(th) {
      var pressed = th.getAttribute('data-sort-key');
      if (pressed !== key || direction === 'none') direction = first;
      else direction = direction === first ? second : 'none';
      key = direction === 'none' ? '' : pressed;
      mark();
      opts.onChange();
    }

    headings.forEach(function (th) {
      th.tabIndex = 0;
      th.title = window.SharedUiCore.chromeLabels(document.documentElement.lang).sortColumn;
      th.addEventListener('click', function () { press(th); });
      th.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        press(th);
      });
    });
    mark();

    return {
      // Sorted copy of the rows; those without a value go last in both directions.
      apply: function (rows, valueOf) {
        if (!key) return rows;
        var sign = direction === 'ascending' ? 1 : -1;
        return rows.slice().sort(function (a, b) {
          var x = valueOf(a, key);
          var y = valueOf(b, key);
          if (!Number.isFinite(x) || !Number.isFinite(y)) return Number.isFinite(y) - Number.isFinite(x);
          return sign * (x - y);
        });
      },
      reset: function () {
        key = '';
        direction = 'none';
        mark();
      }
    };
  }

  window.SharedTableSort = { create: create };
})();
