import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import s from './listings.module.css'
import { ExampleReel, ListingForm } from './ListingForm'

const font = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700', '800'] })

export const metadata: Metadata = {
  title: 'Montero Listing Reels',
  description: 'Upload your listing photos and get a polished vertical reel by email. Your first reel is free.',
  openGraph: {
    title: 'Montero Listing Reels',
    description: 'Turn any listing into a reel in minutes. Your first reel is free.',
  },
}

const steps = [
  { title: 'Upload your photos', text: 'Add 3 to 10 of your best listing photos.' },
  { title: 'Add the highlights', text: 'List up to six features buyers should notice, one per line.' },
  { title: 'Get your reel by email', text: 'A finished 9:16 reel, ready for Instagram, TikTok and Reels.' },
]

export default function ListingsPage() {
  return (
    <main className={`${s.page} ${font.className}`}>
      <div className={s.wrap}>
        <header className={s.head}>
          <p className={s.kicker}>Montero Listing Reels</p>
          <h1 className={s.h1}>Turn any listing into a reel in minutes.</h1>
          <p className={s.lede}>
            Send us your listing photos and a few highlights. We turn them into a polished vertical video
            with smooth motion, clean titles and your name on it, ready to post.
          </p>
          <a className={s.cta} href="#order">Get my free reel</a>
        </header>

        <ExampleReel />

        <section aria-labelledby="how">
          <h2 id="how" className={s.label}>How it works</h2>
          <ol className={s.steps}>
            {steps.map((st, i) => (
              <li key={st.title} className={s.step}>
                <span className={s.num}>{i + 1}</span>
                <span className={s.stepText}>
                  <strong>{st.title}</strong>
                  <span>{st.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <p className={s.pricing}>
          <strong>Pricing:</strong> first reel free, then $30 per listing.
        </p>

        <section id="order" className={s.card} aria-labelledby="order-title">
          <h2 id="order-title" className={s.cardTitle}>Order your free reel</h2>
          <ListingForm />
        </section>

        <footer className={s.foot}>
          <a href="/">Made by Montero</a>
        </footer>
      </div>
    </main>
  )
}
