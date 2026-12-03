import { useApp } from '../AppContext.js';
import { btn, Button, Card, Pic, SectionHeading } from '../components/ui.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { KES, SERVICE_PHOTOS, wa } from '../utils.js';

const HIGHLIGHTS = ['Custom inspo uploads', 'WhatsApp confirmation', 'Nails & lash care'];

const STEPS = [
  ['01', 'Pick a look', 'Choose from the catalog, or upload your own inspiration.'],
  ['02', 'Choose a time', 'Select a date and time that\u2019s free on the calendar.'],
  ['03', 'Confirm on WhatsApp', 'Send the summary and we\u2019ll confirm it personally.'],
];

const VISIT = [
  ['Location', 'Nail\u2019d by lynn, inside Jael\u2019s Salon \u2014 Kenyatta Road'],
  ['Hours', 'Monday to Saturday, 9:00\u201317:00'],
  ['Services', 'Gel Polish, BIAB Overlays, Acrylic Full Sets, Custom Nail Art & Nail/Lash Retail'],
  ['Booking', 'Book online in seconds, upload custom inspo, and confirm directly via WhatsApp'],
];

export default function Home() {
  const { S, setTab, book, loading } = useApp();
  const f = S.services.filter((s) => s.active).slice(0, 3);
  const signature = S.services.find((s) => s.active) || f[0];

  return (
    <div className="animate-fade">
      <section className="relative py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-accent/10 to-transparent blur-2xl" />
        <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-8 items-center">
          <div>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Thoughtful nail artistry, tailored to your hands.
            </h1>
            <p className="mt-4 text-muted max-w-[46ch] text-lg">
              A dedicated nail and lash studio inside Jael&rsquo;s Salon on Kenyatta Road. Book online and we&rsquo;ll
              confirm on WhatsApp.
            </p>
            <div className="mt-6 flex gap-3 flex-wrap">
              <Button onClick={() => setTab('book')}>Book a look</Button>
              <Button variant="alt" onClick={() => setTab('custom')}>
                Request a custom design
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          {signature ? (
            <div className="hidden lg:block">
              <div className="relative rounded-3xl overflow-hidden border border-line shadow-xl bg-soft aspect-[4/5]">
                <Pic
                  x={{ ...signature, img: signature.img || SERVICE_PHOTOS[signature.id] }}
                  t={signature.title}
                  zoom
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/50 to-transparent">
                  <div className="text-white text-sm font-medium tracking-wide">Signature look</div>
                  <div className="text-white/90 font-display text-lg font-semibold">{signature.title}</div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="bg-surface border border-line rounded-2xl p-6 sm:p-8">
        <div className="space-y-3 text-ink/90 leading-relaxed">
          <p>
            Welcome to Nail&rsquo;d by lynn, a dedicated nail and lash studio located inside Jael&rsquo;s Salon along
            Kenyatta Road. We believe getting your nails done should feel effortless, unhurried, and completely
            personal&mdash;whether you are coming in for a clean everyday gel polish, a strengthening BIAB overlay, or a
            full sculpted acrylic set.
          </p>
          <p>
            Every set starts with careful nail prep, hygienic tools, and attention to detail so your nails look flawless
            and stay healthy underneath. Not sure what to get? Browse our curated catalog of signature looks&mdash;or
            bring your own inspiration photo from Pinterest or Instagram, and we&rsquo;ll bring it to life.
          </p>
          <p>
            Beyond the chair, we also stock at-home nail and lash essentials&mdash;including reusable press-ons,
            nourishing cuticle oils, and wispy lash kits&mdash;so you can keep your look fresh between visits.
          </p>
        </div>
      </section>

      <section className="mt-4 bg-surface border border-line rounded-2xl p-6 sm:p-8">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
          <div>
            <SectionHeading className="mb-4">Visit us &amp; hours</SectionHeading>
            <dl className="space-y-3">
              {VISIT.map(([k, v]) => (
                <div key={k} className="grid sm:grid-cols-[110px_1fr] gap-1 sm:gap-3">
                  <dt className="text-sm font-semibold text-muted uppercase tracking-wide sm:pt-0.5">{k}</dt>
                  <dd className="text-ink/90">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-3 lg:border-l lg:border-line lg:pl-6">
            <Button onClick={() => setTab('book')}>Book a look</Button>
            <a
              className={btn('wa')}
              target="_blank"
              rel="noopener"
              href={wa(S.wa, 'Hi Nail\u2019d by lynn! I have a question.')}
            >
              Chat on WhatsApp
            </a>
            <Button variant="alt" onClick={() => setTab('custom')}>
              Upload custom inspo
            </Button>
          </div>
        </div>
      </section>

      <SectionHeading className="mt-8 mb-3">Popular looks</SectionHeading>
      {loading ? (
        <GridSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {f.map((s) => (
          <Card key={s.id} className="group transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
            <div className="aspect-[4/3] overflow-hidden bg-soft">
              <Pic
                x={{ ...s, img: s.img || SERVICE_PHOTOS[s.id] }}
                t={s.title}
                zoom
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4 flex flex-col gap-2">
              <h3 className="font-display text-lg font-semibold">{s.title}</h3>
              <div className="flex items-center gap-2 text-sm">
                <span className="rounded-full bg-soft px-2 py-0.5 text-muted">{s.mins} min</span>
                <span className="font-bold">{KES(s.price)}</span>
              </div>
              <Button className="mt-2" onClick={() => book(s.id)}>
                Book this look
              </Button>
            </div>
          </Card>
        ))}
        {!f.length && <p className="text-muted">No designs yet. Check back soon.</p>}
        </div>
      )}

      <div className="mt-8 bg-surface border border-line rounded-2xl p-6">
        <h2 className="font-display text-xl font-bold mb-4">How booking works</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {STEPS.map(([n, title, body]) => (
            <div key={n} className="bg-bg border border-line rounded-xl p-4">
              <div className="font-display text-2xl font-extrabold text-accent">{n}</div>
              <div className="mt-1 font-semibold">{title}</div>
              <div className="mt-1 text-sm text-muted">{body}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 bg-surface border border-line rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold">Nail and lash care at home</h3>
          <div className="text-sm text-muted mt-1">
            <span className="rounded-full bg-soft px-2 py-0.5 mr-1">Press-ons</span>
            <span className="rounded-full bg-soft px-2 py-0.5 mr-1">Cuticle oil</span>
            <span className="rounded-full bg-soft px-2 py-0.5 mr-1">Lashes</span>
            <span className="rounded-full bg-gold/20 text-gold px-2 py-0.5 font-semibold">On Sale</span>
          </div>
        </div>
        <Button onClick={() => setTab('shop')}>Shop products</Button>
      </div>
    </div>
  );
}