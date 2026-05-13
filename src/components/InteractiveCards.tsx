import { useRef, useCallback, type ReactNode, type CSSProperties } from "react";

/**
 * Interactive glow card — follows mouse cursor with a teal glow spotlight.
 * Wrap any card content with this for a premium hover effect.
 */
export function GlowCard({
  children,
  className = "",
  glowColor = "rgba(20, 184, 166, 0.15)",
  glowSize = 250,
}: {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  glowSize?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cardRef.current.style.setProperty("--glow-x", `${x}px`);
      cardRef.current.style.setProperty("--glow-y", `${y}px`);
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--glow-x", `-999px`);
    cardRef.current.style.setProperty("--glow-y", `-999px`);
  }, []);

  const style: CSSProperties = {
    "--glow-color": glowColor,
    "--glow-size": `${glowSize}px`,
    "--glow-x": "-999px",
    "--glow-y": "-999px",
  } as CSSProperties;

  return (
    <div
      ref={cardRef}
      className={`glow-card-wrapper ${className}`}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}

/**
 * Animated gradient border card — shimmering border on hover
 */
export function ShimmerCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`shimmer-border-card ${className}`}>
      <div className="shimmer-border-inner">{children}</div>
    </div>
  );
}

/**
 * Staggered animation wrapper — each child animates in with a delay
 */
export function StaggeredList({
  children,
  className = "",
  delay = 80,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={className}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div
              key={i}
              className="animate-fadeIn"
              style={{ animationDelay: `${i * delay}ms`, animationFillMode: "both" }}
            >
              {child}
            </div>
          ))
        : children}
    </div>
  );
}

/**
 * Animated counter bar — fills from 0 to target width with a color gradient
 */
export function AnimatedBar({
  value,
  max = 100,
  color = "from-teal-500 to-cyan-400",
  height = "h-2.5",
  className = "",
  label,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: string;
  className?: string;
  label?: string;
}) {
  const pct = Math.min(100, (value / max) * 100);

  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-semibold text-foreground">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`${height} bg-secondary/60 rounded-full overflow-hidden`}>
        <div
          className={`${height} bg-gradient-to-r ${color} rounded-full transition-all duration-1000 ease-out animated-bar`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
