// GitHub Pages has no server-side routing, so a refresh on /projects/passvault
// would 404. Copying index.html to 404.html makes Pages serve the app instead,
// and React Router then shows the right page.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
console.log('Copied dist/index.html to dist/404.html');
