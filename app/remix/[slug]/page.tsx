import type { Metadata } from 'next'

// Three new versions of an ad that is already running. Nothing about a client lives in this codebase: the page details
// and the videos are read from storage when the link is opened (uploaded by a script), so a new page never needs a site update.
export const metadata: Metadata = { title: 'Three new versions of your ad · MONTERO', robots: { index: false } }
export const dynamic = 'force-dynamic'

type Remix = { client: string; label: string; expires?: string; pay?: string; versions: { name: string; about: string; file: string }[] }
const STORE = `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lfaqxsuscjtabsvrhlrd.supabase.co'}/storage/v1/object/public/ads`

async function load(slug: string): Promise<Remix | null> {
  if (!/^rx-[a-z0-9-]{2,70}$/.test(slug)) return null
  try {
    const r = await fetch(`${STORE}/${slug}/meta.json`, { cache: 'no-store' })
    if (!r.ok) return null
    const m = (await r.json()) as Remix
    if (m.expires && m.expires < new Date().toISOString().slice(0, 10)) return null
    return m && Array.isArray(m.versions) ? m : null
  } catch { return null }
}

const wrap = { minHeight: '100vh', background: '#15110d', color: '#f4efe6', font: '16px/1.55 Arial, Helvetica, sans-serif', padding: '32px 16px 56px' }
const card = { background: '#211b15', border: '1px solid #3a3128', borderRadius: 14, padding: 14 }
const btn = { display: 'block', marginTop: 12, padding: '13px 20px', borderRadius: 999, background: '#fff', color: '#15110d', fontWeight: 700, textDecoration: 'none', textAlign: 'center' as const }
const foot = <p style={{ marginTop: 30, fontSize: 13, color: '#8a8275' }}>Montero Team · 475-977-1707 · emilio@montero.cool · montero.cool</p>

export default async function Page({ params }: { params: { slug: string } }) {
  const m = await load(params.slug)
  if (!m) return (
    <main style={wrap}><div style={{ maxWidth: 560, margin: '0 auto' }}>
      <h1 style={{ fontSize: 26, margin: '0 0 8px' }}>These videos are no longer online</h1>
      <p style={{ color: '#b9ad9a' }}>We keep each set up for a month. Reply to the email we sent you, or write to emilio@montero.cool, and we will put them back up.</p>
      {foot}
    </div></main>
  )
  const base = `${STORE}/${params.slug}`
  return (
    <main style={wrap}>
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        <h1 style={{ fontSize: 26, margin: '0 0 6px' }}>Three new versions of the {m.client} {m.label}</h1>
        <p style={{ margin: '0 0 14px', color: '#b9ad9a', maxWidth: 680 }}>Each one is cut only from the original ad: the same footage and the same voice, with a different opening line, a different order and a new line on screen for the first seconds. They are yours to run, at no charge. Each one plays here, and the button under it saves the file.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22, margin: '26px 0 34px' }}>
          {m.versions.map((v) => (
            <div key={v.file} style={card}>
              <h2 style={{ fontSize: 18, margin: '0 0 4px' }}>{v.name}</h2>
              <p style={{ fontSize: 14, margin: '0 0 12px', color: '#b9ad9a' }}>{v.about}</p>
              <video src={`${base}/${v.file}.mp4`} poster={`${base}/${v.file}.jpg`} controls playsInline preload="metadata" style={{ width: '100%', borderRadius: 10, background: '#000', display: 'block', aspectRatio: '9 / 16' }} />
              <a href={`${base}/${v.file}.mp4?download=${params.slug}-${v.file}.mp4`} style={btn}>Download this one</a>
            </div>
          ))}
        </div>
        <h2 style={{ fontSize: 18, margin: '0 0 6px' }}>How to use them</h2>
        <ol style={{ margin: '0 0 26px', paddingLeft: 22, color: '#d9cfbe', maxWidth: 680 }}>
          <li style={{ marginBottom: 8 }}>Download the three files.</li>
          <li style={{ marginBottom: 8 }}>Add each one as a new ad next to the original, with the same text and link.</li>
          <li style={{ marginBottom: 8 }}>Give them a few days, keep the ones that hold up, and turn off the rest.</li>
        </ol>
        <h2 style={{ fontSize: 18, margin: '0 0 6px' }}>Want ten for any ad?</h2>
        <p style={{ margin: '0 0 4px', color: '#b9ad9a', maxWidth: 680 }}>Send us any ad that is working, for this brand or another one. We send back ten new versions of it within two business days. $149 for the ten, paid once, with no subscription. If none of the ten is usable, reply and we refund it.</p>
        {m.pay ? <a href={m.pay} style={{ ...btn, maxWidth: 300 }}>Order a pack of ten · $149</a> : null}
        {foot}
      </div>
    </main>
  )
}
