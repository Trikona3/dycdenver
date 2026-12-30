import { spawn } from 'node:child_process';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { parseEnv } from 'node:util';

if (!existsSync('.dev.vars')) {
  const webEnv = existsSync('apps/web/.env') ? parseEnv(readFileSync('apps/web/.env', 'utf8')) : {};
  const values = { AUTH_SECRET: randomBytes(48).toString('base64url'), NODE_ENV: 'development', TURNSTILE_SECRET_KEY: webEnv.TURNSTILE_SECRET_KEY || process.env.TURNSTILE_SECRET_KEY || '' };
  writeFileSync('.dev.vars', Object.entries(values).map(([key, value]) => `${key}=${JSON.stringify(value)}`).join('\n'), { mode: 0o600 });
}
function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = process.platform === 'win32' ? spawn('powershell.exe', ['-NoProfile', '-Command', `${command}.cmd ${args.join(' ')}`], { stdio: 'inherit', windowsHide: true }) : spawn(command, args, { stdio: 'inherit' });
    process.once('SIGINT', () => child.kill()); process.once('SIGTERM', () => child.kill());
    child.on('error', reject); child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)));
  });
}
await run('npm', ['run', 'build:cloudflare']);
await run('npm', ['run', 'db:migrate:local']);
await run('npx', ['wrangler@4.176.0', 'dev', '--port', '3000']);
