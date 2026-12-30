import AnomalyDemo from './AnomalyDemo.jsx';
import ChatDemo from './ChatDemo.jsx';
import CompilerDemo from './CompilerDemo.jsx';
import GraphDemo from './GraphDemo.jsx';
import GuardrailDemo from './GuardrailDemo.jsx';
import VaultDemo from './VaultDemo.jsx';
import CleanerScene from './scenes/CleanerScene.jsx';
import GenieScene from './scenes/GenieScene.jsx';
import ModelgateScene from './scenes/ModelgateScene.jsx';
import WalletScene from './scenes/WalletScene.jsx';
import './demos.css';
import './scenes/scenes.css';

// Keys used by the `demo` field in src/data/projects.js
export const demos = {
  anomaly: AnomalyDemo,
  graph: GraphDemo,
  compiler: CompilerDemo,
  vault: VaultDemo,
  guardrail: GuardrailDemo,
  chat: ChatDemo,
  wallet: WalletScene,
  genie: GenieScene,
  modelgate: ModelgateScene,
  cleaner: CleanerScene,
};
