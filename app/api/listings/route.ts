// Montero Listing Reels intake.
//
// Photos go straight from the browser to Supabase Storage through signed upload
// URLs, because Netlify functions cap request bodies at about 6 MB.
//   1. POST { action: 'start', ...fields, files: [{ kind, type, size }] }
//      -> validates, saves the order (status 'uploading'), returns one signed URL per file.
//   2. Browser PUTs each file to its signed URL.
//   3. POST { action: 'finish', id } -> checks which files arrived, saves their paths,
//      sets status 'new'.
// Table + bucket: scripts/listing_reels.sql.

import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

const TABLE = 'listing_reel_orders'
const BUCKET = 'listing-reels'
const MAX_PHOTOS = 10
const MIN_PHOTOS = 3
const MAX_BYTES = 8 * 1024 * 1024
const MAX_HIGHLIGHTS = 6
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_ORDERS_PER_EMAIL_PER_DAY = 3

const NOT_READY =
  'Sign-ups are not open yet. Please email emilio@montero.cool and we will make your reel by hand.'

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''
}

type FileSpec = { kind: 'photo' | 'logo'; type: string; size: number }

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return fail('Something went wrong reading the form. Please try again.')
  }

  let supabase
  try {
    supabase = adminClient()
  } catch {
    return fail(NOT_READY, 503)
  }

  if (body.action === 'finish') return finish(supabase, body)
  if (body.action !== 'start') return fail('Unknown request.')

  // Honeypot: real people never see this field. Pretend it worked.
  if (clean(body.company_website, 200)) {
    return NextResponse.json({ id: crypto.randomUUID(), uploads: [], bot: true })
  }

  const name = clean(body.name, 120)
  const email = clean(body.email, 200).toLowerCase()
  const brokerage = clean(body.brokerage, 120)
  const headline = clean(body.headline, 160)
  const rights = body.rights_confirmed === true

  if (!name) return fail('Please add your name.')
  if (!EMAIL_RE.test(email)) return fail('Please check your email address.')
  if (!headline) return fail('Please add the listing address or a headline.')
  if (!rights) return fail('Please confirm you have the rights to use these photos.')

  const highlights = (Array.isArray(body.highlights) ? body.highlights : [])
    .map((h) => clean(h, 80))
    .filter(Boolean)
  if (highlights.length > MAX_HIGHLIGHTS) return fail(`Please keep it to ${MAX_HIGHLIGHTS} highlights.`)

  const files = (Array.isArray(body.files) ? body.files : []) as FileSpec[]
  const photos = files.filter((f) => f && f.kind === 'photo')
  const logos = files.filter((f) => f && f.kind === 'logo')
  if (photos.length < MIN_PHOTOS) return fail(`Please add at least ${MIN_PHOTOS} photos.`)
  if (photos.length > MAX_PHOTOS) return fail(`Please add no more than ${MAX_PHOTOS} photos.`)
  if (logos.length > 1) return fail('Please add only one headshot or logo.')
  if (files.length !== photos.length + logos.length) return fail('Unknown file in the form.')
  for (const f of files) {
    if (!TYPES[f.type]) return fail('Photos must be JPG, PNG or WebP.')
    if (typeof f.size !== 'number' || f.size <= 0 || f.size > MAX_BYTES) {
      return fail('Each photo must be under 8 MB.')
    }
  }

  // Simple per-email limit, and a check that the table exists before anyone uploads.
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const recent = await supabase
    .from(TABLE)
    .select('id', { count: 'exact', head: true })
    .eq('email', email)
    .gte('created_at', since)
  if (recent.error) {
    console.error('listings: table check failed', recent.error.code)
    return fail(NOT_READY, 503)
  }
  if ((recent.count ?? 0) >= MAX_ORDERS_PER_EMAIL_PER_DAY) {
    return fail('You have sent several listings today. Please email emilio@montero.cool for more.', 429)
  }

  const id = crypto.randomUUID()
  const uploads: { kind: string; path: string; url: string }[] = []
  let n = 0
  for (const f of files) {
    const ext = TYPES[f.type]
    const path =
      f.kind === 'logo' ? `${id}/logo.${ext}` : `${id}/photo-${String(++n).padStart(2, '0')}.${ext}`
    const signed = await supabase.storage.from(BUCKET).createSignedUploadUrl(path)
    if (signed.error || !signed.data) {
      console.error('listings: signed url failed', signed.error?.message)
      return fail(NOT_READY, 503)
    }
    uploads.push({ kind: f.kind, path, url: signed.data.signedUrl })
  }

  const insert = await supabase.from(TABLE).insert({
    id,
    name,
    email,
    brokerage: brokerage || null,
    headline,
    highlights,
    photo_paths: [],
    logo_path: null,
    rights_confirmed: true,
    status: 'uploading',
  })
  if (insert.error) {
    console.error('listings: insert failed', insert.error.code)
    return fail(NOT_READY, 503)
  }

  return NextResponse.json({ id, uploads })
}

async function finish(supabase: ReturnType<typeof adminClient>, body: Record<string, unknown>) {
  const id = typeof body.id === 'string' ? body.id : ''
  if (!UUID_RE.test(id)) return fail('Unknown order.')

  const row = await supabase.from(TABLE).select('id, status').eq('id', id).maybeSingle()
  if (row.error) return fail(NOT_READY, 503)
  if (!row.data) return fail('Unknown order.')
  if (row.data.status !== 'uploading') return NextResponse.json({ ok: true })

  const listed = await supabase.storage.from(BUCKET).list(id, { limit: 50 })
  if (listed.error) return fail(NOT_READY, 503)
  const names = (listed.data ?? []).map((o) => o.name)
  const photo_paths = names.filter((n) => n.startsWith('photo-')).sort().map((n) => `${id}/${n}`)
  const logo = names.find((n) => n.startsWith('logo.'))
  if (photo_paths.length < 1) return fail('Your photos did not upload. Please try again.')

  const upd = await supabase
    .from(TABLE)
    .update({ photo_paths, logo_path: logo ? `${id}/${logo}` : null, status: 'new' })
    .eq('id', id)
    .eq('status', 'uploading')
  if (upd.error) return fail(NOT_READY, 503)
  return NextResponse.json({ ok: true, photos: photo_paths.length })
}
