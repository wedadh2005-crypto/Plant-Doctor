import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({plugins:[{name:'local-test-only',enforce:'pre',resolveId(source,importer){if(source==='./firebase.js'&&importer?.includes('/src/'))return fileURLToPath(new URL('./mock-firebase.js',import.meta.url));if(source==='firebase/firestore')return fileURLToPath(new URL('./mock-firestore.js',import.meta.url));}},react()]});
