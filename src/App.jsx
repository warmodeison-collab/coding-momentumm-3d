import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshTransmissionMaterial, useScroll, Sparkles, MeshWobbleMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- HYPER-REALISTIC & OPTIMIZED 3D MODELS ---

// 1. Coding Model
function CodingModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.4
      ref.current.rotation.x = state.clock.elapsedTime * 0.15
    }
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        {/* Reduced poly count for smoothness */}
        <icosahedronGeometry args={[1, 2]} />
        <MeshWobbleMaterial color="#00ffcc" metalness={1} roughness={0.05} emissive="#003322" emissiveIntensity={1} factor={1.5} speed={1} />
      </mesh>
      <Sparkles count={30} scale={4} size={4} speed={0.4} color="#00ffcc" />
    </group>
  )
}

// 2. Spiritual Model: Optimized Glass Crystal
function SpiritualModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.2
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <octahedronGeometry args={[1.5, 0]} />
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
          samples={4} // Massively optimized for speed
          resolution={128} 
        />
      </mesh>
      <Sparkles count={25} scale={5} size={6} speed={0.3} color="#8a2be2" />
    </group>
  )
}

// 3. Life/Music Model
function LifeMusicModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.z = state.clock.elapsedTime * 0.3
    if(ref.current) ref.current.rotation.x = state.clock.elapsedTime * 0.1
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        {/* Reduced segments for smoothness */}
        <torusKnotGeometry args={[1, 0.3, 100, 16]} />
        <meshStandardMaterial color="#ffa500" metalness={1} roughness={0.1} emissive="#ff4500" emissiveIntensity={1.5} />
      </mesh>
      <Sparkles count={20} scale={4} size={5} speed={0.5} color="#ffa500" />
    </group>
  )
}

// --- SCENE MANAGEMENT (BUTTERY SMOOTH SCROLL) ---
function SceneContent() {
  const scroll = useScroll()
  const codingRef = useRef()
  const spiritRef = useRef()
  const lifeRef = useRef()
  const bgRef = useRef()

  useFrame((state, delta) => {
    const offset = scroll.offset
    
    // Using MathUtils.damp for framerate-independent smooth scrolling
    if(codingRef.current) codingRef.current.position.y = THREE.MathUtils.damp(codingRef.current.position.y, 2 - offset * 12, 4, delta)
    if(spiritRef.current) spiritRef.current.position.y = THREE.MathUtils.damp(spiritRef.current.position.y, 0 - offset * 12 + 4, 4, delta)
    if(lifeRef.current) lifeRef.current.position.y = THREE.MathUtils.damp(lifeRef.current.position.y, -2 - offset * 12 + 8, 4, delta)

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
    
    if(bgRef.current) bgRef.current.lerp(targetColor, delta * 0.5)
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#020205']} />
      <fog attach="fog" args={['#020205', 8, 20]} />
      
      <ambientLight intensity={0.2} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={4} castShadow color="#00ffcc" />
      <pointLight position={[-10, -10, -10]} intensity={4} color="#8a2be2" />
      <pointLight position={[10, -10, 10]} intensity={2} color="#ffa500" />
      
      <Environment preset="city" />

      <Suspense fallback={null}>
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
          <CodingModel ref={codingRef} />
          <SpiritualModel ref={spiritRef} />
          <LifeMusicModel ref={lifeRef} />
        </Float>
      </Suspense>

      {/* Optimized Post-Processing for 60fps */}
      <EffectComposer multisampling={4}>
        <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={3} height={480} />
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={1.5} mipmapBlur />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0005, 0.0012]} radialModulation={false} modulationOffset={0} />
        <Noise opacity={0.02} />
        <Vignette eskil={false} offset={0.1} darkness={1.2} />
      </EffectComposer>
    </>
  )
}

// --- AUDIO CONTROLLER (Now with Mute/Unmute) ---
function AudioController({ audioRef, isMuted, toggleMute }) {
  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 100 }}>
      <button 
        onClick={toggleMute} 
        style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '12px', borderRadius: '50%', cursor: 'pointer', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', fontSize: '1.2rem', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>
      <audio ref={audioRef} loop>
        <source src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3" type="audio/mp3" />
      </audio>
    </div>
  )
}

// --- YOUTUBE GALLERY ---
function VideoGallery() {
  const videos = [
    { id: "jfKfPfyJRdk", title: "Coding Session: Deep Focus Flow" },
    { id: "inpok4MKVLM", title: "Spiritual Connect: Inner Peace" },
    { id: "WUvTyaaNkzs", title: "Life Journey: Tech & Beyond" }
  ]

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px', marginTop: '40px', maxWidth: '1000px' }}>
      {videos.map(video => (
        <div key={video.id} style={{ width: '300px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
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
          
          <VideoGallery />

        </section>

      </div>
    </Scroll>
  )
}

// --- SPLASH SCREEN (For Music & Logo) ---
function SplashScreen({ onEnter }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#020205', zIndex: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'opacity 1s ease, visibility 1s ease' }}>
      
        {/* LOGO IMAGE - NOW A GLOWING CIRCULAR AURA */}
      <img 
        src="/logo.png" 
        alt="Coding_Momentumm Logo" 
        style={{ 
          width: '180px', 
          height: '180px', 
          marginBottom: '40px', 
          borderRadius: '50%', // Makes it a perfect circle
          objectFit: 'cover', // Prevents the photo from stretching
          border: '2px solid rgba(255,255,255,0.2)', // Subtle glass-like border
          boxShadow: '0 0 60px rgba(138,43,226,0.4), inset 0 0 30px rgba(0,0,0,0.5)', // Glowing purple aura matching the spiritual theme
          filter: 'brightness(1.1) contrast(1.1)' // Slightly enhances the photo colors
        }}
        onError={(e) => { e.target.style.display = 'none' }} 
      />

      <h1 style={{ color: 'white', fontSize: '2rem', marginBottom: '40px', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Coding_Momentumm</h1>
      
      <button 
        onClick={onEnter} 
        style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.5)', color: 'white', padding: '15px 40px', borderRadius: '30px', cursor: 'pointer', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.2em', fontSize: '1rem', textTransform: 'uppercase', transition: 'all 0.3s ease' }}
        onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
        onMouseLeave={(e) => e.target.style.background = 'transparent'}
      >
        Enter Experience
      </button>
    </div>
  )
}

// --- MAIN APP ---
export default function App() {
  const [hasEntered, setHasEntered] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const audioRef = useRef(null)

  const handleEnter = () => {
    setHasEntered(true)
    // Start music immediately upon entering
    if (audioRef.current) {
      audioRef.current.volume = 0.5
      audioRef.current.play()
    }
  }

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play()
      } else {
        audioRef.current.pause()
      }
      setIsMuted(!isMuted)
    }
  }

  return (
    <>
      {/* Splash screen fades out when hasEntered is true */}
      {!hasEntered && <SplashScreen onEnter={handleEnter} />}
      
      {hasEntered && (
        <>
          <AudioController audioRef={audioRef} isMuted={isMuted} toggleMute={toggleMute} />
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
            <ScrollControls pages={4} damping={0.5} style={{ width: '100%', height: '100%' }}>
              <SceneContent />
              <Overlay />
            </ScrollControls>
          </Canvas>
        </>
      )}
    </>
  )
}
