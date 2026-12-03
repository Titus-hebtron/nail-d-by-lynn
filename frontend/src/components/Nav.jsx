import { useApp } from '../AppContext.js';
import { Chip } from './ui.jsx';
import Logo from './Logo.jsx';

const T = [
  ['home', 'Home'],
  ['about', 'About us'],
  ['book', 'Catalog'],
  ['gallery', 'Gallery'],
  ['shop', 'Shop'],
];

export default function Nav() {
  const { tab, setTab, theme, toggleTheme } = useApp();
  const go = (k) => {
    setTab(k);
    window.scrollTo({ top: 0 });
  };
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-3">
        <button onClick={() => go('home')} className="mr-auto" aria-label="Nail'd by lynn — home">
          <Logo scriptClass="text-2xl sm:text-3xl" />
        </button>
        <nav className="hidden sm:flex gap-1.5">
          {T.map(([k, l]) => (
            <Chip key={k} active={tab === k || (k === 'book' && tab === 'custom')} onClick={() => go(k)}>
              {l}
            </Chip>
          ))}
        </nav>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="rounded-full border border-line bg-surface w-10 h-10 grid place-items-center text-lg hover:border-accent transition-colors"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
      <nav className="sm:hidden flex gap-1.5 px-4 pb-2 overflow-x-auto">
        {T.map(([k, l]) => (
          <Chip key={k} active={tab === k || (k === 'book' && tab === 'custom')} onClick={() => go(k)}>
            {l}
          </Chip>
        ))}
      </nav>
    </header>
  );
}