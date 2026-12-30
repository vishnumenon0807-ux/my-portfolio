import './SkillIcon.css';

const files = import.meta.glob('../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' });

// Skill name -> file in src/assets/logos
export const LOGOS = {
  Python: 'python', Java: 'java', 'C/C++': 'cplusplus', JavaScript: 'javascript', TypeScript: 'typescript',
  Solidity: 'solidity', HTML: 'html5', CSS: 'css3',
  React: 'react', 'Next.js': 'nextdotjs', 'Node.js': 'nodejs', 'Express.js': 'express', FastAPI: 'fastapi',
  'Socket.IO': 'socketdotio', 'Tailwind CSS': 'tailwindcss', Vite: 'vitejs', Vercel: 'vercel',
  PyTorch: 'pytorch', TensorFlow: 'tensorflow', 'scikit-learn': 'scikitlearn', pandas: 'pandas', NumPy: 'numpy', ONNX: 'onnx',
  MCP: 'modelcontextprotocol', LangGraph: 'langgraph', Gemini: 'googlegemini', Ollama: 'ollama', Pydantic: 'pydantic',
  OpenZeppelin: 'openzeppelin',
  PostgreSQL: 'postgresql', MongoDB: 'mongodb', Redis: 'redis', Drizzle: 'drizzle',
  Git: 'git', GitHub: 'github', Docker: 'docker', Kubernetes: 'kubernetes', 'GitHub Actions': 'githubactions',
  Prometheus: 'prometheus', Grafana: 'grafana', pytest: 'pytest', Postman: 'postman', 'VS Code': 'vscode',
};

// Line drawings for skills that have no logo of their own.
const DB = 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3';
export const DRAWN = {
  SQL: DB,
  pgAdmin: DB,
  'REST APIs': 'M8 4c-3 0-3 2-3 4s0 4-2 4c2 0 2 2 2 4s0 4 3 4M16 4c3 0 3 2 3 4s0 4 2 4c-2 0-2 2-2 4s0 4-3 4M9 12h.01M12 12h.01M15 12h.01',
  WebSockets: 'M3 8h17l-4-4M21 16H4l4 4',
  'AI agents': 'M5 9h14v11H5zM12 9V5M9 14h.01M15 14h.01M2 13v3M22 13v3M12 4h.01',
  BM25: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21M8 10.5h5',
  'graph-based retrieval': 'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 6l7 2M6.5 8l2 8M16.5 10.5l-6 6',
  'text-to-SQL': 'M3 5h9M7.5 5v9M13 12h7M17 8l4 4-4 4M4 20h16',
  'LLM guardrails': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  'Smart contracts': 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h4',
  Foundry: 'M3 8h13c0 4-3 5-5 5v3h3l2 4H6l2-4h2v-3c-3 0-6-1-7-5zM16 8h5',
};

// Small logo next to a skill name. Decorative: the name is always written beside it.
export default function SkillIcon({ name }) {
  const url = files[`../assets/logos/${LOGOS[name]}.svg`];
  if (url) return <img className="logo" src={url} alt="" width="20" height="20" draggable="false" />;
  if (DRAWN[name]) return <svg className="logo drawn" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={DRAWN[name]} /></svg>;
  return null;
}
