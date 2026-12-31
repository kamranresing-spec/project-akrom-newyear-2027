class AudioEngine {
  constructor() {
    this.context = null
    this.enabled = false
  }

  setEnabled(value) {
    this.enabled = value
    if (value) this.enable()
  }

  enable() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      this.context = new AudioContext()
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {})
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
