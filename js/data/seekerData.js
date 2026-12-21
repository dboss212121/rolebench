/**
 * Job Seeker Dimensions, 12 Career Profiles, Work Archetypes,
 * and balanced Sample Completed Profile showcasing all 3 career buckets.
 */

export const DIMENSIONS = [
  {
    id: 'analytical',
    label: 'Analytical & Systems',
    shortLabel: 'Analytical',
    description: 'Structuring messy numbers, spotting patterns, building reliable models.',
  },
  {
    id: 'creative',
    label: 'Creative & Design',
    shortLabel: 'Creative',
    description: 'Crafting clear language, framing fresh ideas, simplifying complexity.',
  },
  {
    id: 'people',
    label: 'People & Stakeholder',
    shortLabel: 'People',
    description: 'De-escalating tension, writing with empathy, aligning diverse teams.',
  },
  {
    id: 'execution',
    label: 'Execution & Ops',
    shortLabel: 'Execution',
    description: 'Routing priorities under pressure, holding SLAs, turning chaos into flow.',
  },
  {
    id: 'investigation',
    label: 'Investigation & Risk',
    shortLabel: 'Investigation',
    description: 'Tracing root causes, verifying logic, catching subtle anomalies.',
  },
  {
    id: 'strategy',
    label: 'Strategy & Tradeoffs',
    shortLabel: 'Strategy',
    description: 'Deduction under uncertainty, weighing opportunity costs, shaping direction.',
  },
];

export const WORK_ARCHETYPES = [
  {
    id: 'systems-detective',
    title: 'The Systems Detective',
    tagline: 'You come alive tracing hidden patterns, verifying root causes, and turning noisy failures into clean order.',
    pair: ['investigation', 'analytical'],
  },
  {
    id: 'calm-operator',
    title: 'The Calm Operator',
    tagline: 'Pressure sharpens your focus — you sequence moving parts cleanly and keep people anchored when stakes spike.',
    pair: ['execution', 'people'],
  },
  {
    id: 'narrative-builder',
    title: 'The Narrative Builder',
    tagline: 'You cut through jargon and shape abstract ideas into compelling concepts people immediately grasp.',
    pair: ['creative', 'people'],
  },
  {
    id: 'quant-strategist',
    title: 'The Quantitative Strategist',
    tagline: 'You pair crisp numerical intuition with disciplined tradeoff thinking to pick high-leverage bets.',
    pair: ['analytical', 'strategy'],
  },
  {
    id: 'precision-architect',
    title: 'The Precision Architect',
    tagline: 'You thrive connecting rigorous logic with tight execution to build systems that rarely break.',
    pair: ['execution', 'investigation'],
  },
  {
    id: 'product-alchemist',
    title: 'The Product Alchemist',
    tagline: 'You balance creative taste with strategic judgment to decide what deserves building next.',
    pair: ['creative', 'strategy'],
  },
];

export const CAREER_PROFILES = [
  {
    id: 'product-manager',
    title: 'Product Manager',
    track: 'Product & Strategy',
    summary: 'Aligns user pain, business tradeoffs, and cross-functional execution to ship high-leverage features.',
    weights: { strategy: 0.30, people: 0.22, creative: 0.18, analytical: 0.15, execution: 0.15 },
    tips: {
      strategy: 'Write 1-page product specs with explicit non-goals and opportunity costs.',
      analytical: 'Instrument one funnel metric end-to-end and run a weekly cohort check.',
      people: 'Shadow customer calls and synthesize friction themes without leading questions.',
      creative: 'Run low-fi wireframe critiques focused on removing half the controls.',
      execution: 'Define crisp acceptance criteria and milestone checkpoints before kickoff.',
    },
  },
  {
    id: 'solutions-engineer',
    title: 'Solutions Engineer',
    track: 'Technical GTM',
    summary: 'Translates technical architectures into clear customer wins across live demos and integrations.',
    weights: { investigation: 0.25, people: 0.25, analytical: 0.20, creative: 0.15, strategy: 0.15 },
    tips: {
      investigation: 'Build a reusable API debugging sandbox and walk through real traces.',
      people: 'Practice pitching technical tradeoffs in plain language to buyers.',
      analytical: 'Quantify ROI models and latency benchmarks during solution design.',
    },
  },
  {
    id: 'data-analytics-engineer',
    title: 'Data & Analytics Engineer',
    track: 'Data & Systems',
    summary: 'Builds trustworthy metrics, diagnoses funnel anomalies, and equips teams with clean evidence.',
    weights: { analytical: 0.38, investigation: 0.27, execution: 0.18, strategy: 0.17 },
    tips: {
      analytical: 'Deepen SQL window functions, cohort modeling, and data quality checks.',
      investigation: 'Practice reconciling conflicting dashboard totals back to source tables.',
      execution: 'Add automated freshness alerts and crisp metric docs.',
    },
  },
  {
    id: 'escalation-support-lead',
    title: 'Escalation & Support Lead',
    track: 'Customer Operations',
    summary: 'Runs calm, high-precision incident triage, protects SLAs, and turns chaos into repeatable runbooks.',
    weights: { investigation: 0.28, execution: 0.28, people: 0.26, analytical: 0.18 },
    tips: {
      execution: 'Prioritize by impact × urgency rather than whoever pings loudest.',
      people: 'Use concise blame-free status updates with firm next-update timestamps.',
      investigation: 'Always inspect KB runbooks and logs before modifying account state.',
    },
  },
  {
    id: 'operations-manager',
    title: 'Operations Manager',
    track: 'Business Operations',
    summary: 'Designs reliable processes, clears cross-team bottlenecks, and keeps execution metrics green.',
    weights: { execution: 0.36, strategy: 0.24, analytical: 0.22, people: 0.18 },
    tips: {
      execution: 'Turn recurring escalations into SOP checklists with clear thresholds.',
      strategy: 'Track capacity vs. demand monthly to prevent chronic firefighting.',
    },
  },
  {
    id: 'ux-product-designer',
    title: 'Product / UX Designer',
    track: 'Design & Experience',
    summary: 'Turns ambiguous user workflows into clear, intuitive interfaces validated through research.',
    weights: { creative: 0.38, people: 0.24, strategy: 0.18, analytical: 0.20 },
    tips: {
      creative: 'Audit dense flows and practice progressive-disclosure redesigns.',
      people: 'Pair usability tests with clear problem framing and rapid iteration.',
      analytical: 'Back design changes with completion-rate drop-off evidence.',
    },
  },
  {
    id: 'customer-success-manager',
    title: 'Customer Success Manager',
    track: 'Customer & Revenue',
    summary: 'Drives customer adoption, manages renewals calmly, and aligns accounts with measurable value.',
    weights: { people: 0.38, strategy: 0.24, execution: 0.20, creative: 0.18 },
    tips: {
      people: 'Practice executive renewal narratives centered on business outcomes.',
      creative: 'Distill product value into crisp 1-slide quarterly wins.',
      execution: 'Build 90-day renewal readiness checklists for every key account.',
    },
  },
  {
    id: 'systems-engineer',
    title: 'Systems / Backend Engineer',
    track: 'Engineering',
    summary: 'Builds resilient backend services, isolates subtle failure modes, and manages rollout risk.',
    weights: { analytical: 0.32, investigation: 0.32, execution: 0.22, strategy: 0.14 },
    tips: {
      investigation: 'Practice root-cause analysis from distributed logs and feature flags.',
      execution: 'Design zero-downtime migrations with explicit rollback plans.',
    },
  },
  {
    id: 'security-risk-analyst',
    title: 'Security & Risk Analyst',
    track: 'Trust & Compliance',
    summary: 'Audits access policies, investigates fraud signals, and enforces safe operational guardrails.',
    weights: { investigation: 0.38, execution: 0.26, analytical: 0.22, strategy: 0.14 },
    tips: {
      investigation: 'Study least-privilege RBAC conflicts and incident triage playbooks.',
      execution: 'Document escalation thresholds clearly so teams never bypass approvals.',
    },
  },
  {
    id: 'revops-strategist',
    title: 'Revenue Operations Strategist',
    track: 'Business Operations',
    summary: 'Connects CRM workflows, pricing tiers, and forecast accuracy so GTM teams scale cleanly.',
    weights: { analytical: 0.32, strategy: 0.30, execution: 0.22, people: 0.16 },
    tips: {
      strategy: 'Model discount/tier guardrails and quantify downstream renewal impact.',
      analytical: 'Validate data sync pipelines across CRM, source ledgers, and board reporting.',
    },
  },
  {
    id: 'technical-writer',
    title: 'Knowledge & Technical Writer',
    track: 'Content & Enablement',
    summary: 'Distills complex SOPs, runbooks, and APIs into crisp documentation that speeds whole teams up.',
    weights: { creative: 0.32, investigation: 0.22, execution: 0.22, people: 0.24 },
    tips: {
      creative: 'Rewrite dense policies with decision tables and bold thresholds.',
      people: 'Interview frontline operators to capture real edge cases.',
    },
  },
  {
    id: 'program-manager',
    title: 'Delivery Program Manager',
    track: 'Delivery & PMO',
    summary: 'Orchestrates multi-team dependencies, mitigates delivery risk, and keeps leadership aligned.',
    weights: { execution: 0.34, people: 0.28, strategy: 0.24, analytical: 0.14 },
    tips: {
      execution: 'Visualize critical-path dependencies early and publish crisp status updates.',
      people: 'Facilitate tradeoff decisions across engineering, product, and ops.',
    },
  },
];

/**
 * Balanced sample completed 6-game profile that cleanly populates all three
 * recommendation buckets: Enjoy & Excel, Could Develop Into, and Capable But Draining.
 */
export const SAMPLE_SEEKER_ANSWERS = {
  games: {
    lexilink: {
      played: true,
      score: null,
      enjoy: 5,
      detail: {
        groups: [
          { words: ['STORY', 'CRAFT', 'EMPATHY', 'TRUST'], lens: 'design' },
          { words: ['ROOT CAUSE', 'SIGNAL', 'SYSTEM', 'PLAYBOOK'], lens: 'fix' },
          { words: ['LEVERAGE', 'TRADE-OFF', 'MODEL', 'MOMENTUM'], lens: 'lead' },
        ],
      },
    },
    studiodesk: {
      played: true,
      score: null,
      enjoy: 5,
      detail: {
        blocks: ['prototype', 'prototype', 'customer_calls', 'forensics', 'playbooks', 'forensics', 'coaching', 'customer_calls'],
      },
    },
    projectpitch: {
      played: true,
      score: null,
      enjoy: 5,
      detail: {
        picks: {
          pp1: ['s1_ux', 's1_risk'],
          pp2: ['s2_trace', 's2_ux'],
          pp3: ['s3_proto', 's3_audit'],
        },
      },
    },
    sparkdeck: {
      played: true,
      score: null,
      enjoy: 5,
      detail: {
        ratings: {
          sd1: 'drain',
          sd2: 'energize',
          sd3: 'energize',
          sd4: 'neutral',
          sd5: 'energize',
          sd6: 'drain',
          sd7: 'drain',
          sd8: 'energize',
          sd9: 'energize',
          sd10: 'neutral',
          sd11: 'energize',
          sd12: 'drain',
        },
      },
    },
    numgrid: {
      played: true,
      score: 92,
      enjoy: 1,
      detail: {
        targetsSolved: 2,
        seqSolved: 3,
        mistakeLog: [{ stage: 'Estimate 1', detail: 'Dialed $21,000 vs exact $24,000 (within 13%)' }],
      },
    },
    circuitroute: {
      played: true,
      score: 94,
      enjoy: 5,
      detail: {
        solvedLevels: 2,
        moves: 16,
        mistakeLog: [{ stage: 'Level 1', detail: 'Extra tile rotation check before energizing relay' }],
      },
    },
    signalmatch: {
      played: true,
      score: 88,
      enjoy: 5,
      detail: {
        matrices: 3,
        memory: 2,
        mistakeLog: [{ stage: 'Memory Round 3', detail: 'Matched 5/6 flashing tiles' }],
      },
    },
    cipherdesk: {
      played: true,
      score: 34,
      enjoy: 5,
      detail: {
        solved: false,
        tries: 6,
        word: 'CRAFT',
        mistakeLog: [
          { stage: 'Try 1', detail: 'Guessed "SCALE" (1 present)' },
          { stage: 'Try 6', detail: 'Missed exact word "CRAFT" on final attempt' },
        ],
      },
    },
    triagerush: {
      played: true,
      score: 50,
      enjoy: 2,
      detail: {
        correct: 5,
        total: 10,
        mistakeLog: [
          { stage: 'Card 4', detail: 'VP Sales Q3 chart — picked Firefight instead of Queue Next' },
          { stage: 'Card 8', detail: 'Duplicate 240-unit quota — picked Queue Next instead of Delegate' },
        ],
      },
    },
  },
  vibes: {
    collab: 'live',
    structure: 'blank',
    horizon: 'sprint',
    lens: 'shape',
  },
};
