import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { List, X } from "@phosphor-icons/react";
import { Arrow } from "./Arrow";

const LINKS = [
  { href: "#prodotto", label: "Spazio" },
  { href: "#funzioni", label: "Funzioni" },
  { href: "#metodo", label: "Metodo" },
  { href: "#domande", label: "Domande" },
];

/** Barra di navigazione fissa della landing, con foglio a schermo intero su mobile. */
export function LandingNav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const sections = LINKS.map((link) =>
      document.querySelector(link.href),
    ).filter((section): section is Element => Boolean(section));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="lp-nav nav">
        <div className="lp-wrap wrap lp-nav__bar">
          <a className="lp-skip" href="#lp-main">
            Salta al contenuto
          </a>
          <Link to="/" className="lp-logo" onClick={() => setOpen(false)}>
            <span className="lp-mark" aria-hidden="true" />
            nakedstack
          </Link>
          <nav className="lp-nav__links" aria-label="Principale">
            {LINKS.map((link) => (
              <a
                key={link.href}
                className={`lp-nav__link${current === link.href ? " is-current" : ""}`}
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="lp-nav__actions">
            <Link to="/pages" className="lp-btn lp-btn--primary">
              Apri le pagine
              <Arrow />
            </Link>
          </div>
          <button
            className="lp-nav__toggle"
            type="button"
            aria-expanded={open}
            aria-label={open ? "Chiudi menu" : "Apri menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X size={18} weight="bold" />
            ) : (
              <List size={18} weight="bold" />
            )}
          </button>
        </div>
      </header>

      {open && (
        <div className="lp-sheet" onClick={() => setOpen(false)}>
          {LINKS.map((link) => (
            <a key={link.href} className="lp-sheet__link" href={link.href}>
              {link.label}
            </a>
          ))}
          <div className="lp-sheet__actions">
            <Link to="/pages" className="lp-btn lp-btn--primary lp-btn--wide">
              Apri le pagine
              <Arrow />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
