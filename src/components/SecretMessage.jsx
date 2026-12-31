import { useEffect, useRef } from 'react'

export default function SecretMessage({ open, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="secret-modal" role="dialog" aria-modal="true" aria-labelledby="secret-title">
        <div className="secret-stars" aria-hidden="true">✦ · ✧ · ✦</div>
        <p className="eyebrow">A secret found</p>
        <h2 id="secret-title">Pesan Rahasia</h2>
        <div className="secret-copy">
          <p>Hey, kamu menemukan pesan rahasia ini.</p>
          <p>Terima kasih sudah meluangkan waktu untuk membuka halaman kecil ini. Mungkin kita saling mengenal, mungkin juga tidak.</p>
          <p>Tapi aku harap sesuatu yang baik terjadi padamu tahun ini. Semoga kamu menemukan alasan untuk tersenyum, bahkan pada hari-hari yang terasa biasa.</p>
          <p>Semoga 2027 mempertemukanmu dengan versi terbaik dirimu. Terus bermimpi. Terus melangkah. Jangan kehilangan dirimu sendiri.</p>
        </div>
        <p className="secret-signature">— PROJECT AKROM</p>
        <button ref={closeRef} className="text-button" type="button" onClick={onClose}>Close</button>
      </section>
    </div>
  )
}
