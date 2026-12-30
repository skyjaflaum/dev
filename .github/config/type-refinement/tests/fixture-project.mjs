import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/** Test-only fixture materializer. File keys must remain beneath the temporary project root. */
export async function materializeFixtureProject({ files, compilerOptions = { noEmit: true, strict: true }, projectOptions = {} }) {
  if (!files || typeof files !== 'object' || Array.isArray(files)) throw new TypeError('files must be a relative-path map.');
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-fixture-'));
  const fixtureRoot = path.join(parent, 'fixtures');
  await fs.mkdir(fixtureRoot);
  try {
    for (const [relative, source] of Object.entries(files)) {
      if (!relative || path.isAbsolute(relative) || relative.split(/[\\/]/).some(part => part === '..' || part === '')) {
        throw new Error(`Unsafe fixture file path: ${relative}`);
      }
      const target = path.resolve(fixtureRoot, relative);
      const relation = path.relative(fixtureRoot, target);
      if (relation === '..' || relation.startsWith(`..${path.sep}`) || path.isAbsolute(relation)) throw new Error(`Unsafe fixture file path: ${relative}`);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, source);
    }
    const config = path.join(fixtureRoot, 'tsconfig.json');
    await fs.writeFile(config, JSON.stringify({ compilerOptions, include: ['**/*'], ...projectOptions }));
    return { parent, fixtureRoot, project: config, cleanup: () => fs.rm(parent, { recursive: true, force: true }) };
  } catch (error) {
    await fs.rm(parent, { recursive: true, force: true });
    throw error;
  }
}
