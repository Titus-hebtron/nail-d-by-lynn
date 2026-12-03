import { useApp } from '../AppContext.js';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { useLightbox } from '../components/Lightbox.jsx';
import { api } from '../api.js';
import { SERVICE_PHOTOS } from '../utils.js';

export default function Gallery() {
  const { S, loading, owner, toast, refreshAdmin, loadPublic } = useApp();
  const open = useLightbox();

  const galleryItems = (S.gallery || []).map((g) => ({
    key: 'g' + g.id,
    id: g.id,
    src: g.img,
    t: g.title || 'Custom design',
    bm: !!g.bookmarked,
    deletable: true,
  }));
  const catalogItems = S.services
    .filter((s) => s.active)
    .map((s) => ({ key: 's' + s.id, src: s.img || SERVICE_PHOTOS[s.id], t: s.title, deletable: false }));
  const items = [...galleryItems, ...catalogItems];

  const remove = (id) => {
    if (!window.confirm('Delete this photo from the gallery? This cannot be undone.')) return;
    api('/api/admin/gallery/' + id, 'DELETE')
      .then(() => {
        toast('Photo deleted');
        owner ? refreshAdmin() : loadPublic();
      })
      .catch((e) => toast(e.message));
  };

  return (
    <div className="animate-fade">
      <section className="py-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">Gallery</h1>
        <p className="mt-3 text-muted text-lg">
          Signature sets from the studio and custom designs shared by our clients.
        </p>
      </section>

      {loading ? (
        <GridSkeleton count={6} />
      ) : items.length ? (
        <div className="columns-2 sm:columns-3 gap-4 [&>*]:mb-4">
          {items.map((it) => (
            <figure
              key={it.key}
              className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <img
                src={it.src}
                alt={it.t}
                loading="lazy"
                onClick={() => open(it.src, it.t)}
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105 cursor-zoom-in"
              />
              <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 select-none">
                <span className="font-script text-white/80 text-2xl drop-shadow-md">Nail'd</span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-white/80 drop-shadow">by lynn</span>
              </span>
              <figcaption className="absolute inset-x-0 bottom-0 p-2 text-xs text-white bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                {it.t}
              </figcaption>
              {it.bm ? (
                <span className="absolute top-2 left-2 rounded-full bg-gold text-[#261c1a] text-[10px] font-bold px-2 py-0.5">
                  ★ Featured
                </span>
              ) : null}
              {owner && it.deletable ? (
                <button
                  onClick={() => remove(it.id)}
                  className="absolute top-2 right-2 rounded-lg bg-black/55 text-white text-xs font-semibold px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent"
                >
                  Delete
                </button>
              ) : null}
            </figure>
          ))}
        </div>
      ) : (
        <p className="text-muted">No photos yet.</p>
      )}
    </div>
  );
}