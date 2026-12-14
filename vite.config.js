import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is set by the GitHub Pages workflow.
// Use "/" for a <username>.github.io repo, or "/<repo-name>/" for any other repo.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
  test: { environment: 'node' },
});
