import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const mapSource = readFileSync(join(root, 'src/data/teacher-audio.ts'), 'utf8')
const mapped = [...mapSource.matchAll(/"(\.\/audio\/teacher\/[^" ]+\.mp3)"/g)].map((match) => match[1])
const files = readdirSync(join(root, 'public/audio/teacher'))
const missing = mapped.filter((path) => !statSafe(join(root, 'public', path.slice(2))))
const unexpected = files.filter((file) => !file.endsWith('.mp3'))
const mappedFiles = new Set(mapped.map((path) => path.split('/').at(-1)))
const unreferenced = files.filter((file) => !mappedFiles.has(file))
if (missing.length || unexpected.length || unreferenced.length || mapped.length !== files.length) {
  console.error(JSON.stringify({ mapped: mapped.length, files: files.length, missing, unexpected, unreferenced }))
  process.exit(1)
}
console.log(`Teacher audio OK: ${files.length} MP3 files.`)

function statSafe(path) {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}
