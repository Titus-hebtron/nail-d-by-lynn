import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Badge, Button, Chip, Collapse, Field, Input, Pic, Select, StatCard } from '../components/ui.jsx';
import { KES, PRODUCT_PHOTOS, absUrl, depositOf, readImg, SERVICE_PHOTOS, SLOTS, today, wa } from '../utils.js';
import { api, editGallery } from '../api.js';

const FILTERS = ['Pending', 'Confirmed', 'Completed'];

export default function Admin() {
  const { owner } = useApp();
  if (!owner) return <Login />;
  return <Dashboard />;
}

function Login() {
  const { login, toast } = useApp();
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      await login(pin);
    } catch {
      toast('Wrong PIN.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="animate-fade max-w-md mx-auto py-8">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">Owner dashboard</h1>
      <p className="mt-2 text-muted">Manage bookings, availability and stock.</p>
      <div className="mt-6 bg-surface border border-line rounded-2xl p-6 space-y-4">
        <Field label="Owner PIN">
          <Input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && go()}
          />
        </Field>
        <Button disabled={busy || !pin} onClick={go}>
          {busy ? 'Opening…' : 'Open dashboard'}
        </Button>
        <p className="text-xs text-muted">Enter the owner PIN set on the server.</p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { S, save, logout, toast, adminFilter, setAdminFilter, rerender, refreshAdmin } = useApp();
  const [blockDate, setBlockDate] = useState('');
  const [blockSlot, setBlockSlot] = useState('');
  const [waInput, setWaInput] = useState(S.wa);
  const [payInput, setPayInput] = useState(S.pay || '');
  const [paytypeInput, setPaytypeInput] = useState(S.paytype || 'M-Pesa Till Number');
  const [siteurlInput, setSiteurlInput] = useState(S.siteurl || '');
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    const t = setInterval(() => refreshAdmin(), 15000);
    return () => clearInterval(t);
  }, [refreshAdmin]);

  const counts = {
    Pending: S.bookings.filter((b) => b.status === 'Pending').length,
    Confirmed: S.bookings.filter((b) => b.status === 'Confirmed').length,
    Completed: S.bookings.filter((b) => b.status === 'Completed').length,
  };
  const revenue = S.orders.reduce((a, o) => a + (o.total || 0), 0);
  const list = S.bookings.filter((b) => b.status === adminFilter);

  const confirm = (b, price) => {
    b.price = price;
    b.status = 'Confirmed';
    save();
    rerender();
    const phone = b.phone.startsWith('0') ? '254' + b.phone.slice(1) : b.phone;
    const dep = depositOf(b.price);
    const link = absUrl(S, `/?pay=${b.id}`);
    const msg = `Hi ${b.name}! Your booking #${b.id} (${b.title}) is confirmed for ${b.date} at ${b.time}. Price: ${KES(
      b.price
    )}.\n\nTo hold your slot, please pay a 20% deposit of ${KES(dep)} to ${
      S.paytype || 'M-Pesa Till'
    }: ${S.pay || 'the salon'}.\n\nView your deposit details and pay here:\n${link}`;
    window.open(wa(phone, msg), '_blank', 'noopener');
  };
  const setStatus = (b, status) => {
    b.status = status;
    save();
    rerender();
  };

  const complete = (b) => {
    setStatus(b, 'Completed');
    const phone = b.phone.startsWith('0') ? '254' + b.phone.slice(1) : b.phone;
    const link = absUrl(S, `/?review=1&b=${b.id}`);
    const msg = `Hi ${b.name}! Your appointment #${b.id} (${b.title}) is complete. We'd love your feedback \u2014 leave a review and photos of your nails here: ${link}`;
    window.open(wa(phone, msg), '_blank', 'noopener');
  };

  const block = () => {
    if (!blockDate) return toast('Pick a date.');
    if (blockSlot) S.blockedSlots.push(blockDate + '|' + blockSlot);
    else S.blocked.push(blockDate);
    save();
    rerender();
  };
  const unblock = (k) => {
    S.blocked = S.blocked.filter((x) => x !== k);
    S.blockedSlots = S.blockedSlots.filter((x) => x !== k);
    save();
    rerender();
  };

  const addDesign = (e) => {
    const title = e.target.form.querySelector('#nt').value.trim();
    if (!title) return toast('Add a title.');
    const cat = e.target.form.querySelector('#nc').value.trim() || 'Nail Art';
    const price = +e.target.form.querySelector('#np').value || 0;
    const mins = +e.target.form.querySelector('#nm').value || 60;
    readImg(e.target.form.querySelector('#nimg').files[0]).then((u) => {
      S.services.push({ id: Date.now(), title, cat, price, mins, c: S.services.length % 8, active: true, img: u });
      save();
      rerender();
      toast('Design added');
    });
  };
  const addProduct = (e) => {
    const form = e.target.form;
    const name = form.querySelector('#pn').value.trim();
    if (!name) return toast('Add a name.');
    const cat = form.querySelector('#pc').value;
    const price = +form.querySelector('#pp').value || 0;
    const sale = +form.querySelector('#psale').value || 0;
    const stock = +form.querySelector('#ps').value || 0;
    readImg(form.querySelector('#pimg').files[0]).then((u) => {
      S.products.push({ id: Date.now(), name, cat, price, sale, stock, c: S.products.length % 8, img: u });
      save();
      rerender();
      toast('Product added');
    });
  };

  return (
    <div className="animate-fade space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted">Everything is saved automatically.</p>
        </div>
        <Button variant="alt" onClick={logout}>
          Log out
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Pending" value={counts.Pending} tone="gold" />
        <StatCard label="Confirmed" value={counts.Confirmed} tone="ok" />
        <StatCard label="Completed" value={counts.Completed} tone="accent" />
        <StatCard label="Orders" value={S.orders.length} />
        <StatCard label="Revenue" value={KES(revenue)} tone="ok" />
      </div>

<section>
        <h2 className="font-display text-2xl font-bold mb-3">Schedule</h2>
        <div className="grid lg:grid-cols-[320px_1fr] gap-4 items-start">
          <MiniCalendar
            bookings={S.bookings}
            selected={selectedDate}
            onSelect={(ds) => setSelectedDate(ds === selectedDate ? '' : ds)}
          />
          <div className="bg-surface border border-line rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold">
                {selectedDate ? `Appointments on ${selectedDate}` : 'Today & upcoming'}
              </div>
              {selectedDate ? <Chip onClick={() => setSelectedDate('')}>Clear</Chip> : null}
            </div>
            {S.bookings
              .filter((b) => b.status !== 'Cancelled' && (selectedDate ? b.date === selectedDate : b.date >= today()))
              .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
              .slice(0, 8)
              .map((b) => (
                <div key={b.id} className="flex items-center gap-3 flex-wrap">
                  <div className="w-14 text-sm font-semibold">{b.time}</div>
                  <div className="mr-auto min-w-0">
                    <div className="font-medium flex items-center gap-2">
                      #{b.id} {b.name}
                      {b.custom ? <Badge tone="gold">Custom</Badge> : null}
                    </div>
                    <div className="text-xs text-muted">
                      {b.date} · {b.title}
                    </div>
                  </div>
                  {b.custom && b.status === 'Pending' ? (
                    <Input
                      type="number"
                      defaultValue={b.price || ''}
                      placeholder="Quote (KES)"
                      className="w-32"
                      onChange={(e) => {
                        b.price = +e.target.value || 0;
                        save();
                      }}
                    />
                  ) : null}
                  <Badge tone={b.status === 'Confirmed' ? 'confirmed' : b.status === 'Completed' ? 'completed' : 'pending'}>
                    {b.status}
                  </Badge>
                </div>
              ))}
            {!S.bookings.some((b) => b.status !== 'Cancelled' && (selectedDate ? b.date === selectedDate : b.date >= today())) && (
              <p className="text-sm text-muted">No appointments.</p>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="flex gap-2 flex-wrap mb-3">
          {FILTERS.map((s) => (
            <Chip key={s} active={adminFilter === s} onClick={() => setAdminFilter(s)}>
              {s} ({counts[s]})
            </Chip>
          ))}
        </div>
        <div className="space-y-3">
          {list.map((b) => (
            <BookingCard
              key={b.id}
              b={b}
              onConfirm={confirm}
              onCancel={() => setStatus(b, 'Cancelled')}
              onDone={() => complete(b)}
            />
          ))}
          {!list.length && <p className="text-muted bg-surface border border-line rounded-2xl p-6 text-center">No {adminFilter.toLowerCase()} bookings.</p>}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold mb-3">Availability</h2>
        <div className="bg-surface border border-line rounded-2xl p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Date">
              <Input type="date" min={today()} value={blockDate} onChange={(e) => setBlockDate(e.target.value)} />
            </Field>
            <Field label="Block">
              <Select value={blockSlot} onChange={(e) => setBlockSlot(e.target.value)}>
                <option value="">Whole day</option>
                {SLOTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Button onClick={block}>Block</Button>
          <div className="flex gap-2 flex-wrap">
            {[...S.blocked.map((d) => [d, d]), ...S.blockedSlots.map((s) => [s, s.replace('|', ' ')])].map(([k, l]) => (
              <Chip key={k} onClick={() => unblock(k)}>
                {l} ✕
              </Chip>
            ))}
            {!S.blocked.length && !S.blockedSlots.length && <span className="text-sm text-muted">Nothing blocked.</span>}
          </div>
        </div>
      </section>

      <Collapse title="Catalog" count={S.services.length}>
        <div className="space-y-2">
          {S.services.map((s) => (
            <ServiceRow key={s.id} s={s} />
          ))}
        </div>
        <details className="mt-3 bg-surface border border-line rounded-2xl p-4">
          <summary className="cursor-pointer font-semibold">Add new design</summary>
          <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); addDesign(e); }}>
            <Field label="Title">
              <Input id="nt" />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Price">
                <Input id="np" type="number" />
              </Field>
              <Field label="Minutes">
                <Input id="nm" type="number" defaultValue="60" />
              </Field>
            </div>
            <Field label="Category">
              <Input id="nc" placeholder="Acrylics" />
            </Field>
            <Field label="Photo">
              <input id="nimg" type="file" accept="image/*" className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-accent file:text-accent-ink file:font-semibold" />
            </Field>
            <Button type="submit">Add to catalog</Button>
          </form>
        </details>
      </Collapse>

      <Collapse title="Shop stock" count={S.products.length}>
        <div className="space-y-2">
          {S.products.map((p) => (
            <ProductRow key={p.id} p={p} />
          ))}
        </div>
        <details className="mt-3 bg-surface border border-line rounded-2xl p-4">
          <summary className="cursor-pointer font-semibold">Add new product</summary>
          <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); addProduct(e); }}>
            <Field label="Name">
              <Input id="pn" />
            </Field>
            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="Price">
                <Input id="pp" type="number" />
              </Field>
              <Field label="New price (optional)">
                <Input id="psale" type="number" placeholder="Sale price" />
              </Field>
              <Field label="Stock">
                <Input id="ps" type="number" defaultValue="10" />
              </Field>
            </div>
            <Field label="Category">
              <Select id="pc">
                <option>Nails</option>
                <option>Lashes</option>
              </Select>
            </Field>
            <Field label="Photo">
              <input id="pimg" type="file" accept="image/*" className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-accent file:text-accent-ink file:font-semibold" />
            </Field>
            <Button type="submit">Add product</Button>
          </form>
        </details>
      </Collapse>

      <section>
        <h2 className="font-display text-2xl font-bold mb-3">Orders ({S.orders.length})</h2>
        <div className="space-y-2">
          {S.orders.map((o) => (
            <div key={o.id} className="bg-surface border border-line rounded-2xl p-4 flex items-center gap-3 flex-wrap">
              <div className="mr-auto">
                <div className="font-semibold">
                  #{o.id} {o.name} · {KES(o.total)} · <span className="text-muted">{o.paid}</span>
                </div>
                <div className="text-sm text-muted">{o.items.join(', ')}</div>
                <div className="flex gap-2 mt-1">
                  {o.items.map((line, i) => {
                    const name = String(line).split(' x')[0].trim();
                    const p = S.products.find((x) => x.name === name);
                    return p ? (
                      <img
                        key={i}
                        src={p.img || PRODUCT_PHOTOS[p.id]}
                        alt={name}
                        className="w-12 h-12 object-cover rounded-lg border border-line"
                      />
                    ) : null;
                  })}
                </div>
              </div>
              <Chip
                active={o.paid === 'Paid'}
                onClick={() => {
                  o.paid = o.paid === 'Paid' ? 'Unpaid' : 'Paid';
                  save();
                  rerender();
                }}
              >
                Toggle paid
              </Chip>
            </div>
          ))}
          {!S.orders.length && <p className="text-muted bg-surface border border-line rounded-2xl p-6 text-center">No orders yet.</p>}
        </div>
      </section>

      <Collapse title="Gallery" count={S.gallery?.length || 0}>
        <p className="text-xs text-muted mb-3">Customer-visible, watermarked on site.</p>
        <div className="space-y-2">
          {S.gallery?.length ? (
            S.gallery.map((g) => <GalleryRow key={g.id} g={g} />)
          ) : (
            <p className="text-sm text-muted bg-surface border border-line rounded-2xl p-6 text-center">
              No gallery photos yet. Custom design uploads appear here.
            </p>
          )}
        </div>
      </Collapse>

      <Collapse title="Payment">
        <div className="bg-surface border border-line rounded-2xl p-6 space-y-4 max-w-xl">
          <Field label="Payment method">
            <Select value={paytypeInput} onChange={(e) => setPaytypeInput(e.target.value)}>
              <option>M-Pesa Till Number</option>
              <option>Paybill</option>
              <option>M-Pesa Number</option>
              <option>Bank</option>
            </Select>
          </Field>
          <Field label="Till / Paybill / Number">
            <Input value={payInput} onChange={(e) => setPayInput(e.target.value)} placeholder="e.g. 123456 or 0712 345 678" />
          </Field>
          <Field label="Public site URL (for WhatsApp links)">
            <Input value={siteurlInput} onChange={(e) => setSiteurlInput(e.target.value)} placeholder="https://naildbylynn.com" />
          </Field>
          <Button
            onClick={() => {
              S.pay = payInput.trim();
              S.paytype = paytypeInput;
              S.siteurl = siteurlInput.trim();
              save();
              toast('Payment details saved');
            }}
          >
            Save payment details
          </Button>
          <p className="text-xs text-muted">
            Customers pay a 20% deposit to this till/number. It appears on the booking confirmation and the deposit
            payment link. Set the public site URL so the WhatsApp payment link is clickable on any phone.
          </p>
          <p className="text-xs text-muted">
            For in-app M-Pesa (prompt the customer for their number &amp; PIN), set{' '}
            <span className="font-semibold text-ink">DAR_CONSUMER_KEY</span>,{' '}
            <span className="font-semibold text-ink">DAR_CONSUMER_SECRET</span> and{' '}
            <span className="font-semibold text-ink">DAR_PASSKEY</span> in <code>backend/.env</code>, and use a Till or
            Paybill above.
          </p>
        </div>
      </Collapse>

      <section>
        <h2 className="font-display text-2xl font-bold mb-3">Settings</h2>
        <div className="bg-surface border border-line rounded-2xl p-6 space-y-4 max-w-xl">
          <Field label="Salon WhatsApp number">
            <Input inputMode="tel" value={waInput} onChange={(e) => setWaInput(e.target.value)} />
          </Field>
          <Button
            onClick={() => {
              S.wa = waInput.trim() || S.wa;
              save();
              toast('Number saved');
            }}
          >
            Save number
          </Button>
          <p className="text-xs text-muted">Bookings, orders and photos are stored on the server (PostgreSQL).</p>
        </div>
      </section>
    </div>
  );
}

function BookingCard({ b, onConfirm, onCancel, onDone }) {
  const { S } = useApp();
  const svc = b.sid ? S.services.find((x) => x.id === b.sid) : null;
  const [price, setPrice] = useState(b.price || '');
  return (
    <div className="bg-surface border border-line rounded-2xl p-4 space-y-2">
      <div className="flex items-center gap-2">
        <b className="font-display text-lg">
          #{b.id} {b.name}
        </b>
        <Badge tone={b.custom ? 'gold' : 'default'}>{b.custom ? 'Custom' : 'Catalog'}</Badge>
      </div>
      <div className="text-sm text-muted">
        {b.title} · {b.date} at {b.time} · {b.phone}
      </div>
      {b.notes ? <p className="text-sm">{b.notes}</p> : null}
      <div className="flex flex-wrap items-start gap-2">
        {svc ? (
          <span className="flex flex-col items-center gap-1">
            <span className="block w-16 h-16 rounded-lg overflow-hidden bg-soft border border-line">
              <Pic x={{ ...svc, img: svc.img || SERVICE_PHOTOS[svc.id] }} t={svc.title} className="w-full h-full object-cover" />
            </span>
            <span className="text-[10px] text-muted">Look</span>
          </span>
        ) : null}
        {b.imgs?.length ? (
          <span className="flex flex-col items-center gap-1">
            <span className="flex gap-2">
              {b.imgs.map((i, idx) => (
                <img key={idx} src={i} alt="Add-on / inspiration" className="w-16 h-16 object-cover rounded-lg border border-line" />
              ))}
            </span>
            <span className="text-[10px] text-muted">Add-on / inspo</span>
          </span>
        ) : null}
      </div>
      {b.status === 'Pending' ? (
        <div className="space-y-3 pt-1">
          <Field label="Price (KES)">
            <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <p className="text-xs text-muted">
            Deposit (20%): <span className="font-semibold text-ink">{KES(depositOf(+price || b.price))}</span>
          </p>
          <div className="flex gap-2">
            <Button onClick={() => onConfirm(b, +price || b.price)}>Confirm &amp; notify</Button>
            <Button variant="alt" onClick={onCancel}>
              Decline
            </Button>
          </div>
        </div>
      ) : null}
      {b.status === 'Confirmed' ? (
        <Button onClick={onDone}>Mark completed</Button>
      ) : null}
    </div>
  );
}

function ServiceRow({ s }) {
  const { S, save, rerender, toast } = useApp();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(s.title);
  const [price, setPrice] = useState(s.price);
  const [mins, setMins] = useState(s.mins);
  const [cat, setCat] = useState(s.cat);

  const start = () => {
    setTitle(s.title);
    setPrice(s.price);
    setMins(s.mins);
    setCat(s.cat);
    setEditing(true);
  };
  const commit = () => {
    s.title = title.trim() || s.title;
    s.price = +price || 0;
    s.mins = +mins || 60;
    s.cat = cat.trim() || 'Nail Art';
    save();
    rerender();
    setEditing(false);
    toast('Design updated');
  };
  const remove = () => {
    if (!window.confirm(`Delete \u201C${s.title}\u201D? This cannot be undone.`)) return;
    S.services = S.services.filter((x) => x.id !== s.id);
    save();
    rerender();
    toast('Design deleted');
  };
  const photo = (e) =>
    readImg(e.target.files[0]).then((u) => {
      if (u) {
        s.img = u;
        save();
        rerender();
        toast('Photo updated');
      }
    });

  if (editing) {
    return (
      <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Category">
            <Input value={cat} onChange={(e) => setCat(e.target.value)} />
          </Field>
          <Field label="Price (KES)">
            <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field label="Minutes">
            <Input type="number" value={mins} onChange={(e) => setMins(e.target.value)} />
          </Field>
        </div>
        <div className="flex gap-2">
          <Button onClick={commit}>Save</Button>
          <Button variant="alt" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-line rounded-2xl p-3 flex items-center gap-3 flex-wrap">
      <span className="w-12 h-12 rounded-lg overflow-hidden bg-soft flex-none">
        <Pic x={s} t={s.title} className="w-full h-full object-cover" />
      </span>
      <span className="mr-auto">
        <span className="font-medium">{s.title}</span>
        <span className="text-sm text-muted">
          {' '}
          · {KES(s.price)} · {s.mins} min
        </span>
      </span>
      <label className="text-sm cursor-pointer underline text-muted hover:text-ink">
        Photo
        <input type="file" accept="image/*" className="hidden" onChange={photo} />
      </label>
      <Chip
        active={s.active}
        onClick={() => {
          s.active = !s.active;
          save();
          rerender();
        }}
      >
        {s.active ? 'Visible' : 'Hidden'}
      </Chip>
      <Chip onClick={start}>Edit</Chip>
      <Chip onClick={remove}>Delete</Chip>
    </div>
  );
}

function ProductRow({ p }) {
  const { S, save, rerender, toast } = useApp();
  const remove = () => {
    if (!window.confirm(`Delete \u201C${p.name}\u201D? This cannot be undone.`)) return;
    S.products = S.products.filter((x) => x.id !== p.id);
    save();
    rerender();
    toast('Product deleted');
  };
  const photo = (e) =>
    readImg(e.target.files[0]).then((u) => {
      if (u) {
        p.img = u;
        save();
        rerender();
        toast('Photo updated');
      }
    });

  return (
    <div className="bg-surface border border-line rounded-2xl p-3 flex items-center gap-3 flex-wrap">
      <span className="w-12 h-12 rounded-lg overflow-hidden bg-soft flex-none">
        <Pic x={p} t={p.name} className="w-full h-full object-cover" />
      </span>
      <span className="mr-auto font-medium">{p.name}</span>
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted">Price</span>
        <Input
          type="number"
          min="0"
          defaultValue={p.price}
          aria-label={`Price for ${p.name}`}
          className="w-24"
          onChange={(e) => {
            p.price = Math.max(0, +e.target.value || 0);
            save();
          }}
        />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted">New price</span>
        <Input
          type="number"
          min="0"
          defaultValue={p.sale || ''}
          placeholder="—"
          aria-label={`New price for ${p.name}`}
          className="w-24"
          onChange={(e) => {
            p.sale = Math.max(0, +e.target.value || 0);
            save();
          }}
        />
      </div>
      <Input
        type="number"
        min="0"
        defaultValue={p.stock}
        aria-label={`Stock for ${p.name}`}
        className="w-20"
        onChange={(e) => {
          p.stock = Math.max(0, +e.target.value || 0);
          save();
        }}
      />
      <label className="text-sm cursor-pointer underline text-muted hover:text-ink">
        Photo
        <input type="file" accept="image/*" className="hidden" onChange={photo} />
      </label>
      {p.sale ? <Chip onClick={() => { p.sale = 0; save(); rerender(); }}>Clear sale</Chip> : null}
      <Chip onClick={remove}>Delete</Chip>
    </div>
  );
}

function MiniCalendar({ bookings, selected, onSelect }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = today();

  const counts = {};
  bookings.forEach((b) => {
    if (b.status !== 'Cancelled' && b.date) counts[b.date] = (counts[b.date] || 0) + 1;
  });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ d, ds, count: counts[ds] || 0 });
  }

  const label = cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const wd = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="bg-surface border border-line rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="px-2 py-1 rounded-lg border border-line hover:border-accent"
          aria-label="Previous month"
        >
          ‹
        </button>
        <div className="font-display font-bold">{label}</div>
        <button
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="px-2 py-1 rounded-lg border border-line hover:border-accent"
          aria-label="Next month"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted mb-1">
        {wd.map((w, i) => (
          <div key={i}>{w}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((c, i) =>
          c === null ? (
            <div key={i} />
          ) : (
            <button
              key={i}
              onClick={() => onSelect(c.ds)}
              className={`relative aspect-square rounded-lg text-sm flex items-center justify-center border transition-colors ${
                selected === c.ds
                  ? 'bg-accent text-accent-ink border-accent'
                  : c.count
                  ? 'bg-accent/10 border-accent/40 hover:border-accent'
                  : 'border-line hover:border-accent'
              } ${c.ds === todayStr ? 'ring-1 ring-gold' : ''}`}
            >
              {c.d}
              {c.count ? <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-gold" /> : null}
            </button>
          )
        )}
      </div>
    </div>
  );
}

function GalleryRow({ g }) {
  const { refreshAdmin, toast } = useApp();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(g.title || '');

  const edit = (body) =>
    editGallery(g.id, body)
      .then(() => {
        refreshAdmin();
        toast('Updated');
      })
      .catch((e) => toast(e.message));

  const remove = () => {
    if (!window.confirm('Delete this photo? This cannot be undone.')) return;
    api('/api/admin/gallery/' + g.id, 'DELETE')
      .then(() => {
        refreshAdmin();
        toast('Photo deleted');
      })
      .catch((e) => toast(e.message));
  };

  return (
    <div className="bg-surface border border-line rounded-2xl p-3 flex items-center gap-3 flex-wrap">
      <span className="relative w-16 h-16 rounded-lg overflow-hidden bg-soft flex-none">
        <img src={g.img} alt={g.title || 'Gallery'} className="w-full h-full object-cover" />
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 select-none">
          <span className="font-script text-white/85 text-[11px] leading-none drop-shadow">Nail'd</span>
          <span className="text-[6px] font-semibold uppercase tracking-[0.2em] text-white/85 drop-shadow">by lynn</span>
        </span>
      </span>
      {editing ? (
        <>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} className="w-40" />
          <Chip
            onClick={() => {
              edit({ title: title.trim() });
              setEditing(false);
            }}
          >
            Save
          </Chip>
          <Chip onClick={() => setEditing(false)}>Cancel</Chip>
        </>
      ) : (
        <>
          <span className="mr-auto font-medium">{g.title || 'Custom design'}</span>
          <Chip
            onClick={() => {
              setTitle(g.title || '');
              setEditing(true);
            }}
          >
            Edit
          </Chip>
        </>
      )}
      <Chip active={g.bookmarked} onClick={() => edit({ bookmarked: !g.bookmarked })}>
        {g.bookmarked ? '\u2605 Bookmarked' : 'Bookmark'}
      </Chip>
      <Chip onClick={remove}>Delete</Chip>
    </div>
  );
}