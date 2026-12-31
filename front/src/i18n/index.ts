import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enUS from "./locales/en-US.json";
import ptBR from "./locales/pt-BR.json";

export const LANGUAGES = ["pt-BR", "en-US"] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "pt-BR";
export const LANGUAGE_STORAGE_KEY = "storage.language";

// Inicia sempre em pt-BR para que o HTML estático e a hidratação coincidam;
// o idioma escolhido (ou o do navegador) é aplicado depois da hidratação (ver Providers).
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: { "pt-BR": { translation: ptBR }, "en-US": { translation: enUS } },
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
  });
}

export const isLanguage = (value: string | null | undefined): value is Language =>
  LANGUAGES.includes(value as Language);

// Prioridade: escolha salva pelo usuário > idioma do navegador > padrão
export const resolveLanguage = (stored: string | null, navigatorLanguage: string): Language => {
  if (isLanguage(stored)) return stored;
  return navigatorLanguage.toLowerCase().startsWith("en") ? "en-US" : DEFAULT_LANGUAGE;
};

// Aplica o idioma na interface e o guarda no navegador (usado também antes do login)
export const applyLanguage = (language: Language): void => {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  void i18n.changeLanguage(language);
};

export const otherLanguage = (language: string): Language =>
  language === "en-US" ? "pt-BR" : "en-US";

export default i18n;
