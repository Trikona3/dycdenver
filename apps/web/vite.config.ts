import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

const directory = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  server: { port: 3000, host: '127.0.0.1', fs: { strict: true, deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/*.server.*', '**/.server/**'] } },
  environments: { ssr: { build: { rollupOptions: { input: process.env.CLOUDFLARE_BUILD === '1' ? 'server/cloudflare.ts' : 'server/app.ts' } } } },
  optimizeDeps: { entries: ['src/components/**/*.tsx'] },
  build: { emptyOutDir: true },
  resolve: { alias: { '@': path.resolve(directory, 'src') }, extensions: ['.mjs', '.mts', '.ts', '.tsx', '.js', '.jsx', '.json'] },
  plugins: [reactRouter()],
});
