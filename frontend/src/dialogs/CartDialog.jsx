import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.js';
import { btn, Button, Dialog, Field, Input, Textarea } from '../components/ui.jsx';
import { api } from '../api.js';
import { KES, wa } from '../utils.js';

export default function CartDialog() {
  const { cartOpen, setCartOpen, cart, setCart, S, cust, setCust, toast, loadPublic } = useApp();
  const [name, setName] = useState(cust.name);
  const [phone, setPhone] = useState(cust.phone);
  const [notes, setNotes] = useState(cust.notes);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cartOpen) {
      setName(cust.name);
      setPhone(cust.phone);
      setNotes(cust.notes);
      setOrder(null);
    }
  }, [cartOpen]);

  const rows = cart.map((c) => ({ ...S.products.find((p) => p.id === c.id), q: c.q }));
  const tot = rows.reduce((a, r) => a + (r.sale || r.price) * r.q, 0);

  const place = () => {
    if (!name.trim() || !phone.trim()) return toast('Add your name and number.');
    setBusy(true);
    const o = { name: name.trim(), phone: phone.trim(), notes: notes.trim(), items: cart.map((c) => ({ id: c.id, q: c.q })) };
    api('/api/orders', 'POST', o)
      .then((r) => {
        setCust({ name: name.trim(), phone: phone.trim(), notes: notes.trim() });
        setCart([]);
        setOrder(r);
        loadPublic();
      })
      .catch((e) => toast(e.message))
      .finally(() => setBusy(false));
  };

  const orderMsg = order
    ? `Hi! New order #${order.id}: ${order.items.join(', ')}. Total ${KES(order.total)}. Name: ${name}.`
    : '';

  return (
    <Dialog open={cartOpen} onClose={() => setCartOpen(false)}>
      {order ? (
        <div>
          <h2 className="font-display text-2xl font-bold">Order #{order.id} placed</h2>
          <p className="mt-2 text-muted">Send it to the salon on WhatsApp so we can arrange delivery.</p>
          <div className="mt-5 flex gap-2 flex-wrap">
            <a className={btn('wa')} href={wa(S.wa, orderMsg)} target="_blank" rel="noopener">
              Open WhatsApp
            </a>
            <Button variant="alt" onClick={() => setCartOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <h2 className="font-display text-2xl font-bold">Your cart</h2>
          <div className="mt-3 space-y-2">
            {rows.map((r) => (
              <div key={r.id} className="flex justify-between gap-3 bg-surface border border-line rounded-xl px-4 py-2.5">
                <span>
                  {r.name} × {r.q}
                </span>
                <span className="font-semibold">{KES((r.sale || r.price) * r.q)}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 px-1 pt-1 font-bold">
              <span>Total</span>
              <span>{KES(tot)}</span>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <Field label="Your name">
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="WhatsApp number">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
            </Field>
            <Field label="Delivery notes">
              <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
            <div className="flex gap-2">
              <Button variant="wa" disabled={busy || !rows.length} onClick={place}>
                {busy ? 'Placing…' : 'Order via WhatsApp'}
              </Button>
              <Button variant="alt" onClick={() => setCartOpen(false)}>
                Keep shopping
              </Button>
            </div>
            <p className="text-xs text-muted">
              M-Pesa payment can be added through the Daraja API when the backend is connected.
            </p>
          </div>
        </div>
      )}
    </Dialog>
  );
}