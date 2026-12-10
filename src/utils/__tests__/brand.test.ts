/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 */

// bimooshortlinks: generated brand module (scripts/build-brand.mjs).

import { describe, it, expect } from 'vitest';
import {
  LOGO_SVG_INLINE,
  LOGO_LIGHT_DATA_URI,
  FAVICON_SVG,
  FAVICON_ICO_BASE64,
  APPLE_TOUCH_ICON_BASE64,
} from '../brand';
import { isReservedSlug } from '../validation';

const fromB64 = (b64: string) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));

describe('brand assets', () => {
  it('inline logo is themable by CSS and carries no embedded metadata or styles', () => {
    expect(LOGO_SVG_INLINE.startsWith('<svg class="bm-logo"')).toBe(true);
    for (const cls of ['bm-l1', 'bm-l2', 'bm-ink', 'bm-mut']) {
      expect(LOGO_SVG_INLINE).toContain(`class="${cls}"`);
    }
    expect(LOGO_SVG_INLINE).not.toContain('<style');
    expect(LOGO_SVG_INLINE).not.toContain('<metadata');
    expect(LOGO_SVG_INLINE).not.toMatch(/<svg[^>]*\swidth="/);
  });

  it('light logo ignores the OS dark mode (readable on light cards)', () => {
    const svg = atob(LOGO_LIGHT_DATA_URI.replace('data:image/svg+xml;base64,', ''));
    expect(svg).toContain('.ink{fill:#18181b}');
    expect(svg).not.toContain('prefers-color-scheme');
    expect(svg).not.toContain('<metadata');
  });

  it('favicons are valid files', () => {
    expect(FAVICON_SVG.startsWith('<svg')).toBe(true);
    expect(FAVICON_SVG).not.toContain('<metadata');
    expect(Array.from(fromB64(FAVICON_ICO_BASE64).slice(0, 4))).toEqual([0, 0, 1, 0]); // ICO header
    expect(Array.from(fromB64(APPLE_TOUCH_ICON_BASE64).slice(1, 4))).toEqual([0x50, 0x4e, 0x47]); // PNG
  });

  it('favicon paths cannot be used as link slugs', () => {
    for (const slug of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'apple-touch-icon-precomposed.png']) {
      expect(isReservedSlug(slug)).toBe(true);
    }
  });
});
