import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HTMLFlipBook from 'react-pageflip'

// Custom Page Wrapper to ensure consistent styling
const Page = React.forwardRef((props, ref) => {
  return (
    <div className="book-page" ref={ref} style={{ padding: '20px', backgroundColor: '#0a0510', color: 'rgba(255,255,255,0.8)', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 'inset -5px 0 15px rgba(0,0,0,0.5)' }}>
      <div className="page-content" style={{ fontFamily: 'Inter, sans-serif', lineHeight: 1.6 }}>
        {props.children}
      </div>
      <div className="page-footer" style={{ position: 'absolute', bottom: '10px', right: '20px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>
        {props.number}
      </div>
    </div>
  )
})

export default function BookReader() {
  const bookRef = useRef(null)
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(0)

  const nextButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipNext() }
  const prevButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipPrev() }

  return (
    <div style={{ height: '100vh', width: '100vw', backgroundColor: '#020205', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      
      {/* Back to Home Button */}
      <button 
        onClick={() => navigate('/')} 
        style={{ position: 'fixed', top: '20px', left: '20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', zIndex: 100, backdropFilter: 'blur(10px)' }}
      >
        ← Back to Universe
      </button>

      {/* The Book */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, perspective: '2000px' }}>
        <HTMLFlipBook 
          width={350} 
          height={500} 
          size="fixed"
          minWidth={315} 
          maxWidth={1000} 
          maxHeight={1533} 
          maxShadowOpacity={0.5} 
          showCover={true}
          mobileScrollSupport={true}
          onFlip={(e) => setCurrentPage(e.data)}
          ref={bookRef}
          className="book-shadow"
        >
          {/* Cover Page */}
          <Page number={1}>
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <h1 style={{ fontSize: '2.5rem', color: '#8a2be2', textShadow: '0 0 20px rgba(138,43,226,0.5)', marginBottom: '10px' }}>The Momentum of the Soul</h1>
              <p style={{ color: '#00ffcc', letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '0.8rem' }}>A Spiritual Journey</p>
              <p style={{ marginTop: '40px', fontSize: '0.9rem', opacity: 0.5 }}>Coding_Momentumm</p>
            </div>
          </Page>

          {/* Chapter 1 - Example Content */}
          <Page number={2}>
            <h2 style={{ color: '#00ffcc', fontSize: '1.5rem', marginBottom: '20px' }}>Chapter 1: The Illusion of Time</h2>
            <p>
              Time is the construct of a mind desperate to measure the immeasurable. We build clocks to slice the eternal present into fragments, believing that by naming the seconds, we hold power over them. Yet, the soul does not tick. It thrums.
            </p>
            <br />
            <p>
              Look at the river. It does not hurry, yet it always arrives. It flows with a perfect, quiet momentum. When you stand by its banks, you do not ask what time it is; you simply exist within its flow. This is the first lesson: to step out of the ticking clock and into the rhythm of the cosmos.
            </p>
            <br />
            <p style={{ fontStyle: 'italic', color: '#8a2be2', textAlign: 'center', marginTop: '20px' }}>
              "If you are depressed, you are living in the past. If you are anxious, you are living in the future. If you are at peace, you are living in the present." — Lao Tzu
            </p>
            <br />
            <p>
              To understand the soul, we must first dismantle the illusion that we are running out of time. You are not late. You are not early. You are exactly where the universe intends you to be.
            </p>
          </Page>

          <Page number={3}>
            <h2 style={{ color: '#00ffcc', fontSize: '1.5rem', marginBottom: '20px' }}>The Frequency of Thought</h2>
            <p>
              Every thought you emit is a frequency. Like a stone dropped into a still pond, the ripples extend outward, shaping the reality around you. Fear creates dissonant, jagged waves. Love creates a harmonic resonance that aligns the stars.
            </p>
            <br />
            <p>
              When you code, when you create, when you sit in silence—you are broadcasting. The universe does not hear your words; it feels your vibration. To change your life, you must first change the station.
            </p>
            <br />
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginTop: '40px' }}>Ponder this: What frequency are you broadcasting right now?</p>
          </Page>

          {/* Add more <Page> components here as you generate your book! */}

          {/* Back Cover */}
          <Page number={4}>
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <p style={{ fontSize: '1.2rem', opacity: 0.7 }}>May you find your momentum.</p>
            </div>
          </Page>

        </HTMLFlipBook>
      </div>

      {/* Controls */}
      <div style={{ position: 'fixed', bottom: '30px', display: 'flex', gap: '20px', zIndex: 100 }}>
        <button onClick={prevButtonClick} disabled={currentPage === 0} style={{ padding: '10px 30px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: '20px', cursor: currentPage === 0 ? 'not-allowed' : 'pointer', opacity: currentPage === 0 ? 0.3 : 1 }}>← Previous</button>
        <button onClick={nextButtonClick} style={{ padding: '10px 30px', background: 'rgba(138,43,226,0.2)', border: '1px solid #8a2be2', color: 'white', borderRadius: '20px', cursor: 'pointer' }}>Next Page →</button>
      </div>
    </div>
  )
}
