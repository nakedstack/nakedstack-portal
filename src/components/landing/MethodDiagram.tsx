const LAYERS = ['Superficie', 'Astrazione', 'Rumore', 'Complessità'];

/** Diagramma del metodo: quattro strati rimossi fino al nucleo. */
export function MethodDiagram() {
  return (
    <div className="lp-diagram" role="img" aria-label="Quattro strati rimossi fino al nucleo">
      <div className="lp-diagram__stack">
        <span className="lp-diagram__line" aria-hidden="true" />
        <span className="lp-diagram__pulse" aria-hidden="true" />
        {LAYERS.map((layer) => (
          <div key={layer} className="lp-diagram__layer">
            {layer}
          </div>
        ))}
        <div className="lp-diagram__layer lp-diagram__layer--core">Nucleo</div>
      </div>
      <div className="lp-diagram__caption">
        <span>Quattro strati rimossi</span>
        <strong>Un nucleo che resta</strong>
      </div>
    </div>
  );
}
