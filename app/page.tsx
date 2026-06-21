"use client";

import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { useSiteData } from "@/lib/use-site-data";

export default function Home() {
  const { data } = useSiteData();

  return (
    <main className="public-shell">
      <nav className="topbar" aria-label="Glowna nawigacja">
        <Link className="brand" href="/">
          <span className="brand-mark">{data.siteName.slice(0, 1)}</span>
          <span>
            <strong>{data.siteName}</strong>
            <small>{data.tagline}</small>
          </span>
        </Link>
        <div className="nav-links">
          <a href="#oferta">Oferta</a>
          <a href="#cennik">Cennik</a>
          <a href="#kontakt">Kontakt</a>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">{data.announcement}</p>
          <h1>{data.heroTitle}</h1>
          <p>{data.heroText}</p>
          <div className="hero-actions">
            <a className="button button-primary" href={data.primaryCta.href}>
              {data.primaryCta.label}
              <ArrowRight size={18} />
            </a>
            <a className="button button-secondary" href={data.secondaryCta.href}>
              {data.secondaryCta.label}
            </a>
          </div>
        </div>
        <div className="hero-panel" aria-label="Podglad danych strony">
          <div className="panel-toolbar">
            <span />
            <span />
            <span />
          </div>
          <div className="panel-status">
            <span>Status</span>
            <strong>{data.status === "published" ? "Opublikowana" : "Szkic"}</strong>
          </div>
          <div className="panel-grid">
            {data.stats.map((stat) => (
              <div key={stat.label} className="metric">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="oferta" className="section-band">
        <div className="section-heading">
          <p className="eyebrow">Oferta</p>
          <h2>Uslugi widoczne na stronie</h2>
        </div>
        <div className="service-grid">
          {data.services.map((service) => (
            <article className="service-card" key={service.title}>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="cennik" className="split-section">
        <div>
          <p className="eyebrow">Cennik</p>
          <h2>Pakiety edytowane z admina</h2>
        </div>
        <div className="price-list">
          {data.pricing.map((item) => (
            <article className="price-row" key={item.name}>
              <div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <strong>{item.price}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="section-band faq-band">
        <div className="section-heading">
          <p className="eyebrow">FAQ</p>
          <h2>Najczestsze pytania</h2>
        </div>
        <div className="faq-list">
          {data.faq.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer id="kontakt" className="footer">
        <div>
          <h2>{data.siteName}</h2>
          <p>{data.tagline}</p>
        </div>
        <address>
          <a href={`mailto:${data.contact.email}`}>
            <Mail size={18} />
            {data.contact.email}
          </a>
          <a href={`tel:${data.contact.phone}`}>
            <Phone size={18} />
            {data.contact.phone}
          </a>
          <span>
            <MapPin size={18} />
            {data.contact.address}
          </span>
        </address>
      </footer>
    </main>
  );
}
