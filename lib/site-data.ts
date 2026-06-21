export type LinkItem = {
  label: string;
  href: string;
};

export type StatItem = {
  label: string;
  value: string;
};

export type ServiceItem = {
  title: string;
  description: string;
};

export type PriceItem = {
  name: string;
  price: string;
  description: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type SiteData = {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroText: string;
  primaryCta: LinkItem;
  secondaryCta: LinkItem;
  announcement: string;
  status: "published" | "draft";
  stats: StatItem[];
  services: ServiceItem[];
  pricing: PriceItem[];
  faq: FaqItem[];
  contact: {
    email: string;
    phone: string;
    address: string;
  };
};

export const REMOTE_DATA_KEY = "site-data";

export const defaultSiteData: SiteData = {
  siteName: "Nova Studio",
  tagline: "Prosta strona z edytowalna trescia",
  heroTitle: "Strona firmowa zarzadzana z panelu admina",
  heroText:
    "Edytuj najwazniejsze sekcje, oferte, cennik i dane kontaktowe bez ruszania kodu. Po podlaczeniu KV zmiany sa widoczne dla wszystkich.",
  primaryCta: {
    label: "Zobacz oferte",
    href: "#oferta"
  },
  secondaryCta: {
    label: "Kontakt",
    href: "#kontakt"
  },
  announcement: "Panel admina zapisuje tresc przez API do wspolnego store.",
  status: "published",
  stats: [
    { label: "Sekcje do edycji", value: "6" },
    { label: "Tryb zapisu", value: "Global" },
    { label: "Framework", value: "Next.js" }
  ],
  services: [
    {
      title: "Strony internetowe",
      description: "Lekka strona firmowa z przejrzysta oferta, FAQ i kontaktem."
    },
    {
      title: "Panel administracyjny",
      description: "Edycja wszystkich danych widocznych na stronie publicznej."
    },
    {
      title: "Rozbudowa projektu",
      description: "Projekt jest przygotowany pod API, baze danych i prawdziwe logowanie."
    }
  ],
  pricing: [
    {
      name: "Start",
      price: "1490 PLN",
      description: "Podstawowa strona i prosty zestaw sekcji."
    },
    {
      name: "Business",
      price: "2990 PLN",
      description: "Wiecej podstron, formularz kontaktowy i przygotowanie SEO."
    }
  ],
  faq: [
    {
      question: "Czy admin edytuje wszystkie dane?",
      answer: "Tak. Panel zawiera pola dla kazdej sekcji wykorzystanej na stronie."
    },
    {
      question: "Czy to ma prawdziwe logowanie?",
      answer:
        "Haslo jest sprawdzane przez API. Do wiekszego projektu warto dodac pelne sesje uzytkownikow."
    }
  ],
  contact: {
    email: "kontakt@novastudio.pl",
    phone: "+48 500 000 000",
    address: "Warszawa, Polska"
  }
};

export function cloneDefaultSiteData(): SiteData {
  return JSON.parse(JSON.stringify(defaultSiteData)) as SiteData;
}

export function normalizeSiteData(data: SiteData): SiteData {
  if (data.secondaryCta.href === "/admin") {
    return {
      ...data,
      secondaryCta: {
        label: "Kontakt",
        href: "#kontakt"
      }
    };
  }

  return data;
}
