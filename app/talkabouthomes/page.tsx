import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Talk About Homes',
  description: 'Short, plain-English videos about the money side of owning a home: taxes, selling, renting and buying.',
}

const IG = 'https://www.instagram.com/talkabouthomes/'

const reels = [
  {
    href: 'https://www.instagram.com/reel/Dg7u57sBS71/',
    tag: 'Most saved',
    title: 'How investors sell a rental and put off the tax bill',
    note: 'The 1031 exchange, explained simply.',
  },
  {
    href: 'https://www.instagram.com/reel/DgnS7MAhD4p/',
    tag: 'Most shared',
    title: "Don't let your parents give you their house",
    note: 'What to do instead, and why it matters at tax time.',
  },
  {
    href: 'https://www.instagram.com/reel/DgVJ_3hOvh8/',
    tag: 'Home tip',
    title: "Your room isn't ugly. Your lighting is.",
    note: 'One cheap fix that changes how a room feels.',
  },
]

const c = {
  bg: '#0d1b2a',
  card: '#152a40',
  line: '#24415f',
  ink: '#f4f7fb',
  soft: '#a9bdd2',
  gold: '#f2c14e',
}

export default function TalkAboutHomes() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: c.bg,
        color: c.ink,
        padding: '48px max(16px, env(safe-area-inset-right, 0px)) 64px max(16px, env(safe-area-inset-left, 0px))',
      }}
    >
      <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <header style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          <div
            aria-hidden
            style={{
              width: 76, height: 76, borderRadius: '50%', margin: '0 auto', background: c.gold, color: c.bg,
              display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 28, letterSpacing: 1,
            }}
          >
            TAH
          </div>
          <h1 style={{ fontSize: 32, lineHeight: 1.1, margin: '8px 0 0', fontWeight: 700 }}>Talk About Homes</h1>
          <p style={{ color: c.soft, margin: 0, fontSize: 16, lineHeight: 1.5 }}>
            Short videos about the money side of owning a home: taxes, selling, renting and buying. Explained in plain English.
          </p>
        </header>

        <a href={IG} style={btn(true)}>Follow on Instagram</a>

        <h2 style={{ fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', color: c.soft, margin: '16px 0 0', fontWeight: 600 }}>
          Start with these
        </h2>
        {reels.map((r) => (
          <a key={r.href} href={r.href} style={{ ...card, textDecoration: 'none', color: c.ink }}>
            <span style={{ color: c.gold, fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>{r.tag}</span>
            <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{r.title}</span>
            <span style={{ color: c.soft, fontSize: 15 }}>{r.note}</span>
          </a>
        ))}

        <a
          href="mailto:emilio@montero.cool?subject=Question%20for%20Talk%20About%20Homes"
          style={{ ...btn(false), marginTop: 8 }}
        >
          Ask a question for a future video
        </a>

        <p style={{ color: c.soft, fontSize: 13, lineHeight: 1.5, textAlign: 'center', margin: '24px 0 0' }}>
          For education only. Not tax, legal or financial advice. Talk to a CPA or attorney about your situation.
        </p>
        <p style={{ color: c.soft, fontSize: 13, textAlign: 'center', margin: 0 }}>
          Videos made by <a href="/" style={{ color: c.gold }}>Montero</a>
        </p>
      </div>
    </main>
  )
}

const card: React.CSSProperties = {
  background: c.card,
  border: `1px solid ${c.line}`,
  borderRadius: 14,
  padding: '16px 18px',
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
}

function btn(primary: boolean): React.CSSProperties {
  return {
    display: 'block',
    textAlign: 'center',
    padding: '15px 18px',
    borderRadius: 999,
    fontWeight: 700,
    fontSize: 16,
    textDecoration: 'none',
    background: primary ? c.gold : 'transparent',
    color: primary ? c.bg : c.ink,
    border: primary ? 'none' : `1px solid ${c.line}`,
  }
}
