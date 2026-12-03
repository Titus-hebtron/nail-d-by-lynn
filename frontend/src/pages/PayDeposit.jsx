import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.js';
import { api } from '../api.js';
import { btn, Button, Field, Input } from '../components/ui.jsx';
import { KES, wa } from '../utils.js';

export default function PayDeposit() {
  const { payId, S, setTab, loadPublic, refreshAdmin } = useApp();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState('idle'); // idle | sending | pending | paid | failed
  const [payErr, setPayErr] = useState('');
  const [paymentId, setPaymentId] = useState(null);

  useEffect(() => {
    if (!payId) return;
    setD(null);
    setErr('');
    setStage('idle');
    setPayErr('');
    setPaymentId(null);
    api('/api/deposit/' + payId)
      .then(setD)
      .catch((e) => setErr(e.message));
  }, [payId]);

  useEffect(() => {
    if (!paymentId || stage !== 'pending') return;
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      api('/api/mpesa/status/' + paymentId)
        .then((s) => {
          if (s.status === 'Paid') {
            setStage('paid');
            clearInterval(t);
            loadPublic();
            refreshAdmin();
          } else if (s.status === 'Failed') {
            setPayErr(s.result_desc || 'Payment was not completed.');
            setStage('failed');
            clearInterval(t);
          } else if (n > 20) {
            setPayErr('Still waiting for the M-Pesa prompt. Check your phone or try again.');
            setStage('failed');
            clearInterval(t);
          }
        })
        .catch(() => {});
    }, 3000);
    return () => clearInterval(t);
  }, [paymentId, stage]);

  if (!payId) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10 text-center">
        <h1 className="font-display text-2xl font-bold">No booking selected</h1>
        <p className="mt-2 text-muted">Open your deposit link from the salon&rsquo;s WhatsApp message.</p>
        <Button className="mt-4" onClick={() => setTab('home')}>
          Back home
        </Button>
      </div>
    );
  }

  if (err) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10 text-center">
        <h1 className="font-display text-2xl font-bold">Link not valid</h1>
        <p className="mt-2 text-muted">{err}</p>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="animate-fade mx-auto max-w-md py-10">
        <div className="h-8 w-48 rounded bg-soft animate-pulse" />
        <div className="mt-4 h-24 rounded-2xl bg-soft animate-pulse" />
      </div>
    );
  }

  const startPay = () => {
    if (!phone.trim()) return setPayErr('Enter your Safaricom number.');
    setPayErr('');
    setStage('sending');
    api('/api/stkpush', 'POST', { booking_id: d.id, phone: phone.trim() })
      .then((r) => {
        setPaymentId(r.payment_id);
        setStage('pending');
      })
      .catch((e) => {
        setPayErr(e.message);
        setStage('failed');
      });
  };

  const msg = `Hi! I've paid the deposit of ${KES(d.deposit)} for booking #${d.id} (${d.title}). Kindly confirm my slot. Thank you!`;

  return (
    <div className="animate-fade mx-auto w-full max-w-md py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Pay your deposit</h1>
      <p className="mt-2 text-muted">
        Booking #{d.id} &middot; {d.title}
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 text-center">
        <div className="text-xs uppercase tracking-widest text-muted">Deposit due (20%)</div>
        <div className="mt-1 font-display text-4xl font-extrabold text-accent">{KES(d.deposit)}</div>
        <div className="mt-1 text-sm text-muted">Total {KES(d.total)}</div>
      </div>

      {d.mpesaReady && d.status !== 'Cancelled' ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-5 space-y-3">
          {stage === 'paid' ? (
            <div className="text-center">
              <div className="text-2xl font-bold text-ok">Payment received</div>
              <p className="mt-1 text-sm text-muted">Your deposit is confirmed. We&rsquo;ll see you soon!</p>
            </div>
          ) : stage === 'pending' || stage === 'sending' ? (
            <div className="text-center">
              <div className="text-lg font-semibold">Check your phone</div>
              <p className="mt-1 text-sm text-muted">
                An M-Pesa prompt has been sent to {phone}. Enter your M-Pesa PIN to pay {KES(d.deposit)}.
              </p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-soft overflow-hidden">
                <div className="h-full w-1/2 bg-accent animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              <Field label="Safaricom number">
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="0712 345 678"
                  autoComplete="tel"
                />
              </Field>
              {payErr ? <p className="text-sm text-accent">{payErr}</p> : null}
              <Button className="w-full" disabled={stage === 'sending'} onClick={startPay}>
                {stage === 'sending' ? 'Sending…' : `Pay ${KES(d.deposit)} with M-Pesa`}
              </Button>
              <p className="text-xs text-muted">
                You&rsquo;ll receive an M-Pesa prompt on your phone to enter your PIN. Payment goes directly to the salon.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-5">
          <div className="text-xs uppercase tracking-widest text-muted">{d.paytype}</div>
          <div className="mt-1 text-2xl font-bold tracking-tight">{d.pay || 'Ask the salon'}</div>
          {d.status === 'Cancelled' ? (
            <p className="mt-2 text-sm text-accent">This booking was cancelled. Please contact the salon.</p>
          ) : (
            <ol className="mt-3 space-y-2 text-sm text-muted">
              <li>1. Open M-Pesa on your phone.</li>
              <li>
                2. Send <span className="font-semibold text-ink">{KES(d.deposit)}</span> to{' '}
                <span className="font-semibold text-ink">{d.paytype}</span>{' '}
                <span className="font-semibold text-ink">{d.pay}</span>.
              </li>
              <li>3. Tap below to send the salon your payment confirmation.</li>
            </ol>
          )}
        </div>
      )}

      {stage === 'paid' ? null : (
        <a className={btn('wa', 'mt-5 w-full justify-center')} href={wa(S.wa, msg)} target="_blank" rel="noopener">
          I&rsquo;ve paid &mdash; confirm on WhatsApp
        </a>
      )}
      <p className="mt-3 text-xs text-muted">Your slot is only held once the salon confirms your deposit.</p>
    </div>
  );
}