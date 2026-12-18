import { cpSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { buildDossier } from "./vendor/makefun-game.ts"

const sourceRoot = dirname(fileURLToPath(import.meta.url))
const assets = ["game", "screenshots"] as const
const kibibyte = 1024
const competitionLimits = {
  game_max_bytes: 48 * kibibyte * kibibyte,
  game_max_files: 993,
  screenshots: {
    max_bytes: 256 * kibibyte,
    max: 4,
  },
  text_max_bytes: 160 * kibibyte,
}

function contains(parent: string, child: string): boolean {
  const offset = relative(parent, child)
  if (isAbsolute(offset)) return false
  return offset !== ".." && !offset.startsWith(".." + sep)
}

function prepareDestination(requested: string): string {
  const location = resolve(requested)
  for (const folder of assets) {
    if (contains(join(sourceRoot, folder), location)) {
      throw new Error("Cannot export into the source " + folder + " tree")
    }
  }
  mkdirSync(location, { recursive: true })
  const destination = realpathSync(location)
  if (destination === realpathSync(sourceRoot)) {
    throw new Error("Nightwatch needs a separate output directory")
  }
  return destination
}

function exportNightwatch(destination: string) {
  for (const folder of assets) {
    const from = join(sourceRoot, folder)
    const to = join(destination, folder)
    if (!lstatSync(from).isDirectory()) {
      throw new Error("Missing asset directory " + folder)
    }
    cpSync(from, to, { recursive: true, force: true })
  }

  // Describe the exact files the scorer will receive, including their ordering.
  const canonical = buildDossier(destination, competitionLimits)
  writeFileSync(join(destination, "dossier.json"), canonical)
  console.log("Nightwatch exported", canonical.byteLength, "dossier bytes")
}

try {
  const output = prepareDestination(process.env.MAKEFUN_OUTPUT_DIR || "out")
  exportNightwatch(output)
} catch (problem) {
  const detail = problem instanceof Error ? problem.message : String(problem)
  console.error("Nightwatch export failed — " + detail)
  process.exitCode = 1
}
