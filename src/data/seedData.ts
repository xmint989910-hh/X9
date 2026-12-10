import type { LabDatabase } from '../types/research.ts';

export const DEMO_PROJECT_ID = 'proj-demo-crl-01';

export function createSeedDatabase(): LabDatabase {
  const rev1Date = '2026-12-06T09:00:00.000Z';
  const now = '2026-12-07T00:45:00.000Z';

  return {
    activeProjectId: DEMO_PROJECT_ID,
    projects: [
      {
        id: DEMO_PROJECT_ID,
        revision: 'Revision 2 (Audited)',
        title: 'Integrated Continual Generalization Architecture',
        question:
          'Can persistent memory, adaptive replay, causal world models, active exploration, and metacognitive control be integrated into an AI system that learns continuously and generalizes to unfamiliar environments?',
        objective:
          'Evaluate the mechanistic compatibility, independently verified empirical backing, contradictory evidence, and falsifiable, executable integration protocols for combining five core cognitive subsystems under matched compute budgets without claiming AGI.',
        disciplines: [
          'Neuroscience',
          'Computer Science',
          'Cognitive Science',
          'Mathematics',
          'Psychology',
          'Information Theory',
        ],
        createdAt: rev1Date,
        updatedAt: now,
        isDemonstration: true,
        status: 'Active',
        documents: [
          {
            id: 'doc-demo-01',
            name: 'crl_continual_generalization_brief_rev2.md',
            mimeType: 'text/markdown',
            sizeBytes: 4120,
            uploadedAt: now,
            excerpt:
              'Revision 2 audited dossier brief covering 4 aligned hypotheses (H-01 to H-04), 5 pre-registered executable protocols (EXP-01 to EXP-05) including low-bandwidth workspace routing and 5-subsystem leave-one-out ablation with 2-way interaction analysis, machine-readable crl-exp-spec/v2 manifests, and transparent dual readiness scoring.',
            extractionNote: 'Revision 2 audited seed brief (0 experiments executed)',
          },
        ],
        roadmap: [
          'Stage 0 (Pre-Execution Audit — Complete): Independently verify primary citations, align H-01..H-04 quantitative thresholds, freeze crl-exp-spec/v2 manifests, and publish preregistration hashes.',
          'Stage 1 (Pilot — EXP-01 & EXP-02): Execute isolated continual causal-shift replay (10 seeds) and noisy-TV dual-channel uncertainty gating (15 seeds) under matched FLOPs.',
          'Stage 2 (Pilot — EXP-03): Execute 10-generation semantic memory drift protocol with independent verification oracle, hash-chain provenance tracking, empirical retention sweep (0/10/25/50%), and TOST equivalence test (Δ_eq = ±3.0 pp).',
          'Stage 3 (Pilot — EXP-04): Execute sparse k-slot global workspace routing (k ∈ {2, 4, 8, 16}) vs. dense cross-attention, low-rank projection, and dropout baselines (10 seeds).',
          'Stage 4 (Integration — EXP-05): Run full 5-subsystem architecture, all 5 leave-one-subsystem-out (LOSO) ablations, matched-FLOP monolithic baselines, and 2-way factorial interaction matrix I_ab.',
          'Stage 5 (Consolidation): Update Empirical Verification score strictly from completed, independently replicated outcomes; archive all negative and falsified results without retroactive threshold changes.',
        ],
        auditLog: [
          {
            id: 'aud-01',
            category: 'Bibliographic',
            previousState: 'Colombo & Wright (2021) cited as European Journal for Philosophy of Science, 11, 71.',
            correctedState: 'Colombo, M., & Wright, C. (2021). First principles in the life sciences: the free-energy principle, organicism, and mechanism. Synthese, 198(Suppl 14), 3463–3488.',
            verificationSource: 'Independent web bibliographic verification (Synthese archive / DOI record)',
          },
          {
            id: 'aud-02',
            category: 'Bibliographic',
            previousState: 'Cogitate Consortium cited ambiguously as (2023/2025) without journal metadata or DOI.',
            correctedState: 'Cogitate Consortium et al. (2025). Adversarial testing of global neuronal workspace and integrated information theories of consciousness. Nature, 642(8066), 133–142. doi:10.1038/s41586-025-08888-1.',
            verificationSource: 'Nature Vol. 642 Issue 8066 primary record',
          },
          {
            id: 'aud-03',
            category: 'Bibliographic',
            previousState: 'Burda et al. cited with preprint year (2018); Goyal et al. mixed (2021) in prose and (2022) in reference list.',
            correctedState: 'Standardized to Burda et al. (2019), ICLR 2019 (noting arXiv:1808.04355 preprint), and Goyal et al. (2022), ICLR 2022 across all records and mechanisms.',
            verificationSource: 'ICLR proceedings records',
          },
          {
            id: 'aud-04',
            category: 'Bibliographic',
            previousState: 'Dragoi & Tonegawa (2011), Krupic et al. (2015), Gardner et al. (2022), and Shumailov et al. (2024) lacked full issue/page or DOI fields.',
            correctedState: 'Completed exact volume, issue, page ranges, and DOIs across EV-01 through EV-08 (including Nature 469(7330):397–401, Nature 518(7538):232–235, Nature 602(7895):123–128, Nature 631(8022):755–759).',
            verificationSource: 'Primary journal indexing records',
          },
          {
            id: 'aud-05',
            category: 'Consistency',
            previousState: 'EV-02 (Pearl 2009 do-calculus identifiability) was misclassified as "Empirical Fact".',
            correctedState: 'Reclassified EV-02 as "Formal Mathematical Result" to separate deductive SCM theorems from empirical findings and speculative interpretations.',
            verificationSource: 'Evidence taxonomy audit (EvidenceClassification expanded)',
          },
          {
            id: 'aud-06',
            category: 'Consistency',
            previousState: '2-vs-4 hypothesis discrepancy: Gemini synthesis prompt requested 2 hypotheses while the dossier contained 4, and only 3 experiments existed (leaving H-04 untested).',
            correctedState: 'Aligned Gemini synthesis prompt and dossier to 4 hypotheses (H-01..H-04) and completed EXP-04 (H-04) plus EXP-05 (5-subsystem integration ablation).',
            verificationSource: 'Internal cross-reference audit of server/geminiService.ts and seedData.ts',
          },
          {
            id: 'aud-07',
            category: 'Threshold Alignment',
            previousState: 'H-01 predicted "≥15% higher accuracy and ≥25% faster" while EXP-01 falsified at "<5% BWT". H-02/H-03/H-04 lacked unified quantitative threshold fields.',
            correctedState: 'Synchronized quantitativePrediction, primaryMetric, successThreshold, and falsificationCriteria symmetrically across H-01↔EXP-01 (ΔBWT ≥ +5.0 pp & SER ≥ 1.25×), H-02↔EXP-02 (≥40% fixation drop & OOD ECE ≤ 0.12), H-03↔EXP-03 (≤2.0 pp precision drop & TOST Δ_eq = ±3.0 pp), and H-04↔EXP-04 (≥+6.0 pp OOD binding & ≤15% latency overhead).',
            verificationSource: 'Symmetric hypothesis-to-protocol audit',
          },
          {
            id: 'aud-08',
            category: 'Methodology',
            previousState: 'EXP-03 lacked explicit independent verification criteria, provenance tracking, empirical data retention sweep, and equivalence testing.',
            correctedState: 'Added 3-tier independent verifier definition, SHA-256 hash-chain provenance tracking, empirical data retention ratios (0%, 10%, 25%, 50%), and Two One-Sided Tests (TOST, Δ_eq = ±3.0 pp, α = 0.05) against the static 50/50 control.',
            verificationSource: 'Revision 2 statistical design audit',
          },
          {
            id: 'aud-09',
            category: 'Methodology',
            previousState: 'Experiments lacked machine-readable specifications and mixed status labels without separating proposed vs. executed runs.',
            correctedState: 'Separated Proposed / Pre-Registered (5) from Executed (0) experiments across UI and exports, and attached crl-exp-spec/v2 JSON manifests to EXP-01..EXP-05.',
            verificationSource: 'Reproducibility & execution-boundary audit',
          },
          {
            id: 'aud-10',
            category: 'Scoring',
            previousState: 'Rev 1 composite score averaged design metrics alone, producing inflated ~94% "Proceed" verdicts with 0 executed experiments.',
            correctedState: 'Replaced with transparent dual scoring: Protocol Readiness (weighted 6-criterion design breakdown) and Empirical Verification (executed experiments / hypotheses). Composite = round(0.40 × Protocol + 0.60 × Empirical), capping unexecuted dossiers at 40% with verdict "Ready for Pilot Execution".',
            verificationSource: 'evaluateMetacognitiveGate formula audit (researchLogic.ts)',
          },
        ],
        investigations: [
          {
            id: 'inv-demo-01',
            projectId: DEMO_PROJECT_ID,
            createdAt: now,
            question:
              'Can persistent memory, adaptive replay, causal world models, active exploration, and metacognitive control be integrated into an AI system that learns continuously and generalizes to unfamiliar environments?',
            objective:
              'Produce a scientifically defensible, Revision 2 audited dossier with verified references, aligned four-hypothesis predictions, five executable pre-registered protocols (EXP-01 to EXP-05), machine-readable specifications, and transparent dual readiness scoring.',
            disciplines: [
              'Neuroscience',
              'Computer Science',
              'Cognitive Science',
              'Mathematics',
              'Psychology',
              'Information Theory',
            ],
            sourceLabel: 'Demonstration seed',
            executiveSummary:
              'Revision 2 audited dossier. Literature provides strong independent backing for complementary fast/slow memory consolidation (Empirical Fact, high biological confidence) and interventional causal identifiability (Formal Mathematical Result, high AI confidence). However, synergy across all five integrated subsystems remains UNTESTED experimentally: 5 protocols (EXP-01 through EXP-05) are fully pre-registered with machine-readable crl-exp-spec/v2 specifications and 0 have been executed. Composite scientific readiness is therefore capped at 40% (Empirical Verification: 0%). No empirical outcomes are fabricated and no claim of AGI achievement is made.',
            stage1Empirical:
              'Hippocampal sharp-wave ripples coordinate compressed offline replay essential for spatial memory consolidation (Buzsáki, 2015; Girardeau et al., 2009), though preplay prior to novel exposure complicates pure experience-copy interpretations (Dragoi & Tonegawa, 2011). Entorhinal grid-cell populations exhibit intrinsic toroidal topology across tasks and sleep (Gardner et al., 2022), distorted by irregular enclosure geometry (Krupic et al., 2015). Formally, structural causal interventions break Markov equivalence (Pearl, 2009 — Formal Mathematical Result), complemented by developmental intervention studies (Gopnik et al., 2004). Adversarial testing challenges strict prefrontal ignition in Global Neuronal Workspace theory (Cogitate Consortium et al., 2025).',
            stage2Mechanistic:
              'Fast episodic buffers mitigate immediate catastrophic interference while slow parametric networks extract invariant structure through interleaved prioritized replay (McClelland et al., 1995; Mattar & Daw, 2018). Structural causal models factorize transition dynamics into sparse independent mechanisms so local environment shifts update only violated factors. Active exploration maximizes expected information gain, gated by dual-channel uncertainty separating reducible epistemic disagreement from irreducible aleatoric variance. A sparse k-slot workspace mediates cross-module broadcast, and a hash-chained verification barrier governs episodic-to-semantic promotion.',
            stage3Synthesis: [
              {
                id: 'syn-01',
                sourceDiscipline: 'Neuroscience',
                targetDiscipline: 'Computer Science',
                sharedPrinciple: 'Complementary fast episodic storage and slow distributed consolidation via prioritized replay.',
                keyDifferences: 'Biological ripples exhibit generative preplay and cross-frequency coupling; digital buffers typically store explicit tuples or latent embeddings.',
                computationalEquivalent: 'Prioritized generative/episodic replay with importance-sampling and redundancy penalties (Mattar & Daw, 2018).',
                strength: 'Strong',
              },
              {
                id: 'syn-02',
                sourceDiscipline: 'Psychology',
                targetDiscipline: 'Mathematics',
                sharedPrinciple: 'Active intervention disambiguates Markov-equivalent causal graphs faster than passive observation.',
                keyDifferences: 'Human learners leverage rich intuitive physics priors and social pedagogy absent from tabula rasa do-calculus solvers.',
                computationalEquivalent: 'Interventional causal world models paired with Bayesian experiment selection (Pearl, 2009).',
                strength: 'Strong',
              },
              {
                id: 'syn-03',
                sourceDiscipline: 'Neuroscience',
                targetDiscipline: 'Information Theory',
                sharedPrinciple: 'Functional separation of expected (aleatoric) vs. unexpected (epistemic) uncertainty.',
                keyDifferences: 'Acetylcholine and norepinephrine have widespread physiological arousal roles beyond exact Bayesian variance estimation.',
                computationalEquivalent: 'Dual-channel risk controller routing exploration to reducible epistemic error while abstaining on high aleatoric risk.',
                strength: 'Partial',
              },
              {
                id: 'syn-04',
                sourceDiscipline: 'Biology',
                targetDiscipline: 'Computer Science',
                sharedPrinciple: 'Non-neural bioelectric attractors maintain anatomical setpoints across perturbations.',
                keyDifferences: 'Morphogenetic tissue repair operates over spatial voltage gradients without symbolic syntax or abstract counterfactual reasoning.',
                computationalEquivalent: 'Decentralized self-repairing parameter grids (rejected as direct equivalent to cognitive planning).',
                strength: 'Speculative',
              },
            ],
            stage4HypothesisSummary:
              'Four hypotheses (H-01 through H-04) are preserved and symmetrically aligned to primary metrics and falsification criteria: H-01 (causal-prioritized replay → ΔBWT ≥ +5.0 pp & SER ≥ 1.25×), H-02 (dual-channel uncertainty gating → ≥ 40% noisy-TV reduction & OOD ECE ≤ 0.12), H-03 (verification-gated semantic memory → ≤ 2.0 pp precision drop & TOST Δ_eq = ±3.0 pp), and H-04 (sparse k-slot workspace routing → ≥ +6.0 pp zero-shot binding & ≤ 15% latency overhead).',
            stage5ConfidenceNote:
              'Model confidence is strictly separated from empirical verification. Biological confidence is High for hippocampal replay and toroidal grid topology, Moderate for global workspace ignition and dual-channel neuromodulation, and Low for recursive semantic gating. AI applicability confidence reflects engineering plausibility—not experimental proof—because 0 of 5 protocols have been executed.',
            stage6ValidationNote:
              'Five controlled, pre-registered protocols (EXP-01 through EXP-05) are fully specified with independent/dependent variables, datasets/environments, model architectures, matched-FLOP budgets, explicit random seed manifests, statistical tests, confidence interval estimators, stopping criteria, and crl-exp-spec/v2 machine-readable JSON manifests. Status: 5 Proposed / 0 Executed.',
            pipelineTrace: [
              { step: 'Research Question', status: 'completed', summary: 'Scoped continual learning & OOD generalization across 5 mechanisms.' },
              { step: 'Research Objective', status: 'completed', summary: 'Audited Revision 2 compatibility, citations, and executable ablations.' },
              { step: 'Scientific Source Collection', status: 'completed', summary: 'Independently verified DOIs, volumes, issues, and pages for 13+ primary references.' },
              { step: 'Empirical Evidence Extraction', status: 'completed', summary: 'Cataloged 8 claims (EV-01..EV-08); reclassified EV-02 as Formal Mathematical Result.' },
              { step: 'Mechanistic Analysis', status: 'completed', summary: 'Mapped temporal/spatial scales and mathematical dynamics across 5 layers.' },
              { step: 'Interdisciplinary Comparison', status: 'completed', summary: 'Evaluated 4 cross-disciplinary links with explicit structural differences.' },
              { step: 'Analogy Validation', status: 'completed', summary: 'Classified 2 Strong, 1 Partial, 1 Speculative; rejected forced equivalence.' },
              { step: 'AI Hypothesis Generation', status: 'completed', summary: 'Resolved 2-vs-4 discrepancy; aligned all 4 hypotheses (H-01..H-04) with thresholds.' },
              { step: 'Contradictory Evidence Analysis', status: 'completed', summary: 'Logged Cogitate (2025), preplay (2011), Burda (2019), Colombo & Wright (2021).' },
              { step: 'Experimental Design', status: 'completed', summary: 'Completed EXP-01..EXP-05 (adding EXP-04 workspace & EXP-05 5-subsystem ablation) + v2 JSON specs.' },
              { step: 'Falsification', status: 'needs_review', summary: 'All falsification predicates & TOST margins locked; 0 of 5 experiments executed.' },
              { step: 'Knowledge Consolidation', status: 'completed', summary: 'Held unverified hypotheses in episodic memory pending empirical replication.' },
              { step: 'Research Memory Update', status: 'completed', summary: 'Recorded Revision 2 audit trail and recalculated dual readiness scores.' },
            ],
            metacognitiveVerdict: {
              decision: 'Ready for Pilot Execution',
              sufficientEvidence: false,
              speculationWarning:
                'Protocol design rigor is complete, but integrated 5-subsystem synergy remains a hypothesis with 0 executed experiments. Empirical Verification is 0%.',
              overlookedContradictions:
                'EXP-05 explicitly tests whether a matched-FLOP monolithic Transformer or uniform replay matches the 5-subsystem architecture, and measures 2-way interference (I_ab < 0).',
              computeJustification:
                'Approved strictly for pilot execution starting with EXP-01 (48 GPU-h) and EXP-02 (24 GPU-h) before committing to the full EXP-05 integration matrix (160 GPU-h).',
              distinctionNote:
                'Literature confidence and protocol readiness (design) are NEVER treated as empirical scientific verification (execution).',
            },
            limitationsDisclosure:
              'Revision 2 demonstration seed dossier. All five experiments (EXP-01 through EXP-05) are proposed, pre-registered protocols with zero executed GPU runs and zero fabricated empirical outcomes.',
          },
        ],
      },
    ],
    evidence: [
      {
        id: 'ev-01',
        code: 'EV-01',
        projectId: DEMO_PROJECT_ID,
        title: 'Hippocampal sharp-wave ripples drive compressed offline replay',
        discipline: 'Neuroscience',
        mechanismId: 'mech-09',
        observation:
          'During quiet wakefulness and slow-wave sleep, rodent hippocampal CA1/CA3 ensembles reactivate prior spatial firing sequences at 10–20× temporal compression.',
        underlyingMechanism:
          'Recurrent CA3 bursts initiate 110–250 Hz ripple oscillations synchronized with thalamocortical spindles and neocortical slow waves.',
        experimentalEvidence:
          'Extracellular multi-electrode recordings and closed-loop electrical disruption experiments (Girardeau et al., 2009) show selective ripple suppression impairs spatial memory consolidation.',
        classification: 'Empirical Fact',
        supportingReferences: [
          'Buzsáki, G. (2015). Hippocampal sharp wave-ripple: A cognitive biomarker for episodic memory and planning. Hippocampus, 25(10), 1073–1188. doi:10.1002/hipo.22488',
          'Girardeau, G., Benchenane, K., Wiener, S. I., Buzsáki, G., & Zugaro, M. B. (2009). Selective suppression of hippocampal ripples impairs spatial memory. Nature Neuroscience, 12(10), 1222–1223.',
          'McClelland, J. L., McNaughton, B. L., & O’Reilly, R. C. (1995). Why there are complementary learning systems in the hippocampus and neocortex. Psychological Review, 102(3), 419–457.',
        ],
        contradictoryReferences: [
          'Dragoi, G., & Tonegawa, S. (2011). Preplay of future place cell sequences by hippocampal cellular assemblies. Nature, 469(7330), 397–401.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'High',
        aiApplicabilityConfidence: 'High',
        limitations:
          'Primarily studied in rodent spatial navigation; causal role in abstract human conceptual reasoning is less directly measured.',
        provenance: 'Peer-reviewed primary neuroscience literature (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: verified full volume/issue/page and DOI metadata; added Dragoi & Tonegawa (2011) full citation.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-02',
        code: 'EV-02',
        projectId: DEMO_PROJECT_ID,
        title: 'Active intervention resolves Markov-equivalent causal structures',
        discipline: 'Mathematics',
        mechanismId: 'mech-05',
        observation:
          'Under standard Structural Causal Model (SCM) assumptions (causal sufficiency, faithfulness, acyclicity), observational data identifies causal graphs only up to a Markov equivalence class; targeted interventions uniquely identify causal direction.',
        underlyingMechanism:
          'Graph surgery (do-operator) severs incoming edges to intervened variables, breaking symmetric conditional independence patterns.',
        experimentalEvidence:
          'Deductive mathematical theorem in Pearl (2009) do-calculus; distinct from empirical developmental intervention studies in children (Gopnik et al., 2004).',
        classification: 'Formal Mathematical Result',
        supportingReferences: [
          'Pearl, J. (2009). Causality: Models, Reasoning, and Inference (2nd ed.). Cambridge University Press.',
          'Gopnik, A., Glymour, C., Sobel, D. M., Schulz, L. E., Kushnir, T., & Danks, D. (2004). A theory of causal learning in children: Causal maps and Bayes nets. Psychological Review, 111(1), 3–32.',
        ],
        contradictoryReferences: [
          'Schölkopf, B., et al. (2021). Toward causal representation learning. Proceedings of the IEEE, 109(5), 612–634. (Notes unobserved confounders and raw-pixel abstraction break standard faithfulness/sufficiency axioms.)',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'High',
        limitations:
          'Formal identifiability holds given known variable abstractions and causal sufficiency; high-dimensional pixel/token domains require learning causal variables first.',
        provenance: 'Formal causal theory & developmental psychology (Rev 2 reclassified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: reclassified from Empirical Fact to Formal Mathematical Result to separate theorems from observations.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-03',
        code: 'EV-03',
        projectId: DEMO_PROJECT_ID,
        title: 'Entorhinal grid cell modules encode intrinsic toroidal topology',
        discipline: 'Neuroscience',
        mechanismId: 'mech-04',
        observation:
          'Persistent cohomology of hundreds of simultaneously recorded grid cells yields Betti numbers (1, 2, 1) consistent with a 2D torus across tasks and sleep states.',
        underlyingMechanism:
          'Continuous attractor network connectivity constrains population firing vectors onto a periodic manifold independent of sensory input.',
        experimentalEvidence:
          'Neuropixels recordings in freely moving rats across open fields, wagons, and REM/SWS sleep (Gardner et al., 2022).',
        classification: 'Empirical Fact',
        supportingReferences: [
          'Gardner, R. J., Hermansen, E., Pachitariu, M., Burak, Y., Baas, N. A., Dunn, B. A., Moser, M.-B., & Moser, E. I. (2022). Toroidal topology of population activity in grid cells. Nature, 602(7895), 123–128. doi:10.1038/s41586-021-04268-7',
        ],
        contradictoryReferences: [
          'Krupic, J., Bauza, M., Burton, S., Barry, C., & O’Keefe, J. (2015). Grid cell symmetry is shaped by environmental geometry. Nature, 518(7538), 232–235.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'High',
        aiApplicabilityConfidence: 'Moderate',
        limitations:
          'Unclear how 2D toroidal topology generalizes to irregular, discrete, or high-dimensional symbolic domains.',
        provenance: 'Nature primary publication (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: added exact issue numbers, full author list, DOI, and Krupic et al. (2015) volume/issue/pages.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-04',
        code: 'EV-04',
        projectId: DEMO_PROJECT_ID,
        title: 'Expected vs. unexpected uncertainty modulation via ACh and NE',
        discipline: 'Cognitive Science',
        mechanismId: 'mech-10',
        observation:
          'Adaptive learning rates increase following abrupt environmental changepoints while staying dampened under stable stochastic noise.',
        underlyingMechanism:
          'Theoretical neuromodulatory framework links acetylcholine (ACh) to expected unreliability (aleatoric) and norepinephrine (NE) to unexpected contextual shifts (epistemic).',
        experimentalEvidence:
          'Pharmacological perturbations, pupillometry, and reversal-learning paradigms support dynamic learning-rate modulation.',
        classification: 'Mechanistic Model',
        supportingReferences: [
          'Yu, A. J., & Dayan, P. (2005). Uncertainty, neuromodulation, and attention. Neuron, 46(4), 681–692.',
          'Fleming, S. M., & Dolan, R. J. (2012). The neural basis of metacognitive ability. Philosophical Transactions of the Royal Society B, 367(1594), 1338–1349.',
        ],
        contradictoryReferences: [
          'Pupillometry and locus coeruleus recordings also track physical effort and generalized arousal, challenging a pure one-to-one Bayesian uncertainty mapping.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'High',
        limitations:
          'Separating epistemic from aleatoric uncertainty in overparameterized neural networks remains poorly calibrated out of distribution.',
        provenance: 'Computational neuroscience literature (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: completed Fleming & Dolan (2012) issue and page range.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-05',
        code: 'EV-05',
        projectId: DEMO_PROJECT_ID,
        title: 'Adversarial tests challenge strict prefrontal ignition in GNW',
        discipline: 'Neuroscience',
        mechanismId: 'mech-08',
        observation:
          'Large-scale adversarial collaboration reported mixed evidence for transient offset ignition and sustained content decoding in prefrontal cortex predicted by standard Global Neuronal Workspace accounts.',
        underlyingMechanism:
          'Sustained decoding of stimulus orientation and identity persisted primarily in posterior sensory regions, with weaker prefrontal offset ignition than preregistered GNW predictions.',
        experimentalEvidence:
          'Multi-lab preregistered fMRI, MEG, and iEEG testing of GNW versus IIT predictions across 256 participants (Cogitate Consortium et al., 2025).',
        classification: 'Contradictory Finding',
        supportingReferences: [
          'Dehaene, S., & Changeux, J.-P. (2011). Experimental and theoretical approaches to conscious processing. Neuron, 70(2), 200–227.',
        ],
        contradictoryReferences: [
          'Cogitate Consortium et al. (2025). Adversarial testing of global neuronal workspace and integrated information theories of consciousness. Nature, 642(8066), 133–142. doi:10.1038/s41586-025-08888-1',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'Moderate',
        limitations:
          'A partial challenge to biological conscious ignition does not automatically invalidate bandwidth-limited workspace routing as an AI architectural bias, which is tested independently in EXP-04.',
        provenance: 'Adversarial multi-lab Nature publication (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Added to preserve contradictory evidence', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: replaced ambiguous 2023/2025 tag with published Nature 642(8066), 133–142 DOI citation.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-06',
        code: 'EV-06',
        projectId: DEMO_PROJECT_ID,
        title: 'Curiosity and epistemic foraging optimize information gain',
        discipline: 'Information Theory',
        mechanismId: 'mech-06',
        observation:
          'Both humans and reinforcement-learning agents with information-gain objectives explore sparse environments more effectively than random dithering.',
        underlyingMechanism:
          'Action policies maximize expected mutual information between future observations and latent model parameters alongside task reward.',
        experimentalEvidence:
          'Behavioral eye-tracking studies and intrinsic-motivation RL benchmarks reviewed by Gottlieb & Oudeyer (2018); note theoretical unification under the Free Energy Principle remains debated.',
        classification: 'Theoretical Interpretation',
        supportingReferences: [
          'Gottlieb, J., & Oudeyer, P.-Y. (2018). Towards a neuroscience of active sampling and curiosity. Nature Reviews Neuroscience, 19(12), 758–772.',
          'Friston, K. (2010). The free-energy principle: a unified brain theory? Nature Reviews Neuroscience, 11(2), 127–138.',
        ],
        contradictoryReferences: [
          'Burda, Y., Edwards, H., Pathak, D., Storkey, A., Darrell, T., & Efros, A. A. (2019). Large-Scale Study of Curiosity-Driven Learning. ICLR 2019 (arXiv:1808.04355).',
          'Colombo, M., & Wright, C. (2021). First principles in the life sciences: the free-energy principle, organicism, and mechanism. Synthese, 198(Suppl 14), 3463–3488.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'Moderate',
        limitations:
          'Computationally expensive to estimate true Bayesian parameter information gain in high-dimensional deep networks; naive prediction error stalls on stochastic distractors.',
        provenance: 'Interdisciplinary review & ML benchmarks (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: corrected Colombo & Wright (2021) to Synthese 198(Suppl 14), 3463–3488 and Burda et al. to ICLR 2019.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-07',
        code: 'EV-07',
        projectId: DEMO_PROJECT_ID,
        title: 'Recursive ungrounded self-training causes model collapse',
        discipline: 'Computer Science',
        mechanismId: 'mech-12',
        observation:
          'Iteratively training generative models on uncurated outputs from previous generations progressively erases tail distributions and degrades accuracy.',
        underlyingMechanism:
          'Accumulated statistical approximation error and finite-sample variance shrink support over successive ungrounded iterations.',
        experimentalEvidence:
          'Theoretical derivations and empirical degeneration across VAEs, GMMs, and language models (Shumailov et al., 2024).',
        classification: 'Contradictory Finding',
        supportingReferences: [
          'Shumailov, I., Shumaylov, Z., Zhao, Y., Papernot, N., Anderson, R., & Gal, Y. (2024). AI models collapse when trained on recursively generated data. Nature, 631(8022), 755–759. doi:10.1038/s41586-024-07566-y',
        ],
        contradictoryReferences: [
          'Kirby, S., Cornish, H., & Smith, K. (2008). Cumulative cultural evolution in the laboratory: An experimental approach to the origins of structure in human language. PNAS, 105(31), 10681–10686.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'Low',
        aiApplicabilityConfidence: 'High',
        limitations:
          'Retaining empirical real-world data and applying independent verification filters substantially mitigates collapse (explicitly quantified in EXP-03).',
        provenance: 'Nature primary publication (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Supports memory promotion gate', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: added full Shumailov et al. (2024) issue/pages/DOI and Kirby et al. (2008) PNAS citation.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'ev-08',
        code: 'EV-08',
        projectId: DEMO_PROJECT_ID,
        title: 'Active dendritic spikes support coincidence detection across streams',
        discipline: 'Neuroscience',
        mechanismId: 'mech-01',
        observation:
          'Simultaneous basal sensory input and apical contextual input trigger regenerative Ca2+ spikes and high-frequency somatic bursts in layer 5 pyramidal neurons.',
        underlyingMechanism:
          'Voltage-gated Ca2+ and NMDA channels compartmentalize local nonlinear integration inside distinct dendritic branches.',
        experimentalEvidence:
          'Dual somatic-dendritic patch-clamp recordings (Larkum et al., 1999) and detailed biophysical simulations (Beniaguev, Segev & London, 2021).',
        classification: 'Empirical Fact',
        supportingReferences: [
          'Larkum, M. E., Zhu, J. J., & Sakmann, B. (1999). A new cellular mechanism for coupling inputs arriving at different cortical layers. Nature, 398(6725), 338–341.',
          'Beniaguev, D., Segev, I., & London, M. (2021). Single cortical neurons as deep artificial neural networks. Neuron, 109(17), 2727–2739.e3. doi:10.1016/j.neuron.2021.07.002',
        ],
        contradictoryReferences: [
          'Dense GPU kernels penalize sparse dendritic branching, creating a compute-efficiency gap against standard feed-forward layers.',
        ],
        referenceVerificationStatus: 'Verified (DOI/Journal)',
        biologicalConfidence: 'High',
        aiApplicabilityConfidence: 'Moderate',
        limitations:
          'Biological necessity for higher-order cognition remains distinct from hardware optimality in silicon.',
        provenance: 'Primary electrophysiology literature (Rev 2 verified)',
        isDemonstration: true,
        createdAt: rev1Date,
        revisions: [
          { timestamp: rev1Date, note: 'Initial curated demonstration record', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: verified full Beniaguev et al. (2021) Neuron page range (.e3) and DOI.', author: 'CRL Audit' },
        ],
      },
    ],
    hypotheses: [
      {
        id: 'hyp-01',
        code: 'H-01',
        projectId: DEMO_PROJECT_ID,
        title: 'Causal-prioritized replay reduces catastrophic forgetting under shift',
        researchQuestion:
          'Does prioritizing episodic replay by causal invariance error and novelty outperform uniform replay on non-stationary transfer tasks at matched FLOPs?',
        statement:
          'An agent combining a factorized structural causal world model with adaptive replay weighted by interventional prediction error and redundancy penalty will achieve ΔBWT ≥ +5.0 percentage points over matched-FLOP uniform replay AND a Sample Efficiency Ratio (SER) ≥ 1.25× (≥ 20% fewer episodes to reach 80% success) on 1-factor local causal shifts.',
        quantitativePrediction: 'ΔBWT ≥ +5.0 pp vs. uniform replay AND SER ≥ 1.25× on 1-factor local shifts (10 seeds, Holm-Bonferroni α = 0.01).',
        primaryMetric: 'Backward Transfer (BWT, pp) & Sample Efficiency Ratio (SER)',
        successThreshold: 'ΔBWT ≥ +5.0 pp (p < 0.01, 95% BCa CI lower bound > 0) AND SER ≥ 1.25×',
        linkedExperimentCodes: ['EXP-01', 'EXP-05'],
        proposedAiMechanism:
          'Sparse modular transition network (mech-05) paired with an offline prioritized replay scheduler (mech-09) scoring memories by prediction error, novelty, transfer potential, and inverse redundancy.',
        theoreticalMotivation:
          'Updating only the causal factors violated by a distribution shift preserves invariant knowledge while prioritized replay prevents slow parametric drift (Mattar & Daw, 2018; McClelland et al., 1995).',
        mechanismIds: ['mech-05', 'mech-09'],
        supportingEvidenceIds: ['ev-01', 'ev-02'],
        supportingNotes: 'Grounded in Buzsáki (2015), Mattar & Daw (2018, Nature Neuroscience 21(11), 1609–1617), and Pearl (2009).',
        contradictoryEvidence:
          'Prioritized replay overfits noisy outliers when aleatoric noise mimics high prediction error; causal graph discovery may stall under partial observability.',
        alternativeExplanations:
          'Observed gains might stem purely from larger effective replay regularization or implicit learning-rate scheduling rather than true causal factorization.',
        potentialApplications: 'Continual robotics manipulation, adaptive scientific simulation agents.',
        technicalLimitations: 'Requires reliable latent variable discovery; extra scoring overhead per replay batch.',
        missingEvidence: 'Matched-FLOP execution of EXP-01 (10 seeds) comparing against tuned uniform replay and EWC.',
        feasibility: 'High',
        biologicalConfidence: 'High',
        aiApplicabilityConfidence: 'Moderate',
        status: 'Proposed',
        isDemonstration: true,
        createdAt: rev1Date,
        updatedAt: now,
        revisions: [
          { timestamp: rev1Date, note: 'Initial demonstration hypothesis created', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: aligned quantitative threshold from unaligned 15%/25% to ΔBWT ≥ +5.0 pp and SER ≥ 1.25× matching EXP-01; reset status from Experimental to Proposed (0 runs executed).', author: 'CRL Audit' },
        ],
      },
      {
        id: 'hyp-02',
        code: 'H-02',
        projectId: DEMO_PROJECT_ID,
        title: 'Dual-channel uncertainty gating eliminates noisy-TV exploration traps',
        researchQuestion:
          'Can explicit separation of epistemic ensemble disagreement from aleatoric outcome variance stabilize active exploration under irreducible stochastic distractors?',
        statement:
          'Conditioning intrinsic exploration reward strictly on reducible epistemic disagreement (subtracting calibrated aleatoric variance) and enabling policy abstention above threshold τ reduces noisy-TV distractor fixation rate by ≥ 40% relative to RND and single-channel curiosity while maintaining OOD Expected Calibration Error (ECE) ≤ 0.12.',
        quantitativePrediction: '≥ 40% relative reduction in noisy-TV fixation rate vs. RND/single-channel curiosity AND OOD ECE ≤ 0.12 (15 seeds, α = 0.01).',
        primaryMetric: 'Relative Distractor Fixation Reduction (%) & OOD ECE',
        successThreshold: 'Fixation reduction ≥ 40% (Mann-Whitney U, p < 0.01) AND OOD ECE ≤ 0.12',
        linkedExperimentCodes: ['EXP-02', 'EXP-05'],
        proposedAiMechanism:
          'Active inference policy objective (mech-06) governed by a dual-channel metacognitive risk controller (mech-10) estimating heteroscedastic aleatoric variance separately from deep-ensemble epistemic disagreement.',
        theoreticalMotivation:
          'Mirrors the functional distinction between expected stochastic unreliability and unexpected structural novelty (Yu & Dayan, 2005).',
        mechanismIds: ['mech-06', 'mech-10'],
        supportingEvidenceIds: ['ev-04', 'ev-06'],
        supportingNotes: 'Directly addresses the stochastic distractor failure mode demonstrated by Burda et al. (2019, ICLR).',
        contradictoryEvidence:
          'Deep ensembles can share correlated inductive biases and misclassify severe out-of-distribution inputs as low-uncertainty.',
        alternativeExplanations:
          'Simple count-based or random network distillation (RND) decay schedules might achieve comparable robustness at lower compute cost.',
        potentialApplications: 'Autonomous lab experiment planning, safety-critical abstention in uncertain environments.',
        technicalLimitations: 'Ensemble inference multiplies memory and compute requirements linearly with ensemble size K.',
        missingEvidence: 'Execution of EXP-02 (15 seeds) with OOD reliability diagrams and Cliff’s delta effect sizes.',
        feasibility: 'High',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'High',
        status: 'Under Review',
        isDemonstration: true,
        createdAt: rev1Date,
        updatedAt: now,
        revisions: [
          { timestamp: rev1Date, note: 'Initial demonstration hypothesis created', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: fixed Burda et al. citation year to 2019; unified OOD ECE bound to ≤ 0.12 matching EXP-02.', author: 'CRL Audit' },
        ],
      },
      {
        id: 'hyp-03',
        code: 'H-03',
        projectId: DEMO_PROJECT_ID,
        title: 'Verification-gated semantic memory prevents generative collapse',
        researchQuestion:
          'Does gating episodic-to-semantic promotion on independent empirical verification and hash-chained provenance prevent recursive drift across synthesis generations?',
        statement:
          'Enforcing an independent three-tier verification barrier with SHA-256 provenance tracking limits factual citation-precision drop to ≤ 2.0 pp over generations g = 1..10 (vs. unrestricted recursion) AND demonstrates statistical equivalence (TOST, Δ_eq = ±3.0 pp, α = 0.05) against the static 50/50 empirical-data-retention control.',
        quantitativePrediction: '≤ 2.0 pp citation-precision drop across g = 1..10 AND TOST equivalence within Δ_eq = ±3.0 pp vs. static 50/50 empirical control.',
        primaryMetric: 'Factual Citation Precision Drop (pp) & TOST Equivalence Margin',
        successThreshold: 'Precision drop ≤ 2.0 pp AND both TOST one-sided p < 0.05 for Δ_eq = ±3.0 pp',
        linkedExperimentCodes: ['EXP-03', 'EXP-05'],
        proposedAiMechanism:
          'Three-tier memory architecture (Working, Episodic, Semantic) integrating stigmergic hash-chain provenance logs (mech-13) and linguistic compression bottlenecks (mech-12) with an explicit independent verification gate.',
        theoreticalMotivation:
          'Combines iterated learning compression benefits (Kirby et al., 2008) with empirical anchoring to counteract recursive model collapse (Shumailov et al., 2024).',
        mechanismIds: ['mech-12', 'mech-13', 'mech-09'],
        supportingEvidenceIds: ['ev-07'],
        supportingNotes: 'Enforces explicit source-tier provenance tags and non-circular external verification criteria.',
        contradictoryEvidence:
          'Overly conservative promotion thresholds can slow down knowledge transfer and leave useful partial abstractions unused.',
        alternativeExplanations:
          'Retaining a fixed ratio of raw empirical data (10%, 25%, or 50%) in the training buffer may prevent collapse without formal semantic memory tiers.',
        potentialApplications: 'Long-horizon autonomous research assistants and persistent scientific knowledge bases.',
        technicalLimitations: 'Depends on the independence and precision of external verifiers or blinded rubric evaluators.',
        missingEvidence: 'Execution of EXP-03 across empirical retention ratios (0%, 10%, 25%, 50%) with TOST analysis.',
        feasibility: 'High',
        biologicalConfidence: 'Low',
        aiApplicabilityConfidence: 'High',
        status: 'Proposed',
        isDemonstration: true,
        createdAt: rev1Date,
        updatedAt: now,
        revisions: [
          { timestamp: rev1Date, note: 'Initial demonstration hypothesis created', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: added explicit quantitative precision bound (≤ 2.0 pp), hash-chain provenance requirement, and TOST equivalence threshold (±3.0 pp).', author: 'CRL Audit' },
        ],
      },
      {
        id: 'hyp-04',
        code: 'H-04',
        projectId: DEMO_PROJECT_ID,
        title: 'Low-bandwidth workspace routing improves modular OOD binding',
        researchQuestion:
          'Does a shared capacity-limited k-slot workspace bottleneck between causal, memory, and control modules outperform dense cross-attention, low-rank projection, and dropout?',
        statement:
          'Restricting inter-module communication to a sparse k-slot workspace buffer (k ∈ {2, 4, 8, 16}) achieves ≥ +6.0 pp higher zero-shot combinatorial binding accuracy on unseen novel module pairings than matched-parameter dense cross-attention, low-rank projection, and dropout baselines, with ≤ 15% wall-clock latency overhead.',
        quantitativePrediction: '≥ +6.0 pp zero-shot combinatorial binding accuracy vs. best matched baseline AND ≤ 15% latency overhead (10 seeds, α = 0.01).',
        primaryMetric: 'Zero-Shot Combinatorial Binding Accuracy (pp) & Latency Overhead (%)',
        successThreshold: 'ΔAccuracy ≥ +6.0 pp (paired t/Wilcoxon, Holm-Bonferroni p < 0.01) AND latency overhead ≤ 15%',
        linkedExperimentCodes: ['EXP-04', 'EXP-05'],
        proposedAiMechanism:
          'Global workspace bottleneck (mech-08) mediating soft top-k read/write competition between dendritic feature modules (mech-01) and toroidal spatial state encoders (mech-04).',
        theoreticalMotivation:
          'Information bottlenecks compel modules to publish standardized, compositional variables rather than entangled private representations (Goyal et al., 2022). Treated strictly as a computational hypothesis independent of consciousness claims.',
        mechanismIds: ['mech-08', 'mech-01', 'mech-04'],
        supportingEvidenceIds: ['ev-03', 'ev-05', 'ev-08'],
        supportingNotes: 'Unified citation: Goyal et al. (2022), ICLR 2022. Now directly covered by EXP-04.',
        contradictoryEvidence:
          'Dense unrestricted attention excels on high-bandwidth perceptual fusion; Cogitate Consortium et al. (2025) challenges strict prefrontal ignition in human biology.',
        alternativeExplanations:
          'Standard dropout (p ∈ {0.1, 0.3, 0.5}) or matched low-rank linear projections between modules may replicate the bottleneck regularization effect.',
        potentialApplications: 'Modular robotics combining perception, physics simulation, and symbolic planning.',
        technicalLimitations: 'Discrete competition introduces routing variance requiring soft top-k or straight-through relaxations.',
        missingEvidence: 'Execution of EXP-04 sweeping k ∈ {2, 4, 8, 16} against dense attention, low-rank, and dropout baselines.',
        feasibility: 'Moderate',
        biologicalConfidence: 'Moderate',
        aiApplicabilityConfidence: 'Moderate',
        status: 'Proposed',
        isDemonstration: true,
        createdAt: rev1Date,
        updatedAt: now,
        revisions: [
          { timestamp: rev1Date, note: 'Initial demonstration hypothesis created', author: 'CRL Seed' },
          { timestamp: now, note: 'Rev 2 audit: linked to newly completed EXP-04 and EXP-05; added explicit ≥ +6.0 pp OOD binding and ≤ 15% latency thresholds.', author: 'CRL Audit' },
        ],
      },
    ],
    experiments: [
      {
        id: 'exp-01',
        code: 'EXP-01',
        projectId: DEMO_PROJECT_ID,
        hypothesisId: 'hyp-01',
        linkedHypothesisIds: ['hyp-01'],
        executionPhase: 'proposed',
        title: 'Sequential Causal Shift & Replay Ablation Benchmark',
        objective:
          'Measure backward transfer (retention) and forward transfer (adaptation speed) across 8 sequentially shifted physics-and-logic environments under strictly matched FLOPs.',
        researchQuestion:
          'Does causal-prioritized replay beat matched-FLOP uniform replay by ΔBWT ≥ +5.0 pp and SER ≥ 1.25× after 1-factor local causal interventions?',
        datasetsAndEnvironments: [
          'CausalWorld-Seq8 (8 sequential 2D/3D object-physics tasks with controllable mass, friction, gravity, and hinge couplings)',
          'Alchemy-Shift (symbolic chemistry graph benchmark with 1-factor vs. 3-factor rule interventions)',
          'Splits: 60% train episodes, 20% validation, 20% held-out interventional shift test (zero overlap)',
        ],
        modelSpecifications: [
          'Treatment: Sparse Modular SCM Transition Net (~14.2M params) + Causal-Prioritized Replay Buffer (50k transitions)',
          'Baseline A: Dense MLP Transition Net + Uniform Episodic Replay (matched ~14.2M params, 50k buffer)',
          'Baseline B: Naive Sequential Fine-Tuning (~14.2M params, no replay)',
          'Baseline C: Elastic Weight Consolidation (EWC, λ tuned via validation grid {10, 100, 1000})',
          'Oracle: Joint Multitask IID Training (upper bound, matched total gradient steps)',
        ],
        independentVariables: [
          'Replay strategy (None, Uniform, TD-error only, Causal+Novelty−Redundancy)',
          'Transition model factorization (Dense MLP vs. Sparse Structural Causal)',
          'Shift severity (1-factor local intervention vs. 3-factor global shift)',
        ],
        dependentVariables: [
          'Backward Transfer retention ΔBWT (percentage points across prior tasks T_1..T_{t-1})',
          'Sample Efficiency Ratio (SER = episodes_uniform / episodes_treatment to reach 80% success)',
          'Structural Hamming Distance (SHD) of recovered causal adjacency matrix',
        ],
        controlGroups: [
          'Static non-shifted environment schedule (negative control for drift)',
          'Oracle multitask joint training (upper performance bound)',
        ],
        baselineModels: [
          'Naive sequential fine-tuning',
          'Uniform episodic replay buffer (matched capacity & FLOPs)',
          'Elastic Weight Consolidation (EWC)',
        ],
        ablationStudies: [
          'Remove redundancy penalty from replay priority score',
          'Replace sparse causal transition graph with dense world model',
          'Freeze offline replay cycles (online-only gradient updates)',
        ],
        evaluationMetrics: [
          'Backward Transfer (BWT, pp — primary)',
          'Sample Efficiency Ratio (SER, × — primary)',
          'Average Task Accuracy (%) & Structural Hamming Distance (SHD)',
          'Wall-clock seconds and total GFLOPs per task',
        ],
        randomSeeds: '10 fixed seeds: [101, 202, 303, 404, 505, 606, 707, 808, 909, 1010]',
        statisticalPlan:
          '10 independent random seeds per condition; two-sided Welch t-test comparing Treatment vs. Uniform Replay with Holm-Bonferroni correction across shift levels (family-wise α = 0.01); minimum detectable effect (MDE) ΔBWT = 3.2 pp at 80% power.',
        confidenceIntervalMethod: '95% bias-corrected and accelerated (BCa) bootstrap CI (10,000 resamples across seeds).',
        stoppingCriteria:
          'Hard cap at 1.2e17 total FLOPs or 48 GPU-hours (A100-80GB equivalent). Abort early only on NaN divergence in ≥ 3 seeds after 1 lr-halving retry (logged as failure, never silently dropped). No outcome-based early stopping.',
        computeBudget: '48 GPU-hours (A100-80GB eq.), hard cap 1.2e17 FLOPs across all 10 seeds and baselines.',
        expectedResults:
          'Causal-prioritized replay maintains ≥ +5.0 pp higher BWT and ≥ 1.25× SER on 1-factor local shifts, with attenuated advantage on 3-factor unfactorizable global shifts.',
        falsificationCriteria:
          'H-01 is FALSIFIED if Treatment fails to achieve ΔBWT ≥ +5.0 pp over matched-FLOP uniform replay (Holm-Bonferroni p < 0.01, 95% BCa CI lower bound > 0) OR fails to reach SER ≥ 1.25× on 1-factor local shifts.',
        reproducibilityRequirements:
          'Fixed environment seed manifest, deterministic PyTorch flags, SHA-256 checkpoint hashes, replay buffer snapshots at task boundaries, and full archival of negative runs.',
        observedOutcome:
          'Not yet executed — pre-registered Revision 2 protocol. No empirical outcomes fabricated.',
        status: 'Designed',
        isDemonstration: true,
        createdAt: rev1Date,
        machineSpec: {
          schemaVersion: 'crl-exp-spec/v2',
          experimentCode: 'EXP-01',
          revision: '2.0.0',
          executionState: 'proposed_not_executed',
          hypothesisCodes: ['H-01'],
          environmentOrDataset: {
            name: 'CausalWorld-Seq8 + Alchemy-Shift',
            tasksOrSplits: ['task_01_mass', 'task_02_friction', 'task_03_gravity', 'task_04_hinge', 'task_05_compound', 'task_06_alchemy_1f', 'task_07_alchemy_2f', 'task_08_alchemy_3f'],
            shiftProtocol: 'Sequential non-stationary exposure; 1-factor local vs. 3-factor global causal interventions at 50k-step boundaries.',
          },
          models: [
            { id: 'scm_causal_replay', role: 'treatment', architecture: 'Sparse Modular SCM Transition Net + Priority Replay (50k)', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
            { id: 'dense_uniform_replay', role: 'baseline', architecture: 'Dense MLP Transition Net + Uniform Replay (50k)', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
            { id: 'naive_finetune', role: 'baseline', architecture: 'Dense MLP Sequential Fine-Tuning', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
            { id: 'ewc_baseline', role: 'baseline', architecture: 'Dense MLP + Elastic Weight Consolidation', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
            { id: 'no_redundancy_ablation', role: 'ablation', architecture: 'SCM + Priority Replay (w_redundancy = 0)', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
            { id: 'multitask_oracle', role: 'oracle', architecture: 'Joint IID Multitask Training', paramsApprox: '14.2M', matchedFlopsBudget: '1.2e16 FLOPs/seed' },
          ],
          training: {
            seeds: [101, 202, 303, 404, 505, 606, 707, 808, 909, 1010],
            seedCount: 10,
            optimizer: 'AdamW (weight_decay=1e-4, betas=(0.9, 0.999))',
            learningRateSchedule: 'Linear warmup 2k steps to 3e-4, cosine decay to 3e-5 per task',
            totalFlopsCap: '1.2e17 FLOPs',
            gpuHoursBudget: 48,
            wallClockCapHours: 16,
          },
          metrics: [
            { name: 'backward_transfer_delta_pp', unit: 'pp', direction: 'higher_is_better', primary: true },
            { name: 'sample_efficiency_ratio_1f', unit: 'ratio', direction: 'higher_is_better', primary: true },
            { name: 'average_task_accuracy_pct', unit: '%', direction: 'higher_is_better', primary: false },
            { name: 'causal_graph_shd', unit: 'edges', direction: 'lower_is_better', primary: false },
          ],
          statistics: {
            primaryTest: 'Two-sided Welch t-test across 10 seed means',
            multipleComparisonCorrection: 'Holm-Bonferroni',
            alpha: 0.01,
            confidenceInterval: '95% BCa bootstrap (10,000 resamples)',
            minimumDetectableEffect: '3.2 pp BWT at 80% power',
          },
          stoppingCriteria: [
            'Stop at exact 1.2e17 FLOPs cap across conditions.',
            'No peeking or early stopping for statistical significance.',
            'Abort and log failure if ≥ 3 seeds diverge to NaN after one 0.5× LR retry.',
          ],
          falsificationPredicate: '!(delta_bwt_pp >= 5.0 && p_holm < 0.01 && ci95_low > 0 && ser_1f >= 1.25)',
        },
      },
      {
        id: 'exp-02',
        code: 'EXP-02',
        projectId: DEMO_PROJECT_ID,
        hypothesisId: 'hyp-02',
        linkedHypothesisIds: ['hyp-02'],
        executionPhase: 'proposed',
        title: 'Stochastic Distractor (“Noisy-TV”) Exploration & Abstention Trial',
        objective:
          'Evaluate whether dual-channel epistemic/aleatoric decomposition cuts noisy-TV fixation by ≥ 40% vs. RND/single-channel curiosity and maintains OOD ECE ≤ 0.12.',
        researchQuestion:
          'Does subtracting calibrated heteroscedastic aleatoric variance from ensemble epistemic disagreement eliminate stochastic fixation without harming OOD calibration?',
        datasetsAndEnvironments: [
          'MiniGrid-NoisyTV-v2 (procedurally generated rooms with triggerable high-entropy random noise tiles)',
          'Crafter-StochasticShift (2D survival crafting with injected weather/sensor noise distractors and OOD biomes)',
          'Splits: Deterministic control track + Low/Medium/High distractor entropy tracks',
        ],
        modelSpecifications: [
          'Treatment: K=5 Deep Ensemble Dynamics Model + Heteroscedastic Aleatoric Head + Abstention Gate τ (~8.5M total params)',
          'Baseline A: Random Network Distillation (RND, matched ~8.5M params)',
          'Baseline B: Single-Channel ICM Prediction-Error Curiosity (~8.5M params)',
          'Baseline C: Epsilon-Greedy Exploration (linear decay 1.0 → 0.05)',
        ],
        independentVariables: [
          'Intrinsic reward (Epsilon-Greedy, Naive Prediction Error, RND, Dual-Channel Epistemic)',
          'Stochastic distractor entropy (Low = 2-bit, Medium = 8-bit, High = 32-bit uniform noise)',
          'Metacognitive abstention threshold τ ∈ {0.30, 0.50, 0.70, 0.85}',
        ],
        dependentVariables: [
          'Distractor Fixation Rate (% of total steps spent triggering non-informative noisy tiles)',
          'Out-of-Distribution Expected Calibration Error (ECE, 15 equal-mass bins)',
          'Risk-Coverage AUC (selective accuracy vs. abstention rate) & Task Discovery Coverage (%)',
        ],
        controlGroups: ['Zero-distractor deterministic environment track'],
        baselineModels: ['Epsilon-greedy exploration', 'Single-channel prediction-error curiosity (ICM)', 'Random Network Distillation (RND)'],
        ablationStudies: [
          'Disable aleatoric variance subtraction (raw ensemble variance only)',
          'Disable abstention gate (forced action on all states)',
          'Vary ensemble size K ∈ {2, 5, 10} at matched total inference FLOPs',
        ],
        evaluationMetrics: [
          'Relative Distractor Fixation Reduction vs. RND (%, primary)',
          'OOD Expected Calibration Error (ECE, primary)',
          'Brier Score, Risk-Coverage AUC & Task Discovery Coverage (%)',
        ],
        randomSeeds: '15 fixed seeds: [11, 22, 33, 44, 55, 66, 77, 88, 99, 110, 121, 132, 143, 154, 165]',
        statisticalPlan:
          '15 independent random seeds per distractor level; two-sided Mann-Whitney U test (for skewed fixation distributions) with Holm-Bonferroni correction (α = 0.01) and non-parametric Cliff’s delta effect size.',
        confidenceIntervalMethod: '95% percentile bootstrap CI (10,000 resamples) for median fixation reduction and OOD ECE.',
        stoppingCriteria:
          'Fixed 2M environment steps per seed (24 GPU-hours total cap). No early stopping on exploration curves; report all 15 seeds including stalled runs.',
        computeBudget: '24 GPU-hours (A100-80GB eq.), hard cap 5.5e16 FLOPs across all 15 seeds and baselines.',
        expectedResults:
          'Dual-channel agent probes the noisy distractor briefly, attributes variance to the aleatoric head, and abandons it to explore learnable causal transitions while maintaining OOD ECE ≤ 0.12.',
        falsificationCriteria:
          'H-02 is FALSIFIED if relative distractor fixation reduction vs. RND or single-channel curiosity is < 40% (Mann-Whitney U, p ≥ 0.01) OR if OOD ECE exceeds 0.12.',
        reproducibilityRequirements:
          'Exact RNG seed streams for stochastic distractor transitions, calibration reliability diagram tables, and per-episode action histograms.',
        observedOutcome:
          'Not yet executed — pre-registered Revision 2 protocol. No empirical outcomes fabricated.',
        status: 'Designed',
        isDemonstration: true,
        createdAt: rev1Date,
        machineSpec: {
          schemaVersion: 'crl-exp-spec/v2',
          experimentCode: 'EXP-02',
          revision: '2.0.0',
          executionState: 'proposed_not_executed',
          hypothesisCodes: ['H-02'],
          environmentOrDataset: {
            name: 'MiniGrid-NoisyTV-v2 + Crafter-StochasticShift',
            tasksOrSplits: ['det_control', 'noise_low_2bit', 'noise_med_8bit', 'noise_high_32bit', 'ood_biome_eval'],
            shiftProtocol: 'Injected stationary stochastic noise tiles during exploration + held-out OOD state textures during calibration evaluation.',
          },
          models: [
            { id: 'dual_channel_ens5', role: 'treatment', architecture: 'K=5 Deep Ensemble + Heteroscedastic Aleatoric Head + Gate τ', paramsApprox: '8.5M', matchedFlopsBudget: '3.6e15 FLOPs/seed' },
            { id: 'rnd_baseline', role: 'baseline', architecture: 'Random Network Distillation', paramsApprox: '8.5M', matchedFlopsBudget: '3.6e15 FLOPs/seed' },
            { id: 'icm_curiosity', role: 'baseline', architecture: 'Single-Channel Prediction-Error ICM', paramsApprox: '8.5M', matchedFlopsBudget: '3.6e15 FLOPs/seed' },
            { id: 'eps_greedy', role: 'baseline', architecture: 'PPO + Epsilon-Greedy Decay', paramsApprox: '8.5M', matchedFlopsBudget: '3.6e15 FLOPs/seed' },
            { id: 'no_aleatoric_sub', role: 'ablation', architecture: 'K=5 Ensemble without Aleatoric Subtraction', paramsApprox: '8.5M', matchedFlopsBudget: '3.6e15 FLOPs/seed' },
          ],
          training: {
            seeds: [11, 22, 33, 44, 55, 66, 77, 88, 99, 110, 121, 132, 143, 154, 165],
            seedCount: 15,
            optimizer: 'Adam (eps=1e-5)',
            learningRateSchedule: 'Constant 2.5e-4 with linear decay over final 20% of 2M steps',
            totalFlopsCap: '5.5e16 FLOPs',
            gpuHoursBudget: 24,
            wallClockCapHours: 10,
          },
          metrics: [
            { name: 'relative_fixation_reduction_pct', unit: '%', direction: 'higher_is_better', primary: true },
            { name: 'ood_expected_calibration_error', unit: 'ece', direction: 'lower_is_better', primary: true },
            { name: 'risk_coverage_auc', unit: 'auc', direction: 'higher_is_better', primary: false },
            { name: 'task_discovery_coverage_pct', unit: '%', direction: 'higher_is_better', primary: false },
          ],
          statistics: {
            primaryTest: 'Two-sided Mann-Whitney U test + Cliff’s delta',
            multipleComparisonCorrection: 'Holm-Bonferroni',
            alpha: 0.01,
            confidenceInterval: '95% percentile bootstrap (10,000 resamples)',
            minimumDetectableEffect: '22% relative fixation reduction at 80% power',
          },
          stoppingCriteria: [
            'Terminate strictly at 2.0M environment steps per seed.',
            'No adaptive seed expansion or early stopping.',
            'Log all runs with zero distractor encounters separately for sensitivity analysis.',
          ],
          falsificationPredicate: '!(rel_fixation_reduction_pct >= 40.0 && p_holm < 0.01 && ood_ece <= 0.12)',
        },
      },
      {
        id: 'exp-03',
        code: 'EXP-03',
        projectId: DEMO_PROJECT_ID,
        hypothesisId: 'hyp-03',
        linkedHypothesisIds: ['hyp-03'],
        executionPhase: 'proposed',
        title: 'Multi-Generation Semantic Memory Promotion, Provenance & TOST Equivalence Test',
        objective:
          'Test whether independent three-tier verification gating with hash-chain provenance prevents recursive drift across 10 consolidation generations and matches a static 50/50 empirical retention control within ±3.0 pp (TOST).',
        researchQuestion:
          'Does verification-gated promotion keep factual citation-precision drop ≤ 2.0 pp across g = 1..10 and prove statistically equivalent to static 50/50 empirical data retention?',
        datasetsAndEnvironments: [
          'SciFact-Grounded-G10 (1,200 curated primary-source scientific claims with exact DOI citations and 25% annotated contradictory counter-claims)',
          'PubMedQA-Tail (held-out rare/minority finding split to measure tail-distribution survival across generations g = 1..10)',
        ],
        modelSpecifications: [
          'Treatment: 3-Tier Memory (Working/Episodic/Semantic) + Independent Verification Gate + SHA-256 Hash-Chain Provenance (source_tier, generation_tag, verifier_id)',
          'Independent Verification Criteria (non-circular): (1) Automated DOI/primary-passage retrieval match ≥ 0.90; (2) Deterministic claim-entailment oracle frozen at g=0 (separate model family from generator); (3) Blinded dual-rater rubric audit on 15% stratified random sample (Cohen’s κ ≥ 0.80 required)',
          'Control: Static 50/50 Empirical-Data-Retention Archive (50% immutable g=0 primary records injected every generation)',
          'Baseline A: Unrestricted Recursive Summarization (0% gate)',
          'Baseline B: Self-Confidence Threshold Filter (generator log-prob ≥ 0.85, no external verifier)',
        ],
        independentVariables: [
          'Consolidation policy (Unrestricted, Self-Confidence-Only, Independent-Verification Gate)',
          'Empirical data retention ratio r ∈ {0%, 10%, 25%, 50%} of immutable g=0 ground-truth records per generation',
          'Generation index g ∈ {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}',
        ],
        dependentVariables: [
          'Factual citation precision (%) and cumulative drop ΔP = P(g=1) − P(g=10) in percentage points',
          'Contradiction retention rate (% of g=0 counter-evidence claims surviving at g=10)',
          'Tail-fact recall (%) and KL divergence D_KL(Q_0 || Q_g) from initial grounded claim distribution',
          'Provenance chain integrity (% of semantic records with intact SHA-256 ancestor trace to primary DOI)',
        ],
        controlGroups: [
          'Static un-consolidated reference archive (g=0 immutable gold set)',
          'Static 50/50 empirical-data-retention control (equivalence comparator for TOST)',
        ],
        baselineModels: [
          'Unrestricted recursive summarization (no filter)',
          'Self-confidence-filtered recursive memory (tests non-independence of model confidence)',
        ],
        ablationStudies: [
          'Remove SHA-256 provenance / generation-tag tracking',
          'Remove contradictory reference preservation rule',
          'Replace frozen cross-family entailment oracle with same-family self-verification (circularity stress test)',
        ],
        evaluationMetrics: [
          'Cumulative Factual Citation Precision Drop ΔP (pp, primary)',
          'TOST Equivalence p-value vs. static 50/50 control at Δ_eq = ±3.0 pp (primary)',
          'Contradiction Preservation Score (%) & Tail Fact Recall (%)',
          'Inter-rater reliability (Cohen’s κ) on blinded human/rubric audit sample',
        ],
        randomSeeds: '12 independent chain replicates per condition: [1001..1012]',
        statisticalPlan:
          '12 independent 10-generation chain replicates per (policy × retention ratio) cell; linear mixed-effects model (precision ~ generation * policy + (1|replicate)) for drift slope; Holm-Bonferroni α = 0.01 for superiority over unrestricted/confidence-only baselines.',
        confidenceIntervalMethod: '90% two-sided CI for TOST equivalence (corresponding to α = 0.05 per one-sided test) plus 95% BCa bootstrap CI for cumulative drift slopes.',
        equivalenceTestPlan:
          'Two One-Sided Tests (TOST, Schuirmann 1987) testing H_01: μ_gate − μ_control ≤ −3.0 pp and H_02: μ_gate − μ_control ≥ +3.0 pp at α = 0.05. Equivalence is declared ONLY if both one-sided tests reject (90% CI strictly inside [−3.0, +3.0] pp).',
        stoppingCriteria:
          'Run all 10 generations across all 12 replicates (18 GPU-hours / API-batch equivalent cap). Pause for audit (do not discard) if blinded inter-rater κ < 0.80 or SHA-256 provenance breaks.',
        computeBudget: '18 GPU-hours equivalent (local open-weight 7B–8B generator + cross-family frozen entailment verifier across 12 replicates × 10 generations).',
        expectedResults:
          'Unrestricted and self-confidence-only chains lose tail facts and contradictory claims within 4–6 generations; independent-verification gating bounds precision drop to ≤ 2.0 pp and falls within ±3.0 pp equivalence of the static 50/50 empirical control.',
        falsificationCriteria:
          'H-03 is FALSIFIED if cumulative factual citation-precision drop exceeds 2.0 pp at g=10, OR if drift slope does not beat self-confidence-only filtering (p ≥ 0.01), OR if TOST fails to establish equivalence within Δ_eq = ±3.0 pp (max(p_1, p_2) ≥ 0.05) against the static 50/50 empirical control.',
        reproducibilityRequirements:
          'Versioned JSONL memory-graph snapshots at every generation g = 0..10, SHA-256 hash-chain manifests, frozen verifier weights/commit hash, and anonymized blinded audit scoring sheets.',
        observedOutcome:
          'Not yet executed — pre-registered Revision 2 protocol. No empirical outcomes fabricated.',
        status: 'Designed',
        isDemonstration: true,
        createdAt: rev1Date,
        machineSpec: {
          schemaVersion: 'crl-exp-spec/v2',
          experimentCode: 'EXP-03',
          revision: '2.0.0',
          executionState: 'proposed_not_executed',
          hypothesisCodes: ['H-03'],
          environmentOrDataset: {
            name: 'SciFact-Grounded-G10 + PubMedQA-Tail',
            tasksOrSplits: ['g0_gold_1200', 'retention_0pct', 'retention_10pct', 'retention_25pct', 'retention_50pct', 'contradiction_subset_25pct'],
            shiftProtocol: '10 sequential synthesis-and-consolidation generations (g = 1..10) varying empirical data retention ratio r ∈ {0, 0.10, 0.25, 0.50}.',
          },
          models: [
            { id: 'tier3_independent_gate', role: 'treatment', architecture: '3-Tier Memory + Cross-Family Frozen Oracle + SHA-256 Provenance', paramsApprox: '8B gen + 1.5B verifier', matchedFlopsBudget: '1.5 GPU-h/replicate' },
            { id: 'static_50_50_control', role: 'control', architecture: 'Static 50/50 Empirical Data Retention Buffer', paramsApprox: '8B gen', matchedFlopsBudget: '1.5 GPU-h/replicate' },
            { id: 'unrestricted_recursive', role: 'baseline', architecture: 'Unrestricted Recursive Summarization', paramsApprox: '8B gen', matchedFlopsBudget: '1.5 GPU-h/replicate' },
            { id: 'self_confidence_filter', role: 'baseline', architecture: 'Same-Model Log-Prob Threshold (≥ 0.85)', paramsApprox: '8B gen', matchedFlopsBudget: '1.5 GPU-h/replicate' },
            { id: 'no_provenance_ablation', role: 'ablation', architecture: '3-Tier Memory without Hash-Chain Provenance', paramsApprox: '8B gen + 1.5B verifier', matchedFlopsBudget: '1.5 GPU-h/replicate' },
          ],
          training: {
            seeds: [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012],
            seedCount: 12,
            optimizer: 'LoRA rank-16 AdamW (for parametric replay arm) + deterministic nucleus sampling (T=0.2, top_p=0.9)',
            learningRateSchedule: 'Cosine 1e-4 to 1e-5 per generation epoch',
            totalFlopsCap: '4.0e16 FLOPs',
            gpuHoursBudget: 18,
            wallClockCapHours: 8,
          },
          metrics: [
            { name: 'citation_precision_drop_g1_g10_pp', unit: 'pp', direction: 'lower_is_better', primary: true },
            { name: 'tost_diff_vs_static_50_50_pp', unit: 'pp', direction: 'target_bound', primary: true },
            { name: 'contradiction_retention_rate_pct', unit: '%', direction: 'higher_is_better', primary: false },
            { name: 'tail_fact_recall_pct', unit: '%', direction: 'higher_is_better', primary: false },
            { name: 'provenance_chain_integrity_pct', unit: '%', direction: 'higher_is_better', primary: false },
          ],
          statistics: {
            primaryTest: 'Linear mixed-effects regression over generation index g + Holm-Bonferroni slope contrast',
            multipleComparisonCorrection: 'Holm-Bonferroni',
            alpha: 0.01,
            confidenceInterval: '95% BCa bootstrap CI (slopes); 90% two-sided CI (TOST)',
            equivalenceTest: {
              method: 'TOST (Two One-Sided Tests)',
              margin: '±3.0 pp vs. static 50/50 empirical control',
              alpha: 0.05,
            },
            minimumDetectableEffect: '1.5 pp precision difference at 80% power',
          },
          stoppingCriteria: [
            'Complete all 10 generations across all 12 replicates.',
            'Halt and audit rubric if blinded dual-rater Cohen’s κ < 0.80.',
            'Flag integrity fault if any promoted semantic entry lacks a valid SHA-256 g=0 ancestor hash.',
          ],
          falsificationPredicate: '!(precision_drop_pp <= 2.0 && slope_p_vs_conf < 0.01 && tost_p_max < 0.05)',
        },
      },
      {
        id: 'exp-04',
        code: 'EXP-04',
        projectId: DEMO_PROJECT_ID,
        hypothesisId: 'hyp-04',
        linkedHypothesisIds: ['hyp-04'],
        executionPhase: 'proposed',
        title: 'Low-Bandwidth Global Workspace Routing vs. Dense, Low-Rank & Dropout Baselines',
        objective:
          'Directly test H-04 by comparing a sparse k-slot shared global workspace bottleneck (k ∈ {2, 4, 8, 16}) against matched-parameter dense cross-attention, low-rank projection, and dropout baselines on zero-shot combinatorial binding.',
        researchQuestion:
          'Does sparse k-slot workspace routing outperform dense cross-attention, low-rank linear bottlenecks, and dropout by ≥ +6.0 pp on unseen module pairings with ≤ 15% wall-clock latency overhead?',
        datasetsAndEnvironments: [
          'Compositional-Triangle-OOD (multi-modal visual + spatial + symbolic rule binding; 16 module pairings trained, 8 unseen novel pairings held out strictly for zero-shot evaluation)',
          'CLEVRER-ModBind (causal physical video reasoning requiring recombination of unseen color/material/dynamics modules)',
          'Splits: 70% seen pairings train, 15% seen validation, 15% zero-shot unseen combinatorial pairings test',
        ],
        modelSpecifications: [
          'Treatment: Sparse k-Slot Global Workspace (soft top-k write competition + broadcast read, k ∈ {2, 4, 8, 16}, slot dim d_s=128; ~18.4M params)',
          'Baseline A: Dense All-to-All Cross-Attention between all modules (matched ~18.4M params)',
          'Baseline B: Low-Rank Bottleneck Projection (rank r ∈ {16, 32, 64} matched to k·d_s bandwidth, ~18.4M params)',
          'Baseline C: Dense Cross-Attention + Regularization Dropout (p ∈ {0.1, 0.3, 0.5}, matched ~18.4M params)',
        ],
        independentVariables: [
          'Routing mechanism (Sparse k-Slot Workspace, Dense Cross-Attention, Low-Rank Projection, Dense + Dropout)',
          'Workspace slot capacity k ∈ {2, 4, 8, 16}',
          'Low-rank matched dimension r ∈ {16, 32, 64} and Dropout rate p ∈ {0.1, 0.3, 0.5}',
        ],
        dependentVariables: [
          'Zero-shot combinatorial binding accuracy (%) on unseen module pairings',
          'In-distribution seen-pairing accuracy (%) to verify no capacity collapse',
          'Forward+backward wall-clock latency overhead (%) relative to dense cross-attention on identical GPU batch size',
          'Inter-module mutual information / representational disentanglement score (MIG)',
        ],
        controlGroups: [
          'Seen-pairing in-distribution validation split (checks baseline capacity parity)',
          'Dense cross-attention latency reference (1.00× baseline)',
        ],
        baselineModels: [
          'Dense all-to-all cross-attention (matched params & FLOPs)',
          'Matched-bandwidth low-rank projection bottleneck',
          'Dense cross-attention with dropout p ∈ {0.1, 0.3, 0.5}',
        ],
        ablationStudies: [
          'Replace competitive soft top-k write routing with uniform slot averaging',
          'Remove broadcast feedback read step (write-only bottleneck)',
          'Sweep temperature τ_route ∈ {0.25, 0.5, 1.0, 2.0} in Gumbel/soft top-k competition',
        ],
        evaluationMetrics: [
          'Zero-Shot Combinatorial Binding Accuracy Δ vs. best baseline (pp, primary)',
          'Wall-Clock Latency Overhead vs. Dense Attention (%, primary)',
          'In-Distribution Accuracy (%) & Slot Utilization Entropy',
        ],
        randomSeeds: '10 fixed seeds: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50]',
        statisticalPlan:
          '10 paired random seeds (identical module initializations across routing variants); paired two-sided t-test (Wilcoxon signed-rank fallback if Shapiro-Wilk p < 0.05) with Holm-Bonferroni correction across baselines and k values (α = 0.01).',
        confidenceIntervalMethod: '95% paired BCa bootstrap CI (10,000 resamples) over seed-level accuracy differences.',
        stoppingCriteria:
          'Fixed 100k training steps per run (36 GPU-hours total budget cap). Latency measured over 500 warmed-up batches on locked GPU clock frequency. No early stopping on OOD test split.',
        computeBudget: '36 GPU-hours (A100-80GB eq.), hard cap 9.0e16 FLOPs across all 10 seeds and parameter sweeps.',
        expectedResults:
          'Intermediate slot counts (k = 4 or 8) maximize zero-shot combinatorial binding by preventing private feature co-adaptation, whereas k = 2 underfits and dense attention overfits seen pairings.',
        falsificationCriteria:
          'H-04 is FALSIFIED if no slot count k ∈ {2, 4, 8, 16} exceeds the BEST of dense attention, low-rank projection, and dropout by ≥ +6.0 pp on unseen pairings (Holm-Bonferroni p < 0.01) OR if winning k incurs > 15% wall-clock latency overhead.',
        reproducibilityRequirements:
          'Locked CUDA/cuDNN profiling script, fixed module initialization checkpoints shared across paired seeds, exact unseen-pairing split manifest, and full sweep tables for all k, r, p.',
        observedOutcome:
          'Not yet executed — pre-registered Revision 2 protocol. No empirical outcomes fabricated.',
        status: 'Designed',
        isDemonstration: true,
        createdAt: now,
        machineSpec: {
          schemaVersion: 'crl-exp-spec/v2',
          experimentCode: 'EXP-04',
          revision: '2.0.0',
          executionState: 'proposed_not_executed',
          hypothesisCodes: ['H-04'],
          environmentOrDataset: {
            name: 'Compositional-Triangle-OOD + CLEVRER-ModBind',
            tasksOrSplits: ['seen_pairings_16_train', 'seen_pairings_val', 'unseen_pairings_8_zeroshot_test'],
            shiftProtocol: 'Zero-shot systematic recombination of individually trained perception, spatial, and rule modules into 8 never-co-trained pairings.',
          },
          models: [
            { id: 'gw_sparse_kslot', role: 'treatment', architecture: 'Sparse k-Slot Global Workspace (k ∈ {2,4,8,16}, d_s=128)', paramsApprox: '18.4M', matchedFlopsBudget: '9.0e15 FLOPs/seed' },
            { id: 'dense_cross_attn', role: 'baseline', architecture: 'Dense All-to-All Cross-Attention', paramsApprox: '18.4M', matchedFlopsBudget: '9.0e15 FLOPs/seed' },
            { id: 'low_rank_proj', role: 'baseline', architecture: 'Matched-Bandwidth Low-Rank Bottleneck (r ∈ {16,32,64})', paramsApprox: '18.4M', matchedFlopsBudget: '9.0e15 FLOPs/seed' },
            { id: 'dense_dropout', role: 'baseline', architecture: 'Dense Cross-Attention + Dropout (p ∈ {0.1,0.3,0.5})', paramsApprox: '18.4M', matchedFlopsBudget: '9.0e15 FLOPs/seed' },
            { id: 'uniform_slot_avg', role: 'ablation', architecture: 'k-Slot Buffer without Competitive Top-k Routing', paramsApprox: '18.4M', matchedFlopsBudget: '9.0e15 FLOPs/seed' },
          ],
          training: {
            seeds: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
            seedCount: 10,
            optimizer: 'AdamW (weight_decay=1e-2, grad_clip=1.0)',
            learningRateSchedule: 'Linear warmup 3k steps to 5e-4, cosine decay to 1e-5 over 100k steps',
            totalFlopsCap: '9.0e16 FLOPs',
            gpuHoursBudget: 36,
            wallClockCapHours: 14,
          },
          metrics: [
            { name: 'zeroshot_binding_accuracy_delta_pp', unit: 'pp', direction: 'higher_is_better', primary: true },
            { name: 'wall_clock_latency_overhead_pct', unit: '%', direction: 'lower_is_better', primary: true },
            { name: 'seen_pairing_accuracy_pct', unit: '%', direction: 'higher_is_better', primary: false },
            { name: 'slot_utilization_entropy_bits', unit: 'bits', direction: 'higher_is_better', primary: false },
          ],
          statistics: {
            primaryTest: 'Paired two-sided t-test (Wilcoxon fallback if Shapiro-Wilk p < 0.05)',
            multipleComparisonCorrection: 'Holm-Bonferroni across baselines and k ∈ {2,4,8,16}',
            alpha: 0.01,
            confidenceInterval: '95% paired BCa bootstrap (10,000 resamples)',
            minimumDetectableEffect: '3.5 pp binding accuracy at 80% power',
          },
          stoppingCriteria: [
            'Run strictly to 100k gradient steps per condition.',
            'No selection of k on the zero-shot test split (select primary k via seen-pairing validation + report full sweep).',
            'Benchmark latency on locked GPU clock across 500 warmed-up forward+backward steps.',
          ],
          falsificationPredicate: '!(delta_zeroshot_acc_pp >= 6.0 && p_holm < 0.01 && latency_overhead_pct <= 15.0)',
        },
      },
      {
        id: 'exp-05',
        code: 'EXP-05',
        projectId: DEMO_PROJECT_ID,
        hypothesisId: 'hyp-01',
        linkedHypothesisIds: ['hyp-01', 'hyp-02', 'hyp-03', 'hyp-04'],
        executionPhase: 'proposed',
        title: 'Integrated 5-Subsystem Ablation & 2-Way Interaction Matrix',
        objective:
          'Evaluate the full integrated 5-subsystem architecture (Persistent Memory, Adaptive Replay, Causal World Models, Active Exploration, Metacognitive Control) against all 5 leave-one-subsystem-out (LOSO) ablations, matched-compute monolithic baselines, and pairwise interaction terms I_ab.',
        researchQuestion:
          'Does integrating all five subsystems yield net super-additive generalization gains (≥ +4.0 pp composite score over the best single-subsystem baseline at matched FLOPs), or does cross-module optimization interference negate individual benefits?',
        datasetsAndEnvironments: [
          'Continual-OOD-Suite (unified benchmark combining 4-stage CausalWorld shifts, MiniGrid noisy-TV distractors, compositional zero-shot task pairings, and 5-cycle semantic memory consolidation)',
          'Composite Continual-OOD Score Y = 0.25·Norm(BWT) + 0.25·Norm(1 − FixationRate) + 0.25·Norm(CitationPrecision) + 0.25·Norm(ZeroShotBinding), scaled 0–100',
        ],
        modelSpecifications: [
          'Full System (M_full): All 5 subsystems integrated via k-slot workspace (~42.0M total params, FLOP-matched)',
          'LOSO-1 (−Persistent Memory): Removes 3-tier verified semantic store; keeps 4 remaining subsystems',
          'LOSO-2 (−Adaptive Replay): Replaces prioritized replay with online-only buffer; keeps 4 remaining',
          'LOSO-3 (−Causal World Models): Replaces sparse SCM transitions with dense MLP; keeps 4 remaining',
          'LOSO-4 (−Active Exploration): Replaces dual-channel epistemic exploration with ε-greedy; keeps 4 remaining',
          'LOSO-5 (−Metacognitive Control): Removes uncertainty/verification gating & abstention; keeps 4 remaining',
          'Matched-Compute Baseline A: Monolithic Transformer scaled to identical ~42.0M params & FLOPs',
          'Matched-Compute Baseline B: Monolithic Transformer + Uniform Experience Replay (~42.0M params, identical FLOPs)',
          'Pairwise Interaction Arms: C(5,2) = 10 two-subsystem fractional combinations to compute exact interaction I_ab = Y(a,b) − Y(a) − Y(b) + Y(0)',
        ],
        independentVariables: [
          'Subsystem inclusion vector s ∈ {0,1}^5 (Full [1,1,1,1,1], 5 LOSO vectors, 5 single-subsystem vectors, 10 pairwise vectors, base [0,0,0,0,0])',
          'Matched-compute architecture class (Integrated 5-Module vs. Monolithic Transformer vs. Monolithic + Uniform Replay)',
        ],
        dependentVariables: [
          'Composite Continual-OOD Score Y (0–100 scale, equally weighted across the 4 subsystem metrics)',
          'Marginal contribution Δ_i = Y(M_full) − Y(LOSO_i) for each subsystem i ∈ {1..5}',
          'Pairwise interaction term I_ab = Y(a,b) − Y(a) − Y(b) + Y(0) (> 0 synergy, < 0 optimization interference)',
          'Total training wall-clock hours, peak VRAM (GB), and FLOPs per composite score point',
        ],
        controlGroups: [
          'Base [0,0,0,0,0] unaugmented backbone (Y(0) reference for interaction decomposition)',
          'Matched-FLOP Monolithic Transformer + Uniform Replay (primary engineering competitor)',
        ],
        baselineModels: [
          'Monolithic Transformer (parameter- and FLOP-matched to 42M / 3.8e17 FLOPs)',
          'Monolithic Transformer + Uniform Replay (parameter- and FLOP-matched)',
          'Best single-subsystem model max_i Y({i})',
        ],
        ablationStudies: [
          'Leave-one-subsystem-out (LOSO-1 through LOSO-5)',
          '2-way factorial interaction matrix across all 10 subsystem pairs (detects positive synergy vs. negative gradient interference)',
          'Shapley value approximation of subsystem credit assignment across sampled permutations',
        ],
        evaluationMetrics: [
          'Composite Continual-OOD Score Δ vs. best single-subsystem & matched monolithic baseline (pp, primary)',
          'LOSO marginal drop Δ_i per subsystem (pp)',
          'Pairwise interaction I_ab matrix with 95% CI (synergy vs. interference)',
          'Compute-Efficiency Ratio (score points per 1e16 FLOPs)',
        ],
        randomSeeds: '10 fixed seeds: [701, 702, 703, 704, 705, 706, 707, 708, 709, 710]',
        statisticalPlan:
          '10 independent seeds per arm; two-sided Welch t-test comparing M_full vs. (a) best single-subsystem model and (b) matched-FLOP Monolithic + Uniform Replay; two-way ANOVA / linear contrast for each interaction term I_ab with Benjamini-Hochberg FDR control (q = 0.05) and primary Holm-Bonferroni α = 0.01.',
        confidenceIntervalMethod: '95% BCa bootstrap CI (10,000 resamples) for M_full deltas, each LOSO Δ_i, and all 10 pairwise I_ab terms.',
        stoppingCriteria:
          'Stage-gate prerequisite: Do NOT launch EXP-05 until pilot runs EXP-01 through EXP-04 complete and pass sanity checks. Hard cap 160 GPU-hours (3.8e17 FLOPs). Abort full matrix if a subsystem is falsified in pilots unless explicitly logged as a negative-interaction replication.',
        computeBudget: '160 GPU-hours (A100-80GB eq.), hard cap 3.8e17 FLOPs across Full, 5 LOSO, 2 Monolithic, 5 Single, and 10 Pairwise arms.',
        expectedResults:
          'Expected strong positive synergy I_ab > 0 between Adaptive Replay + Metacognitive Control (filtering noisy transitions from replay) and Causal World Model + Active Exploration; potential negative interference between sparse workspace bottleneck and raw throughput if poorly tuned.',
        falsificationCriteria:
          'Integrated synergy claim is FALSIFIED if M_full fails to outperform BOTH the best single-subsystem model AND the matched-FLOP Monolithic + Uniform Replay baseline by ≥ +4.0 pp on the Composite Continual-OOD Score (Holm-Bonferroni p < 0.01, 10 seeds).',
        reproducibilityRequirements:
          'Complete 23-arm configuration manifest, exact FLOP profiler counters (fvcore/DeepSpeed), per-arm interaction ANOVA tables, and public release of any negative I_ab interference findings.',
        observedOutcome:
          'Not yet executed — stage-gated behind pilot protocols EXP-01..EXP-04. No empirical outcomes fabricated.',
        status: 'Designed',
        isDemonstration: true,
        createdAt: now,
        machineSpec: {
          schemaVersion: 'crl-exp-spec/v2',
          experimentCode: 'EXP-05',
          revision: '2.0.0',
          executionState: 'proposed_not_executed',
          hypothesisCodes: ['H-01', 'H-02', 'H-03', 'H-04'],
          environmentOrDataset: {
            name: 'Continual-OOD-Suite (4-Axis Unified Benchmark)',
            tasksOrSplits: ['axis1_causal_shift', 'axis2_noisy_tv', 'axis3_semantic_drift_g5', 'axis4_zeroshot_binding'],
            shiftProtocol: 'Integrated continual schedule interleaving sequential causal shifts, stochastic distractors, memory consolidation cycles, and held-out combinatorial evaluation.',
          },
          models: [
            { id: 'm_full_5sub', role: 'treatment', architecture: 'Full 5-Subsystem Integrated Architecture (Workspace k*)', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'loso_no_memory', role: 'ablation', architecture: 'M_full minus Persistent Verified Memory', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'loso_no_replay', role: 'ablation', architecture: 'M_full minus Adaptive Prioritized Replay', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'loso_no_causal', role: 'ablation', architecture: 'M_full minus Sparse Causal World Model', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'loso_no_explore', role: 'ablation', architecture: 'M_full minus Dual-Channel Active Exploration', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'loso_no_metacog', role: 'ablation', architecture: 'M_full minus Metacognitive Uncertainty Gate', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'mono_transformer', role: 'baseline', architecture: 'Matched-FLOP Monolithic Transformer', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'mono_uniform_replay', role: 'baseline', architecture: 'Matched-FLOP Monolithic Transformer + Uniform Replay', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
            { id: 'base_y0_control', role: 'control', architecture: 'Base Unaugmented Backbone Y(0) for I_ab', paramsApprox: '42.0M', matchedFlopsBudget: '1.65e16 FLOPs/arm-total' },
          ],
          training: {
            seeds: [701, 702, 703, 704, 705, 706, 707, 708, 709, 710],
            seedCount: 10,
            optimizer: 'AdamW (weight_decay=1e-2, grad_clip=1.0)',
            learningRateSchedule: 'Linear warmup 5k steps to 3e-4, cosine decay across continual phases',
            totalFlopsCap: '3.8e17 FLOPs',
            gpuHoursBudget: 160,
            wallClockCapHours: 40,
          },
          metrics: [
            { name: 'composite_continual_ood_delta_pp', unit: 'pp', direction: 'higher_is_better', primary: true },
            { name: 'loso_marginal_contribution_pp', unit: 'pp', direction: 'higher_is_better', primary: false },
            { name: 'pairwise_interaction_i_ab_pp', unit: 'pp', direction: 'higher_is_better', primary: false },
            { name: 'score_per_1e16_flops', unit: 'pts/1e16', direction: 'higher_is_better', primary: false },
          ],
          statistics: {
            primaryTest: 'Two-sided Welch t-test (M_full vs. best single & monolithic) + 2-way factorial contrast I_ab',
            multipleComparisonCorrection: 'Holm-Bonferroni (primary, α=0.01); Benjamini-Hochberg FDR (q=0.05) for 10 pairwise I_ab',
            alpha: 0.01,
            confidenceInterval: '95% BCa bootstrap (10,000 resamples)',
            minimumDetectableEffect: '2.6 pp composite score at 80% power',
          },
          stoppingCriteria: [
            'Stage-gated: require completed EXP-01..EXP-04 pilot runs before launching full 160 GPU-h matrix.',
            'Hard compute cap at 3.8e17 FLOPs with equalized FLOP accounting across all arms.',
            'Archive all negative I_ab interaction terms without dropping subsystems post-hoc.',
          ],
          falsificationPredicate: '!(delta_vs_best_single_pp >= 4.0 && delta_vs_mono_replay_pp >= 4.0 && p_holm < 0.01)',
        },
      },
    ],
    memory: [
      {
        id: 'mem-01',
        projectId: DEMO_PROJECT_ID,
        system: 'working',
        processTag: 'Research planning',
        title: 'Active focus: Stage-gate pilot runs EXP-01..EXP-04 before EXP-05',
        content:
          'All five Revision 2 protocols (EXP-01..EXP-05) are pre-registered with crl-exp-spec/v2 JSON specs. Empirical Verification remains 0% until physical GPU seeds complete. Run EXP-01 (48 GPU-h) and EXP-02 (24 GPU-h) first.',
        provenance: 'Revision 2 Audit · inv-demo-01',
        confidence: 'High',
        isVerified: true,
        verificationNote: 'Standard pre-registration and compute gating discipline',
        linkedEntityId: 'exp-05',
        replayCount: 3,
        lastReplayedAt: now,
        createdAt: rev1Date,
        factors: {
          relevance: 0.98,
          novelty: 0.52,
          predictionError: 0.65,
          uncertainty: 0.35,
          infoValue: 0.92,
          transferPotential: 0.88,
          redundancy: 0.12,
        },
        revisions: [
          { timestamp: rev1Date, note: 'Added to active working context', author: 'CRL Seed' },
          { timestamp: now, note: 'Updated for Revision 2 stage-gate to EXP-05', author: 'CRL Audit' },
        ],
      },
      {
        id: 'mem-02',
        projectId: DEMO_PROJECT_ID,
        system: 'working',
        processTag: 'Hypothesis revision',
        title: 'Open interaction hypothesis: I_ab between Replay (H-01) and Uncertainty Gate (H-02)',
        content:
          'Both H-01 (prediction-error replay) and H-02 (active exploration) fail if irreducible aleatoric noise is mistaken for high epistemic error. EXP-05 explicitly measures their pairwise interaction term I_ab.',
        provenance: 'Cross-hypothesis check (H-01 ↔ H-02 → EXP-05)',
        confidence: 'Moderate',
        isVerified: false,
        verificationNote: 'Awaiting EXP-02 and EXP-05 empirical validation before semantic promotion',
        linkedEntityId: 'hyp-02',
        replayCount: 2,
        lastReplayedAt: now,
        createdAt: rev1Date,
        factors: {
          relevance: 0.91,
          novelty: 0.78,
          predictionError: 0.84,
          uncertainty: 0.72,
          infoValue: 0.9,
          transferPotential: 0.85,
          redundancy: 0.12,
        },
        revisions: [{ timestamp: now, note: 'Linked directly to EXP-05 I_ab contrast', author: 'CRL Audit' }],
      },
      {
        id: 'mem-03',
        projectId: DEMO_PROJECT_ID,
        system: 'episodic',
        processTag: 'Episodic consolidation',
        title: 'Revision 2 Audit Log — 10 Bibliographic, Consistency & Scoring Corrections',
        content:
          'Verified all primary citations (corrected Colombo & Wright 2021 to Synthese, Cogitate 2025 to Nature 642, Burda 2019 ICLR, Goyal 2022 ICLR), reclassified EV-02 as Formal Mathematical Result, aligned H-01..H-04 thresholds, added EXP-04 & EXP-05 with crl-exp-spec/v2 JSON specs, and capped unexecuted readiness at 40%.',
        provenance: 'inv-demo-01 · 2026-12-07',
        confidence: 'High',
        isVerified: true,
        verificationNote: 'Audited against primary journal metadata and unit-tested scoring logic',
        linkedEntityId: 'inv-demo-01',
        replayCount: 4,
        lastReplayedAt: now,
        createdAt: rev1Date,
        factors: {
          relevance: 0.95,
          novelty: 0.74,
          predictionError: 0.68,
          uncertainty: 0.25,
          infoValue: 0.91,
          transferPotential: 0.86,
          redundancy: 0.14,
        },
        revisions: [
          { timestamp: rev1Date, note: 'Logged automatically after baseline run', author: 'CRL Seed' },
          { timestamp: now, note: 'Updated with Revision 2 audit corrections', author: 'CRL Audit' },
        ],
      },
      {
        id: 'mem-04',
        projectId: DEMO_PROJECT_ID,
        system: 'episodic',
        processTag: 'Hypothesis revision',
        title: 'Unverified conjecture: Toroidal manifolds aid symbolic planning',
        content:
          'Speculative note proposing entorhinal-like periodic embeddings could represent hierarchical proof states. Held in episodic memory because empirical evidence outside 2D spaces is sparse.',
        provenance: 'Mechanism Explorer review (mech-04)',
        confidence: 'Speculative',
        isVerified: false,
        verificationNote: 'Blocked from automatic Semantic promotion (unverified speculation)',
        linkedEntityId: 'hyp-04',
        replayCount: 1,
        lastReplayedAt: rev1Date,
        createdAt: rev1Date,
        factors: {
          relevance: 0.62,
          novelty: 0.92,
          predictionError: 0.7,
          uncertainty: 0.9,
          infoValue: 0.64,
          transferPotential: 0.71,
          redundancy: 0.1,
        },
        revisions: [{ timestamp: rev1Date, note: 'Marked speculative to protect semantic memory', author: 'CRL Seed' }],
      },
      {
        id: 'mem-05',
        projectId: DEMO_PROJECT_ID,
        system: 'semantic',
        processTag: 'Semantic abstraction',
        title: 'Complementary Learning Systems require slow interleaved replay',
        content:
          'Validated principle: separating fast instance-specific storage from slow distributed parametric networks mitigates catastrophic interference when combined with interleaved offline replay (McClelland et al., 1995; Buzsáki, 2015).',
        provenance: 'EV-01 · Verified peer-reviewed consensus',
        confidence: 'High',
        isVerified: true,
        verificationNote: 'Replicated across neuroscience and continual-learning literature',
        linkedEntityId: 'ev-01',
        replayCount: 6,
        lastReplayedAt: rev1Date,
        createdAt: rev1Date,
        factors: {
          relevance: 0.95,
          novelty: 0.2,
          predictionError: 0.18,
          uncertainty: 0.15,
          infoValue: 0.85,
          transferPotential: 0.95,
          redundancy: 0.35,
        },
        revisions: [{ timestamp: rev1Date, note: 'Promoted with independent verification', author: 'CRL Seed' }],
      },
      {
        id: 'mem-06',
        projectId: DEMO_PROJECT_ID,
        system: 'semantic',
        processTag: 'Semantic abstraction',
        title: 'Interventions strictly exceed observational causal identifiability',
        content:
          'Formal mathematical result: under causal sufficiency and faithfulness, observational data identifies causal graphs only up to Markov equivalence; active interventions break symmetry and isolate directional mechanisms (Pearl, 2009).',
        provenance: 'EV-02 · Formal Mathematical Result',
        confidence: 'High',
        isVerified: true,
        verificationNote: 'Mathematically proven under standard SCM axioms',
        linkedEntityId: 'ev-02',
        replayCount: 5,
        lastReplayedAt: now,
        createdAt: rev1Date,
        factors: {
          relevance: 0.93,
          novelty: 0.25,
          predictionError: 0.2,
          uncertainty: 0.12,
          infoValue: 0.9,
          transferPotential: 0.92,
          redundancy: 0.3,
        },
        revisions: [
          { timestamp: rev1Date, note: 'Promoted with independent verification', author: 'CRL Seed' },
          { timestamp: now, note: 'Aligned label with Formal Mathematical Result classification', author: 'CRL Audit' },
        ],
      },
    ],
    connections: [
      {
        id: 'conn-01',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-01',
        toMechanismId: 'mech-04',
        signalType: 'Feedforward',
        label: 'Context-gated sensory features',
        rationale: 'Dendritic coincidence detection feeds sparse relational features into manifold encoders.',
      },
      {
        id: 'conn-02',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-04',
        toMechanismId: 'mech-05',
        signalType: 'Feedforward',
        label: 'Geometric state coordinates',
        rationale: 'Stable low-dimensional latent coordinates anchor causal transition variables.',
      },
      {
        id: 'conn-03',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-05',
        toMechanismId: 'mech-06',
        signalType: 'Feedforward',
        label: 'Counterfactual rollouts',
        rationale: 'Structural causal models simulate candidate interventions for expected information gain.',
      },
      {
        id: 'conn-04',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-09',
        toMechanismId: 'mech-05',
        signalType: 'Memory Replay',
        label: 'Prioritized offline episodes',
        rationale: 'Sharp-wave ripple replay interleaves surprising past transitions to update causal weights without forgetting.',
      },
      {
        id: 'conn-05',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-05',
        toMechanismId: 'mech-08',
        signalType: 'Feedforward',
        label: 'Salient world-state broadcast',
        rationale: 'Capacity-limited k-slot workspace aligns modular world-model outputs with planning and memory (EXP-04).',
      },
      {
        id: 'conn-06',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-10',
        toMechanismId: 'mech-06',
        signalType: 'Modulatory',
        label: 'Epistemic vs. aleatoric gate',
        rationale: 'Dual-channel risk control dampens exploration on irreducible noise and triggers abstention (EXP-02).',
      },
      {
        id: 'conn-07',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-10',
        toMechanismId: 'mech-09',
        signalType: 'Feedback',
        label: 'Verification-gated consolidation',
        rationale: 'Independent verification & hash-chain provenance restrict unverified episodes from Semantic memory (EXP-03).',
      },
      {
        id: 'conn-08',
        projectId: DEMO_PROJECT_ID,
        fromMechanismId: 'mech-08',
        toMechanismId: 'mech-13',
        signalType: 'Feedforward',
        label: 'Externalized validated traces',
        rationale: 'Compressed workspace outputs deposit provenance-tracked findings into persistent collective memory.',
      },
    ],
    settings: {
      theme: 'light',
      thinkingDepth: 'MEDIUM',
      abstentionThreshold: 0.65,
      requireIndependentVerification: true,
      showDemonstrationBadges: true,
    },
  };
}
