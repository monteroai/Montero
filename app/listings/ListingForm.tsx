'use client'

import { useEffect, useRef, useState } from 'react'
import s from './listings.module.css'

const MAX_PHOTOS = 10
const MIN_PHOTOS = 3
const MAX_BYTES = 8 * 1024 * 1024
const MAX_HIGHLIGHTS = 6
const ACCEPT = 'image/jpeg,image/png,image/webp'
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/* ---------- Example reel: shows the video when it exists, a clean placeholder when it does not ---------- */

export function ExampleReel() {
  const ref = useRef<HTMLVideoElement>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const v = ref.current
    // The error can fire before React attaches handlers, so check the element state too.
    if (v && (v.error || v.networkState === 3)) setMissing(true)
  }, [])

  return (
    <figure className={s.example}>
      <div className={s.phone}>
        {missing ? (
          <div className={s.placeholder} aria-label="Example reel coming soon">
            <div className={s.phTop}>
              <span className={s.phTag}>Just listed</span>
            </div>
            <div className={s.phHouse} aria-hidden="true">
              <svg viewBox="0 0 120 100" width="120" height="100">
                <path d="M10 50 L60 12 L110 50" fill="none" stroke="#f5c34b" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
                <rect x="24" y="48" width="72" height="44" rx="4" fill="none" stroke="#fcf5e6" strokeWidth="6" />
                <rect x="52" y="64" width="16" height="28" fill="#f5c34b" />
              </svg>
            </div>
            <div className={s.phBottom}>
              <span className={s.phAddr}>Your listing here</span>
              <span className={s.phLine}>Example reel coming soon</span>
            </div>
          </div>
        ) : (
          <video
            ref={ref}
            className={s.video}
            src="/listings/example.mp4"
            muted
            loop
            playsInline
            autoPlay
            controls
            preload="metadata"
            onError={() => setMissing(true)}
          />
        )}
      </div>
      <figcaption className={s.caption}>Example listing reel, 9:16</figcaption>
    </figure>
  )
}

/* ---------- Photo helpers ---------- */

function fmtMB(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

// Large phone photos are shrunk in the browser so they fit under 8 MB.
async function shrink(file: File): Promise<File> {
  if (file.size <= MAX_BYTES && OK_TYPES.includes(file.type)) return file
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, 3000 / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.88))
    if (!blob || blob.size > MAX_BYTES) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

type Picked = { file: File; url: string }

/* ---------- Form ---------- */

export function ListingForm() {
  const [photos, setPhotos] = useState<Picked[]>([])
  const [logo, setLogo] = useState<Picked | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const photoInput = useRef<HTMLInputElement>(null)
  const logoInput = useRef<HTMLInputElement>(null)

  useEffect(() => () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url))
    if (logo) URL.revokeObjectURL(logo.url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function addPhotos(list: FileList | null) {
    if (!list) return
    setError('')
    const room = MAX_PHOTOS - photos.length
    const incoming = Array.from(list)
    if (incoming.length > room) setError(`You can add up to ${MAX_PHOTOS} photos. Extra photos were left out.`)
    const next: Picked[] = []
    for (const f of incoming.slice(0, Math.max(0, room))) {
      const file = await shrink(f)
      if (!OK_TYPES.includes(file.type)) {
        setError(`${f.name} is not a JPG, PNG or WebP photo.`)
        continue
      }
      if (file.size > MAX_BYTES) {
        setError(`${f.name} is ${fmtMB(file.size)}. Each photo must be under 8 MB.`)
        continue
      }
      next.push({ file, url: URL.createObjectURL(file) })
    }
    setPhotos((cur) => [...cur, ...next].slice(0, MAX_PHOTOS))
    if (photoInput.current) photoInput.current.value = ''
  }

  function removePhoto(i: number) {
    setPhotos((cur) => {
      URL.revokeObjectURL(cur[i].url)
      return cur.filter((_, j) => j !== i)
    })
  }

  async function pickLogo(list: FileList | null) {
    const f = list?.[0]
    if (!f) return
    setError('')
    const file = await shrink(f)
    if (!OK_TYPES.includes(file.type) || file.size > MAX_BYTES) {
      setError('The headshot or logo must be a JPG, PNG or WebP under 8 MB.')
      return
    }
    if (logo) URL.revokeObjectURL(logo.url)
    setLogo({ file, url: URL.createObjectURL(file) })
    if (logoInput.current) logoInput.current.value = ''
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    setError('')
    const fd = new FormData(e.currentTarget)
    const name = String(fd.get('name') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const headline = String(fd.get('headline') || '').trim()
    const highlights = String(fd.get('highlights') || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)

    if (!name) return setError('Please add your name.')
    if (!EMAIL_RE.test(email)) return setError('Please check your email address.')
    if (!headline) return setError('Please add the listing address or a headline.')
    if (photos.length < MIN_PHOTOS) return setError(`Please add at least ${MIN_PHOTOS} photos.`)
    if (highlights.length > MAX_HIGHLIGHTS) return setError(`Please keep it to ${MAX_HIGHLIGHTS} highlights, one per line.`)
    if (!fd.get('rights')) return setError('Please confirm you have the rights to use these photos.')

    const files = [
      ...photos.map((p) => ({ kind: 'photo' as const, file: p.file })),
      ...(logo ? [{ kind: 'logo' as const, file: logo.file }] : []),
    ]

    setStatus('sending')
    setProgress('Starting...')
    try {
      const start = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          name,
          email,
          brokerage: String(fd.get('brokerage') || ''),
          headline,
          highlights,
          rights_confirmed: true,
          company_website: String(fd.get('company_website') || ''),
          files: files.map((f) => ({ kind: f.kind, type: f.file.type, size: f.file.size })),
        }),
      })
      const started = await start.json().catch(() => ({}))
      if (!start.ok) throw new Error(started.error || 'Something went wrong. Please try again.')
      if (started.bot) {
        setStatus('done')
        return
      }

      const uploads: { kind: string; url: string }[] = started.uploads
      for (let i = 0; i < uploads.length; i++) {
        setProgress(`Uploading ${i + 1} of ${uploads.length}...`)
        const f = files[i].file
        const put = await fetch(uploads[i].url, {
          method: 'PUT',
          headers: { 'Content-Type': f.type, 'x-upsert': 'true' },
          body: f,
        })
        if (!put.ok) throw new Error(`${f.name} did not upload. Please try again.`)
      }

      setProgress('Finishing...')
      const fin = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'finish', id: started.id }),
      })
      const finished = await fin.json().catch(() => ({}))
      if (!fin.ok) throw new Error(finished.error || 'Something went wrong. Please try again.')
      setStatus('done')
      window.scrollTo({ top: document.getElementById('order')?.offsetTop ?? 0, behavior: 'smooth' })
    } catch (err) {
      setStatus('idle')
      setProgress('')
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  if (status === 'done') {
    return (
      <div className={s.done} role="status">
        <strong>Got it.</strong> Your free reel will be in your inbox within 24 hours.
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form className={s.form} onSubmit={onSubmit} noValidate>
      <label className={s.field}>
        <span>Your name</span>
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label className={s.field}>
        <span>Email</span>
        <input name="email" type="email" inputMode="email" autoComplete="email" required maxLength={200} />
      </label>
      <label className={s.field}>
        <span>Brokerage <em>(optional)</em></span>
        <input name="brokerage" autoComplete="organization" maxLength={120} />
      </label>
      <label className={s.field}>
        <span>Listing address or headline</span>
        <input name="headline" required maxLength={160} placeholder="12 Maple Lane" />
      </label>

      {/* Honeypot: hidden from people, bots fill it in. */}
      <div className={s.hp} aria-hidden="true">
        <label>
          Company website
          <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={s.field}>
        <span>
          Listing photos <em>({photos.length} of {MAX_PHOTOS}, at least {MIN_PHOTOS})</em>
        </span>
        <div className={s.thumbs}>
          {photos.map((p, i) => (
            <div key={p.url} className={s.thumb}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Photo ${i + 1}`} />
              <button type="button" onClick={() => removePhoto(i)} aria-label={`Remove photo ${i + 1}`} disabled={sending}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className={s.addTile}>
              <input
                ref={photoInput}
                type="file"
                accept={ACCEPT}
                multiple
                onChange={(e) => addPhotos(e.target.files)}
                disabled={sending}
              />
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M11 4v14M4 11h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span>Add photos</span>
            </label>
          )}
        </div>
        <small className={s.hint}>JPG, PNG or WebP, up to 8 MB each. Large phone photos are resized for you.</small>
      </div>

      <label className={s.field}>
        <span>Highlights <em>(up to {MAX_HIGHLIGHTS}, one per line)</em></span>
        <textarea
          name="highlights"
          rows={5}
          maxLength={600}
          placeholder={'Wood-burning fireplace\nNew chef’s kitchen\nWalk to the train'}
        />
      </label>

      <div className={s.field}>
        <span>Your headshot or logo <em>(optional)</em></span>
        <div className={s.logoRow}>
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={s.logoPreview} src={logo.url} alt="Your headshot or logo" />
          )}
          <label className={s.logoBtn}>
            <input ref={logoInput} type="file" accept={ACCEPT} onChange={(e) => pickLogo(e.target.files)} disabled={sending} />
            {logo ? 'Change' : 'Choose file'}
          </label>
          {logo && (
            <button
              type="button"
              className={s.linkBtn}
              onClick={() => {
                URL.revokeObjectURL(logo.url)
                setLogo(null)
              }}
              disabled={sending}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <label className={s.check}>
        <input type="checkbox" name="rights" required />
        <span>I have the rights to use these photos for marketing</span>
      </label>

      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}

      <button className={s.submit} type="submit" disabled={sending}>
        {sending ? progress || 'Sending...' : 'Send my listing'}
      </button>
    </form>
  )
}
