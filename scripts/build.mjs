import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { catalog } from '../src/wallpaper-catalog.js';

const { values: { check, 'release-tag': releaseTag } } = parseArgs({
  options: { check: { type: 'boolean' }, 'release-tag': { type: 'string' } },
});
assert.ok(releaseTag === undefined || check, 'Use --check with --release-tag');
const root = fileURLToPath(new URL('..', import.meta.url));
const metadata = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
if (check) {
  const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
  assert.equal(lock.version, metadata.version, 'Update the package-lock.json version to match package.json');
  assert.equal(lock.packages?.['']?.version, metadata.version, 'Update the root lockfile package version');
  if (releaseTag !== undefined) {
    assert.ok(releaseTag === metadata.version || releaseTag === 'v' + metadata.version,
      'The release tag must match package.json version ' + metadata.version);
  }
}
const iconLicense = (await readFile(new URL('../licenses/material-design-icons.txt', import.meta.url), 'utf8')).trimEnd();
const output = new URL('../dist/bayit-9.js', import.meta.url);
for (const { photo } of Object.values(catalog)) {
  if (!photo) continue;
  for (const file of [photo.full, photo.preview]) {
    const match = /^bayit9-wallpaper-[a-z0-9-]+-([a-f0-9]{12})\.webp$/.exec(file);
    assert.ok(match, 'Bundled stock wallpaper filenames must include an asset fingerprint');
    const bytes = await readFile(new URL(file, output));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', file);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file);
    assert.ok(createHash('sha256').update(bytes).digest('hex').startsWith(match[1]), file);
  }
}
const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/index.js'],
  outfile: 'dist/bayit-9.js',
  bundle: true,
  format: 'esm',
  charset: 'utf8',
  target: ['es2022', 'safari16.4'],
  minify: true,
  legalComments: 'inline',
  banner: { js: '/*! Bayit 9 v' + metadata.version + ' */\n/*!\n' + iconLicense + '\n*/' },
  write: false,
  metafile: true,
});

assert.deepEqual(Object.values(result.metafile.outputs).flatMap(item => item.imports), [], 'The distribution must be self-contained');
assert.equal(result.outputFiles.length, 1, 'The distribution must contain a single JavaScript module');
const body = Buffer.from(result.outputFiles[0].contents);
if (check) {
  assert.ok((await readFile(output)).equals(body), 'Rebuild dist/bayit-9.js before committing');
} else {
  await writeFile(output, body);
}
console.log((check ? 'Verified' : 'Built') + ' dist/bayit-9.js (' + body.length + ' bytes)');
