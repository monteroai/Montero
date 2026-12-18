import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import s from './listings.module.css'
import { ExampleReel, ListingForm } from './ListingForm'

const BUY_URL = 'https://buy.stripe.com/eVq4gBcsj5eB3yG1aHfbq0a'

const font = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700', '800'] })

export const metadata: Metadata = {
  title: 'Montero Listing Reels',
  description: 'Upload your listing photos and get a polished vertical reel by email. $19 per listing.',
  openGraph: {
    title: 'Montero Listing Reels',
    description: 'Turn any listing into a reel in minutes. $19 per listing.',
  },
}

const steps = [
  { title: 'Upload your photos', text: 'Add 3 to 10 of your best listing photos.' },
  { title: 'Add the highlights', text: 'List up to six features buyers should notice, one per line.' },
  { title: 'Get your reel by email', text: 'A finished 9:16 reel, ready for Instagram, TikTok and Reels.' },
]

export default function ListingsPage({ searchParams }: { searchParams: { paid?: string } }) {
  const paid = searchParams?.paid === '1'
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
          <a className={s.cta} href={BUY_URL}>Get my reel for $19</a>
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

        <section className={s.pricing} aria-labelledby="pricing-title">
          <h2 id="pricing-title" className={s.label}>Pricing</h2>
          <p className={s.priceLine}>
            Each listing reel is <strong>$19</strong>. You pay first, then upload your photos.
          </p>
          <a className={s.buy} href={BUY_URL}>Buy a listing reel for $19</a>
          <p className={s.priceNote}>Secure checkout by Stripe. After you pay, this page opens the photo upload.</p>
        </section>

        {paid && (
          <section id="order" className={s.card} aria-labelledby="order-title">
            <h2 id="order-title" className={s.cardTitle}>Thanks for your order. Upload your photos.</h2>
            <ListingForm />
          </section>
        )}

        <footer className={s.foot}>
          <a href="/">Made by Montero</a>
        </footer>
      </div>
    </main>
  )
}
