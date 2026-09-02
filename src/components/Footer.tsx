export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6">
          <div>
            <h3 className="label-mono mb-2">Disclaimer</h3>
            <p className="text-xs text-fg-muted leading-relaxed">
              Le informazioni fornite da My News sono a scopo esclusivamente informativo e non costituiscono
              consulenza finanziaria, raccomandazione di investimento o sollecitazione all&apos;acquisto o vendita
              di strumenti finanziari. Ogni decisione di investimento deve essere presa in autonomia e sotto la
              propria responsabilit&agrave;.
            </p>
          </div>
          <div>
            <h3 className="label-mono mb-2">Fonti dati</h3>
            <ul className="text-xs text-fg-muted space-y-1">
              <li>Yahoo Finance — indici, materie prime, valute</li>
              <li>CoinGecko — criptovalute</li>
              <li>Feed RSS di testate italiane</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-border">
          <p className="font-mono text-[11px] text-fg-dim">
            &copy; {new Date().getFullYear()} My News by Jacopo Gambi — Decisioni informate, ogni giorno
          </p>
        </div>
      </div>
    </footer>
  );
}
