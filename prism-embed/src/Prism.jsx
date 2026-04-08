import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Utility: parse URL search params into props
function getUrlProps() {
  const params = new URLSearchParams(window.location.search)
  return {
    height:         parseFloat(params.get('height'))         || 3.5,
    baseWidth:      parseFloat(params.get('baseWidth'))      || 5.5,
    glow:           parseFloat(params.get('glow'))           || 0.8,
    noise:          parseFloat(params.get('noise'))          || 0.5,
    hueShift:       parseFloat(params.get('hueShift'))       || 0,
    colorFrequency: parseFloat(params.get('colorFrequency')) || 1,
    hoverStrength:  parseFloat(params.get('hoverStrength'))  || 2,
    inertia:        parseFloat(params.get('inertia'))        || 0.09,
    bloom:          parseFloat(params.get('bloom'))          || 1,
    timeScale:      parseFloat(params.get('timeScale'))      || 0.5,
    scale:          parseFloat(params.get('scale'))          || 3.6,
    animationType:  params.get('animationType')              || 'hover',
  }
}

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform float uGlow;
  uniform float uNoise;
  uniform float uHueShift;
  uniform float uColorFrequency;
  uniform float uBloom;
  uniform vec2 uMouse;
  uniform float uHoverStrength;
  uniform float uAspect;

  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  vec3 hsl2rgb(vec3 c) {
    vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0, 0.0, 1.0);
    return c.z + c.y * (rgb-0.5)*(1.0-abs(2.0*c.z-1.0));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(
      mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), u.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
      u.y
    );
  }

  void main() {
    // Mouse influence
    vec2 mouseOffset = (uMouse * 2.0 - 1.0) * uHoverStrength * 0.1;
    vec2 uv = vUv + mouseOffset;

    // Prism light dispersion bands
    float t = uTime * 0.3;
    float bands = 8.0 * uColorFrequency;

    // Create light-bending effect using normal
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);

    // Rainbow dispersion
    float hue = mod(uv.x * bands + uv.y * 2.0 + t + uHueShift / 360.0 + fresnel * 0.5, 1.0);

    // Noise distortion
    float n = noise(uv * 4.0 + vec2(t * 0.5, t * 0.3)) * uNoise;
    hue = mod(hue + n * 0.2, 1.0);

    // Saturation/lightness vary with fresnel and noise
    float sat = 0.8 + fresnel * 0.2;
    float light = 0.5 + n * 0.1;

    vec3 color = hsl2rgb(vec3(hue, sat, light));

    // Glow on edges
    float glowStrength = fresnel * uGlow;
    color += glowStrength * hsl2rgb(vec3(mod(hue + 0.1, 1.0), 1.0, 0.8));

    // Bloom: brighten highlights
    color = mix(color, color * color * (3.0 - 2.0 * color), uBloom * 0.4);

    // Thin specular line
    float specLine = smoothstep(0.48, 0.5, abs(sin(uv.x * 40.0 + t * 2.0))) * 0.3;
    color += specLine * vec3(1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`

export default function PrismMesh({ config }) {
  const meshRef = useRef()
  const materialRef = useRef()
  const mouse = useRef(new THREE.Vector2(0.5, 0.5))
  const smoothMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const { size } = useThree()

  // Geometry: a slightly curved quad (prism-like slab)
  const geometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(
      config.baseWidth,
      config.height,
      0.08,
      32, 32, 1
    )
    // Slightly curve it
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      if (z > 0) {
        pos.setZ(i, z + Math.sin((x / config.baseWidth) * Math.PI) * 0.06)
      }
    }
    geo.computeVertexNormals()
    return geo
  }, [config.baseWidth, config.height])

  const uniforms = useMemo(() => ({
    uTime:           { value: 0 },
    uGlow:           { value: config.glow },
    uNoise:          { value: config.noise },
    uHueShift:       { value: config.hueShift },
    uColorFrequency: { value: config.colorFrequency },
    uBloom:          { value: config.bloom },
    uMouse:          { value: new THREE.Vector2(0.5, 0.5) },
    uHoverStrength:  { value: config.hoverStrength },
    uAspect:         { value: size.width / size.height },
  }), [])

  useEffect(() => {
    const handleMove = (e) => {
      const rect = document.body.getBoundingClientRect()
      mouse.current.set(
        (e.clientX - rect.left) / rect.width,
        1.0 - (e.clientY - rect.top) / rect.height
      )
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  useFrame((state) => {
    if (!materialRef.current) return
    const u = materialRef.current.uniforms

    // Animate time
    u.uTime.value = state.clock.elapsedTime * config.timeScale

    // Smooth mouse with inertia
    smoothMouse.current.lerp(
      config.animationType === 'hover' ? mouse.current : new THREE.Vector2(0.5, 0.5),
      config.inertia
    )
    u.uMouse.value.copy(smoothMouse.current)

    // Auto-animate if not hover
    if (config.animationType === 'scroll' || config.animationType === 'auto') {
      u.uMouse.value.set(
        0.5 + Math.sin(state.clock.elapsedTime * 0.4) * 0.3,
        0.5 + Math.cos(state.clock.elapsedTime * 0.3) * 0.3
      )
    }
  })

  return (
    <mesh ref={meshRef} geometry={geometry} scale={[config.scale / 3.6, config.scale / 3.6, 1]}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.FrontSide}
      />
    </mesh>
  )
}
