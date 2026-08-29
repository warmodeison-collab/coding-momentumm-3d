import React, { useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, ContactShadows, RoundedBox, Html } from '@react-three/drei'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'

// Physics easing for realistic page turn speed
const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// --- HELPER: Generate Realistic Page Textures ---
function createPageTexture(title, paragraphs, pageNum) {
  const canvas = document.createElement('canvas')
  canvas.width = 512; canvas.height = 768
  const ctx = canvas.getContext('2d')

  // Aged Paper Background
  ctx.fillStyle = '#F4ECD8'
  ctx.fillRect(0, 0, 512, 768)
  
  // Subtle Paper Grain
  for(let i=0; i<50; i++) {
    ctx.fillStyle = `rgba(160, 130, 90, ${Math.random() * 0.05})`
    ctx.fillRect(Math.random() * 512, Math.random() * 768, Math.random() * 20, Math.random() * 20)
  }

  // Text Content
  ctx.fillStyle = '#5C4033'
  ctx.font = 'bold 28px Georgia'
  ctx.fillText(title, 40, 80)

  ctx.font = '20px Georgia'
  let y = 140
  paragraphs.forEach(p => {
    const words = p.split(' ')
    let line = ''
    for(let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' '
      if (ctx.measureText(testLine).width > 432 && i > 0) {
        ctx.fillText(line, 40, y)
        line = words[i] + ' '
        y += 30
      } else {
        line = testLine
      }
    }
    ctx.fillText(line, 40, y)
    y += 40
  })

  // Page Number
  ctx.font = 'italic 16px Georgia'
  ctx.fillText(pageNum, 256, 730)

  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 16
  return texture
}

// --- 3D BOOK COMPONENT ---
function RealisticBook({ pageIndex, setPageIndex, pages }) {
  const coverRef = useRef()
  const [isFlipping, setIsFlipping] = useState(false)
  const flipDirection = useRef(0)
  const flipProgress = useRef(0)

  // Pre-calculate all textures for current, next, and previous pages
  const leftTexture = useMemo(() => createPageTexture(pages[pageIndex].title, pages[pageIndex].left, (pageIndex*2)+1), [pageIndex])
  const rightTexture = useMemo(() => createPageTexture(pages[pageIndex].title, pages[pageIndex].right, (pageIndex*2)+2), [pageIndex])
  
  const prevRightTexture = useMemo(() => {
    if (pageIndex > 0) return createPageTexture(pages[pageIndex-1].title, pages[pageIndex-1].right, ((pageIndex-1)*2)+2)
    return null
  }, [pageIndex, pages])

  const nextLeftTexture = useMemo(() => {
    if (pageIndex < pages.length - 1) return createPageTexture(pages[pageIndex+1].title, pages[pageIndex+1].left, ((pageIndex+1)*2)+1)
    return null
  }, [pageIndex, pages])

  const handleNext = () => {
    if (isFlipping || pageIndex >= pages.length - 1) return
    flipDirection.current = 1
    flipProgress.current = 0
    setIsFlipping(true)
  }

  const handlePrev = () => {
    if (isFlipping || pageIndex <= 0) return
    flipDirection.current = -1
    flipProgress.current = 0
    setIsFlipping(true)
  }

  useFrame((_, delta) => {
    if (isFlipping) {
      // Animate the flip over ~0.4 seconds
      flipProgress.current += delta * 2.5
      if (flipProgress.current >= 1) {
        flipProgress.current = 0
        setIsFlipping(false)
        setPageIndex(prev => prev + flipDirection.current)
      }
    }
    
    // Subtle idle floating animation
    if(coverRef.current) {
      coverRef.current.position.y = Math.sin(_.clock.elapsedTime * 0.5) * 0.02
    }
  })

  // Calculate physics for the currently flipping page
  let flipRotationY = 0
  let yPosition = 0
  let lift = 0
  let flipFrontTexture = null
  let flipBackTexture = null

  if (isFlipping) {
    const progress = easeInOutQuad(flipProgress.current)
    lift = Math.sin(flipProgress.current * Math.PI) * 0.1 // Page arcs upwards
    
    if (flipDirection.current === 1) {
      // Forward Flip: Right to Left
      flipRotationY = -Math.PI * progress
      yPosition = 0.02 - (0.04 * progress) // Lowers onto the left stack
      flipFrontTexture = rightTexture
      flipBackTexture = nextLeftTexture
    } else {
      // Backward Flip: Left to Right
      flipRotationY = -Math.PI + (Math.PI * progress)
      yPosition = -0.02 + (0.04 * progress) // Lifts from left, lowers onto right
      flipBackTexture = leftTexture
      flipFrontTexture = prevRightTexture
    }
  }

  return (
    <group rotation={[-0.1, 0, 0]} position={[0, 0, 0]}>
      
      {/* BOOK BASE (The thick stack of pages) */}
      <RoundedBox args={[3.2, 0.4, 2.2]} radius={0.05} smoothness={5} position={[0, -0.2, 0]}>
        <meshStandardMaterial color="#F4ECD8" roughness={1} />
      </RoundedBox>

      {/* BOTTOM COVER (Leather) */}
      <RoundedBox args={[3.3, 0.1, 2.3]} radius={0.05} smoothness={5} position={[0, -0.45, 0]}>
        <meshPhysicalMaterial color="#5C2E0E" roughness={0.8} clearcoat={0.2} clearcoatRoughness={0.8} />
      </RoundedBox>

      {/* LEFT PAGE SURFACE (Static) */}
      <mesh position={[-0.8, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 2]} />
        <meshStandardMaterial map={leftTexture} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* RIGHT PAGE SURFACE (Static) */}
      <mesh position={[0.8, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 2]} />
        <meshStandardMaterial map={rightTexture} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* PAGE EDGES (Gold Foil effect) */}
      <mesh position={[0, -0.15, 1.1]}>
        <boxGeometry args={[3.2, 0.3, 0.05]} />
        <meshStandardMaterial color="#C4A265" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* THE FLIPPING PAGE (Only renders during animation) */}
      {isFlipping && (
        <group rotation={[0, flipRotationY, 0]} position={[0, yPosition + lift, 0]}>
          <group position={[0.7, 0, 0]}>
            {/* Front Face */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.4, 2]} />
              <meshStandardMaterial map={flipFrontTexture} roughness={0.95} side={THREE.FrontSide} />
            </mesh>
            {/* Back Face */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.4, 2]} />
              <meshStandardMaterial map={flipBackTexture} roughness={0.95} side={THREE.BackSide} />
            </mesh>
          </group>
        </group>
      )}

      {/* UI CONTROLS */}
      <Html position={[0, -1.5, 0]} center>
        <div style={{ display: 'flex', gap: '20px', transform: 'translateY(40px)' }}>
          <button onClick={handlePrev} style={{ padding: '8px 20px', background: 'rgba(255,251,245,0.8)', border: '1px solid #5C4033', color: '#5C4033', borderRadius: '5px', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>← Previous</button>
          <button onClick={handleNext} style={{ padding: '8px 20px', background: 'rgba(92,46,14,0.9)', border: '1px solid #5C4033', color: '#F4ECD8', borderRadius: '5px', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>Next Page →</button>
        </div>
      </Html>

    </group>
  )
}

// --- MAIN EXPORT ---
export default function BookReader() {
  const navigate = useNavigate()
  const [isMobile, setIsMobile] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)

  useEffect(() => {
    const checkMobile = window.matchMedia('(max-width: 768px)').matches
    setIsMobile(checkMobile)
  }, [])

  // The generated book content split into left/right page spreads
  const bookPages = [
    {
      title: "The Illusion of Time",
      left: ["Time is the construct of a mind desperate to measure the immeasurable. We build clocks to slice the eternal present into fragments, believing that by naming the seconds, we hold power over them.", "Yet, the soul does not tick. It thrums."],
      right: ["Look at the river. It does not hurry, yet it always arrives. It flows with a perfect, quiet momentum.", "When you stand by its banks, you do not ask what time it is; you simply exist within its flow. This is the first lesson: to step out of the ticking clock."]
    },
    {
      title: "The Architecture of Stillness",
      left: ["In the digital world, we are taught that value comes from motion. Processes running, data transferring, screens flickering.", "But nature teaches us that the most profound strength lies in stillness. A mountain does not rush to move."],
      right: ["A seed does not scream to grow. It is in the quiet, dark spaces that the most complex architecture of life is assembled.", "Stillness is not the absence of action; it is the preparation for perfect action."]
    },
    {
      title: "The Momentum of the Soul",
      left: ["Momentum is not gained by running faster. It is gained by aligning your internal frequency with the gravitational pull of your true purpose.", "When you align, you stop pushing and begin being pulled."],
      right: ["This is the secret of the cosmos. The planets do not burn fuel to orbit the sun; they simply surrender to the curve of space.", "May you find your momentum. May you code with logic, and live with soul."]
    }
  ]

  if (isMobile) {
    return (
      <div className="book-reader-wrapper" style={{ height: '100vh', width: '100vw', backgroundColor: '#F5E6DA', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '20px' }}>
        <h1 style={{ color: '#5C2E0E', fontFamily: 'Georgia, serif', marginBottom: '20px' }}>Desktop Experience Required</h1>
        <p style={{ color: '#5C4033', fontFamily: 'Georgia, serif' }}>The interactive 3D book is optimized for larger screens. Please visit this link on a desktop or laptop computer to read.</p>
        <button onClick={() => navigate('/')} style={{ marginTop: '30px', padding: '10px 20px', background: 'transparent', border: '1px solid #5C2E0E', color: '#5C2E0E', borderRadius: '5px' }}>← Back to Site</button>
      </div>
    )
  }

  return (
    <div className="book-reader-wrapper" style={{ height: '100vh', width: '100vw', backgroundColor: '#F5E6DA' }}>
      
      <button 
        onClick={() => navigate('/')} 
        style={{ position: 'fixed', top: '20px', left: '20px', background: 'rgba(92,46,14,0.1)', border: '1px solid #5C2E0E', color: '#5C2E0E', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', zIndex: 100, fontFamily: 'Georgia, serif' }}
      >
        ← Back to Universe
      </button>

      <Canvas shadows camera={{ position: [0, 5, 5], fov: 35 }} dpr={[1, 2]}>
        <ambientLight intensity={0.4} color="#fff4e6" />
        <spotLight position={[5, 8, 2]} angle={0.4} penumbra={1} intensity={1.5} castShadow color="#ffeacd" />
        <Environment preset="apartment" />

        <RealisticBook pageIndex={pageIndex} setPageIndex={setPageIndex} pages={bookPages} />

        <ContactShadows position={[0, -0.6, 0]} opacity={0.6} scale={10} blur={2.5} far={4} color="#5C2E0E" />
        
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#F5E6DA" roughness={1} />
        </mesh>
      </Canvas>
    </div>
  )
}
