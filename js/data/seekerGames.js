/**
 * 6 Playable Non-Quiz Cognitive Games for the Job Seeker Discovery Lab:
 *  1. lexilink     — Word Connections + Jargon Scalpel (Creative & People)
 *  2. numgrid      — Target Math + Sequences + Estimate Gauge (Analytical & Strategy)
 *  3. circuitroute — Pipe / Signal Conduit Rotation Puzzle (Execution, Investigation & Analytical)
 *  4. signalmatch  — Raven Visual SVG Matrices + Flash Memory Grid (Investigation & Analytical)
 *  5. cipherdesk   — 5-Letter Wordle-Style Strategy Deduction (Strategy, Investigation & Creative)
 *  6. triagerush   — Real-Time SLA Conveyor Arcade (Execution, People & Strategy)
 */

export const GAME_CATALOG = [
  {
    id: 'lexilink',
    title: 'LexiLink',
    category: 'WORD GAME',
    duration: '~75s',
    color: '#D14E37',
    softBg: '#FDEEEB',
    tagline: 'Group 12 tangled terms into 3 hidden categories, then slice corporate fluff down to plain English.',
    dims: ['Creative', 'People'],
  },
  {
    id: 'numgrid',
    title: 'NumGrid',
    category: 'NUMBER GAME',
    duration: '~90s',
    color: '#1D4ED8',
    softBg: '#EBF1FE',
    tagline: 'Build exact target equations from number tiles, crack sequences, and dial in fast business estimates.',
    dims: ['Analytical', 'Strategy'],
  },
  {
    id: 'circuitroute',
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

export const LEXILINK_DATA = {
  groups: [
    {
      id: 'metrics',
      title: 'Growth & Funnel Metrics',
      color: '#0D6E5C',
      words: ['CHURN', 'COHORT', 'FUNNEL', 'LIFT'],
    },
    {
      id: 'negotiation',
      title: 'Negotiation Levers',
      color: '#1D4ED8',
      words: ['LEVERAGE', 'TRADEOFF', 'DEADLINE', 'ESCROW'],
    },
    {
      id: 'biases',
      title: 'Cognitive Biases',
      color: '#B96B08',
      words: ['HALO', 'FRAMING', 'ANCHORING', 'HINDSIGHT'],
    },
  ],
  boardOrder: [
    'CHURN', 'HALO', 'DEADLINE', 'FUNNEL',
    'FRAMING', 'LEVERAGE', 'COHORT', 'HINDSIGHT',
    'ESCROW', 'LIFT', 'ANCHORING', 'TRADEOFF',
  ],
  scalpel: [
    {
      id: 'sc1',
      prompt: 'Tap the 3 bloated fluff words to cut:',
      tokens: [
        { t: 'Please', f: false },
        { t: 'synergistically', f: true },
        { t: 'send', f: false },
        { t: 'the', f: false },
        { t: 'revised', f: false },
        { t: 'deck', f: false },
        { t: 'by', f: false },
        { t: 'literally', f: true },
        { t: 'Friday', f: false },
        { t: 'noon', f: false },
        { t: 'hopefully.', f: true },
      ],
    },
    {
      id: 'sc2',
      prompt: 'Tap the 3 bloated fluff words to cut:',
      tokens: [
        { t: 'We', f: false },
        { t: 'are', f: false },
        { t: 'basically', f: true },
        { t: 'rolling', f: false },
        { t: 'back', f: false },
        { t: 'the', f: false },
        { t: 'flag', f: false },
        { t: 'to', f: false },
        { t: 'actually', f: true },
        { t: 'restore', f: false },
        { t: 'dashboards', f: false },
        { t: 'holistically.', f: true },
      ],
    },
  ],
};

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
    {
      id: 'sq1',
      nums: [2, 6, 12, 20, 30],
      answer: 42,
      choices: [38, 40, 42, 46],
    },
    {
      id: 'sq2',
      nums: [3, 5, 9, 17, 33],
      answer: 65,
      choices: [49, 57, 63, 65],
    },
    {
      id: 'sq3',
      nums: [1, 3, 7, 15, 31],
      answer: 63,
      choices: [47, 55, 61, 63],
    },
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

/**
 * CircuitRoute puzzles.
 * Base ports at rot=0:
 *   source:   ['E']
 *   target:   ['W']
 *   straight: ['E','W']
 *   corner:   ['N','E']
 *   tee:      ['N','E','S']
 *   relay:    ['E','W'] (must be energized!)
 *   block:    []
 *
 * Level 1 (4x4) verified solution path:
 *  (0,0) source E -> (0,1) straight E/W -> (0,2) corner S/W (rot 180)
 *  -> (1,2) corner N/E (rot 0) -> (1,3) corner S/W (rot 180)
 *  -> (2,3) relay N/S (rot 90) -> (3,3) target N (rot 90)
 *
 * Wait: let's define solved rotations cleanly and scramble specific unlocked tiles!
 */
export const CIRCUIT_LEVELS = [
  {
    id: 'lvl1',
    name: 'Level 1 · Core Relay (4×4)',
    cols: 4,
    rows: 4,
    grid: [
      [
        { type: 'source', rot: 0, locked: true },
        { type: 'straight', rot: 90 }, // solved: 0
        { type: 'corner', rot: 90 },   // solved: 180 (S,W)
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'corner', rot: 270 },  // solved: 0 (N,E)
        { type: 'corner', rot: 0 },    // solved: 180 (S,W)
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'relay', rot: 0 },     // solved: 90 (N,S)
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'target', rot: 90, locked: true }, // accepts from N
      ],
    ],
    solutionRots: {
      '0,1': 0,
      '0,2': 180,
      '1,2': 0,
      '1,3': 180,
      '2,3': 90,
    },
  },
  {
    id: 'lvl2',
    name: 'Level 2 · Redundant Backbone (4×5)',
    cols: 5,
    rows: 4,
    grid: [
      [
        { type: 'source', rot: 0, locked: true },
        { type: 'straight', rot: 90 }, // solved: 0 (E,W)
        { type: 'corner', rot: 270 },  // solved: 180 (S,W)
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'relay', rot: 0 },     // solved: 90 (N,S)
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'corner', rot: 180 },  // solved: 0 (N,E)
        { type: 'straight', rot: 90 }, // solved: 0 (E,W)
        { type: 'corner', rot: 90 },   // solved: 180 (S,W)
      ],
      [
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'block', rot: 0, locked: true },
        { type: 'target', rot: 90, locked: true }, // accepts from N
      ],
    ],
    solutionRots: {
      '0,1': 0,
      '0,2': 180,
      '1,2': 90,
      '2,2': 0,
      '2,3': 0,
      '2,4': 180,
    },
  },
];

export const SIGNALMATCH_DATA = {
  matrices: [
    {
      id: 'm1',
      title: 'Matrix 1 · Dot Progression',
      // 3x3 cells: each cell renders { shape, count, color, rot }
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
