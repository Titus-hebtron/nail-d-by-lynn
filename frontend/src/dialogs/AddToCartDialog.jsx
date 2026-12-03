import { useState } from 'react';
import { useApp } from '../AppContext.js';
import { Button, Dialog, Field, Input, Textarea } from '../components/ui.jsx';
import { KES } from '../utils.js';

export default function AddToCartDialog({ id, onClose }) {
  const { S, cust, setCust, cart, setCart, toast } = useApp();
  const p = id ? S.products.find((x) => x.id === id) : null;
  const [q, setQ] = useState(1);
  const [name, setName] = useState(cust.name);
  const [phone, setPhone] = useState(cust.phone);
  const [notes, setNotes] = useState(cust.notes);

  if (!p) return null;
  const max = Math.max(1, p.stock - (cart.find((x) => x.id === id)?.q || 0));

  const add = () => {
    if (!name.trim() || !phone.trim()) return toast('Add your name and WhatsApp number.');
    const n = Math.min(max, Math.max(1, q || 1));
    setCust({ name: name.trim(), phone: phone.trim(), notes: notes.trim() });
    const i = cart.find((x) => x.id === id);
    if (i) i.q += n;
    else cart.push({ id, q: n });
    setCart([...cart]);
    onClose();
    toast('Added to cart');
  };

  return (
    <Dialog open={!!id} onClose={onClose}>
      <h2 className="font-display text-2xl font-bold">{p.name}</h2>
      <p className="text-muted text-sm mt-1">
        {KES(p.sale || p.price)} · {p.stock} in stock
      </p>
      <div className="mt-4 space-y-4">
        <Field label="Quantity">
          <Input type="number" min="1" max={max} value={q} onChange={(e) => setQ(+e.target.value)} />
        </Field>
        <Field label="Your name">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
        <Field label="WhatsApp number">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
        </Field>
        <Field label="Delivery notes">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <div className="flex gap-2 pt-1">
          <Button onClick={add}>Add to cart</Button>
          <Button variant="alt" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Dialog>
  );
}