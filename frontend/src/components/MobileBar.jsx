import { useApp } from '../AppContext.js';
import { btn } from './ui.jsx';
import { wa } from '../utils.js';

export default function MobileBar() {
  const { tab, setTab, S } = useApp();
  if (tab === 'admin') return null;
  return (
    <div className="sm:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur-md px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setTab('book');
            window.scrollTo({ top: 0 });
          }}
          className={btn('primary')}
        >
          Book a Look
        </button>
        <a
          href={wa(S.wa, "Hi Nail'd by lynn! I'd like to book an appointment.")}
          target="_blank"
          rel="noopener"
          className={btn('wa')}
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}