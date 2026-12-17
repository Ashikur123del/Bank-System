/** Banknote-style engraved line pattern: the one signature visual in the product. */
export function Guilloche({ className = '', id = 'g' }: { className?: string; id?: string }) {
  const rings = Array.from({ length: 18 }, (_, i) => 24 + i * 15);
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs><clipPath id={id}><rect width="400" height="400" /></clipPath></defs>
      <g clipPath={`url(#${id})`} stroke="currentColor" strokeWidth="1">
        {rings.map((r) => <ellipse key={`a${r}`} cx="300" cy="120" rx={r * 1.25} ry={r} />)}
        {rings.slice(0, 12).map((r) => <ellipse key={`b${r}`} cx="120" cy="320" rx={r} ry={r * 1.25} transform="rotate(-20 120 320)" />)}
      </g>
    </svg>
  );
}
