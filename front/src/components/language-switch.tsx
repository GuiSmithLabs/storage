"use client";

import IconButton from "@mui/material/IconButton";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/use-language/use-language";

const FLAG_SIZE = 28;

function BrazilFlag() {
  return (
    <svg viewBox="0 0 20 20" width={FLAG_SIZE} height={FLAG_SIZE} aria-hidden="true">
      <rect width="20" height="20" fill="#009c3b" />
      <polygon points="10,3 18,10 10,17 2,10" fill="#ffdf00" />
      <circle cx="10" cy="10" r="3.6" fill="#002776" />
    </svg>
  );
}

function UsaFlag() {
  return (
    <svg viewBox="0 0 20 20" width={FLAG_SIZE} height={FLAG_SIZE} aria-hidden="true">
      <rect width="20" height="20" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 20) / 13} width="20" height={20 / 13} fill="#b22234" />
      ))}
      <rect width="9" height={(7 * 20) / 13} fill="#3c3b6e" />
    </svg>
  );
}

// Botão circular que mostra a bandeira do idioma atual e alterna ao clicar
export function LanguageSwitch() {
  const { t } = useTranslation();
  const { language, toggle } = useLanguage();
  const isEnglish = language === "en-US";

  return (
    <IconButton
      onClick={toggle}
      aria-label={t(isEnglish ? "shell.switchToPortuguese" : "shell.switchToEnglish")}
      title={t(isEnglish ? "shell.switchToPortuguese" : "shell.switchToEnglish")}
      sx={{ p: 0.5, border: 1, borderColor: "divider", overflow: "hidden" }}
    >
      <span style={{ display: "flex", borderRadius: "50%", overflow: "hidden" }}>
        {isEnglish ? <UsaFlag /> : <BrazilFlag />}
      </span>
    </IconButton>
  );
}
