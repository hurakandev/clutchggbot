import { useEffect, useState } from "react";

type ApiState = "checking" | "online" | "offline";

const apiBase = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export function App() {
  const [apiState, setApiState] = useState<ApiState>("checking");

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const response = await fetch(`${apiBase}/health/live`, { cache: "no-store" });
        if (active) setApiState(response.ok ? "online" : "offline");
      } catch {
        if (active) setApiState("offline");
      }
    };
    void check();
    return () => { active = false; };
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="CLUTCH.GG home">
          <span className="brand-mark">C</span>
          <span>CLUTCH<span className="brand-dot">.</span>GG</span>
        </a>
        <div className="topbar-meta">
          <span className={`status-dot status-${apiState}`} />
          <span className="status-label">
            {apiState === "checking" ? "Проверка API" : apiState === "online" ? "API ONLINE" : "API OFFLINE"}
          </span>
          <span className="version-chip">v2.0 · FOUNDATION</span>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><span /> COUNTER FLAME COMPETITIVE PLATFORM</div>
        <h1>Игра начинается<br /><span>с фундамента.</span></h1>
        <p className="hero-copy">
          CLUTCH.GG — соревновательная платформа для Counter Flame.
          Сейчас поднимается инфраструктурный каркас версии 2.0.
        </p>
        <div className="foundation-card">
          <div className="foundation-icon">01</div>
          <div className="foundation-content">
            <div className="foundation-title">STAGE 1 · FOUNDATION & INFRASTRUCTURE</div>
            <p>API · MySQL · Redis · BullMQ · Socket.IO · Object Storage</p>
          </div>
          <span className="foundation-badge">IN PROGRESS</span>
        </div>
      </section>

      <section className="modules" aria-label="Product sections planned in specification">
        <div className="section-heading">
          <span className="eyebrow">PRODUCT MAP</span>
          <span className="section-note">Структура из технического задания v2.0</span>
        </div>
        <div className="module-grid">
          {[
            ["01", "RANKED", "5×5 · 1×1"],
            ["02", "MATCHMAKING", "Queue · Party"],
            ["03", "TOURNAMENTS", "Competition"],
            ["04", "PLAYER PROFILES", "ELO · KARMA"],
          ].map(([number, title, subtitle]) => (
            <article className="module-card" key={number}>
              <span className="module-number">{number}</span>
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>CLUTCH.GG</span>
        <span>Built from the approved Technical Specification v2.0</span>
      </footer>

      <nav className="bottom-nav" aria-label="Main navigation preview">
        {[["⌂", "Главная"], ["◈", "Матчи"], ["◎", "Профиль"], ["◇", "Турниры"]].map(([icon, label], index) => (
          <div className={`nav-item ${index === 0 ? "nav-active" : "nav-disabled"}`} key={label} aria-disabled="true">
            <span>{icon}</span>
            <small>{label}</small>
          </div>
        ))}
      </nav>
    </main>
  );
}
