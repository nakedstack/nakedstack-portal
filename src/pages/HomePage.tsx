import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ShaderBackground from '@/components/ShaderBackground';
import { ArrowRight, Brain, MagnifyingGlass, TreeStructure } from '@phosphor-icons/react';

const PILLARS = [
  {
    title: 'Scrostare',
    desc: 'Via il rumore: niente marketing, niente mode passeggere. Solo fatti e meccanismi reali.',
  },
  {
    title: 'Sezionare',
    desc: 'Ogni argomento viene smontato pezzo per pezzo, dal layer piu esterno fino al nucleo.',
  },
  {
    title: 'Capire',
    desc: 'Una volta rimosso il superfluo, cio che resta e chiaro, solido e non si dimentica piu.',
  },
];

const FEATURES = [
  {
    icon: <MagnifyingGlass size={22} weight="duotone" />,
    title: 'Chiedi e approfondisci',
    desc: 'Una domanda, una spiegazione chiara e strutturata. Poi chat e approfondimenti mirati su ogni concetto.',
  },
  {
    icon: <TreeStructure size={22} weight="duotone" />,
    title: 'Mappe concettuali',
    desc: 'Ogni argomento diventa una mappa di nodi e relazioni, esplorabile e modificabile.',
  },
  {
    icon: <Brain size={22} weight="duotone" />,
    title: 'Memoria che cresce',
    desc: 'Tutto cio che leggi, scrivi o chiedi viene indicizzato: l\'AI lo ricorda e lo usa nelle risposte successive.',
  },
];

export default function HomePage() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('animate-in'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.pillar-card, .feature-card, .section').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing">
      <section className="hero">
        <ShaderBackground />
        <div className="hero__content">
          <span className="hero__badge">Piattaforma di conoscenza</span>
          <h1>nakedstack</h1>
          <p className="hero__subtitle">
            Rimuoviamo ogni strato esterno fino ad arrivare al cuore delle cose.
          </p>
          <p className="hero__lead">
            Tecnologia, architettura, infrastruttura: dietro ogni argomento c&apos;e un nucleo
            essenziale. <strong>nakedstack</strong> scrosta via complessita inutile, astrazioni opache
            e strati superflui per mostrarti cio che conta davvero.
          </p>
          <div className="hero__actions">
            <Link to="/pages" className="hero__cta">
              Inizia a esplorare
              <ArrowRight size={18} weight="bold" />
            </Link>
            <Link to="/design-system" className="hero__cta hero__cta--ghost">
              Design system
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Il Metodo</h2>
        <div className="pillars-grid">
          {PILLARS.map((p, i) => (
            <div key={p.title} className={`pillar-card animate-in${i > 0 ? ` animate-delay-${Math.min(i, 4)}` : ''}`}>
              <div className="pillar-card__number">0{i + 1}</div>
              <h3 className="pillar-card__title">{p.title}</h3>
              <p className="pillar-card__desc">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Cosa puoi fare</h2>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`feature-card animate-in${i > 0 ? ` animate-delay-${Math.min(i, 4)}` : ''}`}>
              <div className="feature-card__icon">{f.icon}</div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-cta-section">
        <div className="home-cta">
          <span className="home-cta__badge">AI-Powered</span>
          <h2 className="home-cta__title">
            Pronto a esplorare <em>qualsiasi</em> argomento?
          </h2>
          <p className="home-cta__desc">
            Fai una domanda. L&apos;AI ti risponde con spiegazioni chiare, mappe concettuali
            e un percorso di approfondimento su misura. Nessuna complessita inutile: solo il nucleo di cio che ti serve.
          </p>
          <Link to="/pages" className="home-cta__btn">
            <MagnifyingGlass size={20} weight="duotone" />
            Vai alle Pagine
          </Link>
        </div>
      </section>
    </div>
  );
}
