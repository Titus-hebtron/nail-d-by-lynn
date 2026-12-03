function Corner({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-4 w-4 rounded-[3px] border-gold/70 ${className}`}
    />
  );
}

export default function PageFrame({ children, className = '' }) {
  return (
    <div className={`relative rounded-2xl border border-dashed border-line p-5 sm:p-8 ${className}`}>
      <Corner className="left-2 top-2 border-l border-t" />
      <Corner className="right-2 top-2 border-r border-t" />
      <Corner className="left-2 bottom-2 border-l border-b" />
      <Corner className="right-2 bottom-2 border-r border-b" />
      {children}
    </div>
  );
}