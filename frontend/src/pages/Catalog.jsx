import { useApp } from '../AppContext.js';
import { Button, Card, Chip, Pic } from '../components/ui.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { KES, SERVICE_PHOTOS } from '../utils.js';

export default function Catalog() {
  const { S, cat, setCat, tab, setTab, book, loading } = useApp();
  const cats = ['All', ...new Set(S.services.filter((s) => s.active).map((s) => s.cat))];
  const list = S.services.filter((s) => s.active && (cat === 'All' || s.cat === cat));

  return (
    <div className="animate-fade">
      <section className="py-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
          Your next set, booked in a minute.
        </h1>
        <p className="mt-3 text-muted text-lg">Pick a look, choose a time, and we&rsquo;ll confirm on WhatsApp.</p>
      </section>

      <div className="flex gap-2 flex-wrap mb-3">
        <Chip active={tab === 'book'} onClick={() => setTab('book')}>
          Browse designs
        </Chip>
        <Chip active={tab === 'custom'} onClick={() => setTab('custom')}>
          Custom design
        </Chip>
      </div>
      <div className="flex gap-2 flex-wrap mb-5">
        {cats.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </Chip>
        ))}
      </div>

      {loading ? (
        <GridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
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
        {!list.length && <p className="text-muted">No designs in this category yet.</p>}
        </div>
      )}
    </div>
  );
}