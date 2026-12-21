export const Logo = () => (
  <span className="flex items-baseline gap-2">
    <svg viewBox="0 14 300 62" role="img" aria-label="Codelabs" className="h-6 w-auto self-center">
      <text x="0" y="64" fontSize="64" fontWeight="600" letterSpacing="-3" className="fill-fd-foreground font-display">
        <tspan className="fill-brand-text">co</tspan>delabs<tspan className="fill-brand-text">.</tspan>
      </text>
    </svg>
    <span className="text-sm font-medium text-fd-muted-foreground">developers</span>
  </span>
);
