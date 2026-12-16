import responsiveManifest from '../assets/responsive-manifest.json'

function getSrcSet(src) {
  if (typeof src !== 'string') return undefined
  let filename
  try {
    const sourceUrl = new URL(src, window.location.href)
    if (sourceUrl.origin !== window.location.origin) return undefined
    filename = decodeURIComponent(sourceUrl.pathname.split('/').pop())
  } catch {
    return undefined
  }
  if (!/\.(avif|jpe?g|png|webp)$/i.test(filename)) return undefined
  const sourceName = filename
    .replace(/\.[^.]+$/, '')
    .replace(/-[a-z0-9_-]{8}$/i, '')
  if (!sourceName) return undefined
  const variants = responsiveManifest[sourceName]
  if (!variants) return undefined
  return variants
    .map(({ width, url }) => `${url} ${width}w`)
    .join(', ')
}

export function ResponsiveImage({
  src,
  sizes = '(max-width: 768px) 76vw, 25vw',
  loading = 'lazy',
  decoding = 'async',
  ...attributes
}) {
  const srcSet = getSrcSet(src)
  return <img
    src={src}
    srcSet={srcSet}
    sizes={srcSet ? sizes : undefined}
    loading={loading}
    decoding={decoding}
    {...attributes}
  />
}
