const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

function commandExists(command) {
  return new Promise((resolve) => {
    const child = spawn('which', [command], { stdio: ['ignore', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      resolve(code === 0 && stdout.trim().length > 0 ? stdout.trim() : null);
    });

    child.on('error', () => {
      resolve(null);
    });
  });
}

async function detectRuntime() {
  const candidates = [
    '/opt/homebrew/bin/wine',
    '/usr/local/bin/wine',
    '/opt/homebrew/bin/wine64',
    '/usr/local/bin/wine64',
    'wine',
    'wine64'
  ];

  let winePath = null;
  let wine64Path = null;
  let winetricksPath = null;

  for (const candidate of candidates) {
    if (candidate === 'wine' || candidate === 'wine64') {
      const result = await commandExists(candidate);
      if (result) {
        if (candidate === 'wine') winePath = result;
        if (candidate === 'wine64') wine64Path = result;
      }
      continue;
    }

    if (fs.existsSync(candidate)) {
      winePath = candidate;
      break;
    }
  }

  if (!winePath) {
    winePath = await commandExists('wine');
  }

  if (!wine64Path) {
    wine64Path = await commandExists('wine64');
  }

  if (!winetricksPath) {
    winetricksPath = await commandExists('winetricks');
  }

  return {
    available: Boolean(winePath || wine64Path),
    winePath: winePath || wine64Path || null,
    wine64Path,
    winetricksPath,
    prefixPath: path.join(os.homedir(), 'Library', 'Application Support', 'MacIntelGameLoader', 'wine-prefix')
  };
}

function buildEnvironment(runtime, options = {}) {
  const prefixPath = options.dedicatedPrefix === false
    ? path.join(os.homedir(), 'Library', 'Application Support', 'MacIntelGameLoader', 'shared-prefix')
    : runtime.prefixPath;

  const env = { ...process.env };
  env.WINEPREFIX = prefixPath;
  env.WINEDLLOVERRIDES = 'winemenubuilder.exe=d';

  if (options.graphicsPreset === 'quality') {
    env.__GL_SHADER_DISK_CACHE = '1';
  }

  if (options.graphicsPreset === 'low-latency') {
    env.MESA_VK_WSI_PRESENT_MODE = 'mailbox';
  }

  if (options.dxvkMode) {
    env.DXVK_STATE_CACHE = '0';
    env.VKD3D_CONFIG = 'dxr,dxvk';
  }

  if (options.virtualDesktop) {
    env.WINE_VIRTUAL_DESKTOP = '1';
  }

  return { prefixPath, env };
}

async function launchExecutable(exePath, options = {}) {
  if (!exePath || typeof exePath !== 'string') {
    return { success: false, error: 'No EXE path provided.' };
  }

  if (!fs.existsSync(exePath)) {
    return { success: false, error: `EXE not found: ${exePath}` };
  }

  const runtime = await detectRuntime();
  if (!runtime.available) {
    return {
      success: false,
      error: 'Wine is not installed. Install it via: brew install --cask wine-stable'
    };
  }

  const executable = exePath.trim();
  const { prefixPath, env } = buildEnvironment(runtime, options);

  fs.mkdirSync(prefixPath, { recursive: true });

  const wineBinary = runtime.wine64Path || runtime.winePath;
  const child = spawn(wineBinary, [executable], {
    env,
    stdio: 'inherit',
    detached: false
  });

  child.on('error', (error) => {
    console.error(error);
  });

  return {
    success: true,
    command: `${wineBinary} "${executable}"`,
    prefixPath,
    pid: child.pid
  };
}

module.exports = {
  detectRuntime,
  launchExecutable
};
