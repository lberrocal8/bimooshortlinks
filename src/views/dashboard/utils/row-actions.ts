/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 *
 * bimooshortlinks: dropdown "more actions" menu for table rows
 * (MoreHorizontal trigger, like the shadcn/ui DropdownMenu). Generic and markup-driven:
 *
 *   <div class="hb-row-menu">
 *     <button type="button" class="hb-icon-btn" data-row-menu-trigger aria-haspopup="menu" aria-expanded="false">…</button>
 *     <div class="hb-menu" role="menu" data-row-menu hidden>
 *       <button type="button" role="menuitem" class="hb-menu-item" data-action="edit" …>Edit</button>
 *     </div>
 *   </div>
 *
 * Menu items keep their data-action attributes, so the existing table click
 * handlers run the action; this script only opens, positions and closes menus.
 * The menu is position: fixed so it is not clipped by the scrolling table.
 */

// Icons: Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Contributors.
function lucide(body: string): string {
  return (
    '<svg class="hb-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    body +
    '</svg>'
  );
}

export const HB_ICONS: Record<string, string> = {
  more: lucide('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'),
  edit: lucide('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>'),
  copy: lucide('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
  check: lucide('<path d="M20 6 9 17l-5-5"/>'),
  qr: lucide('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
  analytics: lucide('<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'),
  chevronDown: lucide('<path d="m6 9 6 6 6-6"/>'),
  upload: lucide('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>'),
  download: lucide('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'),
  tag: lucide('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'),
  folder: lucide('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'),
  trash: lucide('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>'),
};

export const rowActionsJs = `(function () {
  'use strict';
  // Icon markup used by the dashboard when it renders table rows.
  window.HB_ICONS = ${JSON.stringify(HB_ICONS)};
  var open = null;

  function items(menu) {
    return Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]:not([disabled])'));
  }

  function closeMenu(restoreFocus) {
    if (!open) return;
    var current = open;
    open = null;
    current.menu.hidden = true;
    current.trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) current.trigger.focus();
  }

  function place(trigger, menu) {
    menu.hidden = false;
    menu.style.left = '0px';
    menu.style.top = '0px';
    var r = trigger.getBoundingClientRect();
    var mw = menu.offsetWidth;
    var mh = menu.offsetHeight;
    var left = r.right - mw;
    var top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    left = Math.min(Math.max(8, left), window.innerWidth - mw - 8);
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  }

  function openMenu(trigger) {
    var menu = trigger.parentElement && trigger.parentElement.querySelector('[data-row-menu]');
    if (!menu) return;
    closeMenu(false);
    place(trigger, menu);
    trigger.setAttribute('aria-expanded', 'true');
    open = { trigger: trigger, menu: menu };
    var list = items(menu);
    if (list.length) list[0].focus();
  }

  // Capture phase: runs before the table's own delegated handlers.
  document.addEventListener('click', function (e) {
    var t = e.target;
    var trigger = t && t.closest ? t.closest('[data-row-menu-trigger]') : null;
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      if (open && open.trigger === trigger) closeMenu(false);
      else openMenu(trigger);
      return;
    }
    if (!open) return;
    if (open.menu.contains(t)) {
      // Let the item's data-action reach the table handler, then close.
      if (t.closest('[role="menuitem"]')) setTimeout(function () { closeMenu(false); }, 0);
      return;
    }
    closeMenu(false);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key === 'Tab') { closeMenu(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      var list = items(open.menu);
      if (!list.length) return;
      var i = list.indexOf(document.activeElement);
      if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = list.length - 1;
      else if (e.key === 'ArrowDown') i = (i + 1) % list.length;
      else i = (i - 1 + list.length) % list.length;
      list[i].focus();
    }
  });

  // The menu is position: fixed, so keep it attached to its trigger while the
  // page or the table scrolls; close it once the trigger leaves the viewport.
  var raf = 0;
  function follow() {
    raf = 0;
    if (!open) return;
    var r = open.trigger.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) {
      closeMenu(false);
      return;
    }
    place(open.trigger, open.menu);
  }
  function schedule(e) {
    if (!open || (e && e.target && open.menu.contains(e.target))) return;
    if (!raf) raf = requestAnimationFrame(follow);
  }
  window.addEventListener('resize', schedule);
  document.addEventListener('scroll', schedule, true);
})();
`;
