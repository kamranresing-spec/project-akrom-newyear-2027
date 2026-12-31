export function getPersonalName(defaultName = 'Kamu') {
  const value = new URLSearchParams(window.location.search).get('name')
  if (!value) return defaultName
  const clean = Array.from(value)
    .filter((character) => {
      const code = character.charCodeAt(0)
      return !(code <= 31 || (code >= 127 && code <= 159))
    })
    .join('')
    .trim()
  const segments = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean), ({ segment }) => segment)
    : Array.from(clean)
  return segments.slice(0, 32).join('') || defaultName
}
