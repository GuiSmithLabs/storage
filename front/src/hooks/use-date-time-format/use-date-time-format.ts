"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";

export function useDateTimeFormat(timeStyle: "short" | "medium" = "short") {
  const { i18n } = useTranslation();
  return useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "short", timeStyle }),
    [i18n.language, timeStyle],
  );
}
