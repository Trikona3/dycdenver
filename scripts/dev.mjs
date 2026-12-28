import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const backendDirectory = path.join(root, 'apps/pocketbase');
const executable = process.platform === 'win32' ? 'pocketbase.exe' : 'pocketbase';
const bundledBackend = path.join(backendDirectory, executable);
const processes = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of processes) child.kill();
}

function start(command, args, cwd, env = process.env) {
  const child = spawn(command, args, { cwd, env, stdio: 'inherit', windowsHide: true });
  processes.push(child);
  child.on('error', error => {
    console.error(`Unable to start ${path.basename(command)}: ${error.message}`);
    stop(1);
  });
  child.on('exit', code => stop(code ?? 0));
}

start(existsSync(bundledBackend) ? bundledBackend : executable, [
  'serve', '--http=127.0.0.1:8090', '--encryptionEnv=PB_ENCRYPTION_KEY', '--hooksWatch=false',
], backendDirectory);
start(process.execPath, ['--conditions=development', '--env-file-if-exists=.env', 'server.ts'],
  path.join(root, 'apps/web'), { ...process.env, NODE_ENV: 'development' });

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
