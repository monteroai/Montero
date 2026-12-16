import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Anime Video Kit | Montero',
  description: 'Make short anime story videos with Claude, GPT Image and Kling. The exact prompts, the steps and what every shot cost.',
}

const BUY = 'https://buy.stripe.com/6oUaEZ4ZR7mJb188D9fbq09'

const c = { bg: '#121110', card: '#1d1a17', line: '#2e2a25', ink: '#eee8df', soft: '#a99f92', gold: '#d9a441' }

const inside = [
  'The step-by-step method: story, shot list, stills, motion, edit, voice and sound.',
  'A Claude skill file that plans the shots and writes every still and motion prompt for you.',
  'The exact prompts from the camcorder video, as we used them.',
  'What this video cost, shot by shot.',
  'The rules that saved us redos: scale, door and light logic, lip sync, green screens.',
]
const need = [
  'Claude (a paid plan, so it can run tools for you).',
  'An OpenAI API key with credits, for the stills (about $0.05 each).',
  'A fal account with credits, for the motion (480p drafts cost $0.049 a second).',
  'Optional: ElevenLabs for the voice.',
]

export default function Anime() {
  return (
    <main style={{ minHeight: '100vh', background: c.bg, color: c.ink, padding: '40px 16px 64px', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <p style={{ margin: 0, color: c.gold, letterSpacing: 2, fontSize: 13, textTransform: 'uppercase' }}>Montero</p>
        <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.15 }}>Anime Video Kit</h1>
        <p style={{ margin: 0, color: c.soft, fontSize: 18 }}>Make short anime story videos like this one with Claude.</p>
        <video src="/anime/reel.mp4" poster="/anime/poster.jpg" controls playsInline muted loop style={{ width: '100%', borderRadius: 8, background: '#000' }} />
        <a href={BUY} style={{ display: 'block', textAlign: 'center', background: c.gold, color: '#1a1408', padding: '16px 20px', borderRadius: 8, fontWeight: 800, fontSize: 18, textDecoration: 'none' }}>
          Get the kit for $29
        </a>
        <section style={{ background: c.card, padding: 18, borderRadius: 8 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>What is inside</h2>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{inside.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <section style={{ background: c.card, padding: 18, borderRadius: 8 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>What you need</h2>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{need.map((t) => <li key={t}>{t}</li>)}</ul>
          <p style={{ margin: '10px 0 0', color: c.soft, fontSize: 14 }}>These tools are paid separately. The kit shows you how to use them and what each step costs.</p>
        </section>
        <a href={BUY} style={{ display: 'block', textAlign: 'center', background: c.gold, color: '#1a1408', padding: '16px 20px', borderRadius: 8, fontWeight: 800, fontSize: 18, textDecoration: 'none' }}>
          Get the kit for $29
        </a>
        <p style={{ margin: 0, color: c.soft, fontSize: 14, textAlign: 'center' }}>Digital download. You get it right after checkout. Questions: emilio@montero.cool</p>
      </div>
    </main>
  )
}
