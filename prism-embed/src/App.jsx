import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import PrismMesh from './Prism'

// Read config from URL search params so Framer can customize via iframe src
function getConfig() {
  const params = new URLSearchParams(window.location.search)
  const get = (key, fallback) => {
    const val = params.get(key)
    return val !== null ? parseFloat(val) : fallback
  }
  const getString = (key, fallback) => params.get(key) || fallback

  return {
    height:         get('height', 3.5),
    baseWidth:      get('baseWidth', 5.5),
    glow:           get('glow', 0.8),
    noise:          get('noise', 0.5),
    hueShift:       get('hueShift', 0),
    colorFrequency: get('colorFrequency', 1),
    hoverStrength:  get('hoverStrength', 2),
    inertia:        get('inertia', 0.09),
    bloom:          get('bloom', 1),
    timeScale:      get('timeScale', 0.5),
    scale:          get('scale', 3.6),
    animationType:  getString('animationType', 'hover'),
  }
}

const config = getConfig()

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'transparent' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <PrismMesh config={config} />
        </Suspense>
      </Canvas>
    </div>
  )
}
