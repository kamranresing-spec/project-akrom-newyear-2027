import { audioEngine } from '../utils/audio.js'

export default function SoundControl({ sound, setSound }) {
  const toggle = () => {
    const enabled = !sound
    audioEngine.setEnabled(enabled)
    setSound(enabled)
  }
  return (
    <button className="sound-control" type="button" onClick={toggle} aria-label={sound ? 'Mute music and effects' : 'Enable original music and effects'}>
      <span className={sound ? 'sound-bars active' : 'sound-bars'} aria-hidden="true"><i /><i /><i /></span>
      <span>{sound ? 'MUSIC ON' : 'MUSIC OFF'}</span>
    </button>
  )
}
