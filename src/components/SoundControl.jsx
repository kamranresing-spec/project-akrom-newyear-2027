import { useState } from 'react'

export default function SoundControl({ sound, setSound }) {
  const [attempted, setAttempted] = useState(false)
  const toggle = () => {
    setAttempted(true)
    setSound((value) => !value)
  }
  return (
    <button className="sound-control" type="button" onClick={toggle} aria-label={sound ? 'Mute sound' : 'Enable sound'}>
      <span className={sound ? 'sound-bars active' : 'sound-bars'} aria-hidden="true"><i /><i /><i /></span>
      <span>{sound ? 'MUTE' : attempted ? 'SOUND OFF' : 'SOUND OFF'}</span>
    </button>
  )
}
