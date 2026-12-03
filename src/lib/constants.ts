export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://anote.cz";

/** Mobile app backend (FastAPI on Azure Container Apps). Also listed in the CSP connect-src. */
export const anoteApiBase =
  process.env.NEXT_PUBLIC_ANOTE_API_BASE?.replace(/\/$/, "") ||
  "https://anote-api.politesmoke-02c93984.westeurope.azurecontainerapps.io";

export const siteConfig = {
  name: "ANOTE",
  url: siteUrl,
  description:
    "Přepisujte rozhovory s pacienty a generujte strukturované lékařské zprávy pomocí AI. Lékař zprávu zkontroluje. Zpracování na infrastruktuře v EU, česká terminologie.",
  contactEmail: "anote-appka@outlook.com",
};

export const navLinks = [
  { label: "Jak to funguje", href: "#how-it-works" },
  { label: "Funkce", href: "#features" },
  { label: "Cena", href: "#pricing" },
  { label: "Kontakt", href: "#cta-bottom" },
] as const;

export const colors = {
  primary: "#0D9488",
  primaryDark: "#0F766E",
  secondary: "#F97316",
  background: "#FAFAF9",
  surface: "#FFFFFF",
  textPrimary: "#1C1917",
  textSecondary: "#78716C",
  border: "#E7E5E4",
  darkBg: "#0F172A",
  success: "#22C55E",
  error: "#EF4444",
} as const;
