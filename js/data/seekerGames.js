/**
 * 9 Playable Games for the Job Seeker Discovery Lab:
 *
 * Track 1 — Enjoyment & Instinct Discovery (No Right Answers — 4 games):
 *  1. lexilink     — Open-Ended Word Affinity Sorter (3 groups of 4 + lens tags)
 *  2. studiodesk   — Ideal 8-Block Workweek Canvas
 *  3. projectpitch — Pick Your 2 Favorite Seats Across 3 Studio Scenes
 *  4. sparkdeck    — 12-Card Rapid Energy Bin Sorter (Energizes / Neutral / Drains)
 *
 * Track 2 — Aptitude & Logic Puzzles (Scored · Mistakes Logged — 5 games):
 *  5. numgrid      — Target Math + Sequences + Estimate Gauge
 *  6. circuitroute — Pipe / Signal Conduit Rotation Puzzle (2 levels)
 *  7. signalmatch  — Raven Visual SVG Matrices + Flash Memory Grid
 *  8. cipherdesk   — 5-Letter Wordle-Style Strategy Deduction
 *  9. triagerush   — Real-Time SLA Conveyor Arcade (45s)
 */

export const GAME_CATALOG = [
  // ---- Track 1: Open-Ended Discovery (No Right Answers) ----
  {
    id: 'lexilink',
    track: 'discovery',
    title: 'LexiLink',
    category: 'WORD AFFINITY',
    duration: '~60s',
    color: '#D14E37',
    softBg: '#FDEEEB',
    tagline: 'No wrong answers — group 12 work concepts into the 3 clusters that feel closest in your head and tag each lens.',
    dims: ['Open-Ended', 'Enjoyment'],
  },
  {
    id: 'studiodesk',
    track: 'discovery',
    title: 'StudioDesk',
    category: 'IDEAL WEEK',
    duration: '~60s',
    color: '#0F5C47',
    softBg: '#E4F2ED',
    tagline: 'Drag or tap 8 activity blocks to build your dream workweek calendar and reveal your natural energy mix.',
    dims: ['Open-Ended', 'Enjoyment'],
  },
  {
    id: 'projectpitch',
    track: 'discovery',
    title: 'ProjectPitch',
    category: 'TEAM SEATS',
    duration: '~60s',
    color: '#1849C6',
    softBg: '#E8EFFD',
    tagline: 'Step into 3 live studio launches and grab the 2 team seats you would genuinely want to own first.',
    dims: ['Open-Ended', 'Enjoyment'],
  },
  {
    id: 'sparkdeck',
    track: 'discovery',
    title: 'SparkDeck',
    category: 'ENERGY SORTER',
    duration: '~45s',
    color: '#B96B08',
    softBg: '#FCF3E6',
    tagline: 'Sort 12 everyday work moments into Energizes Me, Neutral, or Drains Me with fast keys 1–3.',
    dims: ['Open-Ended', 'Enjoyment'],
  },

  // ---- Track 2: Aptitude Puzzles (Scored · Mistakes Logged) ----
  {
    id: 'numgrid',
    track: 'puzzle',
    title: 'NumGrid',
    category: 'NUMBER LOGIC',
    duration: '~90s',
    color: '#1D4ED8',
    softBg: '#EBF1FE',
    tagline: 'Build exact target equations from number tiles, crack sequences, and dial in fast business estimates.',
    dims: ['Analytical', 'Strategy'],
  },
  {
    id: 'circuitroute',
    track: 'puzzle',
    title: 'CircuitRoute',
    category: 'SPATIAL PUZZLE',
    duration: '~90s',
    color: '#0D6E5C',
    softBg: '#E5F4F0',
    tagline: 'Rotate signal conduits until power flows cleanly from source through every relay to the output node.',
    dims: ['Execution', 'Investigation'],
  },
  {
    id: 'signalmatch',
    track: 'puzzle',
    title: 'SignalMatch',
    category: 'PATTERN & MEMORY',
    duration: '~80s',
    color: '#4F46E5',
    softBg: '#EEF0FE',
    tagline: 'Decode pure geometric 3×3 pattern matrices, then recreate flashing memory grids on the fly.',
    dims: ['Investigation', 'Analytical'],
  },
  {
    id: 'cipherdesk',
    track: 'puzzle',
    title: 'CipherDesk',
    category: 'DEDUCTION',
    duration: '~90s',
    color: '#B96B08',
    softBg: '#FCF3E6',
    tagline: 'Crack a hidden 5-letter workplace concept in 6 tries using color-coded letter deduction clues.',
    dims: ['Strategy', 'Creative'],
  },
  {
    id: 'triagerush',
    track: 'puzzle',
    title: 'TriageRush',
    category: 'SPEED ARCADE',
    duration: '45s',
    color: '#243040',
    softBg: '#E9EDF2',
    tagline: 'Sort incoming pings on a live conveyor belt using keys 1–4 before SLA timers expire.',
    dims: ['Execution', 'People'],
  },
];

export const WORK_VIBES = [
  {
    id: 'collab',
    label: 'Energy Style',
    a: { id: 'solo', label: 'Solo Deep Focus', dims: { analytical: 82, investigation: 78 } },
    b: { id: 'live', label: 'Live Collaboration', dims: { people: 88, creative: 70 } },
  },
  {
    id: 'structure',
    label: 'Playbook Style',
    a: { id: 'structured', label: 'Clear Systems', dims: { execution: 85, analytical: 70 } },
    b: { id: 'blank', label: 'Blank Canvas', dims: { creative: 88, strategy: 74 } },
  },
  {
    id: 'horizon',
    label: 'Time Horizon',
    a: { id: 'sprint', label: 'Fast Sprints', dims: { execution: 84, people: 68 } },
    b: { id: 'long', label: 'Long-Term Strategy', dims: { strategy: 88, analytical: 72 } },
  },
  {
    id: 'lens',
    label: 'Problem Lens',
    a: { id: 'verify', label: 'Verify & Protect', dims: { investigation: 88, execution: 72 } },
    b: { id: 'shape', label: 'Shape & Persuade', dims: { creative: 80, people: 84 } },
  },
];

/**
 * Game 1: Open-Ended LexiLink Word Affinity Sorter (NO right/wrong answers!)
 * Each word carries latent dimension weights + a domain tag so the engine can
 * analyze both WHAT affinities excite the player and HOW cross-domain they think.
 */
export const LEXILINK_DATA = {
  lensTags: [
    { id: 'build', label: 'Build', dims: { creative: 18, execution: 16 } },
    { id: 'analyze', label: 'Analyze', dims: { analytical: 20, investigation: 14 } },
    { id: 'lead', label: 'Lead', dims: { people: 18, strategy: 18 } },
    { id: 'fix', label: 'Fix', dims: { investigation: 20, execution: 14 } },
    { id: 'design', label: 'Design', dims: { creative: 22, people: 10 } },
    { id: 'scale', label: 'Scale', dims: { strategy: 20, analytical: 14 } },
  ],
  words: [
    { word: 'SIGNAL', domain: 'data', dims: { analytical: 88, investigation: 78 } },
    { word: 'MODEL', domain: 'data', dims: { analytical: 92, strategy: 68 } },
    { word: 'ROOT CAUSE', domain: 'systems', dims: { investigation: 94, analytical: 65 } },
    { word: 'SYSTEM', domain: 'systems', dims: { execution: 78, analytical: 74, investigation: 62 } },
    { word: 'PLAYBOOK', domain: 'ops', dims: { execution: 92, people: 48 } },
    { word: 'MOMENTUM', domain: 'ops', dims: { execution: 84, strategy: 66 } },
    { word: 'STORY', domain: 'craft', dims: { creative: 94, people: 68 } },
    { word: 'CRAFT', domain: 'craft', dims: { creative: 90, execution: 52 } },
    { word: 'TRUST', domain: 'human', dims: { people: 94, investigation: 44 } },
    { word: 'EMPATHY', domain: 'human', dims: { people: 96, creative: 56 } },
    { word: 'LEVERAGE', domain: 'strategy', dims: { strategy: 94, analytical: 58 } },
    { word: 'TRADE-OFF', domain: 'strategy', dims: { strategy: 92, execution: 58 } },
  ],
  boardOrder: [
    'SIGNAL', 'STORY', 'PLAYBOOK', 'TRUST',
    'ROOT CAUSE', 'CRAFT', 'LEVERAGE', 'MODEL',
    'EMPATHY', 'SYSTEM', 'TRADE-OFF', 'MOMENTUM',
  ],
};

/**
 * Game 2: StudioDesk — Build Your Ideal 8-Block Workweek Canvas (No Right Answers)
 */
export const STUDIODESK_BLOCKS = [
  { id: 'data_dive', label: 'Deep Data Dive', color: '#1D4ED8', sub: 'Models, cohorts, patterns', dims: { analytical: 94, investigation: 70 } },
  { id: 'prototype', label: 'Design & Prototype', color: '#D14E37', sub: 'Sketches, flows, copy craft', dims: { creative: 94, people: 58 } },
  { id: 'customer_calls', label: 'Stakeholder Calls', color: '#0F5C47', sub: 'Listening, trust, alignment', dims: { people: 94, creative: 50 } },
  { id: 'ship_queue', label: 'Ship & Unblock Queue', color: '#243040', sub: 'Momentum, deadlines, SLAs', dims: { execution: 95, strategy: 55 } },
  { id: 'forensics', label: 'Incident Forensics', color: '#4F46E5', sub: 'Logs, root causes, edge cases', dims: { investigation: 95, analytical: 68 } },
  { id: 'roadmap', label: 'Roadmap & Bet Sizing', color: '#B96B08', sub: 'Trade-offs, strategy, leverage', dims: { strategy: 96, analytical: 60 } },
  { id: 'playbooks', label: 'Write Playbooks', color: '#0D6E5C', sub: 'SOPs, docs, repeatable order', dims: { execution: 80, creative: 68, investigation: 54 } },
  { id: 'coaching', label: 'Coaching & Alignment', color: '#9A3412', sub: 'Unsticking teams, clarity', dims: { people: 90, strategy: 68 } },
];

/**
 * Game 3: ProjectPitch — Pick Your 2 Favorite Seats Across 3 Studio Launches (No Right Answers)
 */
export const PROJECTPITCH_ROUNDS = [
  {
    id: 'pp1',
    title: 'Scene 1 · Launching a Brand-New Customer App',
    prompt: 'Pick the 2 seats on this launch crew that pull you in immediately:',
    seats: [
      { id: 's1_ux', title: 'Flow Architect', desc: 'Sketch the onboarding experience and strip out friction.', dims: { creative: 92, people: 62 } },
      { id: 's1_data', title: 'Metrics Lead', desc: 'Define activation funnels and experiment baselines.', dims: { analytical: 94, strategy: 60 } },
      { id: 's1_ops', title: 'Launch Conductor', desc: 'Keep dependencies green and run launch-day checklist.', dims: { execution: 94, people: 55 } },
      { id: 's1_risk', title: 'Edge-Case Hunter', desc: 'Break every workflow early before real customers do.', dims: { investigation: 94, execution: 58 } },
      { id: 's1_story', title: 'Customer Voice', desc: 'Test messaging with beta users and run feedback calls.', dims: { people: 92, creative: 66 } },
      { id: 's1_bet', title: 'Scope Strategist', desc: 'Decide what makes v1 and what waits for v2.', dims: { strategy: 94, execution: 56 } },
    ],
  },
  {
    id: 'pp2',
    title: 'Scene 2 · Untangling a Chaotic Operational Bottleneck',
    prompt: 'Pick the 2 hats you would reach for first:',
    seats: [
      { id: 's2_trace', title: 'Log Detective', desc: 'Follow error trails until the exact root cause clicks.', dims: { investigation: 95, analytical: 72 } },
      { id: 's2_calm', title: 'Frontline Communicator', desc: 'Calm stressed partners with crisp, honest timelines.', dims: { people: 94, execution: 58 } },
      { id: 's2_clean', title: 'Playbook Builder', desc: 'Rewrite the messy process into a 1-page runbook.', dims: { execution: 86, creative: 72 } },
      { id: 's2_num', title: 'Capacity Modeler', desc: 'Map throughput vs. demand to spot the true constraint.', dims: { analytical: 92, strategy: 74 } },
      { id: 's2_cut', title: 'Priority Referee', desc: 'Re-rank the whole queue so urgent noise stops winning.', dims: { strategy: 90, execution: 80 } },
      { id: 's2_ux', title: 'Tool Simplifier', desc: 'Redesign the confusing internal form causing errors.', dims: { creative: 90, investigation: 56 } },
    ],
  },
  {
    id: 'pp3',
    title: 'Scene 3 · Planning Next Year’s Big Bet',
    prompt: 'Pick the 2 assignments you would actually look forward to on Monday:',
    seats: [
      { id: 's3_thesis', title: 'Strategy Memo Author', desc: 'Frame 3 competing options and defend the sharpest bet.', dims: { strategy: 95, creative: 62 } },
      { id: 's3_sim', title: 'Forecast Simulator', desc: 'Stress-test scenarios across best, base, and risk cases.', dims: { analytical: 95, strategy: 72 } },
      { id: 's3_audit', title: 'Assumptions Skeptic', desc: 'Pressure-test blind spots, dependencies, and policy limits.', dims: { investigation: 94, strategy: 64 } },
      { id: 's3_rally', title: 'Alignment Facilitator', desc: 'Run the workshop that turns debate into shared buy-in.', dims: { people: 95, strategy: 60 } },
      { id: 's3_proto', title: 'Concept Storyboarder', desc: 'Bring the future vision to life visually for the team.', dims: { creative: 95, people: 58 } },
      { id: 's3_plan', title: 'Milestone Mapper', desc: 'Break the big vision into clean Q1–Q4 execution gates.', dims: { execution: 95, strategy: 64 } },
    ],
  },
];

/**
 * Game 4: SparkDeck — 12 Rapid Energy Bin Cards (Drains / Neutral / Energizes)
 */
export const SPARKDECK_CARDS = [
  { id: 'sd1', text: 'Finding the one tiny anomaly hiding in a 500-row table', dims: { analytical: 92, investigation: 82 } },
  { id: 'sd2', text: 'Turning a dense 8-page policy into a crisp 3-bullet graphic', dims: { creative: 92, execution: 52 } },
  { id: 'sd3', text: 'Helping a frustrated partner leave a call feeling genuinely heard', dims: { people: 95 } },
  { id: 'sd4', text: 'Clearing a tangled 12-item backlog down to zero before 4 PM', dims: { execution: 94 } },
  { id: 'sd5', text: 'Tracing a weird bug across system logs until you prove why', dims: { investigation: 96 } },
  { id: 'sd6', text: 'Debating what to cut so a team bets on its highest-leverage move', dims: { strategy: 95 } },
  { id: 'sd7', text: 'Building a fresh forecast model from scratch in a spreadsheet', dims: { analytical: 94, strategy: 62 } },
  { id: 'sd8', text: 'Sketching three wildly different ways a screen could feel', dims: { creative: 95 } },
  { id: 'sd9', text: 'Running a kickoff that gets three disagreeing teams aligned', dims: { people: 92, strategy: 62 } },
  { id: 'sd10', text: 'Setting up checklists and handoffs so nothing ever slips', dims: { execution: 94, investigation: 54 } },
  { id: 'sd11', text: 'Spotting a rule conflict or loophole before launch day', dims: { investigation: 92, execution: 64 } },
  { id: 'sd12', text: 'Writing a 1-page pitch comparing build vs. buy vs. wait', dims: { strategy: 94, creative: 58 } },
];

export const NUMGRID_DATA = {
  targets: [
    {
      id: 'tg1',
      target: 204,
      tiles: [4, 6, 8, 25],
      hint: 'Try multiplying the largest two tiles first.',
    },
    {
      id: 'tg2',
      target: 75,
      tiles: [3, 7, 9, 12],
      hint: '63 + 12 or 84 − 9 both hit 75.',
    },
  ],
  sequences: [
    { id: 'sq1', nums: [2, 6, 12, 20, 30], answer: 42, choices: [38, 40, 42, 46] },
    { id: 'sq2', nums: [3, 5, 9, 17, 33], answer: 65, choices: [49, 57, 63, 65] },
    { id: 'sq3', nums: [1, 3, 7, 15, 31], answer: 63, choices: [47, 55, 61, 63] },
  ],
  estimates: [
    {
      id: 'es1',
      label: '12,000 monthly visitors × 4% signup × $50/mo = ?',
      min: 0,
      max: 60000,
      step: 1000,
      defaultVal: 18000,
      answer: 24000,
      unit: '$',
    },
    {
      id: 'es2',
      label: '800 daily tickets × 75% auto-resolved = how many left for humans?',
      min: 0,
      max: 800,
      step: 25,
      defaultVal: 350,
      answer: 200,
      unit: '',
    },
  ],
};

export const CIRCUIT_LEVELS = [
  {
    id: 'lvl1',
    name: 'Level 1 · Core Relay (4×4)',
    cols: 4,
    rows: 4,
    grid: [
      [
        { type: 'source', rot: 0, locked: true },
        { type: 'straight', rot: 90 },
        { type: 'corner', rot: 90 },
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'corner', rot: 270 },
        { type: 'corner', rot: 0 },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'relay', rot: 0 },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'target', rot: 90, locked: true },
      ],
    ],
    solutionRots: { '0,1': 0, '0,2': 180, '1,2': 0, '1,3': 180, '2,3': 90 },
  },
  {
    id: 'lvl2',
    name: 'Level 2 · Redundant Backbone (4×5)',
    cols: 5,
    rows: 4,
    grid: [
      [
        { type: 'source', rot: 0, locked: true },
        { type: 'straight', rot: 90 },
        { type: 'corner', rot: 270 },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'relay', rot: 0 },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'corner', rot: 180 },
        { type: 'straight', rot: 90 },
        { type: 'corner', rot: 90 },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'target', rot: 90, locked: true },
      ],
    ],
    solutionRots: { '0,1': 0, '0,2': 180, '1,2': 90, '2,2': 0, '2,3': 0, '2,4': 180 },
  },
];

export const SIGNALMATCH_DATA = {
  matrices: [
    {
      id: 'm1',
      title: 'Matrix 1 · Dot Progression',
      cells: [
        { shape: 'dot', count: 1, color: '#0D6E5C' },
        { shape: 'dot', count: 2, color: '#0D6E5C' },
        { shape: 'dot', count: 3, color: '#0D6E5C' },
        { shape: 'dot', count: 2, color: '#1D4ED8' },
        { shape: 'dot', count: 3, color: '#1D4ED8' },
        { shape: 'dot', count: 4, color: '#1D4ED8' },
        { shape: 'dot', count: 3, color: '#D14E37' },
        { shape: 'dot', count: 4, color: '#D14E37' },
        null,
      ],
      options: [
        { id: 'a', shape: 'dot', count: 4, color: '#D14E37' },
        { id: 'b', shape: 'dot', count: 5, color: '#D14E37' },
        { id: 'c', shape: 'dot', count: 5, color: '#1D4ED8' },
        { id: 'd', shape: 'dot', count: 3, color: '#D14E37' },
      ],
      answer: 'b',
    },
    {
      id: 'm2',
      title: 'Matrix 2 · Arrow Rotation',
      cells: [
        { shape: 'arrow', rot: 0, color: '#243040' },
        { shape: 'arrow', rot: 90, color: '#243040' },
        { shape: 'arrow', rot: 180, color: '#243040' },
        { shape: 'arrow', rot: 90, color: '#0D6E5C' },
        { shape: 'arrow', rot: 180, color: '#0D6E5C' },
        { shape: 'arrow', rot: 270, color: '#0D6E5C' },
        { shape: 'arrow', rot: 180, color: '#B96B08' },
        { shape: 'arrow', rot: 270, color: '#B96B08' },
        null,
      ],
      options: [
        { id: 'a', shape: 'arrow', rot: 0, color: '#B96B08' },
        { id: 'b', shape: 'arrow', rot: 90, color: '#B96B08' },
        { id: 'c', shape: 'arrow', rot: 180, color: '#B96B08' },
        { id: 'd', shape: 'arrow', rot: 270, color: '#0D6E5C' },
      ],
      answer: 'a',
    },
    {
      id: 'm3',
      title: 'Matrix 3 · Shape Cycle',
      cells: [
        { shape: 'circle', fill: true, color: '#1D4ED8' },
        { shape: 'square', fill: true, color: '#1D4ED8' },
        { shape: 'triangle', fill: true, color: '#1D4ED8' },
        { shape: 'square', fill: false, color: '#D14E37' },
        { shape: 'triangle', fill: false, color: '#D14E37' },
        { shape: 'circle', fill: false, color: '#D14E37' },
        { shape: 'triangle', fill: true, color: '#0D6E5C' },
        { shape: 'circle', fill: true, color: '#0D6E5C' },
        null,
      ],
      options: [
        { id: 'a', shape: 'triangle', fill: true, color: '#0D6E5C' },
        { id: 'b', shape: 'square', fill: false, color: '#0D6E5C' },
        { id: 'c', shape: 'square', fill: true, color: '#0D6E5C' },
        { id: 'd', shape: 'circle', fill: true, color: '#D14E37' },
      ],
      answer: 'c',
    },
  ],
  memoryRounds: [
    { size: 4, cells: [1, 6, 9, 14] },
    { size: 4, cells: [0, 3, 5, 10, 15] },
    { size: 4, cells: [2, 4, 6, 9, 11, 13] },
  ],
};

export const CIPHERDESK_WORDS = [
  { word: 'PIVOT', clue: 'Shift product direction cleanly without losing momentum.' },
  { word: 'SCALE', clue: 'Grow output dramatically while keeping unit costs flat.' },
  { word: 'AUDIT', clue: 'Inspect logs, access rights, and records against policy.' },
  { word: 'CRAFT', clue: 'Sweat the details so complex work feels effortless.' },
  { word: 'SCOPE', clue: 'Draw sharp boundaries around what ships this sprint.' },
];

export const TRIAGERUSH_CARDS = [
  { id: 'tr1', sender: 'MonitorBot', text: 'PROD API gateway returning HTTP 502 (all sites)', correct: 1 },
  { id: 'tr2', sender: 'Marketing', text: 'Vote on team sweatshirt color palette!', correct: 4 },
  { id: 'tr3', sender: 'Support L1', text: 'Provision sandbox workspace invite for new intern', correct: 3 },
  { id: 'tr4', sender: 'VP Sales', text: 'Q3 deck chart needed Thursday afternoon', correct: 2 },
  { id: 'tr5', sender: 'Brand Ops', text: 'Spoofed status page mirroring company domain', correct: 1 },
  { id: 'tr6', sender: 'Office Bot', text: 'Reminder: submit lunch preference for Friday', correct: 4 },
  { id: 'tr7', sender: 'Ops Planning', text: 'Monthly CSV summary export due in 48 hours', correct: 2 },
  { id: 'tr8', sender: 'Quota Desk', text: 'Duplicate 240-unit quota entry verified in Ops', correct: 3 },
  { id: 'tr9', sender: 'Cache Monitor', text: 'Session cache loop blocking 70 dispatchers', correct: 1 },
  { id: 'tr10', sender: 'Design', text: 'Explore subtle logo tweak for next year rebrand', correct: 4 },
];
