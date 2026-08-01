import { spawnSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const cwd = path.resolve(__dirname, '..')
const outFile = path.join(cwd, 'build_out.txt')
const markerFile = path.join(cwd, 'build_marker.txt')

const res = spawnSync('npm', ['run', 'build', '--silent'], { cwd, shell: true, encoding: 'utf8' })
const out = (res.stdout || '') + (res.stderr || '')
try {
  fs.writeFileSync(outFile, out, 'utf8')
  fs.writeFileSync(markerFile, res.status === 0 ? 'BUILD_OK' : 'BUILD_FAIL', 'utf8')
} catch (e) {
  console.error('Failed writing build output files', e)
  process.exit(2)
}
process.exit(res.status === null ? 1 : res.status)
