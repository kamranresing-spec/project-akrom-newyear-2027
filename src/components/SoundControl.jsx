import { audioEngine } from '../utils/audio.js'

export default function SoundControl({ labels, sound, setSound }) {
  if (typeof window === 'undefined' || !(window.AudioContext || window.webkitAudioContext)) return null

  const toggle = () => {
    const enabled = !sound
    audioEngine.setEnabled(enabled)
    setSound(enabled)
  }
  return (
    <button
      className={`sound-control ${sound ? 'is-playing' : ''}`}
      type="button"
      onClick={toggle}
      aria-label={sound ? labels.musicOn : labels.musicOff}
      aria-pressed={sound}
    >
      <span className={sound ? 'sound-bars active' : 'sound-bars'} aria-hidden="true"><i /><i /><i /></span>
      <span>{sound ? labels.musicOn : labels.musicOff}</span>
    </button>
  )
}
