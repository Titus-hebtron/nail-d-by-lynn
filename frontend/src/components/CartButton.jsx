import { useApp } from '../AppContext.js';

export default function CartButton() {
  const { cart, tab, setCartOpen } = useApp();
  const n = cart.reduce((a, c) => a + c.q, 0);
  if (!n || tab === 'admin') return null;
  return (
    <button
      onClick={() => setCartOpen(true)}
      className="fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-accent text-accent-ink px-5 py-3 font-bold shadow-xl hover:brightness-105 transition-all active:scale-95"
    >
      Cart · {n} item{n > 1 ? 's' : ''}
    </button>
  );
}