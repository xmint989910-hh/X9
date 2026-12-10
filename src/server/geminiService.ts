import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ConfidenceLevel,
  EvidenceClaim,
  ExperimentRecord,
  HypothesisRecord,
  InvestigationRun,
  LabSettings,
  ResearchProject,
  ScientificDiscipline,
} from '../types/research.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to run live Gemini API synthesis.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapThinkingLevel(depth: LabSettings['thinkingDepth']): ThinkingLevel {
  if (depth === 'LOW') return ThinkingLevel.LOW;
  if (depth === 'HIGH') return ThinkingLevel.HIGH;
  return ThinkingLevel.MEDIUM;
}

function normalizeConfidence(value: string | undefined): ConfidenceLevel {
  if (value === 'High' || value === 'Moderate' || value === 'Low' || value === 'Speculative') {
    return value;
  }
  return 'Moderate';
}

const MAX_OUTPUT_TOKENS = {
  investigation: 16384,
  hypothesis: 6144,
  experiment: 6144,
  metacognition: 4096,
} as const;

function safeParseModelJson(rawText: string | undefined, context: string): Record<string, unknown> {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    const err = new Error(`Gemini returned an empty response during ${context}. Please retry.`);
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(stripped);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('Parsed value is not a JSON object.');
    }
    return parsed as Record<string, unknown>;
  } catch (parseErr) {
    console.error(`[CRL Gemini] Failed to parse JSON during ${context}:`, parseErr);
    const err = new Error(
      `Gemini output during ${context} was truncated or invalid JSON. Try a lower thinking depth or retry.`
    );
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }
}

const INTEGRITY_SYSTEM_PROMPT = `You are the scientific reasoning engine of Cognitive Research Lab (CRL), an interdisciplinary AGI research platform.
Mandatory scientific integrity rules:
1. Distinguish empirical facts, mechanistic models, theoretical interpretations, cross-disciplinary analogies, and speculation.
2. NEVER fabricate citations, DOIs, or unpublished experimental results. If citing literature, cite only well-established, real primary publications or explicitly write "Requires primary literature verification".
3. Always include contradictory evidence, replication caveats, and alternative explanations.
4. Evaluate biological evidence confidence SEPARATELY from AI applicability confidence.
5. Make every AI hypothesis falsifiable with concrete, measurable experimental criteria.
6. NEVER claim that AGI has been achieved. Keep prose concise, rigorous, and free of hype.`;

export async function runGeminiInvestigation(params: {
  question: string;
  objective: string;
  disciplines: ScientificDiscipline[];
  documentExcerpts: string[];
  thinkingDepth: LabSettings['thinkingDepth'];
  projectId: string;
}): Promise<{
  investigation: InvestigationRun;
  evidenceItems: Omit<EvidenceClaim, 'id' | 'code' | 'projectId' | 'createdAt' | 'revisions'>[];
  hypotheses: Omit<HypothesisRecord, 'id' | 'code' | 'projectId' | 'createdAt' | 'updatedAt' | 'revisions'>[];
  experiment: Omit<ExperimentRecord, 'id' | 'code' | 'projectId' | 'hypothesisId' | 'createdAt'>;
}> {
  const ai = getClient();
  const docContext =
    params.documentExcerpts.length > 0
      ? `\nAttached project document excerpts:\n${params.documentExcerpts.join('\n---\n')}`
      : '';

  const prompt = `Conduct a rigorous six-stage interdisciplinary scientific investigation.
Research Question: ${params.question}
Research Objective: ${params.objective}
Selected Disciplines: ${params.disciplines.join(', ')}${docContext}

Return a structured JSON response following the schema. Include 3-4 empirical or formal evidence claims (classify strictly as Empirical Fact, Formal Mathematical Result, Mechanistic Model, Theoretical Interpretation, Speculative Interpretation, Cross-Disciplinary Analogy, or Contradictory Finding), 2-4 cross-disciplinary analogies (classify each as Strong, Partial, Speculative, or Unsupported), 4 falsifiable AI hypotheses with aligned quantitative thresholds, 1 controlled experiment protocol, a 6-stage synthesis, and a metacognitive verdict.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction: INTEGRITY_SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS.investigation,
      thinkingConfig: { thinkingLevel: mapThinkingLevel(params.thinkingDepth) },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          executiveSummary: { type: Type.STRING },
          stage1Empirical: { type: Type.STRING },
          stage2Mechanistic: { type: Type.STRING },
          stage3Synthesis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sourceDiscipline: { type: Type.STRING },
                targetDiscipline: { type: Type.STRING },
                sharedPrinciple: { type: Type.STRING },
                keyDifferences: { type: Type.STRING },
                computationalEquivalent: { type: Type.STRING },
                strength: { type: Type.STRING },
              },
            },
          },
          stage4HypothesisSummary: { type: Type.STRING },
          stage5ConfidenceNote: { type: Type.STRING },
          stage6ValidationNote: { type: Type.STRING },
          metacognitiveVerdict: {
            type: Type.OBJECT,
            properties: {
              decision: { type: Type.STRING },
              sufficientEvidence: { type: Type.BOOLEAN },
              speculationWarning: { type: Type.STRING },
              overlookedContradictions: { type: Type.STRING },
              computeJustification: { type: Type.STRING },
              distinctionNote: { type: Type.STRING },
            },
          },
          limitationsDisclosure: { type: Type.STRING },
          evidenceItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                discipline: { type: Type.STRING },
                observation: { type: Type.STRING },
                underlyingMechanism: { type: Type.STRING },
                experimentalEvidence: { type: Type.STRING },
                classification: { type: Type.STRING },
                supportingReferences: { type: Type.ARRAY, items: { type: Type.STRING } },
                contradictoryReferences: { type: Type.ARRAY, items: { type: Type.STRING } },
                biologicalConfidence: { type: Type.STRING },
                aiApplicabilityConfidence: { type: Type.STRING },
                limitations: { type: Type.STRING },
              },
            },
          },
          hypotheses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                researchQuestion: { type: Type.STRING },
                statement: { type: Type.STRING },
                proposedAiMechanism: { type: Type.STRING },
                theoreticalMotivation: { type: Type.STRING },
                supportingNotes: { type: Type.STRING },
                contradictoryEvidence: { type: Type.STRING },
                alternativeExplanations: { type: Type.STRING },
                potentialApplications: { type: Type.STRING },
                technicalLimitations: { type: Type.STRING },
                missingEvidence: { type: Type.STRING },
                feasibility: { type: Type.STRING },
                biologicalConfidence: { type: Type.STRING },
                aiApplicabilityConfidence: { type: Type.STRING },
              },
            },
          },
          experiment: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              objective: { type: Type.STRING },
              researchQuestion: { type: Type.STRING },
              independentVariables: { type: Type.ARRAY, items: { type: Type.STRING } },
              dependentVariables: { type: Type.ARRAY, items: { type: Type.STRING } },
              controlGroups: { type: Type.ARRAY, items: { type: Type.STRING } },
              baselineModels: { type: Type.ARRAY, items: { type: Type.STRING } },
              ablationStudies: { type: Type.ARRAY, items: { type: Type.STRING } },
              evaluationMetrics: { type: Type.ARRAY, items: { type: Type.STRING } },
              statisticalPlan: { type: Type.STRING },
              computeBudget: { type: Type.STRING },
              expectedResults: { type: Type.STRING },
              falsificationCriteria: { type: Type.STRING },
              reproducibilityRequirements: { type: Type.STRING },
            },
          },
        },
      },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parsed = safeParseModelJson(response.text, 'six-stage investigation') as any;
  const now = new Date().toISOString();

  const validDecision = [
    'Proceed',
    'Ready for Pilot Execution',
    'Gather More Evidence',
    'Revise Speculation',
    'Abstain',
  ].includes(
    parsed.metacognitiveVerdict?.decision
  )
    ? parsed.metacognitiveVerdict.decision
    : 'Gather More Evidence';

  const investigation: InvestigationRun = {
    id: `inv-${Date.now()}`,
    projectId: params.projectId,
    createdAt: now,
    question: params.question,
    objective: params.objective,
    disciplines: params.disciplines,
    sourceLabel: 'Gemini API synthesis',
    executiveSummary: parsed.executiveSummary || 'Synthesis completed.',
    stage1Empirical: parsed.stage1Empirical || '',
    stage2Mechanistic: parsed.stage2Mechanistic || '',
    stage3Synthesis: (parsed.stage3Synthesis || []).map((s: Record<string, string>, idx: number) => ({
      id: `syn-${Date.now()}-${idx}`,
      sourceDiscipline: (s.sourceDiscipline as ScientificDiscipline) || params.disciplines[0] || 'Neuroscience',
      targetDiscipline: (s.targetDiscipline as ScientificDiscipline) || 'Computer Science',
      sharedPrinciple: s.sharedPrinciple || '',
      keyDifferences: s.keyDifferences || '',
      computationalEquivalent: s.computationalEquivalent || '',
      strength: ['Strong', 'Partial', 'Speculative', 'Unsupported'].includes(s.strength)
        ? (s.strength as 'Strong' | 'Partial' | 'Speculative' | 'Unsupported')
        : 'Partial',
    })),
    stage4HypothesisSummary: parsed.stage4HypothesisSummary || '',
    stage5ConfidenceNote: parsed.stage5ConfidenceNote || '',
    stage6ValidationNote: parsed.stage6ValidationNote || '',
    pipelineTrace: [
      { step: 'Research Question', status: 'completed', summary: params.question.slice(0, 90) },
      { step: 'Research Objective', status: 'completed', summary: params.objective.slice(0, 90) },
      { step: 'Scientific Source Collection', status: 'needs_review', summary: 'Verify AI-recalled primary references externally.' },
      { step: 'Empirical Evidence Extraction', status: 'completed', summary: `Extracted ${(parsed.evidenceItems || []).length} structured claims.` },
      { step: 'Mechanistic Analysis', status: 'completed', summary: 'Distinguished mechanisms from interpretations.' },
      { step: 'Interdisciplinary Comparison', status: 'completed', summary: `Compared ${(parsed.stage3Synthesis || []).length} cross-discipline links.` },
      { step: 'Analogy Validation', status: 'completed', summary: 'Classified analogy strengths and key differences.' },
      { step: 'AI Hypothesis Generation', status: 'completed', summary: `Generated ${(parsed.hypotheses || []).length} testable hypotheses.` },
      { step: 'Contradictory Evidence Analysis', status: 'completed', summary: 'Recorded counter-evidence and alternative explanations.' },
      { step: 'Experimental Design', status: 'completed', summary: parsed.experiment?.title || 'Controlled protocol drafted.' },
      { step: 'Falsification', status: 'needs_review', summary: 'Pending empirical lab execution.' },
      { step: 'Knowledge Consolidation', status: 'completed', summary: 'Held outside Semantic memory pending independent verification.' },
      { step: 'Research Memory Update', status: 'completed', summary: 'Saved run into Episodic memory.' },
    ],
    metacognitiveVerdict: {
      decision: validDecision,
      sufficientEvidence: Boolean(parsed.metacognitiveVerdict?.sufficientEvidence),
      speculationWarning: parsed.metacognitiveVerdict?.speculationWarning || 'Review speculative leaps carefully.',
      overlookedContradictions:
        parsed.metacognitiveVerdict?.overlookedContradictions || 'Check matched-FLOP baseline alternatives.',
      computeJustification:
        parsed.metacognitiveVerdict?.computeJustification || 'Run small-scale ablations first.',
      distinctionNote:
        parsed.metacognitiveVerdict?.distinctionNote ||
        'Model-generated synthesis requires independent citation and experimental verification.',
    },
    limitationsDisclosure:
      parsed.limitationsDisclosure ||
      'Generated via Gemini API without live external bibliographic database access. Verify all primary references before formal publication.',
  };

  const evidenceItems = (parsed.evidenceItems || []).map((e: Record<string, unknown>) => ({
    title: String(e.title || 'Untitled claim'),
    discipline: (String(e.discipline || params.disciplines[0] || 'Neuroscience') as ScientificDiscipline),
    observation: String(e.observation || ''),
    underlyingMechanism: String(e.underlyingMechanism || ''),
    experimentalEvidence: String(e.experimentalEvidence || ''),
    classification: ([
      'Empirical Fact',
      'Formal Mathematical Result',
      'Mechanistic Model',
      'Theoretical Interpretation',
      'Speculative Interpretation',
      'Cross-Disciplinary Analogy',
      'Contradictory Finding',
    ].includes(String(e.classification))
      ? String(e.classification)
      : 'Theoretical Interpretation') as EvidenceClaim['classification'],
    supportingReferences: Array.isArray(e.supportingReferences) ? e.supportingReferences.map(String) : [],
    contradictoryReferences: Array.isArray(e.contradictoryReferences) ? e.contradictoryReferences.map(String) : [],
    biologicalConfidence: normalizeConfidence(String(e.biologicalConfidence)),
    aiApplicabilityConfidence: normalizeConfidence(String(e.aiApplicabilityConfidence)),
    limitations: String(e.limitations || 'Requires independent primary-source verification.'),
    provenance: 'Gemini API synthesis (verify primary citations externally)',
    isDemonstration: false,
  }));

  const hypotheses = (parsed.hypotheses || []).map((h: Record<string, unknown>) => ({
    title: String(h.title || 'Untitled hypothesis'),
    researchQuestion: String(h.researchQuestion || params.question),
    statement: String(h.statement || ''),
    proposedAiMechanism: String(h.proposedAiMechanism || ''),
    theoreticalMotivation: String(h.theoreticalMotivation || ''),
    mechanismIds: [],
    supportingEvidenceIds: [],
    supportingNotes: String(h.supportingNotes || ''),
    contradictoryEvidence: String(h.contradictoryEvidence || ''),
    alternativeExplanations: String(h.alternativeExplanations || ''),
    potentialApplications: String(h.potentialApplications || ''),
    technicalLimitations: String(h.technicalLimitations || ''),
    missingEvidence: String(h.missingEvidence || ''),
    feasibility: (['High', 'Moderate', 'Low'].includes(String(h.feasibility))
      ? String(h.feasibility)
      : 'Moderate') as 'High' | 'Moderate' | 'Low',
    biologicalConfidence: normalizeConfidence(String(h.biologicalConfidence)),
    aiApplicabilityConfidence: normalizeConfidence(String(h.aiApplicabilityConfidence)),
    status: 'Proposed' as const,
    isDemonstration: false,
  }));

  const exp = parsed.experiment || {};
  const experiment = {
    title: String(exp.title || 'Controlled Ablation Protocol'),
    objective: String(exp.objective || params.objective),
    researchQuestion: String(exp.researchQuestion || params.question),
    independentVariables: Array.isArray(exp.independentVariables) ? exp.independentVariables.map(String) : [],
    dependentVariables: Array.isArray(exp.dependentVariables) ? exp.dependentVariables.map(String) : [],
    controlGroups: Array.isArray(exp.controlGroups) ? exp.controlGroups.map(String) : [],
    baselineModels: Array.isArray(exp.baselineModels) ? exp.baselineModels.map(String) : [],
    ablationStudies: Array.isArray(exp.ablationStudies) ? exp.ablationStudies.map(String) : [],
    evaluationMetrics: Array.isArray(exp.evaluationMetrics) ? exp.evaluationMetrics.map(String) : [],
    statisticalPlan: String(exp.statisticalPlan || 'Multi-seed comparison with confidence intervals.'),
    computeBudget: String(exp.computeBudget || 'Small-scale pilot ablation budget.'),
    expectedResults: String(exp.expectedResults || ''),
    falsificationCriteria: String(exp.falsificationCriteria || 'Falsified if no statistically significant improvement over matched-FLOP baseline.'),
    reproducibilityRequirements: String(exp.reproducibilityRequirements || 'Fixed seeds, logged configs, negative results retained.'),
    observedOutcome: 'Awaiting live experimental execution.',
    status: 'Designed' as const,
    isDemonstration: false,
  };

  return { investigation, evidenceItems, hypotheses, experiment };
}

export async function generateGeminiHypothesis(params: {
  project: ResearchProject;
  promptFocus: string;
  mechanismName?: string;
  thinkingDepth: LabSettings['thinkingDepth'];
}): Promise<Omit<HypothesisRecord, 'id' | 'code' | 'projectId' | 'createdAt' | 'updatedAt' | 'revisions'>> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Project question: ${params.project.question}
Focus prompt: ${params.promptFocus}
${params.mechanismName ? `Anchor mechanism: ${params.mechanismName}` : ''}
Generate ONE rigorous, falsifiable AI hypothesis in JSON.`,
    config: {
      systemInstruction: INTEGRITY_SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS.hypothesis,
      thinkingConfig: { thinkingLevel: mapThinkingLevel(params.thinkingDepth) },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          researchQuestion: { type: Type.STRING },
          statement: { type: Type.STRING },
          proposedAiMechanism: { type: Type.STRING },
          theoreticalMotivation: { type: Type.STRING },
          supportingNotes: { type: Type.STRING },
          contradictoryEvidence: { type: Type.STRING },
          alternativeExplanations: { type: Type.STRING },
          potentialApplications: { type: Type.STRING },
          technicalLimitations: { type: Type.STRING },
          missingEvidence: { type: Type.STRING },
          feasibility: { type: Type.STRING },
          biologicalConfidence: { type: Type.STRING },
          aiApplicabilityConfidence: { type: Type.STRING },
        },
      },
    },
  });

  const h = safeParseModelJson(response.text, 'hypothesis generation');
  return {
    title: String(h.title || 'Generated AI Hypothesis'),
    researchQuestion: String(h.researchQuestion || params.promptFocus),
    statement: String(h.statement || ''),
    proposedAiMechanism: String(h.proposedAiMechanism || ''),
    theoreticalMotivation: String(h.theoreticalMotivation || ''),
    mechanismIds: [],
    supportingEvidenceIds: [],
    supportingNotes: String(h.supportingNotes || ''),
    contradictoryEvidence: String(h.contradictoryEvidence || ''),
    alternativeExplanations: String(h.alternativeExplanations || ''),
    potentialApplications: String(h.potentialApplications || ''),
    technicalLimitations: String(h.technicalLimitations || ''),
    missingEvidence: String(h.missingEvidence || ''),
    feasibility: (['High', 'Moderate', 'Low'].includes(String(h.feasibility))
      ? String(h.feasibility)
      : 'Moderate') as 'High' | 'Moderate' | 'Low',
    biologicalConfidence: normalizeConfidence(String(h.biologicalConfidence)),
    aiApplicabilityConfidence: normalizeConfidence(String(h.aiApplicabilityConfidence)),
    status: 'Proposed',
    isDemonstration: false,
  };
}

export async function generateGeminiExperiment(params: {
  hypothesis: HypothesisRecord;
  constraints: string;
  thinkingDepth: LabSettings['thinkingDepth'];
}): Promise<Omit<ExperimentRecord, 'id' | 'code' | 'projectId' | 'hypothesisId' | 'createdAt'>> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Design ONE controlled, falsifiable experiment capable of testing and potentially refuting this AI hypothesis:
Title: ${params.hypothesis.title}
Statement: ${params.hypothesis.statement}
Proposed Mechanism: ${params.hypothesis.proposedAiMechanism}
Contradictory Evidence: ${params.hypothesis.contradictoryEvidence}
Additional Constraints: ${params.constraints || 'Matched-FLOP fairness and multi-seed statistical testing.'}`,
    config: {
      systemInstruction: INTEGRITY_SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS.experiment,
      thinkingConfig: { thinkingLevel: mapThinkingLevel(params.thinkingDepth) },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          objective: { type: Type.STRING },
          researchQuestion: { type: Type.STRING },
          independentVariables: { type: Type.ARRAY, items: { type: Type.STRING } },
          dependentVariables: { type: Type.ARRAY, items: { type: Type.STRING } },
          controlGroups: { type: Type.ARRAY, items: { type: Type.STRING } },
          baselineModels: { type: Type.ARRAY, items: { type: Type.STRING } },
          ablationStudies: { type: Type.ARRAY, items: { type: Type.STRING } },
          evaluationMetrics: { type: Type.ARRAY, items: { type: Type.STRING } },
          statisticalPlan: { type: Type.STRING },
          computeBudget: { type: Type.STRING },
          expectedResults: { type: Type.STRING },
          falsificationCriteria: { type: Type.STRING },
          reproducibilityRequirements: { type: Type.STRING },
        },
      },
    },
  });

  const exp = safeParseModelJson(response.text, 'experiment design');
  return {
    title: String(exp.title || `Falsification Test for ${params.hypothesis.code}`),
    objective: String(exp.objective || ''),
    researchQuestion: String(exp.researchQuestion || params.hypothesis.researchQuestion),
    independentVariables: Array.isArray(exp.independentVariables) ? exp.independentVariables.map(String) : [],
    dependentVariables: Array.isArray(exp.dependentVariables) ? exp.dependentVariables.map(String) : [],
    controlGroups: Array.isArray(exp.controlGroups) ? exp.controlGroups.map(String) : [],
    baselineModels: Array.isArray(exp.baselineModels) ? exp.baselineModels.map(String) : [],
    ablationStudies: Array.isArray(exp.ablationStudies) ? exp.ablationStudies.map(String) : [],
    evaluationMetrics: Array.isArray(exp.evaluationMetrics) ? exp.evaluationMetrics.map(String) : [],
    statisticalPlan: String(exp.statisticalPlan || ''),
    computeBudget: String(exp.computeBudget || ''),
    expectedResults: String(exp.expectedResults || ''),
    falsificationCriteria: String(exp.falsificationCriteria || ''),
    reproducibilityRequirements: String(exp.reproducibilityRequirements || ''),
    observedOutcome: 'Awaiting live experimental execution.',
    status: 'Designed',
    isDemonstration: false,
  };
}

export async function runGeminiMetacognitiveAudit(params: {
  project: ResearchProject;
  evidenceCount: number;
  hypotheses: HypothesisRecord[];
  experimentsCount: number;
  thinkingDepth: LabSettings['thinkingDepth'];
}): Promise<{
  critique: string;
  blindSpots: string[];
  shouldAbstain: boolean;
  recommendedNextStep: string;
}> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Perform a strict metacognitive audit of this research project.
Project: ${params.project.title}
Question: ${params.project.question}
Evidence Claims Count: ${params.evidenceCount}
Experiments Count: ${params.experimentsCount}
Hypotheses:
${params.hypotheses.map((h) => `- ${h.code}: ${h.title} (Status: ${h.status}, Bio: ${h.biologicalConfidence}, AI: ${h.aiApplicabilityConfidence})`).join('\n')}

Distinguish model confidence from empirical verification. Identify blind spots, unexamined rival hypotheses, and whether the lab should abstain from conclusions.`,
    config: {
      systemInstruction: INTEGRITY_SYSTEM_PROMPT,
      maxOutputTokens: MAX_OUTPUT_TOKENS.metacognition,
      thinkingConfig: { thinkingLevel: mapThinkingLevel(params.thinkingDepth) },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          critique: { type: Type.STRING },
          blindSpots: { type: Type.ARRAY, items: { type: Type.STRING } },
          shouldAbstain: { type: Type.BOOLEAN },
          recommendedNextStep: { type: Type.STRING },
        },
      },
    },
  });

  const parsed = safeParseModelJson(response.text, 'metacognitive audit');
  return {
    critique: String(parsed.critique || ''),
    blindSpots: Array.isArray(parsed.blindSpots) ? parsed.blindSpots.map(String) : [],
    shouldAbstain: Boolean(parsed.shouldAbstain),
    recommendedNextStep: String(parsed.recommendedNextStep || ''),
  };
}
