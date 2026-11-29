import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fixtureOrigin, poll, RESOURCE_URL } from './ha-acceptance-provision.mjs';
import { verifyInstalledWallpapers } from './ha-acceptance-wallpapers.mjs';

const platformPaths = {
  hacs: '/hacsfiles/bayit-9/bayit-9.js',
  marketplace: '/local/community/bayit-9/bayit-9.js',
};
const READINESS = { timeout: 90000, interval: 350 };

function versionOf(release) {
  const version = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(release?.tag ?? '');
  assert.ok(version && typeof release.prerelease === 'boolean', 'The update fixture needs verified numeric release tags');
  assert.match(release.repository ?? '', /^[a-z0-9][a-z0-9-]*\/bayit-9$/i, 'Expected a verified Bayit 9 repository');
  assert.match(release.digest ?? '', /^sha256:[0-9a-f]{64}$/, 'Expected a verified public release digest');
  return version.slice(1).map(Number);
}

export function assertReleaseUpgrade(previous, target) {
  const from = versionOf(previous);
  const to = versionOf(target);
  assert.equal(previous.prerelease, false, 'Choose a stable previous release');
  const difference = to.map((component, index) => component - from[index]).find(value => value !== 0) ?? 0;
  assert.ok(difference > 0, 'Choose a target release newer than the installed release');
  assert.equal(target.repository.toLowerCase(), previous.repository.toLowerCase(),
    'Both release versions must come from the same verified repository');
  assert.notEqual(target.digest, previous.digest, 'Both versions serve the same dashboard bundle');
}

export async function updatePublishedRelease(api, url, { platform, previous, target, resourceUrl },
  { request = fetch, readiness = READINESS } = {}) {
  const origin = fixtureOrigin(url);
  assertReleaseUpgrade(previous, target);
  const resourcePath = Object.hasOwn(platformPaths, platform) && platformPaths[platform];
  assert.ok(resourcePath, 'Choose HACS or Marketplace for the update');
  const resources = async () => {
    const entries = (await api.command('lovelace/resources')).filter(item =>
      [RESOURCE_URL, ...Object.values(platformPaths)].includes(new URL(item.url, origin).pathname));
    assert.equal(entries.length, 1, 'Expected exactly one native Bayit 9 Lovelace resource throughout the update');
    return entries[0];
  };
  const previousResource = await resources();
  assert.ok(typeof previousResource.id === 'string' && previousResource.id &&
    new URL(previousResource.url, origin).href === new URL(resourceUrl, origin).href,
  'The existing resource must be the module installed from the previous release');

  const repositories = await api.command(platform + '/repositories/list', { categories: ['plugin'] });
  const repository = repositories.find(item => item.full_name?.toLowerCase() === target.repository.toLowerCase());
  const repositoryId = String(repository?.id);
  assert.match(repositoryId, /^\d+$/, 'The native update had no repository identifier');
  assert.equal(repository.installed, true, 'Bayit 9 must already be installed before requesting an update');
  if (target.prerelease) await api.command(platform + '/repository/beta', { repository: repositoryId, show_beta: true });

  const entity = await poll('the native Bayit 9 update entity running the previous version', async () => {
    const entries = await api.command('config/entity_registry/list');
    const matches = entries.filter(item => item.platform === platform && String(item.unique_id) === repositoryId &&
      /^update\.[a-z0-9_]+$/.test(item.entity_id) && !item.disabled_by);
    assert.ok(matches.length <= 1, 'The fixture has multiple update entities for the same repository');
    if (!matches.length) return false;
    const state = (await api.command('get_states')).find(item => item.entity_id === matches[0].entity_id);
    return state && ['on', 'off'].includes(state.state) && state.attributes.installed_version === previous.tag &&
      matches[0].entity_id;
  }, readiness);
  try {
    await api.command('call_service', {
      domain: 'update', service: 'install', target: { entity_id: entity }, service_data: { version: target.tag },
    });
  } catch {
    throw new Error('The native update.install action failed for ' + platform);
  }

  await poll('the native repository to report the target release', async () => {
    const record = await api.command(platform + '/repository/info', { repository_id: repositoryId });
    return record.installed === true && record.category === 'plugin' && record.installed_version === target.tag;
  }, readiness);
  const versionKey = platform === 'marketplace' ? 'v' : 'hacstag';
  const expected = platform === 'marketplace' ? repositoryId + '-' + target.tag : repositoryId + target.tag.replace(/\D/g, '');
  const moduleUrl = await poll('the existing Bayit 9 resource to receive the new cache tag', async () => {
    const resource = await resources();
    assert.equal(resource.id, previousResource.id, 'The native update did not retain the Lovelace resource ID');
    const nextUrl = new URL(resource.url, origin);
    assert.ok(resource.type === 'module' && nextUrl.origin === origin && nextUrl.pathname === resourcePath && !nextUrl.hash,
      'The native update registered an unexpected dashboard module');
    return nextUrl.searchParams.get(versionKey) === expected && nextUrl;
  }, readiness);
  assert.notEqual(moduleUrl.href, new URL(resourceUrl, origin).href, 'A browser must be able to fetch a fresh module URL');
  const asset = await request(moduleUrl.href, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  assert.ok(asset.ok, 'The updated dashboard module did not return HTTP success');
  const bytes = Buffer.from(await asset.arrayBuffer());
  const digest = 'sha256:' + createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest, target.digest, 'The updated dashboard module differs from the verified target release');
  await verifyInstalledWallpapers(moduleUrl, bytes, { request });
  return moduleUrl.pathname + moduleUrl.search;
}
