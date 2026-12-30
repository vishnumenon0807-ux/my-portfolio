// Flat line drawings for 2D mode, one per project, on a 100 x 100 grid.
// Each entry is [path, class]. Classes: soft = grey line, fill = tinted inside.
const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const box = (x, y, w, h, r = 4) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

export const ART = {
  // a trace with one spike
  'resource-monitor': [[box(8, 16, 84, 56), 'fill'], ['M40 72v12M60 72v12M30 86h40'], ['M16 50h16l5-8 5 14 5-6h8l6-28 7 38 5-10h11']],
  // a covered dish with steam
  'twiggy-genie': [['M14 70a36 36 0 0 1 72 0z', 'fill'], ['M8 78h84M50 34v-5'], [c(50, 26, 3)], ['M26 62a25 25 0 0 1 16-17', 'soft'], ['M34 20c-5-5 5-8 0-14M66 20c-5-5 5-8 0-14', 'soft']],
  // clauses linked by references
  'legal-graphrag': [['M28 30L52 50M72 24L52 50M52 50L26 74M52 50L76 72M28 30L72 24M26 74L76 72', 'soft'], [c(28, 30, 9), 'fill'], [c(72, 24, 7), 'fill'], [c(52, 50, 12), 'fill'], [c(26, 74, 7), 'fill'], [c(76, 72, 9), 'fill']],
  // a wallet locked to a chain
  'agent-wallet': [[box(10, 30, 66, 48, 6), 'fill'], ['M10 42h66M18 30l42-14 5 14'], [box(58, 50, 28, 16, 5), 'fill'], [c(67, 58, 2)]],
  // one stream split between two models
  modelgate: [['M8 50h26M50 42L70 27M50 58L70 73', 'soft'], ['M42 36l14 14-14 14-14-14z', 'fill'], [box(68, 14, 24, 24), 'fill'], [box(68, 62, 24, 24), 'fill'], ['M74 26h12M74 74h6'], [c(14, 50, 2)]],
  // code blocks passing through steps
  'compiler-optimizer': [[box(10, 14, 34, 72), 'fill'], ['M17 26h20M17 36h14M17 46h20M17 56h10M17 66h18M17 76h12'], ['M50 50h12M57 44l6 6-6 6'], [box(68, 30, 24, 40), 'fill'], ['M74 42h12M74 50h8M74 58h12']],
  // attention lines between two rows of words
  'translation-transformer': [['M20 28L32 72M20 28L68 72M50 28L32 72M50 28L68 72M80 28L68 72M80 28L32 72', 'soft'], [box(8, 14, 24, 14), 'fill'], [box(38, 14, 24, 14), 'fill'], [box(68, 14, 24, 14), 'fill'], [box(18, 72, 28, 14), 'fill'], [box(54, 72, 28, 14), 'fill']],
  // a shield in front of a database
  'sql-guardrail': [['M52 24c0-6 9-10 20-10s20 4 20 10v44c0 6-9 10-20 10M52 24c0 6 9 10 20 10s20-4 20-10M66 56c14 2 26-2 26-8', 'soft'], ['M36 24l26 9v20c0 16-11 26-26 31-15-5-26-15-26-31V33z', 'fill'], ['M25 53l8 8 15-16']],
  // a table with one cell fixed
  'csv-cleaning-agent': [[box(10, 18, 80, 64), 'fill'], ['M10 34h80M10 50h80M10 66h80M37 18v64M63 18v64', 'soft'], ['M44 58l4 4 8-9'], ['M84 6v10M79 11h10']],
  // a vault door
  passvault: [[box(12, 12, 76, 76, 6), 'fill'], [c(50, 50, 25)], [c(50, 50, 8)], ['M50 42V25M57 54l15 9M43 54l-15 9'], ['M22 88v5M78 88v5']],
  // two speech bubbles
  'realtime-chat': [['M14 16h46a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H30L18 58V48h-4a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z', 'fill'], ['M20 28h34M20 37h20'], ['M76 40h10a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6h-4v10L70 74H46a6 6 0 0 1-6-6v-8'], [c(56, 62, 1.5)], [c(66, 62, 1.5)], [c(76, 62, 1.5)]],
};

export default function ProjectArt({ slug }) {
  const art = ART[slug];
  if (!art) return null;
  return (
    <svg className="art" viewBox="0 0 100 100">
      {art.map(([d, cls], i) => <path key={d} d={d} className={cls} pathLength="1" style={{ animationDelay: `${i * 0.12}s` }} />)}
    </svg>
  );
}
