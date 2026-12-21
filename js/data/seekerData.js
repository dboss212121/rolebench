/**
 * Job Seeker Discovery Lab Dataset
 * 6 Core Dimensions, Module A (Work Energy), Module B (5 Interactive Puzzles),
 * Module C (5 Workplace Scenarios), Module D (60s Triage & Micro-Write),
 * 12 Career Profiles, and a Sample Completed Profile.
 */

export const DIMENSIONS = [
  {
    id: 'analytical',
    label: 'Analytical & Systems',
    shortLabel: 'Analytical',
    description: 'Structuring messy data, spotting patterns, building reliable logic and metrics.',
  },
  {
    id: 'creative',
    label: 'Creative & Design',
    shortLabel: 'Creative',
    description: 'Crafting compelling experiences, framing novel concepts, and simplifying complexity.',
  },
  {
    id: 'people',
    label: 'People & Stakeholder',
    shortLabel: 'People',
    description: 'De-escalating tension, coaching teammates, communicating clearly across roles.',
  },
  {
    id: 'execution',
    label: 'Execution & Ops',
    shortLabel: 'Execution',
    description: 'Sequencing priorities, holding SLAs, turning ambiguity into repeatable playbooks.',
  },
  {
    id: 'investigation',
    label: 'Investigation & Risk',
    shortLabel: 'Investigation',
    description: 'Tracing root causes across logs, verifying policies, catching subtle edge cases.',
  },
  {
    id: 'strategy',
    label: 'Strategy & Tradeoffs',
    shortLabel: 'Strategy',
    description: 'Allocating scarce resources, weighing second-order effects, shaping direction.',
  },
];

export const ENERGY_ITEMS = [
  {
    id: 'e1',
    prompt: 'On a quiet Tuesday morning with two open hours, which task pulls you in?',
    a: {
      title: 'Clean up a noisy conversion funnel and uncover why signups dipped',
      sub: 'Spreadsheets, cohorts, and clear causal stories',
      dims: { analytical: 100, investigation: 75 },
    },
    b: {
      title: 'Sketch three ways to simplify a confusing onboarding flow',
      sub: 'User empathy, wireframes, and narrative clarity',
      dims: { creative: 100, people: 65 },
    },
  },
  {
    id: 'e2',
    prompt: 'A team project is slipping two days before launch. Where do you jump first?',
    a: {
      title: 'Build a tight checklist, assign owners, and lock a release sequence',
      sub: 'Cut scope cleanly and track every blocker to done',
      dims: { execution: 100, strategy: 55 },
    },
    b: {
      title: 'Hop on a quick call with anxious stakeholders to realign expectations',
      sub: 'Lower tension and protect team focus',
      dims: { people: 100, strategy: 60 },
    },
  },
  {
    id: 'e3',
    prompt: 'Which kind of mystery feels most satisfying to crack?',
    a: {
      title: 'Tracing why 1 out of 400 enterprise invoices fails inside system logs',
      sub: 'Reproduce the edge case and prove the root cause',
      dims: { investigation: 100, analytical: 70 },
    },
    b: {
      title: 'Figuring out which two customer segments deserve next quarter’s budget',
      sub: 'Weigh opportunity cost and market positioning',
      dims: { strategy: 100, analytical: 60 },
    },
  },
  {
    id: 'e4',
    prompt: 'When learning a new tool or product, how do you naturally explore it?',
    a: {
      title: 'Rewrite the messy help guide so newcomers grasp it in two minutes',
      sub: 'Information hierarchy, tone, and clarity',
      dims: { creative: 95, people: 60 },
    },
    b: {
      title: 'Audit permission settings and test what breaks at the boundaries',
      sub: 'Edge cases, failure modes, and guardrails',
      dims: { investigation: 95, execution: 55 },
    },
  },
  {
    id: 'e5',
    prompt: 'You get praised at the end of a tough quarter. Which compliment hits hardest?',
    a: {
      title: '“Nothing dropped through the cracks — our SLA hit 99.6%.”',
      sub: 'Operational precision and reliability',
      dims: { execution: 100, analytical: 55 },
    },
    b: {
      title: '“You turned an angry executive renewal into our biggest expansion.”',
      sub: 'Trust, composure, and influence',
      dims: { people: 100, creative: 45 },
    },
  },
  {
    id: 'e6',
    prompt: 'Which recurring meeting would you gladly keep on your calendar?',
    a: {
      title: 'Quarterly roadmap tradeoff review debating build vs. buy vs. defer',
      sub: 'Prioritization frameworks and leverage',
      dims: { strategy: 100, execution: 65 },
    },
    b: {
      title: 'Metric deep-dive reviewing retention curves and experiment lifts',
      sub: 'Statistical rigor and testable hypotheses',
      dims: { analytical: 100, strategy: 55 },
    },
  },
  {
    id: 'e7',
    prompt: 'A teammate hands you a blank document for a new internal initiative.',
    a: {
      title: 'Design a crisp visual proposal that gets people excited to join',
      sub: 'Framing, storytelling, and prototyping',
      dims: { creative: 100, strategy: 60 },
    },
    b: {
      title: 'Turn the concept into an owner matrix, milestones, and risk register',
      sub: 'Execution cadence and contingency planning',
      dims: { execution: 95, investigation: 60 },
    },
  },
  {
    id: 'e8',
    prompt: 'When something feels “off” in a workflow, what irritates you most?',
    a: {
      title: 'Unverified claims with no logs, screenshots, or data backing them up',
      sub: 'Need observable evidence before acting',
      dims: { investigation: 100, analytical: 75 },
    },
    b: {
      title: 'Teams talking past each other because nobody facilitated alignment',
      sub: 'Need shared context and clear ownership',
      dims: { people: 95, execution: 65 },
    },
  },
  {
    id: 'e9',
    prompt: 'Pick the solo deep-work sprint you would finish energized instead of drained.',
    a: {
      title: 'Model three pricing tiers and simulate revenue impact under churn',
      sub: 'Structured tradeoffs and quantitative modeling',
      dims: { analytical: 95, strategy: 85 },
    },
    b: {
      title: 'Write and storyboard a product launch narrative from customer quotes',
      sub: 'Voice, positioning, and creative synthesis',
      dims: { creative: 100, people: 55 },
    },
  },
  {
    id: 'e10',
    prompt: 'At 4:30 PM on Friday, you happily stay 20 minutes extra to finish:',
    a: {
      title: 'Closing the final blocker on a cross-team escalation queue',
      sub: 'Clean handoffs and zero loose ends',
      dims: { execution: 90, people: 75 },
    },
    b: {
      title: 'Documenting a subtle bug pattern before it hits next week’s traffic',
      sub: 'Forensic rigor and prevention',
      dims: { investigation: 95, strategy: 55 },
    },
  },
];

export const PUZZLE_DEFS = {
  dependency: {
    id: 'dependency',
    title: 'Puzzle 1 — Release Dependency Scheduler',
    prompt: 'Click the 5 release tasks in a valid execution order that satisfies every prerequisite.',
    rules: [
      'API Schema Freeze (A) must finish before Database Migration (B) and Docs Update (D).',
      'Database Migration (B) must finish before Billing Service Deploy (C).',
      'Billing Service Deploy (C) must finish before Customer Announcement (E).',
      'Docs Update (D) must finish before Customer Announcement (E).',
    ],
    tasks: [
      { id: 'A', label: 'A · API Schema Freeze' },
      { id: 'B', label: 'B · Database Migration' },
      { id: 'C', label: 'C · Billing Service Deploy' },
      { id: 'D', label: 'D · Docs Update' },
      { id: 'E', label: 'E · Customer Announcement' },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'D'],
      ['B', 'C'],
      ['C', 'E'],
      ['D', 'E'],
    ],
    dims: ['execution', 'strategy'],
  },
  anomaly: {
    id: 'anomaly',
    title: 'Puzzle 2 — Conversion Funnel Anomaly',
    prompt: 'Click the single cell showing an abnormal stage-to-stage drop, then pick the strongest root-cause check.',
    headers: ['Region', 'Visit → Trial', 'Trial → Setup', 'Setup → Paid', '30d Retention'],
    rows: [
      { region: 'North America', cells: ['12.4%', '64.1%', '31.2%', '88.5%'] },
      { region: 'EMEA', cells: ['11.9%', '62.8%', '30.4%', '87.9%'] },
      { region: 'APAC', cells: ['12.1%', '63.4%', '9.8%', '86.4%'] },
      { region: 'LATAM', cells: ['11.6%', '61.9%', '29.7%', '87.1%'] },
    ],
    correctCell: 'APAC:Setup → Paid',
    causes: [
      { id: 'payment', label: 'Check APAC payment gateway logs / currency tax validation failure on checkout' },
      { id: 'ads', label: 'Pause all top-of-funnel marketing campaigns in APAC immediately' },
      { id: 'copy', label: 'Rewrite the global homepage headline to increase initial trial clicks' },
    ],
    correctCause: 'payment',
    dims: ['analytical', 'investigation'],
  },
  policy: {
    id: 'policy',
    title: 'Puzzle 3 — Access Policy Conflict Check',
    prompt: 'Read the four access rules and identify which user triggers a conflict and the safest resolution.',
    rules: [
      'Rule 1: Contractors cannot hold Production Admin rights.',
      'Rule 2: On-call Incident Leads require Read-Only Log Access.',
      'Rule 3: Temporary Debug Tokens expire after 4 hours unless approved by Security.',
      'Rule 4: Any account with Billing Export access requires MFA enabled.',
    ],
    users: [
      {
        id: 'maya',
        name: 'Maya Lin',
        detail: 'Full-time SRE · On-call Lead · Read-Only Logs · MFA: On · Debug Token: 2h',
      },
      {
        id: 'devon',
        name: 'Devon Brooks',
        detail: 'Contractor · Role: Prod Admin · MFA: On · Billing Export: Off',
      },
      {
        id: 'sofia',
        name: 'Sofia Patel',
        detail: 'Finance Ops · Billing Export: On · MFA: On · Debug Token: None',
      },
    ],
    correctUser: 'devon',
    resolutions: [
      { id: 'downgrade', label: 'Revoke Prod Admin for Devon immediately and grant scoped staging or read-only access' },
      { id: 'ignore', label: 'Leave permissions as-is because Devon has MFA enabled' },
      { id: 'disable_all', label: 'Lock Maya, Devon, and Sofia out until next quarter’s audit' },
    ],
    correctResolution: 'downgrade',
    dims: ['investigation', 'execution'],
  },
  routing: {
    id: 'routing',
    title: 'Puzzle 4 — Escalation Routing Matrix',
    prompt: 'Route each incoming case to the best destination under tight SLA targets.',
    cases: [
      {
        id: 'r1',
        text: 'Enterprise checkout returning HTTP 502 for 100% of users (contract SLA: 15 min)',
        correct: 'p0_incident',
      },
      {
        id: 'r2',
        text: 'Duplicate invoice refund of $320 verified in billing ledger (policy auto-limit: $500)',
        correct: 'tier1_resolve',
      },
      {
        id: 'r3',
        text: 'Customer requests custom dark-mode chart palette for next year’s roadmap',
        correct: 'backlog_intake',
      },
    ],
    options: [
      { id: 'p0_incident', label: 'Page On-Call + Open P0 War Room' },
      { id: 'tier1_resolve', label: 'Process Refund + Reply With Receipt' },
      { id: 'backlog_intake', label: 'Log Feature Request in Product Backlog' },
      { id: 'finance_hold', label: 'Hold for VP Finance Approval' },
    ],
    dims: ['execution', 'people'],
  },
  allocator: {
    id: 'allocator',
    title: 'Puzzle 5 — Quarterly Resource Allocator',
    prompt: 'Allocate exactly 100 budget points across four pillars while respecting executive constraints.',
    rules: [
      'Total must equal exactly 100 points.',
      'Reliability & SLA must be at least 30 points (recent outage risk).',
      'Security & Compliance must be at least 15 points (upcoming SOC2 audit).',
      'Growth Experiments must be at least 20 points (board target).',
    ],
    categories: [
      { id: 'reliability', label: 'Reliability & SLA', min: 30 },
      { id: 'growth', label: 'Growth Experiments', min: 20 },
      { id: 'support', label: 'Support Tooling & KB', min: 10 },
      { id: 'security', label: 'Security & Compliance', min: 15 },
    ],
    dims: ['strategy', 'analytical'],
  },
};

export const SCENARIO_ITEMS = [
  {
    id: 's1',
    title: 'Loud Request vs. Quiet Outage',
    prompt: 'A VP DMs you demanding a CSV export for a board slide in 2 hours. Simultaneously, monitoring flags 14% failed SSO logins for an enterprise customer.',
    dims: { execution: 1, strategy: 0.8, people: 0.5 },
    options: [
      {
        id: 'a',
        text: 'Acknowledge the VP with an honest ETA (4 hours), then triage the SSO login outage immediately.',
        aptitude: 100,
      },
      {
        id: 'b',
        text: 'Finish the VP’s CSV export first so leadership stays happy, then look at SSO logins.',
        aptitude: 32,
      },
      {
        id: 'c',
        text: 'Forward both threads to your manager without proposing a sequence.',
        aptitude: 45,
      },
    ],
  },
  {
    id: 's2',
    title: 'Ambiguous Design Debate',
    prompt: 'Engineering and Design disagree on a complex settings page two days before sprint lock. Users report getting lost, yet rebuilding takes 3 weeks.',
    dims: { creative: 1, strategy: 0.7, people: 0.7 },
    options: [
      {
        id: 'a',
        text: 'Ship a lightweight progressive-disclosure layout + clearer copy now, and test prototypes for the full redesign next sprint.',
        aptitude: 100,
      },
      {
        id: 'b',
        text: 'Slip the sprint by 3 weeks until every edge case in the ideal redesign is built.',
        aptitude: 52,
      },
      {
        id: 'c',
        text: 'Ship the current confusing screen unchanged and plan to add a long FAQ doc later.',
        aptitude: 38,
      },
    ],
  },
  {
    id: 's3',
    title: 'Conflicting Data Sources',
    prompt: 'The sales dashboard reports 18% churn this quarter, while the billing database shows 9%. The executive team wants the slide before noon.',
    dims: { analytical: 1, investigation: 0.9 },
    options: [
      {
        id: 'a',
        text: 'Reconcile cohort definitions and duplicate-row joins first, pause sending unverified numbers, and share a timestamped correction.',
        aptitude: 100,
      },
      {
        id: 'b',
        text: 'Average the two numbers (13.5%) so the slide hits the noon deadline.',
        aptitude: 18,
      },
      {
        id: 'c',
        text: 'Pick whichever number looks more favorable to the team.',
        aptitude: 22,
      },
    ],
  },
  {
    id: 's4',
    title: 'Heated Customer Escalation',
    prompt: 'A frustrated operations lead writes in all caps threatening to cancel because a teammate promised a feature date that slipped by two weeks.',
    dims: { people: 1, execution: 0.6 },
    options: [
      {
        id: 'a',
        text: 'Own the missed expectation without blaming your teammate, share the concrete workaround + revised milestone, and confirm a check-in time.',
        aptitude: 100,
      },
      {
        id: 'b',
        text: 'Explain that the sales rep shouldn’t have promised that date and link to the terms of service.',
        aptitude: 25,
      },
      {
        id: 'c',
        text: 'Promise delivery by tomorrow morning to calm them down, even though engineering hasn’t agreed.',
        aptitude: 20,
      },
    ],
  },
  {
    id: 's5',
    title: 'Incomplete Policy Exception',
    prompt: 'A loyal customer asks for a $750 credit immediately. Your KB states anything >= $500 requires Finance sign-off, though the customer threatens to churn today.',
    dims: { investigation: 1, execution: 0.8, strategy: 0.6 },
    options: [
      {
        id: 'a',
        text: 'Verify the billing ledger, submit an expedited Finance approval packet with churn risk context, and update the customer with a firm timeline.',
        aptitude: 100,
      },
      {
        id: 'b',
        text: 'Issue the $750 refund right away and ask forgiveness later.',
        aptitude: 20,
      },
      {
        id: 'c',
        text: 'Split the refund into two $375 refunds to bypass the approval threshold.',
        aptitude: 10,
      },
    ],
  },
];

export const SPRINT_ITEMS = [
  {
    id: 't1',
    sender: 'AlertBot',
    subject: 'PROD-EU API error rate spiked to 22% (last 4m)',
    correct: 'act_now',
  },
  {
    id: 't2',
    sender: 'VP Customer Success',
    subject: 'Client QBR talking points needed Thursday afternoon',
    correct: 'schedule',
  },
  {
    id: 't3',
    sender: 'Brand Team',
    subject: 'Vote on new holiday swag sticker colors!',
    correct: 'ignore',
  },
  {
    id: 't4',
    sender: 'Support Tier 1',
    subject: 'Can you grant temp sandbox access to new hire Jordan?',
    correct: 'delegate',
  },
  {
    id: 't5',
    sender: 'Security Scanner',
    subject: 'Expired webhook signing cert renewing in 3 hours',
    correct: 'act_now',
  },
];

export const SPRINT_MICRO_WRITE_PROMPT =
  'In 2–4 concise sentences, update a frustrated enterprise customer whose SSO login broke after a release: acknowledge impact, confirm active mitigation, and give a clear next update time.';

export const CAREER_PROFILES = [
  {
    id: 'product-manager',
    title: 'Product Manager',
    track: 'Product & Strategy',
    summary: 'Aligns user pain, business tradeoffs, and cross-functional execution to ship high-leverage features.',
    weights: { strategy: 0.30, people: 0.22, creative: 0.18, analytical: 0.15, execution: 0.15 },
    tips: {
      strategy: 'Practice writing 1-page RFCs with explicit non-goals and opportunity costs.',
      analytical: 'Instrument one funnel metric end-to-end and run a weekly cohort review.',
      people: 'Shadow customer discovery interviews and synthesize themes without leading questions.',
      creative: 'Run rapid low-fi wireframe critiques focusing on cutting half the fields.',
      execution: 'Define crisp acceptance criteria and milestone checkpoints before kickoff.',
      investigation: 'Join incident postmortems to understand reliability edge cases early.',
    },
  },
  {
    id: 'solutions-engineer',
    title: 'Solutions Engineer',
    track: 'Technical GTM',
    summary: 'Translates technical architectures into clear customer wins across pre-sales demos and POCs.',
    weights: { investigation: 0.25, people: 0.25, analytical: 0.20, creative: 0.15, strategy: 0.15 },
    tips: {
      investigation: 'Build a reusable API/webhook debugging sandbox and walk through real error traces.',
      people: 'Practice pitching technical tradeoffs in plain language to non-technical buyers.',
      analytical: 'Quantify ROI models and latency benchmarks during solution design.',
    },
  },
  {
    id: 'data-analytics-engineer',
    title: 'Data & Analytics Engineer',
    track: 'Data & Systems',
    summary: 'Builds trustworthy metrics, diagnoses funnel anomalies, and equips leaders with clean evidence.',
    weights: { analytical: 0.38, investigation: 0.27, execution: 0.18, strategy: 0.17 },
    tips: {
      analytical: 'Deepen SQL window functions, cohort modeling, and data quality assertions.',
      investigation: 'Practice reconciling conflicting dashboard totals back to source tables.',
      execution: 'Add automated freshness tests and clear metric documentation.',
    },
  },
  {
    id: 'escalation-support-lead',
    title: 'Escalation & Support Lead',
    track: 'Customer Operations',
    summary: 'Runs calm, high-precision incident triage, protects SLAs, and turns chaos into repeatable runbooks.',
    weights: { investigation: 0.28, execution: 0.28, people: 0.26, analytical: 0.18 },
    tips: {
      execution: 'Sharpen queue prioritization using impact × urgency rather than sender volume.',
      people: 'Use concise blame-free status updates with firm next-update timestamps.',
      investigation: 'Adopt a check-KB-and-logs-first habit before touching customer state.',
    },
  },
  {
    id: 'operations-manager',
    title: 'Operations Manager',
    track: 'Business Operations',
    summary: 'Designs reliable processes, clears cross-team bottlenecks, and keeps execution metrics green.',
    weights: { execution: 0.36, strategy: 0.24, analytical: 0.22, people: 0.18 },
    tips: {
      execution: 'Convert recurring escalations into SOP checklists with clear decision thresholds.',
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
      creative: 'Audit complex flows and practice progressive disclosure redesigns.',
      analytical: 'Pair qualitative usability sessions with task-completion drop-off data.',
    },
  },
  {
    id: 'customer-success-manager',
    title: 'Customer Success Manager',
    track: 'Customer & Revenue',
    summary: 'Drives customer adoption, manages renewals calmly, and aligns accounts with real product value.',
    weights: { people: 0.38, strategy: 0.24, execution: 0.20, creative: 0.18 },
    tips: {
      people: 'Practice executive renewal narratives centered on measurable outcomes.',
      analytical: 'Track product adoption health scores to spot risk 90 days ahead.',
    },
  },
  {
    id: 'systems-engineer',
    title: 'Systems / Backend Engineer',
    track: 'Engineering',
    summary: 'Builds resilient backend services, isolates subtle failure modes, and manages rollout risk.',
    weights: { analytical: 0.32, investigation: 0.32, execution: 0.22, strategy: 0.14 },
    tips: {
      investigation: 'Practice root-cause analysis from distributed logs and feature-flag regressions.',
      execution: 'Design zero-downtime migration sequences with explicit rollback plans.',
    },
  },
  {
    id: 'security-risk-analyst',
    title: 'Security & Risk Analyst',
    track: 'Trust & Compliance',
    summary: 'Audits access policies, investigates fraud or phishing signals, and enforces safe guardrails.',
    weights: { investigation: 0.38, execution: 0.26, analytical: 0.22, strategy: 0.14 },
    tips: {
      investigation: 'Study RBAC least-privilege conflicts and incident triage playbooks.',
      execution: 'Document escalation thresholds clearly so frontline teams never bypass approvals.',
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
      analytical: 'Validate data sync pipelines across CRM, billing, and board reporting.',
    },
  },
  {
    id: 'technical-writer',
    title: 'Knowledge & Technical Writer',
    track: 'Content & Enablement',
    summary: 'Distills complex SOPs, runbooks, and APIs into crisp documentation that speeds whole teams up.',
    weights: { creative: 0.32, investigation: 0.22, execution: 0.22, people: 0.24 },
    tips: {
      creative: 'Rewrite dense policies with clear decision tables and bolded thresholds.',
      investigation: 'Pair with frontline operators to capture real edge cases in every runbook.',
    },
  },
  {
    id: 'program-manager',
    title: 'Delivery Program Manager',
    track: 'Delivery & PMO',
    summary: 'Orchestrates multi-team dependencies, mitigates delivery risk, and keeps leadership aligned.',
    weights: { execution: 0.34, people: 0.28, strategy: 0.24, analytical: 0.14 },
    tips: {
      execution: 'Visualize critical-path dependencies early and publish concise RAG updates.',
      people: 'Facilitate tradeoff decisions across engineering, product, and ops without stalling.',
    },
  },
];

export const SAMPLE_SEEKER_ANSWERS = {
  energy: {
    e1: 'a',
    e2: 'a',
    e3: 'a',
    e4: 'a',
    e5: 'a',
    e6: 'a',
    e7: 'b',
    e8: 'a',
    e9: 'a',
    e10: 'b',
  },
  puzzles: {
    dependencyOrder: ['A', 'B', 'D', 'C', 'E'],
    anomalyCell: 'APAC:Setup → Paid',
    anomalyCause: 'payment',
    policyUser: 'devon',
    policyResolution: 'downgrade',
    routing: { r1: 'p0_incident', r2: 'tier1_resolve', r3: 'backlog_intake' },
    allocation: { reliability: 35, growth: 25, support: 20, security: 20 },
    allocationSaved: true,
  },
  scenarios: {
    s1: { choice: 'a', enjoy: 5 },
    s2: { choice: 'a', enjoy: 4 },
    s3: { choice: 'a', enjoy: 5 },
    s4: { choice: 'a', enjoy: 3 },
    s5: { choice: 'a', enjoy: 4 },
  },
  sprint: {
    triage: {
      t1: 'act_now',
      t2: 'schedule',
      t3: 'ignore',
      t4: 'delegate',
      t5: 'act_now',
    },
    microWrite:
      'Hi Elena — I understand how disruptive the SSO outage is for your team and apologize for the impact. Engineering has rolled back the auth config change and logins are actively recovering while we monitor error rates. I will send your next verified status update within 20 minutes.',
    completed: true,
    elapsedSec: 34,
  },
};
