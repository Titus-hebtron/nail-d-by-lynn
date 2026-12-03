import { useCallback, useEffect, useRef, useState } from 'react';
import { AppContext } from './AppContext.js';
import { api, setApiPin } from './api.js';
import { loadCust, saveCust } from './utils.js';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import CartButton from './components/CartButton.jsx';
import MobileBar from './components/MobileBar.jsx';
import { LightboxProvider } from './components/Lightbox.jsx';
import PageFrame from './components/PageFrame.jsx';
import CartDialog from './dialogs/CartDialog.jsx';
import BookDialog from './dialogs/BookDialog.jsx';
import { Toast } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Catalog from './pages/Catalog.jsx';
import Custom from './pages/Custom.jsx';
import Shop from './pages/Shop.jsx';
import Gallery from './pages/Gallery.jsx';
import PayDeposit from './pages/PayDeposit.jsx';
import BookingSummary from './pages/BookingSummary.jsx';
import Admin from './pages/Admin.jsx';

const EMPTY = { wa: '', pay: '', paytype: 'M-Pesa Till Number', siteurl: '', services: [], products: [], bookings: [], orders: [], blocked: [], blockedSlots: [], gallery: [], reviews: [] };

export default function App() {
  const SRef = useRef(EMPTY);
  const pinRef = useRef('');
  const pending = useRef(null);
  const toastTimer = useRef(null);
  const [, setVersion] = useState(0);
  const rerender = useCallback(() => setVersion((v) => v + 1), []);

  const [cart, setCart] = useState([]);
  const [tab, setTab] = useState('home');
  const [owner, setOwner] = useState(false);
  const [adminFilter, setAdminFilter] = useState('Pending');
  const [cat, setCat] = useState('All');
  const [pcat, setPcat] = useState('All');
  const [cust, setCustState] = useState(loadCust);
  const [cartOpen, setCartOpen] = useState(false);
  const [bookReq, setBookReq] = useState(null);
  const [payId, setPayId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('spa_theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const toast = useCallback((m) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2500);
  }, []);

  const setS = useCallback((s) => {
    SRef.current = s;
    rerender();
  }, [rerender]);

  const setCust = useCallback((c) => {
    setCustState(c);
    saveCust(c);
  }, []);

  const loadPublic = useCallback(async () => {
    try {
      SRef.current = await api('/api/public');
      setLoading(false);
      rerender();
      return true;
    } catch {
      setLoading(false);
      rerender();
      return false;
    }
  }, [rerender]);

  const save = useCallback(() => {
    if (!pinRef.current) return;
    clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      const snapshot = SRef.current;
      api('/api/admin/state', 'PUT', snapshot)
        .then((st) => {
          ['services', 'products'].forEach((k) =>
            st[k].forEach((n) => {
              const o = snapshot[k].find((x) => x.id === n.id);
              if (o && String(o.img || '').startsWith('data:')) o.img = n.img;
            })
          );
          SRef.current = st;
          rerender();
        })
        .catch((e) => toast(e.message));
    }, 400);
  }, [rerender, toast]);

  const login = useCallback(async (pin) => {
    pinRef.current = pin;
    setApiPin(pin);
    const st = await api('/api/admin/state');
    SRef.current = st;
    setOwner(true);
    rerender();
  }, [rerender]);

  const logout = useCallback(() => {
    pinRef.current = '';
    setApiPin('');
    setOwner(false);
    setTab('home');
    loadPublic();
  }, [loadPublic]);

  const refreshAdmin = useCallback(async () => {
    SRef.current = await api('/api/admin/state');
    rerender();
  }, [rerender]);

  useEffect(() => {
    loadPublic().then((ok) => {
      if (!ok) toast('Could not reach the server. Please try again.');
    });
  }, [loadPublic, toast]);

  useEffect(() => {
    const r = document.documentElement;
    if (theme === 'dark') r.classList.add('dark');
    else r.classList.remove('dark');
    localStorage.setItem('spa_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('review')) {
      setTab('about');
      setTimeout(() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' }), 350);
    }
    if (params.get('pay')) {
      setPayId(params.get('pay'));
      setTab('pay');
    }
    if (params.get('booking')) {
      setBookingId(params.get('booking'));
      setTab('summary');
    }
  }, []);

  const value = {
    S: SRef.current,
    setS,
    cart,
    setCart,
    tab,
    setTab,
    owner,
    adminFilter,
    setAdminFilter,
    cat,
    setCat,
    pcat,
    setPcat,
    cust,
    setCust,
    cartOpen,
    setCartOpen,
    book: setBookReq,
    payId,
    bookingId,
    loading,
    theme,
    toggleTheme,
    toast,
    save,
    login,
    logout,
    loadPublic,
    refreshAdmin,
    rerender,
  };

  const pages = { home: Home, about: About, book: Catalog, gallery: Gallery, custom: Custom, shop: Shop, pay: PayDeposit, summary: BookingSummary, admin: Admin };
  const Page = pages[tab] || Home;

  return (
    <AppContext.Provider value={value}>
      <LightboxProvider>
        <div className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-40 sm:pb-24">
          {tab === 'admin' ? <Page /> : <PageFrame><Page /></PageFrame>}
        </main>
        <Footer />
        <CartButton />
        <MobileBar />
        <CartDialog />
        <BookDialog id={bookReq} onClose={() => setBookReq(null)} />
        <Toast message={toastMsg} />
        </div>
      </LightboxProvider>
    </AppContext.Provider>
  );
}