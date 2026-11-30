/*
  Charts are built from the data table inside each .chart, so the numbers live in
  one place and the table doubles as the accessible "view as table" fallback.

  data-chart="bars"   horizontal bars. data-value = value column, data-max = scale max,
                      data-label-cols = leading columns joined into the row label,
                      data-highlight = row index drawn in the accent, data-unit = suffix.
                      <tr data-note="…"> adds a muted note after the value.
*/
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tip = document.getElementById('tip');

  /* ─── Shared helpers ────────────────────────────────── */

  function readTable(table) {
    var heads = Array.prototype.map.call(table.tHead.rows[0].cells, function (c) { return c.textContent.trim(); });
    var rows = Array.prototype.map.call(table.tBodies[0].rows, function (tr) {
      return {
        cells: Array.prototype.map.call(tr.cells, function (c) { return c.textContent.trim(); }),
        note: tr.getAttribute('data-note'),
        ref: tr.hasAttribute('data-ref')
      };
    });
    return { heads: heads, rows: rows };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // Wrap the table in a <details> so it stays one click away, and add the chart head.
  function scaffold(chart) {
    var table = chart.querySelector('.chart__table');
    var head = el('div', 'chart__head');
    head.appendChild(el('p', 'chart__title', chart.getAttribute('data-title')));
    if (chart.getAttribute('data-sub')) head.appendChild(el('p', 'chart__sub mono', chart.getAttribute('data-sub')));
    chart.insertBefore(head, chart.firstChild);

    var plot = el('div', 'chart__plot');
    plot.setAttribute('aria-hidden', 'true');
    chart.insertBefore(plot, table);

    var details = el('details', 'chart__data');
    details.appendChild(el('summary', 'mono', 'View as table'));
    chart.insertBefore(details, table);
    details.appendChild(table);
    return plot;
  }

  function tipHtml(heads, cells) {
    return heads.map(function (h, i) {
      return '<span><i>' + h + '</i><b>' + cells[i] + '</b></span>';
    }).join('');
  }

  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    var r = tip.getBoundingClientRect();
    var left = Math.min(x + 14, window.innerWidth - r.width - 8);
    var top = y + 16 + r.height > window.innerHeight ? y - r.height - 12 : y + 16;
    tip.style.transform = 'translate(' + Math.max(8, left) + 'px,' + Math.max(8, top) + 'px)';
  }
  function hideTip() { tip.hidden = true; }

  // Hover and keyboard focus show the same tooltip.
  function bindTip(target, html) {
    target.addEventListener('pointermove', function (e) { showTip(html, e.clientX, e.clientY); });
    target.addEventListener('pointerleave', hideTip);
    target.addEventListener('focus', function () {
      var r = target.getBoundingClientRect();
      showTip(html, r.left + r.width / 2, r.top + r.height / 2);
    });
    target.addEventListener('blur', hideTip);
  }
  window.addEventListener('scroll', hideTip, { passive: true });

  function onVisible(node, fn) {
    if (reduced || !('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      fn();
    }, { threshold: 0.35 });
    io.observe(node);
  }

  /* ─── Horizontal bars ───────────────────────────────── */

  function barChart(chart) {
    var data = readTable(chart.querySelector('.chart__table'));
    var plot = scaffold(chart);
    var vi = +chart.getAttribute('data-value');
    var max = +chart.getAttribute('data-max');
    var labelCols = +(chart.getAttribute('data-label-cols') || 1);
    var hl = chart.hasAttribute('data-highlight') ? +chart.getAttribute('data-highlight') : -1;
    var unit = chart.getAttribute('data-unit') || '';

    plot.classList.add('hbars');
    data.rows.forEach(function (row, i) {
      var v = parseFloat(row.cells[vi]);
      var r = el('div', 'hbar' + (i === hl ? ' is-hl' : ''));
      r.tabIndex = 0;
      r.style.setProperty('--i', i);
      r.appendChild(el('span', 'hbar__label mono', row.cells.slice(0, labelCols).join(' · ')));

      var track = el('span', 'hbar__track');
      var fill = el('span', 'hbar__fill');
      var w = Math.max(0, Math.min(1, v / max));
      fill.style.width = (w * 100) + '%';
      track.appendChild(fill);

      var val = el('span', 'hbar__val mono');
      val.appendChild(el('b', null, row.cells[vi] + unit));
      if (row.note) val.appendChild(el('i', null, row.note));
      // long bars carry their value inside the bar end; short ones just past it
      if (w > 0.72 && !row.note) {
        val.classList.add('is-inside');
        val.style.left = (w * 100) + '%';
      } else {
        val.style.left = 'calc(' + (w * 100) + '% + 8px)';
      }
      track.appendChild(val);
      r.appendChild(track);

      bindTip(r, tipHtml(data.heads, row.cells));
      plot.appendChild(r);
    });

    onVisible(plot, function () { plot.classList.add('is-in'); });
  }

  document.querySelectorAll('.chart[data-chart="bars"]').forEach(barChart);
})();
