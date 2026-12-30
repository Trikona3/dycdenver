import { spawnSync } from 'node:child_process';
const explicit = process.argv.includes('--production');
const ci = process.env.WORKERS_CI === '1';
if (!explicit && !(ci && process.env.WORKERS_CI_BRANCH === 'main')) {
  console.log('Production migrations skipped outside the main production deployment.');
} else {
  console.log('Applying pending Cloudflare D1 migrations before deployment.');
  const command = 'npx wrangler@4.176.0 d1 migrations apply om-yoga-denver-submissions --remote';
  const result = process.platform === 'win32'
    ? spawnSync('powershell.exe', ['-NoProfile', '-Command', command.replace(/^npx /, 'npx.cmd ')], { stdio: 'inherit', windowsHide: true })
    : spawnSync('npx', ['wrangler@4.176.0', 'd1', 'migrations', 'apply', 'om-yoga-denver-submissions', '--remote'], { stdio: 'inherit' });
  if (result.error || result.status !== 0) {
    console.error('Database migration failed. Deployment stopped. The Cloudflare build token needs D1 Edit permission.');
    process.exitCode = 1;
  }
}
