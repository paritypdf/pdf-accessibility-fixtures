import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIXTURE_SPECS } from '../src/generators.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturesDir = resolve(__dirname, '../fixtures');
mkdirSync(fixturesDir, { recursive: true });

for (const spec of FIXTURE_SPECS) {
  const bytes = await spec.build();
  const outPath = resolve(fixturesDir, spec.fileName);
  writeFileSync(outPath, bytes);
  console.log(`Generated ${spec.fileName} (${bytes.byteLength} bytes)`);
}

console.log(`Done: ${FIXTURE_SPECS.length} synthetic PDF fixtures written to ${fixturesDir}`);
