import React, { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment, Float, MeshDistortMaterial, useScroll, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, DepthOfField, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// --- UPGRADED 3D MODELS ---

// 1. Coding Model: Glowing Torus Knot (Complex Logic)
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
        <torusKnotGeometry args={[0.8, 0.25, 128, 32]} />
        <meshStandardMaterial color="#00ffcc" metalness={1} roughness={0.1} emissive="#003322" emissiveIntensity={2} />
      </mesh>
      <Sparkles count={50} scale={3} size={3} speed={0.4} color="#00ffcc" />
    </group>
  )
}

// 2. Spiritual Model: Real Glass Ethereal Crystal
function SpiritualModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.3
  })
  return (
    <group ref={ref} {...props}>
      <mesh>
        <octahedronGeometry args={[1.2, 0]} />
        {/* meshPhysicalMaterial gives it a realistic glass/diamond look */}
        <meshPhysicalMaterial color="#ffffff" transmission={1} opacity={1} transparent roughness={0} thickness={2} ior={2.5} emissive="#8a2be2" emissiveIntensity={0.5} />
      </mesh>
      <Sparkles count={40} scale={4} size={5} speed={0.3} color="#8a2be2" />
    </group>
  )
}

// 3. Life/Music Model: Flowing Vinyl Record
function LifeMusicModel({ ...props }) {
  const ref = useRef()
  useFrame((state) => {
    if(ref.current) ref.current.rotation.z = state.clock.elapsedTime * 0.5
  })
  return (
    <group ref={ref} {...props}>
      {/* Record */}
      <mesh>
        <cylinderGeometry args={[1.5, 1.5, 0.1, 64]} />
        <meshStandardMaterial color="#111111" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Glowing Center Label */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.12, 64]} />
        <meshStandardMaterial color="#ffa500" emissive="#ff4500" emissiveIntensity={2} />
      </mesh>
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
      new THREE.Color('#050505'), 
      new THREE.Color('#100b1a'), 
      new THREE.Color('#1a100a')  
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
      
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={3} castShadow color="#00ffcc" />
      <pointLight position={[-10, -10, -10]} intensity={3} color="#8a2be2" />
      
      <Environment preset="night" />

      <group>
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
          <CodingModel ref={codingRef} />
          <SpiritualModel ref={spiritRef} />
          <LifeMusicModel ref={lifeRef} />
        </Float>
      </group>

      <EffectComposer multisampling={8}>
        <DepthOfField focusDistance={0.01} focalLength={0.02} bokehScale={3} height={480} />
        <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} intensity={2} mipmapBlur />
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0005, 0.0012]} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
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
        style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid white', color: 'white', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', backdropFilter: 'blur(10px)' }}
      >
        {playing ? '🔇 Mute Ambient' : '🔊 Play Ambient'}
      </button>
      {/* Royalty free ambient tech audio */}
      <audio ref={audioRef} loop>
        <source src="https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3" type="audio/mp3" />
      </audio>
    </div>
  )
}

// --- YOUTUBE FETCH COMPONENT ---
function VideoGallery() {
  const [videos, setVideos] = useState([])
  
  // We will put your actual API Key and Channel ID here in Step 2
  const API_KEY = "YOUR_YOUTUBE_API_KEY_HERE"
  const CHANNEL_ID = "YOUR_CHANNEL_ID_HERE"

  useEffect(() => {
    // If you haven't added your key yet, don't try to fetch
    if (API_KEY === "YOUR_YOUTUBE_API_KEY_HERE") return 

    fetch(`https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&channelId=${CHANNEL_ID}&order=date&maxResults=3&part=snippet`)
      .then(res => res.json())
      .then(data => {
        if(data.items) setVideos(data.items)
      })
      .catch(err => console.error("Error fetching videos:", err))
  }, [])

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
      {videos.length === 0 && API_KEY === "YOUR_YOUTUBE_API_KEY_HERE" ? (
        <p style={{ opacity: 0.5 }}>Add your YouTube API Key to load videos!</p>
      ) : (
        videos.map(video => (
          <div key={video.id.videoId} style={{ width: '300px', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <a href={`https://www.youtube.com/watch?v=${video.id.videoId}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'white' }}>
              <img src={video.snippet.thumbnails.medium.url} alt={video.snippet.title} style={{ width: '100%', borderRadius: '5px' }} />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{video.snippet.title}</p>
            </a>
          </div>
        ))
      )}
    </div>
  )
}

// --- HTML OVERLAY ---
function Overlay() {
  return (
    <Scroll html style={{ width: '100%' }}>
      <div style={{ position: 'relative' }}>
        
        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 8vw, 6rem)', margin: 0, fontWeight: 800, letterSpacing: '-0.05em', color: 'white', textTransform: 'uppercase' }}>Coding_Momentumm</h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)', opacity: 0.8, color: '#00ffcc', letterSpacing: '0.2em', marginTop: '10px' }}>Where Logic Meets Soul</p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '10vw', paddingRight: '40vw' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#00ffcc', textShadow: '0 0 20px rgba(0,255,204,0.5)' }}>The Code</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
            Building logic, breaking boundaries. Dive into tutorials, web development, and the architecture of the digital world. Syntax becomes poetry.
          </p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', paddingRight: '10vw', paddingLeft: '40vw', textAlign: 'right' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#8a2be2', textShadow: '0 0 20px rgba(138,43,226,0.5)' }}>The Spirit</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
            Beyond the screen lies the mind. Explore spirituality, mindfulness, and the deeper frequencies of life. Connect with the universe within.
          </p>
        </section>

        <section style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingLeft: '20vw', paddingRight: '20vw', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 5vw, 4rem)', color: '#ffa500', textShadow: '0 0 20px rgba(255,165,0,0.5)' }}>The Journey</h2>
          <p style={{ fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'white', lineHeight: 1.5 }}>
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
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]}>
        <ScrollControls pages={4} damping={0.2} style={{ width: '100%', height: '100%' }}>
          <SceneContent />
          <Overlay />
        </ScrollControls>
      </Canvas>
    </>
  )
}
