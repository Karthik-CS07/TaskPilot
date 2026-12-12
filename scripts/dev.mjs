import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const processes = [
  spawn(npmCmd, ['--prefix', 'server', 'run', 'dev'], {
    stdio: 'inherit',
    shell: isWindows,
  }),
  spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
    stdio: 'inherit',
    shell: isWindows,
  }),
];

const shutdown = () => {
  for (const child of processes) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
