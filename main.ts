// STOMATA: Keeper of the Last Leaf — handoff program for the make.fun survival bounty.
//
// What lives where:
//   game/         the playable leaf-world, plain static files (open game/index.html offline)
//   screenshots/  the four stills the judges see first, cover first by name
//   vendor/       the platform's dossier library, used exactly as shipped
//
// Running this file performs the whole handoff in three moves:
//   1. stage   — mirror game/ and screenshots/ into the output directory
//   2. audit   — walk the staged tree and refuse early if a platform cap is blown
//   3. seal    — ask the vendored library to summarise the output as dossier.json
//
// The output directory is /output inside the grading container. For a local
// dry run, point MAKEFUN_OUTPUT_DIR at any scratch folder instead:
//   MAKEFUN_OUTPUT_DIR=/tmp/stomata-out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The folder this file sits in; every input is resolved from here so the
// program behaves the same no matter where the caller happens to stand.
const homeDir = dirname(fileURLToPath(import.meta.url));

// Where the finished entry lands. The environment variable wins so a person
// can rehearse the handoff without touching the container's real /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's ceilings, taken from the bounty's gate configuration. Only the
// text ceiling changes the dossier's bytes; the rest exist so an oversized
// entry is refused here, in the open, instead of at judging time.
function gateCaps(): DossierCaps {
  return {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
}

// Mirror one named folder from beside this file into the output directory.
// A missing folder is a broken entry, so it stops the run with a plain word.
function stageFolder(name: string): void {
  const from = join(homeDir, name);
  if (!existsSync(from)) {
    throw new Error(`cannot hand in: the ${name}/ folder is missing beside main.ts`);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

// Recursively list every file under a directory, as paths relative to it.
// Directories themselves are visited but never returned.
function listFilesUnder(root: string, prefix = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...listFilesUnder(root, rel));
    } else {
      found.push(rel);
    }
  }
  return found;
}

// Pre-flight audit of the staged output, in my own order: the entry page
// first, then the stills, then the game tree's shape. Any breach throws and
// the seal step below never runs.
function auditStagedOutput(caps: DossierCaps): void {
  const gameDir = join(outputDir, 'game');
  const pagePath = join(gameDir, 'index.html');
  if (!existsSync(pagePath)) {
    throw new Error('cannot hand in: game/index.html was not staged');
  }
  const pageBytes = statSync(pagePath).size;
  if (pageBytes > INDEX_HTML_MAX_BYTES) {
    throw new Error(`game/index.html is ${pageBytes} bytes, over the ${INDEX_HTML_MAX_BYTES} byte cap`);
  }

  const shotsDir = join(outputDir, 'screenshots');
  const stills = listFilesUnder(shotsDir);
  if (stills.length > DOSSIER_MAX_IMAGES) {
    throw new Error(`${stills.length} screenshots staged, over the ${DOSSIER_MAX_IMAGES} image cap`);
  }
  const shotCap = caps.screenshots?.max_bytes ?? Number.POSITIVE_INFINITY;
  for (const still of stills) {
    const size = statSync(join(shotsDir, still)).size;
    if (size > shotCap) {
      throw new Error(`screenshots/${still} is ${size} bytes, over the ${shotCap} byte cap`);
    }
  }

  const gameFiles = listFilesUnder(gameDir);
  for (const rel of gameFiles) {
    const fullPath = `game/${rel}`;
    if (Buffer.byteLength(fullPath, 'utf8') > GAME_PATH_MAX_BYTES) {
      throw new Error(`path ${fullPath} runs over the ${GAME_PATH_MAX_BYTES} byte path cap`);
    }
  }
  const fileCap = caps.game_max_files ?? Number.POSITIVE_INFINITY;
  if (gameFiles.length > fileCap) {
    throw new Error(`${gameFiles.length} game files staged, over the ${fileCap} file cap`);
  }
}

// The handoff itself, top to bottom: prepare, stage, audit, seal, report.
function handIn(): void {
  const caps = gateCaps();
  mkdirSync(outputDir, { recursive: true });

  stageFolder('game');
  stageFolder('screenshots');

  auditStagedOutput(caps);

  const dossier = buildDossier(outputDir, caps);
  if (dossier.byteLength > DOSSIER_MAX_BYTES) {
    throw new Error(`dossier came to ${dossier.byteLength} bytes, over the ${DOSSIER_MAX_BYTES} byte cap`);
  }
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);

  const rel = relative(process.cwd(), dossierPath);
  console.log(`STOMATA handed in: ${rel} written (${dossier.byteLength} bytes)`);
  console.log('the leaf survives three days, or it does not — the dossier is sealed');
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`handoff refused by the dossier library: ${err.message}`);
  } else if (err instanceof Error) {
    console.error(`handoff failed: ${err.message}`);
  } else {
    console.error('handoff failed for an unknown reason');
  }
  process.exitCode = 1;
}
