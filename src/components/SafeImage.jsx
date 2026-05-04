import { useState } from 'react'

const COLORS = [
  ['#FDEBD0', '#E67E22'],
  ['#D5F5E3', '#1D6B4C'],
  ['#F5CBA7', '#935116'],
  ['#E8DAEF', '#7D3C98'],
  ['#F9E79F', '#B7950B'],
  ['#FCF3CF', '#D4AC0D'],
  ['#FAD7A1', '#E67E22'],
  ['#BDC3C7', '#2C3E50'],
]

const BLOCKED_PATTERNS = [
  'bing.com/images',
  'google.com/search',
  'googleapis.com',
  'facebook.com',
  'pinterest.com',
]

function isBlockedUrl(url) {
  if (!url) return false
  if (url.startsWith('data:') || url.startsWith('blob:')) return false
  if (url.startsWith('/') || url.startsWith('./') || url.startsWith('../')) return false
  try {
    const u = new URL(url)
    const full = u.hostname + u.pathname
    return BLOCKED_PATTERNS.some((p) => full.includes(p))
  } catch {
    return false
  }
}

export default function SafeImage({ src, alt, className = '', text = '' }) {
  const [failed, setFailed] = useState(false)
  const label = text || alt || '?'
  const idx = Math.abs(hashCode(label)) % COLORS.length
  const [bg, fg] = COLORS[idx]

  const svgSrc = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect fill="${bg}" width="400" height="400"/>
      <text fill="${fg}" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="48" font-weight="600" x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${escapeXml(label)}</text>
    </svg>`
  )}`

  if (!src || failed || isBlockedUrl(src)) {
    return <img className={className} src={svgSrc} alt={alt || ''} />
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt || ''}
      onError={() => setFailed(true)}
    />
  )
}

function escapeXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function hashCode(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}
