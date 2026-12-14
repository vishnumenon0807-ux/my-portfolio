import AnomalyDemo from './AnomalyDemo.jsx';
import ChatDemo from './ChatDemo.jsx';
import CompilerDemo from './CompilerDemo.jsx';
import GraphDemo from './GraphDemo.jsx';
import GuardrailDemo from './GuardrailDemo.jsx';
import VaultDemo from './VaultDemo.jsx';
import './demos.css';

// Keys used by the `demo` field in src/data/projects.js
export const demos = {
  anomaly: AnomalyDemo,
  graph: GraphDemo,
  compiler: CompilerDemo,
  vault: VaultDemo,
  guardrail: GuardrailDemo,
  chat: ChatDemo,
};
