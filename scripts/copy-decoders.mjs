// Self-host the Draco decoder (no third-party CDN → GDPR-friendly, cacheable).
import { cpSync, mkdirSync } from 'node:fs'
const src = 'node_modules/three/examples/jsm/libs/draco/gltf/'
mkdirSync('public/draco', { recursive: true })
cpSync(src, 'public/draco', { recursive: true })
console.log('draco decoders → public/draco')
