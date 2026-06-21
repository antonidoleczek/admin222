"use client";

import Link from "next/link";
import {
  Eye,
  FileText,
  HelpCircle,
  Home,
  ListPlus,
  LogOut,
  RotateCcw,
  Save,
  Settings,
  Trash2
} from "lucide-react";
import { useMemo, useState } from "react";
import { FaqItem, PriceItem, ServiceItem, SiteData, StatItem } from "@/lib/site-data";
import { useSiteData } from "@/lib/use-site-data";

type SectionId = "general" | "stats" | "services" | "pricing" | "faq" | "contact";

const sections: { id: SectionId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "general", label: "Glowne", icon: Settings },
  { id: "stats", label: "Statystyki", icon: FileText },
  { id: "services", label: "Oferta", icon: ListPlus },
  { id: "pricing", label: "Cennik", icon: FileText },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "contact", label: "Kontakt", icon: Home }
];

function TextField({
  label,
  value,
  onChange,
  multiline = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea value={value} rows={4} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function updateArrayItem<T>(items: T[], index: number, nextItem: T) {
  return items.map((item, itemIndex) => (itemIndex === index ? nextItem : item));
}

export default function AdminPage() {
  const { data, saveData, resetData, isReady, isSaving, error } = useSiteData();
  const [activeSection, setActiveSection] = useState<SectionId>("general");
  const [password, setPassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [message, setMessage] = useState("");

  const completion = useMemo(() => {
    const checks = [
      data.siteName,
      data.heroTitle,
      data.heroText,
      data.services.length,
      data.pricing.length,
      data.contact.email
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [data]);

  async function patchData(patch: Partial<SiteData>) {
    try {
      await saveData((current) => ({ ...current, ...patch }), adminPassword);
      setMessage("Zapisano globalnie");
      window.setTimeout(() => setMessage(""), 1200);
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : "Nie udalo sie zapisac");
    }
  }

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const response = await fetch("/api/admin-login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ password })
    });

    if (response.ok) {
      setAdminPassword(password);
      setIsAuthed(true);
      setPassword("");
      return;
    }

    setMessage("Nieprawidlowe haslo");
  }

  async function handleReset() {
    try {
      await resetData(adminPassword);
      setMessage("Przywrocono dane domyslne");
      window.setTimeout(() => setMessage(""), 1200);
    } catch (resetError) {
      setMessage(resetError instanceof Error ? resetError.message : "Nie udalo sie zresetowac danych");
    }
  }

  if (!isReady) {
    return <main className="admin-loading">Ladowanie panelu...</main>;
  }

  if (!isAuthed) {
    return (
      <main className="login-shell">
        <form className="login-card" onSubmit={login}>
          <span className="brand-mark">A</span>
          <h1>Panel admina</h1>
          <p>Haslo ustawisz w Vercel jako ADMIN_PASSWORD.</p>
          <TextField label="Haslo" value={password} onChange={setPassword} />
          <button className="button button-primary" type="submit">
            Zaloguj
          </button>
          {message ? <p className="form-message">{message}</p> : null}
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand admin-brand" href="/">
          <span className="brand-mark">{data.siteName.slice(0, 1)}</span>
          <span>
            <strong>{data.siteName}</strong>
            <small>Panel tresci</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Sekcje panelu">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className={activeSection === section.id ? "active" : ""}
                type="button"
                onClick={() => setActiveSection(section.id)}
              >
                <Icon size={18} />
                {section.label}
              </button>
            );
          })}
        </nav>

        <button className="sidebar-action" type="button" onClick={() => setIsAuthed(false)}>
          <LogOut size={18} />
          Wyloguj
        </button>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div>
            <p className="eyebrow">Administracja</p>
            <h1>Edytuj wszystkie dane strony</h1>
          </div>
          <div className="admin-header-actions">
            {message || error ? <span className="save-state">{message || error}</span> : null}
            <button className="button button-secondary" type="button" onClick={handleReset} disabled={isSaving}>
              <RotateCcw size={18} />
              Reset
            </button>
            <Link className="button button-primary" href="/">
              <Eye size={18} />
              Podglad
            </Link>
          </div>
        </header>

        <div className="admin-summary">
          <div>
            <span>Kompletnosc</span>
            <strong>{completion}%</strong>
          </div>
          <div>
            <span>Status</span>
            <strong>{data.status === "published" ? "Opublikowana" : "Szkic"}</strong>
          </div>
          <div>
            <span>Elementy oferty</span>
            <strong>{data.services.length}</strong>
          </div>
          <div>
            <span>Zapis</span>
            <strong>{isSaving ? "Trwa" : "Gotowy"}</strong>
          </div>
        </div>

        <section className="editor-panel">
          {activeSection === "general" ? (
            <div className="form-grid">
              <TextField label="Nazwa strony" value={data.siteName} onChange={(siteName) => patchData({ siteName })} />
              <TextField label="Podtytul" value={data.tagline} onChange={(tagline) => patchData({ tagline })} />
              <TextField label="Tytul hero" value={data.heroTitle} onChange={(heroTitle) => patchData({ heroTitle })} />
              <TextField
                label="Opis hero"
                value={data.heroText}
                multiline
                onChange={(heroText) => patchData({ heroText })}
              />
              <TextField
                label="Komunikat"
                value={data.announcement}
                onChange={(announcement) => patchData({ announcement })}
              />
              <label className="field">
                <span>Status publikacji</span>
                <select value={data.status} onChange={(event) => patchData({ status: event.target.value as SiteData["status"] })}>
                  <option value="published">Opublikowana</option>
                  <option value="draft">Szkic</option>
                </select>
              </label>
              <TextField
                label="Tekst glownego CTA"
                value={data.primaryCta.label}
                onChange={(label) => patchData({ primaryCta: { ...data.primaryCta, label } })}
              />
              <TextField
                label="Link glownego CTA"
                value={data.primaryCta.href}
                onChange={(href) => patchData({ primaryCta: { ...data.primaryCta, href } })}
              />
            </div>
          ) : null}

          {activeSection === "stats" ? (
            <EditableList
              items={data.stats}
              addLabel="Dodaj statystyke"
              onAdd={() => patchData({ stats: [...data.stats, { label: "Nowa statystyka", value: "0" }] })}
              renderItem={(item, index) => (
                <>
                  <TextField
                    label="Wartosc"
                    value={item.value}
                    onChange={(value) => patchData({ stats: updateArrayItem<StatItem>(data.stats, index, { ...item, value }) })}
                  />
                  <TextField
                    label="Etykieta"
                    value={item.label}
                    onChange={(label) => patchData({ stats: updateArrayItem<StatItem>(data.stats, index, { ...item, label }) })}
                  />
                </>
              )}
              onDelete={(index) => patchData({ stats: data.stats.filter((_, itemIndex) => itemIndex !== index) })}
            />
          ) : null}

          {activeSection === "services" ? (
            <EditableList
              items={data.services}
              addLabel="Dodaj usluge"
              onAdd={() => patchData({ services: [...data.services, { title: "Nowa usluga", description: "Opis uslugi" }] })}
              renderItem={(item, index) => (
                <>
                  <TextField
                    label="Nazwa"
                    value={item.title}
                    onChange={(title) => patchData({ services: updateArrayItem<ServiceItem>(data.services, index, { ...item, title }) })}
                  />
                  <TextField
                    label="Opis"
                    value={item.description}
                    multiline
                    onChange={(description) =>
                      patchData({ services: updateArrayItem<ServiceItem>(data.services, index, { ...item, description }) })
                    }
                  />
                </>
              )}
              onDelete={(index) => patchData({ services: data.services.filter((_, itemIndex) => itemIndex !== index) })}
            />
          ) : null}

          {activeSection === "pricing" ? (
            <EditableList
              items={data.pricing}
              addLabel="Dodaj pakiet"
              onAdd={() =>
                patchData({ pricing: [...data.pricing, { name: "Nowy pakiet", price: "0 PLN", description: "Opis pakietu" }] })
              }
              renderItem={(item, index) => (
                <>
                  <TextField
                    label="Nazwa"
                    value={item.name}
                    onChange={(name) => patchData({ pricing: updateArrayItem<PriceItem>(data.pricing, index, { ...item, name }) })}
                  />
                  <TextField
                    label="Cena"
                    value={item.price}
                    onChange={(price) => patchData({ pricing: updateArrayItem<PriceItem>(data.pricing, index, { ...item, price }) })}
                  />
                  <TextField
                    label="Opis"
                    value={item.description}
                    multiline
                    onChange={(description) =>
                      patchData({ pricing: updateArrayItem<PriceItem>(data.pricing, index, { ...item, description }) })
                    }
                  />
                </>
              )}
              onDelete={(index) => patchData({ pricing: data.pricing.filter((_, itemIndex) => itemIndex !== index) })}
            />
          ) : null}

          {activeSection === "faq" ? (
            <EditableList
              items={data.faq}
              addLabel="Dodaj pytanie"
              onAdd={() => patchData({ faq: [...data.faq, { question: "Nowe pytanie", answer: "Odpowiedz" }] })}
              renderItem={(item, index) => (
                <>
                  <TextField
                    label="Pytanie"
                    value={item.question}
                    onChange={(question) => patchData({ faq: updateArrayItem<FaqItem>(data.faq, index, { ...item, question }) })}
                  />
                  <TextField
                    label="Odpowiedz"
                    value={item.answer}
                    multiline
                    onChange={(answer) => patchData({ faq: updateArrayItem<FaqItem>(data.faq, index, { ...item, answer }) })}
                  />
                </>
              )}
              onDelete={(index) => patchData({ faq: data.faq.filter((_, itemIndex) => itemIndex !== index) })}
            />
          ) : null}

          {activeSection === "contact" ? (
            <div className="form-grid">
              <TextField
                label="Email"
                value={data.contact.email}
                onChange={(email) => patchData({ contact: { ...data.contact, email } })}
              />
              <TextField
                label="Telefon"
                value={data.contact.phone}
                onChange={(phone) => patchData({ contact: { ...data.contact, phone } })}
              />
              <TextField
                label="Adres"
                value={data.contact.address}
                onChange={(address) => patchData({ contact: { ...data.contact, address } })}
              />
            </div>
          ) : null}
        </section>
      </section>
    </main>
  );
}

function EditableList<T>({
  items,
  addLabel,
  renderItem,
  onAdd,
  onDelete
}: {
  items: T[];
  addLabel: string;
  renderItem: (item: T, index: number) => React.ReactNode;
  onAdd: () => void;
  onDelete: (index: number) => void;
}) {
  return (
    <div className="editable-list">
      <div className="list-toolbar">
        <button className="button button-primary" type="button" onClick={onAdd}>
          <Save size={18} />
          {addLabel}
        </button>
      </div>
      {items.map((item, index) => (
        <article className="edit-item" key={index}>
          <div className="edit-item-grid">{renderItem(item, index)}</div>
          <button className="delete-button" type="button" onClick={() => onDelete(index)} aria-label="Usun element">
            <Trash2 size={18} />
          </button>
        </article>
      ))}
    </div>
  );
}
