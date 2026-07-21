import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame, useScroll } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshDistortMaterial, Tube } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- 3D MODELS (Custom Procedural) ---

// 1. Coding Model: Voxel Tech Matrix
function CodingModel({ ...props }) {
  const ref = useRef()
  const cubes = useMemo(() => {
    return new Array(15).fill().map(() => ({
      position: [
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
      ],
      scale: Math.random() * 0.3 + 0.1,
      speed: Math.random() * 0.5 + 0.1
    }))
  }, [])

  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.2
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.2
    }
  })

  return (
    <group ref={ref} {...props}>
      {cubes.map((cube, i) => (
        <mesh key={i} position={cube.position} scale={cube.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#00ffcc" metalness={0.9} roughness={0.1} emissive="#003322" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* Central Core */}
      <mesh>
        <icosahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#ffffff" metalness={1} roughness={0} />
      </mesh>
    </group>
  )
}

// 2. Spiritual Model: Ethereal Crystal Core
function SpiritualModel({ ...props }) {
  const outerRef = useRef()
  const innerRef = useRef()

  useFrame((state) => {
    if(outerRef.current) outerRef.current.rotation.y = state.clock.elapsedTime * 0.3
    if(innerRef.current) {
      innerRef.current.rotation.x = state.clock.elapsedTime * 0.5
      innerRef.current.rotation.z = state.clock.elapsedTime * 0.2
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05
      innerRef.current.scale.set(scale, scale, scale)
    }
  })

  return (
    <group {...props}>
      {/* Outer Wireframe Shell */}
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshBasicMaterial color="#8a2be2" wireframe transparent opacity={0.3} />
      </mesh>
      {/* Inner Glowing Distorted Core */}
      <mesh ref={innerRef}>
        <sphereGeometry args={[0.8, 64, 64]} />
        <MeshDistortMaterial color="#8a2be2" emissive="#4b0082" emissiveIntensity={2} roughness={0.2} metalness={0.5} distort={0.4} speed={2} />
      </mesh>
    </group>
  )
}

// 3. Life Stories Model: Flowing Infinity Ribbon
function LifeStoriesModel({ ...props }) {
  const ref = useRef()
  
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(-0.5, 1, 0),
      new THREE.Vector3(0.5, -1, 0),
      new THREE.Vector3(1.5, 0, 0),
      new THREE.Vector3(0.5, 1, 0),
      new THREE.Vector3(-0.5, -1, 0),
      new THREE.Vector3(-1.5, 0, 0), // Loop back
    ], true, 'catmullrom', 0.5)
  }, [])

  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.2
      ref.current.rotation.y = state.clock.elapsedTime * 0.1
    }
  })

  return (
    <group ref={ref} {...props}>
      <Tube args={[curve, 100, 0.15, 16, true]}>
        <meshStandardMaterial color="#ffa500" metalness={0.8} roughness={0.2} emissive="#ff4500" emissiveIntensity={1} />
      </Tube>
    </group>
  )
}

// --- SCENE MANAGEMENT ---
function SceneContent() {
  const scroll = useScroll()
  const codingRef = useRef()
  const spiritRef = useRef()
  const lifeRef = useRef()
  const bgRef = useRef()

  useFrame((state, delta) => {
    const offset = scroll.offset
    
    // Move models based on scroll
    if(codingRef.current) codingRef.current.position.y = THREE.MathUtils.lerp(codingRef.current.position.y, 2 - offset * 12, delta * 2)
    if(spiritRef.current) spiritRef.current.position.y = THREE.MathUtils.lerp(spiritRef.current.position.y, 0 - offset * 12 + 4, delta * 2)
    if(lifeRef.current) lifeRef.current.position.y = THREE.MathUtils.lerp(lifeRef.current.position.y, -2 - offset * 12 + 8, delta * 2)

    // Dynamic Background Color based on scroll
    const colors = [
      new THREE.Color('#050505'), // Coding (Dark/Black)
      new THREE.Color('#100b1a'), // Spiritual (Deep Purple)
      new THREE.Color('#1a100a')  // Life (Warm Dark Brown)
    ]
    
    let targetColor = new THREE.Color()
    if(offset < 0.5) {
      targetColor.lerpColors(colors[0], colors[1], offset * 2)
    } else {
      targetColor.lerpColors(colors[1], colors[2], (offset - 0.5) * 2)
    }
    
    if(bgRef.current) bgRef.current.color.lerp(targetColor, delta)
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 5, 15]} />
      
      <ambientLight intensity={0.3} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow color="#00ffcc" />
      <pointLight position={[-10, -10, -10]} intensity={2} color="#8a2be2" />
      
      <Environment preset="night" />

      <group>
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
          <CodingModel ref={codingRef} />
          <SpiritualModel ref={spiritRef} />
          <LifeStoriesModel ref={lifeRef} />
        </Float>
      </group>

      {/* POST PROCESSING - The mesh3d.gallery look */}
      <EffectComposer multisampling={8}>
        <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={3} height={480} />
        <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} intensity={1.5} mipmapBlur />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0005, 0.0012]} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  )
}

// --- HTML OVERLAY ---
function Overlay() {
  return (
    <Scroll html style={{ width: '100%' }}>
      <div style={{ position: 'relative' }}>
        
        {/* Hero Section */}
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 8vw, 6rem)', margin: 0, fontWeight: 800, letterSpacing: '-0.05em', color: 'white', textTransform: 'uppercase' }}>Coding_Momentumm</h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)', opacity: 0.8, color: '#00ffcc', letterSpacing: '0.2em', marginTop: '10px' }}>Where Logic Meets Soul</p>
        </section>

        {/* Coding Section */}
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '10vw', paddingRight: '40vw' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#00ffcc', textShadow: '0 0 20px rgba(0,255,204,0.5)' }}>The Code</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
            Building logic, breaking boundaries. Dive into tutorials, web development, and the architecture of the digital world. Syntax becomes poetry.
          </p>
        </section>

        {/* Spiritual Section */}
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', paddingRight: '10vw', paddingLeft: '40vw', textAlign: 'right' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#8a2be2', textShadow: '0 0 20px rgba(138,43,226,0.5)' }}>The Spirit</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
            Beyond the screen lies the mind. Explore spirituality, mindfulness, and the deeper frequencies of life. Connect with the universe within.
          </p>
        </section>

        {/* Life Stories Section */}
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingLeft: '20vw', paddingRight: '20vw', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#ffa500', textShadow: '0 0 20px rgba(255,165,0,0.5)' }}>The Journey</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
            Real-life experiences, lessons learned, and stories that shape who we are. This is the momentum of life, flowing endlessly forward.
          </p>
          <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" style={{ marginTop: '30px', padding: '15px 30px', background: 'transparent', border: '1px solid white', color: 'white', textDecoration: 'none', fontSize: '1rem', letterSpacing: '0.1em', transition: 'all 0.3s', pointerEvents: 'all' }}>
            VISIT CHANNEL
          </a>
        </section>

      </div>
    </Scroll>
  )
}

// --- MAIN APP EXPORT ---
export default function App() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]}>
      <ScrollControls pages={4} damping={0.2} style={{ width: '100%', height: '100%' }}>
        <SceneContent />
        <Overlay />
      </ScrollControls>
    </Canvas>
  )
}
