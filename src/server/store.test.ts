import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadDatabase, repairDatabase, resetDatabase, saveDatabase } from './store.ts';

test('repairDatabase repairs partial corruption while keeping valid projects', () => {
  const partial = {
    activeProjectId: 'missing-id',
    projects: [
      null,
      { id: '', title: 'Bad project' },
      { id: 'proj-valid', title: 'Valid Inquiry', question: 'Test Q?' },
    ],
    evidence: [null, { id: 'ev-1', title: 'Kept' }],
    hypotheses: 'not-an-array',
    experiments: undefined,
    memory: [],
    connections: [],
    settings: { theme: 'dark', abstentionThreshold: 99 },
  };

  const result = repairDatabase(partial);
  assert.equal(result.repaired, true);
  assert.equal(result.resetToSeed, false);
  assert.equal(result.db.projects.length, 1);
  assert.equal(result.db.activeProjectId, 'proj-valid');
  assert.equal(result.db.evidence.length, 1);
  assert.deepEqual(result.db.hypotheses, []);
  assert.deepEqual(result.db.experiments, []);
  assert.equal(result.db.settings.theme, 'dark');
  assert.equal(result.db.settings.abstentionThreshold, 0.65);
});

test('repairDatabase resets to Revision 2 seed when completely corrupted', () => {
  const result = repairDatabase({ projects: [] });
  assert.equal(result.repaired, true);
  assert.equal(result.resetToSeed, true);
  assert.equal(result.db.hypotheses.length, 4);
  assert.equal(result.db.experiments.length, 5);
});

test('loadDatabase auto-recovers from truncated JSON, empty files, and saves atomically', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crl-store-test-'));
  const tmpDb = path.join(tmpDir, 'crl-database.json');
  try {
    // Truncated / malformed JSON simulating crash during heavy run
    fs.writeFileSync(tmpDb, '{"activeProjectId": "proj-1", "projects": [{"id":', 'utf-8');
    const recovered = loadDatabase(tmpDb);
    assert.equal(recovered.projects.length, 1);
    assert.equal(recovered.experiments.length, 5);

    // Re-read should now parse cleanly
    const persisted = JSON.parse(fs.readFileSync(tmpDb, 'utf-8'));
    assert.equal(persisted.experiments.length, 5);

    // Empty file recovery
    fs.writeFileSync(tmpDb, '   ', 'utf-8');
    const fromEmpty = loadDatabase(tmpDb);
    assert.equal(fromEmpty.projects.length, 1);

    // Save & reset
    const saved = saveDatabase(fromEmpty, tmpDb);
    assert.equal(saved, true);
    const reset = resetDatabase(tmpDb);
    assert.equal(reset.hypotheses.length, 4);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
