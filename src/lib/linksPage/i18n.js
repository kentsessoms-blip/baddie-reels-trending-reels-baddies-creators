// The five languages a Links Page can be published in. Only page chrome is
// translated; a creator's own words are never machine-translated.

export const LANGUAGES = {
  en: { label: "English", native: "English" },
  es: { label: "Spanish", native: "Español" },
  fr: { label: "French", native: "Français" },
  ht: { label: "Haitian Creole", native: "Kreyòl Ayisyen" },
  nl: { label: "Dutch", native: "Nederlands" },
};

export const LANGUAGE_KEYS = Object.keys(LANGUAGES);

const COPY = {
  en: {
    save_contact: "Save contact",
    scan_save: "Scan to save this contact",
    download_qr: "Download QR",
    share: "Share",
    links: "Links",
    book: "Book a session",
    no_links: "No links yet.",
    powered: "Powered by BaddieLink",
    copied: "Link copied",
    contact_saved: "Contact card downloaded",
    close: "Close",
  },
  es: {
    save_contact: "Guardar contacto",
    scan_save: "Escanea para guardar este contacto",
    download_qr: "Descargar QR",
    share: "Compartir",
    links: "Enlaces",
    book: "Reservar una sesión",
    no_links: "Aún no hay enlaces.",
    powered: "Creado con BaddieLink",
    copied: "Enlace copiado",
    contact_saved: "Tarjeta de contacto descargada",
    close: "Cerrar",
  },
  fr: {
    save_contact: "Enregistrer le contact",
    scan_save: "Scannez pour enregistrer ce contact",
    download_qr: "Télécharger le QR",
    share: "Partager",
    links: "Liens",
    book: "Réserver une séance",
    no_links: "Aucun lien pour l'instant.",
    powered: "Propulsé par BaddieLink",
    copied: "Lien copié",
    contact_saved: "Carte de contact téléchargée",
    close: "Fermer",
  },
  ht: {
    save_contact: "Sove kontak la",
    scan_save: "Skane pou sove kontak sa a",
    download_qr: "Telechaje QR",
    share: "Pataje",
    links: "Lyen",
    book: "Resève yon sesyon",
    no_links: "Pa gen lyen ankò.",
    powered: "Fèt ak BaddieLink",
    copied: "Lyen kopye",
    contact_saved: "Kat kontak telechaje",
    close: "Fèmen",
  },
  nl: {
    save_contact: "Contact opslaan",
    scan_save: "Scan om dit contact op te slaan",
    download_qr: "QR downloaden",
    share: "Delen",
    links: "Links",
    book: "Sessie boeken",
    no_links: "Nog geen links.",
    powered: "Mogelijk gemaakt door BaddieLink",
    copied: "Link gekopieerd",
    contact_saved: "Contactkaart gedownload",
    close: "Sluiten",
  },
};

export function t(language, key) {
  return COPY[language]?.[key] || COPY.en[key] || key;
}