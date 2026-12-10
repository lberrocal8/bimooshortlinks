/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 */

// bimooshortlinks: API keys can list domains and list/create categories, scoped to
// the key's domains when the key is restricted.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { createFullTestEnv, seedDomainRow, seedUser } from '../../test-utils/fullD1';
import { errorHandler } from '../../middleware/error';

const actor: { user?: unknown; apiKey?: unknown } = {};
vi.mock('../../middleware/auth', async (orig) => ({
  ...(await orig<typeof import('../../middleware/auth')>()),
  // Session-only auth always rejects here: these routes must accept the API key path.
  authMiddleware: async () => {
    throw new Error('session auth should not be used');
  },
  authOrApiKeyMiddleware: async (c: any, next: any) => {
    if (actor.user) c.set('user', actor.user);
    if (actor.apiKey) c.set('apiKey', actor.apiKey);
    await next();
  },
}));
vi.mock('../../middleware/authorization', async (orig) => ({
  ...(await orig<typeof import('../../middleware/authorization')>()),
  requirePermission: () => async (_c: any, next: any) => {
    await next();
  },
}));

import { categoriesRouter } from '../categories';
import { domainsRouter } from '../domains';

const owner = { id: 'u-owner', role: 'owner', global_access: 1 };

function setup() {
  const t = createFullTestEnv();
  seedUser(t.raw, owner);
  seedDomainRow(t.raw, { id: 'dA', domain_name: 'go.a.test', routes: ['/*'] });
  seedDomainRow(t.raw, { id: 'dB', domain_name: 'go.b.test', routes: ['/*'] });
  const insert = t.raw.prepare('INSERT INTO categories (id, name, domain_id, created_at) VALUES (?, ?, ?, ?)');
  insert.run('c-global', 'Recuperación - CO', null, Date.now());
  insert.run('c-a', 'Promos A', 'dA', Date.now());
  insert.run('c-b', 'Promos B', 'dB', Date.now());

  const app = new Hono<any>();
  app.onError(errorHandler);
  app.route('/categories', categoriesRouter);
  app.route('/domains', domainsRouter);
  const call = async (method: string, path: string, body?: unknown) => {
    const res = await app.request(
      path,
      { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined },
      t.env
    );
    return { status: res.status, json: (await res.json()) as any };
  };
  return { ...t, call };
}

beforeEach(() => {
  actor.user = owner;
  actor.apiKey = undefined;
});

describe('API key access to domains and categories', () => {
  it('lists domains with an unrestricted key', async () => {
    const { call } = setup();
    actor.apiKey = { api_key_id: 'k1', user_id: owner.id, allow_all_ips: true };
    const res = await call('GET', '/domains');
    expect(res.status).toBe(200);
    expect(res.json.data.map((d: any) => d.id).sort()).toEqual(['dA', 'dB']);
  });

  it('a key restricted to one domain only sees that domain', async () => {
    const { call } = setup();
    actor.apiKey = { api_key_id: 'k1', user_id: owner.id, allow_all_ips: true, domain_ids: ['dA'] };
    const res = await call('GET', '/domains');
    expect(res.json.data.map((d: any) => d.id)).toEqual(['dA']);
  });

  it('a restricted key sees global categories and its own domain only', async () => {
    const { call } = setup();
    actor.apiKey = { api_key_id: 'k1', user_id: owner.id, allow_all_ips: true, domain_ids: ['dA'] };
    const res = await call('GET', '/categories?limit=500');
    expect(res.status).toBe(200);
    expect(res.json.data.map((c: any) => c.id).sort()).toEqual(['c-a', 'c-global']);
  });

  it('a restricted key can create a category in its domain', async () => {
    const { call, raw } = setup();
    actor.apiKey = { api_key_id: 'k1', user_id: owner.id, allow_all_ips: true, domain_ids: ['dA'] };
    const res = await call('POST', '/categories', { name: 'Recuperación - CL', domain_id: 'dA' });
    expect(res.status).toBe(201);
    const row = raw.prepare("SELECT domain_id FROM categories WHERE name = 'Recuperación - CL'").get() as any;
    expect(row.domain_id).toBe('dA');
  });

  it('a restricted key cannot create global or other-domain categories', async () => {
    const { call, raw } = setup();
    actor.apiKey = { api_key_id: 'k1', user_id: owner.id, allow_all_ips: true, domain_ids: ['dA'] };
    expect((await call('POST', '/categories', { name: 'Global X' })).status).toBe(403);
    expect((await call('POST', '/categories', { name: 'Other', domain_id: 'dB' })).status).toBe(403);
    const count = raw.prepare("SELECT COUNT(*) AS n FROM categories WHERE name IN ('Global X', 'Other')").get() as any;
    expect(count.n).toBe(0);
  });
});
