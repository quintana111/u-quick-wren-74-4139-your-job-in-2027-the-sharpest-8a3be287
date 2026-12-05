import { existsSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Locked entry text: exactly one line, exactly 119 characters.
const ENTRY_LINE =
  "By 2027, a junior lawyer's whole job is Ctrl-F-ing the AI's contract for the one clause it hallucinated into existence.";

// Base directory for resolving any relative output location: the folder
// this script lives in, never the process working directory.
function homeDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function againstHome(candidate: string): string {
  return resolve(homeDir(), candidate);
}

function isExistingDir(candidate: string): boolean {
  try {
    return existsSync(candidate) && statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

function nonEmpty(value: string | undefined): value is string {
  return typeof value === "string" && value.length > 0;
}

// Resolution order:
//   1. MAKEFUN_OUTPUT_DIR  -> <dir>/entry.txt
//   2. OUTPUT_PATH         -> used directly
//   3. argv[2]             -> <dir>/entry.txt if a directory, else the file itself
//   4. default             -> /output/entry.txt
function chooseTarget(): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (nonEmpty(outDir)) {
    return join(againstHome(outDir), "entry.txt");
  }

  const outPath = process.env.OUTPUT_PATH;
  if (nonEmpty(outPath)) {
    return againstHome(outPath);
  }

  const cliTarget = process.argv[2];
  if (nonEmpty(cliTarget)) {
    const resolved = againstHome(cliTarget);
    return isExistingDir(resolved) ? join(resolved, "entry.txt") : resolved;
  }

  return "/output/entry.txt";
}

function emitEntry(): void {
  const target = chooseTarget();
  writeFileSync(target, ENTRY_LINE + "\n", "utf8");
}

emitEntry();
