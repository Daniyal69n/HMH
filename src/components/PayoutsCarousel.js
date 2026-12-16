'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from './PayoutsCarousel.module.css'

const STEP_PX = 228
const SPEED_PX_PER_SEC = 36

export default function PayoutsCarousel({
  compact = false,
  title = 'Payouts we send to students',
  subtitle = 'Real payments Shoaib has sent to students for the sales they made.'
}) {
  const [images, setImages] = useState([])
  const [offset, setOffset] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState(null)
  const trackRef = useRef(null)
  const loopWidthRef = useRef(0)
  const offsetRef = useRef(0)
  const pausedRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(`/api/payout-screenshots?_t=${Date.now()}`)
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled && Array.isArray(data)) {
          setImages(data.filter((item) => item?.imageUrl))
        }
      } catch (err) {
        console.warn('Failed to load payout screenshots:', err.message)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const loopItems = useMemo(() => {
    if (!images.length) return []
    // Duplicate enough times for a seamless infinite track
    const copies = images.length < 4 ? 4 : 2
    return Array.from({ length: copies }, (_, copyIndex) =>
      images.map((item, index) => ({
        ...item,
        key: `${item.id || index}-${copyIndex}`
      }))
    ).flat()
  }, [images])

  const measureLoop = useCallback(() => {
    const track = trackRef.current
    if (!track || !images.length) {
      loopWidthRef.current = 0
      return
    }
    const totalWidth = track.scrollWidth
    const copies = images.length < 4 ? 4 : 2
    loopWidthRef.current = totalWidth / copies
  }, [images.length])

  useEffect(() => {
    measureLoop()
    window.addEventListener('resize', measureLoop)
    return () => window.removeEventListener('resize', measureLoop)
  }, [measureLoop, loopItems.length])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    offsetRef.current = offset
  }, [offset])

  useEffect(() => {
    if (!images.length) return undefined

    let raf = 0
    let last = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (!pausedRef.current) {
        let next = offsetRef.current - SPEED_PX_PER_SEC * dt
        const loopWidth = loopWidthRef.current
        if (loopWidth > 0) {
          while (next <= -loopWidth) next += loopWidth
          while (next > 0) next -= loopWidth
        }
        offsetRef.current = next
        setOffset(next)
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [images.length])

  const nudge = (direction) => {
    const loopWidth = loopWidthRef.current
    let next = offsetRef.current + direction * STEP_PX
    if (loopWidth > 0) {
      while (next <= -loopWidth) next += loopWidth
      while (next > 0) next -= loopWidth
    }
    offsetRef.current = next
    setOffset(next)
  }

  useEffect(() => {
    if (!lightboxUrl) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxUrl(null)
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [lightboxUrl])

  if (!images.length) {
    return null
  }

  return (
    <section className={`${styles.section} ${compact ? styles.compact : ''}`}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      </div>

      <div
        className={styles.viewport}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <button
          type="button"
          className={`${styles.navBtn} ${styles.navPrev}`}
          aria-label="Previous payout screenshot"
          onClick={() => nudge(1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div className={styles.mask}>
          <div
            ref={trackRef}
            className={styles.track}
            style={{ transform: `translate3d(${offset}px, 0, 0)` }}
          >
            {loopItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={styles.frame}
                onClick={() => setLightboxUrl(item.imageUrl)}
                aria-label="Open payout screenshot"
              >
                <img
                  src={item.imageUrl}
                  alt="Payout screenshot"
                  className={styles.frameImg}
                  loading="lazy"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className={`${styles.navBtn} ${styles.navNext}`}
          aria-label="Next payout screenshot"
          onClick={() => nudge(-1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {lightboxUrl && (
        <div
          className={styles.lightbox}
          onClick={() => setLightboxUrl(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.lightboxInner} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close screenshot"
              onClick={() => setLightboxUrl(null)}
            >
              ×
            </button>
            <img src={lightboxUrl} alt="Payout screenshot full view" className={styles.lightboxImg} />
          </div>
        </div>
      )}
    </section>
  )
}
