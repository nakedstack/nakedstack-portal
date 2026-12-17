import { useEffect, useRef, type CSSProperties } from "react";

const STATEMENT = "Ogni argomento ha un nucleo. nakedstack lo trova.";

/** Momento della pagina: la frase si accende parola per parola mentre scorre. */
export function StatementMoment() {
  const sectionRef = useRef<HTMLElement>(null);
  const words = STATEMENT.split(" ");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.style.setProperty("--hl", "1");
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const start = viewport * 0.85;
      const end = viewport * 0.15;
      const total = rect.height + (start - end);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
      section.style.setProperty("--hl", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="lp-section section lp-statement"
      id="momento"
      aria-labelledby="lp-statement-h"
    >
      <div className="lp-wrap wrap">
        <div className="lp-statement__grid">
          <div className="lp-statement__copy">
            <h2
              id="lp-statement-h"
              className="lp-statement__title"
              style={{ "--n": words.length } as CSSProperties}
            >
              {words.map((word, index) => (
                <span
                  key={index}
                  className="lp-hw"
                  style={{ "--i": index } as CSSProperties}
                >
                  {word}
                  {index < words.length - 1 ? " " : ""}
                </span>
              ))}
            </h2>
            <p className="lp-statement__lead">
              nakedstack separa ciò che serve da ciò che distrae: pagine, chat e
              mappe lavorano insieme sullo stesso argomento.
            </p>
          </div>
          <div className="lp-statement__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect
                x="2"
                y="2.5"
                width="20"
                height="5.5"
                rx="2.75"
                fill="var(--lp-accent)"
                opacity="0.28"
              />
              <rect
                x="2"
                y="9.25"
                width="14"
                height="5.5"
                rx="2.75"
                fill="var(--lp-accent)"
                opacity="0.58"
              />
              <rect
                x="2"
                y="16"
                width="8"
                height="5.5"
                rx="2.75"
                fill="var(--lp-accent)"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
