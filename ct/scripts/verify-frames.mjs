#!/usr/bin/env node
/**
 * Visual Frame Verification & Contact-Sheet Capture CLI (Antigravity Verifier Worker)
 *
 * Usage:
 *   node ct/scripts/verify-frames.mjs --scene civil-pilot-animatic --url http://127.0.0.1:3000
 *
 * Connects to Storypedia Studio via headless Chromium (Playwright), deterministically
 * seeks Start / Mid / End frames for every shot via `window.__STORYPEDIA_STUDIO__`
 * (and `hf-seek`), writes `ct/renders/<scene>_contact_sheet.png`, and registers it
 * inside `ct/manifest.json` for visual Director critique before marking tasks [x].
 */

import fs from 'fs';
import path from 'path';
import { execFileSync, spawn } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const APP_DIR = path.resolve(REPO_ROOT, 'story-wiki/app');
const CT_DIR = path.resolve(REPO_ROOT, 'ct');
const RENDERS_DIR = path.resolve(CT_DIR, 'renders');
const MANIFEST_PATH = path.resolve(CT_DIR, 'manifest.json');

function parseArgs(argv) {
  const args = {
    scene: 'civil-pilot-animatic',
    url: process.env.STUDIO_URL || 'http://127.0.0.1:3000',
    look: 'semantic',
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--scene' && argv[i + 1]) args.scene = argv[++i];
    if (token === '--url' && argv[i + 1]) args.url = argv[++i];
    if (token === '--look' && argv[i + 1]) args.look = argv[++i];
  }
  return args;
}

async function loadPlaywright() {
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

async function isUrlReachable(targetUrl) {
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

function killProcessTree(proc) {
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

async function ensureDevServer(baseUrl) {
  if (await isUrlReachable(baseUrl)) {
    return null;
  }

  console.log(
    `[verify-frames] ${baseUrl} unreachable; starting Vite dev server in story-wiki/app...`,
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
      console.log(`[verify-frames] Dev server ready at ${baseUrl}`);
      return serverProc;
    }
    await new Promise((r) => setTimeout(r, 500));
  }

  killProcessTree(serverProc);
  throw new Error(
    `Timed out after 25s waiting for ${baseUrl} to respond. Recent logs:\n${recentLogs.join('\n')}`,
  );
}

async function main() {
  const { scene, url, look } = parseArgs(process.argv.slice(2));
  const { chromium } = await loadPlaywright();

  const baseUrl = url.replace(/\/+$/, '');
  const targetUrl = `${baseUrl}/studio?tab=stage&scene=${encodeURIComponent(scene)}`;

  let devServer = null;
  let browser = null;

  try {
    devServer = await ensureDevServer(baseUrl);

    console.log(`[verify-frames] Connecting to ${targetUrl}`);
    browser = await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
    });

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(`[verify-frames][browser console.error] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      console.error(
        `[verify-frames][browser pageerror] ${err instanceof Error ? err.stack || err.message : String(err)}`,
      );
    });

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 });

    // Wait for HyperFrames / Storypedia Studio runtime bridge to report ready
    await page.waitForFunction(
      () =>
        Boolean(
          window.__STORYPEDIA_STUDIO__ &&
            typeof window.__STORYPEDIA_STUDIO__.captureContactSheet === 'function' &&
            window.__STORYPEDIA_STUDIO__.isReady(),
        ),
      { timeout: 20000 },
    );

    // Apply requested look mode (semantic | cinematic | clay | wireframe)
    await page.evaluate((mode) => {
      window.__STORYPEDIA_STUDIO__.setLookMode(mode);
    }, look);

    const sheet = await page.evaluate(async () => {
      return await window.__STORYPEDIA_STUDIO__.captureContactSheet();
    });

    if (!sheet || !sheet.dataUrl) {
      throw new Error('captureContactSheet() returned empty image payload');
    }

    const base64 = sheet.dataUrl.replace(/^data:image\/png;base64,/, '');
    fs.mkdirSync(RENDERS_DIR, { recursive: true });
    const filename = `${scene}_contact_sheet.png`;
    const outPath = path.join(RENDERS_DIR, filename);
    fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
    console.log(
      `[verify-frames] Wrote ${sheet.frameCount} keyframes (${sheet.width}x${sheet.height}) -> ct/renders/${filename}`,
    );

    // Register / update contact sheet entry inside ct/manifest.json
    if (fs.existsSync(MANIFEST_PATH)) {
      const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
      const sceneEntry = (manifest.entries || []).find((e) => e.id === scene);
      const entryId = `${scene}-contact-sheet`;
      const nowIso = new Date().toISOString();

      const updatedEntry = {
        id: entryId,
        title: `${sceneEntry?.title || scene} — Keyframe Contact Sheet`,
        type: 'reference',
        path: `renders/${filename}`,
        storySlug: sceneEntry?.storySlug ?? null,
        shotId: 'ALL',
        resolution: `${sheet.width}x${sheet.height}`,
        tags: ['contact-sheet', 'frame-verification', look],
        notes: `Automated ${sheet.frameCount}-frame Start/Mid/End visual verification contact sheet captured via Playwright CLI for Director framing critique.`,
        updatedAt: nowIso,
      };

      const existingIdx = (manifest.entries || []).findIndex((e) => e.id === entryId);
      if (existingIdx >= 0) {
        manifest.entries[existingIdx] = updatedEntry;
      } else {
        manifest.entries.push(updatedEntry);
      }
      manifest.updatedAt = nowIso;
      fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
      console.log(`[verify-frames] Registered ${entryId} in ct/manifest.json`);
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    if (devServer) {
      console.log('[verify-frames] Stopping spawned dev server...');
      killProcessTree(devServer);
    }
  }
}

main().catch((err) => {
  console.error('[verify-frames] Failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
