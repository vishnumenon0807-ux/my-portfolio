// One entry per project. Order here is the order on the site.
//
// slug      URL of the project page: /projects/<slug>
// short     name used in the hero monitor and the skills picker
// kind      one-line description under the short name
// metric    headline figure; set countUp: false for text that isn't a number
// trace     shape of the hero trace (base level, volatility, spike = anomaly marks)
// stack     tags shown on the project
// skills    names from skills.js that light up in the skills map
// points    resume bullets
// demo      key of the demo component in src/demos/index.js (or null)
// span      width of the card on the home grid, out of 12 columns
// color     one of coral, sun, mint, sky, grape, pink, tang, teal (see global.css)

export const projects = [
  {
    slug: 'resource-monitor',
    color: 'sky',
    title: 'Intelligent Process Resource Monitor',
    short: 'Resource Monitor',
    kind: 'ML anomaly detection',
    summary: 'A real-time Windows monitor that spots anomalies, finds the process behind each one and suggests a fix in plain English.',
    metric: { value: '24 features', label: 'per snapshot' },
    trace: { base: 0.38, vol: 0.1, spike: true },
    stack: ['Python', 'PyTorch', 'scikit-learn', 'PostgreSQL', 'FastAPI', 'React'],
    skills: ['Python', 'PyTorch', 'scikit-learn', 'PostgreSQL', 'FastAPI', 'REST APIs', 'React', 'SQL', 'pgAdmin', 'Vite', 'Git', 'GitHub'],
    points: [
      'Built a real-time Windows monitor that logs CPU, GPU, RAM, disk and per-process metrics to PostgreSQL and serves them through 9 FastAPI endpoints to a React dashboard',
      'Detected anomalies with an Isolation Forest on 24 engineered features, traced each to the process behind it, and turned it into a plain-English fix with an 11-rule recommender',
      'Trained a 2-layer LSTM on 25,000 data points to forecast CPU, GPU and RAM usage, beating a persistence baseline on a time-ordered validation split',
    ],
    repo: 'https://github.com/vishnumenon0807-ux/Intelligent-Process-Resource-Monitor',
    demo: 'anomaly',
    span: 7,
  },
  {
    slug: 'legal-graphrag',
    color: 'grape',
    title: 'Legal GraphRAG',
    short: 'Legal GraphRAG',
    kind: 'graph retrieval',
    summary: 'Retrieval over the Companies Act 2013 that follows cross-references as graph edges, so linked clauses come back with the ones that matched.',
    metric: { value: '77 to 93%', label: 'gold coverage' },
    trace: { base: 0.55, vol: 0.07 },
    stack: ['Python', 'BM25', 'XML parsing', 'regex', 'pytest'],
    skills: ['Python', 'BM25', 'graph-based retrieval', 'pytest', 'Git', 'GitHub'],
    points: [
      'Designed retrieval over the Companies Act 2013 where cross-references are graph edges: parsed its XML into 3,343 clauses and resolved over 99% of numbered references',
      'Created a 30-question benchmark; at a fixed budget of 10 results, one hop of graph expansion raised gold-clause coverage from 77% to 93% over a tuned BM25 baseline',
    ],
    repo: 'https://github.com/vishnumenon0807-ux/Legal-GraphRAG',
    demo: 'graph',
    span: 5,
  },
  {
    slug: 'compiler-optimizer',
    color: 'sun',
    title: 'Automated Optimization Strategy Selection System',
    short: 'Compiler optimizer',
    kind: 'ML pass selection',
    summary: 'A compiler optimizer whose MLP reads three-address code and picks the single most useful next pass.',
    metric: { value: '84.7%', label: 'accuracy' },
    trace: { base: 0.45, vol: 0.12 },
    stack: ['Python', 'scikit-learn', 'NumPy', 'pandas'],
    skills: ['Python', 'scikit-learn', 'NumPy', 'pandas', 'Git', 'GitHub'],
    points: [
      "Developed a compiler optimizer whose MLP picks the next of 6 passes from 14 features of a program's three-address code: 84.7% accuracy against 58.3% for a rule-based selector",
      'Verified every pass with a reference interpreter and randomized differential testing (1,680 loop runs, 0 violations), which caught a real stale-operand bug',
    ],
    repo: null,
    demo: 'compiler',
    span: 5,
  },
  {
    slug: 'passvault',
    color: 'mint',
    title: 'PassVault',
    short: 'PassVault',
    kind: 'password manager',
    summary: 'A password manager that encrypts every password and note with AES-256-GCM before it reaches the database.',
    metric: { value: 'AES-256', label: 'GCM', countUp: false },
    trace: { base: 0.3, vol: 0.05 },
    stack: ['Next.js', 'React', 'PostgreSQL', 'NextAuth.js', 'Tailwind CSS'],
    skills: ['JavaScript', 'Next.js', 'React', 'PostgreSQL', 'SQL', 'Tailwind CSS', 'HTML', 'CSS'],
    points: [
      'Created a password manager that encrypts every saved password and note with AES-256-GCM before it reaches PostgreSQL, with email and Google sign-in through NextAuth.js',
      'Added per-user row isolation, bcrypt hashing, CSRF and clickjacking protection, and a report that flags weak, reused and 180-day-old passwords',
    ],
    repo: null,
    demo: 'vault',
    span: 7,
  },
  {
    slug: 'sql-guardrail',
    color: 'tang',
    title: 'SQL Guardrail for a Text-to-SQL Agent',
    short: 'SQL Guardrail',
    kind: 'text-to-SQL safety',
    summary: 'A guardrail that parses LLM-written SQL and blocks anything that could write, leak or run away before it reaches PostgreSQL.',
    metric: { value: '23 tests', label: 'pytest' },
    trace: { base: 0.5, vol: 0.09 },
    stack: ['Python', 'sqlglot', 'PostgreSQL', 'FastAPI', 'pytest'],
    skills: ['Python', 'SQL', 'PostgreSQL', 'FastAPI', 'REST APIs', 'pytest', 'text-to-SQL', 'LLM guardrails'],
    points: [
      'Implemented a guardrail that parses LLM-written SQL with sqlglot and blocks non-SELECTs, hidden writes (e.g. a DELETE inside a CTE), restricted tables and missing LIMITs',
      'Made the agent retry up to 3 times with the block reasons as feedback, and ran allowed queries read-only with a 5-second timeout as a second layer (23 tests)',
    ],
    repo: null,
    demo: 'guardrail',
    span: 6,
  },
  {
    slug: 'realtime-chat',
    color: 'pink',
    title: 'Real-Time Chat App',
    short: 'Real-Time Chat',
    kind: 'WebSockets on K8s',
    summary: 'A multi-user WebSocket chat on Kubernetes whose clients reconnect and rejoin on their own when the pod restarts.',
    metric: { value: '20 s', label: 'dead-link drop' },
    trace: { base: 0.6, vol: 0.06 },
    stack: ['Node.js', 'Express.js', 'WebSockets', 'Socket.IO', 'Docker', 'Kubernetes'],
    skills: ['JavaScript', 'Node.js', 'Express.js', 'WebSockets', 'Socket.IO', 'Docker', 'Kubernetes'],
    points: [
      'Built a multi-user chat app on WebSockets with usernames, a live online list and typing indicators, using heartbeats to drop dead connections within 20 seconds and exponential-backoff reconnects',
      'Containerized the server with Docker and deployed it on Kubernetes; clients reconnect and rejoin automatically when the pod restarts',
    ],
    repo: null,
    demo: 'chat',
    span: 6,
  },
];

export const findProject = (slug) => projects.find((p) => p.slug === slug);
