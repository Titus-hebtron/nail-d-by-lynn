import { useApp } from '../AppContext.js';
import Logo from './Logo.jsx';

export default function Footer() {
  const { setTab } = useApp();
  return (
    <footer className="border-t border-line">
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col items-center gap-4 text-center">
        <Logo scriptClass="text-4xl" />
        <div className="w-full flex justify-between gap-4 text-sm text-muted flex-wrap">
          <span>&copy; Nail'd by lynn</span>
          <div className="flex gap-4">
            <button
              onClick={() => {
                setTab('gallery');
                window.scrollTo({ top: 0 });
              }}
              className="underline hover:text-ink transition-colors"
            >
              Gallery
            </button>
            <button
              onClick={() => {
                setTab('admin');
                window.scrollTo({ top: 0 });
              }}
              className="underline hover:text-ink transition-colors"
            >
              Owner login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}