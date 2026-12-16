import type { QualityTier } from '../../../core/quality'
import { CameraRig } from './CameraRig'
import { Hall } from './Hall'
import { Courtyard } from './Courtyard'
import { Basin } from './Basin'
import { Spray, Water } from './Water'
import { Floaters } from './Floaters'

/** Hotel Ondina: reception hall → courtyard → the pool that opens. All procedural. */
export default function PoolScene({ tier }: { tier: QualityTier }) {
  const high = tier === 'high'
  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#f6e2c8', 28, 260]} />
      <hemisphereLight args={['#dff1ff', '#d99a70', 1.5]} />
      <directionalLight position={[-35, 80, 45]} intensity={2.4} color="#fff1dc" />
      <ambientLight intensity={0.25} />
      <Hall />
      <Courtyard rich={high} />
      <Basin />
      <Water detail={high ? 'high' : 'low'} />
      <Spray count={high ? 900 : 360} />
      <Floaters />
    </>
  )
}
