/**
 * Home-made text splitter (no paid plugin), rendered on the server.
 *
 * mode="lines": `text` is split on "\n"; each line sits in an overflow-hidden mask
 *               (.reveal-line) so it can slide up from behind it.
 * mode="words": every word becomes a span (.split-word) that GSAP can animate.
 *
 * Accessibility: screen readers get the full sentence once (sr-only),
 * the split spans are hidden from them (aria-hidden).
 */
type Props = {
  text: string;
  mode: "lines" | "words";
  className?: string;
  /** lines mode: let lines sit side by side when they fit (they wrap naturally). */
  inlineLines?: boolean;
  /** lines mode: indexes of lines drawn in the accent color. */
  accentLines?: number[];
};

export function SplitText({ text, mode, className = "", inlineLines = false, accentLines = [] }: Props) {
  const plain = text.replace(/\n/g, " ");

  if (mode === "lines") {
    return (
      <span className={className}>
        <span className="sr-only">{plain}</span>
        <span aria-hidden="true">
          {text.split("\n").map((line, i) => (
            <span
              key={i}
              // pt/-mt, pb/-mb: room for accents (É) and descenders inside the mask without changing the layout
              className={`reveal-line overflow-hidden -mt-[0.22em] pt-[0.22em] pb-[0.06em] -mb-[0.06em] align-bottom ${inlineLines ? "block md:inline-block md:me-[0.22em]" : "block"}`}
            >
              <span style={{ "--i": i } as React.CSSProperties} className={accentLines.includes(i) ? "text-accent" : undefined}>
                {line}
              </span>
              {/* Trailing space: not drawn (end of the line), but keeps "to production" apart in the page text */}
              {" "}
            </span>
          ))}
        </span>
      </span>
    );
  }

  return (
    <span className={className}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {plain.split(" ").map((word, i) => (
          <span key={i} className="split-word inline-block">
            {word}
            {" "}
          </span>
        ))}
      </span>
    </span>
  );
}
