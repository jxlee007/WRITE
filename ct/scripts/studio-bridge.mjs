import path from 'path';
import { execFileSync, spawn } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const APP_DIR = path.resolve(REPO_ROOT, 'story-wiki/app');
export const CT_DIR = path.resolve(REPO_ROOT, 'ct');
export const RENDERS_DIR = path.resolve(CT_DIR, 'renders');
export const MANIFEST_PATH = path.resolve(CT_DIR, 'manifest.json');

export async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    try {
      return await import('@playwright/test');
    } catch {
      const localPlaywrightPath = path.resolve(
        REPO_ROOT,
        'story-wiki/app/node_modules/@playwright/test/index.mjs',
      );
      return await import(pathToFileURL(localPlaywrightPath).href);
    }
  }
}

export async function isUrlReachable(targetUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const res = await fetch(targetUrl, { signal: controller.signal });
    await res.arrayBuffer().catch(() => {});
    return res.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function killProcessTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // Process may have already exited
  }
}

export async function ensureDevServer(baseUrl, { logPrefix = '[studio-bridge]' } = {}) {
  if (await isUrlReachable(baseUrl)) {
    return null;
  }

  console.log(
    `${logPrefix} ${baseUrl} unreachable; starting Vite dev server in story-wiki/app...`,
  );
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const serverProc = spawn(npmCmd, ['run', 'dev'], {
    cwd: APP_DIR,
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const recentLogs = [];
  const appendLog = (chunk) => {
    const lines = chunk.toString('utf-8').split(/\r?\n/).filter(Boolean);
    recentLogs.push(...lines);
    if (recentLogs.length > 30) recentLogs.splice(0, recentLogs.length - 30);
  };
  serverProc.stdout?.on('data', appendLog);
  serverProc.stderr?.on('data', appendLog);

  let exited = false;
  let exitCode = null;
  serverProc.once('exit', (code) => {
    exited = true;
    exitCode = code;
  });

  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    if (exited) {
      throw new Error(
        `Dev server exited early (code ${exitCode}). Recent logs:\n${recentLogs.join('\n')}`,
      );
    }
    if (await isUrlReachable(baseUrl)) {
      console.log(`${logPrefix} Dev server ready at ${baseUrl}`);
      return serverProc;
    }
    await new Promise((r) => setTimeout(r, 500));
  }

  killProcessTree(serverProc);
  throw new Error(
    `Timed out after 25s waiting for ${baseUrl} to respond. Recent logs:\n${recentLogs.join('\n')}`,
  );
}
