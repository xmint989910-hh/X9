import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPromoteToSemanticMemory,
  computeMemoryPriority,
  evaluateMetacognitiveGate,
  generateArchitectureMermaid,
  generateMarkdownReport,
  sortMemoryByAdaptiveReplay,
  validateResearchQuestion,
} from './researchLogic';
import { createSeedDatabase } from '../data/seedData';
import { COGNITIVE_LAYERS, FIFTEEN_MECHANISMS } from '../data/mechanisms';

test('computeMemoryPriority rewards relevance/error and penalizes redundancy', () => {
  const highNovelty = computeMemoryPriority({
    relevance: 0.9,
    novelty: 0.85,
    predictionError: 0.85,
    uncertainty: 0.7,
    infoValue: 0.9,
    transferPotential: 0.8,
    redundancy: 0.1,
  });

  const highRedundancy = computeMemoryPriority({
    relevance: 0.9,
    novelty: 0.85,
    predictionError: 0.85,
    uncertainty: 0.7,
    infoValue: 0.9,
    transferPotential: 0.8,
    redundancy: 0.95,
  });

  assert.ok(highNovelty > highRedundancy, 'Redundant item must score lower');
  assert.ok(highNovelty <= 1 && highRedundancy >= 0, 'Scores must remain bounded in [0, 1]');
});

test('canPromoteToSemanticMemory blocks unverified and speculative items', () => {
  const unverified = canPromoteToSemanticMemory({
    system: 'episodic',
    isVerified: false,
    confidence: 'High',
    provenance: 'Peer-reviewed study',
  });
  assert.equal(unverified.allowed, false);

  const speculative = canPromoteToSemanticMemory({
    system: 'episodic',
    isVerified: true,
    confidence: 'Speculative',
    provenance: 'Initial hunch',
  });
  assert.equal(speculative.allowed, false);

  const valid = canPromoteToSemanticMemory({
    system: 'episodic',
    isVerified: true,
    confidence: 'High',
    provenance: 'EV-01 · Nature 2022',
  });
  assert.equal(valid.allowed, true);
});

test('evaluateMetacognitiveGate abstains when evidence is insufficient and caps unexecuted dossiers at 40%', () => {
  const emptyResult = evaluateMetacognitiveGate(
    { evidence: [], hypotheses: [], experiments: [], memory: [] },
    0.65
  );
  assert.equal(emptyResult.verdict, 'Abstain');
  assert.ok(emptyResult.recommendedActions.length > 0);

  const db = createSeedDatabase();
  const demoResult = evaluateMetacognitiveGate(
    {
      evidence: db.evidence,
      hypotheses: db.hypotheses,
      experiments: db.experiments,
      memory: db.memory,
    },
    0.65
  );
  assert.equal(demoResult.proposedExperimentCount, 5);
  assert.equal(demoResult.executedExperimentCount, 0);
  assert.equal(demoResult.empiricalVerification, 0);
  assert.equal(demoResult.falsifiabilityCoverage, 100);
  assert.equal(demoResult.memoryVerificationRate, 100);
  assert.ok(demoResult.protocolReadiness >= 90);
  assert.ok(demoResult.compositeReadiness <= 40, 'Unexecuted dossiers must not exceed 40% readiness');
  assert.equal(demoResult.verdict, 'Ready for Pilot Execution');
  assert.equal(demoResult.breakdown.length, 6);

  const weightSum = demoResult.breakdown.reduce((acc, row) => acc + row.weight, 0);
  assert.ok(Math.abs(weightSum - 1) < 0.001, 'Breakdown weights must sum to 1.0');

  // Marking experiments executed must raise empirical verification and overall readiness above 40%
  const executedExperiments = db.experiments.map((e, i) =>
    i < 4 ? { ...e, status: 'Completed' as const, executionPhase: 'executed' as const } : e
  );
  const afterRun = evaluateMetacognitiveGate(
    {
      evidence: db.evidence,
      hypotheses: db.hypotheses,
      experiments: executedExperiments,
      memory: db.memory,
    },
    0.65
  );
  assert.equal(afterRun.executedExperimentCount, 4);
  assert.ok(afterRun.empiricalVerification > 0);
  assert.ok(afterRun.compositeReadiness > 40);
});

test('Revision 2 seed dossier satisfies bibliographic, hypothesis, and machine-spec invariants', () => {
  const db = createSeedDatabase();
  const proj = db.projects[0];
  assert.ok(proj.revision?.includes('Revision 2'));
  assert.ok((proj.auditLog?.length ?? 0) >= 8);

  const ev02 = db.evidence.find((e) => e.code === 'EV-02');
  assert.equal(ev02?.classification, 'Formal Mathematical Result');

  const ev06 = db.evidence.find((e) => e.code === 'EV-06');
  assert.ok(ev06?.contradictoryReferences.some((r) => r.includes('Synthese')));
  assert.ok(ev06?.contradictoryReferences.some((r) => r.includes('2019')));

  const ev05 = db.evidence.find((e) => e.code === 'EV-05');
  assert.ok(ev05?.contradictoryReferences.some((r) => r.includes('10.1038/s41586-025-08888-1')));

  assert.equal(db.hypotheses.length, 4);
  for (const h of db.hypotheses) {
    assert.ok(h.primaryMetric && h.successThreshold && h.linkedExperimentCodes?.length);
  }

  assert.equal(db.experiments.length, 5);
  assert.deepEqual(
    db.experiments.map((e) => e.code),
    ['EXP-01', 'EXP-02', 'EXP-03', 'EXP-04', 'EXP-05']
  );
  for (const exp of db.experiments) {
    assert.equal(exp.executionPhase, 'proposed');
    assert.equal(exp.machineSpec?.schemaVersion, 'crl-exp-spec/v2');
    assert.equal(exp.machineSpec?.executionState, 'proposed_not_executed');
    assert.ok((exp.machineSpec?.training.seeds.length ?? 0) >= 10);
  }

  const exp03 = db.experiments.find((e) => e.code === 'EXP-03');
  assert.ok(exp03?.equivalenceTestPlan?.includes('TOST'));
  assert.ok(exp03?.machineSpec?.statistics.equivalenceTest?.margin.includes('3.0'));
});

test('validateResearchQuestion rejects short or incomplete submissions', () => {
  const invalid = validateResearchQuestion('Short?', 'Test', []);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 3);

  const valid = validateResearchQuestion(
    'How does hippocampal replay affect continual causal learning?',
    'Compare replay strategies under shift.',
    ['Neuroscience', 'Computer Science']
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.errors.length, 0);
});

test('sortMemoryByAdaptiveReplay orders items descending by computed priority', () => {
  const db = createSeedDatabase();
  const sorted = sortMemoryByAdaptiveReplay(db.memory);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i - 1].priorityScore >= sorted[i].priorityScore);
  }
});

test('generateArchitectureMermaid and generateMarkdownReport produce structured artifacts', () => {
  const db = createSeedDatabase();
  const mermaid = generateArchitectureMermaid(COGNITIVE_LAYERS, FIFTEEN_MECHANISMS, db.connections);
  assert.ok(mermaid.startsWith('flowchart TB'));
  assert.ok(mermaid.includes('Layer 1: Cellular and Computational Substrate'));
  assert.ok(mermaid.includes('mech_09 -.->'));

  const metrics = evaluateMetacognitiveGate({
    evidence: db.evidence,
    hypotheses: db.hypotheses,
    experiments: db.experiments,
    memory: db.memory,
  });

  const report = generateMarkdownReport({
    project: db.projects[0],
    evidence: db.evidence,
    hypotheses: db.hypotheses,
    experiments: db.experiments,
    mechanisms: FIFTEEN_MECHANISMS,
    metrics,
  });

  assert.ok(report.includes('## 1. Executive Summary'));
  assert.ok(report.includes('## 6. AI Hypotheses'));
  assert.ok(report.includes('8A.'));
  assert.ok(report.includes('8B.'));
  assert.ok(report.includes('## 11. Independently Verified References'));
  assert.ok(report.includes('does not claim AGI has been achieved'));
});
