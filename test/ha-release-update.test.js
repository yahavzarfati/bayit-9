import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { assertReleaseUpgrade, updatePublishedRelease } from '../scripts/ha-release-update.mjs';

const origin = 'http://127.0.0.1:8123';
const repository = 'fixture-owner/bayit-9';
const repositoryId = '123';
const entity = 'update.bayit_9';
const oldBytes = 'first published module';
const wallpaper = 'fixture wallpaper';
const hex = value => createHash('sha256').update(value).digest('hex');
const photo = 'bayit9-wallpaper-fixture-' + hex(wallpaper).slice(0, 12) + '.webp';
const newBytes = '/* /local/community/bayit-9/' + photo + ' */ updated published module';
const release = (tag, bytes) => ({ repository, tag, digest: 'sha256:' + hex(bytes), prerelease: false });
const previous = release('v0.91.0', oldBytes);
const target = release('v1.0.0', newBytes);
const readiness = { timeout:15, interval:1 };

function fixture(platform, { oldVersion = previous.tag, staleTag = false, changedId = false,
  duplicate = false, bytes = newBytes, preview = false } = {}) {
  let installedVersion = oldVersion;
  const calls = [];
  const directory = (platform === 'hacs' ? '/hacsfiles/' : '/local/community/') + 'bayit-9/';
  const urlFor = version => directory + 'bayit-9.js' + (platform === 'hacs'
    ? '?hacstag=' + repositoryId + version.replace(/\D/g, '')
    : '?v=' + repositoryId + '-' + version);
  const oldUrl = urlFor(previous.tag);
  const newUrl = urlFor(target.tag);
  const api = { async command(type, fields) {
    calls.push({ type, fields });
    switch (type) {
      case 'lovelace/resources': {
        const updated = installedVersion === target.tag;
        const resource = {
          id: updated && changedId ? 'different-id' : 'original-id', type:'module',
          url: updated && !staleTag ? newUrl : oldUrl,
        };
        return duplicate ? [resource, { ...resource, id:'duplicate' }] : [resource];
      }
      case platform + '/repositories/list':
        return [{ id:Number(repositoryId), full_name:repository, installed:true }];
      case platform + '/repository/beta':
        assert.deepEqual(fields, { repository:repositoryId, show_beta:true });
        return {};
      case 'config/entity_registry/list':
        return [
          { entity_id:'update.different_repository', unique_id:'567', platform },
          { entity_id:entity, unique_id:repositoryId, platform },
        ];
      case 'get_states':
        return [{ entity_id:entity, state:'on', attributes:{ installed_version:installedVersion } }];
      case 'call_service':
        installedVersion = target.tag;
        return {};
      case platform + '/repository/info':
        return { installed:true, category:'plugin', installed_version:installedVersion };
      default: throw new Error('Unexpected fixture command ' + type);
    }
  } };
  const request = async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (url === origin + newUrl) return new Response(bytes);
    assert.equal(url, origin + directory + photo);
    return new Response(wallpaper);
  };
  return { calls, newUrl, run: () => updatePublishedRelease(api, origin,
    { platform, previous, target:{ ...target, prerelease:preview }, resourceUrl:oldUrl }, { request, readiness }) };
}

for (const platform of ['hacs', 'marketplace']) {
  test(platform + ' updates the existing release through its native Home Assistant update entity', async () => {
    const { calls, newUrl, run } = fixture(platform);
    assert.equal(await run(), newUrl);
    assert.deepEqual(calls.filter(call => call.type === 'call_service'), [{
      type:'call_service',
      fields:{ domain:'update', service:'install', target:{ entity_id:entity }, service_data:{ version:target.tag } },
    }]);
    assert.deepEqual(calls.map(call => call.type), ['lovelace/resources', platform + '/repositories/list',
      'config/entity_registry/list', 'get_states', 'call_service', platform + '/repository/info', 'lovelace/resources']);
  });

  test(platform + ' opts a previously installed package into a preview with a numeric release tag', async () => {
    const { calls, newUrl, run } = fixture(platform, { preview:true });
    assert.equal(await run(), newUrl);
    assert.ok(calls.findIndex(call => call.type === platform + '/repository/beta') <
      calls.findIndex(call => call.type === 'call_service'));
    assert.ok(calls.some(call => call.type === platform + '/repository/beta'));
  });
}

test('upgrade preflight rejects downgrades, unstable origins, unrelated repositories and identical module digests', () => {
  assert.throws(() => assertReleaseUpgrade(target, previous), /newer than the installed release/);
  assert.throws(() => assertReleaseUpgrade({ ...previous, prerelease:true }, target), /stable previous release/);
  assert.throws(() => assertReleaseUpgrade(previous, { ...target, tag:'v1.0.0-rc1' }), /numeric release tags/);
  assert.doesNotThrow(() => assertReleaseUpgrade(previous, { ...target, prerelease:true }));
  assert.throws(() => assertReleaseUpgrade(previous, { ...target, repository:'different-owner/bayit-9' }), /same verified repository/);
  assert.throws(() => assertReleaseUpgrade(previous, { ...target, digest:previous.digest }), /same dashboard bundle/);
});

test('upgrade acceptance fails if the prior install, updated resource, or verified module cannot be proved', async () => {
  for (const [options, message] of [
    [{ oldVersion:'v0.1.0' }, /native Bayit 9 update entity running the previous version/],
    [{ staleTag:true }, /new cache tag/],
    [{ changedId:true }, /retain the Lovelace resource ID/],
    [{ duplicate:true }, /exactly one native Bayit 9 Lovelace resource/],
    [{ bytes:'stale module' }, /differs from the verified target release/],
  ]) await assert.rejects(fixture('marketplace', options).run(), message);
});
