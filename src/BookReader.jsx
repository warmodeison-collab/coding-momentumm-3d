import React, { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HTMLFlipBook from 'react-pageflip'

// Simplified Page Wrapper
const Page = React.forwardRef((props, ref) => {
  return (
    <div className="book-page" ref={ref}>
      {props.children}
      <div style={{ position: 'absolute', bottom: '15px', right: '30px', fontSize: '0.8rem', color: '#A0522D' }}>
        {props.number}
      </div>
    </div>
  )
})

export default function BookReader() {
  const bookRef = useRef(null)
  const navigate = useNavigate()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = window.matchMedia('(max-width: 768px)').matches
    setIsMobile(checkMobile)
  }, [])

  const nextButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipNext() }
  const prevButtonClick = () => { if (bookRef.current) bookRef.current.pageFlip().flipPrev() }

  if (isMobile) {
    return (
      <div className="book-reader-wrapper" style={{ height: '100vh', width: '100vw', backgroundColor: '#FFFBF5', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '20px' }}>
        <h1 style={{ color: '#A0522D', fontFamily: 'Georgia, serif', marginBottom: '20px' }}>Desktop Experience Required</h1>
        <p style={{ color: '#5C4033', fontFamily: 'Georgia, serif' }}>The interactive 3D book is optimized for larger screens. Please visit this link on a desktop or laptop computer to read.</p>
        <button onClick={() => navigate('/')} style={{ marginTop: '30px', padding: '10px 20px', background: 'transparent', border: '1px solid #A0522D', color: '#A0522D', borderRadius: '5px' }}>← Back to Site</button>
      </div>
    )
  }

  return (
    <div className="book-reader-wrapper" style={{ height: '100vh', width: '100vw', backgroundColor: '#F5E6DA', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      
      <button 
        onClick={() => navigate('/')} 
        style={{ position: 'fixed', top: '20px', left: '20px', background: 'transparent', border: '1px solid #A0522D', color: '#A0522D', padding: '10px 20px', borderRadius: '5px', zIndex: 100, fontFamily: 'Georgia, serif' }}
      >
        ← Back to Universe
      </button>

      <div style={{ position: 'relative', zIndex: 1 }}>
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
          drawShadow={true}
          flippingTime={700}
          usePortrait={false}
        >
          
          {/* 1. COVER PAGE */}
          <div className="book-cover-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }} onClick={nextButtonClick}>
            <img src="/book-cover.jpg" alt="Book Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
          </div>

          {/* 2. INSIDE COVER */}
          <Page number={""}>
            <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <p style={{ color: '#D2B48C', fontStyle: 'italic' }}>Coding_Momentumm</p>
            </div>
          </Page>

          {/* 3. TITLE PAGE */}
          <Page number={1}>
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <h2 style={{ color: '#8B4513', fontSize: '2rem', marginBottom: '20px' }}>The Momentum of the Soul</h2>
              <p style={{ color: '#A0522D' }}>A Spiritual Journey</p>
            </div>
          </Page>

          {/* 4. CHAPTER 1 - LEFT PAGE */}
          <Page number={2}>
            <h2 style={{ color: '#8B4513', fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid #D2B48C', paddingBottom: '10px' }}>Chapter 1: The Illusion of Time</h2>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>Time is the construct of a mind desperate to measure the immeasurable. We build clocks to slice the eternal present into fragments, believing that by naming the seconds, we hold power over them. Yet, the soul does not tick. It thrums.</p>
            <br />
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>Look at the river. It does not hurry, yet it always arrives. It flows with a perfect, quiet momentum. When you stand by its banks, you do not ask what time it is; you simply exist within its flow.</p>
          </Page>

          {/* 5. CHAPTER 1 - RIGHT PAGE */}
          <Page number={3}>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>This is the first lesson: to step out of the ticking clock and into the rhythm of the cosmos. To understand the soul, we must first dismantle the illusion that we are running out of time.</p>
            <br />
            <p style={{ fontStyle: 'italic', color: '#8B4513', textAlign: 'center', marginTop: '20px', fontFamily: 'Georgia, serif' }}>"If you are depressed, you are living in the past. If you are anxious, you are living in the future. If you are at peace, you are living in the present."</p>
            <br />
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>You are not late. You are not early. You are exactly where the universe intends you to be.</p>
          </Page>

          {/* 6. CHAPTER 2 - LEFT PAGE */}
          <Page number={4}>
            <h2 style={{ color: '#8B4513', fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid #D2B48C', paddingBottom: '10px' }}>Chapter 2: The Architecture of Stillness</h2>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>In the digital world, we are taught that value comes from motion. Processes running, data transferring, screens flickering. But nature teaches us that the most profound strength lies in stillness.</p>
            <br />
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>A mountain does not rush to move. A seed does not scream to grow. It is in the quiet, dark spaces that the most complex architecture of life is assembled.</p>
          </Page>

          {/* 7. CHAPTER 2 - RIGHT PAGE */}
          <Page number={5}>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>When you close your eyes and silence the noise, you are not doing nothing. You are creating the space for the universe to speak. The code of the soul cannot be written while you are frantically typing; it is downloaded in the silence between the keystrokes.</p>
            <br />
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>Stillness is not the absence of action; it is the preparation for perfect action.</p>
          </Page>

          {/* 8. CHAPTER 3 - LEFT PAGE */}
          <Page number={6}>
            <h2 style={{ color: '#8B4513', fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid #D2B48C', paddingBottom: '10px' }}>Chapter 3: The Momentum of the Soul</h2>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>Momentum is not gained by running faster. It is gained by aligning your internal frequency with the gravitational pull of your true purpose. When you align, you stop pushing and begin being pulled.</p>
            <br />
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>This is the secret of the cosmos. The planets do not burn fuel to orbit the sun; they simply surrender to the curve of space.</p>
          </Page>

          {/* 9. CHAPTER 3 - RIGHT PAGE */}
          <Page number={7}>
            <p style={{ fontFamily: 'Georgia, serif', lineHeight: 1.8, fontSize: '1.1rem' }}>Surrender is not weakness. It is the highest form of intelligence. It is the recognition that there is a flow greater than your own will, and the wisdom to step into its current.</p>
            <br />
            <p style={{ textAlign: 'center', marginTop: '30px', color: '#8B4513', fontFamily: 'Georgia, serif' }}><em>May you find your momentum. May you code with logic, and live with soul.</em></p>
          </Page>

          {/* 10. BACK COVER */}
          <div className="book-cover-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <p style={{ fontStyle: 'italic', color: '#FFFBF5' }}>Coding_Momentumm</p>
            </div>
          </div>

        </HTMLFlipBook>
      </div>

      {/* Controls */}
      <div style={{ position: 'fixed', bottom: '30px', display: 'flex', gap: '20px', zIndex: 100 }}>
        <button onClick={prevButtonClick} style={{ padding: '10px 30px', background: '#FFFBF5', border: '1px solid #A0522D', color: '#A0522D', borderRadius: '5px', fontFamily: 'Georgia, serif' }}>← Previous</button>
        <button onClick={nextButtonClick} style={{ padding: '10px 30px', background: '#8B4513', border: '1px solid #8B4513', color: '#FFFBF5', borderRadius: '5px', fontFamily: 'Georgia, serif' }}>Next Page →</button>
      </div>
    </div>
  )
}
