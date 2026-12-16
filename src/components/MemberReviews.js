'use client'

import { useEffect, useMemo, useState } from 'react'
import styles from './MemberReviews.module.css'

function formatPakistanDate(value) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(value))
  } catch {
    return ''
  }
}

function formatPakistanTime(value) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(new Date(value))
  } catch {
    return ''
  }
}

function getStoredUser() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function Stars({ rating }) {
  const value = Math.min(5, Math.max(0, Number(rating) || 0))
  return (
    <div className={styles.stars} aria-label={`${value} star rating`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i}>{i < value ? '★' : '☆'}</span>
      ))}
    </div>
  )
}

function ReviewCard({ review }) {
  const initial = (review.name || 'M').trim().charAt(0).toUpperCase()

  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.userRow}>
          {review.profilePicture ? (
            <img src={review.profilePicture} alt={review.name} className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>{initial}</div>
          )}
          <div className={styles.userMeta}>
            <h3 className={styles.name}>{review.name}</h3>
            {review.isVerified !== false && (
              <span className={styles.verified}>Verified Member</span>
            )}
            <div className={styles.label}>Member Review</div>
          </div>
        </div>
        <span className={styles.menuDots} aria-hidden="true">⋯</span>
      </div>

      <Stars rating={review.rating ?? 5} />
      <p className={styles.text}>&ldquo;{review.text}&rdquo;</p>

      <div className={styles.footer}>
        <span className={styles.metaItem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          {formatPakistanDate(review.reviewedAt || review.createdAt)}
        </span>
        <span className={styles.metaItem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {formatPakistanTime(review.reviewedAt || review.createdAt)}
        </span>
      </div>
    </article>
  )
}

export default function MemberReviews({ compact = false, allowWrite = false }) {
  const [reviews, setReviews] = useState([])
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    text: '',
    rating: 5,
    profilePicture: ''
  })

  const storedUser = useMemo(() => getStoredUser(), [open])
  const canWrite = allowWrite && Boolean(storedUser?.phone || storedUser?._id)

  const loadReviews = async () => {
    try {
      const res = await fetch(`/api/reviews?_t=${Date.now()}`)
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data)) setReviews(data)
    } catch (err) {
      console.warn('Failed to load reviews:', err.message)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  useEffect(() => {
    if (!open || !canWrite) return
    const user = getStoredUser()
    setForm({
      name: user?.name || '',
      text: '',
      rating: 5,
      profilePicture: user?.profilePicture || ''
    })
    setError('')
  }, [open, canWrite])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!canWrite) {
      setError('Please log in to submit a review')
      return
    }

    const user = getStoredUser()
    if (!user?.phone && !user?._id) {
      setError('Please log in to submit a review')
      return
    }

    const name = (form.name.trim() || user?.name || '').trim()
    const text = form.text.trim()
    if (!name) {
      setError('Please enter your name')
      return
    }
    if (text.length < 5) {
      setError('Please write a bit more feedback')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          text,
          rating: form.rating,
          profilePicture: form.profilePicture || user?.profilePicture || '',
          userPhone: user?.phone || '',
          userId: user?._id || '',
          isVerified: true
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.message || 'Failed to submit review')
        return
      }

      if (data.review) {
        setReviews((prev) => [data.review, ...prev])
      } else {
        await loadReviews()
      }

      setForm({ name: user?.name || '', text: '', rating: 5, profilePicture: user?.profilePicture || '' })
      setOpen(false)
    } catch (err) {
      setError('Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className={`${styles.section} ${compact ? styles.compact : ''}`}>
      <div className={styles.head}>
        <h2 className={styles.title}>Member Reviews</h2>
        {canWrite && (
          <button type="button" className={styles.writeBtn} onClick={() => setOpen(true)}>
            Write review
          </button>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className={styles.empty}>
          {canWrite
            ? 'No reviews yet. Be the first to share your experience.'
            : 'No reviews yet.'}
        </p>
      ) : (
        <div className={styles.list}>
          {reviews.map((review) => (
            <ReviewCard key={review._id || review.id} review={review} />
          ))}
        </div>
      )}

      {open && canWrite && (
        <div className={styles.overlay} onClick={() => setOpen(false)} role="dialog" aria-modal="true">
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>Write a review</h3>
              <button type="button" className={styles.closeBtn} aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>

            {(form.profilePicture || storedUser?.profilePicture) && (
              <div className={styles.previewRow}>
                <img
                  src={form.profilePicture || storedUser?.profilePicture}
                  alt="Your profile"
                  className={styles.avatar}
                />
                <div>
                  <div style={{ fontWeight: 700 }}>{form.name || storedUser?.name || 'Member'}</div>
                  <div className={styles.label}>Your review will appear publicly</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="review-name">Your name</label>
                <input
                  id="review-name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Ayesha Khan"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Rating</label>
                <div className={styles.starPick}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`${styles.starBtn} ${form.rating >= n ? styles.starBtnActive : ''}`}
                      onClick={() => setForm((prev) => ({ ...prev, rating: n }))}
                      aria-label={`${n} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="review-text">Your feedback</label>
                <textarea
                  id="review-text"
                  value={form.text}
                  onChange={(e) => setForm((prev) => ({ ...prev, text: e.target.value }))}
                  placeholder="Share your experience with HMH Pro..."
                  maxLength={1000}
                  required
                />
              </div>

              {error ? <p className={styles.error}>{error}</p> : null}

              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
