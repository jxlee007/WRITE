#!/usr/bin/env node
/**
 * Deterministic 24fps MP4 Animatic Renderer (Antigravity Render CLI)
 *
 * Usage:
 *   node ct/scripts/render-animatic.mjs --scene civil-pilot-animatic --fps 24 --width 1920 --height 1080
 *
 * Connects to Storypedia Studio via headless Chromium (Playwright), calls
 * `window.__STORYPEDIA_STUDIO__.beginCapture` / `captureFrame(t)` / `endCapture`,
 * pipes PNG frames into `ffmpeg-static` (H.264 / yuv420p / +faststart), verifies
 * output size (< 15 MB), and registers the render in `ct/manifest.json`.
 */

import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import ffmpegPath from 'ffmpeg-static';
import {
  CT_DIR,
  MANIFEST_PATH,
  REPO_ROOT,
  ensureDevServer,
  killProcessTree,
  loadPlaywright,
} from './studio-bridge.mjs';

const MAX_OUTPUT_BYTES = 15 * 1024 * 1024;

function parseArgs(argv) {
  const args = {
    scene: 'civil-pilot-animatic',
    fps: 24,
    width: 1920,
    height: 1080,
    out: 'ct/renders/civil_pilot_animatic_24fps.mp4',
    look: 'semantic',
    grid: false,
    url: 'http://127.0.0.1:3000',
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--scene' && argv[i + 1]) args.scene = argv[++i];
    else if (token === '--fps' && argv[i + 1]) args.fps = Number(argv[++i]);
    else if (token === '--width' && argv[i + 1]) args.width = Number(argv[++i]);
    else if (token === '--height' && argv[i + 1]) args.height = Number(argv[++i]);
    else if (token === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (token === '--look' && argv[i + 1]) args.look = argv[++i];
    else if (token === '--grid') args.grid = true;
    else if (token.startsWith('--grid=')) {
      args.grid = token.slice('--grid='.length) !== 'false';
    } else if (token === '--url' && argv[i + 1]) args.url = argv[++i];
  }

  if (!Number.isFinite(args.fps) || args.fps <= 0) {
    throw new Error(`Invalid --fps value: ${args.fps}`);
  }
  if (!Number.isInteger(args.width) || args.width <= 0) {
    throw new Error(`Invalid --width value: ${args.width}`);
  }
  if (!Number.isInteger(args.height) || args.height <= 0) {
    throw new Error(`Invalid --height value: ${args.height}`);
  }

  return args;
}

function writeFrameWithBackpressure(stream, chunk) {
  return new Promise((resolve, reject) => {
    if (stream.write(chunk)) {
      resolve();
      return;
    }
    const cleanup = () => {
      stream.off('drain', onDrain);
      stream.off('error', onError);
      stream.off('close', onClose);
    };
    const onDrain = () => {
      cleanup();
      resolve();
    };
    const onError = (err) => {
      cleanup();
      reject(err);
    };
    const onClose = () => {
      cleanup();
      reject(new Error('ffmpeg stdin closed before drain'));
    };
    stream.once('drain', onDrain);
    stream.once('error', onError);
    stream.once('close', onClose);
  });
}

function spawnFfmpeg(outAbsPath, fps) {
  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    throw new Error(`ffmpeg-static binary not found at: ${ffmpegPath}`);
  }

  const ffmpegArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-framerate', String(fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-preset', 'medium',
    '-crf', '23',
    '-movflags', '+faststart',
    outAbsPath,
  ];

  const proc = spawn(ffmpegPath, ffmpegArgs, {
    stdio: ['pipe', 'ignore', 'pipe'],
  });

  const stderrLines = [];
  proc.stderr?.on('data', (chunk) => {
    const lines = chunk.toString('utf-8').split(/\r?\n/).filter(Boolean);
    stderrLines.push(...lines);
    if (stderrLines.length > 40) {
      stderrLines.splice(0, stderrLines.length - 40);
    }
  });

  const done = new Promise((resolve, reject) => {
    proc.once('error', reject);
    proc.once('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `ffmpeg exited with code ${code}. Recent stderr:\n${stderrLines.join('\n')}`,
          ),
        );
      }
    });
  });

  return { proc, done };
}

async function main() {
  const { scene, fps, width, height, out, look, grid, url } = parseArgs(
    process.argv.slice(2),
  );
  const { chromium } = await loadPlaywright();

  const outAbsPath = path.isAbsolute(out) ? out : path.resolve(REPO_ROOT, out);
  fs.mkdirSync(path.dirname(outAbsPath), { recursive: true });

  const baseUrl = url.replace(/\/+$/, '');
  const targetUrl = `${baseUrl}/studio?tab=stage&scene=${encodeURIComponent(scene)}`;

  let devServer = null;
  let browser = null;
  let page = null;
  let captureActive = false;
  let duration = 0;
  let totalFrames = 0;

  try {
    devServer = await ensureDevServer(baseUrl, { logPrefix: '[render-animatic]' });

    console.log(`[render-animatic] Connecting to ${targetUrl}`);
    browser = await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'],
    });

    page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(`[render-animatic][browser console.error] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      console.error(
        `[render-animatic][browser pageerror] ${err instanceof Error ? err.stack || err.message : String(err)}`,
      );
    });

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 });

    await page.waitForFunction(
      () =>
        Boolean(
          window.__STORYPEDIA_STUDIO__ &&
            typeof window.__STORYPEDIA_STUDIO__.beginCapture === 'function' &&
            typeof window.__STORYPEDIA_STUDIO__.captureFrame === 'function' &&
            typeof window.__STORYPEDIA_STUDIO__.endCapture === 'function' &&
            window.__STORYPEDIA_STUDIO__.isReady(),
        ),
      { timeout: 20000 },
    );

    duration = await page.evaluate((mode) => {
      window.__STORYPEDIA_STUDIO__.setLookMode(mode);
      return window.__STORYPEDIA_STUDIO__.getDuration();
    }, look);

    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Invalid scene duration returned by Studio bridge: ${duration}`);
    }

    totalFrames = Math.round(duration * fps);
    if (totalFrames <= 0) {
      throw new Error(`Computed non-positive frame count: ${totalFrames}`);
    }

    console.log(
      `[render-animatic] Rendering ${totalFrames} frames (${duration.toFixed(2)}s @ ${fps}fps, ${width}x${height}, look=${look}, grid=${grid}) -> ${outAbsPath}`,
    );

    await page.evaluate(
      ({ w, h, showGrid }) => {
        window.__STORYPEDIA_STUDIO__.beginCapture(w, h, { showGrid });
      },
      { w: width, h: height, showGrid: grid },
    );
    captureActive = true;

    const { proc: ffmpeg, done: ffmpegDone } = spawnFfmpeg(outAbsPath, fps);
    // Attach no-op handler on stdin errors so early ffmpeg exit surfaces via ffmpegDone
    ffmpeg.stdin.on('error', () => {});

    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      const dataUrl = await page.evaluate(
        (timeSec) => window.__STORYPEDIA_STUDIO__.captureFrame(timeSec),
        t,
      );
      if (!dataUrl || typeof dataUrl !== 'string') {
        throw new Error(`captureFrame(${t}) returned empty frame at index ${i}`);
      }
      const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      const frameBuffer = Buffer.from(base64, 'base64');
      await writeFrameWithBackpressure(ffmpeg.stdin, frameBuffer);

      if ((i + 1) % fps === 0 || i === totalFrames - 1) {
        console.log(
          `[render-animatic] Encoded frame ${i + 1}/${totalFrames} (t=${t.toFixed(2)}s)`,
        );
      }
    }

    ffmpeg.stdin.end();
    await ffmpegDone;
  } finally {
    if (captureActive && page) {
      await page
        .evaluate(() => {
          window.__STORYPEDIA_STUDIO__?.endCapture?.();
        })
        .catch(() => {});
    }
    if (browser) {
      await browser.close();
    }
    if (devServer) {
      console.log('[render-animatic] Stopping spawned dev server...');
      killProcessTree(devServer);
    }
  }

  if (!fs.existsSync(outAbsPath)) {
    throw new Error(`Expected output video was not created at ${outAbsPath}`);
  }
  const stats = fs.statSync(outAbsPath);
  const sizeMb = stats.size / (1024 * 1024);
  if (stats.size === 0) {
    throw new Error(`Output video is empty (0 bytes): ${outAbsPath}`);
  }
  if (stats.size >= MAX_OUTPUT_BYTES) {
    throw new Error(
      `Output video exceeds 15 MB limit (${sizeMb.toFixed(2)} MB): ${outAbsPath}`,
    );
  }

  const relPathFromCt = path.relative(CT_DIR, outAbsPath).replace(/\\/g, '/');
  console.log(
    `[render-animatic] Wrote ${totalFrames} frames (${duration.toFixed(2)}s @ ${fps}fps, ${sizeMb.toFixed(2)} MB) -> ct/${relPathFromCt}`,
  );

  if (fs.existsSync(MANIFEST_PATH)) {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    const entries = Array.isArray(manifest.entries) ? manifest.entries : [];
    const sceneEntry = entries.find((e) => e.id === scene);
    const entryId = `${scene}-24fps`;
    const nowIso = new Date().toISOString();

    const updatedEntry = {
      id: entryId,
      title: `${sceneEntry?.title || scene} — 24fps Blocking Animatic`,
      type: 'render',
      path: relPathFromCt,
      storySlug: sceneEntry?.storySlug ?? null,
      shotId: 'ALL',
      durationSec: duration,
      resolution: `${width}x${height}`,
      tags: ['24fps', 'h264', 'hyperframes-seekable', 'blocking-animatic'],
      notes: `Deterministic ${fps}fps H.264 blocking animatic (${totalFrames} frames, ${sizeMb.toFixed(2)} MB, look=${look}) rendered via headless Chromium and ffmpeg-static.`,
      updatedAt: nowIso,
    };

    const existingIdx = entries.findIndex((e) => e.id === entryId);
    if (existingIdx >= 0) {
      entries[existingIdx] = updatedEntry;
    } else {
      entries.push(updatedEntry);
    }
    manifest.entries = entries;
    manifest.updatedAt = nowIso;
    fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`[render-animatic] Registered ${entryId} in ct/manifest.json`);
  }
}

main().catch((err) => {
  console.error(
    '[render-animatic] Failed:',
    err instanceof Error ? err.message : err,
  );
  process.exit(1);
});
