import { useState } from 'react';
import { useApp } from '../AppContext.js';
import { Badge, Button, Card, Chip, Pic } from '../components/ui.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { KES, PRODUCT_PHOTOS } from '../utils.js';
import AddToCartDialog from '../dialogs/AddToCartDialog.jsx';

export default function Shop() {
  const { S, pcat, setPcat, loading } = useApp();
  const [addId, setAddId] = useState(null);
  const cats = ['All', 'Nails', 'Lashes'];
  const list = S.products.filter((p) => pcat === 'All' || p.cat === pcat);

  return (
    <div className="animate-fade">
      <section className="py-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">Take the salon home.</h1>
        <p className="mt-3 text-muted text-lg">Press-ons, cuticle care and lash essentials.</p>
      </section>

      <div className="flex gap-2 flex-wrap mb-5">
        {cats.map((c) => (
          <Chip key={c} active={pcat === c} onClick={() => setPcat(c)}>
            {c}
          </Chip>
        ))}
      </div>

      {loading ? (
        <GridSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((p) => (
          <Card key={p.id} className="group transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-soft relative">
              <Pic x={{ ...p, img: p.img || PRODUCT_PHOTOS[p.id] }} t={p.name} zoom className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
              {p.sale ? (
                <div className="absolute top-2 left-2">
                  <Badge tone="gold">Sale</Badge>
                </div>
              ) : null}
            </div>
            <div className="p-4 flex flex-col gap-1 flex-1">
              <h3 className="font-display text-lg font-semibold">{p.name}</h3>
              <div className="font-bold">
                {KES(p.sale || p.price)}
                {p.sale ? <span className="was text-muted line-through font-normal ml-2 text-sm">{KES(p.price)}</span> : null}
              </div>
              <div className="text-sm text-muted">{p.stock > 0 ? 'In stock' : 'Out of stock'}</div>
              <Button className="mt-3" disabled={p.stock <= 0} onClick={() => setAddId(p.id)}>
                Add to cart
              </Button>
            </div>
          </Card>
        ))}
        {!list.length && <p className="text-muted">No products in this category yet.</p>}
        </div>
      )}

      <AddToCartDialog id={addId} onClose={() => setAddId(null)} />
    </div>
  );
}