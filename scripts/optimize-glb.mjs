// Usage: npm run glb -- assets-src/model.glb public/models/model.glb
// Meshopt geometry compression + WebP textures (max 2048px) + dedup/prune/weld.
import { execFileSync } from 'node:child_process'
const [input, output] = process.argv.slice(2)
if (!input || !output) {
  console.error('Usage: npm run glb -- <input.glb|gltf> <output.glb>')
  process.exit(1)
}
execFileSync(
  'npx',
  ['gltf-transform', 'optimize', input, output, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '2048'],
  { stdio: 'inherit' },
)
