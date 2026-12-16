import { useGLTF } from '@react-three/drei'

/**
 * Loads a GLB produced by `npm run glb` (meshopt + Draco capable).
 * Decoders are self-hosted from /draco/ (copied from three on install),
 * so no third-party CDN is contacted – better for privacy/GDPR and caching.
 */
const DRACO_PATH = '/draco/'

export function useCompressedGLTF(path: string) {
  return useGLTF(path, DRACO_PATH, true)
}

useCompressedGLTF.preload = (path: string) => useGLTF.preload(path, DRACO_PATH, true)
