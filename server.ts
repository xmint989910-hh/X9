import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { loadDatabase, resetDatabase, saveDatabase } from './src/server/store.ts';
import {
  generateGeminiExperiment,
  generateGeminiHypothesis,
  runGeminiInvestigation,
  runGeminiMetacognitiveAudit,
} from './src/server/geminiService.ts';
import { canPromoteToSemanticMemory, validateResearchQuestion } from './src/utils/researchLogic.ts';
import type {
  ArchitectureConnection,
  EvidenceClaim,
  ExperimentRecord,
  HypothesisRecord,
  MemoryItem,
  ResearchProject,
  ScientificDiscipline,
} from './src/types/research.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '5mb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

function sendApiError(res: express.Response, err: unknown, fallbackMessage: string) {
  console.error('[CRL API Error]', fallbackMessage, err);
  const error = err as Error & { statusCode?: number; status?: number };
  const status = error.statusCode || error.status || 500;
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: error.message || fallbackMessage,
  });
}

// Lightweight liveness/readiness endpoint for Cloud Run health checks
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Get full lab database + runtime capability disclosure
app.get('/api/db', (_req, res) => {
  try {
    const db = loadDatabase();
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ db, capabilities: { geminiConfigured, model: 'gemini-4-hydrogen' } });
  } catch (err) {
    console.error('[CRL API] Critical failure in GET /api/db, returning fresh reset:', err);
    try {
      const db = resetDatabase();
      const geminiConfigured = Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      );
      res.json({ db, capabilities: { geminiConfigured, model: 'gemini-4-hydrogen' } });
    } catch (resetErr) {
      sendApiError(res, resetErr, 'Failed to load or reset research database.');
    }
  }
});

// Reset to deterministic demonstration seed
app.post('/api/reset', (_req, res) => {
  try {
    const db = resetDatabase();
    res.json({ db });
  } catch (err) {
    sendApiError(res, err, 'Failed to reset research database.');
  }
});

// Switch active project
app.put('/api/active-project', (req, res) => {
  const { projectId } = req.body as { projectId?: string };
  const db = loadDatabase();
  if (!projectId || !db.projects.some((p) => p.id === projectId)) {
    res.status(400).json({ error: 'Valid projectId is required.' });
    return;
  }
  db.activeProjectId = projectId;
  saveDatabase(db);
  res.json({ db });
});

// Create research project
app.post('/api/projects', (req, res) => {
  const { title, question, objective, disciplines } = req.body as {
    title?: string;
    question?: string;
    objective?: string;
    disciplines?: ScientificDiscipline[];
  };
  if (!title || title.trim().length < 4) {
    res.status(400).json({ error: 'Project title must be at least 4 characters.' });
    return;
  }
  const validation = validateResearchQuestion(question || '', objective || '', disciplines || []);
  if (!validation.valid) {
    res.status(400).json({ error: validation.errors.join(' ') });
    return;
  }

  const db = loadDatabase();
  const now = new Date().toISOString();
  const project: ResearchProject = {
    id: `proj-${Date.now()}`,
    title: title.trim(),
    question: (question || '').trim(),
    objective: (objective || '').trim(),
    disciplines: disciplines || ['Neuroscience', 'Computer Science'],
    createdAt: now,
    updatedAt: now,
    isDemonstration: false,
    status: 'Active',
    documents: [],
    investigations: [],
    roadmap: [
      'Stage 1–2: Collect empirical primary literature and isolate underlying mechanisms.',
      'Stage 3–4: Evaluate cross-disciplinary analogies and formulate falsifiable AI hypotheses.',
      'Stage 5–6: Rate bio/AI confidence separately and design matched-compute ablation protocols.',
    ],
  };

  db.projects.unshift(project);
  db.activeProjectId = project.id;

  // Log episodic memory entry for new project creation
  db.memory.unshift({
    id: `mem-${Date.now()}`,
    projectId: project.id,
    system: 'working',
    processTag: 'Research planning',
    title: `Active Inquiry: ${project.title}`,
    content: project.question,
    provenance: 'Researcher project creation',
    confidence: 'Moderate',
    isVerified: false,
    verificationNote: 'Initial research inquiry',
    replayCount: 1,
    lastReplayedAt: now,
    createdAt: now,
    factors: {
      relevance: 0.95,
      novelty: 0.8,
      predictionError: 0.5,
      uncertainty: 0.85,
      infoValue: 0.82,
      transferPotential: 0.7,
      redundancy: 0.05,
    },
    revisions: [{ timestamp: now, note: 'Project initialized', author: 'Researcher' }],
  });

  saveDatabase(db);
  res.status(201).json({ project, db });
});

// Upload document excerpt to project
app.post('/api/projects/:id/documents', (req, res) => {
  const { name, mimeType, sizeBytes, content } = req.body as {
    name?: string;
    mimeType?: string;
    sizeBytes?: number;
    content?: string;
  };
  const db = loadDatabase();
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  if (!name || !name.trim()) {
    res.status(400).json({ error: 'Document filename is required.' });
    return;
  }

  const now = new Date().toISOString();
  const isTextReadable =
    (mimeType || '').startsWith('text/') ||
    /\.(md|txt|csv|json|bib|tex)$/i.test(name);

  const safeExcerpt = isTextReadable && content
    ? content.slice(0, 4000).trim()
    : 'Binary document metadata recorded. Automatic PDF/DOCX optical parsing is unavailable in this environment; paste key text excerpts for inclusion in AI investigations.';

  project.documents.unshift({
    id: `doc-${Date.now()}`,
    name: name.trim(),
    mimeType: mimeType || 'text/plain',
    sizeBytes: Number(sizeBytes) || safeExcerpt.length,
    uploadedAt: now,
    excerpt: safeExcerpt,
    extractionNote: isTextReadable ? 'Extracted text stored' : 'Binary file — manual excerpt recommended',
  });
  project.updatedAt = now;
  saveDatabase(db);
  res.status(201).json({ db });
});

// Add evidence claim
app.post('/api/evidence', (req, res) => {
  const body = req.body as Partial<EvidenceClaim>;
  if (!body.projectId || !body.title?.trim() || !body.observation?.trim()) {
    res.status(400).json({ error: 'Project ID, title, and scientific observation are required.' });
    return;
  }
  const db = loadDatabase();
  const projectClaims = db.evidence.filter((e) => e.projectId === body.projectId);
  const code = `EV-${String(projectClaims.length + 1).padStart(2, '0')}`;
  const now = new Date().toISOString();

  const claim: EvidenceClaim = {
    id: `ev-${Date.now()}`,
    code,
    projectId: body.projectId,
    title: body.title.trim(),
    discipline: body.discipline || 'Neuroscience',
    mechanismId: body.mechanismId || undefined,
    observation: body.observation.trim(),
    underlyingMechanism: (body.underlyingMechanism || '').trim() || 'Mechanism under investigation.',
    experimentalEvidence: (body.experimentalEvidence || '').trim() || 'Pending primary study extraction.',
    classification: body.classification || 'Empirical Fact',
    supportingReferences: Array.isArray(body.supportingReferences) ? body.supportingReferences.filter(Boolean) : [],
    contradictoryReferences: Array.isArray(body.contradictoryReferences)
      ? body.contradictoryReferences.filter(Boolean)
      : [],
    biologicalConfidence: body.biologicalConfidence || 'Moderate',
    aiApplicabilityConfidence: body.aiApplicabilityConfidence || 'Low',
    limitations: (body.limitations || '').trim() || 'Limitations not yet specified.',
    provenance: (body.provenance || '').trim() || 'Manual researcher entry',
    isDemonstration: false,
    createdAt: now,
    revisions: [{ timestamp: now, note: 'Created by researcher', author: 'Researcher' }],
  };

  db.evidence.unshift(claim);
  saveDatabase(db);
  res.status(201).json({ claim, db });
});

// Delete evidence claim
app.delete('/api/evidence/:id', (req, res) => {
  const db = loadDatabase();
  db.evidence = db.evidence.filter((e) => e.id !== req.params.id);
  saveDatabase(db);
  res.json({ db });
});

// Add hypothesis
app.post('/api/hypotheses', (req, res) => {
  const body = req.body as Partial<HypothesisRecord>;
  if (!body.projectId || !body.title?.trim() || !body.statement?.trim()) {
    res.status(400).json({ error: 'Project ID, hypothesis title, and falsifiable statement are required.' });
    return;
  }
  const db = loadDatabase();
  const count = db.hypotheses.filter((h) => h.projectId === body.projectId).length;
  const now = new Date().toISOString();

  const hypothesis: HypothesisRecord = {
    id: `hyp-${Date.now()}`,
    code: `H-${String(count + 1).padStart(2, '0')}`,
    projectId: body.projectId,
    title: body.title.trim(),
    researchQuestion: (body.researchQuestion || '').trim() || body.title.trim(),
    statement: body.statement.trim(),
    proposedAiMechanism: (body.proposedAiMechanism || '').trim() || 'To be specified.',
    theoreticalMotivation: (body.theoreticalMotivation || '').trim() || 'Derived from active project synthesis.',
    mechanismIds: Array.isArray(body.mechanismIds) ? body.mechanismIds : [],
    supportingEvidenceIds: Array.isArray(body.supportingEvidenceIds) ? body.supportingEvidenceIds : [],
    supportingNotes: (body.supportingNotes || '').trim() || 'None linked yet.',
    contradictoryEvidence: (body.contradictoryEvidence || '').trim() || 'None recorded yet — audit required.',
    alternativeExplanations: (body.alternativeExplanations || '').trim() || 'Alternative hypotheses pending review.',
    potentialApplications: (body.potentialApplications || '').trim() || 'General continual learning benchmarks.',
    technicalLimitations: (body.technicalLimitations || '').trim() || 'Compute and scaling constraints TBD.',
    missingEvidence: (body.missingEvidence || '').trim() || 'Matched-compute ablation results.',
    feasibility: body.feasibility || 'Moderate',
    biologicalConfidence: body.biologicalConfidence || 'Moderate',
    aiApplicabilityConfidence: body.aiApplicabilityConfidence || 'Low',
    status: body.status || 'Proposed',
    isDemonstration: false,
    createdAt: now,
    updatedAt: now,
    revisions: [{ timestamp: now, note: 'Hypothesis created', author: 'Researcher' }],
  };

  db.hypotheses.unshift(hypothesis);
  saveDatabase(db);
  res.status(201).json({ hypothesis, db });
});

// Update hypothesis status/revision
app.patch('/api/hypotheses/:id', (req, res) => {
  const { status, revisionNote, aiApplicabilityConfidence } = req.body as {
    status?: HypothesisRecord['status'];
    revisionNote?: string;
    aiApplicabilityConfidence?: HypothesisRecord['aiApplicabilityConfidence'];
  };
  const db = loadDatabase();
  const hyp = db.hypotheses.find((h) => h.id === req.params.id);
  if (!hyp) {
    res.status(404).json({ error: 'Hypothesis not found.' });
    return;
  }
  const now = new Date().toISOString();
  const changes: string[] = [];
  if (status && status !== hyp.status) {
    changes.push(`Status: ${hyp.status} → ${status}`);
    hyp.status = status;
  }
  if (aiApplicabilityConfidence && aiApplicabilityConfidence !== hyp.aiApplicabilityConfidence) {
    changes.push(`AI confidence: ${hyp.aiApplicabilityConfidence} → ${aiApplicabilityConfidence}`);
    hyp.aiApplicabilityConfidence = aiApplicabilityConfidence;
  }
  hyp.updatedAt = now;
  hyp.revisions.unshift({
    timestamp: now,
    note: revisionNote?.trim() || changes.join('; ') || 'Updated record',
    author: 'Researcher',
  });
  saveDatabase(db);
  res.json({ hypothesis: hyp, db });
});

// Add experiment
app.post('/api/experiments', (req, res) => {
  const body = req.body as Partial<ExperimentRecord>;
  if (!body.projectId || !body.title?.trim() || !body.falsificationCriteria?.trim()) {
    res.status(400).json({ error: 'Project ID, experiment title, and falsification criteria are required.' });
    return;
  }
  const db = loadDatabase();
  const count = db.experiments.filter((e) => e.projectId === body.projectId).length;
  const now = new Date().toISOString();

  const experiment: ExperimentRecord = {
    id: `exp-${Date.now()}`,
    code: `EXP-${String(count + 1).padStart(2, '0')}`,
    projectId: body.projectId,
    hypothesisId: body.hypothesisId || '',
    title: body.title.trim(),
    objective: (body.objective || '').trim() || body.title.trim(),
    researchQuestion: (body.researchQuestion || '').trim() || body.title.trim(),
    independentVariables: Array.isArray(body.independentVariables) ? body.independentVariables.filter(Boolean) : [],
    dependentVariables: Array.isArray(body.dependentVariables) ? body.dependentVariables.filter(Boolean) : [],
    controlGroups: Array.isArray(body.controlGroups) ? body.controlGroups.filter(Boolean) : [],
    baselineModels: Array.isArray(body.baselineModels) ? body.baselineModels.filter(Boolean) : [],
    ablationStudies: Array.isArray(body.ablationStudies) ? body.ablationStudies.filter(Boolean) : [],
    evaluationMetrics: Array.isArray(body.evaluationMetrics) ? body.evaluationMetrics.filter(Boolean) : [],
    statisticalPlan: (body.statisticalPlan || '').trim() || 'Multi-seed statistical comparison.',
    computeBudget: (body.computeBudget || '').trim() || 'Matched FLOPs pilot budget.',
    expectedResults: (body.expectedResults || '').trim() || 'TBD.',
    falsificationCriteria: body.falsificationCriteria.trim(),
    reproducibilityRequirements:
      (body.reproducibilityRequirements || '').trim() || 'Seed manifest, hyperparameters, and negative runs logged.',
    observedOutcome: (body.observedOutcome || '').trim() || 'Pre-registered protocol awaiting execution.',
    status: body.status || 'Designed',
    isDemonstration: false,
    createdAt: now,
  };

  db.experiments.unshift(experiment);
  saveDatabase(db);
  res.status(201).json({ experiment, db });
});

// Update experiment status / outcome (preserves negative results)
app.patch('/api/experiments/:id', (req, res) => {
  const { status, observedOutcome } = req.body as {
    status?: ExperimentRecord['status'];
    observedOutcome?: string;
  };
  const db = loadDatabase();
  const exp = db.experiments.find((e) => e.id === req.params.id);
  if (!exp) {
    res.status(404).json({ error: 'Experiment not found.' });
    return;
  }
  if (status) exp.status = status;
  if (typeof observedOutcome === 'string') exp.observedOutcome = observedOutcome.trim();
  saveDatabase(db);
  res.json({ experiment: exp, db });
});

// Create memory item
app.post('/api/memory', (req, res) => {
  const body = req.body as Partial<MemoryItem>;
  if (!body.projectId || !body.title?.trim() || !body.content?.trim()) {
    res.status(400).json({ error: 'Project ID, memory title, and content are required.' });
    return;
  }
  const db = loadDatabase();
  const targetSystem = body.system || 'episodic';
  if (targetSystem === 'semantic') {
    const check = canPromoteToSemanticMemory(
      {
        system: 'episodic',
        isVerified: Boolean(body.isVerified),
        confidence: body.confidence || 'Moderate',
        provenance: body.provenance || '',
      },
      db.settings.requireIndependentVerification
    );
    if (!check.allowed) {
      res.status(422).json({ error: check.reason });
      return;
    }
  }
  const now = new Date().toISOString();
  const item: MemoryItem = {
    id: `mem-${Date.now()}`,
    projectId: body.projectId,
    system: targetSystem,
    processTag: body.processTag || 'Episodic consolidation',
    title: body.title.trim(),
    content: body.content.trim(),
    provenance: (body.provenance || '').trim() || 'Manual lab entry',
    confidence: body.confidence || 'Moderate',
    isVerified: Boolean(body.isVerified),
    verificationNote: (body.verificationNote || '').trim() || (body.isVerified ? 'Verified by researcher' : 'Pending independent verification'),
    replayCount: 0,
    lastReplayedAt: now,
    createdAt: now,
    factors: body.factors || {
      relevance: 0.75,
      novelty: 0.65,
      predictionError: 0.5,
      uncertainty: 0.55,
      infoValue: 0.7,
      transferPotential: 0.65,
      redundancy: 0.15,
    },
    revisions: [{ timestamp: now, note: `Recorded in ${targetSystem} memory`, author: 'Researcher' }],
  };
  db.memory.unshift(item);
  saveDatabase(db);
  res.status(201).json({ item, db });
});

// Verify / promote / replay memory item
app.patch('/api/memory/:id', (req, res) => {
  const { isVerified, verificationNote, promoteToSemantic, incrementReplay, confidence } = req.body as {
    isVerified?: boolean;
    verificationNote?: string;
    promoteToSemantic?: boolean;
    incrementReplay?: boolean;
    confidence?: MemoryItem['confidence'];
  };
  const db = loadDatabase();
  const item = db.memory.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Memory item not found.' });
    return;
  }
  const now = new Date().toISOString();
  if (typeof isVerified === 'boolean') {
    item.isVerified = isVerified;
    item.verificationNote =
      verificationNote?.trim() || (isVerified ? 'Independently verified' : 'Marked unverified');
    item.revisions.unshift({
      timestamp: now,
      note: isVerified ? 'Marked independently verified' : 'Verification revoked',
      author: 'Researcher',
    });
  }
  if (confidence) {
    item.confidence = confidence;
  }
  if (incrementReplay) {
    item.replayCount += 1;
    item.lastReplayedAt = now;
  }
  if (promoteToSemantic) {
    const gate = canPromoteToSemanticMemory(item, db.settings.requireIndependentVerification);
    if (!gate.allowed) {
      res.status(422).json({ error: gate.reason });
      return;
    }
    item.system = 'semantic';
    item.processTag = 'Semantic abstraction';
    item.revisions.unshift({
      timestamp: now,
      note: 'Promoted to Semantic Memory after passing integrity gate',
      author: 'Integrity Gate',
    });
  }
  saveDatabase(db);
  res.json({ item, db });
});

// Batch adaptive replay cycle
app.post('/api/memory/replay', (req, res) => {
  const { projectId, itemIds } = req.body as { projectId?: string; itemIds?: string[] };
  const db = loadDatabase();
  const now = new Date().toISOString();
  const idSet = new Set(itemIds || []);
  for (const item of db.memory) {
    if ((!projectId || item.projectId === projectId) && (idSet.size === 0 || idSet.has(item.id))) {
      item.replayCount += 1;
      item.lastReplayedAt = now;
      item.factors.predictionError = Math.max(0.05, Math.round((item.factors.predictionError * 0.92) * 100) / 100);
      item.factors.redundancy = Math.min(0.95, Math.round((item.factors.redundancy + 0.03) * 100) / 100);
    }
  }
  saveDatabase(db);
  res.json({ db });
});

// Architecture connections
app.post('/api/connections', (req, res) => {
  const body = req.body as Partial<ArchitectureConnection>;
  if (!body.projectId || !body.fromMechanismId || !body.toMechanismId || !body.label?.trim()) {
    res.status(400).json({ error: 'Source mechanism, target mechanism, and signal label are required.' });
    return;
  }
  if (body.fromMechanismId === body.toMechanismId) {
    res.status(400).json({ error: 'Select two distinct mechanisms to connect.' });
    return;
  }
  const db = loadDatabase();
  const connection: ArchitectureConnection = {
    id: `conn-${Date.now()}`,
    projectId: body.projectId,
    fromMechanismId: body.fromMechanismId,
    toMechanismId: body.toMechanismId,
    signalType: body.signalType || 'Feedforward',
    label: body.label.trim(),
    rationale: (body.rationale || '').trim() || 'Inter-layer information exchange.',
  };
  db.connections.push(connection);
  saveDatabase(db);
  res.status(201).json({ connection, db });
});

app.delete('/api/connections/:id', (req, res) => {
  const db = loadDatabase();
  db.connections = db.connections.filter((c) => c.id !== req.params.id);
  saveDatabase(db);
  res.json({ db });
});

// Update lab settings
app.put('/api/settings', (req, res) => {
  const db = loadDatabase();
  db.settings = { ...db.settings, ...req.body };
  saveDatabase(db);
  res.json({ db });
});

// Lightweight in-memory background job store so long-running Gemini runs
// never hold a single HTTP request open past reverse-proxy timeouts.
interface AiJobRecord {
  id: string;
  status: 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  result?: { investigation: unknown; db: unknown };
  error?: string;
}

const aiJobs = new Map<string, AiJobRecord>();
const AI_JOB_TTL_MS = 15 * 60 * 1000;

function pruneOldAiJobs(): void {
  const cutoff = Date.now() - AI_JOB_TTL_MS;
  for (const [id, job] of aiJobs.entries()) {
    const ts = Date.parse(job.completedAt || job.startedAt);
    if (Number.isFinite(ts) && ts < cutoff) {
      aiJobs.delete(id);
    }
  }
}

async function executeInvestigationAndPersist(params: {
  projectId?: string;
  question: string;
  objective: string;
  disciplines?: ScientificDiscipline[];
}) {
  const dbSnapshot = loadDatabase();
  const projectSnapshot = dbSnapshot.projects.find(
    (p) => p.id === (params.projectId || dbSnapshot.activeProjectId)
  );
  if (!projectSnapshot) {
    const err = new Error('Active project not found.');
    (err as Error & { statusCode?: number }).statusCode = 404;
    throw err;
  }

  const trimmedQuestion = params.question.trim();
  const trimmedObjective = params.objective.trim();
  const selectedDisciplines = params.disciplines || projectSnapshot.disciplines;

  const result = await runGeminiInvestigation({
    projectId: projectSnapshot.id,
    question: trimmedQuestion,
    objective: trimmedObjective,
    disciplines: selectedDisciplines,
    documentExcerpts: projectSnapshot.documents.slice(0, 3).map((d) => `[${d.name}]\n${d.excerpt}`),
    thinkingDepth: dbSnapshot.settings.thinkingDepth,
  });

  // Reload latest DB before writing so concurrent edits aren't overwritten
  const db = loadDatabase();
  const project = db.projects.find((p) => p.id === projectSnapshot.id);
  if (!project) {
    const err = new Error('Active project was removed while investigation was running.');
    (err as Error & { statusCode?: number }).statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();
  project.investigations.unshift(result.investigation);
  project.question = trimmedQuestion;
  project.objective = trimmedObjective;
  project.disciplines = selectedDisciplines;
  project.updatedAt = now;

  // Persist generated evidence claims
  const existingEvCount = db.evidence.filter((e) => e.projectId === project.id).length;
  result.evidenceItems.forEach((ev, i) => {
    db.evidence.unshift({
      ...ev,
      id: `ev-${Date.now()}-${i}`,
      code: `EV-${String(existingEvCount + i + 1).padStart(2, '0')}`,
      projectId: project.id,
      createdAt: now,
      revisions: [{ timestamp: now, note: 'Extracted via Gemini API investigation', author: 'CRL Engine' }],
    });
  });

  // Persist generated hypotheses
  const existingHypCount = db.hypotheses.filter((h) => h.projectId === project.id).length;
  let firstHypId = '';
  result.hypotheses.forEach((h, i) => {
    const id = `hyp-${Date.now()}-${i}`;
    if (i === 0) firstHypId = id;
    db.hypotheses.unshift({
      ...h,
      id,
      code: `H-${String(existingHypCount + i + 1).padStart(2, '0')}`,
      projectId: project.id,
      createdAt: now,
      updatedAt: now,
      revisions: [{ timestamp: now, note: 'Generated via Gemini API investigation', author: 'CRL Engine' }],
    });
  });

  // Persist generated experiment
  const existingExpCount = db.experiments.filter((e) => e.projectId === project.id).length;
  db.experiments.unshift({
    ...result.experiment,
    id: `exp-${Date.now()}`,
    code: `EXP-${String(existingExpCount + 1).padStart(2, '0')}`,
    projectId: project.id,
    hypothesisId: firstHypId,
    createdAt: now,
  });

  // Save into Episodic memory (NEVER directly into Semantic memory!)
  db.memory.unshift({
    id: `mem-${Date.now()}`,
    projectId: project.id,
    system: 'episodic',
    processTag: 'Episodic consolidation',
    title: `Investigation: ${result.investigation.question.slice(0, 72)}`,
    content: result.investigation.executiveSummary,
    provenance: `${result.investigation.id} · Gemini API synthesis`,
    confidence: 'Moderate',
    isVerified: false,
    verificationNote: 'Held in Episodic memory pending independent empirical verification.',
    linkedEntityId: result.investigation.id,
    replayCount: 1,
    lastReplayedAt: now,
    createdAt: now,
    factors: {
      relevance: 0.92,
      novelty: 0.84,
      predictionError: 0.68,
      uncertainty: 0.72,
      infoValue: 0.86,
      transferPotential: 0.78,
      redundancy: 0.1,
    },
    revisions: [{ timestamp: now, note: 'Auto-logged from six-stage investigation', author: 'CRL Engine' }],
  });

  saveDatabase(db);
  return { investigation: result.investigation, db };
}

// Start async six-stage investigation (returns immediately with 202 + jobId)
app.post('/api/ai/investigate/start', (req, res) => {
  pruneOldAiJobs();
  const { projectId, question, objective, disciplines } = req.body as {
    projectId?: string;
    question?: string;
    objective?: string;
    disciplines?: ScientificDiscipline[];
  };
  const validation = validateResearchQuestion(question || '', objective || '', disciplines || []);
  if (!validation.valid) {
    res.status(400).json({ error: validation.errors.join(' ') });
    return;
  }
  const db = loadDatabase();
  const project = db.projects.find((p) => p.id === (projectId || db.activeProjectId));
  if (!project) {
    res.status(404).json({ error: 'Active project not found.' });
    return;
  }

  const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: AiJobRecord = {
    id: jobId,
    status: 'running',
    startedAt: new Date().toISOString(),
  };
  aiJobs.set(jobId, record);

  void executeInvestigationAndPersist({
    projectId: project.id,
    question: question || '',
    objective: objective || '',
    disciplines,
  })
    .then((result) => {
      record.status = 'completed';
      record.completedAt = new Date().toISOString();
      record.result = result;
    })
    .catch((err: unknown) => {
      console.error('[CRL AI Job Error]', jobId, err);
      record.status = 'failed';
      record.completedAt = new Date().toISOString();
      record.error = err instanceof Error ? err.message : 'Failed to run Gemini investigation.';
    });

  res.status(202).json({ jobId, status: 'running' });
});

// Poll async AI job status
app.get('/api/ai/jobs/:jobId', (req, res) => {
  pruneOldAiJobs();
  const job = aiJobs.get(req.params.jobId);
  if (!job) {
    res.status(404).json({ error: 'Investigation job not found or expired.' });
    return;
  }
  if (job.status === 'completed') {
    const payload = {
      jobId: job.id,
      status: job.status,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      result: job.result,
    };
    res.json(payload);
    return;
  }
  res.json({
    jobId: job.id,
    status: job.status,
    startedAt: job.startedAt,
    completedAt: job.completedAt,
    error: job.error,
  });
});

// Server-side Gemini AI Routes (synchronous fallback kept for direct API callers)
app.post('/api/ai/investigate', async (req, res) => {
  try {
    const { projectId, question, objective, disciplines } = req.body as {
      projectId?: string;
      question?: string;
      objective?: string;
      disciplines?: ScientificDiscipline[];
    };
    const validation = validateResearchQuestion(question || '', objective || '', disciplines || []);
    if (!validation.valid) {
      res.status(400).json({ error: validation.errors.join(' ') });
      return;
    }
    const output = await executeInvestigationAndPersist({
      projectId,
      question: question || '',
      objective: objective || '',
      disciplines,
    });
    res.json(output);
  } catch (err) {
    sendApiError(res, err, 'Failed to run Gemini investigation.');
  }
});

app.post('/api/ai/hypothesis', async (req, res) => {
  try {
    const { projectId, promptFocus, mechanismName } = req.body as {
      projectId?: string;
      promptFocus?: string;
      mechanismName?: string;
    };
    if (!promptFocus || promptFocus.trim().length < 8) {
      res.status(400).json({ error: 'Provide a focus prompt of at least 8 characters.' });
      return;
    }
    const db = loadDatabase();
    const project = db.projects.find((p) => p.id === (projectId || db.activeProjectId));
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const generated = await generateGeminiHypothesis({
      project,
      promptFocus: promptFocus.trim(),
      mechanismName,
      thinkingDepth: db.settings.thinkingDepth,
    });
    const now = new Date().toISOString();
    const count = db.hypotheses.filter((h) => h.projectId === project.id).length;
    const hypothesis: HypothesisRecord = {
      ...generated,
      id: `hyp-${Date.now()}`,
      code: `H-${String(count + 1).padStart(2, '0')}`,
      projectId: project.id,
      createdAt: now,
      updatedAt: now,
      revisions: [{ timestamp: now, note: 'Generated via Gemini API', author: 'CRL Engine' }],
    };
    db.hypotheses.unshift(hypothesis);
    saveDatabase(db);
    res.status(201).json({ hypothesis, db });
  } catch (err) {
    sendApiError(res, err, 'Failed to generate AI hypothesis.');
  }
});

app.post('/api/ai/experiment', async (req, res) => {
  try {
    const { hypothesisId, constraints } = req.body as { hypothesisId?: string; constraints?: string };
    const db = loadDatabase();
    const hypothesis = db.hypotheses.find((h) => h.id === hypothesisId);
    if (!hypothesis) {
      res.status(404).json({ error: 'Select a valid hypothesis first.' });
      return;
    }
    const generated = await generateGeminiExperiment({
      hypothesis,
      constraints: constraints || '',
      thinkingDepth: db.settings.thinkingDepth,
    });
    const now = new Date().toISOString();
    const count = db.experiments.filter((e) => e.projectId === hypothesis.projectId).length;
    const experiment: ExperimentRecord = {
      ...generated,
      id: `exp-${Date.now()}`,
      code: `EXP-${String(count + 1).padStart(2, '0')}`,
      projectId: hypothesis.projectId,
      hypothesisId: hypothesis.id,
      createdAt: now,
    };
    db.experiments.unshift(experiment);
    saveDatabase(db);
    res.status(201).json({ experiment, db });
  } catch (err) {
    sendApiError(res, err, 'Failed to generate controlled experiment.');
  }
});

app.post('/api/ai/metacognition', async (req, res) => {
  try {
    const { projectId } = req.body as { projectId?: string };
    const db = loadDatabase();
    const project = db.projects.find((p) => p.id === (projectId || db.activeProjectId));
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const audit = await runGeminiMetacognitiveAudit({
      project,
      evidenceCount: db.evidence.filter((e) => e.projectId === project.id).length,
      hypotheses: db.hypotheses.filter((h) => h.projectId === project.id),
      experimentsCount: db.experiments.filter((e) => e.projectId === project.id).length,
      thinkingDepth: db.settings.thinkingDepth,
    });
    res.json({ audit });
  } catch (err) {
    sendApiError(res, err, 'Failed to execute metacognitive audit.');
  }
});

// Unknown API routes always return JSON instead of SPA HTML
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Ensure any uncaught API errors (including malformed JSON bodies) return structured JSON
app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  sendApiError(res, err, 'Unexpected API error.');
});

async function startServer() {
  const distPath = path.resolve(process.cwd(), 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distPath, 'index.html'));
  const isDev =
    process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';
  const isProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    (!isDev && hasBuiltDist);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const indexPath = path.join(distPath, 'index.html');
      if (!fs.existsSync(indexPath)) {
        res.status(503).send('Application build not found.');
        return;
      }
      res.sendFile(indexPath);
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cognitive Research Lab server running at http://0.0.0.0:${PORT} (mode=${isProd ? 'production' : 'development'})`);
  });
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.requestTimeout = 180_000;

  const shutdown = (signal: string) => {
    console.log(`[CRL Server] Received ${signal}, shutting down gracefully...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5_000).unref();
  };
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => {
  console.error('[CRL Server] Unhandled promise rejection:', reason);
});

startServer().catch((err) => {
  console.error('[CRL Server] Fatal startup error:', err);
  process.exit(1);
});
