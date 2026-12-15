import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import s from './tah.module.css'

const font = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700', '800'] })

export const metadata: Metadata = {
  title: 'Talk About Homes',
  description: 'Home money, explained simply. Short videos on taxes, selling, renting and buying.',
  openGraph: {
    title: 'Talk About Homes',
    description: 'Home money, explained simply.',
    images: ['/talkabouthomes/logo.jpg'],
  },
}

const IG = 'https://www.instagram.com/talkabouthomes/'

const reels = [
  {
    href: 'https://www.instagram.com/reel/Dg7u57sBS71/',
    img: '/talkabouthomes/r1031.jpg',
    term: '1031 exchange',
    views: '2.7K views',
    title: 'Sell a rental without handing the profit to the IRS',
    note: 'How investors roll their gain into the next property and put off the tax, built one part at a time.',
  },
  {
    href: 'https://www.instagram.com/reel/DgnS7MAhD4p/',
    img: '/talkabouthomes/parents.jpg',
    term: 'Step-up in basis',
    views: '2.4K views',
    title: "Don't let your parents give you their house",
    note: 'Why inheriting it can beat getting it as a gift.',
  },
  {
    href: 'https://www.instagram.com/reel/DgVJ_3hOvh8/',
    img: '/talkabouthomes/lighting.jpg',
    term: 'Home tip',
    views: '1.7K views',
    title: "Your room isn't ugly. Your lighting is.",
    note: 'One cheap change that makes a room look warm.',
  },
]

function Play() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M4 2.5v9l7.5-4.5z" fill="#1d3461" />
    </svg>
  )
}

export default function TalkAboutHomes() {
  return (
    <main className={`${s.page} ${font.className}`}>
      <div className={s.wrap}>
        <header className={s.head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.logo} src="/talkabouthomes/logo.jpg" alt="Talk About Homes logo" width={88} height={88} />
          <h1 className={s.name}>Talk About Homes</h1>
          <p className={s.handle}>@talkabouthomes</p>
          <p className={s.bio}>Home money, explained simply. Taxes, selling, renting and buying, each in under two minutes.</p>
          <a className={s.follow} href={IG}>Follow on Instagram</a>
        </header>

        <section aria-labelledby="watch">
          <h2 id="watch" className={s.label}>Most watched</h2>
          <div className={s.reels}>
            {reels.map((r) => (
              <a key={r.href} className={s.reel} href={r.href}>
                <div className={s.poster}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.img} alt="" loading="lazy" />
                  <span className={s.play}><Play /></span>
                  <span className={s.views}>{r.views}</span>
                </div>
                <div className={s.text}>
                  <span className={s.term}>{r.term}</span>
                  <span className={s.title}>{r.title}</span>
                  <span className={s.note}>{r.note}</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className={s.ask}>
          <h2>Have a question about your home?</h2>
          <p>Send it in. The best questions become the next videos.</p>
          <a href="mailto:emilio@montero.cool?subject=Question%20for%20Talk%20About%20Homes">Send a question</a>
        </section>

        <footer className={s.foot}>
          <span>For education only, not tax, legal or financial advice. Ask a CPA or attorney about your own situation.</span>
          <span>Videos made by <a href="/">Montero</a></span>
        </footer>
      </div>
    </main>
  )
}
