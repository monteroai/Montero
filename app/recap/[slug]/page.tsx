import type { Metadata } from 'next'

// A line-by-line comparison of one public bid. Nothing about a company lives in this codebase: the figures and the PDF
// are read from storage when the link is opened (uploaded by a script), so a new page never needs a site update.
export const metadata: Metadata = { title: 'Bid comparison · MONTERO', robots: { index: false } }
export const dynamic = 'force-dynamic'

type Item = { code: string; desc: string; qty: number; unit: string; you: number; low: number; est: number; diff: number; med: number | null; rank: number | null; of: number }
type Group = { name: string; diff: number }
type Recap = {
  company: string; winner: string; road: string; county: string; let: string; kind: string; district: string; project: string
  bidders: number; total: number; low_total: number; diff: number; gap: number; apparent: boolean; n: number
  hi: Item[]; lo: Item[]; sum_hi: number; sum_lo: number; rest: number; nrest: number; groups_hi: Group[]; groups_lo: Group[]; pdf: string; expires?: string
}
const STORE = `${process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lfaqxsuscjtabsvrhlrd.supabase.co'}/storage/v1/object/public/ads`

async function load(slug: string): Promise<Recap | null> {
  if (!/^rc-[a-z0-9-]{2,70}$/.test(slug)) return null
  try {
    const r = await fetch(`${STORE}/${slug}/meta.json`, { cache: 'no-store' })
    if (!r.ok) return null
    const m = (await r.json()) as Recap
    if (m.expires && m.expires < new Date().toISOString().slice(0, 10)) return null
    return m && Array.isArray(m.hi) && Array.isArray(m.lo) ? m : null
  } catch { return null }
}

const usd = (x: number, d = 2) => '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const signed = (x: number) => (x > 0 ? '+' : x < 0 ? '-' : '') + usd(x, 0)
const num = (x: number) => x.toLocaleString('en-US', { maximumFractionDigits: 2 })

const wrap = { minHeight: '100vh', background: '#fff', color: '#111', font: '15px/1.5 Arial, Helvetica, sans-serif', padding: '28px 16px 56px' }
const th = { textAlign: 'right' as const, padding: '6px 8px', borderBottom: '2px solid #111', fontSize: 12, whiteSpace: 'nowrap' as const }
const td = { textAlign: 'right' as const, padding: '6px 8px', borderBottom: '1px solid #ddd', whiteSpace: 'nowrap' as const, fontSize: 13 }
const left = { textAlign: 'left' as const, whiteSpace: 'normal' as const }
const btn = { display: 'inline-block', marginTop: 8, padding: '12px 22px', borderRadius: 6, background: '#111', color: '#fff', fontWeight: 700, textDecoration: 'none' }
const foot = <p style={{ marginTop: 30, fontSize: 13, color: '#555' }}>Montero Team · 475-977-1707 · emilio@montero.cool · montero.cool</p>

function Table({ rows }: { rows: Item[] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 760 }}>
        <thead><tr>
          <th style={{ ...th, ...left }}>Item</th><th style={{ ...th, ...left }}>Description</th><th style={th}>Quantity</th><th style={th}>Your price</th>
          <th style={th}>Low bidder</th><th style={th}>Field median</th><th style={th}>Your rank</th><th style={th}>Engineer&apos;s estimate</th><th style={th}>Difference</th>
        </tr></thead>
        <tbody>{rows.map((i) => (
          <tr key={i.code + i.desc + i.qty}>
            <td style={{ ...td, ...left, whiteSpace: 'nowrap' }}>{i.code}</td><td style={{ ...td, ...left }}>{i.desc}</td><td style={td}>{num(i.qty)} {i.unit}</td>
            <td style={td}>{usd(i.you)}</td><td style={td}>{usd(i.low)}</td><td style={td}>{i.med === null ? '' : usd(i.med)}</td>
            <td style={td}>{i.rank ? `${i.rank} of ${i.of}` : ''}</td><td style={td}>{i.est ? usd(i.est) : ''}</td><td style={{ ...td, fontWeight: 700 }}>{signed(i.diff)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export default async function Page({ params }: { params: { slug: string } }) {
  const m = await load(params.slug)
  if (!m) return (
    <main style={wrap}><div style={{ maxWidth: 560, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, margin: '0 0 8px' }}>This comparison is no longer online</h1>
      <p style={{ color: '#444' }}>We keep each one up for six weeks. Reply to the email we sent you, or write to emilio@montero.cool, and we will put it back up.</p>
      {foot}
    </div></main>
  )
  const low = m.apparent ? 'apparent low bidder' : 'low bidder'
  const stat = (big: string, small: string) => <div style={{ minWidth: 130 }}><div style={{ fontSize: 20, fontWeight: 700 }}>{big}</div><div style={{ fontSize: 12, color: '#444' }}>{small}</div></div>
  const groups = [...m.groups_hi.map((g) => `${g.name} ${signed(g.diff)}`), ...m.groups_lo.map((g) => `${g.name} ${signed(g.diff)}`)].join('; ')
  return (
    <main style={wrap}>
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        <h1 style={{ fontSize: 26, margin: '0 0 4px' }}>Bid comparison: {m.road}, {m.county} County</h1>
        <p style={{ margin: '0 0 14px', color: '#444' }}>{m.company} · Let {m.let} · {m.kind} · {m.district} District · Project {m.project}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 30px', borderTop: '2px solid #111', borderBottom: '1px solid #999', padding: '12px 0', margin: '0 0 18px' }}>
          {stat(`2nd of ${m.bidders}`, 'Your finish')}
          {stat(usd(m.total), 'Your bid')}
          {stat(usd(m.low_total), `${m.winner}, ${low}`)}
          {stat(`${usd(m.diff)} (${m.gap.toFixed(2)}%)`, 'Gap to low')}
          {stat(String(m.n), 'Line items compared')}
        </div>
        <h2 style={{ fontSize: 18, margin: '0 0 6px' }}>How the gap adds up</h2>
        <table style={{ borderCollapse: 'collapse', margin: '0 0 8px' }}><tbody>
          <tr><td style={{ padding: '3px 18px 3px 0' }}>The {m.hi.length} items where you were furthest above the low bidder</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{signed(m.sum_hi)}</td></tr>
          <tr><td style={{ padding: '3px 18px 3px 0' }}>The {m.lo.length} items where you were furthest below the low bidder</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{signed(m.sum_lo)}</td></tr>
          {m.nrest > 0 ? <tr><td style={{ padding: '3px 18px 3px 0' }}>The remaining {m.nrest} items, net</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{signed(m.rest)}</td></tr> : null}
          <tr><td style={{ padding: '3px 18px 3px 0', fontWeight: 700 }}>Gap to the low bid</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{signed(m.diff)}</td></tr>
        </tbody></table>
        <p style={{ margin: '0 0 22px', color: '#444', maxWidth: 820 }}>Largest item groups against the low bidder: {groups}. Each group adds up every line under the same specification item.</p>
        <h2 style={{ fontSize: 18, margin: '0 0 6px' }}>Where you were above the low bidder</h2>
        <Table rows={m.hi} />
        <h2 style={{ fontSize: 18, margin: '26px 0 6px' }}>Where you were below the low bidder</h2>
        <Table rows={m.lo} />
        <p style={{ margin: '22px 0 0' }}><a href={`${STORE}/${params.slug}/${m.pdf}`} style={btn}>Open all {m.n} line items (PDF)</a></p>
        <p style={{ margin: '18px 0 0', fontSize: 12, color: '#555', maxWidth: 820 }}>Difference is your unit price minus the low bidder&apos;s unit price, times the plan quantity. Field median is the middle unit price of all {m.bidders} bidders. Your rank counts from the lowest unit price (1 is lowest). {m.apparent ? 'Prices are as read at letting and may change before award. ' : ''}Source: Texas Department of Transportation bid tabulations.</p>
        {foot}
      </div>
    </main>
  )
}
