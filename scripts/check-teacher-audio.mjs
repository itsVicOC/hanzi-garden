import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const root = resolve(new URL('..', import.meta.url).pathname)
const mapSource = readFileSync(join(root, 'src/data/teacher-audio.ts'), 'utf8')
const mapped = [...mapSource.matchAll(/"(\.\/audio\/teacher\/[^" ]+\.mp3)"/g)].map((match) => match[1])
const files = readdirSync(join(root, 'public/audio/teacher')).filter((file) => file !== '.gitkeep')
const missing = mapped.filter((path) => !statSafe(join(root, 'public', path.slice(2))))
const unexpected = files.filter((file) => !file.endsWith('.mp3'))
const mappedFiles = new Set(mapped.map((path) => path.split('/').at(-1)))
const unreferenced = files.filter((file) => !mappedFiles.has(file))
const invalid = files.filter((file) => !isValidAudio(join(root, 'public/audio/teacher', file)))
if (mapped.length === 0) {
  console.error('No bundled teacher audio found. Generate valid Tingting MP3 files before release.')
  process.exit(1)
}
if (missing.length || unexpected.length || unreferenced.length || invalid.length || mapped.length !== files.length) {
  console.error(JSON.stringify({ mapped: mapped.length, files: files.length, missing, unexpected, unreferenced, invalid }))
  process.exit(1)
}
console.log(`Teacher audio OK: ${files.length} MP3 files.`)

function isValidAudio(path) {
  const result = spawnSync('ffprobe', [
    '-v', 'error', '-select_streams', 'a:0',
    '-show_entries', 'stream=codec_type', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', path,
  ], { encoding: 'utf8' })
  if (result.status !== 0) return false
  const values = result.stdout.trim().split(/\s+/u)
  const duration = Number(values.find((value) => Number.isFinite(Number(value))))
  return values.includes('audio') && Number.isFinite(duration) && duration > 0.05
}

function statSafe(path) {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}
