export function getPersonalName() {
  const value = new URLSearchParams(window.location.search).get('name')
  if (!value) return ''
  const clean = Array.from(value)
    .filter((character) => {
      const code = character.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')
    .trim()
    .slice(0, 24)
  return /^[\p{L}\p{N} .,'_-]+$/u.test(clean) ? clean : ''
}

export async function copyOrShare() {
  const shareData = {
    title: 'PROJECT AKROM — A New Chapter 2027',
    text: 'Aku membuat sedikit keajaiban untukmu. Buka pengalaman ini dan mulai chapter baru.',
    url: window.location.href,
  }
  if (navigator.share) {
    try {
      await navigator.share(shareData)
      return { message: 'Experience shared.' }
    } catch (error) {
      if (error?.name === 'AbortError') return { message: '' }
    }
  }
  try {
    await navigator.clipboard.writeText(window.location.href)
    return { message: 'Link berhasil disalin.' }
  } catch {
    return { message: `Salin link ini: ${window.location.href}` }
  }
}
