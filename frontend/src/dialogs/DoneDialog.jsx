import { useApp } from '../AppContext.js';
import { btn, Dialog } from '../components/ui.jsx';
import { KES, absUrl, depositOf, wa, downloadIcs } from '../utils.js';

export default function DoneDialog({ booking, onClose }) {
  const { S } = useApp();
  if (!booking) return null;
  const msg = `Hi! I just requested ${
    booking.custom ? 'a custom nail design' : booking.title
  } for ${booking.date} at ${booking.time}. Ref #${booking.id}`;
  return (
    <Dialog open onClose={onClose}>
      <h2 className="font-display text-2xl font-bold">Request sent</h2>
      <p className="mt-2 text-muted">
        Ref #{booking.id} is pending. Send it to the salon on WhatsApp so we can confirm quickly.
      </p>
      {booking.custom ? (
        <p className="mt-3 text-sm text-muted">
          We&rsquo;ll send you a secure deposit payment link once your custom quote is ready.
        </p>
      ) : (booking.price || 0) > 0 ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">Deposit due (20%)</span>
            <span className="font-display text-xl font-bold text-accent">{KES(depositOf(booking.price))}</span>
          </div>
          <div className="mt-1 text-xs text-muted">
            Pay to {S.paytype || 'M-Pesa Till'}: <span className="font-semibold text-ink">{S.pay || 'the salon'}</span>
          </div>
          <a
            className="mt-3 inline-block text-sm underline text-muted hover:text-ink"
            href={absUrl(S, `/?pay=${booking.id}`)}
            target="_blank"
            rel="noopener"
          >
            Pay deposit
          </a>
        </div>
      ) : null}
<div className="mt-5 flex gap-2 flex-wrap">
            <a className={btn('wa')} href={wa(S.wa, msg)} target="_blank" rel="noopener">
              Open WhatsApp
            </a>
            <button className={btn('alt')} onClick={() => downloadIcs(booking)}>
              Add to Phone Calendar
            </button>
            <button className={btn('alt')} onClick={onClose}>
              Close
            </button>
          </div>
    </Dialog>
  );
}