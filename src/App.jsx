import React, { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshTransmissionMaterial, useScroll, Sparkles, MeshWobbleMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- HYPER-REALISTIC 3D MODELS ---

// 1. Coding Model: Iridescent Tech Core
function CodingModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5
      ref.current.rotation.x = state.clock.elapsedTime * 0.2
    }
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <icosahedronGeometry args={[1, 4]} />
        {/* Wobble material gives it a liquid-metal, high-end tech feel */}
        <MeshWobbleMaterial color="#00ffcc" metalness={1} roughness={0.05} emissive="#003322" emissiveIntensity={1} factor={2} speed={1} />
      </mesh>
      <Sparkles count={80} scale={4} size={4} speed={0.5} color="#00ffcc" />
    </group>
  )
}

// 2. Spiritual Model: Real Glass Ethereal Crystal (No safer approach)
function SpiritualModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.3
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <octahedronGeometry args={[1.5, 0]} />
        {/* MeshTransmissionMaterial is the highest quality glass in Three.js */}
        <MeshTransmissionMaterial 
          color="#ffffff" 
          transmission={1} 
          thickness={2} 
          roughness={0} 
          ior={2.5} 
          chromaticAberration={0.1} 
          anisotropy={0.1} 
          distortion={0.5} 
          distortionScale={0.3} 
          temporalDistortion={0.2} 
          emissive="#8a2be2" 
          emissiveIntensity={0.2} 
        />
      </mesh>
      <Sparkles count={60} scale={5} size={6} speed={0.4} color="#8a2be2" />
    </group>
  )
}

// 3. Life/Music Model: Chromed Infinity Ring
function LifeMusicModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.z = state.clock.elapsedTime * 0.4
    if(ref.current) ref.current.rotation.x = state.clock.elapsedTime * 0.1
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <torusKnotGeometry args={[1, 0.3, 200, 32]} />
        <meshStandardMaterial color="#ffa500" metalness={1} roughness={0.1} emissive="#ff4500" emissiveIntensity={1.5} />
      </mesh>
      <Sparkles count={50} scale={4} size={5} speed={0.6} color="#ffa500" />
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
    
    if(codingRef.current) codingRef.current.position.y = THREE.MathUtils.lerp(codingRef.current.position.y, 2 - offset * 12, delta * 2)
    if(spiritRef.current) spiritRef.current.position.y = THREE.MathUtils.lerp(spiritRef.current.position.y, 0 - offset * 12 + 4, delta * 2)
    if(lifeRef.current) lifeRef.current.position.y = THREE.MathUtils.lerp(lifeRef.current.position.y, -2 - offset * 12 + 8, delta * 2)

    const colors = [
      new THREE.Color('#020205'), 
      new THREE.Color('#0a0510'), 
      new THREE.Color('#100805')  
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
      <color ref={bgRef} attach="background" args={['#020205']} />
      <fog attach="fog" args={['#020205', 8, 20]} />
      
      <ambientLight intensity={0.2} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={4} castShadow color="#00ffcc" />
      <pointLight position={[-10, -10, -10]} intensity={4} color="#8a2be2" />
      <pointLight position={[10, -10, 10]} intensity={2} color="#ffa500" />
      
      {/* Environment provides the reflections for the glass and metal */}
      <Environment preset="city" />

      <group>
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
          <CodingModel ref={codingRef} />
          <SpiritualModel ref={spiritRef} />
          <LifeMusicModel ref={lifeRef} />
        </Float>
      </group>

      <EffectComposer multisampling={16}>
        <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={4} height={480} />
        <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} intensity={2.5} mipmapBlur />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0005, 0.0012]} radialModulation={false} modulationOffset={0} />
        <Noise opacity={0.03} />
        <Vignette eskil={false} offset={0.1} darkness={1.2} />
      </EffectComposer>
    </>
  )
}

// --- AUDIO CONTROLLER ---
function AudioController() {
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef(null)

  const toggleAudio = () => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setPlaying(!playing)
    }
  }

  return (
    <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 100 }}>
      <button 
        onClick={toggleAudio} 
        style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '12px 24px', borderRadius: '30px', cursor: 'pointer', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em', fontSize: '0.9rem' }}
      >
        {playing ? '🔇 Mute Ambient' : '🔊 Play Ambient'}
      </button>
      <audio ref={audioRef} loop>
        <source src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3" type="audio/mp3" />
      </audio>
    </div>
  )
}

// --- API-LESS YOUTUBE GALLERY ---
function VideoGallery() {
  // DEMO VIDEOS: I set these up for you. To use your own later, 
  // just replace the ID with your YouTube video ID (the part after "v=" in the URL).
  const videos = [
    { id: "jfKfPfyJRdk", title: "Coding Session: Deep Focus Flow" },
    { id: "inpok4MKVLM", title: "Spiritual Connect: Inner Peace" },
    { id: "WUvTyaaNkzs", title: "Life Journey: Tech & Beyond" }
  ]

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px', marginTop: '40px', maxWidth: '1000px' }}>
      {videos.map(video => (
        <div key={video.id} style={{ width: '300px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', transition: 'transform 0.3s ease', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'white' }}>
            <img src={`https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`} alt={video.title} style={{ width: '100%', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} />
            <p style={{ marginTop: '12px', fontSize: '0.95rem', fontWeight: 500, opacity: 0.9 }}>{video.title}</p>
          </a>
        </div>
      ))}
    </div>
  )
}

// --- HTML OVERLAY ---
function Overlay() {
  return (
    <Scroll html style={{ width: '100%' }}>
      <div style={{ position: 'relative' }}>
        
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h1 style={{ fontSize: 'clamp(2.5rem, 10vw, 7rem)', margin: 0, fontWeight: 800, letterSpacing: '-0.05em', color: 'white', textTransform: 'uppercase' }}>Coding_Momentumm</h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)', opacity: 0.7, color: '#00ffcc', letterSpacing: '0.3em', marginTop: '10px', textTransform: 'uppercase' }}>Where Logic Meets Soul</p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '10vw', paddingRight: '40vw' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 6vw, 5rem)', color: '#00ffcc', textShadow: '0 0 30px rgba(0,255,204,0.6)', margin: 0 }}>The Code</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>
            Building logic, breaking boundaries. Dive into tutorials, web development, and the architecture of the digital world. Syntax becomes poetry.
          </p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', paddingRight: '10vw', paddingLeft: '40vw', textAlign: 'right' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 6vw, 5rem)', color: '#8a2be2', textShadow: '0 0 30px rgba(138,43,226,0.6)', margin: 0 }}>The Spirit</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>
            Beyond the screen lies the mind. Explore spirituality, mindfulness, and the deeper frequencies of life. Connect with the universe within.
          </p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingLeft: '20vw', paddingRight: '20vw', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 6vw, 5rem)', color: '#ffa500', textShadow: '0 0 30px rgba(255,165,0,0.6)', margin: 0 }}>The Journey</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>
            Real-life experiences, lessons learned, and stories that shape who we are. This is the momentum of life, flowing endlessly forward.
          </p>
          
          {/* YOUTUBE VIDEOS INJECTED HERE */}
          <VideoGallery />

        </section>

      </div>
    </Scroll>
  )
}

export default function App() {
  return (
    <>
      <AudioController />
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true }}>
        <ScrollControls pages={4} damping={0.2} style={{ width: '100%', height: '100%' }}>
          <SceneContent />
          <Overlay />
        </ScrollControls>
      </Canvas>
    </>
  )
}
