import { useState } from 'react';
import { useApp } from '../AppContext.js';
import { Button, Chip, Field, Input, Select, Textarea } from '../components/ui.jsx';
import { api } from '../api.js';
import { absUrl, readImg, SERVICE_PHOTOS, SLOTS, today, wa } from '../utils.js';
import DoneDialog from '../dialogs/DoneDialog.jsx';

export default function Custom() {
  const { S, setTab, toast } = useApp();
  const [imgs, setImgs] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState(SLOTS[0]);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);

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

  const galleryItems = [
    ...(S.gallery || []).map((g) => ({ src: g.img, t: g.title || 'Custom design' })),
    ...S.services.filter((s) => s.active).map((s) => ({ src: s.img || SERVICE_PHOTOS[s.id], t: s.title })),
  ];

  const submit = () => {
    if (!name.trim() || !phone.trim() || !date || !imgs.length)
      return toast('Add your name, number, a date and at least one photo.');
    setBusy(true);
    const b = {
      name: name.trim(),
      phone: phone.trim(),
      custom: true,
      title: 'Custom design',
      date,
      time,
      price: 0,
      status: 'Pending',
      imgs,
      notes: notes.trim(),
    };
    api('/api/bookings', 'POST', b)
      .then((r) => {
        setDone({ ...b, id: r.id });
        const link = absUrl(S, `/?booking=${r.id}`);
        const m = `Hi! I just requested a custom nail design for ${b.date} at ${b.time}. Ref #${r.id}. Here are my inspiration photos and details: ${link}`;
        window.open(wa(S.wa, m), '_blank', 'noopener');
      })
      .catch((e) => toast(e.message))
      .finally(() => setBusy(false));
  };

  return (
    <div className="animate-fade">
      <section className="py-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">Bring your own inspo.</h1>
        <p className="mt-3 text-muted text-lg max-w-[46ch]">
          Upload up to 3 photos from Pinterest or Instagram. We&rsquo;ll reply with a quote.
        </p>
      </section>

      <div className="flex gap-2 mb-5">
        <Chip active={false} onClick={() => setTab('book')}>
          Browse designs
        </Chip>
        <Chip active onClick={() => setTab('custom')}>
          Custom design
        </Chip>
      </div>

      <div className="bg-surface border border-line rounded-2xl p-6 space-y-4 max-w-2xl">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Your name">
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="WhatsApp number">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
          </Field>
        </div>

        <Field label="Inspiration photos (1–3)">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onFiles}
            className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-accent file:text-accent-ink file:font-semibold hover:file:brightness-105"
          />
        </Field>
        {!!imgs.length && (
          <div className="flex gap-2">
            {imgs.map((u, i) => (
              <img key={i} src={u} alt="Inspiration" className="w-20 h-20 object-cover rounded-xl border border-line" />
            ))}
          </div>
        )}

        {galleryItems.length ? (
          <Field label="Or pick from the gallery">
            <div className="flex flex-wrap gap-2">
              {galleryItems.map((g, i) => {
                const sel = imgs.includes(g.src);
                return (
                  <button
                    key={g.src + i}
                    type="button"
                    onClick={() => toggleGallery(g.src)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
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
          </Field>
        ) : null}

        <Field label="Length, shape, nail condition">
          <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Preferred date">
            <Input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Preferred time">
            <Select value={time} onChange={(e) => setTime(e.target.value)}>
              {SLOTS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        </div>

        <Button disabled={busy} onClick={submit}>
          {busy ? 'Sending…' : 'Request quote'}
        </Button>
      </div>

      <DoneDialog booking={done} onClose={() => setDone(null)} />
    </div>
  );
}