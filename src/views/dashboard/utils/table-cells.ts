/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 *
 * bimooshortlinks: table cells like hibeauty-admin's <Cell> (max width +
 * truncate) for every dashboard table:
 *
 *   - Link cells (a single http(s) link, or a URL as plain text): the text is
 *     cut with "…" and a copy button is added next to it.
 *   - Other text cells: cut with "…"; when the text is actually cut, hovering
 *     or focusing the cell shows a tooltip with the full content.
 *   - Cells with controls (buttons, inputs, menus) are left alone.
 *
 * Runs on every table the dashboard renders (MutationObserver), so tables
 * built later with innerHTML get the same behaviour. API doc tables
 * (.api-doc-table) are excluded.
 */

export const tableCellsJs = `(function () {
  'use strict';
  var TABLE_SELECTOR = 'table:not(.api-doc-table)';
  var SKIP_SELECTOR = 'button, input, select, textarea, .hb-row-menu, .hb-short-url, canvas, svg:not(.hb-icon)';
  var URL_RE = /^https?:\\/\\/\\S+$/i;
  var COPY_ICON = (window.HB_ICONS && window.HB_ICONS.copy) || '⧉';
  var CHECK_ICON = (window.HB_ICONS && window.HB_ICONS.check) || '✓';

  function textOf(el) {
    return (el.textContent || '').replace(/\\s+/g, ' ').trim();
  }

  function copyButton(value) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hb-icon-btn hb-icon-btn-sm hb-cell-copy';
    btn.setAttribute('data-copy', value);
    btn.title = 'Copy';
    btn.innerHTML = '<span class="hb-sr-only">Copy</span>' + COPY_ICON;
    return btn;
  }

  function enhanceCell(td) {
    td.setAttribute('data-hb-cell', 'skip');
    if (td.colSpan > 1 || td.querySelector(SKIP_SELECTOR)) return;
    var text = textOf(td);
    if (!text) return;

    var links = td.querySelectorAll('a[href]');
    var link = links.length === 1 ? links[0] : null;
    var isLink = link && /^https?:/i.test(link.getAttribute('href') || '') && textOf(link) === text;
    var isUrlText = !links.length && URL_RE.test(text) && td.children.length === 0;

    if (isLink || isUrlText) {
      var value = isLink ? link.href : text;
      var wrap = document.createElement('div');
      wrap.className = 'hb-cell hb-cell-link';
      var label;
      if (isLink) {
        label = link;
      } else {
        label = document.createElement('span');
        label.textContent = text;
      }
      label.classList.add('hb-cell-text');
      if (!label.title) label.title = value;
      while (td.firstChild) td.removeChild(td.firstChild);
      wrap.appendChild(label);
      wrap.appendChild(copyButton(value));
      td.appendChild(wrap);
      td.setAttribute('data-hb-cell', 'link');
      return;
    }

    td.setAttribute('data-hb-cell', 'text');
  }

  function scan() {
    var cells = document.querySelectorAll(TABLE_SELECTOR + ' td:not([data-hb-cell])');
    for (var i = 0; i < cells.length; i++) enhanceCell(cells[i]);
  }

  var queued = false;
  function queueScan() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      scan();
    });
  }

  // ----- Copy -----
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.hb-cell-copy') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var value = btn.getAttribute('data-copy') || '';
    var done = function () {
      if (typeof showToast === 'function') showToast('Copied to clipboard', 'success');
      btn.innerHTML = '<span class="hb-sr-only">Copied</span>' + CHECK_ICON;
      btn.classList.add('hb-icon-btn-success');
      setTimeout(function () {
        btn.innerHTML = '<span class="hb-sr-only">Copy</span>' + COPY_ICON;
        btn.classList.remove('hb-icon-btn-success');
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, function () {
        if (typeof showToast === 'function') showToast('Failed to copy', 'error');
      });
    }
  }, true);

  // ----- Tooltip for truncated text cells -----
  var tip = null;
  var tipFor = null;
  var showTimer = 0;

  function isTruncated(td) {
    if (td.scrollWidth > td.clientWidth + 1) return true;
    var els = td.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      if (els[i].scrollWidth > els[i].clientWidth + 1) return true;
    }
    return false;
  }

  function hideTip() {
    clearTimeout(showTimer);
    tipFor = null;
    if (tip) tip.hidden = true;
  }

  function showTip(td) {
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'hb-tooltip';
      tip.setAttribute('role', 'tooltip');
      tip.id = 'hb-cell-tooltip';
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    tip.textContent = (td.innerText || td.textContent || '').trim();
    tip.hidden = false;
    var r = td.getBoundingClientRect();
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var left = Math.min(Math.max(8, r.left), window.innerWidth - tw - 8);
    var top = r.top - th - 4;
    if (top < 8) top = r.bottom + 4;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    td.setAttribute('aria-describedby', 'hb-cell-tooltip');
  }

  function onEnter(e) {
    var td = e.target && e.target.closest ? e.target.closest('td[data-hb-cell="text"]') : null;
    if (!td || td === tipFor) return;
    hideTip();
    if (!isTruncated(td)) return;
    tipFor = td;
    if (!td.hasAttribute('tabindex')) td.setAttribute('tabindex', '0');
    showTimer = setTimeout(function () {
      if (tipFor === td) showTip(td);
    }, e.type === 'focusin' ? 0 : 250);
  }

  function onLeave(e) {
    if (!tipFor) return;
    var to = e.relatedTarget;
    if (to && tipFor.contains(to)) return;
    if (e.target && e.target.closest && e.target.closest('td') !== tipFor) return;
    hideTip();
  }

  document.addEventListener('mouseover', onEnter);
  document.addEventListener('focusin', onEnter);
  document.addEventListener('mouseout', onLeave);
  document.addEventListener('focusout', onLeave);
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hideTip();
  });

  function start() {
    scan();
    new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
`;
