import { useState } from 'react'
import { copyOrShare } from '../utils/share.js'

export default function ShareButton() {
  const [notice, setNotice] = useState('')
  const share = async () => {
    const result = await copyOrShare()
    setNotice(result.message)
  }
  return (
    <div className="share-wrap">
      <button className="outline-button" type="button" onClick={share}>SHARE THIS EXPERIENCE</button>
      {notice && <p className="share-notice" role="status">{notice}</p>}
    </div>
  )
}
