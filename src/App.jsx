import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FireworksCanvas from './components/FireworksCanvas.jsx'
import SoundControl from './components/SoundControl.jsx'
import { storyConfig } from './loveConfig.js'
import { getPersonalName } from './utils/share.js'
import { audioEngine } from './utils/audio.js'
import './App.css'

const sceneCount = 5
const heartPoints = [
  [50, 82], [34, 70], [19, 53], [16, 40], [21, 28], [32, 24],
  [42, 29], [50, 40], [58, 29], [68, 24], [79, 28], [84, 40],
  [81, 53], [66, 70], [50, 82],
]
const heartEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14]]

function interpolate(text, values) {
  const replacements = typeof values === 'string' ? { name: values } : values
  return text.replace(/\{(\w+)\}/g, (_, key) => String(replacements[key] ?? ''))
}

function graphemes(value) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value), ({ segment }) => segment)
  }
  return Array.from(value)
}

function App() {
  const name = useMemo(() => getPersonalName(storyConfig.defaultName), [])
  const [scene, setScene] = useState(0)
  const [openedMemories, setOpenedMemories] = useState([])
  const [activeMemory, setActiveMemory] = useState(null)
  const [answer, setAnswer] = useState('')
  const [sound, setSound] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [holdProgress, setHoldProgress] = useState(0)
  const [typedCharacters, setTypedCharacters] = useState(0)
  const holdTimer = useRef(null)
  const holdFrame = useRef(null)
  const holdStarted = useRef(0)
  const holdPointer = useRef(null)
  const memoryButton = useRef(null)
  const memoryDialog = useRef(null)
  const letterCharacters = useMemo(() => graphemes(interpolate(storyConfig.letter.message, name)), [name])
  const typewriterFinished = reduced || typedCharacters >= letterCharacters.length
  const displayedLetter = letterCharacters.slice(0, typewriterFinished ? letterCharacters.length : typedCharacters).join('')

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    audioEngine.setEnabled(sound)
  }, [sound])

  useEffect(() => {
    if (scene !== 3 || typedCharacters >= letterCharacters.length) return undefined
    if (reduced) return undefined
    const timer = window.setInterval(() => {
      setTypedCharacters((current) => Math.min(letterCharacters.length, current + 2))
    }, 24)
    return () => window.clearInterval(timer)
  }, [letterCharacters.length, reduced, scene, typedCharacters])

  useEffect(() => {
    if (!activeMemory) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActiveMemory(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeMemory])

  useEffect(() => {
    if (activeMemory) {
      memoryDialog.current?.querySelector('button')?.focus()
    } else {
      memoryButton.current?.focus()
    }
  }, [activeMemory])

  const stopHold = useCallback(() => {
    window.clearTimeout(holdTimer.current)
    cancelAnimationFrame(holdFrame.current)
    holdTimer.current = null
    holdPointer.current = null
    setHoldProgress(0)
  }, [])

  const startHold = useCallback(() => {
    if (holdTimer.current || scene !== 0) return
    holdStarted.current = performance.now()
    const updateProgress = (time) => {
      const progress = Math.min(1, (time - holdStarted.current) / storyConfig.holdDuration)
      setHoldProgress(progress)
      if (progress < 1) holdFrame.current = requestAnimationFrame(updateProgress)
    }
    holdFrame.current = requestAnimationFrame(updateProgress)
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = null
      cancelAnimationFrame(holdFrame.current)
      setHoldProgress(1)
      setScene(1)
      audioEngine.sparkle()
    }, storyConfig.holdDuration)
  }, [scene])

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current)
    cancelAnimationFrame(holdFrame.current)
  }, [])

  const openMemory = (memory) => {
    memoryButton.current = document.activeElement
    setActiveMemory(memory)
    setOpenedMemories((current) => current.includes(memory.id) ? current : [...current, memory.id])
    audioEngine.sparkle()
  }

  const replay = () => {
    stopHold()
    setScene(0)
    setOpenedMemories([])
    setActiveMemory(null)
    setAnswer('')
    setTypedCharacters(0)
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const particleCount = reduced ? 8 : window.innerWidth < 600 ? 18 : 32
  const particles = Array.from({ length: particleCount }, (_, index) => ({
    id: index,
    style: {
      '--x': `${(index * 47 + 11) % 100}%`,
      '--delay': `${-((index * 13) % 29)}s`,
      '--duration': `${18 + (index * 7) % 19}s`,
      '--size': `${2 + (index * 3) % 4}px`,
    },
  }))
  const mood = scene === 0 ? 'opening' : scene === 1 ? 'memories' : scene === 2 ? 'constellation' : scene === 3 ? 'letter' : 'finale'

  return (
    <main className={`experience scene-${scene} mood-${mood} ${scene === 0 ? 'opening' : ''}`} data-scene={scene}>
      <div className="sky-backdrop" aria-hidden="true">
        <div className="sky-haze" />
        <div className="sky-lights" />
        <div className="sky-grain" />
        <div className="sky-stars" />
        <div className="particle-layer">
          {particles.map(({ id, style }) => <span className={`particle particle-${id % 4}`} key={id} style={style} />)}
        </div>
      </div>
      <div className="scene-vignette" aria-hidden="true" />
      <FireworksCanvas active={scene === 4} burst={answer ? 1 : 0} reducedMotion={reduced} />
      <SoundControl sound={sound} setSound={setSound} labels={storyConfig.navigation} />

      <header className="story-header">
        <a className="story-mark" href="#top" onClick={(event) => event.preventDefault()} aria-label={storyConfig.title}>
          <span className="story-mark-star" aria-hidden="true">✦</span>
          <span>{storyConfig.title}</span>
        </a>
        <p>{storyConfig.subtitle}</p>
      </header>

      <div className="scene-progress" role="status" aria-live="polite">
        <span>{interpolate(storyConfig.navigation.progress, { current: scene + 1, total: sceneCount })}</span>
        <div className="progress-dots" aria-hidden="true">
          {Array.from({ length: sceneCount }, (_, index) => <i className={index <= scene ? 'is-active' : ''} key={index} />)}
        </div>
      </div>

      {scene === 0 && (
        <section className="story-scene opening-scene" aria-labelledby="opening-title">
          <span className="opening-glow" aria-hidden="true" />
          <p className="scene-eyebrow">{storyConfig.scenes.firstStar}</p>
          <h1 id="opening-title">{storyConfig.title}</h1>
          <p className="scene-tagline">{storyConfig.tagline}</p>
          <p className="opening-greeting">{interpolate(storyConfig.holdScene.greeting, name)}</p>
          <p className="opening-copy">{storyConfig.holdScene.lineOne}<br />{storyConfig.holdScene.lineTwo}</p>
          <button
            className={`hold-star ${holdProgress > 0 ? 'is-holding' : ''}`}
            type="button"
            aria-label={storyConfig.holdScene.accessibleLabel}
            aria-describedby="hold-instruction"
            onPointerDown={(event) => {
              event.preventDefault()
              holdPointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
              event.currentTarget.setPointerCapture?.(event.pointerId)
              startHold()
            }}
            onPointerUp={stopHold}
            onPointerCancel={stopHold}
            onLostPointerCapture={stopHold}
            onPointerMove={(event) => {
              const pointer = holdPointer.current
              if (pointer?.id === event.pointerId && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 28) stopHold()
            }}
            onKeyDown={(event) => {
              if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
                event.preventDefault()
                startHold()
              }
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') stopHold()
            }}
            onBlur={stopHold}
            onContextMenu={(event) => event.preventDefault()}
          >
            <span className="hold-star-ring" aria-hidden="true" />
            <span className="hold-star-core" aria-hidden="true">✦</span>
            <svg className="hold-star-progress" viewBox="0 0 70 70" aria-hidden="true">
              <circle
                cx="35"
                cy="35"
                r="32"
                strokeDasharray={2 * Math.PI * 32}
                strokeDashoffset={2 * Math.PI * 32 * (1 - holdProgress)}
              />
            </svg>
          </button>
          <p id="hold-instruction" className="hold-instruction">{storyConfig.holdScene.instruction}</p>
          <p className="scene-hint">{storyConfig.holdScene.hint}</p>
        </section>
      )}

      {scene === 1 && (
        <section className="story-scene memories-scene" aria-labelledby="memories-title">
          <p className="scene-eyebrow">{storyConfig.scenes.memories}</p>
          <h2 id="memories-title">{storyConfig.memoriesScene.title}</h2>
          <p className="scene-copy">{storyConfig.memoriesScene.subtitle}</p>
          <div className="memory-stars">
            {storyConfig.memories.map((memory, index) => (
              <button
                className={`memory-star ${openedMemories.includes(memory.id) ? 'is-opened' : ''}`}
                type="button"
                key={memory.id}
                onClick={() => openMemory(memory)}
                aria-label={interpolate(storyConfig.memoriesScene.openMemoryLabel, { number: index + 1, title: memory.title })}
                aria-haspopup="dialog"
              >
                <span className="memory-star-glyph" aria-hidden="true">✦</span>
                <span className="memory-star-number">{memory.number}</span>
                <span className="memory-star-label">{memory.label}</span>
              </button>
            ))}
          </div>
          <p className="memory-instruction">{storyConfig.memoriesScene.instruction}</p>
          <p className="memory-count" role="status">{storyConfig.memoriesScene.count.replace('{opened}', openedMemories.length)}</p>
          {openedMemories.length === storyConfig.memories.length && (
            <div className="memory-continue">
              <p>{storyConfig.memoriesScene.allOpened} {storyConfig.memoriesScene.continueHint}</p>
              <button className="text-link" type="button" onClick={() => { setScene(2); audioEngine.sparkle() }}>
                {storyConfig.memoriesScene.continueButton}<span aria-hidden="true"> →</span>
              </button>
            </div>
          )}
        </section>
      )}

      {scene === 2 && (
        <section className="story-scene constellation-scene" aria-labelledby="constellation-title">
          <p className="scene-eyebrow">{storyConfig.scenes.constellation}</p>
          <div className="heart-constellation">
            <svg viewBox="0 0 100 100" role="img" aria-label={interpolate(storyConfig.constellation.accessibleLabel, name)}>
              {heartEdges.map(([start, end], index) => {
                const length = Math.hypot(heartPoints[end][0] - heartPoints[start][0], heartPoints[end][1] - heartPoints[start][1])
                return (
                  <line
                    className="constellation-edge"
                    key={`${start}-${end}`}
                    x1={heartPoints[start][0]}
                    y1={heartPoints[start][1]}
                    x2={heartPoints[end][0]}
                    y2={heartPoints[end][1]}
                    strokeDasharray={length}
                    strokeDashoffset={length}
                    style={{ '--line-length': length, animationDelay: `${index * 90}ms` }}
                  />
                )
              })}
              {heartPoints.slice(0, -1).map(([x, y], index) => (
                <circle className="constellation-star" cx={x} cy={y} r={index % 3 === 0 ? 1.05 : 0.62} key={`${x}-${y}-${index}`} />
              ))}
              <text x="50" y="58" textAnchor="middle" className="constellation-name">{name}</text>
              <text x="50" y="66" textAnchor="middle" className="constellation-year">{storyConfig.year}</text>
            </svg>
          </div>
          <h2 id="constellation-title">{storyConfig.constellation.lineOne}<br />{storyConfig.constellation.lineTwo}</h2>
          <p className="constellation-emphasis">{storyConfig.constellation.lineThree}</p>
          <p className="constellation-caption">{storyConfig.constellation.caption}</p>
          <p className="scene-hint">{storyConfig.constellation.note}</p>
          <div className="scene-actions">
            <button className="quiet-button" type="button" onClick={() => setScene(1)}>{storyConfig.constellation.backButton}</button>
            <button className="gold-button" type="button" onClick={() => { setScene(3); setTypedCharacters(0); audioEngine.sparkle() }}>
              {storyConfig.constellation.continueButton}<span aria-hidden="true"> →</span>
            </button>
          </div>
        </section>
      )}

      {scene === 3 && (
        <section className="story-scene letter-scene" aria-labelledby="letter-title">
          <p className="scene-eyebrow">{storyConfig.scenes.letter}</p>
          <p className="letter-overline">{storyConfig.letter.eyebrow}</p>
          <h2 id="letter-title">{interpolate(storyConfig.letter.title, name)}</h2>
          <p className="letter-subtitle">{storyConfig.letter.subtitle}</p>
          <article className="letter-scroll" aria-label={interpolate(storyConfig.letter.title, name)} tabIndex="0">
            <p className="letter-text" aria-live="off">{displayedLetter}{!typewriterFinished && <span className="typewriter-caret" aria-hidden="true" />}</p>
          </article>
          <div className="scene-actions letter-actions">
            {!typewriterFinished && (
              <button className="quiet-button" type="button" onClick={() => setTypedCharacters(letterCharacters.length)}>
                {storyConfig.letter.skipButton}
              </button>
            )}
            {typewriterFinished && (
              <button className="gold-button" type="button" onClick={() => { setScene(4); audioEngine.sparkle() }}>
                {storyConfig.letter.continueButton}<span aria-hidden="true"> →</span>
              </button>
            )}
          </div>
          <button className="quiet-button letter-back" type="button" onClick={() => setScene(2)}>{storyConfig.letter.backButton}</button>
        </section>
      )}

      {scene === 4 && (
        <section className={`story-scene finale-scene ${answer ? 'has-answer' : ''}`} aria-labelledby="finale-title">
          {!answer ? (
            <>
              <p className="scene-eyebrow">{storyConfig.scenes.question}</p>
              <h2 id="finale-title">{storyConfig.question.title}<span>2027</span></h2>
              <p className="finale-greeting">{interpolate(storyConfig.question.greeting, name)}</p>
              <p className="finale-prompt">{storyConfig.question.prompt}</p>
              <div className="answer-buttons">
                <button className="gold-button" type="button" onClick={() => { setAnswer('mau'); audioEngine.celebration() }}>
                  {storyConfig.question.yesButton}
                </button>
                <button className="outline-button" type="button" onClick={() => { setAnswer('mauBanget'); audioEngine.celebration() }}>
                  {storyConfig.question.veryYesButton}
                </button>
              </div>
            </>
          ) : (
            <div className="closing-message" aria-live="polite">
              <p className="scene-eyebrow">{storyConfig.question.responses[answer].title}</p>
              <h2 id="finale-title">{interpolate(storyConfig.question.closingTitle, name)}</h2>
              <p>{storyConfig.question.responses[answer].text}</p>
              <p className="closing-wish">{storyConfig.question.closingText}</p>
              <p className="closing-signature">{storyConfig.question.closingSignature}<br /><span>{storyConfig.question.closingNote}</span></p>
              <button className="gold-button replay-button" type="button" onClick={replay}>
                <span aria-hidden="true">↻</span> {storyConfig.question.replayButton}
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="story-footer">
        <span>✦</span> {storyConfig.subtitle} <span>✦</span>
      </footer>

      {activeMemory && (
        <div
          className="memory-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveMemory(null)
          }}
        >
          <section
            className="memory-dialog"
            ref={memoryDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-dialog-title"
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return
              const controls = Array.from(event.currentTarget.querySelectorAll('button:not(:disabled)'))
              const first = controls[0]
              const last = controls[controls.length - 1]
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last?.focus()
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first?.focus()
              }
            }}
          >
            <button className="dialog-close" type="button" onClick={() => setActiveMemory(null)} aria-label={storyConfig.memoriesScene.closeButton}>×</button>
            <p className="scene-eyebrow">{activeMemory.label} · {activeMemory.number}</p>
            <h2 id="memory-dialog-title">{activeMemory.title}</h2>
            <p>{activeMemory.text}</p>
            <button className="gold-button" type="button" onClick={() => setActiveMemory(null)}>{storyConfig.memoriesScene.closeButton}</button>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
