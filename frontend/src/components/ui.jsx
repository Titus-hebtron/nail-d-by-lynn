import { useEffect, useRef, useState } from 'react';
import { COLORS } from '../utils.js';
import { useLightbox } from './Lightbox.jsx';

export function btn(variant = 'primary', className = '') {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 disabled:cursor-not-allowed active:scale-[.98] select-none';
  const variants = {
    primary: 'bg-accent text-accent-ink shadow-sm hover:brightness-105 hover:shadow-md',
    alt: 'bg-transparent text-ink border border-line hover:bg-surface',
    wa: 'bg-[#25d366] text-[#0b2b17] shadow-sm hover:brightness-105',
    ghost: 'bg-transparent text-muted hover:text-ink',
  };
  return `${base} ${variants[variant] || variants.primary} ${className}`;
}

export function Button({ variant, className = '', ...props }) {
  return <button className={btn(variant, className)} {...props} />;
}

export function Card({ className = '', children }) {
  return <div className={`bg-surface border border-line rounded-2xl overflow-hidden ${className}`}>{children}</div>;
}

export function Chip({ active, className = '', ...props }) {
  return (
    <button
      className={`rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
        active ? 'bg-ink text-bg border-ink' : 'bg-surface text-ink border-line hover:border-accent'
      } ${className}`}
      {...props}
    />
  );
}

export function Badge({ tone = 'default', children }) {
  const tones = {
    default: 'bg-soft text-ink',
    gold: 'bg-gold text-[#261c1a] font-bold',
    ok: 'bg-ok/15 text-ok',
    pending: 'bg-gold/20 text-gold',
    confirmed: 'bg-ok/15 text-ok',
    completed: 'bg-accent/15 text-accent',
    cancelled: 'bg-line text-muted',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone] || tones.default}`}>
      {children}
    </span>
  );
}

export function Field({ label, className = '', children }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const fieldCls =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 transition';

export function Input({ className = '', ...props }) {
  return <input className={`${fieldCls} ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${fieldCls} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`${fieldCls} ${className}`} {...props} />;
}

export function Dialog({ open, onClose, children, className = '' }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-[#14081c]/60 backdrop-blur-sm animate-fade" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full sm:w-[min(540px,94vw)] max-h-[90vh] overflow-y-auto rounded-3xl bg-bg text-ink border border-line shadow-2xl p-6 animate-pop ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed left-1/2 -translate-x-1/2 bottom-24 z-[60] rounded-xl bg-ink text-bg px-4 py-2.5 text-sm font-medium shadow-lg animate-fade">
      {message}
    </div>
  );
}

function Nail({ c, t }) {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true" style={{ background: `${c}33` }}>
      <g fill={c} stroke="#2b1b3a" strokeOpacity=".25">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={14 + i * 24} y={22 + (i % 2 ? 4 : 0)} width="20" height={38 - (i % 2 ? 4 : 0)} rx="10" />
        ))}
      </g>
      <text x="60" y="80" textAnchor="middle" fontSize="9" fill="#2b1b3a" opacity=".6">
        {t}
      </text>
    </svg>
  );
}

export function Pic({ x, t, className = '', zoom = false }) {
  const open = useLightbox();
  const want = x?.img || '';
  const [src, setSrc] = useState(want);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    setSrc(want);
    setLoaded(false);
  }, [want]);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
  }, [src]);
  if (!src)
    return (
      <div className={className}>
        <Nail c={COLORS[x?.c || 0]} t={t} />
      </div>
    );
  return (
    <img
      ref={ref}
      src={src}
      alt={t}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setSrc('')}
      onClick={zoom ? () => open(src, t) : undefined}
      className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${zoom ? 'cursor-zoom-in' : ''}`}
    />
  );
}

export function StatCard({ label, value, tone = 'default' }) {
  const tones = {
    default: 'text-ink',
    gold: 'text-gold',
    ok: 'text-ok',
    accent: 'text-accent',
  };
  return (
    <div className="bg-surface border border-line rounded-2xl p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label}</div>
      <div className={`mt-1 text-2xl font-bold font-display ${tones[tone]}`}>{value}</div>
    </div>
  );
}

export function SectionHeading({ children, className = '' }) {
  return <h2 className={`font-display text-2xl font-bold ${className}`}>{children}</h2>;
}

export function Collapse({ title, count, children }) {
  return (
    <details className="group border border-line rounded-2xl">
      <summary className="cursor-pointer list-none flex items-center justify-between gap-2 p-4 select-none">
        <span className="font-display text-xl font-bold">
          {title}
          {count != null ? <span className="ml-2 text-sm font-sans font-normal text-muted">({count})</span> : null}
        </span>
        <span className="text-muted transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}