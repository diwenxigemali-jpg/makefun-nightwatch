// The playable archive and the four photographs travel together. Use the kit's
// serializer on the delivered files so its paths and digests describe those bytes.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts'

const source = fileURLToPath(new URL('.', import.meta.url))
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const limits: DossierCaps = {
  game_max_files: 993,
  game_path_max_bytes: 1000,
  game_max_bytes: 48 * 1024 ** 2,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  text_max_bytes: 160 * 1024
}

function inspectPhotographs(): void {
  const folder = join(source, 'screenshots')
  const names = readdirSync(folder).sort()
  if (names.length !== 4) throw Error('Expected the title, watch, victory and defeat photographs in screenshots/.')
  for (const name of names) {
    const file = statSync(join(folder, name))
    if (!file.isFile() || !name.endsWith('.jpg') || file.size > 262144)
      throw Error(`Check screenshots/${name} (${file.size} bytes). Supply a JPEG up to 256 KiB.`)
  }
}

function deliverNightwatch(): void {
  inspectPhotographs()
  mkdirSync(destination, { recursive: true })
  for (const tree of ['game', 'screenshots']) {
    const from = join(source, tree)
    const to = join(destination, tree)
    if (resolve(from) === resolve(to)) throw Error('Choose an output directory separate from the entry.')
    cpSync(from, to, { recursive: true })
  }
  const dossier = buildDossier(destination, limits)
  writeFileSync(join(destination, 'dossier.json'), dossier)
  console.log(`Nightwatch packaged in ${destination} · dossier ${Buffer.byteLength(dossier)} bytes`)
}

try {
  deliverNightwatch()
} catch (problem) {
  const step = problem instanceof DossierError ? 'kit rejected the files' : 'could not assemble the archive'
  console.error(`Nightwatch — ${step} at ${destination}\n${problem instanceof Error ? problem.message : problem}`)
  process.exitCode = 1
}
