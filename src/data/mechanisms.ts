import type { CognitiveLayer, MechanismRecord, ArchitecturePreset } from '../types/research.ts';

export const COGNITIVE_LAYERS: CognitiveLayer[] = [
  {
    id: 1,
    name: 'Cellular and Computational Substrate',
    shortName: 'L1 · Substrate',
    objective:
      'Investigate adaptive computation, nonlinear dendritic processing, localized multi-timescale plasticity, homeostasis, and thermodynamic efficiency.',
    keyProcesses: ['Nonlinear compartmentalization', 'Meta-plasticity', 'Energy-bounded state updates'],
    temporalScale: 'ms to hours',
    spatialScale: 'μm to mm',
  },
  {
    id: 2,
    name: 'World Model and Environmental Intelligence',
    shortName: 'L2 · World Model',
    objective:
      'Investigate low-dimensional geometric representations, causal reasoning, prediction, intervention, counterfactual simulation, and epistemic exploration.',
    keyProcesses: ['Topological manifolds', 'Structural causal graphs', 'Active inference', 'Bioelectric attractors'],
    temporalScale: '100 ms to days',
    spatialScale: 'Circuits & morphogenetic fields',
  },
  {
    id: 3,
    name: 'Workspace and Memory Consolidation',
    shortName: 'L3 · Workspace & Memory',
    objective:
      'Investigate capacity-limited working memory, episodic binding, semantic memory abstraction, selective offline replay, and global broadcast.',
    keyProcesses: ['Global broadcast routing', 'Sharp-wave ripple replay', 'Systems consolidation'],
    temporalScale: '200 ms to years',
    spatialScale: 'Distributed cortico-hippocampal networks',
  },
  {
    id: 4,
    name: 'Metacognitive and Developmental Control',
    shortName: 'L4 · Metacognition',
    objective:
      'Investigate uncertainty monitoring, error detection, dual-channel risk assessment, developmental scaffold decay, and symbolic compression.',
    keyProcesses: ['Epistemic vs aleatoric risk', 'Core prior annealing', 'Iterated linguistic compression'],
    temporalScale: 'Seconds to lifespan',
    spatialScale: 'Prefrontal-cingulate & cultural loops',
  },
  {
    id: 5,
    name: 'Collective and Evolutionary Open-Endedness',
    shortName: 'L5 · Open-Endedness',
    objective:
      'Investigate distributed cognition, environmental memory traces, modular cooperation, niche construction, and embodied dynamical criticality.',
    keyProcesses: ['Stigmergic external memory', 'Coevolutionary niches', 'Edge-of-chaos adaptation'],
    temporalScale: 'Minutes to generations',
    spatialScale: 'Multi-agent ecosystems',
  },
];

export const FIFTEEN_MECHANISMS: MechanismRecord[] = [
  {
    id: 'mech-01',
    number: 1,
    name: 'Active dendritic compartmentalization',
    layerId: 1,
    disciplines: ['Neuroscience', 'Physics', 'Computer Science'],
    summary:
      'Cortical pyramidal neurons perform local nonlinear threshold operations inside distinct dendritic branches before integrating signals at the soma.',
    scientificFoundation:
      'Patch-clamp and two-photon calcium imaging studies show that apical and basal tufts generate regenerative NMDA, Na+, and Ca2+ spikes, allowing a single neuron to compute coincidence detection between bottom-up sensory streams and top-down contextual feedback.',
    mathematicalProperties:
      'Modeled as hierarchical two-layer (or tree-structured) sigma-pi subunits: y = g(Σ_k w_k f_k(Σ_j v_{kj} x_j)), increasing functional capacity beyond point-neuron linear-nonlinear perceptrons.',
    biologicalImplementation:
      'Voltage-gated ion channels along layer 5 pyramidal apical tufts decouple contextual burst firing from somatic tonic firing.',
    computationalInterpretation:
      'Sparse, context-gated sub-networks inside a single unit enabling conditional routing, multi-context interference suppression, and continual learning without rewriting all weights.',
    temporalScale: '1–50 ms (local spikes) / min (branch plasticity)',
    spatialScale: '10–500 μm dendritic arbor',
    supportingEvidence: [
      'Larkum et al. (1999) demonstrated back-propagating action potential-activated Ca2+ spike firing in layer 5 pyramidal neurons.',
      'Poirazi, Brannon & Mel (2003) showed CA1 pyramidal neuron firing fits a two-layer neural network abstraction better than a point neuron.',
      'Beniaguev, Segev & London (2021) required a 5–8 layer deep network to emulate the I/O behavior of a single detailed biophysical L5 pyramidal neuron.',
    ],
    contradictoryEvidence: [
      'In high-background-conductance in vivo regimes, some studies find somatic integration behaves closer to linear summation than isolated slice experiments suggest.',
      'Standard artificial dendritic modules often add latency and parameter overhead that underperform well-tuned transformers at fixed FLOPs.',
    ],
    potentialAiApplications: [
      'Context-gated continual learning modules that isolate task-specific branches',
      'Local credit-assignment approximations (burstprop / dendritic predictive coding)',
    ],
    primaryCitations: [
      'Larkum, M. E., Zhu, J. J., & Sakmann, B. (1999). Nature, 398, 338–341.',
      'Poirazi, P., Brannon, T., & Mel, B. W. (2003). Neuron, 37(6), 989–999.',
      'Beniaguev, D., Segev, I., & London, M. (2021). Neuron, 109(17), 2727–2739.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'Most hardware accelerators optimize dense matrix multiplication rather than fine-grained sparse tree-structured dendritic gating.',
  },
  {
    id: 'mech-02',
    number: 2,
    name: 'Astrocyte-inspired meta-plasticity',
    layerId: 1,
    disciplines: ['Neuroscience', 'Biology', 'Computer Science'],
    summary:
      'Astrocytes tile synaptic neighborhoods via tripartite synapses, modulating plasticity thresholds, metabolic supply, and homeostasis across slower timescales than neurons.',
    scientificFoundation:
      'Single cortical astrocytes ensheathe tens of thousands of synapses, regulating glutamate clearance, D-serine release, and calcium waves that adjust long-term potentiation/depression thresholds.',
    mathematicalProperties:
      'Multi-timescale coupled dynamical system where fast weights W update via ΔW = η(a) · φ(x, y) and slow glial state a(t) integrates local activity statistics with time constant τ_a ≫ τ_w.',
    biologicalImplementation:
      'Tripartite synapses combining presynaptic terminal, postsynaptic spine, and perisynaptic astrocytic processes responding via GPCR-mediated Ca2+ signaling.',
    computationalInterpretation:
      'Learned, locally scoped meta-learning rates and synaptic consolidation gates that protect stable subcircuits from catastrophic forgetting.',
    temporalScale: 'Seconds to hours',
    spatialScale: '50–100 μm astrocytic territory',
    supportingEvidence: [
      'Araque et al. (1999) formalized the tripartite synapse paradigm showing bidirectional astrocyte-neuron signaling.',
      'Kozachkov et al. (2023) mathematically related neuron-astrocyte interactions to associative memory and attention-like gain modulation.',
    ],
    contradictoryEvidence: [
      'The physiological necessity of gliotransmission versus pure metabolic/ionic buffering remains actively debated in neuroscience (Fiacco & McCarthy, 2018).',
      'Computational equivalents closely overlap with existing optimizers (Adam, EWC, synaptic intelligence) without necessarily outperforming them.',
    ],
    potentialAiApplications: [
      'Adaptive per-cluster learning rate controllers for online continual learning',
      'Homeostatic firing-rate and activation stability regulators',
    ],
    primaryCitations: [
      'Araque, A., et al. (1999). Trends in Neurosciences, 22(5), 208–215.',
      'Fiacco, T. A., & McCarthy, K. D. (2018). Journal of Neuroscience, 38(1), 3–14.',
      'Kozachkov, L., Kastanenka, K. V., & Krotov, D. (2023). PNAS, 120(23).',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'Low',
    limitations:
      'Analogy risks rebranding standard slow-timescale normalization or parameter-importance regularization unless unique spatial tiling advantages are proven.',
  },
  {
    id: 'mech-03',
    number: 3,
    name: 'Near-reversible stochastic thermodynamics',
    layerId: 1,
    disciplines: ['Physics', 'Information Theory', 'Chemistry'],
    summary:
      'Physical computation incurs minimum entropy production bounded by Landauer’s principle and finite-time stochastic thermodynamics; biological brains operate far closer to thermal efficiency limits than CMOS GPUs.',
    scientificFoundation:
      'Landauer (1961) established k_B T ln(2) minimum dissipation per logically irreversible bit erasure. Modern stochastic thermodynamics extends this to non-equilibrium steady states, fluctuation theorems, and thermodynamic uncertainty relations.',
    mathematicalProperties:
      'Entropy production σ = ΔS_sys + ΔS_env ≥ 0; mismatch cost quantifies extra dissipation when a physical system runs on an input distribution diverging from its optimal prior.',
    biologicalImplementation:
      'Ion-channel stochasticity, sparse coding (~1–5% active neurons), event-driven spike transmission, and analog molecular signaling (~20 W human brain budget).',
    computationalInterpretation:
      'Thermodynamic-inspired sampling architectures, sparse event-driven inference, and reversible residual blocks reducing memory-erasure overhead.',
    temporalScale: 'ns to ms (molecular/circuit dissipation)',
    spatialScale: 'nm to whole-system energy budget',
    supportingEvidence: [
      'Bérut et al. (2012) experimentally verified Landauer’s erasure bound in a colloidal particle trap.',
      'Wolpert (2019) formalized the stochastic thermodynamics of computational systems including circuits and Turing machines.',
    ],
    contradictoryEvidence: [
      'Biological neurons remain several orders of magnitude above the strict Landauer limit due to reliability, speed, and maintenance costs.',
      'Thermodynamic elegance alone does not resolve core algorithmic challenges such as causal abstraction or planning.',
    ],
    potentialAiApplications: [
      'Reversible neural network layers for memory-efficient continual adaptation',
      'Energy-budgeted inference routing and thermodynamic compute accounting',
    ],
    primaryCitations: [
      'Landauer, R. (1961). IBM Journal of Research and Development, 5(3), 183–191.',
      'Bérut, A., et al. (2012). Nature, 483, 187–189.',
      'Wolpert, D. H. (2019). Journal of Physics A: Mathematical and Theoretical, 52(19).',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Low',
    limitations:
      'On standard digital CMOS hardware, thermodynamic bounds are overshadowed by DRAM data-movement energy rather than bit erasure.',
  },
  {
    id: 'mech-04',
    number: 4,
    name: 'Toroidal manifolds and persistent homology',
    layerId: 2,
    disciplines: ['Neuroscience', 'Mathematics', 'Cognitive Science'],
    summary:
      'Neural population activity in entorhinal grid cells lies on a low-dimensional toroidal manifold identifiable via topological data analysis (persistent homology).',
    scientificFoundation:
      'High-density Neuropixels recordings in rodents reveal that population states of single grid cell modules trace a 2D torus across wakefulness and sleep, preserving relational geometry even without external landmarks.',
    mathematicalProperties:
      'Betti numbers β₀ = 1, β₁ = 2, β₂ = 1 extracted via Vietoris-Rips persistent cohomology on spike-train embeddings.',
    biologicalImplementation:
      'Recurrent continuous attractor networks in medial entorhinal cortex (MEC) coupled with velocity-integrating path signals.',
    computationalInterpretation:
      'Structured periodic latent spaces that support compositional generalization, path integration, and relational mapping of non-spatial conceptual spaces.',
    temporalScale: '100 ms to hours',
    spatialScale: 'Entorhinal module (~hundreds to thousands of neurons)',
    supportingEvidence: [
      'Gardner et al. (2022, Nature) demonstrated intrinsic toroidal topology in rat grid cell populations across behaviors and REM/SWS sleep.',
      'Constantinescu, O’Reilly & Behrens (2016) reported grid-like hexadirectional fMRI signals during abstract conceptual navigation in humans.',
    ],
    contradictoryEvidence: [
      'Distortions in irregular enclosures and landmark-heavy environments show grid manifolds are not purely rigid metric spaces.',
      'Whether non-spatial abstract concepts generally organize as toroidal attractors remains under-replicated outside low-dimensional 2D feature tasks.',
    ],
    potentialAiApplications: [
      'Geometric inductive biases for relational world models and spatial memory',
      'Topological representation diagnostics (detecting manifold collapse during continual learning)',
    ],
    primaryCitations: [
      'Gardner, R. J., et al. (2022). Nature, 602, 123–128.',
      'Constantinescu, A. O., O’Reilly, J. X., & Behrens, T. E. (2016). Science, 352(6292), 1464–1468.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'Hard-coding low-dimensional manifolds can impede high-dimensional unstructured language or visual tasks unless learned compositionally.',
  },
  {
    id: 'mech-05',
    number: 5,
    name: 'Structural causal world models and active intervention',
    layerId: 2,
    disciplines: ['Mathematics', 'Computer Science', 'Psychology', 'Philosophy'],
    summary:
      'Causal models represent directional mechanisms that remain invariant under distribution shift, enabling interventional prediction (do-calculus) and counterfactual reasoning.',
    scientificFoundation:
      'Pearl’s causal hierarchy distinguishes observation (association), intervention, and counterfactuals. Developmental psychology shows human infants and toddlers learn causal structures far faster when allowed to actively intervene.',
    mathematicalProperties:
      'Structural Causal Model M = ⟨U, V, F, P(U)⟩ where each variable V_i = f_i(PA_i, U_i), supporting graph surgery do(X = x).',
    biologicalImplementation:
      'Distributed prefrontal, hippocampal, and sensorimotor efference-copy circuits comparing expected outcomes of self-generated actions against passive observations.',
    computationalInterpretation:
      'Modular factorized transition models with sparse causal graphs discovered via targeted environment interventions rather than purely passive next-token/frame prediction.',
    temporalScale: 'Seconds to years',
    spatialScale: 'Cortico-striatal-hippocampal networks',
    supportingEvidence: [
      'Gopnik et al. (2004) showed preschool children infer causal Bayes net structures from interventional evidence.',
      'Schölkopf et al. (2021) synthesized causal representation learning principles for out-of-distribution generalization.',
    ],
    contradictoryEvidence: [
      'Causal structure discovery from high-dimensional raw pixels or noisy real-world streams is often unidentifiable without strong inductive assumptions.',
      'Purely correlational foundation models can exhibit surprising in-context causal approximation on familiar domains, narrowing the benchmark gap unless distribution shifts are severe.',
    ],
    potentialAiApplications: [
      'Out-of-distribution planning and counterfactual trajectory rollouts',
      'Automated experimental design selecting maximum-identifiability interventions',
    ],
    primaryCitations: [
      'Pearl, J. (2009). Causality: Models, Reasoning, and Inference (2nd ed.). Cambridge University Press.',
      'Gopnik, A., et al. (2004). Psychological Review, 111(1), 3–32.',
      'Schölkopf, B., et al. (2021). Proceedings of the IEEE, 109(5), 612–634.',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'High',
    limitations:
      'Learning latent causal variables end-to-end without ground-truth supervision remains an open problem at scale.',
  },
  {
    id: 'mech-06',
    number: 6,
    name: 'Active inference and epistemic foraging',
    layerId: 2,
    disciplines: ['Neuroscience', 'Physics', 'Information Theory', 'Robotics'],
    summary:
      'Agents select actions that minimize expected free energy, unifying goal-directed utility (pragmatic value) and uncertainty reduction (epistemic value / information gain).',
    scientificFoundation:
      'Under the Free Energy Principle, adaptive systems maintain bounded states by minimizing variational free energy—updating internal beliefs (perception) or sampling the world (action) to resolve model uncertainty.',
    mathematicalProperties:
      'G(π) = E_Q[ln Q(s|π) − ln P(s, o|π)] decomposes into epistemic value (expected mutual information between hidden states and future observations) plus pragmatic preference alignment.',
    biologicalImplementation:
      'Predictive processing hierarchies across cortex, basal ganglia policy selection, and saccadic eye movements targeting high-uncertainty visual regions.',
    computationalInterpretation:
      'Intrinsic-motivation exploration bonuses grounded in Bayesian information gain over world-model parameters and latent states.',
    temporalScale: '100 ms (saccades) to hours (exploration)',
    spatialScale: 'Whole-brain sensorimotor loops',
    supportingEvidence: [
      'Friston et al. (2015, 2017) formalized active inference and epistemic foraging for discrete-state POMDPs.',
      'Gottlieb & Oudeyer (2018) reviewed convergent behavioral and neural evidence for curiosity-driven information seeking.',
    ],
    contradictoryEvidence: [
      'Critics argue the overarching Free Energy Principle is too general or unfalsifiable unless restricted to concrete generative models (Colombo & Wright, 2021).',
      'Exact expected free energy computation scales poorly in continuous, high-dimensional action spaces.',
    ],
    potentialAiApplications: [
      'Autonomous experiment selection in sparse-reward or novel environments',
      'Principled balance between exploration (reducing epistemic error) and task execution',
    ],
    primaryCitations: [
      'Friston, K. (2010). Nature Reviews Neuroscience, 11(2), 127–138.',
      'Gottlieb, J., & Oudeyer, P.-Y. (2018). Nature Reviews Neuroscience, 19(12), 758–772.',
      'Colombo, M., & Wright, C. (2021). First principles in the life sciences: the free-energy principle, organicism, and mechanism. Synthese, 198(Suppl 14), 3463–3488.',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'Approximate information gain can suffer from the “noisy TV” trap if aleatoric noise is mistaken for reducible epistemic uncertainty.',
  },
  {
    id: 'mech-07',
    number: 7,
    name: 'Non-neural bioelectric attractors',
    layerId: 2,
    disciplines: ['Biology', 'Physics', 'Evolution'],
    summary:
      'Somatic cells use resting membrane voltage gradients coupled via gap junctions to store morphological setpoints and coordinate regenerative goal-directed repair without neurons.',
    scientificFoundation:
      'Experiments in planaria and Xenopus embryos show transient modulation of bioelectric ion channels can permanently reprogram anatomical target morphology (e.g., two-headed regeneration) without altering DNA.',
    mathematicalProperties:
      'Reaction-diffusion / coupled bistable network attractors where stable voltage patterns V*(x) act as low-dimensional error-minimizing setpoints.',
    biologicalImplementation:
      'Ion pumps/channels establishing V_mem gradients communicated across electrically coupled cellular collectives via gap junctions.',
    computationalInterpretation:
      'Self-repairing, decentralized goal-directed computation (e.g., Neural Cellular Automata) illustrating that multiscale competency predates nervous systems.',
    temporalScale: 'Minutes to days',
    spatialScale: 'Tissue and organism scale (mm to cm)',
    supportingEvidence: [
      'Durant et al. (2017) showed altered bioelectric states persistently override default regenerative polarity in planaria.',
      'Mordvintsev et al. (2020) demonstrated self-regenerating target patterns in artificial Neural Cellular Automata.',
    ],
    contradictoryEvidence: [
      'Extending developmental morphogenesis metaphors directly to cognitive intentionality or AGI reasoning is contested as an over-generalization.',
      'Many molecular biologists emphasize tight coupling with biochemical transcription factor gradients rather than purely bioelectric control.',
    ],
    potentialAiApplications: [
      'Fault-tolerant distributed neural substrates capable of self-recovery after pruning or node failure',
      'Hierarchical homeostatic setpoint controllers',
    ],
    primaryCitations: [
      'Levin, M. (2021). Cell, 184(8), 1971–1989.',
      'Durant, F., et al. (2017). Biophysical Journal, 112(10), 2231–2243.',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'Speculative',
    limitations:
      'Large conceptual gap between anatomical pattern homeostasis and abstract symbolic/causal reasoning.',
  },
  {
    id: 'mech-08',
    number: 8,
    name: 'Global Neuronal Workspace',
    layerId: 3,
    disciplines: ['Neuroscience', 'Cognitive Science', 'Psychology', 'Philosophy'],
    summary:
      'Specialized modular processors compete for access to a capacity-limited central workspace; selected representations undergo nonlinear ignition and broadcast across the brain.',
    scientificFoundation:
      'Neuroimaging and intracranial recordings show late (~300 ms) fronto-parietal ignition associated with reportable conscious access, contrasting with transient local sensory processing for masked stimuli.',
    mathematicalProperties:
      'Bottlenecked sparse attention routing where M parallel modules write to a low-bandwidth buffer z_t (dim ≪ Σ dim_m), then cross-attend back to z_t.',
    biologicalImplementation:
      'Long-range excitatory pyramidal neurons in layers 2/3 linking prefrontal, parietal, and temporal association cortices with recurrent amplification.',
    computationalInterpretation:
      'Shared low-bandwidth communication bottleneck that enforces representational alignment, compositional binding, and systematic generalization across specialist modules.',
    temporalScale: '200–600 ms per broadcast cycle',
    spatialScale: 'Whole-cortex fronto-parietal network',
    supportingEvidence: [
      'Dehaene & Changeux (2011) reviewed convergent EEG/MEG/fMRI signatures of global ignition during conscious perception.',
      'Goyal et al. (ICLR 2022) implemented shared global workspace bottlenecks improving out-of-distribution binding in modular neural networks.',
    ],
    contradictoryEvidence: [
      'Adversarial collaboration (Cogitate Consortium et al., 2025, Nature) challenged strict prefrontal offset ignition predictions, finding sustained posterior decoding and mixed synchronization signatures.',
      'Alternative theories (Integrated Information Theory, Recurrent Processing Theory) dispute the functional role of global broadcast.',
    ],
    potentialAiApplications: [
      'Multi-agent / multi-module coordination via strict bandwidth-limited working memory',
      'Selective attentional gating preventing spurious cross-module interference',
    ],
    primaryCitations: [
      'Baars, B. J. (1988). A Cognitive Theory of Consciousness. Cambridge University Press.',
      'Dehaene, S., & Changeux, J.-P. (2011). Neuron, 70(2), 200–227.',
      'Goyal, A., Didolkar, A., Lamb, A., et al. (2022). Coordination Among Neural Modules Through a Shared Global Workspace. ICLR 2022.',
      'Cogitate Consortium et al. (2025). Adversarial testing of global neuronal workspace and integrated information theories of consciousness. Nature, 642(8066), 133–142. doi:10.1038/s41586-025-08888-1.',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'High',
    limitations:
      'Care must be taken to separate computational workspace routing from claims about phenomenal consciousness.',
  },
  {
    id: 'mech-09',
    number: 9,
    name: 'Clustered hippocampal sharp-wave ripples',
    layerId: 3,
    disciplines: ['Neuroscience', 'Psychology', 'Computer Science'],
    summary:
      'During rest and slow-wave sleep, high-frequency hippocampal bursts replay compressed sequences of past or imagined trajectories, coordinating neocortical consolidation.',
    scientificFoundation:
      'Sharp-wave ripples (110–250 Hz) replay place-cell sequences up to 20x faster than waking behavior; disrupting ripples selectively impairs spatial memory consolidation and planning.',
    mathematicalProperties:
      'Prioritized stochastic replay sampling P(i) ∝ (|δ_i| + ε)^α · u_i^β combining reward/prediction error δ_i, novelty, and structural transfer gain u_i.',
    biologicalImplementation:
      'CA3 recurrent collateral bursts driving CA1 ripple oscillations phase-locked to neocortical sleep spindles and slow oscillations.',
    computationalInterpretation:
      'Complementary Learning Systems (fast episodic buffer + slow semantic network) using selective, prioritized generative/episodic replay to prevent catastrophic forgetting.',
    temporalScale: '50–150 ms bursts during offline cycles',
    spatialScale: 'Hippocampus (CA3–CA1) to neocortex',
    supportingEvidence: [
      'Buzsáki (2015) synthesized decades of evidence linking sharp-wave ripples to memory consolidation and prospective planning.',
      'Girardeau et al. (2009) showed selective electrical disruption of ripples during sleep impairs spatial learning in rats.',
      'Mattar & Daw (2018) derived an optimal replay prioritization model balancing gain (policy improvement) and need (state occupancy).',
    ],
    contradictoryEvidence: [
      'Not all replay reflects exact prior experience; preplay and generative drift complicate literal experience-buffer analogies.',
      'In deep RL, naive prioritized replay can overfit noisy high-TD-error outliers or amplify distribution bias without importance-sampling corrections.',
    ],
    potentialAiApplications: [
      'Adaptive offline consolidation scheduling for continual-learning agents',
      'Selective episodic-to-semantic distillation balancing recency, novelty, and error',
    ],
    primaryCitations: [
      'Buzsáki, G. (2015). Hippocampus, 25(10), 1073–1188.',
      'Girardeau, G., et al. (2009). Nature Neuroscience, 12, 1222–1223.',
      'Mattar, M. G., & Daw, N. D. (2018). Nature Neuroscience, 21, 1609–1617.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'High',
    limitations:
      'Storing raw high-dimensional episodes indefinitely is intractable; effective compression without semantic drift remains critical.',
  },
  {
    id: 'mech-10',
    number: 10,
    name: 'Dual-channel risk control',
    layerId: 4,
    disciplines: ['Neuroscience', 'Psychology', 'Mathematics', 'Computer Science'],
    summary:
      'Biological decision systems decouple expected reward from variance/uncertainty and separate controllable epistemic uncertainty from irreducible aleatoric risk.',
    scientificFoundation:
      'Distinct neuromodulatory and cortical pathways (e.g., norepinephrine/locus coeruleus for unexpected uncertainty, acetylcholine for expected uncertainty, anterior insula/dACC for risk and conflict) regulate exploration, caution, and abstention.',
    mathematicalProperties:
      'Constrained risk-sensitive objective: max_π E[R(π)] − λ_a · CVaR_α(aleatoric) + λ_e · I(θ; y|π) subject to safety constraint P(violation) ≤ δ.',
    biologicalImplementation:
      'Parallel fronto-insular, dorsal anterior cingulate, and basal ganglia Go/No-Go pathways modulated by dopaminergic and noradrenergic signals.',
    computationalInterpretation:
      'Metacognitive governor tracking calibrated verification separately from heuristic confidence, capable of abstaining when evidence is insufficient.',
    temporalScale: '100 ms to minutes',
    spatialScale: 'Prefrontal-insular-brainstem neuromodulatory circuits',
    supportingEvidence: [
      'Yu & Dayan (2005) modeled acetylcholine and norepinephrine as signals of expected versus unexpected uncertainty.',
      'Fleming & Dolan (2012) mapped neural substrates of metacognitive confidence monitoring in human anterior prefrontal cortex.',
    ],
    contradictoryEvidence: [
      'Neural neuromodulators serve pleiotropic arousal and attention roles beyond clean Bayesian uncertainty separation.',
      'LLM verbalized confidence scores are frequently miscalibrated relative to empirical correctness without external verification.',
    ],
    potentialAiApplications: [
      'Calibrated selective prediction and abstention controllers',
      'Adaptive compute allocation directing deeper search only to high-uncertainty queries',
    ],
    primaryCitations: [
      'Yu, A. J., & Dayan, P. (2005). Neuron, 46(4), 681–692.',
      'Fleming, S. M., & Dolan, R. J. (2012). Philosophical Transactions of the Royal Society B, 367, 1338–1349.',
    ],
    biologicalConfidence: 'Moderate',
    aiApplicabilityConfidence: 'High',
    limitations:
      'Requires genuine out-of-sample calibration; unverified self-confidence estimates create circular overconfidence.',
  },
  {
    id: 'mech-11',
    number: 11,
    name: 'Developmental core priors and scaffold decay',
    layerId: 4,
    disciplines: ['Psychology', 'Cognitive Science', 'Evolution', 'Robotics'],
    summary:
      'Biological learners begin with innate perceptual/relational biases and high plasticity constraints (scaffolds) that gradually relax or prune as competence matures.',
    scientificFoundation:
      'Developmental studies reveal early core knowledge systems (object permanence, intuitive physics, basic numerosity, agent goals) alongside critical periods where sensory acuity and working-memory span start narrow and expand.',
    mathematicalProperties:
      'Annealed structural prior p_t(θ) ∝ p_0(θ)^{γ(t)} with decay schedule γ(t) → 0 as effective sample size N_eff grows, balancing bias early and flexibility late.',
    biologicalImplementation:
      'Progressive myelination, synaptic overproduction followed by activity-dependent pruning, and perineuronal net maturation closing critical periods.',
    computationalInterpretation:
      'Curriculum constraints and inductive bias annealing: start with low-bandwidth bottlenecked inputs or strong structural priors, then release constraints to avoid ceiling effects.',
    temporalScale: 'Weeks to decades (developmental trajectory)',
    spatialScale: 'Whole-brain circuit maturation',
    supportingEvidence: [
      'Spelke & Kinzler (2007) synthesized evidence for core knowledge systems in human infancy.',
      'Elman (1993) showed “starting small” with restricted working memory improved recurrent network grammar acquisition.',
    ],
    contradictoryEvidence: [
      'Large-scale pretraining without explicit core-object modules shows weak inductive biases can sometimes surpass strong hand-crafted priors given massive data.',
      'The exact innate-versus-learned boundary in infant core physics remains debated.',
    ],
    potentialAiApplications: [
      'Sample-efficient robotics and low-data scientific learning',
      'Adaptive architectural pruning and soft prior annealing schedules',
    ],
    primaryCitations: [
      'Spelke, E. S., & Kinzler, K. D. (2007). Developmental Science, 10(1), 89–96.',
      'Elman, J. L. (1993). Cognition, 48(1), 71–99.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'Poorly designed static priors bottleneck asymptotic performance if scaffold decay fails to trigger.',
  },
  {
    id: 'mech-12',
    number: 12,
    name: 'Iterated learning and linguistic compression',
    layerId: 4,
    disciplines: ['Linguistics', 'Anthropology', 'Cognitive Science', 'Information Theory'],
    summary:
      'Transmitting knowledge across successive generations through a finite communication bottleneck drives systems toward compositional, compressible, and generalizable representations.',
    scientificFoundation:
      'Iterated learning experiments show initially random mappings between meanings and signals evolve into structured, compositional mini-languages when passed through human learners under expressivity pressure.',
    mathematicalProperties:
      'Minimum Description Length / Rate-Distortion tradeoff: min I(M; S) + β · E[d(M, M̂(S))], where transmission bottlenecks favor low-Kolmogorov-complexity compositional rules.',
    biologicalImplementation:
      'Cultural transmission across human parent-child and peer communities coupled with vocal-auditory/symbolic working-memory limits.',
    computationalInterpretation:
      'Multi-generation model distillation through discrete symbolic bottlenecks (e.g., libraries, formal conjectures, structured reports) to prevent drift and discover reusable abstractions.',
    temporalScale: 'Generations / training epochs',
    spatialScale: 'Inter-agent cultural transmission chains',
    supportingEvidence: [
      'Kirby, Cornish & Smith (2008, PNAS) experimentally demonstrated emergent compositionality in human iterated learning chains.',
      'Ren et al. (2020) showed neural iterated learning promotes compositional emergent language in Lewis signaling games.',
    ],
    contradictoryEvidence: [
      'Without explicit expressivity or grounded communicative pressure, iterated learning collapses into degenerate, ambiguous signals (model collapse).',
      'Shumailov et al. (2024) demonstrated degenerative model collapse when LLMs recursively train on uncurated synthetic outputs.',
    ],
    potentialAiApplications: [
      'Structured library learning and program abstraction (Wake-Sleep / DreamCoder style)',
      'Disciplined semantic memory consolidation with external grounding checks',
    ],
    primaryCitations: [
      'Kirby, S., Cornish, H., & Smith, K. (2008). PNAS, 105(31), 10681–10686.',
      'Shumailov, I., et al. (2024). Nature, 631, 755–759.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'Must be paired with empirical verification or grounded task feedback to avoid recursive hallucination collapse.',
  },
  {
    id: 'mech-13',
    number: 13,
    name: 'Stigmergy and emergent collective memory',
    layerId: 5,
    disciplines: ['Ecology', 'Biology', 'Anthropology', 'Computer Science'],
    summary:
      'Agents coordinate indirectly by leaving persistent, modifiable traces in a shared environment, creating externalized collective memory that scales beyond any single agent.',
    scientificFoundation:
      'Observed in termite mound construction, ant pheromone trails, and human scientific literature/code repositories: local modifications guide subsequent actions without centralized control.',
    mathematicalProperties:
      'Decentralized state field Φ(x, t) updated via ∂Φ/∂t = −λΦ + Σ_k deposit_k(x, t) + D∇²Φ, where agent policy π_k depends on local ∂Φ/∂x.',
    biologicalImplementation:
      'Chemical pheromones with controlled evaporation rates, structural architecture cues, and human external symbolic artifacts (archives, citations, labs).',
    computationalInterpretation:
      'Shared structured knowledge graphs and versioned persistent research memory with provenance decay and evidence reinforcement across modular agents.',
    temporalScale: 'Minutes to centuries (archival memory)',
    spatialScale: 'Multi-agent shared environment',
    supportingEvidence: [
      'Theraulaz & Bonabeau (1999) formalized qualitative and quantitative stigmergy in social insects.',
      'Clark & Chalmers (1998) articulated the Extended Mind hypothesis connecting cognition to reliable external artifacts.',
    ],
    contradictoryEvidence: [
      'Positive feedback loops in stigmergic traces can trap collectives in suboptimal local optima (e.g., ant mills or citation cascades).',
      'Requires active decay, contradiction tracking, and pruning to avoid stale-trace pollution.',
    ],
    potentialAiApplications: [
      'Persistent shared research repositories with provenance and decay weights',
      'Asynchronous multi-agent scientific discovery pipelines',
    ],
    primaryCitations: [
      'Theraulaz, G., & Bonabeau, E. (1999). Artificial Life, 5(2), 97–116.',
      'Clark, A., & Chalmers, D. (1998). Analysis, 58(1), 7–19.',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'High',
    limitations:
      'Unverified agent deposits rapidly degrade shared memory quality without strict write-gates.',
  },
  {
    id: 'mech-14',
    number: 14,
    name: 'Niche construction and open-ended evolution',
    layerId: 5,
    disciplines: ['Evolution', 'Ecology', 'Anthropology', 'Computer Science'],
    summary:
      'Organisms actively reshape their selective environments, generating coupled agent-environment coevolution that sustains continual novelty and complexity growth.',
    scientificFoundation:
      'Niche construction theory (Odling-Smee et al.) shows organisms are not merely passive targets of fixed fitness landscapes; beavers, plants, and human societies alter future selection pressures.',
    mathematicalProperties:
      'Coupled dynamical landscape (θ_{t+1}, E_{t+1}) = F(θ_t, E_t) supporting minimal criterion / novelty-preserving coevolution (e.g., POET paired agent-environment generation).',
    biologicalImplementation:
      'Ecological engineering, tool manufacture, and cumulative cultural institutions.',
    computationalInterpretation:
      'Unsupervised environment design (UED) and automated curriculum generators that propose maximally learnable challenges at the frontier of current agent capability.',
    temporalScale: 'Generations / macro-evolutionary cycles',
    spatialScale: 'Population-ecosystem scale',
    supportingEvidence: [
      'Odling-Smee, Laland & Feldman (2003) compiled extensive empirical cases of ecological inheritance across taxa.',
      'Wang et al. (2019, POET) demonstrated paired environment-agent coevolution solving obstacle courses unreachable by direct optimization.',
    ],
    contradictoryEvidence: [
      'Open-ended artificial systems often drift into trivial, ungrounded complexity unrelated to human-useful scientific or real-world goals.',
      'Distinguishing genuine open-endedness from bounded novelty in finite compute environments remains theoretically contested.',
    ],
    potentialAiApplications: [
      'Automated benchmark and adversarial test-case generation for continual evaluation',
      'Self-directed problem-finding research agents bounded by human-verified criteria',
    ],
    primaryCitations: [
      'Odling-Smee, F. J., Laland, K. N., & Feldman, M. W. (2003). Niche Construction. Princeton University Press.',
      'Wang, R., et al. (2019). GECCO (POET: Paired Open-Ended Trailblazer).',
    ],
    biologicalConfidence: 'High',
    aiApplicabilityConfidence: 'Moderate',
    limitations:
      'High compute cost and alignment risk if task generation drifts away from falsifiable, externally grounded metrics.',
  },
  {
    id: 'mech-15',
    number: 15,
    name: 'Embodied criticality',
    layerId: 5,
    disciplines: ['Physics', 'Neuroscience', 'Robotics'],
    summary:
      'Coupled brain-body-environment systems often operate near a phase transition between ordered stability and chaotic instability, optimizing dynamic range, sensitivity, and information transmission.',
    scientificFoundation:
      'Cortical slice and in vivo recordings exhibit scale-free neuronal avalanches with branching ratios near σ ≈ 1, thought to balance signal propagation against runaway excitation.',
    mathematicalProperties:
      'Branching parameter σ = E[descendants per spike] ≈ 1; power-law avalanche size distribution P(s) ∝ s^{-3/2} near mean-field directed percolation criticality.',
    biologicalImplementation:
      'Homeostatic excitatory/inhibitory (E/I) balance regulated across cortical microcircuits and modulated by sensory-motor feedback loops.',
    computationalInterpretation:
      'Edge-of-chaos initialization and adaptive E/I gain control keeping recurrent dynamics expressive across long temporal horizons without vanishing or exploding gradients.',
    temporalScale: 'ms to minutes (avalanche cascades)',
    spatialScale: 'Local microcircuits to whole-body dynamics',
    supportingEvidence: [
      'Beggs & Plenz (2003) observed power-law neuronal avalanche distributions in cultured and acute cortical slices.',
      'Shew et al. (2009) showed dynamic range maximizes near critical E/I balance in cortical networks.',
    ],
    contradictoryEvidence: [
      'Apparent power laws can arise from subsampling artifacts, correlated external inputs, or neutral dynamics rather than true thermodynamic criticality (Touboul & Destexhe, 2017).',
      'Some in vivo waking states operate in a slightly subcritical “reverberating” regime for safety against epileptic runaway (Wilting & Priesemann, 2019).',
    ],
    potentialAiApplications: [
      'Adaptive recurrent stability tuning for long-horizon continuous control',
      'Embodied reservoir / state-space model gain diagnostics',
    ],
    primaryCitations: [
      'Beggs, J. M., & Plenz, D. (2003). Journal of Neuroscience, 23(35), 11167–11177.',
      'Touboul, J., & Destexhe, A. (2017). Physical Review E, 95(1), 012413.',
      'Wilting, J., & Priesemann, V. (2019). Current Opinion in Neurobiology, 58, 105–111.',
    ],
    biologicalConfidence: 'Low',
    aiApplicabilityConfidence: 'Speculative',
    limitations:
      'Near-critical dynamics are sensitive to subsampling measurement artifacts and may be outperformed by slightly subcritical, better-controlled regimes.',
  },
];

export const ARCHITECTURE_PRESETS: ArchitecturePreset[] = [
  {
    id: 'preset-integrated-crl',
    name: 'Integrated CRL Continual Core (Demo)',
    description:
      'Combines hippocampal prioritized replay, structural causal world models, active epistemic exploration, global workspace routing, and dual-channel metacognitive control.',
    includedMechanismIds: ['mech-01', 'mech-04', 'mech-05', 'mech-06', 'mech-08', 'mech-09', 'mech-10', 'mech-13'],
    missingCapabilities: [
      'Thermodynamic reversibility (not required for initial software benchmarks)',
      'Autonomous niche construction (deferred until falsification gates are verified)',
      'Developmental core prior annealing (scheduled for Phase 4 ablations)',
    ],
    estimatedComplexity: 'High',
  },
  {
    id: 'preset-minimal-cls',
    name: 'Minimal Continual Replay Baseline',
    description:
      'Two-component baseline pairing prioritized episodic replay with a standard predictive model to isolate causal and metacognitive gains during ablations.',
    includedMechanismIds: ['mech-09', 'mech-08'],
    missingCapabilities: [
      'Causal intervention modeling (vulnerable to spurious correlations)',
      'Epistemic foraging (relies on random epsilon-greedy exploration)',
      'Dual-channel risk control (no abstention under distribution shift)',
    ],
    estimatedComplexity: 'Low',
  },
  {
    id: 'preset-causal-explorer',
    name: 'Causal Active-Inference Agent',
    description:
      'Focuses on out-of-distribution generalization via structural causal models, expected information gain, and risk-sensitive abstention without external stigmergic memory.',
    includedMechanismIds: ['mech-05', 'mech-06', 'mech-10', 'mech-11'],
    missingCapabilities: [
      'Offline sharp-wave ripple consolidation (higher catastrophic forgetting risk)',
      'Cross-agent stigmergic external archive',
    ],
    estimatedComplexity: 'Moderate',
  },
];
