class AudioEngine {
  constructor() {
    this.context = null
    this.enabled = false
    this.ambient = null
    this.chordTimer = null
  }

  setEnabled(value) {
    this.enabled = value
    if (value) {
      this.enable()
      this.startAmbient()
    } else {
      this.stopAmbient()
    }
  }

  enable() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      this.context = new AudioContext()
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {})
  }

  startAmbient() {
    if (!this.enabled || !this.context || this.ambient) return

    const context = this.context
    const filter = context.createBiquadFilter()
    const master = context.createGain()
    const voices = [0.009, 0.012, 0.008, 0.006, 0.004].map((volume) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      gain.gain.value = 0.0001
      oscillator.connect(gain).connect(filter)
      oscillator.start()
      return { oscillator, gain, volume }
    })

    filter.type = 'lowpass'
    filter.frequency.value = 1100
    filter.Q.value = 0.45
    master.gain.value = 0.0001
    filter.connect(master).connect(context.destination)
    const ambient = { voices, filter, master }
    this.ambient = ambient

    const chords = [
      [36, 48, 55, 59, 62],
      [33, 45, 52, 55, 59],
      [29, 41, 48, 52, 55],
      [31, 43, 50, 54, 57],
    ]
    let chordIndex = 0
    const setChord = (notes, fadeIn = false) => {
      const now = context.currentTime
      voices.forEach(({ oscillator, gain, volume }, index) => {
        const startAt = fadeIn ? now : now + 0.75
        if (!fadeIn) gain.gain.setTargetAtTime(0.0001, now, 0.24)
        oscillator.frequency.setTargetAtTime(440 * (2 ** ((notes[index] - 69) / 12)), startAt, 0.04)
        gain.gain.setTargetAtTime(volume, startAt, fadeIn ? 2.8 : 1.8)
      })
    }

    master.gain.setTargetAtTime(0.52, context.currentTime, 2.5)
    setChord(chords[chordIndex], true)
    this.chordTimer = window.setInterval(() => {
      if (!this.enabled || this.ambient !== ambient) return
      chordIndex = (chordIndex + 1) % chords.length
      setChord(chords[chordIndex])
    }, 11000)
  }

  stopAmbient() {
    const ambient = this.ambient
    if (!ambient || !this.context) return
    this.ambient = null
    window.clearInterval(this.chordTimer)
    this.chordTimer = null
    ambient.master.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.3)
    window.setTimeout(() => {
      ambient.voices.forEach(({ oscillator, gain }) => {
        oscillator.stop()
        oscillator.disconnect()
        gain.disconnect()
      })
      ambient.filter.disconnect()
      ambient.master.disconnect()
    }, 1600)
  }

  tone(frequency = 440, duration = 0.35, volume = 0.025, type = 'sine', delay = 0) {
    if (!this.enabled || !this.context) return
    const start = this.context.currentTime + delay
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(this.context.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.05)
  }

  countdown() { this.tone(220, 0.2, 0.025, 'sine') }
  sparkle() { [523, 659, 784].forEach((frequency, i) => this.tone(frequency, 0.7, 0.018, 'sine', i * 0.08)) }
  celebration() {
    [262, 330, 392, 523].forEach((frequency, i) => this.tone(frequency, 1.1, 0.022, 'triangle', i * 0.12))
  }
}

export const audioEngine = new AudioEngine()
