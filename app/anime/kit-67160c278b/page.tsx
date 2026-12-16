import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Your Anime Video Kit | Montero',
  robots: { index: false, follow: false },
}

const c = { bg: '#121110', card: '#1d1a17', ink: '#eee8df', soft: '#a99f92', gold: '#d9a441' }
const base = '/anime/kit-67160c278b'

const steps = [
  ['Write the story in one sentence', 'Who, what happens, and the twist. Check that it makes sense from start to end.'],
  ['Make a shot list', '5 to 8 shots of 2 to 4 seconds. For each: what we see, what moves, the line, the sound.'],
  ['Write one look block', 'Art style, colors, light and the main character\'s clothes. Paste it into every still prompt.'],
  ['Make the stills', 'GPT Image 2.6. Make the first still from scratch, then make each next still as an edit with the earlier stills as references, so the character stays the same.'],
  ['Animate each still', 'Kling 4.5 on fal, 480p draft first. Always set the duration, or you pay for 30 seconds.'],
  ['Edit', 'Cut the clips, add zooms, put your real screen on the green monitor, add the REC overlay in the edit.'],
  ['Voice and sound', 'Generate the lines, add simple sound effects, lower the music under the voice.'],
  ['Review, then finals', 'Watch the whole cut, fix what you see, and render 1080p only for shots you keep.'],
]
const cost = [
  ['Stills (GPT Image 2.6, high)', '8 used plus about 6 tries we threw away', 'about $0.70'],
  ['Motion drafts (Kling 4.5, 480p)', 'one 10 s test and four short clips', '$1.27'],
  ['Voice (ElevenLabs)', 'on our monthly plan', 'plan'],
  ['Sound effects and edit', 'made in code with ffmpeg', '$0'],
  ['1080p finals (Kling 4.5)', 'converts the drafts we keep', 'about $5'],
]

export default function Kit() {
  return (
    <main style={{ minHeight: '100vh', background: c.bg, color: c.ink, padding: '40px 16px 64px', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <h1 style={{ margin: 0, fontSize: 30 }}>Your Anime Video Kit</h1>
        <p style={{ margin: 0, color: c.soft }}>Thank you. Save this page. Everything is here.</p>
        <section style={{ background: c.card, padding: 18, borderRadius: 8 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>Downloads</h2>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
            <li><a style={{ color: c.gold }} href={`${base}/SKILL.md`} download>SKILL.md</a>: the Claude skill. Put it in your Claude skills folder, then ask Claude to make an anime reel.</li>
            <li><a style={{ color: c.gold }} href={`${base}/prompts.md`} download>prompts.md</a>: every prompt from the camcorder video, as we used it.</li>
          </ul>
        </section>
        <section style={{ background: c.card, padding: 18, borderRadius: 8 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>The steps</h2>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>{steps.map(([h, t]) => <li key={h} style={{ marginBottom: 8 }}><b>{h}.</b> {t}</li>)}</ol>
        </section>
        <section style={{ background: c.card, padding: 18, borderRadius: 8 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>What the camcorder video cost</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <tbody>{cost.map(([a, b, d]) => (
              <tr key={a} style={{ borderBottom: '1px solid #2e2a25' }}><td style={{ padding: '8px 4px' }}><b>{a}</b><br /><span style={{ color: c.soft }}>{b}</span></td><td style={{ padding: '8px 4px', textAlign: 'right', whiteSpace: 'nowrap' }}>{d}</td></tr>
            ))}</tbody>
          </table>
          <p style={{ margin: '10px 0 0', color: c.soft, fontSize: 14 }}>Prices from December 2026. Claude and ElevenLabs plans not included.</p>
        </section>
        <p style={{ margin: 0, color: c.soft, fontSize: 14 }}>Stuck? Email emilio@montero.cool.</p>
      </div>
    </main>
  )
}
