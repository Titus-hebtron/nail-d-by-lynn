import { useState } from 'react';
import { useApp } from '../AppContext.js';
import { btn, Button, Field, Input, SectionHeading, Textarea } from '../components/ui.jsx';
import { useLightbox } from '../components/Lightbox.jsx';
import { api } from '../api.js';
import { readImg, wa } from '../utils.js';

function MapPin({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
function Clock({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function MessageCircle({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z" />
    </svg>
  );
}
function ShieldCheck({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
function Palette({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.5" cy="10" r="1" />
      <circle cx="12" cy="7.5" r="1" />
      <circle cx="15.5" cy="10" r="1" />
      <path d="M12 21a3 3 0 0 1 0-6 3 3 0 0 0 0-6" />
    </svg>
  );
}
function Sparkles({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
      <path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z" />
    </svg>
  );
}

export default function About() {
  const { S, setTab } = useApp();
  const whatsappUrl = wa(S.wa, "Hi Nail'd by lynn! I'd like to ask a question about booking an appointment.");

  return (
    <div className="animate-fade mx-auto w-full max-w-4xl">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">About Nail&rsquo;d by lynn</h1>
        <p className="mt-2 text-base text-muted">
          A calm, feminine space for nails and lashes inside Jael&rsquo;s Salon, Kenyatta Road.
        </p>
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-7 sm:p-8">
        <p className="text-base font-medium leading-relaxed text-ink">
          Nail&rsquo;d by lynn offers gel polish, acrylics, BIAB, pedicures and hand-finished nail art, from everyday
          sets to bridal looks.
        </p>
        <p className="mt-3.5 text-sm leading-relaxed text-muted">
          Conveniently located inside <strong className="text-ink">Jael&rsquo;s Salon along Kenyatta Road</strong>, our
          studio is built around gentle nail prep, clean hygienic tools, and long-lasting finishes that keep your natural
          nails healthy. Choose a look from the catalog, or send a photo of the style you love and we&rsquo;ll quote it
          for you. Every booking is confirmed personally on WhatsApp.
        </p>
        <p className="mt-3.5 text-sm leading-relaxed text-muted">
          We also stock curated at-home care&mdash;including reusable press-ons, nourishing cuticle oils, and wispy lash
          kits&mdash;so your hands and lashes stay fresh between appointments.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <button onClick={() => setTab('book')} className={btn('primary', 'text-xs')}>
            Browse nail catalog
          </button>
          <button onClick={() => setTab('custom')} className={btn('alt', 'text-xs')}>
            Send custom design inspo
          </button>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center gap-2 text-accent">
              <MapPin />
              <h2 className="font-display text-lg font-bold text-ink">Location</h2>
            </div>
            <p className="mt-2.5 text-sm font-medium text-ink">Jael&rsquo;s Salon, Kenyatta Road</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Easy-to-reach studio setting designed for unhurried, one-on-one nail and lash care.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center gap-2 text-accent">
              <Clock />
              <h2 className="font-display text-lg font-bold text-ink">Appointments</h2>
            </div>
            <p className="mt-2.5 text-sm font-medium text-ink">9:00 AM &ndash; 5:00 PM</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Closed days and taken times are hidden automatically on the booking calendar.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center gap-2 text-ok">
              <MessageCircle />
              <h2 className="font-display text-lg font-bold text-ink">Contact</h2>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-muted">
              Message us with any question or send an inspo photo for pricing.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={btn('wa', 'mt-4 w-fit text-xs')}
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>

      <Reviews />

      <section className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-line bg-bg p-5 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-xs font-bold text-ink">Hygienic &amp; Gentle Prep</p>
            <p className="mt-0.5 text-xs text-muted">Sanitized tools and careful prep to protect natural nails.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Palette className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-xs font-bold text-ink">Custom Inspo Quotes</p>
            <p className="mt-0.5 text-xs text-muted">Upload any reference photo and get clear pricing before visiting.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <p className="text-xs font-bold text-ink">Salon &amp; Home Care</p>
            <p className="mt-0.5 text-xs text-muted">Complete your look with press-ons, cuticle oils, and lash kits.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Reviews() {
  const { S, loadPublic, toast } = useApp();
  const open = useLightbox();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [imgs, setImgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const reviews = S.reviews || [];
  const reviewMode = new URLSearchParams(window.location.search).get('review');
  const bid = new URLSearchParams(window.location.search).get('b');

  const onFiles = async (e) => {
    const files = [...e.target.files].slice(0, 3);
    const out = [];
    for (const f of files) {
      const u = await readImg(f);
      if (u) out.push(u);
    }
    setImgs(out);
    e.target.value = '';
  };

  const submit = () => {
    if (!name.trim()) return toast('Add your name.');
    setBusy(true);
    api('/api/reviews', 'POST', { name: name.trim(), rating, text: text.trim(), imgs })
      .then(() => {
        setName('');
        setText('');
        setImgs([]);
        setRating(5);
        loadPublic();
        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast('Thanks for your review!');
      })
      .catch((e) => toast(e.message))
      .finally(() => setBusy(false));
  };

  return (
    <section id="reviews" className="mt-5 scroll-mt-24">
      <SectionHeading className="mb-3">Client reviews</SectionHeading>
      <div className="grid sm:grid-cols-2 gap-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-surface border border-line rounded-2xl p-5">
            <div className="flex items-center gap-1 text-gold text-lg leading-none">
              {'★'.repeat(r.rating)}
              {'☆'.repeat(5 - r.rating)}
            </div>
            {r.text ? <p className="mt-2 text-sm text-ink/90 whitespace-pre-wrap">{r.text}</p> : null}
            <div className="mt-2 text-xs font-semibold text-muted">&mdash; {r.name}</div>
            {r.imgs?.length ? (
              <div className="flex gap-2 mt-3">
                {r.imgs.map((u, i) => (
                  <img key={i} src={u} alt="Done nails" onClick={() => open(u, 'Done nails')} className="w-16 h-16 object-cover rounded-lg border border-line cursor-zoom-in" />
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {!reviews.length && <p className="text-sm text-muted">No reviews yet. Be the first!</p>}
      </div>

      {reviewMode ? (
        <div className="mt-4 bg-surface border border-line rounded-2xl p-6 space-y-4 max-w-xl">
        <h3 className="font-display text-lg font-semibold">
          Leave a review{bid ? ` (booking #${bid})` : ''}
        </h3>
        <Field label="Your name">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
        <Field label="Rating">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} stars`}
                className={`text-2xl leading-none transition-colors ${n <= rating ? 'text-gold' : 'text-line hover:text-gold/60'}`}
              >
                ★
              </button>
            ))}
          </div>
        </Field>
        <Field label="Your review">
          <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us about your experience…" />
        </Field>
        <Field label="Photos of your done nails (optional)">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onFiles}
            className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-accent file:text-accent-ink file:font-semibold"
          />
        </Field>
        {!!imgs.length && (
          <div className="flex gap-2">
            {imgs.map((u, i) => (
              <img key={i} src={u} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-line" />
            ))}
          </div>
        )}
        <Button disabled={busy} onClick={submit}>
          {busy ? 'Sending…' : 'Submit review'}
        </Button>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Reviews open through your private link, sent on WhatsApp after your appointment.
        </p>
      )}
    </section>
  );
}