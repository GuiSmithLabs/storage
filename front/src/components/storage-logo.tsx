import { createSvgIcon } from "@mui/material/utils";

// Mesmo desenho do ícone da aba (src/app/icon.png): mudar um exige mudar o outro
export const StorageLogo = createSvgIcon(
  <g transform="scale(0.5)">
    <ellipse cx="24" cy="10" rx="18" ry="6" />
    <path d="M6 15c3 3.5 10 5 18 5s15-1.5 18-5v7c0 3.3-8 6-18 6S6 25.3 6 22Z" />
    <path d="M6 28c3 3.5 10 5 18 5s15-1.5 18-5v9c0 3.3-8 6-18 6S6 40.3 6 37Z" />
  </g>,
  "StorageLogo",
);
