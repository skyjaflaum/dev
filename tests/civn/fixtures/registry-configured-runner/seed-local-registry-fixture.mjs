import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const project = path.join(path.dirname(new URL(import.meta.url).pathname), 'original', 'cloudflare-registry');
const require = createRequire(path.join(project, 'package.json'));
const openpgp = await import(require.resolve('openpgp'));
const { build } = await import(require.resolve('esbuild'));
const receipt = JSON.parse(await readFile(new URL('./vendor-input-manifest.json', import.meta.url), 'utf8'));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export async function seedRegistryFixture({ db, bucket, vendorDir, digest }) {
  const keyEntry = await build({
    entryPoints: [path.join(project, 'src/binary-vendor-keys.ts')],
    bundle: true, format: 'esm', platform: 'node', target: 'es2024', write: false,
  });
  const keys = await import(`data:text/javascript;base64,${Buffer.from(keyEntry.outputFiles[0].text).toString('base64')}`);
  const results = {};
  for (const [tool, item] of Object.entries(receipt.vendors)) {
    const files = {};
    for (const [name, expected] of Object.entries({ archive: item.archive, manifest: item.manifest, signature: item.signature })) {
      const bytes = await readFile(path.join(vendorDir, expected.name));
      assert.equal(bytes.byteLength, expected.bytes, `${tool} ${name} length matches receipt`);
      assert.equal(sha256(bytes), expected.sha256, `${tool} ${name} digest matches receipt`);
      files[name] = bytes;
    }
    const manifestText = new TextDecoder('utf-8', { fatal: true }).decode(files.manifest);
    const filename = item.archive.name;
    const entries = manifestText.split(/\r?\n/).filter(Boolean).map(line => {
      const match = /^([a-fA-F0-9]{64})[ \t]+\*?([^\s/\\]+)$/.exec(line);
      assert.ok(match, `${tool} manifest syntax is valid`);
      return { sha256: match[1].toLowerCase(), file: match[2] };
    }).filter(x => x.file === filename);
    assert.equal(entries.length, 1, `${tool} manifest has one exact archive entry`);
    assert.equal(entries[0].sha256, item.archive.sha256, `${tool} signed archive digest matches receipt`);

    const publicKey = await openpgp.readKey({ armoredKey: keys.VENDOR_KEYS[tool] });
    const signatureText = new TextDecoder().decode(files.signature);
    const signature = signatureText.includes('-----BEGIN PGP SIGNATURE-----')
      ? await openpgp.readSignature({ armoredSignature: signatureText })
      : await openpgp.readSignature({ binarySignature: files.signature });
    const verified = await openpgp.verify({
      message: await openpgp.createMessage({ binary: files.manifest }),
      signature, verificationKeys: publicKey,
    });
    assert.ok(verified.signatures.length, `${tool} has a signature`);
    await verified.signatures[0].verified;
    const fingerprint = publicKey.getFingerprint();
    assert.equal(fingerprint.toUpperCase(), item.primary_fingerprint, `${tool} exact primary fingerprint matches receipt`);
    const signatureKeyId = verified.signatures[0].keyID.toHex().toLowerCase();
    const signingKeys = [publicKey, ...publicKey.getSubkeys()];
    const signingKey = signingKeys.find(key => key.getKeyID().toHex().toLowerCase() === signatureKeyId);
    assert.ok(signingKey, `${tool} signature key ID belongs to the pinned public key`);
    assert.equal(signingKey.getFingerprint().toUpperCase(), item.signing_fingerprint, `${tool} exact signing fingerprint matches receipt`);

    const version = item.version;
    const objectKey = `fixture/binaries/${tool}/${version}/linux_amd64.zip`;
    const fixtureKeyId = `${tool}-local-fixture`;
    await db.prepare('INSERT INTO registry_gpg_keys (id,key_id,armor) VALUES (?,?,?)')
      .bind(fixtureKeyId, fingerprint, keys.VENDOR_KEYS[tool]).run();
    await db.prepare('INSERT INTO binary_cache_versions (tool,version,manifest,signature,key_id) VALUES (?,?,?,?,?)')
      .bind(tool, version, manifestText, files.signature, fixtureKeyId).run();
    await bucket.put(objectKey, files.archive, { httpMetadata: { contentType: 'application/zip' } });
    const object = await bucket.get(objectKey);
    assert.ok(object, `${tool} R2 fixture object was written`);
    assert.equal(sha256(new Uint8Array(await object.arrayBuffer())), item.archive.sha256, `${tool} R2 readback matches archive`);
    await db.prepare('INSERT INTO binary_cache_platforms (tool,version,os,arch,sha256,object_key) VALUES (?,?,?,?,?,?)')
      .bind(tool, version, 'linux', 'amd64', item.archive.sha256, objectKey).run();
    results[tool] = { archive_sha256: item.archive.sha256, version, bytes: item.archive.bytes };
  }
  return results;
}
