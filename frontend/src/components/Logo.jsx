export default function Logo({ className = '', scriptClass = 'text-3xl sm:text-4xl', sub = true }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span className={`font-script text-accent ${scriptClass}`}>Nail'd</span>
      {sub ? (
        <span className="mt-0.5 flex items-center gap-1.5 text-muted">
          <span className="h-px w-4 bg-line" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.35em]">by lynn</span>
          <span className="h-px w-4 bg-line" />
        </span>
      ) : null}
    </span>
  );
}