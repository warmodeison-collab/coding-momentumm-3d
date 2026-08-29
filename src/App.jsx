import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshTransmissionMaterial, useScroll, Sparkles, MeshWobbleMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- HOOK: DETECT MOBILE ---
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const check = window.matchMedia('(max-width: 768px)').matches || /Mobi|Android/i.test(navigator.userAgent)
    setIsMobile(check)
  }, [])
  return isMobile
}

// --- CUSTOM CURSOR COMPONENT ---
function CustomCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const move = (e) => {
      if (dotRef.current) dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      if (ringRef.current) ringRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    const handleMouseOver = (e) => { if (e.target.closest('button, a, canvas')) setIsHovering(true) }
    const handleMouseOut = (e) => {
      if (e.target.closest('button, a, canvas')) {
        if (!e.relatedTarget || !e.relatedTarget.closest('button, a, canvas')) setIsHovering(false)
      }
    }
    window.addEventListener('mousemove', move)
    document.addEventListener('mouseover', handleMouseOver)
    document.addEventListener('mouseout', handleMouseOut)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('mouseout', handleMouseOut)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} style={{ position: 'fixed', top: 0, left: 0, width: isHovering ? '0px' : '8px', height: isHovering ? '0px' : '8px', backgroundColor: '#00ffcc', borderRadius: '50%', pointerEvents: 'none', zIndex: 9999, marginLeft: isHovering ? '0px' : '-4px', marginTop: isHovering ? '0px' : '-4px', boxShadow: '0 0 10px #00ffcc', transition: 'width 0.2s, height 0.2s, margin 0.2s' }} />
      <div ref={ringRef} style={{ position: 'fixed', top: 0, left: 0, width: isHovering ? '50px' : '30px', height: isHovering ? '50px' : '30px', border: `1px solid ${isHovering ? '#8a2be2' : 'rgba(255,255,255,0.5)'}`, borderRadius: '50%', pointerEvents: 'none', zIndex: 9998, marginLeft: isHovering ? '-25px' : '-15px', marginTop: isHovering ? '-25px' : '-15px', backgroundColor: isHovering ? 'rgba(138,43,226,0.1)' : 'transparent', transition: 'width 0.3s ease, height 0.3s ease, margin 0.3s ease, border-color 0.3s, background-color 0.3s' }} />
    </>
  )
}

// --- SOUND EFFECTS ---
function playTechSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()
  oscillator.connect(gainNode); gainNode.connect(ctx.destination)
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(440, ctx.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1)
  gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
  oscillator.start(); oscillator.stop(ctx.currentTime + 0.2)
}

function playSpiritSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()
  oscillator.connect(gainNode); gainNode.connect(ctx.destination)
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(528, ctx.currentTime)
  gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
  oscillator.start(); oscillator.stop(ctx.currentTime + 1.5)
}

// --- 3D MODELS (Mobile Optimized) ---
function CodingModel({ isMobile, ...props }) {
  const ref = useRef()
  const [hovered, setHovered] = useState(false)
  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.4
      ref.current.rotation.x = state.clock.elapsedTime * 0.15
    }
  })
  return (
    <group ref={ref} {...props}>
      <mesh onClick={playTechSound} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} scale={hovered ? 1.1 : 1}>
        <icosahedronGeometry args={[1, isMobile ? 0 : 2]} />
        <MeshWobbleMaterial color="#00ffcc" metalness={1} roughness={0.05} emissive="#003322" emissiveIntensity={hovered ? 2 : 1} factor={1.5} speed={1} />
      </mesh>
      <Sparkles count={isMobile ? 10 : 30} scale={4} size={4} speed={0.4} color="#00ffcc" />
    </group>
  )
}

function SpiritualModel({ isMobile, ...props }) {
  const ref = useRef()
  const [burst, setBurst] = useState(false)
  const [hovered, setHovered] = useState(false)
  useFrame((state) => { if(ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.2 })
  const handleClick = () => { playSpiritSound(); setBurst(true); setTimeout(() => setBurst(false), 800) }
  
  return (
    <group ref={ref} {...props}>
      <mesh onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} scale={hovered ? 1.1 : 1}>
        <octahedronGeometry args={[1.5, 0]} />
        {isMobile ? (
          // Mobile fallback: Cheaper glowing glass
          <meshStandardMaterial color="#8a2be2" emissive="#4b0082" emissiveIntensity={burst ? 3 : 0.5} roughness={0.1} metalness={0.8} transparent opacity={0.8} />
        ) : (
          // Desktop: Hyper-realistic glass
          <MeshTransmissionMaterial color="#ffffff" transmission={1} thickness={2} roughness={0} ior={2.5} chromaticAberration={0.1} anisotropy={0.1} distortion={0.5} distortionScale={0.3} temporalDistortion={0.2} emissive="#8a2be2" emissiveIntensity={burst ? 3 : 0.2} samples={4} resolution={128} />
        )}
      </mesh>
      <Sparkles count={isMobile ? 15 : 60} scale={burst ? 8 : 5} size={burst ? 10 : 6} speed={burst ? 2 : 0.3} color="#8a2be2" />
    </group>
  )
}

function LifeMusicModel({ isMobile, ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.3
      ref.current.rotation.x = state.clock.elapsedTime * 0.1
    }
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <torusKnotGeometry args={[1, 0.3, isMobile ? 40 : 100, isMobile ? 8 : 16]} />
        <meshStandardMaterial color="#ffa500" metalness={1} roughness={0.1} emissive="#ff4500" emissiveIntensity={1.5} />
      </mesh>
      <Sparkles count={isMobile ? 5 : 20} scale={4} size={5} speed={0.5} color="#ffa500" />
    </group>
  )
}

// --- SCENE MANAGEMENT ---
function SceneContent({ isMobile }) {
  const scroll = useScroll()
  const codingRef = useRef()
  const spiritRef = useRef()
  const lifeRef = useRef()
  const bgRef = useRef()
  const { camera, pointer } = useThree()

  useFrame((state, delta) => {
    const offset = scroll.offset
    if(codingRef.current) codingRef.current.position.y = THREE.MathUtils.damp(codingRef.current.position.y, 2 - offset * 12, 4, delta)
    if(spiritRef.current) spiritRef.current.position.y = THREE.MathUtils.damp(spiritRef.current.position.y, 0 - offset * 12 + 4, 4, delta)
    if(lifeRef.current) lifeRef.current.position.y = THREE.MathUtils.damp(lifeRef.current.position.y, -2 - offset * 12 + 8, 4, delta)

    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.5, 2, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.5, 2, delta)
    camera.lookAt(0, 0, 0)

    const colors = [ new THREE.Color('#020205'), new THREE.Color('#0a0510'), new THREE.Color('#100805') ]
    let targetColor = new THREE.Color()
    if(offset < 0.5) targetColor.lerpColors(colors[0], colors[1], offset * 2)
    else targetColor.lerpColors(colors[1], colors[2], (offset - 0.5) * 2)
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
      
      {/* Mobile doesn't use heavy Environment maps */}
      {!isMobile && <Environment preset="city" />}

      <Suspense fallback={null}>
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
          <CodingModel isMobile={isMobile} ref={codingRef} />
          <SpiritualModel isMobile={isMobile} ref={spiritRef} />
          <LifeMusicModel isMobile={isMobile} ref={lifeRef} />
        </Float>
      </Suspense>

      <EffectComposer multisampling={isMobile ? 0 : 4}>
        {!isMobile && <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={3} height={480} />}
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={isMobile ? 0.8 : 1.5} mipmapBlur />
        {!isMobile && <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0005, 0.0012]} radialModulation={false} modulationOffset={0} />}
        {!isMobile && <Noise opacity={0.02} />}
        <Vignette eskil={false} offset={0.1} darkness={1.2} />
      </EffectComposer>
    </>
  )
}

// --- AUDIO CONTROLLER ---
function AudioController({ audioRef, isMuted, toggleMute }) {
  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 100 }}>
      <button onClick={toggleMute} style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '12px', borderRadius: '50%', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', fontSize: '1.2rem', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title={isMuted ? "Unmute" : "Mute"}>
        {isMuted ? '🔇' : '🔊'}
      </button>
      <audio ref={audioRef} loop><source src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3" type="audio/mp3" /></audio>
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
        <div key={video.id} style={{ width: '300px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', transition: 'transform 0.3s ease' }}>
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
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>Building logic, breaking boundaries. Dive into tutorials, web development, and the architecture of the digital world. Syntax becomes poetry.</p>
        </section>
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', paddingRight: '10vw', paddingLeft: '40vw', textAlign: 'right' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 6vw, 5rem)', color: '#8a2be2', textShadow: '0 0 30px rgba(138,43,226,0.6)', margin: 0 }}>The Spirit</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>Beyond the screen lies the mind. Explore spirituality, mindfulness, and the deeper frequencies of life. Connect with the universe within.</p>
        </section>
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingLeft: '20vw', paddingRight: '20vw', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 6vw, 5rem)', color: '#ffa500', textShadow: '0 0 30px rgba(255,165,0,0.6)', margin: 0 }}>The Journey</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.3rem)', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginTop: '20px' }}>Real-life experiences, lessons learned, and stories that shape who we are. This is the momentum of life, flowing endlessly forward.</p>
          <VideoGallery />
        </section>
      </div>
    </Scroll>
  )
}

// --- SPLASH SCREEN ---
function SplashScreen({ onEnter }) {
  const openBook = () => {
    // Opens the book in a new tab using the hash router
    window.open('#/book', '_blank'); 
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#020205', zIndex: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transition: 'opacity 1s ease, visibility 1s ease' }}>
      <img 
        src="/logo.png" alt="Coding_Momentumm Logo" 
        style={{ width: '180px', height: '180px', marginBottom: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.2)', boxShadow: '0 0 60px rgba(138,43,226,0.4), inset 0 0 30px rgba(0,0,0,0.5)', filter: 'brightness(1.1) contrast(1.1)' }}
        onError={(e) => { e.target.style.display = 'none' }} 
      />
      <h1 style={{ color: 'white', fontSize: '2rem', marginBottom: '40px', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Coding_Momentumm</h1>
      
      <div style={{ display: 'flex', gap: '20px', flexDirection: 'column', alignItems: 'center' }}>
        <button 
          onClick={onEnter} 
          style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.5)', color: 'white', padding: '15px 40px', borderRadius: '30px', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.2em', fontSize: '1rem', textTransform: 'uppercase', transition: 'all 0.3s ease' }}
          onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={(e) => e.target.style.background = 'transparent'}
        >
          Enter 3D Experience
        </button>
        
        {/* NEW: Open Book Button */}
        <button 
          onClick={openBook} 
          style={{ background: 'transparent', border: '1px solid #8a2be2', color: '#8a2be2', padding: '12px 30px', borderRadius: '30px', backdropFilter: 'blur(10px)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.2em', fontSize: '0.9rem', textTransform: 'uppercase', transition: 'all 0.3s ease', marginTop: '10px' }}
          onMouseEnter={(e) => e.target.style.background = 'rgba(138,43,226,0.1)'}
          onMouseLeave={(e) => e.target.style.background = 'transparent'}
        >
          📖 Read The Book
        </button>
      </div>
    </div>
  )
}

// --- MAIN APP ---
export default function App() {
  const [hasEntered, setHasEntered] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const isMobile = useIsMobile()
  const audioRef = useRef(null)

  const handleEnter = () => {
    setHasEntered(true)
    if (audioRef.current) { audioRef.current.volume = 0.5; audioRef.current.play() }
  }

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) audioRef.current.play()
      else audioRef.current.pause()
      setIsMuted(!isMuted)
    }
  }

  return (
    <>
      {/* Only show custom cursor on Desktop */}
      {!isMobile && <CustomCursor />}
      
      {!hasEntered && <SplashScreen onEnter={handleEnter} />}
      
      {hasEntered && (
        <>
          <AudioController audioRef={audioRef} isMuted={isMuted} toggleMute={toggleMute} />
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, isMobile ? 1 : 1.5]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
            <ScrollControls pages={4} damping={0.5} style={{ width: '100%', height: '100%' }}>
              <SceneContent isMobile={isMobile} />
              <Overlay />
            </ScrollControls>
          </Canvas>
        </>
      )}
    </>
  )
}
