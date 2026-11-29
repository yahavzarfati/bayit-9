import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const WALLPAPER_REFERENCE = /(['"])(bayit9-wallpaper-[a-z0-9-]+-([0-9a-f]{12})\.webp)\1/g;

export async function verifyInstalledWallpapers(moduleUrl, moduleBytes, { request = fetch } = {}) {
  // Read the selected module as text. Its references can differ from this checkout.
  const wallpapers = new Map(Array.from(Buffer.from(moduleBytes).toString('utf8').matchAll(WALLPAPER_REFERENCE),
    ([, , name, fingerprint]) => [name, fingerprint]));
  await Promise.all(Array.from(wallpapers, async ([name, fingerprint]) => {
    const url = new URL(name, moduleUrl);
    const response = await request(url.href, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    assert.ok(response.ok, 'Missing installed wallpaper ' + name + ' (HTTP ' + response.status + ')');
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
      'Installed wallpaper is not WebP: ' + name);
    const actualFingerprint = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assert.equal(actualFingerprint, fingerprint, 'Installed wallpaper differs from its fingerprint: ' + name);
  }));
  return wallpapers.size;
}
