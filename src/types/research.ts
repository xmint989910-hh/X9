export type NavSection =
  | 'dashboard'
  | 'evidence'
  | 'mechanisms'
  | 'hypotheses'
  | 'experiments'
  | 'architecture'
  | 'memory'
  | 'reports'
  | 'settings';

export type ConfidenceLevel = 'High' | 'Moderate' | 'Low' | 'Speculative';

export type EvidenceClassification =
  | 'Empirical Fact'
  | 'Formal Mathematical Result'
  | 'Mechanistic Model'
  | 'Theoretical Interpretation'
  | 'Speculative Interpretation'
  | 'Cross-Disciplinary Analogy'
  | 'Contradictory Finding';

export type AnalogyStrength = 'Strong' | 'Partial' | 'Speculative' | 'Unsupported';

export type HypothesisStatus =
  | 'Proposed'
  | 'Under Review'
  | 'Experimental'
  | 'Partially Supported'
  | 'Falsified'
  | 'Abstained';

export type ExperimentStatus =
  | 'Designed'
  | 'Simulated'
  | 'In Progress'
  | 'Completed'
  | 'Negative Result'
  | 'Falsified';

export type ExperimentExecutionPhase = 'proposed' | 'executed';

export type MemorySystemType = 'working' | 'episodic' | 'semantic';

export type CognitiveLayerId = 1 | 2 | 3 | 4 | 5;

export const SCIENTIFIC_DISCIPLINES = [
  'Neuroscience',
  'Biology',
  'Evolution',
  'Physics',
  'Chemistry',
  'Mathematics',
  'Psychology',
  'Cognitive Science',
  'Ecology',
  'Linguistics',
  'Anthropology',
  'Philosophy',
  'Computer Science',
  'Robotics',
  'Information Theory',
] as const;

export type ScientificDiscipline = (typeof SCIENTIFIC_DISCIPLINES)[number];

export const PIPELINE_STEPS = [
  'Research Question',
  'Research Objective',
  'Scientific Source Collection',
  'Empirical Evidence Extraction',
  'Mechanistic Analysis',
  'Interdisciplinary Comparison',
  'Analogy Validation',
  'AI Hypothesis Generation',
  'Contradictory Evidence Analysis',
  'Experimental Design',
  'Falsification',
  'Knowledge Consolidation',
  'Research Memory Update',
] as const;

export interface CognitiveLayer {
  id: CognitiveLayerId;
  name: string;
  shortName: string;
  objective: string;
  keyProcesses: string[];
  temporalScale: string;
  spatialScale: string;
}

export interface MechanismRecord {
  id: string;
  number: number;
  name: string;
  layerId: CognitiveLayerId;
  disciplines: ScientificDiscipline[];
  summary: string;
  scientificFoundation: string;
  mathematicalProperties: string;
  biologicalImplementation: string;
  computationalInterpretation: string;
  temporalScale: string;
  spatialScale: string;
  supportingEvidence: string[];
  contradictoryEvidence: string[];
  potentialAiApplications: string[];
  primaryCitations: string[];
  biologicalConfidence: ConfidenceLevel;
  aiApplicabilityConfidence: ConfidenceLevel;
  limitations: string;
}

export interface RevisionEntry {
  timestamp: string;
  note: string;
  author: string;
}

export interface AuditCorrectionEntry {
  id: string;
  category: 'Bibliographic' | 'Consistency' | 'Threshold Alignment' | 'Methodology' | 'Scoring';
  previousState: string;
  correctedState: string;
  verificationSource: string;
}

export interface UploadedDocument {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  excerpt: string;
  extractionNote?: string;
}

export interface PipelineStepRecord {
  step: (typeof PIPELINE_STEPS)[number];
  status: 'completed' | 'needs_review' | 'pending';
  summary: string;
}

export interface CrossDisciplinaryLink {
  id: string;
  sourceDiscipline: ScientificDiscipline;
  targetDiscipline: ScientificDiscipline;
  sharedPrinciple: string;
  keyDifferences: string;
  computationalEquivalent: string;
  strength: AnalogyStrength;
}

export interface InvestigationRun {
  id: string;
  projectId: string;
  createdAt: string;
  question: string;
  objective: string;
  disciplines: ScientificDiscipline[];
  sourceLabel: 'Demonstration seed' | 'Gemini API synthesis' | 'Manual researcher entry';
  executiveSummary: string;
  stage1Empirical: string;
  stage2Mechanistic: string;
  stage3Synthesis: CrossDisciplinaryLink[];
  stage4HypothesisSummary: string;
  stage5ConfidenceNote: string;
  stage6ValidationNote: string;
  pipelineTrace: PipelineStepRecord[];
  metacognitiveVerdict: {
    decision:
      | 'Proceed'
      | 'Ready for Pilot Execution'
      | 'Gather More Evidence'
      | 'Revise Speculation'
      | 'Abstain';
    sufficientEvidence: boolean;
    speculationWarning: string;
    overlookedContradictions: string;
    computeJustification: string;
    distinctionNote: string;
  };
  limitationsDisclosure: string;
}

export interface ResearchProject {
  id: string;
  revision?: string;
  title: string;
  question: string;
  objective: string;
  disciplines: ScientificDiscipline[];
  createdAt: string;
  updatedAt: string;
  isDemonstration: boolean;
  status: 'Active' | 'Archived' | 'Needs Evidence';
  documents: UploadedDocument[];
  investigations: InvestigationRun[];
  roadmap: string[];
  auditLog?: AuditCorrectionEntry[];
}

export interface EvidenceClaim {
  id: string;
  code: string;
  projectId: string;
  title: string;
  discipline: ScientificDiscipline;
  mechanismId?: string;
  observation: string;
  underlyingMechanism: string;
  experimentalEvidence: string;
  classification: EvidenceClassification;
  supportingReferences: string[];
  contradictoryReferences: string[];
  referenceVerificationStatus?: 'Verified (DOI/Journal)' | 'Partial — Check Pending' | 'Unverified';
  biologicalConfidence: ConfidenceLevel;
  aiApplicabilityConfidence: ConfidenceLevel;
  limitations: string;
  provenance: string;
  isDemonstration: boolean;
  createdAt: string;
  revisions: RevisionEntry[];
}

export interface HypothesisRecord {
  id: string;
  code: string;
  projectId: string;
  title: string;
  researchQuestion: string;
  statement: string;
  quantitativePrediction?: string;
  primaryMetric?: string;
  successThreshold?: string;
  linkedExperimentCodes?: string[];
  proposedAiMechanism: string;
  theoreticalMotivation: string;
  mechanismIds: string[];
  supportingEvidenceIds: string[];
  supportingNotes: string;
  contradictoryEvidence: string;
  alternativeExplanations: string;
  potentialApplications: string;
  technicalLimitations: string;
  missingEvidence: string;
  feasibility: 'High' | 'Moderate' | 'Low';
  biologicalConfidence: ConfidenceLevel;
  aiApplicabilityConfidence: ConfidenceLevel;
  status: HypothesisStatus;
  isDemonstration: boolean;
  createdAt: string;
  updatedAt: string;
  revisions: RevisionEntry[];
}

export interface MachineExperimentSpec {
  schemaVersion: 'crl-exp-spec/v2';
  experimentCode: string;
  revision: string;
  executionState: 'proposed_not_executed' | 'in_progress' | 'executed';
  hypothesisCodes: string[];
  environmentOrDataset: {
    name: string;
    tasksOrSplits: string[];
    shiftProtocol: string;
  };
  models: Array<{
    id: string;
    role: 'treatment' | 'baseline' | 'ablation' | 'control' | 'oracle';
    architecture: string;
    paramsApprox: string;
    matchedFlopsBudget: string;
  }>;
  training: {
    seeds: number[];
    seedCount: number;
    optimizer: string;
    learningRateSchedule: string;
    totalFlopsCap: string;
    gpuHoursBudget: number;
    wallClockCapHours: number;
  };
  metrics: Array<{
    name: string;
    unit: string;
    direction: 'higher_is_better' | 'lower_is_better' | 'target_bound';
    primary: boolean;
  }>;
  statistics: {
    primaryTest: string;
    multipleComparisonCorrection: string;
    alpha: number;
    confidenceInterval: string;
    equivalenceTest?: {
      method: string;
      margin: string;
      alpha: number;
    };
    minimumDetectableEffect: string;
  };
  stoppingCriteria: string[];
  falsificationPredicate: string;
}

export interface ExperimentRecord {
  id: string;
  code: string;
  projectId: string;
  hypothesisId: string;
  linkedHypothesisIds?: string[];
  executionPhase?: ExperimentExecutionPhase;
  title: string;
  objective: string;
  researchQuestion: string;
  datasetsAndEnvironments?: string[];
  modelSpecifications?: string[];
  independentVariables: string[];
  dependentVariables: string[];
  controlGroups: string[];
  baselineModels: string[];
  ablationStudies: string[];
  evaluationMetrics: string[];
  randomSeeds?: string;
  statisticalPlan: string;
  confidenceIntervalMethod?: string;
  equivalenceTestPlan?: string;
  stoppingCriteria?: string;
  computeBudget: string;
  expectedResults: string;
  falsificationCriteria: string;
  reproducibilityRequirements: string;
  observedOutcome?: string;
  status: ExperimentStatus;
  isDemonstration: boolean;
  createdAt: string;
  machineSpec?: MachineExperimentSpec;
}

export interface MemoryPriorityFactors {
  relevance: number; // 0-1
  novelty: number; // 0-1
  predictionError: number; // 0-1
  uncertainty: number; // 0-1
  infoValue: number; // 0-1
  transferPotential: number; // 0-1
  redundancy: number; // 0-1 (penalty)
}

export interface MemoryItem {
  id: string;
  projectId: string;
  system: MemorySystemType;
  processTag: 'Episodic consolidation' | 'Semantic abstraction' | 'Hypothesis revision' | 'Research planning';
  title: string;
  content: string;
  provenance: string;
  confidence: ConfidenceLevel;
  isVerified: boolean;
  verificationNote: string;
  linkedEntityId?: string;
  replayCount: number;
  lastReplayedAt: string;
  createdAt: string;
  factors: MemoryPriorityFactors;
  revisions: RevisionEntry[];
}

export interface ArchitectureConnection {
  id: string;
  projectId: string;
  fromMechanismId: string;
  toMechanismId: string;
  signalType: 'Feedforward' | 'Feedback' | 'Modulatory' | 'Memory Replay';
  label: string;
  rationale: string;
}

export interface ArchitecturePreset {
  id: string;
  name: string;
  description: string;
  includedMechanismIds: string[];
  missingCapabilities: string[];
  estimatedComplexity: 'Low' | 'Moderate' | 'High';
}

export interface LabSettings {
  theme: 'light' | 'dark';
  thinkingDepth: 'LOW' | 'MEDIUM' | 'HIGH';
  abstentionThreshold: number; // 0.3 to 0.9
  requireIndependentVerification: boolean;
  showDemonstrationBadges: boolean;
}

export interface LabDatabase {
  activeProjectId: string;
  projects: ResearchProject[];
  evidence: EvidenceClaim[];
  hypotheses: HypothesisRecord[];
  experiments: ExperimentRecord[];
  memory: MemoryItem[];
  connections: ArchitectureConnection[];
  settings: LabSettings;
}

export interface ReadinessCriterionBreakdown {
  key: string;
  label: string;
  score: number; // 0-100
  weight: number; // fraction summing to 1.0 within protocolReadiness
  numerator: number;
  denominator: number;
  formulaNote: string;
}

export interface MetacognitiveMetrics {
  evidenceSufficiency: number; // 0-100
  contradictionCoverage: number; // 0-100
  speculationControl: number; // 0-100
  falsifiabilityCoverage: number; // 0-100
  memoryVerificationRate: number; // 0-100
  computeJustification: number; // 0-100
  protocolReadiness: number; // 0-100 (pre-execution design rigor)
  empiricalVerification: number; // 0-100 (executed experiments / hypotheses)
  proposedExperimentCount: number;
  executedExperimentCount: number;
  compositeReadiness: number; // 0-100 (0.40 * protocol + 0.60 * empirical)
  breakdown: ReadinessCriterionBreakdown[];
  verdict:
    | 'Proceed'
    | 'Ready for Pilot Execution'
    | 'Gather More Evidence'
    | 'Revise Speculation'
    | 'Abstain';
  rationale: string;
  recommendedActions: string[];
}
