import { useEffect, useRef, useState } from 'react'

export default function FoodImage({
  src,
  alt,
  emoji = '🍽️',
  className = '',
  ratio = '4 / 3',
  loading = 'lazy',
  fetchPriority,
  sizes,
  width = 1200,
  height = 900,
  transparent = false,
}) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const imageRef = useRef(null)

  // Une image déjà présente dans le cache peut terminer son chargement avant
  // que React n'ait attaché onLoad. On vérifie donc aussi img.complete après
  // chaque changement de source pour éviter un visuel resté transparent.
  useEffect(() => {
    setFailed(false)
    setLoaded(false)

    const image = imageRef.current
    if (!image) return
    if (image.complete) {
      if (image.naturalWidth > 0) setLoaded(true)
      else setFailed(true)
    }
  }, [src])

  const showImage = Boolean(src) && !failed

  return (
    <div
      className={`food-image ${showImage ? '' : 'food-image--fallback'} ${
        loaded ? 'is-loaded' : ''
      } ${className}`.trim()}
      style={{ aspectRatio: ratio }}
    >
      {showImage ? (
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          loading={loading}
          fetchpriority={fetchPriority}
          decoding="async"
          width={width}
          height={height}
          sizes={sizes}
          className={transparent ? 'is-transparent' : ''}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="food-image__fallback"
          role="img"
          aria-label={alt}
        >
          <span className="food-image__emoji" aria-hidden="true">
            {emoji}
          </span>
          <span className="food-image__pattern" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}
