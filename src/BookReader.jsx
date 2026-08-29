import React, { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HTMLFlipBook from 'react-pageflip'

// Page Wrapper for standard text pages
const Page = React.forwardRef((props, ref) => {
  return (
    <div className="book-page" ref={ref} style={{ padding: '40px', backgroundColor: '#FFFBF5', color: '#5C4033', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 'inset -5px 0 15px rgba(0,0,0,0.1)' }}>
      <div className="page-content" style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>
        {props.children}
      </div>
      <div className="page-footer" style={{ position: 'absolute', bottom: '15px', right: '30px', fontSize: '0.8rem', color: '#A0522D' }}>
        {props.number}
      </div>
    </div>
  )
})

export default function BookReader() {
  const bookRef = useRef(null)
  const navigate = useNavigate()
  const [isMobile, setIsMobile] = useState(false)

  // Detect Mobile to block the feature
  useEffect(() => {
    const checkMobile = window.matchMedia('(max-width: 768px)').matches
    setIsMobile(checkMobile)
  }, [])

  const nextButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipNext() }
  const prevButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipPrev() }

  // Mobile Restriction Screen
  if (isMobile) {
    return (
      <div style={{ height: '100vh', width: '100vw', backgroundColor: '#FFFBF5', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '20px' }}>
        <h1 style={{ color: '#A0522D', fontFamily: 'Georgia, serif', marginBottom: '20px' }}>Desktop Experience Required</h1>
        <p style={{ color: '#5C4033', fontFamily: 'Georgia, serif' }}>The interactive 3D book is optimized for larger screens. Please visit this link on a desktop or laptop computer to read.</p>
        <button onClick={() => navigate('/')} style={{ marginTop: '30px', padding: '10px 20px', background: 'transparent', border: '1px solid #A0522D', color: '#A0522D', borderRadius: '5px', cursor: 'pointer' }}>← Back to Site</button>
      </div>
    )
  }

  // Desktop Book Reader
  return (
    <div style={{ height: '100vh', width: '100vw', backgroundColor: '#F5E6DA', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      
      {/* Back to Home Button */}
      <button 
        onClick={() => navigate('/')} 
        style={{ position: 'fixed', top: '20px', left: '20px', background: 'transparent', border: '1px solid #A0522D', color: '#A0522D', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', zIndex: 100, fontFamily: 'Georgia, serif' }}
      >
        ← Back to Universe
      </button>

      {/* The Book */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', perspective: '2000px' }}>
        <HTMLFlipBook 
          width={400} 
          height={550} 
          size="fixed"
          minWidth={315} 
          maxWidth={1000} 
          maxHeight={1533} 
          maxShadowOpacity={0.5} 
          showCover={true}
          mobileScrollSupport={false}
          ref={bookRef}
          className="book-shadow"
        >
          
          {/* 1. COVER PAGE (Click to open) */}
          <div className="book-cover-page" style={{ backgroundColor: '#8B4513', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }} onClick={nextButtonClick}>
            <img src="/book-cover.jpg" alt="Book Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
          </div>

          {/* 2. INSIDE COVER (Blank left page) */}
          <Page number={""}>
            <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <p style={{ color: '#D2B48C', fontStyle: 'italic' }}>Coding_Momentumm</p>
            </div>
          </Page>

          {/* 3. TITLE PAGE (Right page) */}
          <Page number={1}>
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <h2 style={{ color: '#8B4513', fontSize: '2rem', marginBottom: '20px' }}>The Momentum of the Soul</h2>
              <p style={{ color: '#A0522D' }}>A Spiritual Journey</p>
            </div>
          </Page>

          {/* 4. CHAPTER 1 - LEFT PAGE */}
          {/* PASTE YOUR CLAUDE TEXT INSIDE HERE */}
          <Page number={2}>
            <h2 style={{ color: '#8B4513', fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid #D2B48C', paddingBottom: '10px' }}>Chapter 1: The Illusion of Time</h2>
            <p>
              Time is the construct of a mind desperate to measure the immeasurable. We build clocks to slice the eternal present into fragments, believing that by naming the seconds, we hold power over them. Yet, the soul does not tick. It thrums.
            </p>
            <br />
            <p>
              Look at the river. It does not hurry, yet it always arrives. It flows with a perfect, quiet momentum. When you stand by its banks, you do not ask what time it is; you simply exist within its flow.
            </p>
          </Page>

          {/* 5. CHAPTER 1 - RIGHT PAGE */}
          <Page number={3}>
            <p>
              This is the first lesson: to step out of the ticking clock and into the rhythm of the cosmos. To understand the soul, we must first dismantle the illusion that we are running out of time.
            </p>
            <br />
            <p style={{ fontStyle: 'italic', color: '#8B4513', textAlign: 'center', marginTop: '20px' }}>
              "If you are depressed, you are living in the past. If you are anxious, you are living in the future. If you are at peace, you are living in the present."
            </p>
            <br />
            <p>
              You are not late. You are not early. You are exactly where the universe intends you to be.
            </p>
          </Page>

          {/* ADD MORE PAGES HERE USING THE SAME FORMAT */}
          {/* <Page number={4}> Your Claude text here </Page> */}

          {/* BACK COVER */}
          <Page number={""}>
            <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <p style={{ fontStyle: 'italic', color: '#A0522D' }}>May you find your momentum.</p>
            </div>
          </Page>

        </HTMLFlipBook>
      </div>

      {/* Controls */}
      <div style={{ position: 'fixed', bottom: '30px', display: 'flex', gap: '20px', zIndex: 100 }}>
        <button onClick={prevButtonClick} style={{ padding: '10px 30px', background: '#FFFBF5', border: '1px solid #A0522D', color: '#A0522D', borderRadius: '5px', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>← Previous</button>
        <button onClick={nextButtonClick} style={{ padding: '10px 30px', background: '#8B4513', border: '1px solid #8B4513', color: '#FFFBF5', borderRadius: '5px', cursor: 'pointer', fontFamily: 'Georgia, serif' }}>Next Page →</button>
      </div>
    </div>
  )
}
