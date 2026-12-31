import { useCallback, useEffect, useRef, useState } from 'react'
import FireworksCanvas from './components/FireworksCanvas.jsx'
import CinematicBackground from './components/CinematicBackground.jsx'
import SoundControl from './components/SoundControl.jsx'
import SecretMessage from './components/SecretMessage.jsx'
import ShareButton from './components/ShareButton.jsx'
import { getPersonalName } from './utils/share.js'
import { audioEngine } from './utils/audio.js'
import './App.css'

const chapters = [
  ['Beginning', 'intro'],
  ['Message', 'message'],
  ['Wish', 'wish'],
  ['Surprise', 'surprise'],
  ['2027', 'finale'],
]

function App() {
  const [phase, setPhase] = useState('intro')
  const [count, setCount] = useState(null)
  const [wish, setWish] = useState(() => localStorage.getItem('akrom-wish') || '')
  const [wishSent, setWishSent] = useState(false)
  const [surpriseOpen, setSurpriseOpen] = useState(false)
  const [secretOpen, setSecretOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [progress, setProgress] = useState(0)
  const [fireworksBurst, setFireworksBurst] = useState(0)
  const [secretClicks, setSecretClicks] = useState(0)
  const [openingReady, setOpeningReady] = useState(false)
  const countdownTimers = useRef([])
  const countdownInterval = useRef(null)
  const name = getPersonalName()
  const celebrateEnding = useCallback(() => {
    setFireworksBurst((value) => value + 80)
  }, [])

  useEffect(() => {
    audioEngine.setEnabled(sound)
  }, [sound])

  useEffect(() => {
    const timer = window.setTimeout(() => setOpeningReady(true), 1000)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight
      setProgress(height > 0 ? Math.min(100, (window.scrollY / height) * 100) : 0)
    }
    window.addEventListener('scroll', updateProgress, { passive: true })
    return () => {
      media.removeEventListener('change', update)
      window.removeEventListener('scroll', updateProgress)
    }
  }, [])

  useEffect(() => () => {
    countdownTimers.current.forEach(clearTimeout)
    if (countdownInterval.current) clearInterval(countdownInterval.current)
  }, [])

  const begin = () => {
    if (sound) audioEngine.enable()
    setPhase('countdown')
    audioEngine.sparkle()
    if (!reduced) {
      let index = 0
      const values = [3, 2, 1]
      setCount(values[index])
      audioEngine.countdown()
      countdownInterval.current = setInterval(() => {
        index += 1
        if (index < values.length) {
          setCount(values[index])
          audioEngine.countdown()
          setFireworksBurst((n) => n + 1)
        } else {
          clearInterval(countdownInterval.current)
          countdownInterval.current = null
          setCount('2027')
          setPhase('celebration')
          audioEngine.celebration()
          setFireworksBurst((n) => n + 100)
          countdownTimers.current.push(setTimeout(() => {
            setPhase('message')
            document.getElementById('message')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
          }, 5000))
        }
      }, 1200)
    } else {
      setCount('2027')
      setPhase('celebration')
      setTimeout(() => {
        setPhase('message')
        document.getElementById('message')?.scrollIntoView({ behavior: 'auto' })
      }, 1200)
    }
  }

  const skip = () => {
    if (countdownInterval.current) {
      clearInterval(countdownInterval.current)
      countdownInterval.current = null
    }
    countdownTimers.current.forEach(clearTimeout)
    setPhase('message')
    setTimeout(() => document.getElementById('message')?.scrollIntoView({ behavior: 'auto' }), 0)
  }

  const replay = () => {
    if (countdownInterval.current) {
      clearInterval(countdownInterval.current)
      countdownInterval.current = null
    }
    countdownTimers.current.forEach(clearTimeout)
    setPhase('intro')
    setCount(null)
    setWishSent(false)
    setSurpriseOpen(false)
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const handleSecretClick = () => {
    const next = secretClicks + 1
    setSecretClicks(next)
    if (next === 3) {
      setSecretOpen(true)
      setSecretClicks(0)
      audioEngine.sparkle()
    }
  }

  const sendWish = (event) => {
    event.preventEvent?.()
    event.preventDefault()
    const clean = wish.trim().slice(0, 180)
    if (!clean) return
    localStorage.setItem('akrom-wish', clean)
    setWish(clean)
    setWishSent(true)
    setFireworksBurst((n) => n + 20)
    audioEngine.sparkle()
  }

  const clearWish = () => {
    localStorage.removeItem('akrom-wish')
    setWish('')
    setWishSent(false)
  }

  return (
    <main className={`experience ${openingReady ? 'opening-ready' : 'opening-pending'}`}>
      <CinematicBackground
        openingReady={openingReady}
        onEnding={celebrateEnding}
        scene={phase === 'intro' ? 'opening' : phase === 'countdown' ? 'transition' : phase === 'celebration' ? 'ending' : null}
      />
      <div className="sky-vignette" aria-hidden="true" />
      <div className="aurora" aria-hidden="true" />
      <FireworksCanvas burst={fireworksBurst} reducedMotion={reduced} />
      <div className="scroll-progress" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />

      <nav className="chapter-nav" aria-label="Navigasi chapter">
        {chapters.map(([label, id]) => (
          <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })} aria-label={`Ke ${label}`}>
            <span />
          </button>
        ))}
      </nav>

      <SoundControl sound={sound} setSound={setSound} />

      {phase === 'intro' && (
        <section className="chapter intro" id="intro" aria-label="Pembuka">
          <div className="intro-stars" aria-hidden="true" />
          <div className="intro-content">
            <p className="eyebrow">Every ending is a new beginning.</p>
            <h1 className="wordmark" onClick={handleSecretClick}>PROJECT AKROM</h1>
            <p className="chapter-kicker">A NEW CHAPTER</p>
            <div className="year-back" aria-hidden="true">2027</div>
            <p className="personal-greeting">Hey, {name || 'beautiful soul'}.<br />This little moment is for you.</p>
            <button className="primary-button glow-button" type="button" onClick={begin}>
              <span>BEGIN THE EXPERIENCE</span>
            </button>
            <button className="text-button" type="button" onClick={skip}>Skip animation</button>
            <p className="intro-note">A little moment made especially for you.</p>
          </div>
        </section>
      )}

      {phase === 'countdown' && (
        <section className="chapter countdown" aria-live="assertive" aria-label="Countdown">
          <p className="eyebrow">The final moments of 2026...</p>
          <div className="countdown-ring" key={count}>
            <span className="countdown-number">{count}</span>
          </div>
          <button className="text-button countdown-skip" type="button" onClick={skip}>Skip</button>
        </section>
      )}

      {phase === 'celebration' && (
        <section className="chapter celebration" aria-label="Perayaan">
          <div className="celebration-light" />
          <h1 className="celebration-title">
            <span>HAPPY</span>
            <span>NEW YEAR</span>
          </h1>
          <div className="celebration-year">2027</div>
          <p>Welcome to a new beginning.</p>
        </section>
      )}

      {phase !== 'intro' && phase !== 'countdown' && (
        <>
          <section className="chapter message-section" id="message">
            <div className="chapter-label">01 / THE MESSAGE</div>
            <article className="message-card">
              <p className="opening-line reveal" data-mood="opening">2026 was a chapter.<br /><strong>2027 is a new story.</strong></p>
              <p className="reveal" data-mood="care">Tidak semua hari di tahun lalu berjalan seperti yang kita harapkan. Ada mimpi yang belum tercapai, cerita yang belum selesai, dan perjuangan yang mungkin tidak pernah dilihat orang lain.</p>
              <p className="reveal" data-mood="care">Tapi kamu masih di sini. <em>Dan itu sudah menjadi sesuatu yang luar biasa.</em></p>
              <blockquote className="reveal" data-mood="gratitude">Terima kasih sudah bertahan sejauh ini.</blockquote>
              <p className="reveal" data-mood="apology">Kalau ada kata atau sikapku yang pernah membuatmu sedih, maafkan aku. Aku masih belajar untuk lebih memahami dan menjaga hatimu.</p>
              <p className="reveal" data-mood="care">Semoga tahun 2027 membawa hati yang lebih tenang, kebahagiaan yang lebih luas, kesehatan, keberanian, rezeki yang baik, dan orang-orang yang tulus di sekitarmu.</p>
              <p className="reveal" data-mood="hope">Semoga apa yang pernah membuatmu terluka perlahan tergantikan oleh sesuatu yang membuatmu tersenyum. Semoga mimpi yang kamu simpan diam-diam menemukan jalannya.</p>
              <p className="reveal" data-mood="hope">Tidak perlu menjadi sempurna. Tidak perlu terburu-buru. Cukup terus melangkah.</p>
              <div className="final-lines reveal" data-mood="ending">
                <span>Awal baru.</span>
                <span>Harapan baru.</span>
                <span>Cerita baru.</span>
              </div>
              <p className="signature">HAPPY NEW YEAR 2027.</p>
              <p className="signature-by">WITH LOVE AND HOPE,<br />PROJECT AKROM.</p>
            </article>
          </section>

          <section className="chapter wish-section" id="wish">
            <div className="wish-glow" aria-hidden="true" />
            <div className="chapter-label">02 / MAKE A WISH</div>
            <div className="wish-inner">
              <p className="eyebrow">A quiet moment for hope</p>
              <h2>MAKE A WISH<br />FOR 2027</h2>
              <p className="wish-description">Setiap awal tahun membawa ruang untuk sebuah harapan. Apa harapan kecilmu untuk tahun ini?</p>
              {wishSent ? (
                <div className="wish-success" role="status">
                  <div className="wish-star">✦</div>
                  <p>May your wish find its way.</p>
                  <p className="saved-wish">“{wish}”</p>
                  <button className="text-button" type="button" onClick={clearWish}>Hapus harapan</button>
                </div>
              ) : (
                <form onSubmit={sendWish} className="wish-form">
                  <label htmlFor="wish-input" className="sr-only">Harapanmu untuk 2027</label>
                  <textarea id="wish-input" value={wish} maxLength={180} onChange={(e) => setWish(e.target.value)} placeholder="Tuliskan harapanmu di sini..." />
                  <button className="primary-button" type="submit" disabled={!wish.trim()}>
                    <span>SEND MY WISH TO THE STARS</span>
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="chapter surprise-section" id="surprise">
            <div className="chapter-label">03 / A LITTLE SURPRISE</div>
            {!surpriseOpen ? (
              <div className="envelope" role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSurpriseOpen(true)} onClick={() => setSurpriseOpen(true)} aria-label="Buka kejutan">
                <div className="envelope-seal">A</div>
                <p>Something special is waiting for you.</p>
                <button className="primary-button" type="button" onClick={(e) => { e.stopPropagation(); setSurpriseOpen(true); setFireworksBurst((n) => n + 30) }}>
                  <span>OPEN YOUR SURPRISE</span>
                </button>
              </div>
            ) : (
              <article className="surprise-card">
                <div className="card-flourish">✦</div>
                <p className="card-greeting">Hey, kamu yang sedang membaca ini.</p>
                <p>Aku mungkin tidak tahu bagaimana tahun 2026 berjalan untukmu. Mungkin indah. Mungkin berat. Mungkin penuh hal yang tidak pernah kamu ceritakan kepada siapa pun.</p>
                <p>Tapi hari ini kamu memiliki kesempatan untuk memulai halaman baru. Semoga kamu menemukan kebahagiaan yang tidak perlu kamu pura-pura rasakan.</p>
                <p>Semoga kamu dikelilingi orang-orang yang menghargai keberadaanmu. Semoga tahun ini lebih baik dari yang kamu bayangkan.</p>
                <p>Jika hari-hari nanti kembali terasa berat, ingatlah bahwa kamu pernah melewati banyak hal sebelumnya. Kamu lebih kuat daripada yang kamu kira.</p>
                <p className="card-signature">Selamat Tahun Baru 2027.<br />— PROJECT AKROM</p>
                <button className="text-button" type="button" onClick={() => setFireworksBurst((n) => n + 50)}>REVEAL THE MAGIC</button>
              </article>
            )}
          </section>

          <section className="chapter finale" id="finale" data-mood="ending">
            <div className="chapter-label">04 / THE NEW BEGINNING</div>
            <p className="eyebrow">THIS IS NOT THE END.</p>
            <h2>IT'S THE<br /><strong>BEGINNING.</strong></h2>
            <div className="final-year">2027</div>
            <p className="chance-copy">365 new days.<br />365 new chances.<br /><em>A thousand possibilities.</em></p>
            <p className="make-year">Make this year yours.</p>
            <p className="romantic-new-year">Happy New Year 2027, Sayang.</p>
            <div className="final-actions">
              <button className="primary-button" type="button" onClick={replay}><span>CELEBRATE AGAIN</span></button>
              <ShareButton />
            </div>
            <div className="final-signature">
              <button type="button" onClick={handleSecretClick}>BY PROJECT AKROM</button>
              <p>Created with imagination, hope, and a little magic.</p>
            </div>
            <footer>
              <span>PROJECT AKROM © 2027</span>
              <span>A New Chapter Experience.</span>
            </footer>
          </section>
        </>
      )}

      <button className="back-top" type="button" aria-label="Kembali ke atas" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}>↑</button>
      <SecretMessage open={secretOpen} onClose={() => setSecretOpen(false)} />
    </main>
  )
}

export default App
