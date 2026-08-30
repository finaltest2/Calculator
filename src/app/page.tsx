import Calculator from "./calculator";

export default function Home() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand" aria-label="NOVA calculator">
          <span className="brand__mark">N</span>
          <span>NOVA<span className="brand__slash">/</span>CALC</span>
        </div>
        <div className="system-status"><span className="status-dot" /> SYSTEM ONLINE</div>
      </header>

      <div className="content-grid">
        <div className="hero-copy">
          <p className="eyebrow">01 / POCKET COMPUTATION</p>
          <h1>Make it<br /><em>count.</em></h1>
          <p className="hero-copy__description">A precise little instrument<br />for the numbers that matter.</p>
        </div>

        <Calculator />
      </div>

      <footer className="footer-note"><span>BUILT FOR THE IN-BETWEEN</span><span>© 2026 NOVA LABS</span></footer>
    </main>
  );
}
