import type {
  ArchitectureConnection,
  CognitiveLayer,
  ConfidenceLevel,
  EvidenceClaim,
  ExperimentRecord,
  HypothesisRecord,
  MechanismRecord,
  MemoryItem,
  MemoryPriorityFactors,
  MetacognitiveMetrics,
  ReadinessCriterionBreakdown,
  ResearchProject,
  ScientificDiscipline,
} from '../types/research.ts';

export const CONFIDENCE_NUMERIC: Record<ConfidenceLevel, number> = {
  High: 0.9,
  Moderate: 0.65,
  Low: 0.35,
  Speculative: 0.15,
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function isExperimentExecuted(exp: Pick<ExperimentRecord, 'status' | 'executionPhase'>): boolean {
  if (exp.executionPhase === 'executed') return true;
  return (
    exp.status === 'Completed' ||
    exp.status === 'Negative Result' ||
    exp.status === 'Falsified'
  );
}

/**
 * Computes selective adaptive replay priority from the 7 research memory dimensions.
 * Redundancy acts as an explicit penalty so repetitive findings do not crowd out novel errors.
 */
export function computeMemoryPriority(factors: MemoryPriorityFactors): number {
  const weightedPositive =
    clamp01(factors.relevance) * 0.24 +
    clamp01(factors.novelty) * 0.14 +
    clamp01(factors.predictionError) * 0.2 +
    clamp01(factors.uncertainty) * 0.12 +
    clamp01(factors.infoValue) * 0.16 +
    clamp01(factors.transferPotential) * 0.14;

  const redundancyPenalty = clamp01(factors.redundancy) * 0.28;
  const raw = clamp01(weightedPositive - redundancyPenalty + 0.1);
  return Math.round(raw * 1000) / 1000;
}

/**
 * Scientific integrity gate: unverified hypotheses or speculative notes
 * must never automatically become established Semantic Memory.
 */
export function canPromoteToSemanticMemory(
  item: Pick<MemoryItem, 'system' | 'isVerified' | 'confidence' | 'provenance'>,
  requireIndependentVerification = true
): { allowed: boolean; reason: string } {
  if (item.system === 'semantic') {
    return { allowed: false, reason: 'Record is already consolidated in Semantic Memory.' };
  }
  if (requireIndependentVerification && !item.isVerified) {
    return {
      allowed: false,
      reason:
        'Blocked by scientific integrity gate: mark this record as independently verified before promoting to Semantic Memory.',
    };
  }
  if (item.confidence === 'Speculative' || item.confidence === 'Low') {
    return {
      allowed: false,
      reason: `Blocked: ${item.confidence} confidence findings must remain in Working or Episodic memory until strengthened by empirical evidence.`,
    };
  }
  if (!item.provenance || item.provenance.trim().length < 4) {
    return {
      allowed: false,
      reason: 'Blocked: valid source provenance is required for Semantic Memory consolidation.',
    };
  }
  return { allowed: true, reason: 'Eligible for Semantic Memory consolidation.' };
}

/**
 * Transparent Metacognitive Research Controller evaluation (Revision 2).
 * Explicitly separates:
 *  1) Protocol & Design Readiness (literature grounding, falsifiability, baselines, memory gate)
 *  2) Empirical Verification Readiness (executed, non-proposed experiments / total hypotheses)
 * Model confidence is NEVER treated as scientific verification.
 * Overall compositeReadiness = round(0.40 * protocolReadiness + 0.60 * empiricalVerification),
 * capping any unexecuted dossier at 40%.
 */
export function evaluateMetacognitiveGate(
  params: {
    evidence: EvidenceClaim[];
    hypotheses: HypothesisRecord[];
    experiments: ExperimentRecord[];
    memory: MemoryItem[];
  },
  abstentionThreshold = 0.65
): MetacognitiveMetrics {
  const { evidence, hypotheses, experiments, memory } = params;

  const targetClaimCount = 8;
  const verifiedOrStrongClaims = evidence.filter(
    (e) =>
      e.referenceVerificationStatus === 'Verified (DOI/Journal)' ||
      (e.supportingReferences.length > 0 &&
        (e.biologicalConfidence === 'High' || e.biologicalConfidence === 'Moderate'))
  ).length;
  const countRatio = Math.min(1, evidence.length / targetClaimCount);
  const qualityRatio = evidence.length === 0 ? 0 : verifiedOrStrongClaims / evidence.length;
  const evidenceSufficiency =
    evidence.length === 0 ? 0 : Math.round(countRatio * 60 + qualityRatio * 40);

  const claimsWithContradictions = evidence.filter(
    (e) => e.contradictoryReferences.length > 0 || e.classification === 'Contradictory Finding'
  ).length;
  const contradictionCoverage =
    evidence.length === 0 ? 0 : Math.round((claimsWithContradictions / evidence.length) * 100);

  const nonSpeculativeHypotheses = hypotheses.filter(
    (h) => h.aiApplicabilityConfidence !== 'Speculative' && h.biologicalConfidence !== 'Speculative'
  ).length;
  const speculationControl =
    hypotheses.length === 0
      ? 50
      : Math.round((nonSpeculativeHypotheses / hypotheses.length) * 100);

  const experimentCoversHypothesis = (exp: ExperimentRecord, hypId: string) =>
    (exp.hypothesisId === hypId || (exp.linkedHypothesisIds || []).includes(hypId)) &&
    exp.falsificationCriteria.trim().length > 10;

  const falsifiableHypotheses = hypotheses.filter((h) =>
    experiments.some((exp) => experimentCoversHypothesis(exp, h.id))
  ).length;
  const falsifiabilityCoverage =
    hypotheses.length === 0 ? 0 : Math.round((falsifiableHypotheses / hypotheses.length) * 100);

  const semanticItems = memory.filter((m) => m.system === 'semantic');
  const verifiedSemanticItems = semanticItems.filter((m) => m.isVerified).length;
  const memoryVerificationRate =
    semanticItems.length === 0
      ? 100
      : Math.round((verifiedSemanticItems / semanticItems.length) * 100);

  const wellSpecifiedExperiments = experiments.filter(
    (e) =>
      e.baselineModels.length > 0 &&
      e.ablationStudies.length > 0 &&
      e.computeBudget.trim().length > 0 &&
      e.statisticalPlan.trim().length > 0
  ).length;
  const computeJustification =
    experiments.length === 0 ? 0 : Math.round((wellSpecifiedExperiments / experiments.length) * 100);

  const breakdown: ReadinessCriterionBreakdown[] = [
    {
      key: 'evidence',
      label: 'Primary Evidence Grounding',
      score: evidenceSufficiency,
      weight: 0.22,
      numerator: verifiedOrStrongClaims,
      denominator: Math.max(evidence.length, targetClaimCount),
      formulaNote: '60% min(1, N/8) + 40% verified primary reference ratio',
    },
    {
      key: 'contradictions',
      label: 'Contradictory Evidence Audit',
      score: contradictionCoverage,
      weight: 0.18,
      numerator: claimsWithContradictions,
      denominator: evidence.length,
      formulaNote: 'Claims documenting counter-evidence or replication caveats / N',
    },
    {
      key: 'speculation',
      label: 'Speculation Containment',
      score: speculationControl,
      weight: 0.15,
      numerator: nonSpeculativeHypotheses,
      denominator: hypotheses.length,
      formulaNote: 'Non-speculative hypotheses / total hypotheses',
    },
    {
      key: 'falsifiability',
      label: 'Falsification Protocol Coverage',
      score: falsifiabilityCoverage,
      weight: 0.22,
      numerator: falsifiableHypotheses,
      denominator: hypotheses.length,
      formulaNote: 'Hypotheses linked to ≥1 protocol with explicit falsification criteria / H',
    },
    {
      key: 'memoryGate',
      label: 'Semantic Memory Gate Integrity',
      score: memoryVerificationRate,
      weight: 0.11,
      numerator: verifiedSemanticItems,
      denominator: semanticItems.length,
      formulaNote: 'Independently verified Semantic traces / total Semantic traces',
    },
    {
      key: 'computePlan',
      label: 'Compute & Statistical Rigor',
      score: computeJustification,
      weight: 0.12,
      numerator: wellSpecifiedExperiments,
      denominator: experiments.length,
      formulaNote: 'Protocols with baselines + ablations + compute cap + stats plan / E',
    },
  ];

  const protocolReadiness = Math.round(
    breakdown.reduce((sum, item) => sum + item.score * item.weight, 0)
  );

  const executedExperiments = experiments.filter((e) => isExperimentExecuted(e));
  const executedExperimentCount = executedExperiments.length;
  const proposedExperimentCount = experiments.length - executedExperimentCount;

  const empiricallyTestedHypotheses = hypotheses.filter((h) =>
    executedExperiments.some((exp) => experimentCoversHypothesis(exp, h.id))
  ).length;
  const empiricalVerification =
    hypotheses.length === 0
      ? 0
      : Math.round((empiricallyTestedHypotheses / hypotheses.length) * 100);

  // An unexecuted dossier cannot exceed 40% overall scientific readiness.
  const compositeReadiness = Math.round(protocolReadiness * 0.4 + empiricalVerification * 0.6);

  const thresholdPct = Math.round(clamp01(abstentionThreshold) * 100);
  const recommendedActions: string[] = [];

  if (evidence.length < 3 || evidenceSufficiency < 55) {
    recommendedActions.push(
      'Collect additional verified primary empirical evidence claims with explicit limitations.'
    );
  }
  if (contradictionCoverage < 50) {
    recommendedActions.push(
      'Audit claims for overlooked contradictory findings and replication tensions.'
    );
  }
  if (falsifiabilityCoverage < 100 && hypotheses.length > 0) {
    recommendedActions.push(
      `Attach controlled falsification protocols to remaining ${hypotheses.length - falsifiableHypotheses} uncovered hypothesis(es).`
    );
  }
  if (speculationControl < 65) {
    recommendedActions.push(
      'Revise or isolate speculative hypotheses before allocating experimental compute.'
    );
  }
  if (memoryVerificationRate < 100) {
    recommendedActions.push('Review Semantic Memory entries lacking independent verification.');
  }
  if (executedExperimentCount === 0 && experiments.length > 0) {
    recommendedActions.push(
      `Execute pre-registered pilot protocols (${proposedExperimentCount} proposed, 0 executed). Do not promote hypotheses until empirical outcomes are logged.`
    );
  }

  let verdict: MetacognitiveMetrics['verdict'] = 'Proceed';
  let rationale =
    'Both protocol design rigor and executed empirical verification meet the active readiness threshold.';

  if (evidence.length < 2 || protocolReadiness < Math.max(35, thresholdPct - 25)) {
    verdict = 'Abstain';
    rationale = `Protocol readiness (${protocolReadiness}%) falls well below the abstention threshold (${thresholdPct}%). The controller abstains from endorsing conclusions until verified evidence is gathered.`;
  } else if (speculationControl < 50) {
    verdict = 'Revise Speculation';
    rationale =
      'A high proportion of active hypotheses rely on speculative foundations. Narrow claims or gather stronger mechanistic evidence first.';
  } else if (protocolReadiness < thresholdPct || falsifiabilityCoverage < 75) {
    verdict = 'Gather More Evidence';
    rationale = `Protocol readiness (${protocolReadiness}%) is below the configured ${thresholdPct}% threshold or lacks complete falsification coverage (${falsifiableHypotheses}/${hypotheses.length} hypotheses covered).`;
  } else if (executedExperimentCount === 0) {
    verdict = 'Ready for Pilot Execution';
    rationale = `Protocol design rigor is ${protocolReadiness}% (${falsifiableHypotheses}/${hypotheses.length} hypotheses have pre-registered falsification protocols), but empirical verification is 0% (0/${experiments.length} experiments executed). Overall readiness is capped at ${compositeReadiness}% until empirical runs complete.`;
  } else if (compositeReadiness < thresholdPct) {
    verdict = 'Gather More Evidence';
    rationale = `${executedExperimentCount}/${experiments.length} experiment(s) executed (${empiricalVerification}% hypothesis verification). Complete remaining pre-registered runs to reach the ${thresholdPct}% overall readiness threshold.`;
  }

  return {
    evidenceSufficiency,
    contradictionCoverage,
    speculationControl,
    falsifiabilityCoverage,
    memoryVerificationRate,
    computeJustification,
    protocolReadiness,
    empiricalVerification,
    proposedExperimentCount,
    executedExperimentCount,
    compositeReadiness,
    breakdown,
    verdict,
    rationale,
    recommendedActions,
  };
}

export function validateResearchQuestion(
  question: string,
  objective: string,
  disciplines: ScientificDiscipline[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (question.trim().length < 12) {
    errors.push('Research question must be at least 12 characters and pose a clear scientific inquiry.');
  }
  if (objective.trim().length < 8) {
    errors.push('Research objective must be at least 8 characters.');
  }
  if (disciplines.length === 0) {
    errors.push('Select at least one scientific discipline.');
  }
  return { valid: errors.length === 0, errors };
}

export function sortMemoryByAdaptiveReplay(
  items: MemoryItem[]
): Array<MemoryItem & { priorityScore: number }> {
  return items
    .map((item) => ({
      ...item,
      priorityScore: computeMemoryPriority(item.factors),
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

export function generateArchitectureMermaid(
  layers: CognitiveLayer[],
  mechanisms: MechanismRecord[],
  connections: ArchitectureConnection[]
): string {
  const lines: string[] = ['flowchart TB'];
  for (const layer of layers) {
    lines.push(`  subgraph L${layer.id}["Layer ${layer.id}: ${layer.name}"]`);
    const layerMechs = mechanisms.filter((m) => m.layerId === layer.id);
    for (const m of layerMechs) {
      const safeName = m.name.replace(/"/g, "'");
      lines.push(`    ${m.id.replace('-', '_')}["${m.number}. ${safeName}"]`);
    }
    lines.push('  end');
  }
  for (const conn of connections) {
    const from = conn.fromMechanismId.replace('-', '_');
    const to = conn.toMechanismId.replace('-', '_');
    const arrow =
      conn.signalType === 'Feedback' || conn.signalType === 'Memory Replay' ? '-.->' : '-->';
    const label = conn.label.replace(/"/g, "'");
    lines.push(`  ${from} ${arrow}|"${conn.signalType}: ${label}"| ${to}`);
  }
  return lines.join('\n');
}

export function generateMarkdownReport(params: {
  project: ResearchProject;
  evidence: EvidenceClaim[];
  hypotheses: HypothesisRecord[];
  experiments: ExperimentRecord[];
  mechanisms: MechanismRecord[];
  metrics: MetacognitiveMetrics;
}): string {
  const { project, evidence, hypotheses, experiments, mechanisms, metrics } = params;
  const latestInv = project.investigations[0];
  const proposedExps = experiments.filter((e) => !isExperimentExecuted(e));
  const executedExps = experiments.filter((e) => isExperimentExecuted(e));
  const allRefs = Array.from(
    new Set(evidence.flatMap((e) => [...e.supportingReferences, ...e.contradictoryReferences]))
  );

  const lines: string[] = [
    `# ${project.title}${project.revision ? ` — ${project.revision}` : ''}`,
    '',
    `**Platform:** Cognitive Research Lab (CRL)  `,
    `**Generated:** ${new Date().toISOString()}  `,
    `**Status:** ${project.status}${project.isDemonstration ? ' · Demonstration Seed Data (Pre-Registered Protocols)' : ''}  `,
    `**Disciplines:** ${project.disciplines.join(', ')}  `,
    `**Experiments:** ${proposedExps.length} Proposed / Pre-Registered · ${executedExps.length} Executed`,
    '',
    '> **Scientific Integrity Notice:** Untested hypotheses are never presented as verified discoveries. Confidence labels distinguish biological evidence from AI applicability, and model confidence is never treated as scientific verification. This platform does not claim AGI has been achieved.',
    '',
    '## 1. Executive Summary',
    latestInv?.executiveSummary ??
      `This report compiles ${evidence.length} evidence claims, ${hypotheses.length} hypotheses, and ${experiments.length} controlled experimental protocols for "${project.title}". Current metacognitive verdict: **${metrics.verdict}** (Protocol Readiness: ${metrics.protocolReadiness}%, Empirical Verification: ${metrics.empiricalVerification}%, Overall: ${metrics.compositeReadiness}%).`,
    '',
    ...(project.auditLog && project.auditLog.length > 0
      ? [
          '### Revision Audit & Correction Log',
          '| ID | Category | Previous State (Rev 1) | Corrected State (Rev 2) | Verification Source |',
          '| --- | --- | --- | --- | --- |',
          ...project.auditLog.map(
            (a) =>
              `| ${a.id} | ${a.category} | ${a.previousState} | ${a.correctedState} | ${a.verificationSource} |`
          ),
          '',
        ]
      : []),
    '## 2. Research Question & Objective',
    `**Question:** ${project.question}`,
    '',
    `**Objective:** ${project.objective}`,
    '',
    '## 3. Scientific Evidence',
    ...evidence.flatMap((e) => [
      `### ${e.code}: ${e.title}`,
      `- **Discipline:** ${e.discipline} | **Classification:** ${e.classification}${e.referenceVerificationStatus ? ` | **Ref Status:** ${e.referenceVerificationStatus}` : ''}`,
      `- **Confidence:** Biological: ${e.biologicalConfidence} · AI Applicability: ${e.aiApplicabilityConfidence}`,
      `- **Observation:** ${e.observation}`,
      `- **Mechanism:** ${e.underlyingMechanism}`,
      `- **Experimental Evidence:** ${e.experimentalEvidence}`,
      `- **Limitations:** ${e.limitations}`,
      '',
    ]),
    '## 4. Mechanistic Analysis',
    latestInv?.stage2Mechanistic ??
      'Mechanisms mapped across cellular substrate, world models, workspace/memory consolidation, metacognitive control, and open-endedness.',
    '',
    ...mechanisms
      .filter(
        (m) =>
          evidence.some((e) => e.mechanismId === m.id) ||
          hypotheses.some((h) => h.mechanismIds.includes(m.id))
      )
      .map(
        (m) =>
          `- **${m.number}. ${m.name} (Layer ${m.layerId}):** ${m.mathematicalProperties} *Scale:* ${m.temporalScale}, ${m.spatialScale}.`
      ),
    '',
    '## 5. Interdisciplinary Connections',
    ...(latestInv?.stage3Synthesis.length
      ? latestInv.stage3Synthesis.map(
          (s) =>
            `- **${s.sourceDiscipline} ↔ ${s.targetDiscipline} [${s.strength}]:** ${s.sharedPrinciple} *Key differences:* ${s.keyDifferences} *Computational equivalent:* ${s.computationalEquivalent}`
        )
      : ['No formal cross-disciplinary synthesis links recorded yet.']),
    '',
    '## 6. AI Hypotheses & Aligned Thresholds',
    ...hypotheses.flatMap((h) => [
      `### ${h.code}: ${h.title} (${h.status})`,
      `- **Statement:** ${h.statement}`,
      ...(h.quantitativePrediction
        ? [`- **Quantitative Prediction:** ${h.quantitativePrediction}`]
        : []),
      ...(h.primaryMetric ? [`- **Primary Metric:** ${h.primaryMetric}`] : []),
      ...(h.successThreshold ? [`- **Success / Falsification Threshold:** ${h.successThreshold}`] : []),
      ...(h.linkedExperimentCodes?.length
        ? [`- **Linked Experiments:** ${h.linkedExperimentCodes.join(', ')}`]
        : []),
      `- **Proposed AI Mechanism:** ${h.proposedAiMechanism}`,
      `- **Theoretical Motivation:** ${h.theoreticalMotivation}`,
      `- **Feasibility:** ${h.feasibility} | **Bio Confidence:** ${h.biologicalConfidence} | **AI Confidence:** ${h.aiApplicabilityConfidence}`,
      `- **Alternative Explanations:** ${h.alternativeExplanations}`,
      `- **Missing Evidence:** ${h.missingEvidence}`,
      '',
    ]),
    '## 7. Supporting and Contradictory Evidence',
    ...hypotheses.map(
      (h) =>
        `- **${h.code}:** *Supporting:* ${h.supportingNotes} | *Contradictory:* ${h.contradictoryEvidence}`
    ),
    '',
    '## 8. Experimental Designs & Falsification Criteria',
    `**Execution Summary:** ${proposedExps.length} Proposed / Pre-Registered · ${executedExps.length} Executed. No empirical outcomes are fabricated.`,
    '',
    '### 8A. Proposed / Pre-Registered Experiments (Not Yet Executed)',
    ...(proposedExps.length
      ? proposedExps.flatMap((exp) => [
          `#### ${exp.code}: ${exp.title} (${exp.status} — Not Executed)`,
          `- **Objective:** ${exp.objective}`,
          ...(exp.datasetsAndEnvironments?.length
            ? [`- **Datasets / Environments:** ${exp.datasetsAndEnvironments.join('; ')}`]
            : []),
          ...(exp.modelSpecifications?.length
            ? [`- **Model Specifications:** ${exp.modelSpecifications.join('; ')}`]
            : []),
          `- **Independent Variables:** ${exp.independentVariables.join('; ')}`,
          `- **Dependent Variables:** ${exp.dependentVariables.join('; ')}`,
          `- **Control Groups:** ${exp.controlGroups.join('; ')}`,
          `- **Baselines:** ${exp.baselineModels.join('; ')}`,
          `- **Ablations:** ${exp.ablationStudies.join('; ')}`,
          ...(exp.randomSeeds ? [`- **Random Seeds:** ${exp.randomSeeds}`] : []),
          `- **Compute Budget:** ${exp.computeBudget}`,
          `- **Statistical Plan:** ${exp.statisticalPlan}`,
          ...(exp.confidenceIntervalMethod
            ? [`- **Confidence Intervals:** ${exp.confidenceIntervalMethod}`]
            : []),
          ...(exp.equivalenceTestPlan
            ? [`- **Equivalence Testing:** ${exp.equivalenceTestPlan}`]
            : []),
          ...(exp.stoppingCriteria ? [`- **Stopping Criteria:** ${exp.stoppingCriteria}`] : []),
          `- **Falsification Criteria:** ${exp.falsificationCriteria}`,
          `- **Observed Outcome:** ${exp.observedOutcome || 'Not yet executed — no empirical outcome.'}`,
          '',
        ])
      : ['None.']),
    '### 8B. Executed Experiments',
    ...(executedExps.length
      ? executedExps.flatMap((exp) => [
          `#### ${exp.code}: ${exp.title} (${exp.status})`,
          `- **Observed Outcome:** ${exp.observedOutcome || 'Outcome pending logging.'}`,
          '',
        ])
      : ['*None executed to date (0 executed runs). All empirical claims remain pending live execution.*']),
    '',
    '## 9. Transparent Readiness & Confidence Assessment',
    `- **Controller Verdict:** ${metrics.verdict}`,
    `- **Overall Scientific Readiness:** ${metrics.compositeReadiness}% *(Formula: 0.40 × Protocol Readiness + 0.60 × Empirical Verification; capped at 40% before execution)*`,
    `- **Protocol & Design Readiness:** ${metrics.protocolReadiness}%`,
    `- **Empirical Verification Readiness:** ${metrics.empiricalVerification}% (${executedExps.length}/${experiments.length} experiments executed)`,
    '',
    '| Criterion | Weight | Raw Count | Score | Formula |',
    '| --- | --- | --- | --- | --- |',
    ...metrics.breakdown.map(
      (b) =>
        `| ${b.label} | ${Math.round(b.weight * 100)}% | ${b.numerator}/${b.denominator} | ${b.score}% | ${b.formulaNote} |`
    ),
    '',
    `- **Rationale:** ${metrics.rationale}`,
    '',
    '## 10. Executable Research Roadmap',
    ...(project.roadmap.length
      ? project.roadmap.map((step, i) => `${i + 1}. ${step}`)
      : ['1. Expand empirical source collection and complete pre-registered ablations.']),
    '',
    '## 11. Independently Verified References',
    ...(allRefs.length ? allRefs.map((ref, i) => `${i + 1}. ${ref}`) : ['No primary references recorded yet.']),
    '',
  ];

  return lines.join('\n');
}
