import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.js';
import { Badge, btn, Button, Dialog, Field, Input, Pic, Textarea } from '../components/ui.jsx';
import { api } from '../api.js';
import { KES, absUrl, depositOf, downloadIcs, readImg, SERVICE_PHOTOS, SLOTS, taken, today, wa } from '../utils.js';

const STEPS = ['Look', 'Time', 'Confirm'];

export default function BookDialog({ id, onClose }) {
  const { S, loadPublic, toast, setTab } = useApp();
  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState(id);
  const [custom, setCustom] = useState(false);
  const [imgs, setImgs] = useState([]);
  const [notes, setNotes] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [extraLooks, setExtraLooks] = useState([]);
  const [desc, setDesc] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (id) {
      setStep(0);
      setSelectedId(id);
      setCustom(false);
      setImgs([]);
      setNotes('');
      setDate('');
      setTime('');
      setErr('');
      setDone(null);
      setExtraLooks([]);
      setDesc('');
    }
  }, [id]);

  const service = !custom && selectedId ? S.services.find((x) => x.id === selectedId) : null;
  const activeServices = S.services.filter((s) => s.active);
  const closed = date && S.blocked.includes(date);
  const available = date && !closed ? SLOTS.filter((t) => !taken(S, date, t)) : [];
  const galleryItems = [
    ...(S.gallery || []).map((g) => ({ src: g.img, t: g.title || 'Custom design' })),
    ...S.services.filter((s) => s.active).map((s) => ({ src: s.img || SERVICE_PHOTOS[s.id], t: s.title })),
  ];

  const step0Valid = custom ? imgs.length > 0 : !!service;
  const step1Valid = name.trim() && phone.trim() && date && time && !closed;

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

  const toggleGallery = (url) => {
    if (imgs.includes(url)) setImgs(imgs.filter((u) => u !== url));
    else if (imgs.length < 3) setImgs([...imgs, url]);
    else toast('Up to 3 photos.');
  };

  const toggleExtra = (url) => {
    if (extraLooks.includes(url)) setExtraLooks(extraLooks.filter((u) => u !== url));
    else if (extraLooks.length < 2) setExtraLooks([...extraLooks, url]);
    else toast('Up to 2 add-on looks.');
  };

  const submit = () => {
    setBusy(true);
    setErr('');
    const w = window.open('', '_blank');
    const payload = custom
      ? { name: name.trim(), phone: phone.trim(), custom: true, title: 'Custom design', date, time, price: 0, status: 'Pending', imgs: [...imgs, ...extraLooks].slice(0, 3), notes: [notes.trim(), desc.trim()].filter(Boolean).join(' \u2014 ') }
      : { name: name.trim(), phone: phone.trim(), sid: selectedId, title: service?.title || 'Booking', custom: false, date, time, price: service?.price || 0, status: 'Pending', imgs: extraLooks, notes: desc.trim() };
    api('/api/bookings', 'POST', payload)
      .then((r) => {
        setDone({ ...payload, id: r.id });
        loadPublic();
        const link = absUrl(S, `/?booking=${r.id}`);
        const m = `Hi! I just requested ${payload.custom ? 'a custom nail design' : payload.title} for ${payload.date} at ${payload.time}. Ref #${r.id}. Here are my booking details: ${link}`;
        const url = wa(S.wa, m);
        if (w) w.location.href = url;
        else window.open(url, '_blank', 'noopener');
      })
      .catch((e) => {
        if (w) w.close();
        setErr(e.message);
        toast(e.message);
        loadPublic();
      })
      .finally(() => setBusy(false));
  };

  const msg = done
    ? `Hi! I just requested ${done.custom ? 'a custom nail design' : done.title} for ${done.date} at ${done.time}. Ref #${done.id}`
    : '';

  return (
    <>
    <Dialog open={!!id} onClose={onClose} className="sm:w-[min(600px,96vw)]">
      {done ? (
        <div>
          <h2 className="font-display text-2xl font-bold">Request sent</h2>
          <p className="mt-2 text-muted">
            Ref #{done.id} is pending. Send it to the salon on WhatsApp so we can confirm quickly.
          </p>
          {!done.custom && (done.price || 0) > 0 ? (
            <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">Deposit due (20%)</span>
                <span className="font-display text-xl font-bold text-accent">{KES(depositOf(done.price))}</span>
              </div>
              <div className="mt-1 text-xs text-muted">
                Pay to {S.paytype || 'M-Pesa Till'}: <span className="font-semibold text-ink">{S.pay || 'the salon'}</span>
              </div>
              <a
                className={btn('alt', 'mt-3 w-full justify-center')}
                href={absUrl(S, `/?pay=${done.id}`)}
                target="_blank"
                rel="noopener"
              >
                Pay deposit
              </a>
            </div>
          ) : done.custom ? (
            <p className="mt-3 text-sm text-muted">
              We&rsquo;ll send you a secure deposit payment link once your custom quote is ready.
            </p>
          ) : null}
          <div className="mt-5 flex gap-2 flex-wrap">
            <a className={btn('wa')} href={wa(S.wa, msg)} target="_blank" rel="noopener">
              Open WhatsApp
            </a>
            <button className={btn('alt')} onClick={() => downloadIcs(done)}>
              Add to Phone Calendar
            </button>
            <Button variant="alt" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-5">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => i < step && setStep(i)}
                  disabled={i > step}
                  className={`flex items-center gap-2 text-sm font-semibold ${
                    i === step ? 'text-ink' : i < step ? 'text-accent' : 'text-muted/60'
                  }`}
                >
                  <span
                    className={`grid place-items-center w-6 h-6 rounded-full text-xs ${
                      i === step
                        ? 'bg-accent text-accent-ink'
                        : i < step
                        ? 'bg-accent/15 text-accent'
                        : 'bg-soft text-muted'
                    }`}
                  >
                    {i + 1}
                  </span>
                  {label}
                </button>
                {i < STEPS.length - 1 ? <span className="w-6 h-px bg-line" /> : null}
              </div>
            ))}
          </div>

          {step === 0 ? (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Choose your look</h2>
              {service ? (
                <div className="flex items-center gap-3 bg-surface border border-line rounded-2xl p-3">
                  <span className="w-16 h-16 rounded-lg overflow-hidden bg-soft flex-none">
                    <Pic x={{ ...service, img: service.img || SERVICE_PHOTOS[service.id] }} t={service.title} className="w-full h-full object-cover" />
                  </span>
                  <div className="mr-auto">
                    <div className="font-semibold">{service.title}</div>
                    <div className="text-sm text-muted">
                      {service.mins} min · {KES(service.price)}
                    </div>
                  </div>
                  <Button variant="alt" onClick={() => setSelectedId(null)}>
                    Change
                  </Button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {activeServices.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(s.id);
                        setCustom(false);
                      }}
                      className={`flex items-center gap-3 text-left bg-surface border rounded-xl p-2 transition-colors ${
                        selectedId === s.id && !custom ? 'border-accent' : 'border-line hover:border-accent'
                      }`}
                    >
                      <span className="w-12 h-12 rounded-lg overflow-hidden bg-soft flex-none">
                        <Pic x={{ ...s, img: s.img || SERVICE_PHOTOS[s.id] }} t={s.title} className="w-full h-full object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium truncate">{s.title}</span>
                        <span className="block text-xs text-muted">
                          {s.mins} min · {KES(s.price)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">or</span>
                <Button variant={custom ? 'primary' : 'alt'} onClick={() => { setCustom(true); setSelectedId(null); }}>
                  Custom design inspo
                </Button>
                {custom ? <Badge tone="gold">Selected</Badge> : null}
              </div>

              {custom ? (
                <div className="space-y-3 bg-surface border border-line rounded-2xl p-4">
                  <Field label="Inspiration photos (1–3)">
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
                        <img key={i} src={u} alt="Inspiration" className="w-16 h-16 object-cover rounded-lg border border-line" />
                      ))}
                    </div>
                  )}
                  {S.gallery?.length ? (
                    <Field label="Or pick from the gallery">
                      <div className="flex flex-wrap gap-2">
                        {S.gallery.map((g) => {
                          const sel = imgs.includes(g.img);
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => toggleGallery(g.img)}
                              className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                                sel ? 'border-accent' : 'border-line hover:border-accent'
                              }`}
                            >
                              <img src={g.img} alt="Gallery" className="w-full h-full object-cover" />
                              {sel ? (
                                <span className="absolute top-0.5 right-0.5 bg-accent text-accent-ink text-[10px] font-bold rounded px-1">
                                  ✓
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </Field>
                  ) : null}
                  <Field label="Length, shape, nail condition">
                    <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
                  </Field>
                </div>
              ) : null}

              <div className="space-y-3 bg-surface border border-line rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium">
                    Add-on looks <span className="text-muted font-normal">(up to 2)</span>
                  </div>
                  <Button variant="alt" onClick={() => setShowPicker(true)}>
                    Choose from gallery{extraLooks.length ? ` (${extraLooks.length}/2)` : ''}
                  </Button>
                </div>
                {extraLooks.length ? (
                  <div className="flex flex-wrap gap-2">
                    {extraLooks.map((u, i) => (
                      <span key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-line">
                        <img src={u} alt="Add-on" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => toggleExtra(u)}
                          className="absolute top-0.5 right-0.5 bg-black/60 text-white text-[10px] leading-none rounded px-1 py-0.5"
                          aria-label="Remove"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
                {extraLooks.length ? (
                  <Field label="How would you like to incorporate these designs?">
                    <Textarea
                      rows={3}
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      placeholder="Describe the art, placement, colours or finish you want\u2026"
                    />
                  </Field>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Date &amp; time</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Your name">
                  <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </Field>
                <Field label="WhatsApp number">
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="0712 345 678" autoComplete="tel" />
                </Field>
              </div>
              <Field label="Date">
                <Input
                  type="date"
                  min={today()}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime('');
                    setErr('');
                  }}
                />
              </Field>
              <Field label="Time">
                {date ? (
                  closed ? (
                    <span className="text-muted text-sm">The salon is closed that day. Pick another date.</span>
                  ) : (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {SLOTS.map((t) => {
                          const isTaken = taken(S, date, t);
                          const active = time === t;
                          return (
                            <button
                              type="button"
                              key={t}
                              disabled={isTaken}
                              aria-pressed={active}
                              onClick={() => setTime(t)}
                              className={`rounded-lg border px-2 py-2 text-sm font-medium transition-all ${
                                active ? 'bg-accent text-accent-ink border-accent' : 'bg-surface border-line hover:border-accent'
                              } ${isTaken ? 'line-through opacity-40 cursor-not-allowed' : ''}`}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                      {!available.length ? (
                        <p className="text-sm text-accent">Fully booked that day — please choose another date.</p>
                      ) : (
                        <p className="text-xs text-muted">Grayed-out times are already booked. Please choose another.</p>
                      )}
                    </div>
                  )
                ) : (
                  <span className="text-muted text-sm">Choose a date first.</span>
                )}
              </Field>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold">Review &amp; confirm</h2>
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Look</span>
                  <span className="font-medium text-right">{custom ? 'Custom design' : service?.title}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">When</span>
                  <span className="font-medium text-right">
                    {date} at {time}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Name</span>
                  <span className="font-medium text-right">{name}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">WhatsApp</span>
                  <span className="font-medium text-right">{phone}</span>
                </div>
                {custom ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Inspo photos</span>
                    <span className="font-medium text-right">{imgs.length}</span>
                  </div>
                ) : (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Price</span>
                    <span className="font-medium text-right">{KES(service?.price || 0)}</span>
                  </div>
                )}
                {extraLooks.length ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Add-on looks</span>
                    <span className="font-medium text-right">{extraLooks.length}</span>
                  </div>
                ) : null}
                {desc.trim() ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted">Art notes</span>
                    <span className="font-medium text-right max-w-[60%] whitespace-pre-wrap">{desc}</span>
                  </div>
                ) : null}
              </div>
              {err ? <p className="text-accent text-sm">{err}</p> : null}
              <p className="text-xs text-muted">We&rsquo;ll confirm your request personally on WhatsApp.</p>
            </div>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-2">
            <Button variant="ghost" onClick={() => (step === 0 ? onClose() : setStep(step - 1))}>
              {step === 0 ? 'Cancel' : 'Back'}
            </Button>
            {step < 2 ? (
              <Button disabled={step === 0 ? !step0Valid : !step1Valid} onClick={() => setStep(step + 1)}>
                Next
              </Button>
            ) : (
              <Button disabled={busy || !step1Valid} onClick={submit}>
                {busy ? 'Sending…' : 'Confirm & send'}
              </Button>
            )}
          </div>
        </div>
      )}
    </Dialog>

    <Dialog open={showPicker} onClose={() => setShowPicker(false)} className="sm:w-[min(560px,96vw)]">
      <h2 className="font-display text-2xl font-bold">Choose add-on looks</h2>
      <p className="mt-1 mb-4 text-sm text-muted">Select up to 2 looks from the gallery.</p>
      {galleryItems.length ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-80 overflow-y-auto pr-1">
          {galleryItems.map((g, i) => {
            const sel = extraLooks.includes(g.src);
            return (
              <button
                key={g.src + i}
                type="button"
                onClick={() => toggleExtra(g.src)}
                className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                  sel ? 'border-accent' : 'border-line hover:border-accent'
                }`}
              >
                <img src={g.src} alt={g.t} className="w-full h-full object-cover" />
                {sel ? (
                  <span className="absolute top-1 right-1 bg-accent text-accent-ink text-[10px] font-bold rounded px-1">
                    ✓
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted">No gallery photos yet.</p>
      )}
      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setShowPicker(false);
            onClose();
            setTab('gallery');
          }}
          className="text-sm underline text-muted hover:text-ink"
        >
          View full gallery
        </button>
        <Button onClick={() => setShowPicker(false)}>Done</Button>
      </div>
    </Dialog>
    </>
  );
}