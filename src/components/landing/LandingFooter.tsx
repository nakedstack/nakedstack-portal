import { Link } from "react-router-dom";
import { Arrow } from "./Arrow";

/** Chiusura e footer della landing: azione principale, colonne e riga legale. */
export function LandingFooter() {
  return (
    <footer
      className="lp-footer closing"
      id="contatto"
      aria-labelledby="lp-close-h"
    >
      <div className="lp-wrap wrap">
        <div className="lp-close">
          <div className="lp-head">
            <h2 id="lp-close-h">Scegli un argomento. Noi togliamo il resto.</h2>
            <p>
              Apri la prima pagina: pagine, chat e mappa sono nello stesso
              spazio.
            </p>
          </div>
          <Link
            to="/pages"
            className="lp-btn lp-btn--primary lp-btn--xl lp-btn--wide"
          >
            Apri le pagine
            <Arrow />
          </Link>
        </div>

        <div className="lp-footer__links">
          <div className="lp-footer__grid">
            <div className="lp-footer__brand">
              <Link to="/" className="lp-logo">
                <span className="lp-mark" aria-hidden="true" />
                nakedstack
              </Link>
              <p>
                Base di conoscenza con AI per sviluppatori: pagine a blocchi,
                chat con fonti e mappe concettuali.
              </p>
            </div>
            <div className="lp-footer__col">
              <h3>Prodotto</h3>
              <ul>
                <li>
                  <a href="#prodotto">Spazio di lavoro</a>
                </li>
                <li>
                  <a href="#funzioni">Funzioni</a>
                </li>
                <li>
                  <a href="#metodo">Metodo</a>
                </li>
              </ul>
            </div>
            <div className="lp-footer__col">
              <h3>Risorse</h3>
              <ul>
                <li>
                  <a href="#domande">Domande</a>
                </li>
                <li>
                  <Link to="/trash">Cestino</Link>
                </li>
              </ul>
            </div>
            <div className="lp-footer__col">
              <h3>Azioni</h3>
              <ul>
                <li>
                  <Link to="/pages">Apri le pagine</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="lp-footer__legal">
            <span>© 2026 nakedstack</span>
            <span>
              Fatto per chi studia tecnologia, architettura e infrastruttura.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
