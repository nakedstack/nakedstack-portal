import { Fragment, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "@/components/landing/Arrow";
import { LandingNav } from "@/components/landing/LandingNav";
import { AppFrame, HeroWindow } from "@/components/landing/AppWindow";
import {
  ChatPanel,
  EditorPanel,
  MapPanel,
  MemoryPanel,
} from "@/components/landing/FeaturePanels";
import { MethodDiagram } from "@/components/landing/MethodDiagram";
import { StatementMoment } from "@/components/landing/StatementMoment";
import { LandingFooter } from "@/components/landing/LandingFooter";

const HERO_WORDS = "Base di conoscenza con AI per sviluppatori".split(" ");

const FEATURES = [
  {
    title: "Fai domande con fonti",
    desc: "Una domanda, una risposta strutturata e le fonti nella pagina. Poi continui in chat sui singoli concetti.",
    panel: <ChatPanel />,
  },
  {
    title: "Disegna mappe concettuali",
    desc: "Ogni argomento diventa una mappa di nodi e relazioni. Sposti, rinomini e colleghi i concetti.",
    panel: <MapPanel />,
  },
  {
    title: "Ricorda ciò che scrivi",
    desc: "Ogni pagina, blocco e domanda viene indicizzato. L'AI lo usa nelle risposte successive.",
    panel: <MemoryPanel />,
  },
  {
    title: "Scrivi pagine a blocchi",
    desc: "Testo, intestazioni, liste, citazioni, callout, codice e immagini. Ogni blocco si riordina o cambia tipo.",
    panel: <EditorPanel />,
  },
];

const STEPS = [
  {
    title: "Rumore rimosso",
    desc: "Via il rumore: niente marketing, niente mode passeggere. Solo fatti e meccanismi reali.",
  },
  {
    title: "Argomento sezionato",
    desc: "Ogni argomento viene smontato pezzo per pezzo, dal layer più esterno fino al nucleo.",
  },
  {
    title: "Nucleo chiaro",
    desc: "Una volta rimosso il superfluo, ciò che resta è chiaro, solido e non si dimentica più.",
  },
];

const FAQ = [
  {
    q: "Che cosa posso scrivere nell'editor?",
    a: "Testo, intestazioni, liste, citazioni, callout, codice e immagini. Ogni blocco si riordina o cambia tipo.",
  },
  {
    q: "Come funzionano le mappe concettuali?",
    a: "Ogni argomento diventa una mappa di nodi e relazioni. Sposti, rinomini e colleghi i concetti.",
  },
  {
    q: "L'AI usa quello che scrivo?",
    a: "Sì. Ogni pagina, blocco e domanda viene indicizzato e usato nelle risposte successive.",
  },
  {
    q: "Cosa succede se cancello una pagina?",
    a: "Finisce nel cestino: puoi ripristinarla o eliminarla per sempre.",
  },
  {
    q: "Devo installare qualcosa?",
    a: "No: nakedstack gira nel browser. Apri una pagina, scrivi e chiedi.",
  },
];

export default function HomePage() {
  return (
    <div className="lp">
      <LandingNav />

      <main id="lp-main">
        <section
          className="lp-hero hero"
          data-enter
          aria-labelledby="lp-hero-h"
        >
          <div className="lp-wrap wrap lp-hero__grid">
            <div className="lp-hero__copy">
              <p className="lp-hero__notice">
                <strong>3 strumenti</strong> in un unico spazio
              </p>
              <h1 id="lp-hero-h">
                {HERO_WORDS.map((word, index) => (
                  <Fragment key={word}>
                    <span
                      className="lp-word"
                      style={{ "--i": index } as CSSProperties}
                    >
                      <span className="lp-word__in">{word}</span>
                    </span>
                    {index < HERO_WORDS.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </h1>
              <p className="lp-lead">
                Scrivi pagine a blocchi, fai domande all&apos;AI e trasformi
                ogni argomento in una mappa concettuale. Tutto ciò che leggi e
                scrivi resta indicizzato per le risposte successive.
              </p>
              <div className="lp-btn-row">
                <Link to="/pages" className="lp-btn lp-btn--primary">
                  Apri le pagine
                  <Arrow />
                </Link>
                <a href="#metodo" className="lp-btn lp-btn--secondary">
                  Vedi il metodo
                </a>
              </div>
              <dl className="lp-hero__facts">
                <div>
                  <dt>Editor</dt>
                  <dd>Blocchi e codice</dd>
                </div>
                <div>
                  <dt>AI</dt>
                  <dd>Chat con fonti</dd>
                </div>
                <div>
                  <dt>Mappa</dt>
                  <dd>Nodi e relazioni</dd>
                </div>
              </dl>
            </div>
            <div className="lp-hero__visual">
              <HeroWindow />
            </div>
          </div>
        </section>

        <section
          className="lp-section section"
          id="prodotto"
          aria-labelledby="lp-prodotto-h"
        >
          <div className="lp-wrap wrap">
            <div className="lp-head">
              <h2 id="lp-prodotto-h">
                Spazio di lavoro.{" "}
                <span className="lp-muted">
                  Pagine, chat e mappa nella stessa finestra.
                </span>
              </h2>
            </div>
            <div className="lp-appframe">
              <AppFrame />
            </div>
          </div>
        </section>

        <section
          className="lp-section section"
          id="funzioni"
          aria-labelledby="lp-funzioni-h"
        >
          <div className="lp-wrap wrap">
            <div className="lp-head">
              <h2 id="lp-funzioni-h">
                Funzioni.{" "}
                <span className="lp-muted">
                  Quattro modi per capire un argomento.
                </span>
              </h2>
            </div>
            <div className="lp-cards">
              {FEATURES.map((feature) => (
                <article key={feature.title} className="lp-card card">
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                  {feature.panel}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="lp-section section"
          id="metodo"
          aria-labelledby="lp-metodo-h"
        >
          <div className="lp-wrap wrap lp-split">
            <div className="lp-split__copy">
              <h2 id="lp-metodo-h">Metodo di nakedstack</h2>
              <p className="lp-lead">
                Tre passaggi, sempre gli stessi: togliere il rumore, smontare
                l&apos;argomento, tenere il nucleo.
              </p>
              <ol className="lp-steps">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="lp-step">
                    <span className="lp-step__num">0{index + 1}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lp-split__visual">
              <MethodDiagram />
            </div>
          </div>
        </section>

        <StatementMoment />

        <section
          className="lp-section section"
          id="domande"
          aria-labelledby="lp-domande-h"
        >
          <div className="lp-wrap wrap">
            <div className="lp-head">
              <h2 id="lp-domande-h">Domande su nakedstack</h2>
            </div>
            <div className="lp-faq">
              {FAQ.map((item) => (
                <div key={item.q} className="lp-faq__item">
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
