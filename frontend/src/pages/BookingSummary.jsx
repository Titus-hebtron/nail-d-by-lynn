import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.js';
import { api } from '../api.js';
import { Badge, btn, Button } from '../components/ui.jsx';
import { useLightbox } from '../components/Lightbox.jsx';
import { KES, downloadIcs, wa } from '../utils.js';

export default function BookingSummary() {
  const { bookingId, S, setTab } = useApp();
  const open = useLightbox();
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!bookingId) return;
    setB(null);
    setErr('');
    api('/api/booking/' + bookingId)
      .then(setB)
      .catch((e) => setErr(e.message));
  }, [bookingId]);

  if (!bookingId) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10 text-center">
        <h1 className="font-display text-2xl font-bold">No booking selected</h1>
        <p className="mt-2 text-muted">Open your booking link from the WhatsApp message.</p>
        <Button className="mt-4" onClick={() => setTab('home')}>
          Back home
        </Button>
      </div>
    );
  }

  if (err) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10 text-center">
        <h1 className="font-display text-2xl font-bold">Booking not found</h1>
        <p className="mt-2 text-muted">{err}</p>
      </div>
    );
  }

  if (!b) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10">
        <div className="h-56 rounded-2xl bg-soft animate-pulse" />
        <div className="mt-4 h-8 w-48 rounded bg-soft animate-pulse" />
      </div>
    );
  }

  const msg = `Hi! I just booked ${b.title} for ${b.date} at ${b.time}. Ref #${b.id}. Please confirm. Thank you!`;

  return (
    <div className="animate-fade mx-auto w-full max-w-md py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Your booking</h1>
      <p className="mt-2 text-muted">
        Ref #{b.id} &middot; {b.custom ? 'Custom design' : b.title}
      </p>

      {b.img ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-soft">
          <img src={b.img} alt={b.title} onClick={() => open(b.img, b.title)} className="w-full h-56 object-cover cursor-zoom-in" />
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl border border-line bg-surface p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-xl font-bold">{b.title}</span>
          <Badge tone={b.status === 'Confirmed' ? 'confirmed' : b.status === 'Completed' ? 'completed' : 'pending'}>
            {b.status}
          </Badge>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted">When</span>
          <span className="font-medium text-right">
            {b.date} at {b.time}
          </span>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted">Name</span>
          <span className="font-medium text-right">{b.name}</span>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted">Price</span>
          <span className="font-medium text-right">{KES(b.price || 0)}</span>
        </div>
        {b.notes ? (
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-muted">Notes</span>
            <span className="font-medium text-right max-w-[60%] whitespace-pre-wrap">{b.notes}</span>
          </div>
        ) : null}
      </div>

      {!!b.imgs?.length && (
        <div className="mt-4 flex gap-2">
          {b.imgs.map((u, i) => (
            <img key={i} src={u} alt="Inspiration" onClick={() => open(u, 'Inspiration')} className="w-20 h-20 object-cover rounded-xl border border-line cursor-zoom-in" />
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2">
        {(b.price || 0) > 0 && b.status !== 'Cancelled' ? (
          <a className={btn('primary', 'w-full justify-center')} href={`/?pay=${b.id}`}>
            Pay deposit
          </a>
        ) : null}
        <button className={btn('alt', 'w-full justify-center')} onClick={() => downloadIcs(b)}>
          Add to Phone Calendar
        </button>
        <a className={btn('wa', 'w-full justify-center')} href={wa(S.wa, msg)} target="_blank" rel="noopener">
          Confirm on WhatsApp
        </a>
      </div>
      <p className="mt-3 text-xs text-muted">Your slot is only held once the salon confirms your deposit.</p>
    </div>
  );
}