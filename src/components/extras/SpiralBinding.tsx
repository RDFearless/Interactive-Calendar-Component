interface SpiralBindingProps {
  count?: number;
  transparent?: boolean; // when true, renders as a frosted overlay on the hero image
}

export default function SpiralBinding({ count = 16, transparent = false }: SpiralBindingProps) {
  return (
    <div
      className="flex items-center justify-evenly px-5 py-1.5"
      style={{
        background: transparent
          ? "rgba(0,0,0,0.18)"   // dark frosted strip so rings stay visible on any photo
          : "var(--bg-card)",
      }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-full flex-shrink-0"
          style={{
            width: 12,
            height: 12,
            border: "2.5px solid",
            borderColor: transparent ? "rgba(255,255,255,0.75)" : "var(--ring-color, #b8bec7)",
            boxShadow: transparent
              ? "0 1px 3px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.15)"
              : "inset 0 1px 2px rgba(0,0,0,0.15), 0 1px 1px rgba(255,255,255,0.6)",
          }}
        />
      ))}
    </div>
  );
}
