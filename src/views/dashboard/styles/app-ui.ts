/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 *
 * bimooshortlinks: component styles modeled on shadcn/ui
 * (Button, Input, Table, Badge, Card,
 * Dialog, DropdownMenu). Only shape, spacing, borders and shadows change;
 * colors keep using OpenShort's CSS variables (light and dark mode).
 *
 * Loaded after components.css, so it overrides it without editing upstream
 * files (fewer conflicts when updating from the official repo).
 */

export const appUiCss = `/* ===== bimooshortlinks UI (shadcn-style components) ===== */

/* ---------- Brand theme: colors from assets/logo.svg ----------
   violet #6d28d9 / #a78bfa / #c4b5fd + zinc neutrals (#18181b, #71717a, #fafafa, #a1a1aa).
   Overrides the color variables of base.css and dark-mode.css. */
:root {
  --bg-color: #fafafa;
  --text-color: #27272a;
  --card-bg: #ffffff;
  --border-color: #e4e4e7;
  --sidebar-bg: #18181b;
  --navbar-bg: #ffffff;
  --primary-color: #6d28d9;
  --primary-foreground: #ffffff;
  --primary-soft: rgb(109 40 217 / 0.10);
  --secondary-color: #71717a;
  --hover-bg: #f4f4f5;
  --input-bg: #ffffff;
  --input-border: #d4d4d8;
  --modal-bg: #ffffff;
  --table-header-bg: #fafafa;
  --table-row-hover: #fafafa;
  --sidebar-text: #e4e4e7;
  --sidebar-hover: #27272a;
  --sidebar-active: #6d28d9;
}
.dark-mode {
  --bg-color: #09090b;
  --text-color: #fafafa;
  --card-bg: #18181b;
  --border-color: #27272a;
  --sidebar-bg: #0f0f12;
  --navbar-bg: #18181b;
  --primary-color: #a78bfa;
  --primary-foreground: #1e1033;
  --primary-soft: rgb(167 139 250 / 0.14);
  --secondary-color: #a1a1aa;
  --hover-bg: #27272a;
  --input-bg: #09090b;
  --input-border: #3f3f46;
  --modal-bg: #18181b;
  --table-header-bg: #18181b;
  --table-row-hover: #27272a;
  --sidebar-text: #d4d4d8;
  --sidebar-hover: #27272a;
  --sidebar-active: #7c3aed;
}

/* Logo (inline SVG from src/utils/brand.ts): same colors as assets/logo.svg */
.bm-logo { display: block; height: 34px; width: auto; }
.bm-logo .bm-l1 { stroke: #a78bfa; }
.bm-logo .bm-l2 { stroke: #6d28d9; }
.bm-logo .bm-ink { fill: #18181b; }
.bm-logo .bm-mut { fill: #71717a; }
.dark-mode .bm-logo .bm-l1 { stroke: #6d28d9; }
.dark-mode .bm-logo .bm-l2 { stroke: #a78bfa; }
.dark-mode .bm-logo .bm-ink { fill: #fafafa; }
.dark-mode .bm-logo .bm-mut { fill: #a1a1aa; }

/* Brand accents that base.css hard-codes in indigo */
.sidebar-toggle { background: var(--sidebar-active); }
.sidebar-toggle:hover { background: var(--sidebar-active); filter: brightness(1.1); }
.nav-link.active { box-shadow: 0 0 18px rgb(124 58 237 / 0.35); }
.nav-submenu-link.active { background: rgb(167 139 250 / 0.18); color: #c4b5fd; }
::selection { background: rgb(167 139 250 / 0.35); }
a { color: var(--primary-color); }
:root {
  --hb-radius: 6px;          /* rounded-md */
  --hb-radius-lg: 8px;       /* rounded-lg */
  --hb-radius-xl: 12px;      /* rounded-xl */
  --hb-shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --hb-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --hb-shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --hb-shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --hb-ring: var(--secondary-color);
  /* Narrower default widths for the resizable link columns (a Title column was added).
     Widths saved by dragging the column edges still take precedence. */
  --col-short-url-width: 210px;
  --col-destination-width: 230px;
}

.hb-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.hb-icon { width: 16px; height: 16px; flex-shrink: 0; pointer-events: none; }
.hb-muted { color: var(--secondary-color); }

/* ---------- Button ---------- */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  height: 36px; min-height: 0; padding: 0 1rem;
  border: 1px solid transparent; border-radius: var(--hb-radius);
  font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap;
  box-shadow: var(--hb-shadow-sm);
  transition: background-color 0.15s, color 0.15s, border-color 0.15s, opacity 0.15s;
}
.btn:focus-visible { outline: none; box-shadow: 0 0 0 1px var(--hb-ring); }
.btn:disabled { opacity: 0.5; pointer-events: none; }
.btn-primary { background: var(--primary-color); color: var(--primary-foreground); }
.btn-primary:hover { background: var(--primary-color); opacity: 0.9; transform: none; box-shadow: var(--hb-shadow-sm); }
/* secondary -> shadcn "outline" (as in Import/Export, Manage Tags) */
.btn-secondary { background: var(--card-bg); color: var(--text-color); border-color: var(--border-color); }
.btn-secondary:hover { background: var(--hover-bg); transform: none; box-shadow: var(--hb-shadow-sm); }
.btn-danger { background: var(--error-color); color: #fff; }
.btn-danger:hover { background: var(--error-color); opacity: 0.9; transform: none; box-shadow: var(--hb-shadow-sm); }
.btn-sm { height: 32px; padding: 0 0.75rem; font-size: 0.75rem; }
/* .btn with no variant (e.g. small "Edit" buttons in other tables) -> outline */
.btn:not(.btn-primary):not(.btn-secondary):not(.btn-danger) { background: var(--card-bg); color: var(--text-color); border-color: var(--border-color); }
.btn:not(.btn-primary):not(.btn-secondary):not(.btn-danger):hover { background: var(--hover-bg); }

/* Ghost icon button (h-8 w-8 p-0) */
.hb-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0; flex-shrink: 0;
  border: none; border-radius: var(--hb-radius); background: transparent;
  color: var(--text-color); cursor: pointer; transition: background-color 0.15s, color 0.15s;
}
.hb-icon-btn:hover, .hb-icon-btn[aria-expanded="true"] { background: var(--hover-bg); }
.hb-icon-btn:focus-visible { outline: none; box-shadow: 0 0 0 1px var(--hb-ring); }
.hb-icon-btn-sm { width: 28px; height: 28px; color: var(--secondary-color); }
.hb-icon-btn-sm .hb-icon { width: 14px; height: 14px; }
.hb-icon-btn-success, .hb-icon-btn-success:hover { color: var(--success-color); }

/* ---------- Input / Select ---------- */
.search-input, .filter-select, .date-input, .per-page-select, .domain-selector, .settings-input,
.filter-group input, .filter-group select,
.form-group input:not([type="checkbox"]):not([type="radio"]):not([type="color"]):not([type="file"]),
.form-group select {
  height: 36px; padding: 0.25rem 0.75rem;
  border: 1px solid var(--border-color); border-radius: var(--hb-radius);
  background: transparent; color: var(--text-color);
  font-size: 0.875rem; box-shadow: var(--hb-shadow-sm);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.form-group textarea {
  padding: 0.5rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--hb-radius);
  background: transparent; font-size: 0.875rem; box-shadow: var(--hb-shadow-sm); min-height: 60px;
}
.search-input:focus, .filter-select:focus, .date-input:focus, .per-page-select:focus, .domain-selector:focus,
.settings-input:focus, .filter-group input:focus, .filter-group select:focus,
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  outline: none; border-color: var(--border-color); box-shadow: 0 0 0 1px var(--hb-ring);
}
select.search-input, select.filter-select, .per-page-select, .domain-selector, .form-group select, .filter-group select { background: var(--card-bg); }
.search-input::placeholder, .filter-select::placeholder, .form-group input::placeholder, .form-group textarea::placeholder { color: var(--secondary-color); opacity: 1; }
.per-page-select { height: 32px; padding: 0 0.5rem; }
.form-group label, .filter-group label { font-size: 0.875rem; font-weight: 500; opacity: 1; }
.filters { gap: 0.5rem; align-items: center; }
.domain-selector { min-width: 180px; }

/* Searchable dropdown lists next to the filters -> popover look */
.dropdown-list { border-radius: var(--hb-radius) !important; box-shadow: var(--hb-shadow-md) !important; padding: 0.25rem; }
.dropdown-list .dropdown-item { border-bottom: none !important; border-radius: 4px; font-size: 0.875rem; }
.dropdown-list .dropdown-item:hover { background: var(--hover-bg); }

/* ---------- Table (rounded-md border, xs semibold muted headers) ---------- */
.table-container, .data-table-container {
  border: 1px solid var(--border-color); border-radius: var(--hb-radius);
  box-shadow: none; background: var(--card-bg);
}
.data-table-container { padding: 0; }
.data-table { font-size: 0.875rem; }
.data-table th {
  height: 40px; padding: 0 0.75rem; background: transparent;
  font-size: 0.75rem; font-weight: 600; color: var(--secondary-color);
  white-space: nowrap; border-bottom: 1px solid var(--border-color);
}
.data-table td { padding: 0.5rem 0.75rem; vertical-align: middle; }
.data-table tbody tr { transition: background-color 0.15s; }
.data-table tbody tr:hover { background: var(--hover-bg); }
.data-table thead tr:hover { background: transparent; }
/* Column resize handles: invisible until hovered */
.data-table th .resize-handle { background: transparent; border-right: 1px solid var(--border-color); width: 6px; }
.data-table th .resize-handle:hover, .data-table th .resize-handle.resizing { background: var(--hover-bg); border-right: 2px solid var(--secondary-color); }

.hb-cell-truncate, .hb-cell-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-cell-title { display: block; font-weight: 500; }
.hb-cell-actions { width: 56px; text-align: right; }
.hb-short-url { display: flex; align-items: center; gap: 0.25rem; min-width: 0; }
.hb-short-url-link { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--primary-color); text-decoration: none; }
.hb-short-url-link:hover { text-decoration: underline; text-underline-offset: 4px; }
.hb-link-muted { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-color); text-decoration: none; }
.hb-link-muted:hover { text-decoration: underline; text-underline-offset: 4px; }

/* Toolbar above the table */
.pagination-controls-top { background: transparent; border: none; box-shadow: none; padding: 0.25rem 0; margin-bottom: 0.5rem; }
.pagination-controls { border-top: none; margin-top: 0.5rem; padding-top: 0.5rem; gap: 0.5rem; }
.pagination-btn {
  height: 32px; min-width: 32px; padding: 0 0.625rem;
  border: 1px solid var(--border-color); border-radius: var(--hb-radius);
  background: var(--card-bg); box-shadow: var(--hb-shadow-sm); font-size: 0.875rem;
}
.pagination-btn:hover:not(:disabled) { background: var(--hover-bg); border-color: var(--border-color); }
.pagination-btn.active { background: var(--primary-color); border-color: var(--primary-color); color: var(--primary-foreground); }

/* ---------- Badge (rounded-md, text-xs, font-medium) ---------- */
.status-badge, .badge, .hb-badge {
  display: inline-flex; align-items: center;
  padding: 0.125rem 0.625rem; border: 1px solid transparent; border-radius: var(--hb-radius);
  font-size: 0.75rem; font-weight: 500; line-height: 1.25rem;
  text-transform: capitalize; white-space: nowrap;
}
.hb-badge { background: transparent; color: var(--text-color); border-color: var(--border-color); } /* outline */

/* ---------- Card (rounded-xl border shadow) ---------- */
.analytics-card, .stat-card, .summary-card, .chart-container, .settings-card, .api-doc-card,
.analytics-breakdown-filters, .domain-card, .dashboard-card, .playground-history {
  border: 1px solid var(--border-color); border-radius: var(--hb-radius-xl); box-shadow: var(--hb-shadow);
}
.stat-card h3, .summary-card h3 { font-size: 0.875rem; font-weight: 500; opacity: 1; color: var(--secondary-color); }
.settings-section-header, .api-group-header { border-radius: var(--hb-radius-lg); }

/* ---------- Dialog ---------- */
.modal { background: rgb(0 0 0 / 0.6); }
.modal-content {
  border: 1px solid var(--border-color); border-radius: var(--hb-radius-lg);
  padding: 1.5rem; box-shadow: var(--hb-shadow-lg);
}
.modal-content h2 { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.01em; margin-bottom: 1rem; }
.close {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 4px;
  font-size: 1.25rem; line-height: 1; opacity: 0.7; transition: opacity 0.15s, background-color 0.15s;
}
.close:hover { opacity: 1; color: var(--text-color); background: var(--hover-bg); }

/* ---------- Dropdown menu ---------- */
.hb-row-menu { position: relative; display: inline-flex; justify-content: flex-end; }
.hb-menu {
  position: fixed; z-index: 1100; min-width: 11rem; padding: 0.25rem;
  background: var(--card-bg); color: var(--text-color);
  border: 1px solid var(--border-color); border-radius: var(--hb-radius);
  box-shadow: var(--hb-shadow-md); text-align: left;
  animation: hb-menu-in 0.12s ease-out;
}
.hb-menu[hidden] { display: none; }
@keyframes hb-menu-in { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
.hb-menu-item {
  display: flex; align-items: center; gap: 0.5rem; width: 100%;
  padding: 0.375rem 0.5rem; border: none; border-radius: 4px; background: transparent;
  color: inherit; font: inherit; font-size: 0.875rem; text-align: left; cursor: pointer; outline: none;
}
.hb-menu-item .hb-icon { color: var(--secondary-color); }
.hb-menu-item:hover, .hb-menu-item:focus-visible, .hb-menu-item:focus { background: var(--hover-bg); }
.hb-menu-item-destructive, .hb-menu-item-destructive .hb-icon { color: var(--error-color); }
.hb-menu-separator { height: 1px; margin: 0.25rem -0.25rem; background: var(--border-color); }

/* ---------- Compact header (56px) ---------- */
.navbar { height: 56px; align-items: center; padding: 0 1.5rem; box-shadow: none; }
.nav-brand { align-self: center; height: 56px; }
.nav-brand a { height: 56px; display: flex; align-items: center; }
.nav-items { gap: 0.5rem; }
.container { height: calc(100vh - 56px); }
#theme-toggle { width: 36px; padding: 0; }

/* ---------- Page heading: title + description + actions ---------- */
.main-content { padding-top: 1.5rem; }
/* Flex item default min-width:auto let wide tables push the page past the
   viewport (page-level horizontal scrollbar with the sidebar open). */
.main-content { min-width: 0; overflow-x: hidden; }
.hb-page-heading {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem;
}
.hb-page-heading-text { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
.hb-page-heading h1 { margin: 0; font-size: 1.75rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.025em; }
.hb-page-description { margin: 0; font-size: 0.9375rem; color: var(--secondary-color); }
/* Dashboard toolbar: search inputs on the left, Actions + Create Link on the right */
.hb-toolbar { display: flex; flex-wrap: nowrap; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
@media (max-width: 900px) { .hb-toolbar { flex-wrap: wrap; } }
.hb-toolbar .search-input { flex: 0 1 280px; min-width: 160px; }
.hb-toolbar .searchable-dropdown { flex: 0 1 180px; min-width: 130px; }
.hb-toolbar .hb-page-actions { flex-shrink: 0; }
.hb-page-actions { display: flex; align-items: center; gap: 0.5rem; margin-left: auto; }
.hb-page-actions .hb-row-menu > .btn .hb-icon { width: 14px; height: 14px; opacity: 0.7; }
.hb-page-actions .hb-row-menu > .btn[aria-expanded="true"] { background: var(--hover-bg); }
.hb-menu-label { color: var(--secondary-color); font-size: 0.75rem; font-weight: 600; padding: 0.375rem 0.5rem 0.25rem; }

/* ---------- Table cells (like hibeauty-admin's <Cell>: max width + truncate) ----------
   table-cells.js marks cells: data-hb-cell="link" (… + copy button) or "text"
   (… + tooltip with the full content when it is cut). Cells with controls
   (buttons, inputs, menus) keep their natural width. */
table:not(.api-doc-table) td {
  max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
table:not(.api-doc-table) td:has(button, input, select, textarea, .hb-row-menu, canvas) {
  max-width: none; overflow: visible;
}
table:not(.api-doc-table) td[data-hb-cell="link"]:has(.hb-cell-copy) { overflow: hidden; }
td[data-hb-cell="text"]:focus-visible { outline: 1px solid var(--hb-ring); outline-offset: -1px; }
.hb-cell { display: flex; align-items: center; gap: 0.25rem; min-width: 0; max-width: 100%; }
.hb-cell-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
a.hb-cell-text { display: block; }
.hb-cell-copy { flex-shrink: 0; }
table:not(.api-doc-table) td .status-badge,
table:not(.api-doc-table) td .hb-badge,
table:not(.api-doc-table) td .badge {
  display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; vertical-align: middle;
}

/* Links table: fixed column widths (column resizing disabled) */
#links-table { table-layout: fixed; }
#links-table td { max-width: none; }
#links-table th.resizable-column { min-width: 0 !important; }
:root, .dark-mode { --col-short-url-width: 200px !important; --col-destination-width: 210px !important; --col-status-destination-width: 320px !important; }
.data-table th .resize-handle { display: none !important; }

/* Tooltip (like hibeauty-admin's TooltipContent) */
.hb-tooltip {
  position: fixed; z-index: 1200; max-width: 24rem; padding: 0.375rem 0.75rem;
  border-radius: var(--hb-radius); background: #18181b; color: #fafafa;
  font-size: 0.75rem; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere;
  box-shadow: var(--hb-shadow-md); pointer-events: none;
  animation: hb-menu-in 0.12s ease-out;
}
.hb-tooltip[hidden] { display: none; }
.dark-mode .hb-tooltip { background: #fafafa; color: #18181b; }
`;
