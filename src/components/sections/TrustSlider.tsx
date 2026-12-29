const items = [
  ["Fast delivery", "48hr initial interactive demos"],
  ["Premium quality", "Pixel-perfect architectural craft"],
  ["5-star rated", "50+ bespoke client deliveries"],
];

/** A slow ribbon of studio promises. Pauses on hover; copies are hidden from assistive tech. */
export function TrustSlider() {
  return (
    <section aria-label="Studio promises" className="tone-plum group overflow-hidden bg-background py-4 shadow-[inset_0_6px_12px_-4px_rgba(43,32,41,0.5),inset_0_-3px_5px_-2px_rgba(239,207,193,0.3)] md:py-5">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
            {items.map(([title, detail]) => (
              <li key={title} className="flex items-center whitespace-nowrap text-[15px] md:text-base">
                <span className="font-semibold text-ink">{title}</span>
                <span className="ml-2.5 text-ink-soft">{detail}</span>
                <span className="mx-8 h-2.5 w-2.5 rounded-full bg-dusty shadow-[inset_-1px_-2px_2px_rgba(60,47,58,0.35)] md:mx-12" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
